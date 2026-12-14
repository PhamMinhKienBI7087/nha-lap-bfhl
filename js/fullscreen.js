// Toàn màn hình cho điện thoại và máy tính bảng: ẩn thanh địa chỉ và thanh công cụ của trình duyệt để không che vùng thao tác.
// - Android (Chrome, Samsung Internet, Firefox…), iPad, máy tính: dùng Fullscreen API. Trình duyệt chỉ cho bật khi người dùng bấm,
//   trang web không tự bật được lúc xoay máy.
// - iPhone: Safari trên iPhone không có Fullscreen API cho trang web (chỉ video).
//   Cách dùng: Thêm vào Màn hình chính rồi mở từ biểu tượng đó (mất hẳn thanh của Safari). Nút này mở bảng hướng dẫn cách làm.
// - Mở trong ứng dụng khác (Zalo, Messenger, Facebook…): trình duyệt nhúng thường không cho toàn màn hình, nên hướng dẫn mở bằng Safari/Chrome.
(function () {
  const de = document.documentElement, UA = navigator.userAgent;
  const req = de.requestFullscreen || de.webkitRequestFullscreen;
  const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const enabled = () => !!req && document.fullscreenEnabled !== false && document.webkitFullscreenEnabled !== false;
  const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
  const isIPhone = /iPhone|iPod/.test(UA);
  const inApp = (/Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|TikTok|musical_ly/i.exec(UA) || [null])[0];
  const iosOther = isIPhone && /CriOS|FxiOS|EdgiOS|OPiOS/.test(UA);          // Chrome, Firefox, Edge trên iPhone
  // trang đang nằm trong khung của một trang hay ứng dụng khác (ví dụ bản xem thử): ở đó không có mục "Thêm vào Màn hình chính"
  const framed = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();
  const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  const landscape = () => matchMedia('(orientation: landscape)').matches;
  const ICON_IN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const ICON_OUT = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  const ICON_SHARE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-4px"><path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';

  const btn = document.getElementById('btnFull');
  let hint = null, hintTimer = 0, dismissed = false, guideEl = null;

  // ----- bảng hướng dẫn cho máy không bật được bằng nút -----
  function guideHTML() {
    const appName = inApp ? ({ FBAN: 'Facebook', FBAV: 'Facebook', FB_IAB: 'Facebook', MicroMessenger: 'WeChat', musical_ly: 'TikTok' }[inApp] || inApp.replace('/', '')) : '';
    if (isIPhone) {
      const first = framed
        ? `<p class="fs-note">Em đang xem Nhà Láp <b>bên trong một ứng dụng hoặc trang khác</b> (ví dụ bản xem thử), nên ở đây không có mục "Thêm vào Màn hình chính". Hãy mở <b>địa chỉ web của Nhà Láp</b> bằng <b>Safari</b> rồi làm 3 bước dưới.</p>`
        : (inApp || iosOther)
        ? `<p class="fs-note">Em đang mở Nhà Láp ${inApp ? 'bên trong ứng dụng ' + appName : 'bằng trình duyệt khác Safari'}. Trước hết hãy mở trang này bằng <b>Safari</b> (bấm nút ••• hoặc nút Chia sẻ rồi chọn "Mở bằng Safari" / "Mở bằng trình duyệt").</p>` : '';
      return `<h3>Toàn màn hình trên iPhone</h3>
        <p class="fs-note">iPhone không cho trang web tự bật toàn màn hình. Em thêm Nhà Láp vào Màn hình chính một lần, sau đó mở từ biểu tượng đó là luôn toàn màn hình.</p>${first}
        <div class="fs-way fs-wide"><ol><li>Trong Safari, bấm nút <b>Chia sẻ</b> ${ICON_SHARE}. Nếu không thấy, bấm nút <b>•••</b> trước.</li>
          <li>Kéo bảng Chia sẻ xuống, chọn <b>Thêm vào Màn hình chính</b> (Add to Home Screen), rồi bấm <b>Thêm</b>. Nếu không có mục này thì em chưa mở bằng Safari.</li>
          <li>Về Màn hình chính, mở <b>Nhà Láp</b> từ biểu tượng mới rồi xoay ngang máy: không còn thanh nào của Safari.</li></ol></div>`;
    }
    return `<h3>Toàn màn hình</h3>
      <p class="fs-note">${inApp ? 'Em đang mở Nhà Láp bên trong ứng dụng ' + appName + ', trình duyệt nhúng này không cho bật toàn màn hình.' : 'Trình duyệt này không cho trang web bật toàn màn hình.'}</p>
      <div class="fs-way"><ol><li>Bấm nút <b>⋮</b> hoặc <b>•••</b> ở góc màn hình.</li><li>Chọn <b>Mở bằng trình duyệt</b> (Chrome).</li><li>Trong Chrome, bấm nút toàn màn hình ở góc trên bên phải của Nhà Láp.</li></ol></div>`;
  }
  function openGuide() {
    hideHint();
    if (!guideEl) {
      guideEl = document.createElement('div'); guideEl.id = 'fsGuide';
      guideEl.innerHTML = '<div class="fs-card" role="dialog" aria-modal="true"><div class="fs-body"></div><button type="button" class="btn small fs-ok">Em hiểu rồi</button></div>';
      document.body.appendChild(guideEl);
      guideEl.addEventListener('click', e => { if (e.target === guideEl || e.target.classList.contains('fs-ok')) guideEl.classList.remove('on'); });
    }
    guideEl.querySelector('.fs-body').innerHTML = guideHTML();
    guideEl.classList.add('on');
  }

  function enter() {
    if (!enabled()) { openGuide(); return; }
    try {
      const p = req.call(de, { navigationUI: 'hide' });
      if (p && p.catch) p.catch(() => openGuide());
    } catch (e) { openGuide(); }
  }
  function leave() { try { if (exitFs && fsEl()) exitFs.call(document); } catch (e) {} }
  function toggle() { if (fsEl()) leave(); else enter(); }

  // ----- nút nhắc ở mép trên khi máy cảm ứng nằm ngang mà chưa toàn màn hình -----
  function showHint(text) {
    if (!hint) {
      hint = document.createElement('div'); hint.id = 'fsHint';
      hint.innerHTML = '<button type="button" class="fs-go"></button><button type="button" class="fs-x" aria-label="Đóng">✕</button>';
      document.body.appendChild(hint);
      hint.querySelector('.fs-x').addEventListener('click', e => { e.stopPropagation(); dismissed = true; hideHint(); });
      hint.querySelector('.fs-go').addEventListener('click', () => { enter(); hideHint(); });
    }
    hint.querySelector('.fs-go').innerHTML = ICON_IN + '<span>' + text + '</span>';
    hint.classList.add('on');
    clearTimeout(hintTimer); hintTimer = setTimeout(hideHint, 9000);
  }
  function hideHint() { if (hint) hint.classList.remove('on'); clearTimeout(hintTimer); }

  let lastKey = '';
  function check() {
    if (btn) { btn.innerHTML = fsEl() ? ICON_OUT : ICON_IN; btn.title = fsEl() ? 'Thoát toàn màn hình' : 'Toàn màn hình'; btn.setAttribute('aria-label', btn.title); }
    const want = isTouch && !dismissed && !fsEl() && !standalone() && landscape() && !(guideEl && guideEl.classList.contains('on'));
    const key = want ? 'show' : 'hide';
    if (!want) { hideHint(); lastKey = key; return; }
    if (key === lastKey) return;                 // chỉ nhắc lại khi vừa xoay ngang hoặc vừa thoát toàn màn hình, không nhắc mỗi lần cửa sổ đổi cỡ
    lastKey = key;
    showHint(enabled() ? 'Bấm để mở toàn màn hình' : isIPhone ? 'Cách mở toàn màn hình trên iPhone' : 'Cách mở toàn màn hình');
  }

  if (btn) {
    if (standalone() && !enabled()) btn.classList.add('hidden');   // đã mở từ Màn hình chính: không còn thanh trình duyệt, không cần nút
    btn.addEventListener('click', toggle);
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, check));
  window.addEventListener('orientationchange', () => setTimeout(check, 350));
  window.addEventListener('resize', () => { clearTimeout(check.t); check.t = setTimeout(check, 250); });
  check();
  window.NL = window.NL || {};
  NL.fullscreen = { enter, leave, toggle, openGuide, get on() { return !!fsEl(); }, get supported() { return enabled(); }, get standalone() { return standalone(); } };
})();
