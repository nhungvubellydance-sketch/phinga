// POST /api/order — Nhận đơn mua sách từ form phinga.net
// Lưu vào Sổ Đơn Hàng (Notion) + đẩy vào list Meo Susu "Khách Mua Sách" (gửi mail xác nhận đơn)
// + gửi mail báo đơn mới cho Nhung & Trang (FormSubmit).
const { createOrderPage } = require('../lib/notion');

const PRODUCTS = {
  phiduc: { key: 'phiduc', title: 'Cuốn Sách: Phi Dục - Chữa Lành Tính Nữ', label: 'Phi Dục — 228k', price: 228000, memoPrefix: 'SACH PHIDUC' },
  phinga: { key: 'phinga', title: 'Cuốn Sách: Phi Ngã - Khổ Đau Không Trở Lại', label: 'Phi Ngã — 250k', price: 250000, memoPrefix: 'SACH PHINGA' },
  combo: { key: 'combo', title: 'Combo 2 cuốn: Phi Dục + Phi Ngã', label: 'Combo 2 cuốn — 400k', price: 400000, memoPrefix: 'COMBO PHIDUC PHINGA' },
};

const MEO_SUBSCRIBE_URL = process.env.MEO_ORDER_SUBSCRIBE_URL || 'https://meo.fususu.com/index.php/lists/wb0342y2vy294/subscribe';

function vnNow() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  const iso = d.toISOString();
  return { iso: iso.slice(0, 19) + '+07:00', date: iso.slice(0, 10), stamp: iso.slice(2, 10).replace(/-/g, '') };
}

function makeCode() {
  const { stamp } = vnNow();
  const n = Math.floor(1000 + Math.random() * 9000);
  return `PH${stamp}-${n}`;
}

function cleanPhone(p) {
  return String(p || '').replace(/[^\d+]/g, '');
}

function vnd(n) {
  return Number(n || 0).toLocaleString('vi-VN');
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', 'https://www.phinga.net');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Method not allowed' }); return; }

  try {
    let body = req.body;
    if (typeof body === 'string') body = JSON.parse(body || '{}');
    if (!body || typeof body !== 'object') body = {};

    const productKey = String(body.product || '').toLowerCase();
    const product = PRODUCTS[productKey];
    if (!product) { res.status(400).json({ ok: false, error: 'Sản phẩm không hợp lệ' }); return; }

    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const address = String(body.address || '').trim();
    const note = String(body.note || '').trim();

    if (!name || name.length < 2) { res.status(400).json({ ok: false, error: 'Vui lòng nhập họ tên' }); return; }
    if (cleanPhone(phone).length < 9) { res.status(400).json({ ok: false, error: 'Số điện thoại/Zalo chưa đúng' }); return; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ ok: false, error: 'Email chưa đúng' }); return; }
    if (address.length < 8) { res.status(400).json({ ok: false, error: 'Vui lòng nhập địa chỉ nhận sách đầy đủ' }); return; }

    const now = vnNow();
    const code = makeCode();
    const phoneDigits = cleanPhone(phone).replace(/^\+84/, '0');
    const memo = phoneDigits; // Nội dung CK chỉ để SĐT của khách (theo yêu cầu chị)

    const order = {
      code,
      name,
      phone,
      email,
      address,
      productLabel: product.label,
      productTitle: product.title,
      amount: product.price,
      memo,
      orderDate: now.iso,
      status: 'Chờ chuyển khoản',
      paid: false,
      shipped: false,
      note: note + (body.src ? ` | Nguồn: ${body.src}` : ''),
    };

    // 1) Lưu vào Sổ Đơn Hàng (Notion)
    let notionOk = true;
    let notionId = null;
    try {
      const page = await createOrderPage(order);
      notionId = page.id;
    } catch (err) {
      notionOk = false;
      console.error('Notion create order error:', err.message);
    }

    // 2) Đẩy vào Meo Susu list "Khách Mua Sách" (kích hoạt welcome email xác nhận đơn)
    let meoOk = true;
    try {
      const formBody = new URLSearchParams();
      formBody.append('EMAIL', email);
      formBody.append('FNAME', name);
      formBody.append('PHONE', phone);
      formBody.append('ADDRESS', address);
      formBody.append('SANPHAM', product.title);
      formBody.append('SOTIEN', String(product.price));
      formBody.append('MEMO_CK', memo);
      formBody.append('MADON', code);
      formBody.append('NGAYDAT', `${now.date} ${now.iso.slice(11, 16)}`);
      formBody.append('TRANGTHAI', 'Chờ chuyển khoản');
      formBody.append('GHICHU', note);
      const r = await fetch(MEO_SUBSCRIBE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString(),
      });
      if (!r.ok) { meoOk = false; console.error('Meo subscribe HTTP', r.status, (await r.text()).slice(0, 200)); }
    } catch (err) {
      meoOk = false;
      console.error('Meo subscribe error:', err.message);
    }

    // 3) Mail báo đơn mới cho Nhung + Trang (FormSubmit — dự phòng, Meo cũng tự báo)
    //    Kèm link xác nhận 1 chạm: bấm vào là mở trang xác nhận đơn + nút "Xác nhận đã nhận chuyển khoản".
    const confirmUrl = notionId
      ? `https://www.phinga.net/don-hang/?confirm=${encodeURIComponent(notionId)}`
      : 'https://www.phinga.net/don-hang/';
    try {
      await fetch('https://formsubmit.co/ajax/nhungvubellydance@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: `[ĐƠN MỚI] ${code} — ${product.label} — ${name} (${vnd(product.price)}đ)`,
          _cc: 'trang116.hanu@gmail.com',
          _template: 'table',
          _captcha: 'false',
          '👉 XÁC NHẬN KHÁCH ĐÃ CHUYỂN KHOẢN (bấm link này)': confirmUrl,
          'Mã đơn': code,
          'Sản phẩm': product.title,
          'Số tiền': `${vnd(product.price)} VNĐ`,
          'Họ tên': name,
          'SĐT/Zalo': phone,
          'Email': email,
          'Địa chỉ nhận sách': address,
          'Nội dung CK': memo,
          'Ghi chú': note || '(không)',
          'Thời gian': `${now.date} ${now.iso.slice(11, 16)} (giờ VN)`,
          'Sổ đơn hàng (xem tất cả đơn)': 'https://www.phinga.net/don-hang/',
        }),
      });
    } catch (err) {
      console.error('FormSubmit notify error:', err.message);
    }

    res.status(200).json({
      ok: true,
      code,
      notionId,
      product: { key: product.key, title: product.title, label: product.label, price: product.price, memoPrefix: product.memoPrefix, memo },
      saved: { notion: notionOk, meo: meoOk },
    });
  } catch (err) {
    console.error('Order handler error:', err);
    res.status(500).json({ ok: false, error: 'Có lỗi hệ thống, vui lòng thử lại hoặc nhắn Zalo để được hỗ trợ.' });
  }
};
