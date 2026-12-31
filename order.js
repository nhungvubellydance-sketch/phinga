/* Form đặt mua sách giấy Phinga.net + QR thanh toán (dùng chung trang chủ & trang đọc sách) */
(function () {
  if (window.__ordReady) return;
  window.__ordReady = true;

  var PRODUCTS = {
    phiduc: { title: 'Cuốn Sách: Phi Dục — Chữa Lành Tính Nữ', label: 'Phi Dục (228.000đ)', price: 228000 },
    phinga: { title: 'Cuốn Sách: Phi Ngã — Khổ Đau Không Trở Lại', label: 'Phi Ngã (250.000đ)', price: 250000 },
    combo: { title: 'Combo 2 cuốn: Phi Dục + Phi Ngã', label: 'Combo 2 cuốn — Tiết kiệm 78.000đ (400.000đ)', price: 400000 }
  };

  var ACCOUNT = { bankCode: 'TCB', bankName: 'Techcombank', stk: '19035427634018', name: 'PHAM THU TRANG' };
  var HOTLINE = '0961865798';
  var HOTLINE_DISPLAY = '0961 865 798';
  var ZALO = 'https://zalo.me/g/hjq2jotsedc9dtedeh3y';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function vnd(n) { return Number(n || 0).toLocaleString('vi-VN'); }

  var css = ''
    + '.ord-overlay{position:fixed;inset:0;z-index:9999;background:rgba(2,20,32,.82);backdrop-filter:blur(4px);display:none;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto;font-family:"Plus Jakarta Sans","Segoe UI",Roboto,Arial,sans-serif;}'
    + '.ord-overlay.open{display:flex;}'
    + '.ord-box{background:#fff;color:#1e293b;border-radius:22px;max-width:560px;width:100%;margin:24px auto 40px;padding:22px 20px 24px;box-shadow:0 24px 60px rgba(0,0,0,.35);border:2px solid #7dd3fc;position:relative;}'
    + '.ord-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:14px;}'
    + '.ord-kicker{font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#096886;background:#ecfeff;border:1px solid #a5f3fc;border-radius:999px;padding:4px 10px;display:inline-block;}'
    + '.ord-title{font-family:Georgia,"Times New Roman",serif;font-size:23px;line-height:1.2;font-weight:700;color:#041e2d;margin:8px 0 4px;}'
    + '.ord-sub{font-size:12.5px;color:#475569;line-height:1.55;margin:0;}'
    + '.ord-x{width:34px;height:34px;border-radius:50%;border:1px solid #e2e8f0;background:#f1f5f9;color:#475569;cursor:pointer;font-size:15px;font-weight:700;flex-shrink:0;}'
    + '.ord-x:hover{background:#e2e8f0;}'
    + '.ord-field{margin-bottom:12px;}'
    + '.ord-label{display:block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#1e3a4c;margin-bottom:5px;}'
    + '.ord-input,.ord-select,.ord-textarea{width:100%;box-sizing:border-box;padding:11px 13px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;font-size:14px;color:#0f172a;font-family:inherit;outline:none;}'
    + '.ord-input:focus,.ord-select:focus,.ord-textarea:focus{border-color:#096886;box-shadow:0 0 0 3px rgba(9,104,134,.15);background:#fff;}'
    + '.ord-textarea{resize:vertical;min-height:64px;}'
    + '.ord-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;}'
    + '@media(max-width:480px){.ord-grid2{grid-template-columns:1fr;}}'
    + '.ord-btn{width:100%;padding:14px 16px;border:none;border-radius:14px;cursor:pointer;font-weight:800;font-size:13.5px;letter-spacing:.04em;text-transform:uppercase;color:#fff;background:linear-gradient(135deg,#ff7a00,#f59e0b,#ea580c);box-shadow:0 10px 24px rgba(234,88,12,.3);font-family:inherit;}'
    + '.ord-btn:disabled{opacity:.65;cursor:wait;}'
    + '.ord-btn-teal{background:#096886;box-shadow:none;}'
    + '.ord-btn-ghost{background:#fff;color:#0f172a;border:1px solid #cbd5e1;box-shadow:none;text-transform:none;letter-spacing:0;font-weight:700;font-size:13px;}'
    + '.ord-err{background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;border-radius:12px;padding:10px 12px;font-size:12.5px;margin-bottom:10px;display:none;}'
    + '.ord-privacy{font-size:11px;color:#64748b;text-align:center;margin:10px 0 0;line-height:1.5;}'
    + '.ord-code{display:inline-block;background:#ecfdf5;border:1.5px dashed #34d399;color:#047857;font-weight:800;font-size:15px;border-radius:10px;padding:6px 14px;letter-spacing:.04em;margin:4px 0 10px;}'
    + '.ord-summary{background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;font-size:13px;margin-bottom:12px;}'
    + '.ord-summary div{display:flex;justify-content:space-between;gap:10px;padding:3px 0;}'
    + '.ord-summary span:first-child{color:#64748b;}'
    + '.ord-summary span:last-child{font-weight:700;text-align:right;}'
    + '.ord-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;}'
    + '.ord-tab{padding:10px 8px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;}'
    + '.ord-tab.active-nhung{border:2px solid #ff7a00;background:#fff7ed;color:#c2410c;}'
    + '.ord-tab.active-trang{border:2px solid #096886;background:#ecfeff;color:#0e7490;}'
    + '.ord-qrwrap{background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:14px;text-align:center;margin-bottom:12px;}'
    + '.ord-qr{width:200px;height:200px;margin:0 auto 10px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:6px;box-sizing:border-box;}'
    + '.ord-qr img{width:100%;height:100%;object-fit:contain;display:block;}'
    + '.ord-rows{font-size:12px;text-align:left;max-width:320px;margin:0 auto;}'
    + '.ord-rows div{display:flex;justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px solid #e2e8f0;}'
    + '.ord-rows div:last-child{border-bottom:none;}'
    + '.ord-rows span:first-child{color:#64748b;}'
    + '.ord-rows span:last-child{font-weight:700;color:#0f172a;text-align:right;word-break:break-word;}'
    + '.ord-note{background:#ecfeff;border:1px solid #a5f3fc;border-radius:12px;padding:11px 13px;font-size:12px;color:#155e75;line-height:1.6;margin-bottom:12px;}'
    + '.ord-note-warn{background:#fffbeb;border-color:#fcd34d;color:#92400e;}'
    + '.ord-link{display:block;text-align:center;text-decoration:none;padding:13px 14px;border-radius:13px;background:#096886;color:#fff;font-weight:800;font-size:12.5px;letter-spacing:.04em;text-transform:uppercase;margin-bottom:8px;}'
    + '.ord-copy{cursor:pointer;border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:8px;font-size:11px;font-weight:700;padding:4px 8px;margin-left:6px;font-family:inherit;}'
    + '.ord-hidden{display:none !important;}'
    + '.ord-upsell{margin-top:9px;}'
    + '.ord-upsell .up-box{display:flex;gap:10px;align-items:center;justify-content:space-between;background:linear-gradient(135deg,#fff7ed,#ecfeff);border:1.5px dashed #fb923c;border-radius:13px;padding:10px 12px;font-size:12px;line-height:1.55;color:#7c2d12;}'
    + '.ord-upsell .up-box b{color:#c2410c;}'
    + '.ord-upsell .up-ok{background:#ecfdf5;border:1.5px solid #34d399;color:#065f46;}'
    + '.ord-upsell .up-ok b{color:#047857;}'
    + '.ord-upsell .up-btn{flex-shrink:0;border:0;cursor:pointer;border-radius:999px;padding:8px 13px;font-size:11.5px;font-weight:800;font-family:inherit;color:#fff;background:linear-gradient(135deg,#ff7a00,#ea580c);white-space:nowrap;}';

  var html = ''
    + '<div class="ord-overlay" id="ordOverlay">'
    + '  <div class="ord-box" role="dialog" aria-modal="true">'
    + '    <div class="ord-head">'
    + '      <div>'
    + '        <span class="ord-kicker" id="ordKicker">Đặt mua sách giấy</span>'
    + '        <h3 class="ord-title" id="ordTitle">Thông tin nhận sách</h3>'
    + '        <p class="ord-sub" id="ordSubtitle">Điền thông tin để Trang biết địa chỉ gửi sách. Sau đó quét QR chuyển khoản — đơn sẽ vào Sổ Đơn Hàng ngay.</p>'
    + '      </div>'
    + '      <button class="ord-x" type="button" id="ordCloseBtn" aria-label="Đóng">✕</button>'
    + '    </div>'

    // VIEW 1: FORM
    + '    <form id="ordForm" novalidate>'
    + '      <div class="ord-err" id="ordError"></div>'
    + '      <div class="ord-field">'
    + '        <label class="ord-label" for="ordProduct">Chọn sản phẩm *</label>'
    + '        <select class="ord-select" id="ordProduct">'
    + '          <option value="phiduc">Phi Dục — Chữa Lành Tính Nữ (228.000đ)</option>'
    + '          <option value="phinga">Phi Ngã — Khổ Đau Không Trở Lại (250.000đ)</option>'
    + '          <option value="combo">Combo 2 cuốn Phi Dục + Phi Ngã — 400.000đ (tiết kiệm 78k)</option>'
    + '        </select>'
    + '        <div class="ord-upsell" id="ordUpsell"></div>'
    + '      </div>'
    + '      <div class="ord-grid2">'
    + '        <div class="ord-field">'
    + '          <label class="ord-label" for="ordName">Họ và tên *</label>'
    + '          <input class="ord-input" id="ordName" type="text" required placeholder="Ví dụ: Nguyễn Thu Hà">'
    + '        </div>'
    + '        <div class="ord-field">'
    + '          <label class="ord-label" for="ordPhone">SĐT / Zalo *</label>'
    + '          <input class="ord-input" id="ordPhone" type="tel" required placeholder="0912 345 678">'
    + '        </div>'
    + '      </div>'
    + '      <div class="ord-field">'
    + '        <label class="ord-label" for="ordEmail">Email (nhận mail xác nhận đơn) *</label>'
    + '        <input class="ord-input" id="ordEmail" type="email" required placeholder="ban@gmail.com">'
    + '      </div>'
    + '      <div class="ord-field">'
    + '        <label class="ord-label" for="ordAddress">Địa chỉ nhận sách đầy đủ *</label>'
    + '        <textarea class="ord-textarea" id="ordAddress" required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"></textarea>'
    + '      </div>'
    + '      <div class="ord-field">'
    + '        <label class="ord-label" for="ordNote">Ghi chú thêm (không bắt buộc)</label>'
    + '        <input class="ord-input" id="ordNote" type="text" placeholder="Ví dụ: gọi trước khi giao, cần ký tên tặng...">'
    + '      </div>'
    + '      <button class="ord-btn" type="submit" id="ordSubmitBtn">Ghi Nhận Đơn &amp; Mở Mã QR Thanh Toán ➔</button>'
    + '      <p class="ord-privacy">🔒 Thông tin chỉ dùng để liên hệ giao sách. Đơn được lưu vào sổ đơn hàng &amp; email xác nhận gửi tới bạn ngay.</p>'
    + '    </form>'

    // VIEW 2: PAYMENT
    + '    <div id="ordPayView" class="ord-hidden">'
    + '      <div style="text-align:center;">'
    + '        <div style="font-size:12px;font-weight:800;color:#047857;text-transform:uppercase;letter-spacing:.08em;">✅ Đã ghi nhận đơn hàng</div>'
    + '        <div class="ord-code" id="ordCode">PH000000-0000</div>'
    + '      </div>'
    + '      <div class="ord-summary" id="ordSummary"></div>'
    + '      <div class="ord-qrwrap">'
    + '        <div class="ord-qr"><img id="ordQrImg" alt="Mã VietQR thanh toán"></div>'
    + '        <div class="ord-rows">'
    + '          <div><span>Ngân hàng</span><span id="ordBank">Techcombank</span></div>'
    + '          <div><span>Chủ tài khoản</span><span id="ordAccName">PHAM THU TRANG</span></div>'
    + '          <div><span>Số tài khoản</span><span id="ordStk">19035427634018</span></div>'
    + '          <div><span>Số tiền</span><span id="ordAmount" style="color:#c2410c;font-weight:800;">228.000 VNĐ</span></div>'
    + '          <div><span>Nội dung CK</span><span id="ordMemo">09xxxxxxxx</span></div>'
    + '          <div><span>Hotline xác nhận (Trang)</span><span><a href="tel:' + HOTLINE + '" style="color:#096886;text-decoration:none;font-weight:800;">' + HOTLINE_DISPLAY + '</a></span></div>'
    + '        </div>'
    + '      </div>'
    + '      <div class="ord-note">'
    + '        📦 Đơn <strong id="ordCode2"></strong> đã vào <strong>Sổ Đơn Hàng</strong>. Email xác nhận đang được gửi tới <strong id="ordEmail2"></strong>.<br>'
    + '        Sau khi chuyển khoản, hãy nhắn vào <strong>nhóm Zalo</strong> hoặc gọi <strong>hotline ' + HOTLINE_DISPLAY + ' (Trang)</strong> để được xác nhận nhanh nhất. Sách sẽ được gửi về:<br><strong id="ordAddr2"></strong>'
    + '      </div>'
    + '      <div class="ord-note ord-note-warn">'
    + '        ⚠️ Chuyển đúng số tiền và ghi <strong>đúng SĐT của bạn</strong> vào nội dung CK (để Trang đối chiếu nhanh). Không thấy email xác nhận? Kiểm tra mục <strong>Quảng cáo / Spam</strong>.<br>'
    + '        💡 Quét mã QR bằng App ngân hàng bất kỳ để tự điền đúng số tiền và nội dung chuyển khoản.'
    + '      </div>'
    + '      <a class="ord-link" href="' + ZALO + '" target="_blank" rel="noopener">💬 Đã chuyển khoản ➔ vào nhóm Zalo báo nhận</a>'
    + '      <a class="ord-link" style="background:#0f766e;" href="tel:' + HOTLINE + '">📞 Gọi hotline Trang: ' + HOTLINE_DISPLAY + '</a>'
    + '      <button type="button" class="ord-btn ord-btn-ghost" id="ordDoneBtn">Đóng cửa sổ</button>'
    + '    </div>'
    + '  </div>'
    + '</div>';

  var styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  var wrap = document.createElement('div');
  wrap.innerHTML = html;
  document.body.appendChild(wrap.firstChild);

  var $ = function (id) { return document.getElementById(id); };
  var overlay = $('ordOverlay');
  var lastOrder = null;

  function showError(msg) {
    var el = $('ordError');
    if (!msg) { el.style.display = 'none'; el.textContent = ''; return; }
    el.textContent = msg;
    el.style.display = 'block';
  }

  function renderUpsell() {
    var el = $('ordUpsell');
    if (!el) return;
    var key = $('ordProduct').value;
    if (key === 'combo') {
      el.innerHTML = '<div class="up-box up-ok"><div>✅ Bạn đang chọn <b>Combo 2 cuốn</b> (Phi Dục + Phi Ngã) — tiết kiệm <b>78.000đ</b>.</div></div>';
      return;
    }
    var add = key === 'phinga'
      ? '<b>Phi Dục — Chữa Lành Tính Nữ</b> (228.000đ)'
      : '<b>Phi Ngã — Khổ Đau Không Trở Lại</b> (250.000đ)';
    el.innerHTML = '<div class="up-box"><div>🔥 Mua kèm ' + add + ' → nâng lên <b>Combo 2 cuốn chỉ 400.000đ</b>, tiết kiệm <b>78.000đ</b>.</div>'
      + '<button type="button" class="up-btn" data-upsell="combo">Chọn Combo 2 cuốn</button></div>';
  }

  function openOrderForm(productKey) {
    lastOrder = null;
    showError('');
    $('ordForm').classList.remove('ord-hidden');
    $('ordPayView').classList.add('ord-hidden');
    $('ordKicker').textContent = 'Đặt mua sách giấy';
    $('ordTitle').textContent = 'Thông tin nhận sách';
    $('ordSubtitle').textContent = 'Điền thông tin để Trang biết địa chỉ gửi sách. Sau đó quét QR chuyển khoản — đơn sẽ vào Sổ Đơn Hàng ngay.';
    if (productKey && PRODUCTS[productKey]) $('ordProduct').value = productKey;
    renderUpsell();
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { try { $('ordName').focus(); } catch (e) {} }, 60);
  }

  function closeOrderForm() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function updatePaymentQR() {
    if (!lastOrder) return;
    var p = lastOrder.product;
    $('ordBank').textContent = ACCOUNT.bankName;
    $('ordAccName').textContent = ACCOUNT.name;
    $('ordStk').innerHTML = esc(ACCOUNT.stk) + ' <button type="button" class="ord-copy" data-copy="' + esc(ACCOUNT.stk) + '">Copy</button>';
    $('ordAmount').textContent = vnd(p.price) + ' VNĐ';
    $('ordMemo').innerHTML = esc(lastOrder.memo) + ' <button type="button" class="ord-copy" data-copy="' + esc(lastOrder.memo) + '">Copy</button>';
    var qr = 'https://img.vietqr.io/image/' + ACCOUNT.bankCode + '-' + ACCOUNT.stk + '-compact2.png?amount=' + p.price +
      '&addInfo=' + encodeURIComponent(lastOrder.memo) + '&accountName=' + encodeURIComponent(ACCOUNT.name);
    $('ordQrImg').src = qr;
  }

  $('ordProduct').addEventListener('change', renderUpsell);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeOrderForm();
    var up = e.target.closest ? e.target.closest('[data-upsell]') : null;
    if (up) {
      $('ordProduct').value = up.getAttribute('data-upsell');
      renderUpsell();
      return;
    }
    var cp = e.target.closest ? e.target.closest('[data-copy]') : null;
    if (cp) {
      var val = cp.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () {
          var old = cp.textContent; cp.textContent = 'Đã copy'; setTimeout(function () { cp.textContent = old; }, 1500);
        });
      } else {
        var ta = document.createElement('textarea'); ta.value = val; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        var old2 = cp.textContent; cp.textContent = 'Đã copy'; setTimeout(function () { cp.textContent = old2; }, 1500);
      }
    }
  });
  $('ordCloseBtn').addEventListener('click', closeOrderForm);
  $('ordDoneBtn').addEventListener('click', closeOrderForm);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.classList.contains('open')) closeOrderForm(); });

  $('ordForm').addEventListener('submit', function (e) {
    e.preventDefault();
    showError('');
    var productKey = $('ordProduct').value;
    var payload = {
      product: productKey,
      name: $('ordName').value.trim(),
      phone: $('ordPhone').value.trim(),
      email: $('ordEmail').value.trim(),
      address: $('ordAddress').value.trim(),
      note: $('ordNote').value.trim(),
      src: 'phinga.net'
    };
    if (payload.name.length < 2) { showError('Vui lòng nhập họ tên của bạn.'); $('ordName').focus(); return; }
    if (payload.phone.replace(/[^\d+]/g, '').length < 9) { showError('Số điện thoại / Zalo chưa đúng.'); $('ordPhone').focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) { showError('Email chưa đúng, bạn kiểm tra lại giúp nhé.'); $('ordEmail').focus(); return; }
    if (payload.address.length < 8) { showError('Vui lòng nhập địa chỉ nhận sách đầy đủ (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành).'); $('ordAddress').focus(); return; }

    var btn = $('ordSubmitBtn');
    var oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Đang ghi nhận đơn...';

    fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .then(function (res) {
        if (!res.ok || !res.data || !res.data.ok) {
          throw new Error((res.data && res.data.error) || 'Không gửi được đơn, bạn thử lại giúp nhé.');
        }
        var d = res.data;
        var memoPhone = payload.phone.replace(/[^\d+]/g, '').replace(/^\+84/, '0');
        lastOrder = { code: d.code, product: d.product, memo: d.memo || memoPhone, name: payload.name, phone: payload.phone, email: payload.email, address: payload.address };
        // Ghi nhớ lead trong máy (dự phòng)
        try {
          var arr = JSON.parse(localStorage.getItem('phinga_orders') || '[]');
          arr.push({ code: d.code, at: new Date().toISOString(), product: d.product.label, name: payload.name, phone: payload.phone, email: payload.email, address: payload.address });
          localStorage.setItem('phinga_orders', JSON.stringify(arr));
        } catch (_) {}

        $('ordForm').classList.add('ord-hidden');
        $('ordPayView').classList.remove('ord-hidden');
        $('ordKicker').textContent = 'Bước 2/2 • Thanh toán';
        $('ordTitle').textContent = 'Quét QR để hoàn tất đơn hàng';
        $('ordSubtitle').textContent = 'Đơn của bạn đã được lưu. Chuyển khoản đúng số tiền và nội dung bên dưới.';
        $('ordCode').textContent = d.code;
        $('ordCode2').textContent = d.code;
        $('ordEmail2').textContent = payload.email;
        $('ordAddr2').textContent = payload.address;
        $('ordSummary').innerHTML =
          '<div><span>Mã đơn</span><span>' + esc(d.code) + '</span></div>' +
          '<div><span>Sản phẩm</span><span>' + esc(d.product.title) + '</span></div>' +
          '<div><span>Số tiền</span><span style="color:#c2410c;">' + vnd(d.product.price) + ' VNĐ</span></div>' +
          '<div><span>Người nhận</span><span>' + esc(payload.name) + ' — ' + esc(payload.phone) + '</span></div>';
        updatePaymentQR();
        overlay.scrollTop = 0;
      })
      .catch(function (err) {
        showError(err && err.message ? err.message : 'Không gửi được đơn, bạn thử lại giúp nhé.');
      })
      .then(function () {
        btn.disabled = false;
        btn.textContent = oldText;
      });
  });

  // Tương thích với các nút cũ gọi openPaymentModal(tên, giá, memo)
  window.openOrderForm = openOrderForm;
  window.closeOrderForm = closeOrderForm;
  window.openPaymentModal = function (productName, price, memoPrefix) {
    var key = 'phiduc';
    var s = (String(productName || '') + ' ' + String(memoPrefix || '')).toLowerCase();
    if (s.indexOf('combo') >= 0) key = 'combo';
    else if (s.indexOf('phi nga') >= 0 || s.indexOf('phinga') >= 0 || s.indexOf('phi_nga') >= 0 || s.indexOf('phi ngã') >= 0) key = 'phinga';
    else if (s.indexOf('phi duc') >= 0 || s.indexOf('phiduc') >= 0 || s.indexOf('phi dục') >= 0) key = 'phiduc';
    openOrderForm(key);
  };
})();
