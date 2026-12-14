// Toàn màn hình cho điện thoại và máy tính bảng: ẩn thanh địa chỉ và thanh công cụ của trình duyệt để không che vùng thao tác.
// - Android, iPad, máy tính: dùng Fullscreen API của trình duyệt (phải do người dùng bấm, trình duyệt không cho tự bật khi xoay máy).
// - iPhone: Safari trên iPhone không cho trang web bật toàn màn hình. Cách duy nhất là "Thêm vào Màn hình chính" rồi mở từ biểu tượng đó.
// Khi máy cảm ứng xoay ngang mà chưa toàn màn hình, một nút nhắc hiện ở giữa mép trên; bấm vào là bật.
(function () {
  const de = document.documentElement;
  const req = de.requestFullscreen || de.webkitRequestFullscreen;
  const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
  const isIPhone = /iPhone|iPod/.test(navigator.userAgent);
  const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  const landscape = () => matchMedia('(orientation: landscape)').matches;
  const IPHONE_TIP = 'iPhone: bấm nút Chia sẻ của Safari, chọn "Thêm vào Màn hình chính", rồi mở Nhà Láp từ biểu tượng đó để dùng toàn màn hình';
  const ICON_IN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const ICON_OUT = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';

  const btn = document.getElementById('btnFull');
  let hint = null, hintTimer = 0, dismissed = false;

  function say(text) { if (window.NL && NL.helpers && NL.helpers.toast) NL.helpers.toast(text, 7000); else showHint(text, false); }
  function enter() {
    if (!req) { say(isIPhone ? IPHONE_TIP : 'Trình duyệt này không hỗ trợ toàn màn hình'); return; }
    try {
      const p = req.call(de, { navigationUI: 'hide' });
      if (p && p.catch) p.catch(() => say('Trình duyệt chưa cho bật toàn màn hình, em bấm lại lần nữa nhé'));
    } catch (e) { say('Trình duyệt chưa cho bật toàn màn hình'); }
  }
  function leave() { try { if (exitFs && fsEl()) exitFs.call(document); } catch (e) {} }
  function toggle() { if (fsEl()) leave(); else enter(); }

  function showHint(text, clickable) {
    if (!hint) {
      hint = document.createElement('div'); hint.id = 'fsHint';
      hint.innerHTML = '<button type="button" class="fs-go"></button><button type="button" class="fs-x" aria-label="Đóng">✕</button>';
      document.body.appendChild(hint);
      hint.querySelector('.fs-x').addEventListener('click', e => { e.stopPropagation(); dismissed = true; hideHint(); });
      hint.querySelector('.fs-go').addEventListener('click', () => { if (hint.dataset.go === '1') { enter(); hideHint(); } });
    }
    hint.dataset.go = clickable ? '1' : '0';
    hint.querySelector('.fs-go').innerHTML = clickable ? ICON_IN + '<span>' + text + '</span>' : '<span>' + text + '</span>';
    hint.classList.add('on');
    clearTimeout(hintTimer); hintTimer = setTimeout(hideHint, clickable ? 9000 : 12000);
  }
  function hideHint() { if (hint) hint.classList.remove('on'); clearTimeout(hintTimer); }

  // Nhắc khi máy cảm ứng đang nằm ngang mà chưa toàn màn hình
  function check() {
    if (btn) { btn.innerHTML = fsEl() ? ICON_OUT : ICON_IN; btn.title = fsEl() ? 'Thoát toàn màn hình' : 'Toàn màn hình'; btn.setAttribute('aria-label', btn.title); }
    if (!isTouch || dismissed || fsEl() || standalone() || !landscape()) { hideHint(); return; }
    if (req) showHint('Bấm để mở toàn màn hình', true);
    else if (isIPhone) showHint(IPHONE_TIP, false);
  }

  if (btn) {
    if (!req && !isIPhone) btn.classList.add('hidden');      // trình duyệt không hỗ trợ và cũng không phải iPhone: ẩn nút
    if (standalone() && !req) btn.classList.add('hidden');   // iPhone đã mở từ Màn hình chính: đã toàn màn hình sẵn
    btn.addEventListener('click', toggle);
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, check));
  window.addEventListener('orientationchange', () => setTimeout(check, 350));
  window.addEventListener('resize', () => { clearTimeout(check.t); check.t = setTimeout(check, 250); });
  check();
  window.NL = window.NL || {}; NL.fullscreen = { enter, leave, toggle, get on() { return !!fsEl(); }, get supported() { return !!req; } };
})();
