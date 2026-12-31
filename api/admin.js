// /api/admin — Trang quản lý Sổ Đơn Hàng Phinga.net (đọc / tích đã thanh toán / đã gửi sách / thêm đơn tay)
const { queryOrders, updateOrderPage, createOrderPage, getOrderPage } = require('../lib/notion');
const { sendPaidThanks } = require('../lib/meo');

const MANUAL_PRODUCTS = {
  phiduc: { key: 'phiduc', title: 'Cuốn Sách: Phi Dục - Chữa Lành Tính Nữ', label: 'Phi Dục — 228k', price: 228000, memoPrefix: 'SACH PHIDUC' },
  phinga: { key: 'phinga', title: 'Cuốn Sách: Phi Ngã - Khổ Đau Không Trở Lại', label: 'Phi Ngã — 250k', price: 250000, memoPrefix: 'SACH PHINGA' },
  combo: { key: 'combo', title: 'Combo 2 cuốn: Phi Dục + Phi Ngã', label: 'Combo 2 cuốn — 400k', price: 400000, memoPrefix: 'COMBO PHIDUC PHINGA' },
  khac: { key: 'khac', title: 'Sản phẩm khác', label: 'Khác', price: 0, memoPrefix: 'SACH' },
};

function vnNow() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  const iso = d.toISOString();
  return { iso: iso.slice(0, 19) + '+07:00', date: iso.slice(0, 10), stamp: iso.slice(2, 10).replace(/-/g, '') };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  // ---- GET: danh sách đơn (hoặc ?id=<pageId> để lấy 1 đơn cho trang xác nhận) ----
  // Không cần mật khẩu (theo yêu cầu chị: vào là xem được luôn)
  if (req.method === 'GET') {
    try {
      const qid = req.query && req.query.id ? String(req.query.id) : '';
      if (qid) {
        if (!/^[0-9a-f-]{32,36}$/i.test(qid)) { res.status(400).json({ ok: false, error: 'Mã đơn không hợp lệ' }); return; }
        const order = await getOrderPage(qid);
        res.status(200).json({ ok: true, order });
        return;
      }
      const orders = await queryOrders();
      res.status(200).json({ ok: true, orders });
    } catch (err) {
      console.error('Admin GET error:', err);
      res.status(500).json({ ok: false, error: err.message || 'Không đọc được sổ đơn hàng' });
    }
    return;
  }

  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Method not allowed' }); return; }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (_) { body = {}; } }
  body = body || {};

  try {
    // ---- ACTION: cập nhật đơn (tích đã thanh toán / đã gửi sách / hủy / ghi chú) ----
    if (body.action === 'update') {
      const id = String(body.id || '');
      if (!/^[0-9a-f-]{32,36}$/i.test(id)) { res.status(400).json({ ok: false, error: 'Mã đơn không hợp lệ' }); return; }

      const changes = {};
      const curPaid = typeof body.paid === 'boolean' ? body.paid : undefined;
      const curShipped = typeof body.shipped === 'boolean' ? body.shipped : undefined;

      if (body.status === 'Hủy') {
        changes.status = 'Hủy';
        if (typeof curPaid === 'boolean') changes.paid = curPaid;
        if (typeof curShipped === 'boolean') changes.shipped = curShipped;
      } else {
        if (typeof curShipped === 'boolean') changes.shipped = curShipped;
        if (typeof curPaid === 'boolean') changes.paid = curPaid;
        if (curShipped === true) {
          changes.paid = true;
          changes.status = 'Đã gửi sách';
        } else if (curPaid === true) {
          if (curShipped !== false) changes.shipped = false;
          changes.status = 'Đã thanh toán';
        } else if (curPaid === false) {
          if (curShipped !== false) changes.shipped = false;
          changes.status = 'Chờ chuyển khoản';
        }
        if (body.status) changes.status = body.status;
      }
      if (typeof body.note === 'string') changes.note = body.note;

      // Lấy trạng thái cũ để biết đơn vừa chuyển sang "Đã thanh toán" lần đầu
      let before = null;
      try { before = await getOrderPage(id); } catch (_) { before = null; }

      await updateOrderPage(id, changes);

      // Nếu đơn vừa được xác nhận đã thanh toán (trước đó chưa) -> gửi email cảm ơn qua Meo Susu
      let thanks = null;
      const becamePaid = changes.paid === true && (!before || before.paid === false);
      if (becamePaid && before) {
        thanks = await sendPaidThanks(before);
      }
      res.status(200).json({ ok: true, changes, thanks });
      return;
    }

    // ---- ACTION: thêm đơn tay (khách chuyển khoản trước / bán ngoài) ----
    if (body.action === 'create') {
      const product = MANUAL_PRODUCTS[String(body.product || 'combo').toLowerCase()] || MANUAL_PRODUCTS.khac;
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').trim();
      const address = String(body.address || '').trim();
      const email = String(body.email || '').trim();
      if (!name || !phone || !address) { res.status(400).json({ ok: false, error: 'Thiếu Tên / SĐT / Địa chỉ' }); return; }

      const now = vnNow();
      const code = `PH${now.stamp}-${Math.floor(100 + Math.random() * 900)}`;
      const amount = Number(body.amount) > 0 ? Number(body.amount) : product.price;
      const memo = String(body.memo || '').trim() || `${product.memoPrefix} ${phone.replace(/[^\d+]/g, '').replace(/^\+84/, '0')}`;
      const paid = body.paid !== false;

      const page = await createOrderPage({
        code,
        name,
        phone,
        email: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '',
        address,
        productLabel: product.label,
        productTitle: product.title,
        amount,
        memo,
        orderDate: now.iso,
        status: paid ? 'Đã thanh toán' : 'Chờ chuyển khoản',
        paid,
        shipped: false,
        note: String(body.note || '').trim(),
      });
      // Đơn thêm tay đã thanh toán sẵn -> gửi luôn mail cảm ơn nếu có email
      let thanks = null;
      if (paid && email) {
        thanks = await sendPaidThanks({
          code, name, phone, email, address,
          product: product.label, amount,
        });
      }
      res.status(200).json({ ok: true, code, id: page.id, thanks });
      return;
    }

    res.status(400).json({ ok: false, error: 'Thiếu action' });
  } catch (err) {
    console.error('Admin POST error:', err);
    res.status(500).json({ ok: false, error: err.message || 'Lỗi hệ thống' });
  }
};
