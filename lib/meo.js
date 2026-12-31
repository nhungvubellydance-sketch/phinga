// Gửi email cảm ơn khách khi đơn được xác nhận thanh toán:
// subscribe khách vào list Meo Susu "Khách Đã Thanh Toán — Phinga.net" (welcome email = mail cảm ơn).
const MEO_PAID_SUBSCRIBE_URL = process.env.MEO_PAID_SUBSCRIBE_URL
  || 'https://meo.fususu.com/index.php/lists/vw428zqkzb69c/subscribe';

function vnDateTime() {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  const iso = d.toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)}`;
}

function vnd(n) {
  return Number(n || 0).toLocaleString('vi-VN');
}

async function sendPaidThanks(order) {
  if (!order || !order.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) {
    return { ok: false, skipped: true, reason: 'Không có email khách' };
  }
  try {
    const body = new URLSearchParams();
    body.append('EMAIL', order.email);
    body.append('FNAME', order.name || '');
    body.append('PHONE', order.phone || '');
    body.append('ADDRESS', order.address || '');
    body.append('SANPHAM', order.product || '');
    body.append('SOTIEN', vnd(order.amount));
    body.append('MADON', order.code || '');
    body.append('NGAYTT', vnDateTime());
    const r = await fetch(MEO_PAID_SUBSCRIBE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    if (!r.ok) {
      console.error('Meo paid subscribe HTTP', r.status, (await r.text()).slice(0, 200));
      return { ok: false, reason: `HTTP ${r.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error('Meo paid subscribe error:', err.message);
    return { ok: false, reason: err.message };
  }
}

module.exports = { sendPaidThanks };
