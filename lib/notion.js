// Shared Notion helper cho Sổ Đơn Hàng Phinga (serverless, CommonJS)
const NOTION_VERSION = '2022-06-28';

const NOTION_TOKEN = process.env.NOTION_TOKEN || '';
const NOTION_DB = process.env.NOTION_ORDER_DB || '4478e386-dcc2-81a0-8c9a-e05f957ca2e6';

const headers = {
  'Authorization': `Bearer ${NOTION_TOKEN}`,
  'Notion-Version': NOTION_VERSION,
  'Content-Type': 'application/json',
};

async function notionFetch(path, method = 'GET', body = null) {
  const res = await fetch(`https://api.notion.com/v1${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = { raw: text }; }
  if (!res.ok) {
    const msg = (data && data.message) || text || `Notion HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

const rich = (s) => ({ rich_text: s ? [{ type: 'text', text: { content: String(s).slice(0, 1900) } }] : [] });
const plain = (arr) => (arr || []).map((t) => t.plain_text || (t.text && t.text.content) || '').join('').trim();

function pageToOrder(page) {
  const p = page.properties || {};
  const get = (k) => p[k] || {};
  return {
    id: page.id,
    url: page.url,
    createdTime: page.created_time,
    code: plain(get('Mã đơn').title),
    name: plain(get('Tên khách').rich_text),
    phone: get('SĐT/Zalo').phone_number || '',
    email: get('Email').email || '',
    address: plain(get('Địa chỉ').rich_text),
    product: (get('Sản phẩm').select && get('Sản phẩm').select.name) || '',
    amount: get('Số tiền').number || 0,
    memo: plain(get('Nội dung CK').rich_text),
    orderDate: (get('Ngày đặt').date && get('Ngày đặt').date.start) || page.created_time,
    status: (get('Trạng thái').select && get('Trạng thái').select.name) || 'Chờ chuyển khoản',
    paid: !!get('Đã thanh toán').checkbox,
    shipped: !!get('Đã gửi sách').checkbox,
    note: plain(get('Ghi chú').rich_text),
  };
}

function orderToCreateProperties(o) {
  const props = {
    'Mã đơn': { title: [{ type: 'text', text: { content: o.code } }] },
    'Tên khách': rich(o.name),
    'SĐT/Zalo': { phone_number: o.phone || null },
    'Email': { email: o.email || null },
    'Địa chỉ': rich(o.address),
    'Sản phẩm': { select: { name: o.productLabel } },
    'Số tiền': { number: Number(o.amount) || 0 },
    'Nội dung CK': rich(o.memo),
    'Ngày đặt': { date: { start: o.orderDate } },
    'Trạng thái': { select: { name: o.status || 'Chờ chuyển khoản' } },
    'Đã thanh toán': { checkbox: !!o.paid },
    'Đã gửi sách': { checkbox: !!o.shipped },
    'Ghi chú': rich(o.note || ''),
  };
  return props;
}

async function createOrderPage(o) {
  return notionFetch('/pages', 'POST', {
    parent: { database_id: NOTION_DB },
    properties: orderToCreateProperties(o),
  });
}

async function updateOrderPage(id, changes) {
  const props = {};
  if (typeof changes.paid === 'boolean') props['Đã thanh toán'] = { checkbox: changes.paid };
  if (typeof changes.shipped === 'boolean') props['Đã gửi sách'] = { checkbox: changes.shipped };
  if (changes.status) props['Trạng thái'] = { select: { name: changes.status } };
  if (typeof changes.note === 'string') props['Ghi chú'] = rich(changes.note);
  if (changes.address) props['Địa chỉ'] = rich(changes.address);
  if (changes.phone) props['SĐT/Zalo'] = { phone_number: changes.phone };
  if (changes.productLabel) props['Sản phẩm'] = { select: { name: changes.productLabel } };
  if (typeof changes.amount === 'number') props['Số tiền'] = { number: changes.amount };
  return notionFetch(`/pages/${id}`, 'PATCH', { properties: props });
}

async function getOrderPage(id) {
  const page = await notionFetch(`/pages/${id}`, 'GET');
  return pageToOrder(page);
}

async function queryOrders() {
  const all = [];
  let cursor = undefined;
  for (let i = 0; i < 5; i++) {
    const body = {
      page_size: 100,
      sorts: [{ property: 'Ngày đặt', direction: 'descending' }],
    };
    if (cursor) body.start_cursor = cursor;
    const data = await notionFetch(`/databases/${NOTION_DB}/query`, 'POST', body);
    (data.results || []).forEach((pg) => all.push(pageToOrder(pg)));
    if (!data.has_more || !data.next_cursor) break;
    cursor = data.next_cursor;
  }
  return all;
}

module.exports = { createOrderPage, updateOrderPage, getOrderPage, queryOrders, pageToOrder, rich, plain };
