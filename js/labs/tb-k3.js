// Lab Tế bào học · Khu 3 «Chu kì tế bào và phân bào». Gói này chỉ nạp khi học sinh mở một bài của khu (khai trong js/labs/manifest.js).
// Dựng theo bản kịch bản «Nhà Láp – Kịch bản thí nghiệm và mô hình 3D của 7 lab tầng Sinh học», tab «TN · Tế bào học», Khu 3.
// Nguồn của từng bài và mức đã đọc: sổ nguồn Khu 3 của Lab Tế bào học trong Project. Mẫu vật vẽ của khu nằm ở js/lab-spec-k3.js.
(function () {
  const K = NL.bk, SC = NL.scope, A = NL.art, fs = NL.hs.fs, vn = NL.hs.vn, shuffle = NL.hs.shuffle;
  // cảnh làm tiêu bản, cảnh soi kính, cảnh đo, cảnh phóng to: dùng chung, nằm ở js/lab-scenes.js
  const { waitSharp, autoFocus, SHELF_AT, prepScene, scopeScene, measureScene, measureSteps, meanStep, plainSlide, formStep, zoomScene, snapPng, stage, INK } = NL.scn;
  const D = NL.scn.def('tb');

  // =====================================================================================================
  // TB31 · QUAN SÁT TIÊU BẢN NGUYÊN PHÂN (đầu rễ hành)
  // Nguồn. SGK Sinh học 10 Cánh Diều, bài 15, trang 92 (qua bản chép của VietJack, mở lại 29/12/2026): củ hành ngâm nước tới khi rễ dài 0,5–2 cm; cắt 5–10 đầu rễ dài 2–3 mm
  //   vào đĩa đồng hồ có nước; hút nước, cho khoảng 1 mL HCl 1,5 N, khoảng 5 phút ở khoảng 60 °C (HCl làm mềm đầu rễ, giúp dàn đều tế bào); hút bỏ HCl, cho 1 mL carmine acetic 2%
  //   (hoặc orcein acetic 2%), khoảng 10 phút; dùng kim mũi mác lấy 1–2 mm đầu rễ đặt lên lam có sẵn giọt acid acetic 5%, đậy lamen, ép bằng đầu bút theo hình tròn, thấm nước thừa;
  //   soi 10× rồi 40×. SGK Kết nối tri thức, bài 18 (VietJack): kẹp giấy thấm, gõ nhẹ bằng đầu bút chì; mô tả từng kì (kì đầu: nhiễm sắc thể co xoắn, màng nhân tiêu biến; kì giữa:
  //   xếp một hàng ở mặt phẳng xích đạo; kì sau: phân li về hai cực; kì cuối: nhiễm sắc thể nằm trong nhân mới, tế bào chất phân chia).
  //   Practical Biology «Investigating mitosis in allium root tip squash» (mở lại 29/12/2026): HCl phá liên kết giữa các thành tế bào nên mô ép được thành một lớp tế bào;
  //   vùng phân sinh có tế bào nhỏ, gần vuông, nhân lớn so với tế bào; tế bào còn chồng lên nhau thì ép lại, không để lamen trượt sang bên; dung dịch thừa làm mẫu trôi ra mép lamen.
  //   Atlas mô học thực vật và động vật, ĐH Vigo (trang mô phân sinh ngọn rễ hành, mở 29/12/2026): mô phân sinh nằm ngay sau chóp rễ; xa chóp hơn tế bào chia ít dần rồi ngừng,
  //   dài ra theo trục rễ; các lần phân chia không đồng bộ. Hành có 2n = 16 (Abubakar và cs. 2025, Horticulturae 11: 154).
  //   Tỉ lệ tế bào ở từng kì của mẫu vẽ: nhóm đối chứng 24 giờ của Özkul và cs. 2016, Cytotechnology 68: 2395–2405 (chỉ số nguyên phân 8,01%); xem js/lab-spec.js (roottip).
  // Hình vẽ từng kì, cỡ tế bào, cách giữ ấm đĩa đồng hồ (đặt trên miệng cốc nước ấm) là minh hoạ.
  // =====================================================================================================
  const npSpec = env => (env.store.np = env.store.np || NL.spec.roottip({ seed: 3 }));
  const NP = {
    K: ['I', 'P', 'M', 'A', 'T'],
    N: { I: 'Kì trung gian', P: 'Kì đầu', M: 'Kì giữa', A: 'Kì sau', T: 'Kì cuối' },
    C: { I: '#5B6B7A', P: '#8E44AD', M: '#1E7FCB', A: '#D9731A', T: '#2E9E5B' },
    // dấu hiệu của từng kì (dùng khi học sinh thả ảnh vào nhầm ô: web nhắc lại dấu hiệu của ô vừa chọn)
    SIGN: {
      I: 'Ở kì trung gian, nhân còn tròn, có hạch nhân, chưa thấy từng nhiễm sắc thể.',
      P: 'Ở kì đầu, nhiễm sắc thể đã hiện thành những sợi rối trong vùng nhân, chưa xếp hàng.',
      M: 'Ở kì giữa, các nhiễm sắc thể xếp thành một hàng ở giữa tế bào.',
      A: 'Ở kì sau, nhiễm sắc thể tách thành hai nhóm đang đi về hai cực của tế bào.',
      T: 'Ở kì cuối, hai khối nhiễm sắc thể đã nằm ở hai cực và giữa tế bào có vách ngăn mới.'
    }
  };
  // ảnh chụp một tế bào (ảnh vuông cạnh n px), vẽ thẳng từ mẫu; ảnh ngược chiều so với vật như trong thị trường
  function npPhoto(spec, cl, n) {
    try {
      const um = Math.max(cl.a, cl.b) * 2 * 1.5, k = n / um, t = document.createElement('canvas'); t.width = t.height = n; const c = t.getContext('2d');
      c.fillStyle = spec.bg || '#F6F2EF'; c.fillRect(0, 0, n, n);
      c.setTransform(-k, 0, 0, -k, n / 2 + cl.cx * k, n / 2 + cl.cy * k);
      const st = spec.st, tg = st.tag, fd = st.field; st.tag = new Map(); st.field = null;
      try { spec.draw(c, { x0: cl.cx - um / 2 - 4, x1: cl.cx + um / 2 + 4, y0: cl.cy - um / 2 - 4, y1: cl.cy + um / 2 + 4, k, obj: 40, t: 0, px: n, pw: n, ph: n, band: true }); } finally { st.tag = tg; st.field = fd; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = '#1B2026'; c.lineWidth = 4; c.strokeRect(2, 2, n - 4, n - 4);
      return t.toDataURL('image/png');
    } catch (e) { return ''; }
  }
  // Album năm ô (kì trung gian, kì đầu, kì giữa, kì sau, kì cuối). y: mép trên; w: bề rộng cả album.
  // o: { R: nửa cạnh ảnh, arrows: vẽ mũi tên giữa các ô (khi xếp một hàng), cols: số ô một hàng (mặc định 5; màn hình thấp dùng 3 để ô rộng, chữ to) }
  // Trả về { slots: [{ x, y (tâm ảnh, toạ độ cảnh), set(url), filled }], h }
  function npAlbum(api, g, x0, y, w, o) {
    o = o || {}; const R = o.R || 38, cols = o.cols || 5, cw = w / cols, f1 = Math.min(fs(13.5), (cw - 14) / 7.2), h = 2 * R + 20 + f1, rows = Math.ceil(5 / cols);   // tên dài nhất «Kì trung gian» (13 chữ) phải nằm gọn trong ô
    const slots = NP.K.map((k, i) => {
      const r = Math.floor(i / cols), nr = Math.min(cols, 5 - r * cols), xr = x0 + (w - nr * cw) / 2 + (i % cols) * cw, yr = y + r * (h + 8);
      const s = api.g(g, xr, yr), cx = cw / 2, cy = 7 + R;
      api.el('rect', { x: 4, y: 0, width: cw - 8, height: h, rx: 12, fill: '#FFFFFF', stroke: NP.C[k], 'stroke-width': 2.4 }, s);
      const hole = api.el('rect', { x: cx - R, y: cy - R, width: 2 * R, height: 2 * R, rx: 6, fill: '#EEF1F4', stroke: '#B4BFCA', 'stroke-width': 2, 'stroke-dasharray': '5 5' }, s);
      const img = api.el('image', { x: cx - R, y: cy - R, width: 2 * R, height: 2 * R }, s); img.style.display = 'none';
      api.text(s, cx, cy + R + 6 + f1 * 0.8, NP.N[k], f1, NP.C[k], 800);
      if (o.arrows && rows === 1 && i < 4) api.text(g, xr + cw, yr + cy + fs(18) * 0.36, '➜', fs(18), '#8A97A6', 800);
      const sl = { k, x: xr + cx, y: yr + cy, filled: false, set(url) { if (url) { img.setAttribute('href', url); img.style.display = ''; hole.style.display = 'none'; } sl.filled = true; } };
      return sl;
    });
    return { slots, h: rows * h + (rows - 1) * 8 };
  }
  // Cho kéo một ảnh tới MỘT TRONG NHIỀU Ô. Đích mặc định là ô đúng (want) để bộ kiểm tự động và bộ kiểm chuột thật thả đúng ô;
  // khi học sinh kéo, đích đổi theo ô đang gần ảnh nhất, nên thả vào ô nào thì web xét đúng ô đó. onDrop(i, again): i = ô vừa thả; again() = trả đích về ô đúng.
  function npDragToSlots(api, env, d, slots, want, onDrop) {
    const F = env.F, target = {}; let cur = want;
    const aim = i => { cur = i; const s = slots[i]; Object.assign(target, { x: F.X(s.x), y: F.Y(s.y), r: 62 * F.k, sx: F.X(s.x), sy: F.Y(s.y) }); };
    const near = () => { let b = 0, bd = 1e9; slots.forEach((s, i) => { const dd = Math.hypot(d._x - F.X(s.x), d._y - F.Y(s.y)); if (dd < bd) { bd = dd; b = i; } }); return b; };
    aim(want); d.style.display = ''; api.setOn(d, true);
    api.draggable(d, { target, onMove() { aim(near()); }, onDrop() { onDrop(cur, () => aim(want)); } }); d._need = 0.3;
    return { aim };
  }
  // ---------- hình vẽ của phần xử lí đầu rễ ----------
  // Củ hành đặt trên miệng cốc nước, rễ mọc dài trong nước. Gốc (0, 0) ở tâm miệng cốc. Trả về { g, cut(): cắt ngắn các rễ, tips: toạ độ đầu mút các rễ }
  function npOnion(api, parent, x, y) {
    const g = api.g(parent, x, y), e = (t, a) => api.el(t, a, g);
    e('ellipse', { cx: 2, cy: 134, rx: 70, ry: 9, fill: 'rgba(60,50,30,.13)' });
    e('path', { d: 'M-52 0 L-45 124 Q-45 132 -35 132 L35 132 Q45 132 45 124 L52 0 Z', fill: 'rgba(222,240,252,.42)', stroke: '#7FA6C4', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-50.4 28 L-45 124 Q-45 130 -35 130 L35 130 Q45 130 45 124 L50.4 28 Z', fill: 'rgba(140,200,240,.4)' });
    e('line', { x1: -50, y1: 28, x2: 50, y2: 28, stroke: 'rgba(110,170,215,.9)', 'stroke-width': 2 });
    const R = [[-24, 92, -7], [-14, 106, 3], [-5, 114, -2], [5, 110, 4], [15, 101, -3], [25, 90, 7]];   // [x ở đế củ, y của đầu mút, độ lệch ngang]
    const path = (r, y1) => `M${r[0]} 8 Q${r[0] + r[2]} ${(8 + y1) / 2} ${r[0] + r[2] * 0.6} ${y1}`;
    const roots = R.map(r => [e('path', { d: path(r, r[1]), fill: 'none', stroke: '#A9A489', 'stroke-width': 6, 'stroke-linecap': 'round' }), e('path', { d: path(r, r[1]), fill: 'none', stroke: '#FBF9EF', 'stroke-width': 3.8, 'stroke-linecap': 'round' })]);
    e('path', { d: 'M0 -96 C-8 -72 -56 -64 -56 -26 C-56 2 -30 10 0 10 C30 10 56 2 56 -26 C56 -64 8 -72 0 -96 Z', fill: '#C8743A', stroke: '#8E4A1E', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-2 -88 C-14 -60 -30 -40 -30 -14', fill: 'none', stroke: '#E3A06A', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 });
    e('path', { d: 'M4 -84 C16 -58 30 -40 32 -18', fill: 'none', stroke: '#A85A26', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: .7 });
    e('path', { d: 'M-3 -94 L-7 -112 M0 -95 L1 -116 M3 -94 L8 -110', fill: 'none', stroke: '#9A7B4A', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
    e('ellipse', { cx: 0, cy: 7, rx: 30, ry: 5, fill: '#B9905A' });
    return {
      g, tips: R.map(r => [x + r[0] + r[2] * 0.6, y + r[1]]),
      cut() { R.forEach((r, i) => roots[i].forEach(p => p.setAttribute('d', path(r, r[1] - 9)))); }
    };
  }
  // Đĩa đồng hồ nhìn chếch (vẽ vào một nhóm). Trả về { liq(màu | null), tips(n, màu) }
  function npDish(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('ellipse', { cx: 2, cy: 13, rx: 60, ry: 9, fill: 'rgba(60,50,30,.13)' });
    e('path', { d: 'M-62 -6 Q0 34 62 -6 Q0 -22 -62 -6 Z', fill: 'rgba(226,242,252,.75)', stroke: '#7FA6C4', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    const liq = e('ellipse', { cx: 0, cy: 0, rx: 40, ry: 9.5, fill: 'none' });
    const tg = api.g(d, 0, 0); let bits = [];
    e('path', { d: 'M-62 -6 Q0 -22 62 -6', fill: 'none', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 1.6 });
    return {
      liq(c) { liq.setAttribute('fill', c || 'none'); },
      tips(n, c) { bits.forEach(b => b.remove()); bits = []; [[-20, -1, 20], [-7, 3, -30], [6, -2, 50], [18, 2, -10], [-1, -3, 80]].slice(0, n).forEach(q => bits.push(api.el('rect', { x: q[0] - 5, y: q[1] - 1.7, width: 10, height: 3.4, rx: 1.7, fill: c, stroke: 'rgba(90,80,60,.55)', 'stroke-width': 0.8, transform: `rotate(${q[2]} ${q[0]} ${q[1]})` }, tg))); },
      tint(c) { bits.forEach(b => b.setAttribute('fill', c)); }
    };
  }
  // Cốc nước ấm có nhiệt kế (vẽ vào parent tại x, y: tâm miệng cốc). Nhiệt kế chỉ 60 °C.
  function npWarm(api, parent, x, y) {
    const g = api.g(parent, x, y), e = (t, a) => api.el(t, a, g);
    e('ellipse', { cx: 2, cy: 98, rx: 62, ry: 8, fill: 'rgba(60,50,30,.13)' });
    e('path', { d: 'M-50 0 L-50 86 Q-50 96 -40 96 L40 96 Q50 96 50 86 L50 0', fill: 'rgba(222,240,252,.42)', stroke: '#7FA6C4', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    e('rect', { x: -48.5, y: 20, width: 97, height: 74, rx: 7, fill: 'rgba(245,170,120,.38)' });
    [[-24, 40], [10, 56], [28, 34]].forEach(q => e('path', { d: `M${q[0]} ${q[1]} q5 -7 0 -14 q-5 -7 0 -14`, fill: 'none', stroke: 'rgba(255,255,255,.75)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    // nhiệt kế cắm chếch ở mép phải
    const th = api.g(g, 40, 16); th._extra = ' rotate(14)'; api.place(th); const t = (tag, a) => api.el(tag, a, th);
    t('rect', { x: -4.5, y: -96, width: 9, height: 150, rx: 4.5, fill: '#FDFDFD', stroke: '#8A97A6', 'stroke-width': 1.6 });
    t('rect', { x: -1.6, y: -46, width: 3.2, height: 96, fill: '#E5534B' }); t('circle', { cx: 0, cy: 54, r: 6.5, fill: '#E5534B', stroke: '#8A97A6', 'stroke-width': 1.4 });
    [-86, -66, -46, -26, -6].forEach((yy, i) => t('line', { x1: -4.5, y1: yy, x2: i % 2 ? 0 : 2, y2: yy, stroke: '#55606C', 'stroke-width': 1.2 }));
    ['Nước ấm', 'khoảng 60 °C'].forEach((ln, i) => api.text(g, 0, 118 + i * (fs(13) + 2), ln, fs(13), '#B3541E', 800));
    return g;
  }
  D({
    id: 'TB31', code: 'TB 3.1', name: 'Quan sát tiêu bản nguyên phân', icon: '🧬', grade: 'Sinh học 10 · Chu kì tế bào và nguyên phân',
    hook: 'Rễ hành ngâm nước dài thêm thấy rõ sau mỗi ngày. Ở đầu rễ, một tế bào chia thành hai qua những giai đoạn nào?',
    goal: 'Em làm tiêu bản ép từ đầu rễ hành nhuộm carmine acetic, tìm vùng tế bào đang phân chia, chụp ảnh năm tế bào ở năm kì rồi nêu dấu hiệu nhận biết từng kì.',
    predict: { q: 'Soi vùng sát đầu mút của rễ hành dưới kính hiển vi, em dự đoán sẽ thấy các tế bào thế nào?', o: ['Phần lớn có nhân tròn; rải rác có tế bào đang chia, ở các kì khác nhau', 'Tất cả tế bào đang chia, cùng ở một kì', 'Tất cả tế bào đang chia, mỗi tế bào ở một kì', 'Không có tế bào nào đang chia'], a: 0 },
    truth: 'ở vùng sát đầu mút của rễ, phần lớn tế bào có nhân tròn (kì trung gian); rải rác có tế bào đang chia, mỗi tế bào ở một kì khác nhau vì các tế bào không chia cùng lúc.',
    param: 'Củ hành đã mọc rễ · HCl 1,5 N · carmine acetic 2% · acid acetic 5% · đĩa đồng hồ, lam kính, lamen, kim mũi mác, giấy thấm · kính hiển vi, vật kính 4×, 10×, 40×',
    conclusion: 'Tế bào đang chia chỉ có ở vùng sát đầu mút của rễ. Ở đó phần lớn tế bào đang ở kì trung gian (nhân tròn, có hạch nhân). Tế bào đang chia lần lượt qua kì đầu (nhiễm sắc thể hiện thành sợi), kì giữa (xếp một hàng ở giữa tế bào), kì sau (tách thành hai nhóm đi về hai cực) và kì cuối (hai khối ở hai cực, vách ngăn mới chia tế bào làm hai).',
    note: 'Mẫu trong thị trường là hình vẽ. Cách làm tiêu bản theo SGK Sinh học 10 Cánh Diều, bài 15: cắt 2–3 mm đầu rễ, HCl 1,5 N khoảng 5 phút ở khoảng 60 °C, carmine acetic 2% khoảng 10 phút, lấy 1–2 mm đầu rễ đặt vào giọt acid acetic 5%, đậy lamen rồi ép. Hành có 2n = 16 nhiễm sắc thể (Abubakar và cs., 2025). Tỉ lệ tế bào ở từng kì theo nhóm đối chứng của Özkul và cs. (2016, Cytotechnology 68: 2395–2405): trong 10 000 tế bào đầu rễ hành có 801 tế bào đang chia. Số minh hoạ: cỡ tế bào, hình nhiễm sắc thể ở từng kì (số nét vẽ không bằng 16), cách giữ ấm đĩa đồng hồ trên miệng cốc nước ấm.',
    tests: [
      {
        n: 'Cắt và xử lí đầu rễ', short: 'Xử lí đầu rễ', label: 'Phần 1/5 · Đầu rễ', say: 'Em chọn đoạn rễ sẽ cắt để làm tiêu bản', hint: 'Chọn một đoạn rễ ở bảng bên phải',
        custom(api, g, env) {
          npSpec(env);
          const ttl = env.title(330, 40);
          // củ hành trên cốc nước (vẽ to) và hình một sợi rễ vẽ to, có ba đoạn để chọn
          const OX = 150, OY = 196, OS = 1.35, src = api.g(g, 0, 0), og = api.g(src, OX, OY); og._extra = ` scale(${OS})`; api.place(og);
          const on = npOnion(api, og, 0, 0);
          api.text(src, OX, OY + 134 * OS + 26, 'Củ hành đã mọc rễ', fs(15), '#4A6A8A', 800);
          const zm = api.g(src, 318, 104), ze = (t, a) => api.el(t, a, zm);
          ze('rect', { x: -34, y: -16, width: 132, height: 256, rx: 12, fill: '#FFFFFF', stroke: '#C3CCD6', 'stroke-width': 2 });
          api.text(zm, 32, 2, 'Một sợi rễ, vẽ to', fs(12.5), '#4A6A8A', 800);
          ze('path', { d: 'M-9 16 L-9 206 Q-9 226 0 228 Q9 226 9 206 L9 16 Z', fill: '#FBF9EF', stroke: '#A9A489', 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
          [['Sát củ', 20, 70, '#5B6B7A'], ['Giữa rễ', 96, 146, '#5B6B7A'], ['Đầu mút', 204, 228, '#B3541E']].forEach(q => {
            ze('path', { d: `M16 ${q[1]} L22 ${q[1]} L22 ${q[2]} L16 ${q[2]}`, fill: 'none', stroke: q[3], 'stroke-width': 2.4 });
            const tx = api.text(zm, 28, (q[1] + q[2]) / 2 + fs(13) * 0.36, q[0], fs(13), q[3], 800); tx.setAttribute('text-anchor', 'start');
          });
          // cốc nước ấm (vẽ to), kệ dụng cụ, đĩa đồng hồ (đồ kéo được)
          const WX = 512, WY = 196, WS = 1.3, wg = api.g(g, WX, WY); wg._extra = ` scale(${WS})`; api.place(wg); npWarm(api, wg, 0, 0);
          const sh1 = api.el('rect', { x: 745 - 62, y: 135, width: 875 - 745 + 124, height: 9, rx: 4, fill: '#C99A6B' }, g), sh2 = api.el('rect', { x: 745 - 62, y: 290, width: 875 - 745 + 124, height: 9, rx: 4, fill: '#C99A6B' }, g);
          // chặng đầu (lúc chọn đoạn rễ): chỉ hiện củ hành và hình sợi rễ, to, cạnh bảng chọn
          env.fit([62, 18, 424, 400], 'panel');
          const FULL = [28, 14, 918, 506], setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, q[i]));
          const DX = 330, DY = 452, DS = 1.85;   // chỗ của đĩa đồng hồ trên bàn
          let DA = null, cap = null;
          const dish = env.item(DX, DY, d => { DA = npDish(api, d); cap = api.text(d, 0, 30, 'Đĩa đồng hồ', fs(15) / DS, INK, 800); }, DS);
          DA.liq('rgba(150,205,240,.5)');
          const it = {
            keo: env.item(745, 95, d => { K.art.scissors(api, d); K.art.cap(api, d, 'Kéo', 66 / 1.22); }, 1.22),
            hut: env.item(875, 95, d => { K.art.pipette(api, d); K.art.cap(api, d, 'Ống hút', 66 / 1.22); }, 1.22),
            hcl: env.item(745, 236, d => K.art.bottle(api, d, 'HCl 1,5 N', 'rgba(205,225,240,.8)'), 1.3),
            car: env.item(875, 236, d => K.art.bottle(api, d, 'Carmine|acetic 2%', 'rgba(170,30,70,.9)'), 1.3)
          };
          Object.keys(it).forEach(k => { it[k]._rest = [it[k]._hx, it[k]._hy]; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next);
          const later = [wg, sh1, sh2, dish, it.keo, it.hut, it.hcl, it.car], tools = [sh1, sh2, it.keo, it.hut, it.hcl, it.car];
          later.forEach(n => { n.style.display = 'none'; });
          const open = { run(next) { zm.style.display = 'none'; later.forEach(n => { n.style.display = ''; }); setBox(FULL); ttl.setAttribute('x', 330); env.refit('full', true); api.wait(0.45, next); } };
          // hút dung dịch trong đĩa bằng ống hút
          const suck = (say, after) => ({
            drag: it.hut, to: [DX, DY - 30], r: 84, snap: [DX + 30, DY - 66], say, run(next, d) {
              const lq = d.querySelector('[data-liq]'); api.wait(0.35, () => { DA.liq(null); if (lq) lq.setAttribute('fill', after || 'rgba(150,205,240,.7)'); NL.audio.play('pop'); api.wait(0.4, () => back(d, () => { if (lq) lq.setAttribute('fill', 'none'); next(); })); });
            }
          });
          const pour = (id, color, liq, say) => ({
            drag: it[id], to: [DX, DY - 46], r: 88, snap: [DX + 6, DY - 108], say, run(next, d) { A.drop(api, g, DX, DY - 78, DY - 4, color, () => { DA.liq(liq); NL.audio.play('pop'); back(d, next); }); }
          });
          const TIPX = OX, TIPY = OY + 100 * OS;   // chỗ đầu mút các rễ trong cốc nước
          K.steps(api, env, [
            {
              ask: {
                n: 'Đoạn rễ đem làm tiêu bản', q: 'Em muốn thấy tế bào đang phân chia. Em cắt đoạn nào của rễ?', o: [
                  { t: 'Đoạn 2–3 mm ở đầu mút của rễ', ok: true, good: 'Ngay sau chóp rễ là mô phân sinh ngọn: ở đó tế bào chia liên tục làm rễ dài ra. Cắt 2–3 mm đầu mút là lấy đúng vùng này.' },
                  { t: 'Một đoạn ở giữa rễ', bad: 'Soi tiêu bản làm từ đoạn giữa rễ, em chỉ thấy những tế bào dài, nhân tròn nguyên vẹn: không tế bào nào đang phân chia. Ở đoạn này tế bào đã ngừng chia và đã dài ra.', sub: 'Lấy đoạn sát đầu mút của rễ.', pic: () => SC.stillImg(NL.spec.roottip({ seed: 5, zone: 'mid' }), { obj: 100, x: 0, y: 0, px: 340 }, 170) },
                  { t: 'Một đoạn sát củ hành', bad: 'Đoạn sát củ là phần rễ mọc ra sớm nhất: tế bào ở đây đã ngừng chia từ lâu. Soi tiêu bản không thấy tế bào nào đang phân chia.', sub: 'Lấy đoạn sát đầu mút của rễ.', pic: () => SC.stillImg(NL.spec.roottip({ seed: 8, zone: 'mid' }), { obj: 100, x: 60, y: 0, px: 340 }, 170) }]
              }
            },
            open,
            {
              drag: it.keo, to: [TIPX, TIPY], r: 86, snap: [TIPX + 30, TIPY - 26], say: 'Kéo chiếc kéo tới đầu mút các rễ: cắt lấy 5 đầu rễ, mỗi đoạn dài 2–3 mm', hint: 'Kéo chiếc kéo đang sáng thả vào chỗ đầu mút các rễ trong cốc nước', run(next, d) {
                NL.audio.play('click'); on.cut();
                const fly = env.item(TIPX, TIPY, q => { [[-8, 0, 20], [0, 3, -30], [7, -2, 60]].forEach(p => api.el('rect', { x: p[0] - 5, y: p[1] - 1.7, width: 10, height: 3.4, rx: 1.7, fill: '#FBF9EF', stroke: 'rgba(90,80,60,.6)', 'stroke-width': 0.8, transform: `rotate(${p[2]} ${p[0]} ${p[1]})` }, q)); }, DS);
                env.move(fly, DX, DY, 620, () => { fly.remove(); DA.tips(5, '#FBF9EF'); NL.audio.play('drop'); back(d, next); });
              }
            },
            suck('Kéo ống hút tới đĩa đồng hồ để hút hết nước'),
            pour('hcl', 'rgba(190,215,235,.95)', 'rgba(205,225,240,.6)', 'Kéo lọ HCl 1,5 N tới đĩa đồng hồ: cho khoảng 1 mL ngập các đầu rễ'),
            { drag: dish, to: [WX, WY], r: 96, snap: [WX, WY - 4], say: 'Kéo đĩa đồng hồ đặt lên miệng cốc nước ấm để giữ ở khoảng 60 °C', hint: 'Kéo đĩa đồng hồ đang sáng thả lên miệng cốc nước ấm', run(next) { cap.style.display = 'none'; NL.audio.play('drop'); next(); } },
            { wait: { label: 'Ngâm HCl', total: 300, unit: 'phút', ms: 4200, at: [716, 430], say: 'Chờ 5 phút cho HCl ấm ngấm vào đầu rễ (đồng hồ đang tua nhanh)', tick(k) { DA.tint(`rgba(251,249,239,${(1 - 0.45 * k).toFixed(2)})`); } } },
            {
              run(next) {
                tools.forEach(n => { n.style.display = 'none'; }); setBox([28, 14, 632, 420]); ttl.setAttribute('x', 330);
                env.refit('panel', true); env.say('Em trả lời câu hỏi về bước vừa làm'); env.hint('Trả lời câu hỏi ở khung bên phải');
                env.ask({
                  q: 'Ngâm đầu rễ trong HCl ấm để làm gì?', a: 0,
                  o: ['Làm mềm mô để khi ép, các tế bào tách rời và dàn mỏng', 'Làm nhiễm sắc thể bắt màu đỏ', 'Làm tế bào phân chia nhanh hơn', 'Làm đầu rễ cứng lại cho dễ cầm'],
                  whys: ['', 'HCl không có màu và không nhuộm nhiễm sắc thể. Thuốc nhuộm là carmine acetic, em sẽ cho vào ở bước sau.', 'HCl không làm tế bào chia nhanh hơn. Nó tác động lên thành tế bào, làm đầu rễ mềm ra.', 'Ngược lại: sau khi ngâm HCl ấm, đầu rễ mềm hẳn đi.'],
                  e: 'HCl ấm phá các liên kết giữa thành của những tế bào cạnh nhau. Đầu rễ mềm ra, nên khi ép, các tế bào tách rời và dàn thành một lớp mỏng.'
                }, '🧪 Vì sao làm vậy?', () => { env.obs('Ngâm HCl 1,5 N ấm 5 phút', 'Làm mềm mô để các tế bào tách rời, dàn mỏng khi ép'); tools.forEach(n => { n.style.display = ''; }); setBox(FULL); env.refit('full', true); api.wait(0.4, next); });
              }
            },
            { run(next) { env.say('Đĩa đồng hồ được đưa trở lại bàn'); env.move(dish, DX, DY, 520, () => { cap.style.display = ''; next(); }); } },
            suck('Kéo ống hút tới đĩa đồng hồ để hút bỏ hết HCl', 'rgba(205,225,240,.8)'),
            pour('car', 'rgba(170,30,70,.95)', 'rgba(170,30,70,.72)', 'Kéo lọ carmine acetic 2% tới đĩa đồng hồ: cho khoảng 1 mL để nhuộm'),
            { wait: { label: 'Nhuộm', total: 600, unit: 'phút', ms: 4600, at: [716, 430], say: 'Chờ 10 phút cho thuốc nhuộm ngấm vào đầu rễ (đồng hồ đang tua nhanh)', tick(k) { DA.tint(`rgb(${251 - 111 * k | 0},${249 - 209 * k | 0},${239 - 149 * k | 0})`); } } }
          ], () => { env.obs('Đoạn rễ đã lấy', '2–3 mm ở đầu mút của rễ'); env.obs('Xử lí đầu rễ', 'HCl 1,5 N ấm khoảng 60 °C trong 5 phút, rồi carmine acetic 2% trong 10 phút'); env.finish('Đầu rễ đã mềm và đã bắt màu đỏ tím'); });
        }
      },
      {
        n: 'Làm tiêu bản ép', short: 'Ép tiêu bản', label: 'Phần 2/5 · Tiêu bản ép', say: 'Kéo lọ acid acetic 5% tới lam kính để nhỏ một giọt', hint: 'Kéo lọ acid acetic đang sáng thả vào phía trên lam kính',
        custom(api, g, env) {
          npSpec(env);
          // đĩa đồng hồ có các đầu rễ đã nhuộm (mẫu lấy từ phần 1)
          const src = api.g(g, 196, 214); src._extra = ' scale(1.5)'; api.place(src);
          const DA = npDish(api, src); DA.liq('rgba(170,30,70,.72)'); DA.tips(5, 'rgb(140,40,90)');
          api.text(g, 196, 280, 'Đầu rễ đã nhuộm', fs(16), '#4A6A8A', 800);
          const P = prepScene(api, g, env, { shelf: [{ id: 'acetic', kind: 'bottle', n: 'Acid|acetic 5%', c: 'rgba(215,232,245,.8)' }, { id: 'kim', kind: 'needle', n: 'Kim|mũi mác' }, { id: 'lamen', kind: 'cover', n: 'Lamen' }, { id: 'giay', kind: 'blot', n: 'Giấy thấm' }, { id: 'but', kind: 'pen', n: 'Bút' }] });
          const S = P.S, c = P.c; let piece = null, bit = null, paper = null, film = null, liq = null;
          const at = (u, v) => S.P(S.cu + u, v);
          K.steps(api, env, [
            { drag: P.it.acetic, to: [c[0], c[1] - 76], r: 88, snap: [c[0] + 6, c[1] - 104], say: 'Kéo lọ acid acetic 5% tới lam kính để nhỏ một giọt', hint: 'Kéo lọ acid acetic đang sáng thả vào phía trên lam kính', run(next, d) { const p = S.P(S.cu, 0); A.drop(api, S.g, p[0], p[1] - 76, p[1] - 4, 'rgba(190,215,235,.95)', () => { liq = S.drop('rgba(205,225,240,.55)', 34); NL.audio.play('pop'); P.back(d, next); }); } },
            P.tool('kim', [196, 208], 'Kéo kim mũi mác tới đĩa đồng hồ: cắt lấy 1–2 mm đầu mút của một rễ', done => {
              NL.audio.play('click'); DA.tips(4, 'rgb(140,40,90)');
              piece = env.item(196, 204, q => { api.el('rect', { x: -7, y: -2.6, width: 14, height: 5.2, rx: 2.6, fill: 'rgb(140,40,90)', stroke: 'rgba(70,20,45,.7)', 'stroke-width': 1 }, q); K.art.cap(api, q, 'Mẩu đầu rễ', 30); }, 1.5);
              env.move(piece, 270, 300, 420, done);
            }, { snap: [214, 184], hint: 'Kéo kim mũi mác đang sáng thả vào đĩa đồng hồ' }),
            {
              drag: () => piece, to: c, r: 84, say: 'Kéo mẩu đầu rễ thả vào giọt acid acetic trên lam kính', hint: 'Kéo mẩu đầu rễ đang sáng thả vào giọt dung dịch trên lam', run(next, d) {
                d.style.display = 'none'; const p = at(0, 0); bit = api.el('rect', { x: p[0] - 9, y: p[1] - 3.2, width: 18, height: 6.4, rx: 3.2, fill: 'rgb(140,40,90)', stroke: 'rgba(70,20,45,.7)', 'stroke-width': 1 }, S.lay); NL.audio.play('pop'); api.wait(0.4, next);
              }
            },
            P.cover('lamen', 'Kéo lamen tới đậy lên mẩu đầu rễ'),
            {
              ask: {
                n: 'Việc làm sau khi đậy lamen', q: 'Mẩu đầu rễ đã nằm dưới lamen. Em làm gì trước khi đem soi?', o: [
                  { t: 'Phủ giấy thấm lên lamen rồi ấn nhẹ đầu bút, di theo vòng tròn', ok: true, good: 'Đầu rễ đã mềm nên khi ấn nhẹ, các tế bào tách rời và dàn ra thành một lớp. Giấy thấm hút phần dung dịch thừa trào ra mép lamen.' },
                  { t: 'Đem soi ngay, không cần ép', bad: 'Mẩu rễ còn là một khối dày, nhiều lớp tế bào chồng lên nhau. Dưới kính, nhân của lớp trên đè lên lớp dưới: không nhìn rõ nhiễm sắc thể của tế bào nào.', sub: 'Ép cho các tế bào dàn ra thành một lớp.', pic: () => SC.stillImg(NL.spec.roottip({ seed: 3, thick: true }), { obj: 100, x: -340, y: 0, px: 340 }, 170) },
                  { t: 'Ấn đầu bút lên lamen, không cần giấy thấm', bad: 'Dung dịch thừa trào ra quanh mép lamen và cuốn theo các tế bào vừa tách rời: mẫu trôi ra rìa, có khi mất hẳn.', sub: 'Phủ giấy thấm lên lamen trước khi ép.' }]
              }
            },
            P.tool('giay', [c[0], c[1] - 4], 'Kéo giấy thấm phủ lên lamen', done => {
              const q = [at(-62, -42), at(62, -42), at(62, 42), at(-62, 42)].map(p => p.join(',')).join(' ');
              paper = api.g(S.top, 0, 0); api.el('polygon', { points: q, fill: 'rgba(251,251,246,.93)', stroke: '#C9C6B6', 'stroke-width': 2, 'stroke-linejoin': 'round' }, paper);
              [-24, 0, 24].forEach(v => { const a = at(-52, v), b = at(52, v); api.el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#E4E1D2', 'stroke-width': 1.5 }, paper); });
              NL.audio.play('drop'); api.wait(0.35, done);
            }, { snap: [c[0] - 6, c[1] - 30], hint: 'Kéo giấy thấm đang sáng thả lên lamen' }),
            {
              drag: P.it.but, to: [c[0], c[1] - 10], r: 86, snap: [c[0] + 34, c[1] - 36], say: 'Kéo bút tới lamen: ấn nhẹ đầu bút và di theo vòng tròn', hint: 'Kéo chiếc bút đang sáng thả lên tờ giấy thấm phủ trên lamen', run(next, d) {
                // đầu bút di hai vòng tròn nhỏ trên lamen; mẩu rễ bên dưới dàn mỏng dần thành một lớp
                const t0 = performance.now(), ms = 2400, cx0 = c[0] + 34, cy0 = c[1] - 36; NL.audio.play('click');
                if (bit) { const p = at(0, 0); film = api.el('ellipse', { cx: p[0], cy: p[1], rx: 9, ry: 3.4, fill: 'rgba(196,90,128,.5)', stroke: 'rgba(150,60,100,.5)', 'stroke-width': 1 }, S.lay); }
                api.loop((dt, now) => {
                  const k = Math.min(1, (now - t0) / ms), a = k * Math.PI * 4;
                  d._hx = cx0 + Math.cos(a) * 15 - 15; d._hy = cy0 + Math.sin(a) * 6; api.place(d, env.F.X(d._hx), env.F.Y(d._hy));
                  if (film) { film.setAttribute('rx', 9 + 19 * k); film.setAttribute('ry', 3.4 + 6 * k); film.setAttribute('fill', `rgba(206,110,146,${(0.5 - 0.18 * k).toFixed(2)})`); }
                  if (bit) bit.setAttribute('opacity', (1 - k).toFixed(2));
                  if (k >= 1) { if (bit) bit.remove(); NL.audio.play('pop'); P.back(d, next); return false; }
                });
              }
            },
            { run(next) { env.say('Nhấc giấy thấm ra: tiêu bản ép đã xong'); api.wait(0.5, () => { if (paper) paper.remove(); NL.audio.play('ting'); api.wait(0.7, next); }); } }
          ], () => { env.obs('Tiêu bản ép đầu rễ hành', '1–2 mm đầu mút của rễ trong giọt acid acetic 5%, đậy lamen, phủ giấy thấm rồi ép nhẹ bằng đầu bút'); env.finish('Tiêu bản ép đã xong: các tế bào đã dàn thành một lớp mỏng'); });
        }
      },
      {
        n: 'Tìm vùng tế bào đang phân chia', short: 'Soi kính', label: 'Phần 3/5 · Soi kính', say: 'Kéo tiêu bản đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const spec = npSpec(env); spec.st.field = null;
          const T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4, tint: 'rgba(196,90,128,.6)' });
          const co = spec.core, mx = (co.x0 + co.x1) / 2;
          K.steps(api, env, [
            T.place(),
            T.focus('Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ mảnh rễ màu đỏ tím'),
            T.center([mx, 0], 'Mảnh rễ có một đầu sẫm màu hơn. Đưa đầu sẫm màu (được khoanh) vào giữa thị trường', 260),
            T.obj(10), T.focus(),
            T.ask({
              q: 'Ở vật kính 10×, tế bào ở đầu sẫm màu khác tế bào ở đầu nhạt màu thế nào?', a: 0,
              o: ['Nhỏ hơn, gần vuông, xếp sít nhau', 'Dài hơn và thưa hơn', 'Không khác gì nhau', 'Đầu sẫm màu không có tế bào'],
              whys: ['', 'Em nhìn lại: những tế bào dài nằm ở đầu nhạt màu. Ở đầu sẫm màu, tế bào ngắn và nằm sít nhau.', 'Em so hai đầu của mảnh rễ: một đầu tế bào ngắn, sít nhau; đầu kia tế bào dài hẳn ra.', 'Đầu sẫm màu vẫn là tế bào. Nó sẫm vì tế bào nhỏ, nhân lớn và nằm sít nhau nên thuốc nhuộm trông dày hơn.'],
              e: 'Đầu sẫm màu là vùng sát đầu mút của rễ: tế bào nhỏ, gần vuông, nhân lớn so với tế bào. Đó là vùng phân sinh, nơi cần tìm tế bào đang chia.'
            }, '🔎 Quan sát', () => env.obs('Vùng sát đầu mút của rễ (vật kính 10×)', 'Tế bào nhỏ, gần vuông, xếp sít nhau; xa đầu mút tế bào dài ra')),
            T.center([mx, 0], 'Đưa vùng tế bào nhỏ được khoanh vào đúng giữa thị trường để soi kĩ hơn', 60),
            T.obj(40), T.focus(),
            T.ask({
              q: 'Ở vật kính 40×, các tế bào trong thị trường trông thế nào?', a: 0,
              o: ['Phần lớn có nhân tròn; rải rác có tế bào mang sợi hoặc dải đậm màu', 'Tế bào nào cũng có nhân tròn như nhau', 'Tế bào nào cũng mang sợi hoặc dải đậm màu', 'Không tế bào nào bắt màu'],
              whys: ['', 'Em nhìn kĩ hơn: rải rác có những tế bào không còn nhân tròn, bên trong là sợi rối hoặc dải đậm màu.', 'Em nhìn lại: phần lớn tế bào vẫn có một nhân tròn, chỉ một số ít mang sợi hoặc dải đậm màu.', 'Nhân của mọi tế bào đều bắt màu đỏ tím của carmine acetic. Em nhìn lại thị trường.'],
              e: 'Tế bào có nhân tròn đang ở kì trung gian. Tế bào mang sợi hoặc dải đậm màu đang phân chia: thứ bắt màu đậm ấy là nhiễm sắc thể. Các tế bào không chia cùng lúc nên mỗi tế bào ở một kì.'
            }, '🔎 Quan sát', () => env.obs('Vùng phân sinh (vật kính 40×)', 'Phần lớn tế bào có nhân tròn; rải rác có tế bào đang chia, mang sợi hoặc dải đậm màu'))
          ], () => env.finish('Vùng tế bào đang phân chia đã nằm giữa thị trường ở vật kính 40×'));
        }
      },
      {
        n: 'Chụp và xếp năm kì', short: 'Năm kì', label: 'Phần 4/5 · Năm kì', say: 'Kéo trong khung phóng to để đẩy lam. Chạm một tế bào để chụp ảnh nó', hint: 'Khung bên phải vẽ to vùng trong ô nét đứt. Kéo trong khung để xem chỗ khác; chạm vào một tế bào để chụp',
        custom(api, g, env) {
          const spec = npSpec(env), st = spec.st; st.field = null; st.tag = new Map();
          const ph = env.PH() > 1, Y1 = ph ? 46 : 50, ZH = ph ? 226 : 258, RR = ph ? 88 : 104, bx = 2 * RR + (ph ? 20 : 24), bw = 690 - bx, DIV = 75, co = spec.core;   // khung rộng 75 vạch × 2 µm = 150 µm
          const V = SC.view(api, g, { cx: RR + 8, cy: Y1 + RR, R: RR, spec, obj: 40, x: (co.x0 + co.x1) / 2, y: 0, on: true });
          V.S.af = true; V.S.lampK = 1.22; V.S.lock.pan = true; V.S.hideMarks = true;
          const frame = api.el('rect', { x: bx, y: Y1, width: bw, height: ZH, rx: 10, fill: '#07090B' }, g);
          const t1 = api.text(g, bx + 4, Y1 - 10, 'Vùng trong ô nét đứt, phóng to · kéo để đẩy lam', fs(15), INK, 800); t1.setAttribute('text-anchor', 'start');
          if (!ph) api.text(g, RR + 8, Y1 + 2 * RR + 26, 'Thị trường · vật kính 40×', fs(14), INK, 800);
          const sy = Y1 + ZH + 10, alb = npAlbum(api, g, 6, sy, 688, { R: ph ? 30 : 38 }), slots = alb.slots, yB = sy + alb.h + 4;
          env.formFit = 'form'; env.fit([0, 18, 700, yB], 'form');
          const B = SC.band(api, V, frame, { from: 50 - DIV / 2, to: 50 + DIV / 2 });
          const um = DIV * V.gratUm(); V.S.zbox = { w: um, h: um * ZH / bw }; V.redraw();
          // để bộ kiểm thử chạm thật vào khung và thả thật vào từng ô: slotAt(i) = toạ độ màn hình của tâm ô thứ i
          NL._zoom = { V, B, spec, slotAt: i => { const m = api.svg.getScreenCTM(), F2 = env.F; return [m.e + m.a * F2.X(slots[i].x), m.f + m.d * F2.Y(slots[i].y)]; } };
          // chỉ cho đẩy lam trong vùng phân sinh (nơi có tế bào đang chia)
          V.onChange(() => { const S = V.S, x = Math.max(co.x0, Math.min(co.x1, S.x)), y = Math.max(co.y0, Math.min(co.y1, S.y)); if (x !== S.x || y !== S.y) V.set({ x, y }); });
          // cột bên phải: khay «Ảnh vừa chụp». Vẽ ngoài nhóm cảnh để không làm lệch phép căn.
          const F = env.F, Rf = env.region('form'), Ra = env.region('full'), cL = (Rf.xR - F.tx) / F.k + 14, cR = (Ra.xR - F.tx) / F.k - 6, cx = (cL + cR) / 2;
          const PR = ph ? 44 : 52, ty = Y1 + 34 + PR; let cnt, tip1, tip2;
          const tray = env.item(0, 0, d => {
            api.text(d, cx, Y1 + 12, 'Ảnh vừa chụp', fs(15), INK, 800);
            api.el('rect', { x: cx - PR - 6, y: ty - PR - 6, width: 2 * PR + 12, height: 2 * PR + 12, rx: 10, fill: '#FFFFFF', stroke: '#B4BFCA', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, d);
            tip1 = api.text(d, cx, ty - 2, 'Chưa có ảnh', fs(12.5), '#8A97A6', 800);
            cnt = api.text(d, cx, ty + PR + 30, 'Đã xếp 0/5 ảnh', fs(14), '#2E7D4F', 800);
            tip2 = api.text(d, cx, ty + PR + 30 + fs(14) + 6, '', fs(12.5), '#4A6A8A', 800);
          });
          let imgEl = null;
          const photo = env.item(cx, ty, d => { imgEl = api.el('image', { x: -PR, y: -PR, width: 2 * PR, height: 2 * PR }, d); api.el('rect', { x: -PR, y: -PR, width: 2 * PR, height: 2 * PR, rx: 4, fill: 'none', stroke: '#E8A300', 'stroke-width': 3 }, d); });
          photo.style.display = 'none';
          const got = {}; let pending = null, n = 0, drag = null;
          const missing = () => NP.K.filter(k => !got[k]);
          const idle = first => {
            pending = null; V.ringAt(null); photo.style.display = 'none'; api.setOn(photo, false); tip1.style.display = '';
            cnt.textContent = `Đã xếp ${n}/5 ảnh`; tip2.textContent = n ? 'Còn thiếu: ' + missing().map(k => NP.N[k].replace('Kì ', '')).join(', ') : '';
            if (!first) env.say(`Đã xếp ${n}/5 ảnh. Tìm và chụp tiếp một tế bào ở kì còn thiếu`);
            env.hint('Kéo trong khung phóng to để xem chỗ khác; chạm vào tế bào em muốn chụp. Tế bào đang chia có sợi hoặc dải đậm màu thay cho nhân tròn');
            env.auto(() => { const k = missing()[0], q = spec.find(k, V, null, co); if (!q) return false; V.set({ x: q[0], y: q[1] }); shoot({ x: q[0], y: q[1] }); return 'tap'; });
          };
          const finishAll = () => {
            B.tapHandler = V.tapHandler = null; env.auto(null); B.lock = true; tray.style.display = 'none';
            env.store.npAlbum = NP.K.map(k => got[k].url);
            env.obs('Năm ảnh đã chụp và xếp', 'Kì trung gian · kì đầu · kì giữa · kì sau · kì cuối (mỗi kì một tế bào)');
            env.finish('Em đã chụp và xếp đủ năm kì');
          };
          const shoot = pt => {
            const cl = spec.at(pt.x, pt.y);
            if (!cl) { env.toast('Chỗ em vừa chạm không có tế bào. Em chạm vào giữa một tế bào nhé.'); return; }
            pending = { cl, url: npPhoto(spec, cl, 180) };
            V.ringAt(cl.cx, cl.cy, Math.max(cl.a, cl.b) * 1.3, '#FFD54A');
            imgEl.setAttribute('href', pending.url); tip1.style.display = 'none'; NL.audio.play('click');
            photo._hx = cx; photo._hy = ty; api.place(photo, env.F.X(cx), env.F.Y(ty));
            env.say('Kéo ảnh vừa chụp thả vào ô của kì mà em cho là đúng'); env.hint('Kéo ảnh ở khung «Ảnh vừa chụp» thả vào một trong năm ô bên dưới. Muốn chụp tế bào khác thì chạm vào tế bào đó');
            env.auto(null);
            const want = NP.K.indexOf(cl.ph);
            drag = npDragToSlots(api, env, photo, slots, want, (i, again) => {
              const k = NP.K[i];
              if (k !== cl.ph) { env.miss(); env.toast(`Chưa đúng. ${NP.SIGN[k]} Em nhìn lại ảnh.`); again(); env.move(photo, cx, ty, 320, () => { if (pending && pending.cl === cl) api.setOn(photo, true); }); return; }
              if (got[k]) { env.toast(`Đúng là ${NP.N[k].toLowerCase()}, nhưng ô này đã có ảnh. Em tìm tế bào ở kì còn thiếu.`); idle(); return; }
              got[k] = { url: pending.url, id: cl.id }; slots[i].set(pending.url); st.tag.set(cl.id, { c: NP.C[k], t: '' }); V.redraw(); n++; NL.audio.play('pop');
              if (n >= 5) { photo.style.display = 'none'; V.ringAt(null); cnt.textContent = 'Đã xếp 5/5 ảnh'; tip2.textContent = ''; api.wait(0.8, finishAll); } else idle();
            });
          };
          B.tapHandler = pt => shoot(pt);
          V.tapHandler = pt => { if (!pending) V.set({ x: pt.x, y: pt.y }); };   // chạm vào thị trường tròn: đưa chỗ đó vào khung phóng to
          idle(true);
        }
      },
      {
        n: 'Dấu hiệu của từng kì', short: 'Dấu hiệu', label: 'Phần 5/5 · Dấu hiệu', say: 'Em nhìn năm ảnh rồi ghép mỗi dấu hiệu với một kì', hint: 'Đối chiếu từng dòng mô tả với năm ảnh rồi chọn kì ở bảng bên phải',
        custom(api, g, env) {
          const spec = npSpec(env), ph = env.PH() > 1;
          // năm ảnh của học sinh (nếu mở thẳng phần này thì web tự chụp năm tế bào mẫu)
          let urls = env.store.npAlbum;
          if (!urls || urls.length < 5) urls = NP.K.map(k => { const q = spec.find(k, null, null, spec.core), cl = q && spec.at(q[0], q[1]); return cl ? npPhoto(spec, cl, 180) : ''; });
          const W = ph ? 520 : 640, ttl = env.title(W / 2, 40, 'Năm ảnh em đã chụp');
          // màn hình thấp: xếp 3 ô hàng trên, 2 ô hàng dưới để ảnh và tên kì đủ to
          const alb = npAlbum(api, g, 4, 58, W - 8, ph ? { R: 46, cols: 3 } : { R: 52, arrows: true }); alb.slots.forEach((s, i) => s.set(urls[i]));
          const nt = api.text(g, W / 2, 58 + alb.h + 26, 'NST: nhiễm sắc thể', fs(13), '#4A6A8A', 800);
          env.fit([0, 16, W, 58 + alb.h + 40], 'panel');
          const ROW = shuffle([
            ['Nhân tròn, có hạch nhân; chưa thấy từng NST', 0], ['NST hiện thành sợi, còn rối trong vùng nhân', 1], ['NST xếp một hàng ở giữa tế bào', 2],
            ['Hai nhóm NST đang tách về hai cực', 3], ['Hai khối NST ở hai cực; giữa tế bào có vách mới', 4]]);
          const PICK = NP.K.map(k => NP.N[k]);
          K.steps(api, env, [
            {
              run(next) {
                K.form(api, env, {
                  title: 'Dấu hiệu nhận biết', head: ['Điều em thấy trong ảnh', 'Là kì nào?'], rows: ROW.map(r => [r[0], { pick: PICK, a: r[1] }]), fit: 'panel',
                  why: r => `Em tìm trong năm ảnh xem ảnh nào khớp với dòng «${ROW[r][0]}», rồi đọc tên kì ghi dưới ảnh đó.`
                }, (vals, card) => api.wait(0.9, () => {
                  card.remove(); nt.remove();
                  env.obs('Dấu hiệu của từng kì', 'Trung gian: nhân tròn, có hạch nhân · đầu: NST hiện thành sợi · giữa: NST xếp một hàng ở giữa tế bào · sau: hai nhóm NST tách về hai cực · cuối: hai khối NST ở hai cực, có vách mới');
                  next();
                }));
              }
            },
            {
              run(next) {
                env.refit('panel', true); env.say('Từ cả bài, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                const f = {
                  q: 'Từ năm ảnh đã xếp, nhiễm sắc thể thay đổi thế nào khi tế bào chia thành hai?', a: 0,
                  o: ['Hiện rõ dần, xếp một hàng ở giữa, rồi tách đều về hai cực', 'Tách về hai cực trước, rồi mới xếp một hàng ở giữa', 'Xếp một hàng ở giữa tế bào rồi tan biến', 'Nằm yên trong nhân suốt quá trình'],
                  whys: ['', 'Em nhìn thứ tự các ảnh: ảnh kì giữa (xếp một hàng) đứng trước ảnh kì sau (tách về hai cực).', 'Em nhìn ảnh kì sau và kì cuối: nhiễm sắc thể vẫn còn, chia thành hai nhóm rồi nằm ở hai cực.', 'Em nhìn ảnh kì giữa và kì sau: nhiễm sắc thể không còn nằm trong một nhân tròn, chúng xếp hàng rồi tách đôi.'],
                  e: 'Nguyên phân diễn ra liên tục qua kì đầu, kì giữa, kì sau, kì cuối. Nhiễm sắc thể hiện rõ dần, xếp một hàng ở giữa tế bào, tách thành hai nhóm đi về hai cực, rồi vách ngăn mới chia tế bào làm hai.'
                };
                env.ask(f, '🧠 Kết luận', () => { env.concl('Khi tế bào chia thành hai, nhiễm sắc thể hiện rõ dần, xếp một hàng ở giữa tế bào, rồi tách đều về hai cực'); next(); });
              }
            },
            { run(next) { env.card({ kicker: '🔬 Vì sao hai tế bào con giống tế bào mẹ?', text: 'Trước khi chia, ở kì trung gian, mỗi nhiễm sắc thể đã nhân đôi thành hai bản giống nhau dính với nhau. Ở kì giữa, các nhiễm sắc thể xếp một hàng ở giữa tế bào; ở kì sau, hai bản của mỗi nhiễm sắc thể tách nhau và đi về hai cực.', sub: 'Vì vậy mỗi tế bào con nhận đủ một bộ nhiễm sắc thể như của tế bào mẹ. Ở hành, đó là 2n = 16 nhiễm sắc thể.', btn: 'Đã hiểu ➜' }, next); } }
          ], () => env.finish('Em đã nêu được dấu hiệu của từng kì nguyên phân'));
        }
      }
    ]
  });
  // =====================================================================================================
  // TB33 · CHỈ SỐ NGUYÊN PHÂN (đếm tế bào theo kì trên tiêu bản đầu rễ hành của bài TB 3.1)
  // Nguồn. Tỉ lệ tế bào ở từng kì của các mẫu vẽ: nhóm đối chứng 24 giờ của Özkul và cs. 2016, Cytotechnology 68(6): 2395–2405, https://doi.org/10.1007/s10616-016-9956-3
  //   (trang PMC5101310, đọc qua bản tóm tắt tự động ngày 29/12/2026): 1000 tế bào mỗi củ × 10 củ; chỉ số nguyên phân 8,01 ± 0,27%; 801 tế bào đang chia, gồm kì đầu 36,70%,
  //   kì giữa 35,95%, kì sau 13,11%, kì cuối 14,23%. Hai bài khác cho chỉ số rất khác: dos Santos và cs. 2022 (52,3%), Eren và cs. 2014 (85,26%); lệch chủ yếu ở số tế bào xếp vào kì đầu.
  //   Thẻ kịch bản đề xuất theo dos Santos; bản dựng theo Özkul vì với tỉ lệ của dos Santos, kì đầu (42,4%) gần bằng kì trung gian (47,6%), trái với câu hỏi «kì trung gian có nhiều tế bào nhất».
  //   Cách suy thời gian của một kì từ tỉ lệ tế bào ở kì đó: Practical Biology «Investigating mitosis in allium root tip squash»; trang bài tập của CUNY và ĐH Arizona (đợt tra nguồn 26/12).
  //   Chu kì tế bào ở mô phân sinh đầu rễ hành: 15,5 ± 1,6 giờ đến 16,6 ± 1,3 giờ (Zhukovskaya và cs. 2018, Annals of Botany 122(5): 811–822, https://doi.org/10.1093/aob/mcx216;
  //   trang PMC6215031, đọc qua bản tóm tắt tự động). Xa chóp rễ, tế bào chia ít dần rồi ngừng (Atlas mô học, ĐH Vigo).
  // Ngân hàng mẫu: 12 mẫu sát đầu mút (mã R-01…R-12) và 6 mẫu cắt xa đầu mút hơn (X-01…X-06). Mỗi mẫu là một hình vẽ cố định (theo seed); đáp án của mẫu là số đếm của chính mẫu đó.
  //   Ba ô đếm mỗi mẫu, mỗi ô 240 × 80 µm (số minh hoạ). Mức giảm số tế bào đang chia ở mẫu xa đầu mút là số minh hoạ.
  // =====================================================================================================
  const CS = {
    FW: 240, FH: 80, ORD: ['P', 'M', 'A', 'T', 'I'], L: { P: 'Đ', M: 'G', A: 'S', T: 'C', I: '' },
    TIP: [[-440, -130], [-270, 0], [-440, 130]], FAR: [[-600, -150], [-600, 0], [-600, 150]],
    BANK: [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112], FARBANK: [201, 202, 203, 204, 205, 206]
  };
  // chờ tới khi không còn thẻ nào đang mở (thẻ mở đầu bài, câu dự đoán) rồi mới chạy f
  const csFree = (api, f) => { const t = () => (NL.learn.busy ? api.wait(0.25, t) : f()); t(); };
  const csRect = p => ({ x0: p[0] - CS.FW / 2, x1: p[0] + CS.FW / 2, y0: p[1] - CS.FH / 2, y1: p[1] + CS.FH / 2 });
  const cs2 = n => (n < 10 ? '0' : '') + n;
  // mẫu của lượt làm này: rút ngẫu nhiên một lần khi mở bài rồi giữ suốt bài (mỗi lần làm lại nhận mẫu khác)
  const csPick = env => (env.store.cs = env.store.cs || (() => {
    const i = Math.floor(Math.random() * CS.BANK.length), j = Math.floor(Math.random() * CS.FARBANK.length);
    return { code: 'R-' + cs2(i + 1), fcode: 'X-' + cs2(j + 1), spec: NL.spec.roottip({ seed: CS.BANK[i] }), fspec: NL.spec.roottip({ seed: CS.FARBANK[j], far: true }) };
  })());
  // đáp án của một mẫu: số tế bào từng kì ở ba ô đếm
  const csKey = (spec, pts) => pts.map(p => spec.count(csRect(p)));
  const csSum = res => { const t = { I: 0, P: 0, M: 0, A: 0, T: 0, n: 0 }; res.forEach(r => Object.keys(t).forEach(k => { t[k] += r[k]; })); t.d = t.n - t.I; t.mi = t.n ? 100 * t.d / t.n : 0; return t; };
  // các viền đúng của một ô đếm (để vẽ ảnh ô đã đếm xong)
  const csTruth = (spec, rc) => { const m = new Map(); spec.cells(rc.x0, rc.x1, rc.y0, rc.y1).forEach(cl => m.set(cl.id, { c: NP.C[cl.ph], t: CS.L[cl.ph] })); return m; };
  // ảnh một ô đếm (bề ngang w px) kèm các viền trong tags; ảnh ngược chiều như trong khung soi
  function csShot(spec, rc, tags, w) {
    const mx = 8, um = rc.x1 - rc.x0 + 2 * mx, hu = rc.y1 - rc.y0 + 12, k = w / um, h = Math.round(hu * k);
    try {
      const t = document.createElement('canvas'); t.width = w; t.height = h; const c = t.getContext('2d'), cx = (rc.x0 + rc.x1) / 2, cy = (rc.y0 + rc.y1) / 2;
      c.fillStyle = spec.bg || '#F6F2EF'; c.fillRect(0, 0, w, h); c.setTransform(-k, 0, 0, -k, w / 2 + cx * k, h / 2 + cy * k);
      const st = spec.st, a = st.tag, b = st.field, e = st.bad; st.tag = tags || new Map(); st.field = rc; st.bad = null;
      try { spec.draw(c, { x0: rc.x0 - mx - 4, x1: rc.x1 + mx + 4, y0: rc.y0 - 10, y1: rc.y1 + 10, k, obj: 40, t: 0, px: w, pw: w, ph: h, band: true }); } finally { st.tag = a; st.field = b; st.bad = e; }
      return { url: t.toDataURL('image/jpeg', 0.86), w, h };
    } catch (er) { return { url: '', w, h }; }
  }
  // ảnh mẫu của năm kì (dùng làm hình trên các nút của bộ đếm): lấy từ một tiêu bản cố định để mẫu nào cũng có cùng bộ ảnh mẫu
  let csIco = null;
  const csIcons = () => (csIco = csIco || (() => { const s = NL.spec.roottip({ seed: 3 }), o = {}; NP.K.forEach(k => { const q = s.find(k, null, null, s.core), cl = q && s.at(q[0], q[1]); o[k] = cl ? npPhoto(s, cl, 72) : ''; }); return o; })());
  // dấu hiệu của một kì, viết gọn (bỏ «Ở kì …,» ở đầu câu của NP.SIGN)
  const csSign = k => { const t = NP.SIGN[k].replace(/^Ở kì [^,]+, /, ''); return t.charAt(0).toUpperCase() + t.slice(1); };
  // thẻ ảnh mẫu của năm kì kèm dấu hiệu: học sinh mở khi cần so một tế bào trong ô đếm với ảnh mẫu
  function csGuide() {
    const ico = csIcons(), ph = innerHeight < 500, sz = ph ? 40 : 54;
    const rows = NP.K.map(k => `<div style="display:flex;align-items:center;gap:10px;margin:${ph ? 2 : 4}px 0;text-align:left"><img src="${ico[k]}" alt="" style="width:${sz}px;height:${sz}px;border-radius:6px;flex:none;border:2.5px solid ${NP.C[k]}"><div style="font-size:${ph ? 13 : 15}px;line-height:1.25;font-weight:700;color:#35506B"><b style="color:${NP.C[k]};font-weight:800">${NP.N[k]}.</b> ${csSign(k)}</div></div>`).join('');
    NL.learn.card({ kicker: '🔎 Dấu hiệu của năm kì', pic: `<div style="width:100%">${rows}</div>`, text: 'Em so từng tế bào trong ô đếm với năm ảnh mẫu này.', btn: 'Đã hiểu ➜' });
  }
  // Cảnh đếm: một khung lớn vẽ to vùng quanh ô đếm (khung nét đứt 240 × 80 µm); cột bên phải là bộ đếm năm kì.
  // Học sinh chọn một kì ở bộ đếm rồi chạm vào từng tế bào đang ở kì đó (tế bào được viền màu của kì). Bấm «Đếm xong ô này»: web so với đáp án của mẫu.
  // o: { spec, pts: tâm ba ô đếm, code: mã mẫu, done(res: [{ I, P, M, A, T, n }], shots: [{ url, w, h }]) }
  function csCount(api, g, env, o) {
    const spec = o.spec, st = spec.st, ph = env.PH() > 1, Y1 = 50, ZH = 270, bx = 6, bw = 688, DIV = 132;   // khung rộng 132 vạch × 2 µm = 264 µm, cao khoảng 104 µm: ô đếm 240 × 80 µm nằm trọn, tế bào ở mép ô không bị cắt
    st.tag = new Map(); st.bad = new Set(); st.field = csRect(o.pts[0]);
    const V = SC.view(api, g, { cx: 350, cy: 8, R: 1, hidden: true, spec, obj: 40, x: o.pts[0][0], y: o.pts[0][1], on: true });
    V.S.af = true; V.S.lampK = 1.22; V.S.lock.pan = true;
    const frame = api.el('rect', { x: bx, y: Y1, width: bw, height: ZH, rx: 10, fill: '#07090B' }, g);
    const t1 = api.text(g, bx + 4, Y1 - 10, '', fs(15), INK, 800); t1.setAttribute('text-anchor', 'start');
    let SH = 0;
    if (!ph) {
      const ic = csIcons(), sy = Y1 + ZH + 16, R = 40, cw = bw / 5, f1 = fs(15);
      const cap = api.text(g, bx + 4, sy + f1 * 0.8, 'Ảnh mẫu của năm kì', f1, '#4A6A8A', 800); cap.setAttribute('text-anchor', 'start');
      NP.K.forEach((k, i) => {
        const cx = bx + cw * (i + 0.5), y0 = sy + f1 + 6;
        api.el('rect', { x: cx - R - 3, y: y0 - 3, width: 2 * R + 6, height: 2 * R + 6, rx: 8, fill: NP.C[k] }, g);
        if (ic[k]) api.el('image', { x: cx - R, y: y0, width: 2 * R, height: 2 * R, href: ic[k], preserveAspectRatio: 'none' }, g);
        api.text(g, cx, y0 + 2 * R + 6 + f1, NP.N[k], f1, NP.C[k], 800);
      });
      SH = 16 + f1 + 6 + 2 * R + 6 + f1 + 8;
    }
    env.formFit = 'form'; env.fit([0, 18, 700, Y1 + ZH + 8 + SH], 'form');
    const B = SC.band(api, V, frame, { from: 50 - DIV / 2, to: 50 + DIV / 2 }); B.lock = true;
    NL._zoom = { V, B, spec };   // để bộ kiểm thử chạm thật vào khung
    const ico = csIcons(), d = api.panel('', 'data-card hs-tbl bk-form'), isz = ph ? 22 : 30, REST = '＋ Còn lại', PW = ph ? 250 : 300;
    // nút của một kì: ảnh mẫu của kì, tên kì, số tế bào đã viền. Các nút xếp hai cột để cả bảng (kể cả lời nhắc và nút «Đếm xong») nằm gọn trong màn hình.
    const btn = (k, flex) => `<button type="button" class="cs-b" data-k="${k}" style="display:flex;align-items:center;gap:${ph ? 4 : 6}px;flex:${flex || 1} 1 0;min-width:0;margin:0;box-sizing:border-box;padding:${ph ? '1px 5px 1px 2px' : '3px 8px 3px 4px'};border-radius:10px;border:2.5px solid ${NP.C[k]};background:#fff;font:800 ${ph ? 13 : 14.5}px 'Baloo 2',sans-serif;color:${NP.C[k]};cursor:pointer"><img src="${ico[k]}" alt="" style="width:${isz}px;height:${isz}px;border-radius:4px;flex:none"><span style="flex:1;text-align:left;white-space:nowrap">${NP.N[k]}</span><b class="cs-c" style="min-width:${ph ? 16 : 20}px;text-align:right;font-size:${ph ? 14 : 16}px">0</b></button>`;
    const restB = `<button type="button" class="btn small pop cs-rest" title="Viền các tế bào còn lại là kì trung gian" style="flex:1 1 0;min-width:0;margin:0;font-size:${ph ? 12.5 : 14}px;padding:${ph ? '3px 4px' : '5px 6px'};white-space:nowrap">${REST}</button>`;
    const row = h => `<div style="display:flex;gap:${ph ? 4 : 6}px;margin-bottom:${ph ? 3 : 5}px">${h}</div>`;
    d.innerHTML = (ph ? '' : '<div class="bk-ttl"></div>') + row(btn('P') + btn('M')) + row(btn('A') + btn('T')) + row(btn('I', 1.75) + restB)
      + `<div class="bk-note cs-left" style="margin-top:2px"></div><div class="bk-msg"></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><button type="button" class="btn small pop bk-ok"${ph ? ' style="padding:4px 10px"' : ''}>✔ Đếm xong ô này</button><button type="button" class="btn small cs-guide" style="padding:${ph ? '4px 8px' : '5px 10px'};font-size:${ph ? 12.5 : 13.5}px;white-space:nowrap">🔎 Dấu hiệu</button></div>`;
    // bề rộng bảng cố định (lời nhắc dài thì xuống dòng), để bảng không nở ra đè lên khung soi
    d.classList.add('hs-glow'); d.style.width = PW + 'px'; d.style.maxWidth = PW + 'px'; d.style.boxSizing = 'border-box';
    requestAnimationFrame(() => { if (d.isConnected) env.refit('form', true); });
    const bs = [...d.querySelectorAll('.cs-b')], msg = d.querySelector('.bk-msg'), left = d.querySelector('.cs-left'), ttl = d.querySelector('.bk-ttl'), okB = d.querySelector('.bk-ok');
    let fi = 0, sel = 'P', fails = 0, busy = false; const tags = new Map(), res = [], shots = [];   // busy: ô vừa đếm xong, đang chuyển sang ô kế tiếp
    const rect = () => csRect(o.pts[fi]), cells = () => { const r = rect(); return spec.cells(r.x0, r.x1, r.y0, r.y1); };
    const sync = () => {
      const cs = cells(), n = { I: 0, P: 0, M: 0, A: 0, T: 0 }; let done = 0;
      cs.forEach(cl => { const k = tags.get(cl.id); if (k) { n[k]++; done++; st.tag.set(cl.id, { c: NP.C[k], t: CS.L[k] }); } else st.tag.delete(cl.id); });
      bs.forEach(b => { const k = b.dataset.k, on = k === sel; b.querySelector('.cs-c').textContent = n[k]; b.style.background = on ? NP.C[k] : '#fff'; b.style.color = on ? '#fff' : NP.C[k]; });
      left.textContent = `Đã viền ${done}/${cs.length} tế bào trong khung`; V.redraw();
      return { n, done, total: cs.length };
    };
    const head = () => {
      if (ttl) ttl.textContent = `Mẫu ${o.code} · thị trường ${fi + 1}/3`; t1.textContent = `Mẫu ${o.code} · thị trường ${fi + 1}/3 · chỉ đếm tế bào trong khung nét đứt`;
      env.say(fi ? `Thị trường ${fi + 1}/3: đếm tiếp như ô trước` : 'Chọn một kì ở bảng bên phải rồi chạm vào từng tế bào đang ở kì đó');
      env.hint(`Tế bào đang chia có sợi hoặc dải đậm màu thay cho nhân tròn; bấm «🔎 Dấu hiệu» để xem ảnh mẫu của năm kì. Viền xong các tế bào đang chia thì bấm «${REST}» để viền các tế bào còn lại là kì trung gian, rồi bấm «Đếm xong ô này»`);
    };
    bs.forEach(b => b.addEventListener('click', () => { NL.audio.play('click'); sel = b.dataset.k; sync(); }));
    d.querySelector('.cs-guide').addEventListener('click', () => { NL.audio.play('click'); csGuide(); });
    d.querySelector('.cs-rest').addEventListener('click', () => { NL.audio.play('click'); cells().forEach(cl => { if (!tags.get(cl.id)) tags.set(cl.id, 'I'); }); sync(); });
    B.tapHandler = pt => {
      if (busy) return;
      const cl = spec.at(pt.x, pt.y);
      if (!cl || !spec.inField(cl)) { env.toast('Chỗ em chạm nằm ngoài ô đếm. Em chỉ viền những tế bào nằm trong khung nét đứt.'); return; }
      if (tags.get(cl.id) === sel) tags.delete(cl.id); else tags.set(cl.id, sel);
      st.bad.delete(cl.id); NL.audio.play('pop'); msg.textContent = ''; sync();
    };
    const nextField = () => {
      const r = rect(), key = spec.count(r); res[fi] = key; shots[fi] = csShot(spec, r, csTruth(spec, r), 560);
      env.obs(`Mẫu ${o.code} · thị trường ${fi + 1}`, `${key.n} tế bào: trung gian ${key.I} · đầu ${key.P} · giữa ${key.M} · sau ${key.A} · cuối ${key.T}`);
      NL.audio.play('ting'); fi++; fails = 0; sel = 'P';
      if (fi >= o.pts.length) { B.tapHandler = null; env.auto(null); st.field = null; d.remove(); api.wait(0.5, () => o.done(res, shots)); return; }
      msg.textContent = ''; st.field = rect(); B.lock = true;
      V.tween({ x: o.pts[fi][0], y: o.pts[fi][1] }, 800, () => { busy = false; head(); sync(); });
    };
    okB.addEventListener('click', () => {
      if (busy) return;
      NL.audio.play('click'); const s = sync(), cs = cells();
      if (s.done < s.total) { msg.textContent = `Còn ${s.total - s.done} tế bào trong khung chưa được viền. Em viền hết rồi bấm lại.`; return; }
      const wrong = cs.filter(cl => tags.get(cl.id) !== cl.ph);
      if (!wrong.length) { busy = true; msg.textContent = '✅ Khớp với đáp án của mẫu.'; api.wait(0.7, nextField); return; }
      env.miss(); fails++;
      if (fails < 2) {
        // lần đầu chưa khớp: chỉ báo kì nào lệch số, để học sinh tự soi lại
        const key = spec.count(rect()), dif = CS.ORD.filter(k => s.n[k] !== key[k]).map(k => `${NP.N[k].toLowerCase()}: em đếm ${s.n[k]}, mẫu có ${key[k]}`);
        const d1 = dif.join('; ');
        msg.textContent = dif.length ? `Chưa khớp với đáp án của mẫu. ${d1.charAt(0).toUpperCase() + d1.slice(1)}. Em soi lại các tế bào đã viền.` : 'Số đếm từng kì đã khớp nhưng có tế bào bị viền nhầm kì cho nhau. Em soi lại các tế bào đang chia.';
      } else {
        wrong.forEach(cl => st.bad.add(cl.id)); V.redraw();
        msg.textContent = `Còn ${wrong.length} tế bào xếp chưa đúng kì: web đã khoanh đỏ. Em chọn lại kì rồi chạm vào từng tế bào ấy.`;
      }
    });
    env.auto(() => { if (busy) return false; cells().forEach(cl => tags.set(cl.id, cl.ph)); st.bad.clear(); sync(); okB.click(); return 'count'; });
    head(); sync();
    return { V, B };
  }
  // Ba ảnh ô đếm xếp dọc (bên trái), kèm số tế bào của từng ô. Trả về chiều cao đã dùng.
  function csThumbs(api, g, x, y, w, shots, res, code) {
    let yy = y; const f = fs(13.5);
    shots.forEach((s, i) => {
      const h = Math.round(w * s.h / s.w);
      const tx = api.text(g, x, yy + f * 0.85, `Mẫu ${code} · thị trường ${i + 1}: ${res[i].n} tế bào, ${res[i].n - res[i].I} đang chia`, f, INK, 800); tx.setAttribute('text-anchor', 'start');
      api.el('rect', { x: x - 2, y: yy + f + 4, width: w + 4, height: h + 4, rx: 6, fill: '#1B2026' }, g);
      if (s.url) api.el('image', { x, y: yy + f + 6, width: w, height: h, href: s.url, preserveAspectRatio: 'none' }, g);
      yy += f + 6 + h + 10;
    });
    return yy - y;
  }
  // Biểu đồ cột ngang. rows: [{ n: tên, v: giá trị (%), c: màu }]; max: giá trị ứng với cột dài nhất
  function csBars(api, g, x, y, w, rows, max) {
    const f = fs(14), rh = f + 16, lw = Math.max.apply(null, rows.map(r => r.n.length)) * f * 0.56 + 10, bw = w - lw - f * 4.2;
    rows.forEach((r, i) => {
      const yy = y + i * rh, tx = api.text(g, x + lw - 6, yy + rh / 2 + f * 0.36, r.n, f, r.c || INK, 800); tx.setAttribute('text-anchor', 'end');
      api.el('rect', { x: x + lw, y: yy + 3, width: bw, height: rh - 6, rx: 5, fill: '#EEF1F4' }, g);
      api.el('rect', { x: x + lw, y: yy + 3, width: Math.max(2, bw * Math.min(1, r.v / max)), height: rh - 6, rx: 5, fill: r.c || '#1E7FCB' }, g);
      const t2 = api.text(g, x + lw + bw + 6, yy + rh / 2 + f * 0.36, vn(r.v, 1) + '%', f, INK, 800); t2.setAttribute('text-anchor', 'start');
    });
    return rows.length * rh;
  }
  // dữ liệu của mẫu sát đầu mút và mẫu xa đầu mút (nếu mở thẳng một phần sau thì lấy đáp án của mẫu)
  const csData = (env, far) => {
    const P = csPick(env), key = far ? 'csFar' : 'csNear', spec = far ? P.fspec : P.spec, pts = far ? CS.FAR : CS.TIP;
    if (!env.store[key]) { const res = csKey(spec, pts); env.store[key] = { res, shots: pts.map(p => csShot(spec, csRect(p), csTruth(spec, csRect(p)), 560)) }; }
    return Object.assign({ code: far ? P.fcode : P.code, sum: csSum(env.store[key].res) }, env.store[key]);
  };
  D({
    id: 'TB33', code: 'TB 3.3', name: 'Chỉ số nguyên phân', icon: '🔢', grade: 'Sinh học 10 · Chu kì tế bào và nguyên phân',
    hook: 'Trên một tiêu bản đầu rễ, phần lớn tế bào trông như đang «nghỉ». Bao nhiêu phần trăm tế bào đang thật sự phân chia, và kì nào kéo dài nhất?',
    goal: 'Em nhận một mẫu tiêu bản đầu rễ hành, đếm tế bào ở từng kì trong ba thị trường, tự tính chỉ số nguyên phân, rồi so với một mẫu cắt xa đầu mút hơn.',
    predict: { q: 'Em dự đoán: trong 100 tế bào ở vùng phân sinh của đầu rễ hành, có khoảng bao nhiêu tế bào đang ở các kì phân chia?', o: ['Dưới 20 tế bào', 'Khoảng 50 tế bào', 'Khoảng 80 tế bào', 'Cả 100 tế bào'], a: 0 },
    truth: 'ở các mẫu của bài, cứ 100 tế bào vùng phân sinh chỉ có khoảng 5 đến 12 tế bào đang chia; phần lớn tế bào đang ở kì trung gian.',
    param: 'Tiêu bản ép đầu rễ hành nhuộm carmine acetic (một mẫu sát đầu mút, một mẫu cắt xa đầu mút hơn) · kính hiển vi, vật kính 40× · bộ đếm theo kì',
    conclusion: 'Ở vùng phân sinh sát đầu mút của rễ hành, chỉ một phần nhỏ tế bào đang chia; phần lớn tế bào ở kì trung gian, nên kì trung gian là kì dài nhất của chu kì tế bào. Ra xa đầu mút, chỉ số nguyên phân giảm vì tế bào chia ít dần rồi ngừng.',
    note: 'Mẫu trong thị trường là hình vẽ. Ngân hàng có 12 mẫu sát đầu mút và 6 mẫu cắt xa đầu mút hơn; mỗi mẫu được vẽ một lần rồi giữ cố định, nên đáp án của một mẫu là số đếm của chính mẫu đó. Tỉ lệ các kì của mẫu sát đầu mút theo nhóm đối chứng của Özkul và cs. (2016, Cytotechnology 68: 2395–2405): 801 tế bào đang chia trên 10 000 tế bào đầu rễ hành, tức chỉ số nguyên phân 8,01%. Các bài khác cho chỉ số rất khác (52,3% ở dos Santos và cs., 2022; 85,26% ở Eren và cs., 2014), lệch chủ yếu ở số tế bào được xếp vào kì đầu. Chu kì tế bào ở mô phân sinh đầu rễ hành dài khoảng 16 giờ (Zhukovskaya và cs., 2018, Annals of Botany 122: 811–822). Số tính: 8% của 16 giờ là khoảng 1,3 giờ. Số minh hoạ: cỡ ô đếm 240 × 80 µm, mức giảm số tế bào đang chia ở mẫu xa đầu mút.',
    tests: [
      {
        n: 'Đếm ba thị trường của mẫu sát đầu mút', short: 'Đếm mẫu 1', label: 'Phần 1/4 · Đếm', say: 'Em đọc thẻ giới thiệu mẫu vừa nhận', hint: 'Đọc thẻ rồi bấm «Đã hiểu»',
        custom(api, g, env) {
          const P = csPick(env); env.store.csNear = null;
          csFree(api, () => K.steps(api, env, [
            { info: { k: `Mẫu của em: ${P.code}`, t: `Em nhận mẫu ${P.code}: một tiêu bản ép làm từ 2–3 mm đầu mút của rễ hành, đã nhuộm carmine acetic. Em sẽ đếm tế bào ở ba ô trong vùng phân sinh, mỗi ô một thị trường.`, sub: 'Đếm ở ba thị trường để có nhiều tế bào hơn: chỉ số tính ra ít phụ thuộc vào một chỗ may rủi trên tiêu bản. Mỗi lần làm bài, em nhận một mẫu khác; mã mẫu được ghi vào phiếu kết quả.', pic: () => SC.stillImg(P.spec, { obj: 4, x: 0, y: 0, px: 300 }, innerHeight < 500 ? 84 : 140) } },
            { run(next) { csCount(api, g, env, { spec: P.spec, pts: CS.TIP, code: P.code, done(res, shots) { env.store.csNear = { res, shots }; next(); } }); } }
          ], () => { const t = csSum(env.store.csNear.res); env.obs(`Mẫu ${P.code} · cả ba thị trường`, `${t.n} tế bào, trong đó ${t.d} tế bào đang chia`); env.finish('Em đã đếm xong ba thị trường của mẫu sát đầu mút'); }));
        }
      },
      {
        n: 'Tính chỉ số nguyên phân', short: 'Tính chỉ số', label: 'Phần 2/4 · Tính', say: 'Cộng số tế bào của từng kì ở ba thị trường rồi ghi vào cột «Tổng»', hint: 'Mỗi dòng: cộng ba số của ba thị trường rồi ghi tổng vào ô trống',
        custom(api, g, env) {
          const D1 = csData(env, false), res = D1.res, T = D1.sum, ph = env.PH() > 1, TW = ph ? 250 : 400;
          const ttl = env.title(TW / 2 + 6, 38, 'Ba thị trường em đã đếm'), tg = api.g(g, 0, 0), bg = api.g(g, 0, 0);
          const th = csThumbs(api, tg, 6, 52, TW, D1.shots, res, D1.code);
          env.fit([0, 16, TW + 12, 52 + th], 'panel');
          const ROWS = [['I', 'Kì trung gian'], ['P', 'Kì đầu'], ['M', 'Kì giữa'], ['A', 'Kì sau'], ['T', 'Kì cuối']];
          K.steps(api, env, [
            {
              run(next) {
                K.form(api, env, {
                  title: `Bảng đếm · mẫu ${D1.code}`, head: ['Kì', 'TT 1', 'TT 2', 'TT 3', 'Tổng'], fit: 'panel',
                  rows: ROWS.map(r => [r[1], String(res[0][r[0]]), String(res[1][r[0]]), String(res[2][r[0]]), { num: T[r[0]], w: 50 }]),
                  note: 'TT: thị trường.', why: r => `Em cộng ba số ở dòng «${ROWS[r][1]}»: ${res[0][ROWS[r][0]]} + ${res[1][ROWS[r][0]]} + ${res[2][ROWS[r][0]]}.`
                }, (vals, card) => api.wait(0.8, () => { card.remove(); next(); }));
              }
            },
            {
              run(next) {
                env.say('Tính tổng số tế bào, số tế bào đang chia rồi tính chỉ số nguyên phân'); env.hint('Tế bào đang chia là tế bào ở kì đầu, kì giữa, kì sau hoặc kì cuối. Chỉ số làm tròn tới một chữ số sau dấu phẩy');
                K.form(api, env, {
                  title: `Chỉ số nguyên phân · mẫu ${D1.code}`, head: ['Đại lượng', 'Em tính'], fit: 'panel',
                  rows: [[`Tổng số tế bào (${T.I} + ${T.P} + ${T.M} + ${T.A} + ${T.T})`, { num: T.n, w: 58 }], [`Số tế bào đang chia (${T.P} + ${T.M} + ${T.A} + ${T.T})`, { num: T.d, w: 58 }], ['Chỉ số nguyên phân (%)', { num: T.mi, tol: 0.06, w: 58 }]],
                  note: 'Chỉ số nguyên phân = số tế bào đang chia ÷ tổng số tế bào × 100%. Ví dụ: 6 tế bào đang chia trong 120 tế bào thì chỉ số là 6 ÷ 120 × 100% = 5%.',
                  why: r => [`Em cộng năm số ở cột «Tổng» của bảng trước: ${T.I} + ${T.P} + ${T.M} + ${T.A} + ${T.T}.`, `Em chỉ cộng bốn kì phân chia: ${T.P} + ${T.M} + ${T.A} + ${T.T}. Kì trung gian không tính.`, 'Em lấy số tế bào đang chia chia cho tổng số tế bào rồi nhân 100, làm tròn tới một chữ số sau dấu phẩy.'][r]
                }, (vals, card) => api.wait(0.8, () => { card.remove(); env.store.csMI = T.mi; env.obs(`Chỉ số nguyên phân của mẫu ${D1.code}`, `${T.d} ÷ ${T.n} × 100% = ${vn(T.mi, 1)}%`); next(); }));
              }
            },
            {
              run(next) {
                // đổi hình bên trái: biểu đồ tỉ lệ tế bào ở từng kì (web tính từ bảng của học sinh)
                const CW = ph ? 450 : TW; tg.style.display = 'none'; ttl.textContent = 'Tỉ lệ tế bào ở từng kì'; ttl.setAttribute('x', CW / 2 + 6);
                const bh = csBars(api, bg, 6, 60, CW, ROWS.map(r => ({ n: r[1], v: 100 * T[r[0]] / T.n, c: NP.C[r[0]] })), 100);
                const nt = api.text(bg, 6, 60 + bh + fs(13) + 6, `Mẫu ${D1.code} · ${T.n} tế bào ở ba thị trường`, fs(13), '#4A6A8A', 800); nt.setAttribute('text-anchor', 'start');
                const F = env.F; if (F && F.box) { F.box.setAttribute('height', 60 + bh + fs(13)); F.box.setAttribute('width', CW + 12); }
                env.refit('panel', true); env.say('Em nhìn biểu đồ rồi trả lời câu hỏi'); env.hint('So chiều dài các cột rồi trả lời câu hỏi ở khung bên phải');
                env.ask({
                  q: 'Kì trung gian có nhiều tế bào nhất. Điều đó nói gì về thời gian của kì này?', a: 0,
                  o: ['Kì trung gian kéo dài nhất trong chu kì tế bào', 'Kì trung gian ngắn nhất trong chu kì tế bào', 'Các kì dài bằng nhau', 'Số tế bào không liên quan gì tới thời gian của kì'],
                  whys: ['', 'Nếu kì trung gian rất ngắn thì ở một thời điểm bất kì chỉ có ít tế bào kịp «bị bắt gặp» ở kì này. Em nhìn biểu đồ: cột kì trung gian dài nhất.', 'Nếu các kì dài bằng nhau thì số tế bào ở mỗi kì phải gần bằng nhau. Biểu đồ của em không như vậy.', 'Các tế bào không chia cùng lúc, nên kì nào kéo dài hơn thì lúc làm tiêu bản có nhiều tế bào đang ở kì đó hơn.'],
                  e: 'Các tế bào trong mô phân sinh không chia cùng lúc. Kì nào chiếm nhiều thời gian hơn thì ở một thời điểm bất kì có nhiều tế bào đang ở kì đó hơn. Kì trung gian có nhiều tế bào nhất, vậy nó là kì dài nhất.'
                }, '🧠 Suy luận', () => { env.obs('Kì có nhiều tế bào nhất', 'Kì trung gian: kì dài nhất của chu kì tế bào'); next(); });
              }
            }
          ], () => env.finish(`Chỉ số nguyên phân của mẫu ${D1.code} là ${vn(T.mi, 1)}%`));
        }
      },
      {
        n: 'Mẫu cắt xa đầu mút hơn', short: 'Mẫu 2', label: 'Phần 3/4 · Mẫu xa', say: 'Em đọc thẻ giới thiệu mẫu thứ hai', hint: 'Đọc thẻ rồi bấm «Đã hiểu»',
        custom(api, g, env) {
          const P = csPick(env); env.store.csFar = null; let T = null;
          csFree(api, () => K.steps(api, env, [
            { info: { k: `Mẫu thứ hai: ${P.fcode}`, t: `Mẫu ${P.fcode} cũng là tiêu bản ép của rễ hành, nhưng làm từ một đoạn cắt xa đầu mút hơn (đã bỏ phần chóp rễ). Em đếm ba thị trường như ở mẫu trước.`, sub: 'Em đoán thử trước khi đếm: chỉ số nguyên phân của mẫu này cao hơn hay thấp hơn mẫu thứ nhất?', pic: () => SC.stillImg(P.fspec, { obj: 4, x: 0, y: 0, px: 300 }, innerHeight < 500 ? 84 : 140) } },
            { run(next) { csCount(api, g, env, { spec: P.fspec, pts: CS.FAR, code: P.fcode, done(res, shots) { env.store.csFar = { res, shots }; T = csSum(res); next(); } }); } },
            {
              run(next) {
                const res = env.store.csFar.res;
                env.say('Tính chỉ số nguyên phân của mẫu thứ hai'); env.hint('Cộng số tế bào của ba thị trường, cộng số tế bào đang chia, rồi tính chỉ số (làm tròn tới một chữ số sau dấu phẩy)');
                K.form(api, env, {
                  title: `Chỉ số nguyên phân · mẫu ${P.fcode}`, head: ['', 'Số tế bào', 'Đang chia'], fit: 'form',
                  rows: [['Thị trường 1', String(res[0].n), String(res[0].n - res[0].I)], ['Thị trường 2', String(res[1].n), String(res[1].n - res[1].I)], ['Thị trường 3', String(res[2].n), String(res[2].n - res[2].I)], ['Cả ba', { num: T.n, w: 52 }, { num: T.d, w: 52 }], ['Chỉ số (%)', { num: T.mi, tol: 0.06, w: 52 }, '']],
                  note: 'Chỉ số nguyên phân = số tế bào đang chia ÷ tổng số tế bào × 100%.',
                  why: (r, c) => (r === 3 ? (c === 1 ? `Em cộng số tế bào của ba thị trường: ${res[0].n} + ${res[1].n} + ${res[2].n}.` : `Em cộng số tế bào đang chia của ba thị trường: ${res[0].n - res[0].I} + ${res[1].n - res[1].I} + ${res[2].n - res[2].I}.`) : 'Em lấy số tế bào đang chia chia cho tổng số tế bào rồi nhân 100, làm tròn tới một chữ số sau dấu phẩy.')
                }, (vals, card) => api.wait(0.8, () => { card.remove(); env.obs(`Chỉ số nguyên phân của mẫu ${P.fcode}`, `${T.d} ÷ ${T.n} × 100% = ${vn(T.mi, 1)}%`); next(); }));
              }
            }
          ], () => env.finish(`Chỉ số nguyên phân của mẫu ${P.fcode} là ${vn(T.mi, 1)}%`)));
        }
      },
      {
        n: 'So sánh hai mẫu', short: 'So sánh', label: 'Phần 4/4 · So sánh', say: 'Em so chỉ số nguyên phân của hai mẫu rồi trả lời câu hỏi', hint: 'So chiều dài hai cột rồi trả lời câu hỏi ở khung bên phải',
        custom(api, g, env) {
          const A1 = csData(env, false), A2 = csData(env, true), ph = env.PH() > 1, W = ph ? 430 : 520;
          env.title(W / 2, 40, 'Chỉ số nguyên phân của hai mẫu');
          const mx = Math.max(12, Math.ceil(Math.max(A1.sum.mi, A2.sum.mi) / 4) * 4);
          const bh = csBars(api, g, 6, 64, W - 12, [{ n: `${A1.code} · sát đầu mút`, v: A1.sum.mi, c: '#8E44AD' }, { n: `${A2.code} · xa đầu mút`, v: A2.sum.mi, c: '#5B6B7A' }], mx);
          const l1 = api.text(g, 6, 64 + bh + fs(13) + 8, `${A1.code}: ${A1.sum.d} tế bào đang chia trong ${A1.sum.n} tế bào`, fs(13), '#4A6A8A', 800); l1.setAttribute('text-anchor', 'start');
          const l2 = api.text(g, 6, 64 + bh + 2 * fs(13) + 14, `${A2.code}: ${A2.sum.d} tế bào đang chia trong ${A2.sum.n} tế bào`, fs(13), '#4A6A8A', 800); l2.setAttribute('text-anchor', 'start');
          env.fit([0, 16, W, 64 + bh + 2 * fs(13) + 24], 'panel');
          const f = {
            q: 'Từ hai mẫu của em, chỉ số nguyên phân thay đổi thế nào khi ra xa đầu mút của rễ?', a: 0,
            o: ['Giảm đi', 'Tăng lên', 'Không đổi', 'Lúc tăng, lúc giảm'],
            whys: ['', `Em nhìn hai cột: mẫu sát đầu mút ${vn(A1.sum.mi, 1)}%, mẫu xa đầu mút ${vn(A2.sum.mi, 1)}%. Số nào lớn hơn?`, `Hai chỉ số của em khác nhau rõ: ${vn(A1.sum.mi, 1)}% và ${vn(A2.sum.mi, 1)}%.`, 'Em chỉ có hai mẫu, một sát đầu mút và một xa đầu mút: so hai số ấy với nhau.'],
            e: `Mẫu sát đầu mút có chỉ số ${vn(A1.sum.mi, 1)}%, mẫu xa đầu mút chỉ còn ${vn(A2.sum.mi, 1)}%. Tế bào đang chia tập trung ở vùng phân sinh sát đầu mút của rễ.`
          };
          K.steps(api, env, [
            { run(next) { env.ask(f, '🧠 Kết luận', () => { env.concl('Ra xa đầu mút của rễ, chỉ số nguyên phân giảm: tế bào đang chia tập trung ở vùng phân sinh sát đầu mút'); next(); }); } },
            { run(next) { env.card({ kicker: '🔬 Chỉ số nguyên phân cho biết điều gì?', text: 'Mô phân sinh nằm ngay sau chóp rễ: ở đó tế bào chia liên tục. Xa đầu mút hơn, tế bào chia ít dần rồi ngừng chia và dài ra, nên chỉ số nguyên phân giảm. Chỉ số nguyên phân vì vậy cho biết một mô đang phân chia mạnh hay yếu.', sub: 'Ước lượng thêm: ở mô phân sinh đầu rễ hành, một chu kì tế bào dài khoảng 16 giờ (Zhukovskaya và cs., 2018). Nếu khoảng 8% tế bào đang chia thì các kì phân chia chỉ chiếm khoảng 8% của 16 giờ, tức khoảng 1,3 giờ; phần còn lại là kì trung gian.', btn: 'Đã hiểu ➜' }, next); } }
          ], () => env.finish('Em đã so sánh chỉ số nguyên phân của hai mẫu'));
        }
      }
    ]
  });
  // =====================================================================================================
  // CÂU HỎI ÔN (mỗi bài 10 câu, web rút 4 câu mỗi lần)
  // =====================================================================================================
  NL.QUIZ = NL.QUIZ || {};
  NL.QUIZ.TB31 = [
    { q: 'Muốn quan sát tế bào đang nguyên phân ở rễ hành, cần lấy đoạn nào của rễ để làm tiêu bản?', o: ['Đoạn 2–3 mm ở đầu mút của rễ', 'Một đoạn 2–3 mm ở giữa rễ', 'Đoạn 2–3 mm ở sát củ hành', 'Đoạn nào của rễ cũng được'], a: 0, e: 'Mô phân sinh ngọn nằm ngay sau chóp rễ, sát đầu mút. Chỉ ở vùng này tế bào còn phân chia; xa đầu mút hơn, tế bào ngừng chia và dài ra.', h: 'Rễ dài ra nhờ một vùng tế bào còn phân chia nằm gần chóp rễ.' },
    { q: 'Khi làm tiêu bản đầu rễ hành, ngâm đầu rễ trong HCl 1,5 N ấm nhằm mục đích gì?', o: ['Làm mềm mô để các tế bào dễ tách rời khi ép', 'Nhuộm màu nhiễm sắc thể cho dễ thấy khi soi', 'Làm tế bào ở đầu rễ phân chia nhanh hơn', 'Làm sạch đất và vi khuẩn bám trên rễ'], a: 0, e: 'HCl ấm phá các liên kết giữa thành của những tế bào cạnh nhau nên đầu rễ mềm ra. Nhờ vậy khi ép, các tế bào tách rời và dàn thành một lớp.', h: 'Sau bước này đầu rễ mềm hẳn đi.' },
    { q: 'Trong tiêu bản đầu rễ hành, carmine acetic được dùng để làm gì?', o: ['Nhuộm nhân và nhiễm sắc thể cho dễ thấy', 'Làm mềm thành tế bào để dễ ép tiêu bản', 'Giữ ấm cho đầu rễ trong lúc chờ soi', 'Làm lamen dính chặt vào lam kính'], a: 0, e: 'Carmine acetic là thuốc nhuộm. Nhân và nhiễm sắc thể bắt màu đậm nên nổi rõ trên nền tế bào chất nhạt màu.', h: 'Sau khi ngâm trong dung dịch này, đầu rễ đổi màu.' },
    { q: 'Vì sao phải ép tiêu bản đầu rễ hành trước khi soi?', o: ['Để các tế bào dàn thành một lớp, không chồng lên nhau', 'Để nhiễm sắc thể bắt màu thuốc nhuộm đậm hơn trước khi soi', 'Để tế bào tiếp tục phân chia ngay trên lam kính', 'Để lamen dính chặt vào lam kính và không bị vỡ'], a: 0, e: 'Mẩu đầu rễ là một khối nhiều lớp tế bào. Ép nhẹ làm các tế bào đã tách rời dàn ra thành một lớp, nên nhìn rõ nhiễm sắc thể của từng tế bào.', h: 'Nếu không ép, nhân của lớp trên che mất lớp dưới.' },
    { q: 'Dưới kính hiển vi, tế bào ở vùng phân sinh của đầu rễ hành có đặc điểm gì?', o: ['Nhỏ, gần vuông, xếp sít nhau, nhân lớn', 'Rất dài, xếp thành hàng, nhân nhỏ', 'Tròn, nằm rời nhau, nhân nhỏ', 'To, nhiều cạnh, không có nhân'], a: 0, e: 'Tế bào vùng phân sinh nhỏ, gần vuông, xếp sít nhau, nhân lớn so với tế bào. Xa đầu mút hơn, tế bào dài ra.', h: 'Vùng này trông sẫm màu hơn phần còn lại của mảnh rễ.' },
    { q: 'Tế bào ở kì trung gian có dấu hiệu gì khi soi tiêu bản đầu rễ hành?', o: ['Nhân tròn, có hạch nhân, chưa thấy từng nhiễm sắc thể', 'Nhiễm sắc thể xếp một hàng ở giữa tế bào', 'Hai nhóm nhiễm sắc thể đang tách về hai cực', 'Hai khối nhiễm sắc thể ở hai cực, giữa tế bào có vách ngăn mới'], a: 0, e: 'Ở kì trung gian, nhiễm sắc thể chưa co ngắn nên không thấy từng chiếc; nhân còn tròn và có hạch nhân.', h: 'Phần lớn tế bào trong thị trường đang ở kì này.' },
    { q: 'Dấu hiệu nào cho biết một tế bào đang ở kì giữa của nguyên phân?', o: ['Các nhiễm sắc thể xếp thành một hàng ở giữa tế bào', 'Nhân tròn, có hạch nhân, chưa thấy từng nhiễm sắc thể', 'Nhiễm sắc thể tách thành hai nhóm ở gần hai cực', 'Hai khối nhiễm sắc thể ở hai cực, giữa tế bào có vách ngăn mới'], a: 0, e: 'Ở kì giữa, các nhiễm sắc thể đã co ngắn và xếp thành một hàng ở mặt phẳng giữa tế bào (mặt phẳng xích đạo).', h: 'Tên của kì gợi ý vị trí của nhiễm sắc thể trong tế bào.' },
    { q: 'Ở kì sau của nguyên phân, các nhiễm sắc thể di chuyển thế nào?', o: ['Tách thành hai nhóm, đi về hai cực của tế bào', 'Tập trung thành một hàng ở giữa tế bào', 'Dồn lại thành một khối ở giữa tế bào', 'Đứng yên trong nhân, chưa hiện thành từng chiếc'], a: 0, e: 'Ở kì sau, hai bản của mỗi nhiễm sắc thể tách nhau; hai nhóm nhiễm sắc thể đi về hai cực của tế bào.', h: 'Kì này diễn ra ngay sau khi nhiễm sắc thể đã xếp hàng ở giữa tế bào.' },
    { q: 'Dấu hiệu nào cho biết một tế bào đầu rễ hành đang ở kì cuối của nguyên phân?', o: ['Hai khối nhiễm sắc thể ở hai cực, giữa tế bào có vách ngăn mới', 'Nhiễm sắc thể mới hiện thành những sợi rối trong vùng nhân, chưa xếp hàng', 'Các nhiễm sắc thể đã co ngắn, xếp thành một hàng ở giữa tế bào', 'Nhân còn tròn với hạch nhân rõ, chưa thấy từng nhiễm sắc thể'], a: 0, e: 'Ở kì cuối, hai nhóm nhiễm sắc thể đã về hai cực; vách ngăn mới hình thành ở giữa, chia tế bào mẹ thành hai tế bào con.', h: 'Đây là lúc tế bào sắp tách thành hai.' },
    { q: 'Vì sao trong cùng một thị trường lại thấy các tế bào đầu rễ ở những kì khác nhau?', o: ['Vì các tế bào không bắt đầu phân chia cùng một lúc', 'Vì mỗi tế bào trong thị trường thuộc một loài khác nhau', 'Vì thuốc nhuộm làm tế bào chuyển sang kì khác', 'Vì tế bào ở giữa thị trường luôn chia nhanh hơn'], a: 0, e: 'Các tế bào trong mô phân sinh phân chia không đồng bộ, nên tại cùng một thời điểm mỗi tế bào đang ở một kì khác nhau.', h: 'Mỗi tế bào bắt đầu phân chia vào một lúc riêng.' }
  ];
  NL.QUIZ.TB33 = [
    { q: 'Chỉ số nguyên phân của một mẫu mô cho biết điều gì?', o: ['Tỉ lệ phần trăm tế bào đang ở các kì phân chia trong tổng số tế bào đã đếm', 'Số nhiễm sắc thể đếm được trong một tế bào đang ở kì giữa của nguyên phân', 'Số lần một tế bào của mô phân sinh phân chia trong một ngày đêm', 'Tỉ lệ phần trăm tế bào đang ở kì trung gian trong tổng số tế bào đã đếm'], a: 0, e: 'Chỉ số nguyên phân là tỉ lệ phần trăm tế bào đang ở kì đầu, kì giữa, kì sau hoặc kì cuối trong tổng số tế bào đã đếm. Chỉ số càng cao, mô càng phân chia mạnh.', h: 'Chỉ số này so số tế bào đang chia với tổng số tế bào đã đếm.' },
    { q: 'Chỉ số nguyên phân được tính bằng công thức nào?', o: ['Số tế bào đang chia ÷ tổng số tế bào × 100%', 'Số tế bào ở kì trung gian ÷ tổng số tế bào × 100%', 'Tổng số tế bào ÷ số tế bào đang chia × 100%', 'Số tế bào ở kì giữa ÷ số tế bào ở kì đầu × 100%'], a: 0, e: 'Lấy số tế bào đang ở các kì phân chia chia cho tổng số tế bào đã đếm rồi nhân 100%. Ví dụ: 6 tế bào đang chia trong 120 tế bào thì chỉ số là 6 ÷ 120 × 100% = 5%.', h: 'Tử số là số tế bào đang chia, mẫu số là tất cả tế bào đã đếm.' },
    { q: 'Trong 150 tế bào đã đếm có 12 tế bào đang ở các kì phân chia. Chỉ số nguyên phân là bao nhiêu?', o: ['8%', '12%', '12,5%', '92%'], a: 0, e: 'Chỉ số nguyên phân = 12 ÷ 150 × 100% = 8%.', h: 'Em lấy 12 chia cho 150 rồi nhân 100.' },
    { q: 'Khi tính chỉ số nguyên phân, tế bào ở những kì nào được tính là «đang chia»?', o: ['Kì đầu, kì giữa, kì sau và kì cuối', 'Chỉ kì giữa và kì sau', 'Kì trung gian và kì đầu', 'Cả năm kì, kể cả kì trung gian'], a: 0, e: 'Tế bào đang chia là tế bào ở một trong bốn kì của nguyên phân: kì đầu, kì giữa, kì sau, kì cuối. Tế bào ở kì trung gian chưa bước vào phân chia nên không tính.', h: 'Kì trung gian không thuộc các kì phân chia.' },
    { q: 'Ở mô phân sinh đầu rễ hành, một chu kì tế bào dài khoảng 16 giờ. Nếu 8% tế bào đang chia thì các kì phân chia chiếm khoảng bao lâu?', o: ['Khoảng 1,3 giờ', 'Khoảng 2 giờ', 'Khoảng 8 giờ', 'Khoảng 14,7 giờ'], a: 0, e: 'Tỉ lệ tế bào ở một giai đoạn xấp xỉ tỉ lệ thời gian của giai đoạn đó trong chu kì. 8% của 16 giờ là 16 × 0,08 ≈ 1,3 giờ; khoảng 14,7 giờ còn lại là kì trung gian.', h: 'Em tính 8% của 16 giờ.' },
    { q: 'Trên tiêu bản đầu rễ hành, kì nào có nhiều tế bào nhất?', o: ['Kì trung gian', 'Kì đầu', 'Kì giữa', 'Kì cuối'], a: 0, e: 'Phần lớn tế bào trong thị trường có nhân tròn, chưa thấy từng nhiễm sắc thể: đó là tế bào ở kì trung gian. Chỉ một phần nhỏ tế bào đang ở các kì phân chia.', h: 'Phần lớn tế bào trong thị trường có nhân tròn.' },
    { q: 'Kì trung gian có nhiều tế bào nhất trên tiêu bản. Vì sao từ đó suy ra được kì trung gian là kì dài nhất?', o: ['Vì các tế bào không chia cùng lúc, kì nào dài hơn thì có nhiều tế bào đang ở kì đó hơn', 'Vì tế bào ở kì trung gian to hơn nên dễ thấy và dễ đếm hơn tế bào ở các kì khác', 'Vì thuốc nhuộm chỉ bắt màu ở kì trung gian, không bắt màu ở các kì phân chia', 'Vì tế bào đã vào kì trung gian thì không bao giờ chuyển sang kì khác nữa'], a: 0, e: 'Các tế bào trong mô phân sinh không chia cùng lúc. Tiêu bản «chụp» lại mô ở một thời điểm: kì nào chiếm nhiều thời gian của chu kì hơn thì lúc đó có nhiều tế bào đang ở kì ấy hơn.', h: 'Tiêu bản ghi lại mô ở một thời điểm, khi mỗi tế bào đang ở một kì riêng.' },
    { q: 'So với mẫu sát đầu mút, mẫu rễ hành cắt xa đầu mút hơn có chỉ số nguyên phân thế nào?', o: ['Thấp hơn', 'Cao hơn', 'Bằng nhau', 'Cao gấp đôi'], a: 0, e: 'Tế bào đang chia tập trung ở vùng phân sinh sát đầu mút của rễ. Ở mẫu cắt xa đầu mút hơn, số tế bào đang chia ít hẳn đi nên chỉ số nguyên phân thấp hơn.', h: 'Vùng phân sinh nằm sát đầu mút của rễ.' },
    { q: 'Vì sao chỉ số nguyên phân giảm khi ra xa đầu mút của rễ?', o: ['Vì xa đầu mút, tế bào chia ít dần rồi ngừng chia và dài ra', 'Vì xa đầu mút, tế bào nhỏ hơn nên khó nhìn thấy và khó đếm hơn', 'Vì thuốc nhuộm không ngấm tới được vùng xa đầu mút của rễ', 'Vì xa đầu mút, kì trung gian của tế bào ngắn lại'], a: 0, e: 'Mô phân sinh nằm ngay sau chóp rễ. Xa đầu mút hơn, tế bào chia ít dần rồi ngừng chia và dài ra, nên trong cùng số tế bào đã đếm có ít tế bào đang chia hơn.', h: 'Rễ dài ra nhờ tế bào ngừng chia rồi dài ra ở phía sau vùng phân sinh.' },
    { q: 'Vì sao nên đếm tế bào ở ba thị trường thay vì chỉ đếm một thị trường?', o: ['Để có nhiều tế bào hơn, kết quả ít phụ thuộc vào một chỗ may rủi trên tiêu bản', 'Vì mỗi thị trường chỉ có tế bào ở một kì, phải gộp ba thị trường mới đủ các kì', 'Vì tế bào ở thị trường thứ ba luôn chia nhanh hơn tế bào ở hai thị trường đầu', 'Để thuốc nhuộm có thêm thời gian ngấm vào tế bào trước khi đếm'], a: 0, e: 'Số tế bào đang chia ở mỗi chỗ trên tiêu bản không giống nhau. Đếm nhiều thị trường rồi cộng lại thì có nhiều tế bào hơn, chỉ số tính ra ít phụ thuộc vào một chỗ may rủi.', h: 'Ba thị trường của cùng một mẫu cho ba số đếm không giống nhau.' }
  ];
})();
