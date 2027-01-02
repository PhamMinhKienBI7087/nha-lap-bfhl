// Danh mục bài thí nghiệm của các lab tầng 4′ đã dựng theo khung mới (ngoài Lab Hóa sinh) và gói mã của từng bài.
// Gói nội dung (js/labs/<tên gói>.js) chỉ được nạp khi học sinh mở bài, để trang chính vào nhanh.
// Thêm bài mới: ghi mã bàn và tên gói vào NL.BUILT[lab]; gói dùng chung tệp nào thì khai ở NL.BUNDLES.
// Tệp này phải nạp trước floor4p.js.
window.NL = window.NL || {};
(function () {
  NL.LABCODE = { hs: 'HS', tb: 'TB', vsv: 'VS', sltv: 'TV', sldv: 'DV', dtth: 'DT', sth: 'ST' };
  // lab → { 'mã bàn': 'tên gói' }
  NL.BUILT = {
    tb: { '1.1': 'tb-k1', '1.2': 'tb-k1', '1.3': 'tb-k1', '1.4': 'tb-k1', '1.5': 'tb-k1', '1.6': 'tb-k1', '2.1': 'tb-k2', '2.2': 'tb-k2', '2.3': 'tb-k2', '2.4': 'tb-k2', '3.1': 'tb-k3', '3.2': 'tb-k3', '3.3': 'tb-k3', '3.4': 'tb-k3', '4.1': 'tb-k4', '4.2': 'tb-k4', '4.3': 'tb-k4', '4.4': 'tb-k4' },
    vsv: { '1.1': 'vs-k1', '1.2': 'vs-k1', '1.3': 'vs-k1', '1.4': 'vs-k1' },
    sltv: {},
    sldv: {},
    dtth: {},
    sth: {}
  };
  // tên gói → các tệp dùng chung phải có trước (nạp theo thứ tự, mỗi tệp một lần)
  const SCOPE = ['js/lab-scope.js', 'js/lab-bk.js', 'js/lab-spec.js', 'js/lab-scenes.js'];   // kính hiển vi ảo, đồ nghề làm tiêu bản, mẫu vật vẽ, cảnh dùng chung
  NL.BUNDLES = {
    'tb-k1': SCOPE, 'tb-k2': SCOPE,
    'tb-k3': SCOPE.concat(['js/lab-spec-k3.js']),   // Khu 3 có tệp mẫu vật riêng (đầu rễ hành, …), các khu khác không phải tải
    'tb-k4': SCOPE,
    'vs-k1': SCOPE   // Lab Vi sinh vật học · Khu 1
  };
  // ----- mô hình 3D ở phòng mô hình của các lab tầng 4′ (ngoài Lab Hóa sinh, vốn nạp sẵn) -----
  // lab → { 'mã bục': 'tên gói' }; gói js/labs/<tên gói>.js chỉ nạp khi học sinh mở mô hình lần đầu.
  // Thêm mô hình mới: ghi mã bục và tên gói vào NL.MBUILT[lab]; mã mô hình = mã lab + 'M' + mã bục bỏ dấu chấm (TBM11).
  NL.MBUILT = {
    tb: { '1.1': 'tbm-k1', '1.2': 'tbm-k1', '2.1': 'tbm-k2', '2.2': 'tbm-k2', '2.3': 'tbm-k2', '2.4': 'tbm-k2', '3.1': 'tbm-k3', '3.2': 'tbm-k3', '3.3': 'tbm-k3', '3.4': 'tbm-k3', '4.1': 'tbm-k4', '4.2': 'tbm-k4', '4.3': 'tbm-k4', '4.4': 'tbm-k4', '5.1': 'tbm-k5', '5.2': 'tbm-k5' },
    vsv: {},
    sltv: {},
    sldv: {},
    dtth: {},
    sth: {}
  };
  const MKIT = ['js/models/mh-kit.js'];   // bộ dựng hình dùng chung của các phòng mô hình mới
  Object.assign(NL.BUNDLES, { 'tbm-k1': MKIT, 'tbm-k2': MKIT, 'tbm-k3': MKIT, 'tbm-k4': MKIT.concat(['js/models/data/hsd-insr.js']), 'tbm-k5': MKIT });   // gói mô hình → tệp dùng chung phải có trước
  const MRX = /^(TB|VS|TV|DV|DT|ST)M(\d)(\d)$/;
  NL.modelId = (lab, code) => NL.LABCODE[lab] + 'M' + String(code).replace('.', '');
  // mã mô hình → { lab, code, bundle }; null nếu không phải mô hình nạp trễ hoặc mô hình chưa dựng
  NL.modelInfo = id => {
    const m = MRX.exec(String(id || '').toUpperCase()); if (!m) return null;
    const lab = Object.keys(NL.LABCODE).find(k => NL.LABCODE[k] === m[1]), code = m[2] + '.' + m[3];
    const b = (NL.MBUILT[lab] || {})[code];
    return b ? { lab, code, bundle: b } : null;
  };
  const RX = /^(HS|TB|VS|TV|DV|DT|ST)(\d)(\d)$/;
  NL.expId = (lab, code) => NL.LABCODE[lab] + String(code).replace('.', '');
  // mã bài → { lab, code, bundle }; null nếu không phải mã bài tầng 4′ hoặc bài chưa dựng. Lab Hóa sinh nạp sẵn nên bundle = null.
  NL.expInfo = id => {
    const m = RX.exec(String(id || '').toUpperCase()); if (!m) return null;
    const lab = Object.keys(NL.LABCODE).find(k => NL.LABCODE[k] === m[1]), code = m[2] + '.' + m[3];
    if (lab === 'hs') return NL.hs && NL.hs.list && NL.hs.list[m[0]] ? { lab, code, bundle: null } : null;
    const b = (NL.BUILT[lab] || {})[code];
    return b ? { lab, code, bundle: b } : null;
  };
  const state = {};   // src → 'loading' | 'ok' | 'fail'
  const wait = {};    // src → [cb]
  function loadScript(src, cb) {
    if (state[src] === 'ok') { cb(true); return; }
    (wait[src] = wait[src] || []).push(cb);
    if (state[src] === 'loading') return;
    state[src] = 'loading';
    const s = document.createElement('script'); s.src = src; s.async = false;
    const fin = ok => { state[src] = ok ? 'ok' : 'fail'; const q = wait[src]; wait[src] = []; if (!ok) s.remove(); q.forEach(f => f(ok)); };
    s.onload = () => fin(true); s.onerror = () => fin(false);
    document.head.appendChild(s);
  }
  // Nạp một gói bài (kèm các tệp dùng chung của nó). cb(true) khi đã nạp xong, cb(false) khi không tải được (mất mạng).
  NL.loadBundle = (name, cb) => {
    const files = (NL.BUNDLES[name] || []).concat(['js/labs/' + name + '.js']); let k = 0;
    const next = ok => { if (!ok) { cb(false); return; } if (k >= files.length) { cb(true); return; } loadScript(files[k++], next); };
    next(true);
  };
})();
