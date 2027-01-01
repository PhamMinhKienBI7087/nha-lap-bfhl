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
  // TB32 · QUAN SÁT TIÊU BẢN GIẢM PHÂN (ống sinh tinh của châu chấu đực Oxya chinensis, 2n = 23)
  // Nguồn. Cách làm: SGK Sinh học 10 Kết nối tri thức, bài 18 (qua bản chép của VietJack, mở lại 29/12/2026): cắt bỏ cánh, mổ bụng từ phía lưng, lấy các ống sinh tinh màu trắng đục
  //   cho vào đĩa Petri có dung dịch KCl nhược trương, gỡ bỏ mỡ vàng bám quanh ống; cố định trong dung dịch Carnoy khoảng 24 giờ; đặt một đoạn ống lên lam, nhỏ 1 giọt acetocarmine 2%
  //   và 1 giọt acid acetic đặc (làm mềm mô), đậy lamen, phủ giấy thấm, gõ nhẹ; quan sát như tiêu bản nguyên phân. Lời giải của trang: dung dịch nhược trương làm tế bào trương lên,
  //   nhiễm sắc thể tản ra, ít chồng lên nhau; gỡ mỡ để mỡ không che tế bào. Kì giữa I: nhiễm sắc thể xếp hai hàng; giảm phân II giống nguyên phân nhưng tế bào nhỏ hơn.
  //   Sách KHÔNG ghi nồng độ KCl. Phimphan và cs. 2018 (KKU Sci. J. 46(3): 469–477, châu chấu Cyrtacanthacris tatarica) dùng KCl 0,075 M trong 30 phút cho tinh hoàn châu chấu.
  // Bộ nhiễm sắc thể của Oxya chinensis: con đực 2n = 23 (XO), 4 cặp dài + 4 cặp vừa + 3 cặp ngắn + X (Phimphan và cs. 2017, Nucleus 60(1): 9–15, tóm tắt); các loài Oxya: cái XX (2n = 24),
  //   đực XO (Yoshimura và cs. 2005, Cytologia 70(1): 109–117, tóm tắt). X là thể đơn suốt giảm phân ở châu chấu đực; kì đầu I có 11 cặp tiếp hợp (Valdeolmillos và cs. 2007, PLoS Genet 3: e28, toàn văn).
  //   X bắt màu đậm ở kì đầu I và kì giữa I (Nur 1981, Chromosoma 82: 353–365, tóm tắt). Số 12 và 11 nhiễm sắc thể ở lần phân bào II và ở tinh tử là số SUY RA từ cơ chế XO
  //   (cùng cơ chế ở một loài nhện XO, 2n = 23: n(II) = 11 và 12; Chen 1999, Zool. Stud. 38(4), tóm tắt).
  // Hình dạng châu chấu: USDA APHIS PPQ, Oxya chinensis Datasheet v1.0 (24/7/2026): thân xanh lục, mắt xám, dải nâu dọc từ mắt qua tấm lưng ngực trước tới cánh, đầu đùi sau nâu, ống chân sau
  //   xanh lam; con cái dài hơn con đực. Phân biệt đực, cái ở cuối bụng: ĐH Wyoming «Grasshoppers of Wyoming and the West» (con cái: các van máng đẻ trứng; con đực: tấm dưới sinh dục, gai đuôi).
  // Bỏ phần thao tác kính (sách ghi «quan sát như tiêu bản nguyên phân», đã làm ở TB 3.1): phần 3 vào thẳng khung soi ở vật kính 40×.
  // =====================================================================================================
  const gpSpec = env => (env.store.gp = env.store.gp || NL.spec.testis({ seed: 5 }));
  const GP = {
    K: ['P1', 'M1', 'A1', 'M2', 'A2', 'ST'],
    N: { P1: 'Kì đầu I', M1: 'Kì giữa I', A1: 'Kì sau I', M2: 'Kì giữa II', A2: 'Kì sau II', ST: 'Tinh tử' },
    C: { P1: '#8E44AD', M1: '#1E7FCB', A1: '#D9731A', M2: '#0E8F8F', A2: '#C2548B', ST: '#2E9E5B' },
    // dấu hiệu của từng giai đoạn trên tiêu bản (khớp với hình vẽ của mẫu): dùng khi học sinh thả ảnh vào nhầm ô và trong thẻ «Dấu hiệu»
    SIGN: {
      P1: 'Ở kì đầu I, tế bào to, nhân còn to; trong nhân là những sợi nhiễm sắc thể dày, còn rối, và một khối đậm màu nằm sát mép nhân.',
      M1: 'Ở kì giữa I, tế bào to; các cặp nhiễm sắc thể bắt đôi xếp ở giữa tế bào thành hai hàng sát nhau (một dải dày), có một chiếc đứng lẻ lệch về một phía.',
      A1: 'Ở kì sau I, tế bào to; nhiễm sắc thể tách thành hai nhóm đang đi về hai cực.',
      M2: 'Ở kì giữa II, tế bào nhỏ hơn hẳn; các nhiễm sắc thể xếp thành một hàng mảnh ở giữa tế bào.',
      A2: 'Ở kì sau II, tế bào nhỏ; hai nhóm nhiễm sắc thể mảnh đang đi về hai cực.',
      ST: 'Tinh tử là tế bào nhỏ nhất, có một nhân tròn, đặc, đậm màu.'
    },
    // lời nhắc khi xếp một ảnh vào sai vị trí trong dãy thứ tự
    ORDER: {
      P1: 'Kì đầu I mở đầu giảm phân: nhiễm sắc thể mới hiện thành sợi, chưa xếp hàng.',
      M1: 'Kì giữa I đứng ngay sau kì đầu I: các cặp nhiễm sắc thể đã bắt đôi xếp ở giữa tế bào.',
      A1: 'Kì sau I đứng ngay sau kì giữa I: các cặp vừa xếp ở giữa tế bào tách nhau về hai cực.',
      M2: 'Kì giữa II thuộc lần phân bào II: nó xảy ra ở các tế bào nhỏ sinh ra sau lần phân bào I.',
      A2: 'Kì sau II đứng ngay sau kì giữa II.',
      ST: 'Tinh tử là sản phẩm cuối cùng của giảm phân.'
    }
  };
  const gpSign = k => { const t = GP.SIGN[k].replace(/^Ở kì [^,]+, /, '').replace(/^Tinh tử là /, ''); return t.charAt(0).toUpperCase() + t.slice(1); };
  // thẻ dấu hiệu của sáu giai đoạn (chỉ có chữ, không có ảnh mẫu: học sinh tự đối chiếu với tế bào trong khung soi)
  function gpGuide() {
    const ph = innerHeight < 500;
    const rows = GP.K.map(k => `<div style="display:flex;align-items:flex-start;gap:8px;margin:${ph ? 2 : 5}px 0;text-align:left"><span style="flex:none;width:${ph ? 10 : 12}px;height:${ph ? 10 : 12}px;border-radius:3px;background:${GP.C[k]};margin-top:${ph ? 4 : 5}px"></span><div style="font-size:${ph ? 12.5 : 15}px;line-height:1.25;font-weight:700;color:#35506B"><b style="color:${GP.C[k]};font-weight:800">${GP.N[k]}.</b> ${gpSign(k)}</div></div>`).join('');
    NL.learn.card({ kicker: '🔎 Dấu hiệu của sáu giai đoạn', pic: `<div style="width:100%">${rows}</div>`, text: 'Em so tế bào trong khung soi với từng dòng mô tả.', btn: 'Đã hiểu ➜' });
  }
  // sáu ảnh của học sinh (k → url); nếu mở thẳng một phần sau thì web tự chụp sáu tế bào mẫu
  const gpPhotos = env => {
    const spec = gpSpec(env), o = env.store.gpAlbum || {};
    GP.K.forEach(k => { if (!o[k]) { const q = spec.find(k, null, null, null), cl = q && spec.at(q[0], q[1]); o[k] = cl ? npPhoto(spec, cl, 180) : ''; } });
    return (env.store.gpAlbum = o);
  };
  // Dãy ô ảnh. keys: giai đoạn của từng ô (ô có tên) hoặc null (ô chỉ đánh số). o: { R, num: true = ô đánh số 1, 2, …; arrows }
  // Trả về { slots: [{ k, x, y (tâm ảnh), set(url, tên, màu), filled }], h }
  function gpAlbum(api, g, x0, y, w, keys, o) {
    o = o || {}; const n = keys.length, R = o.R || 36, cw = w / n, f1 = Math.min(fs(13.5), (cw - 12) / 6.2), h = 2 * R + 20 + f1;
    const slots = keys.map((k, i) => {
      const s = api.g(g, x0 + i * cw, y), cx = cw / 2, cy = 7 + R, col = o.num ? '#8A97A6' : GP.C[k];
      const box = api.el('rect', { x: 4, y: 0, width: cw - 8, height: h, rx: 12, fill: '#FFFFFF', stroke: col, 'stroke-width': 2.4 }, s);
      const hole = api.el('rect', { x: cx - R, y: cy - R, width: 2 * R, height: 2 * R, rx: 6, fill: '#EEF1F4', stroke: '#B4BFCA', 'stroke-width': 2, 'stroke-dasharray': '5 5' }, s);
      const big = o.num ? api.text(s, cx, cy + fs(26) * 0.36, String(i + 1), fs(26), '#B4BFCA', 800) : null;
      const img = api.el('image', { x: cx - R, y: cy - R, width: 2 * R, height: 2 * R }, s); img.style.display = 'none';
      const tx = api.text(s, cx, cy + R + 6 + f1 * 0.8, o.num ? 'Thứ ' + (i + 1) : GP.N[k], f1, col, 800);
      if (o.arrows && i < n - 1) api.text(g, x0 + (i + 1) * cw, y + cy + fs(17) * 0.36, '➜', fs(17), '#8A97A6', 800);
      const sl = { k, x: x0 + i * cw + cx, y: y + cy, filled: false, set(url, name, c2) { if (url) { img.setAttribute('href', url); img.style.display = ''; hole.style.display = 'none'; if (big) big.style.display = 'none'; } if (name) { tx.textContent = name; tx.setAttribute('fill', c2); box.setAttribute('stroke', c2); } sl.filled = true; } };
      return sl;
    });
    return { slots, h };
  }
  // ---------- hình vẽ của phần lấy ống sinh tinh ----------
  // Phần cuối bụng châu chấu nhìn nghiêng, vẽ to (đầu con vật ở phía trái). sex: 'm' đực (tấm dưới sinh dục cong lên, tròn đầu; có gai đuôi) · 'f' cái (hai đôi van máng đẻ trứng nhọn, ngắn)
  function gpTail(api, parent, x, y, sex) {
    const g = api.g(parent, x, y), e = (t, a) => api.el(t, a, g), k = sex === 'f' ? 1.12 : 1, GR = '#8FBF56', GD = '#4F7F2A', BR = '#8A6A3C';
    const b = api.g(g, 0, 0); b._extra = ` scale(${k})`; api.place(b); const d = (t, a) => api.el(t, a, b);
    // các đốt bụng cuối
    d('path', { d: 'M-78 -24 L8 -17 L8 19 L-78 26 Z', fill: GR, stroke: GD, 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
    d('path', { d: 'M-78 12 L8 8 L8 19 L-78 26 Z', fill: '#C9D98A' });
    d('path', { d: 'M-78 -24 L8 -17', fill: 'none', stroke: BR, 'stroke-width': 4, opacity: .55 });
    [-54, -30, -8].forEach(xx => d('path', { d: `M${xx} ${-22 + (xx + 78) * 0.08} L${xx} ${24 - (xx + 78) * 0.08}`, fill: 'none', stroke: GD, 'stroke-width': 2 }));
    d('path', { d: 'M-78 -24 L8 -17 L8 19 L-78 26', fill: 'none', stroke: GD, 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
    if (sex === 'm') {
      // tấm dưới sinh dục: cong lên như mũi thuyền, tròn đầu; phía trên có gai đuôi ngắn
      d('path', { d: 'M8 19 C34 22 58 8 60 -14 C60 -22 52 -24 46 -18 C38 -10 24 -8 8 -9 Z', fill: GR, stroke: GD, 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
      d('path', { d: 'M8 -17 L30 -15 L8 -9 Z', fill: '#A9CE74', stroke: GD, 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
      d('path', { d: 'M14 -16 L34 -24 L20 -12 Z', fill: BR, stroke: '#5E4422', 'stroke-width': 1.6, 'stroke-linejoin': 'round' });
    } else {
      // hai đôi van máng đẻ trứng: đôi trên cong lên, đôi dưới cong xuống, đầu nhọn và sẫm màu
      d('path', { d: 'M8 -17 L30 -14 L8 12 Z', fill: '#A9CE74', stroke: GD, 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
      [[0, 0, 1], [5, 3, 0.75]].forEach(q => {
        d('path', { d: `M${12 + q[0]} ${-12 + q[1]} C${30 + q[0]} ${-14 + q[1]} ${44 + q[0]} ${-18 + q[1]} ${56 + q[0]} ${-30 + q[1]} C${50 + q[0]} ${-12 + q[1]} ${34 + q[0]} ${-4 + q[1]} ${12 + q[0]} ${-2 + q[1]} Z`, fill: '#B89455', stroke: '#5E4422', 'stroke-width': 2, 'stroke-linejoin': 'round', opacity: q[2] });
        d('path', { d: `M${12 + q[0]} ${4 + q[1]} C${32 + q[0]} ${4 + q[1]} ${46 + q[0]} ${12 + q[1]} ${54 + q[0]} ${28 + q[1]} C${40 + q[0]} ${20 + q[1]} ${28 + q[0]} ${16 + q[1]} ${12 + q[0]} ${14 + q[1]} Z`, fill: '#B89455', stroke: '#5E4422', 'stroke-width': 2, 'stroke-linejoin': 'round', opacity: q[2] });
      });
    }
    return g;
  }
  // Châu chấu đực nhìn từ trên lưng xuống (đầu ở bên trái), đặt trên khay mổ. Trả về { g, cutWings(), cutBack(), take() }
  function gpHopper(api, parent, x, y, sc) {
    const g = api.g(parent, x, y); g._extra = ` scale(${sc})`; api.place(g);
    const e = (t, a, p) => api.el(t, a, p || g), GR = '#8FBF56', GD = '#4F7F2A', BR = '#8A6A3C';
    e('ellipse', { cx: 6, cy: 6, rx: 120, ry: 30, fill: 'rgba(60,50,30,.12)' });
    // chân: đùi sau to, đầu đùi nâu, ống chân xanh lam
    [-1, 1].forEach(s => {
      e('path', { d: `M-88 ${s * 12} L-106 ${s * 34} M-52 ${s * 14} L-60 ${s * 42}`, fill: 'none', stroke: GD, 'stroke-width': 3.4, 'stroke-linecap': 'round' });
      e('path', { d: `M76 ${s * 44} L128 ${s * 52}`, fill: 'none', stroke: '#6E8FB5', 'stroke-width': 3.6, 'stroke-linecap': 'round' });
      e('path', { d: `M-12 ${s * 15} L76 ${s * 44}`, fill: 'none', stroke: GD, 'stroke-width': 12, 'stroke-linecap': 'round' });
      e('path', { d: `M-12 ${s * 15} L76 ${s * 44}`, fill: 'none', stroke: GR, 'stroke-width': 8.5, 'stroke-linecap': 'round' });
      e('circle', { cx: 76, cy: s * 44, r: 5.4, fill: BR });
      e('path', { d: `M-116 ${s * 6} Q-136 ${s * 10} -150 ${s * 24}`, fill: 'none', stroke: GD, 'stroke-width': 2, 'stroke-linecap': 'round' });
    });
    // bụng (nằm dưới cánh): các đốt, hai bên nâu
    const ab = api.g(g, 0, 0);
    e('path', { d: 'M-14 -15 L96 -8 Q112 0 96 8 L-14 15 Z', fill: '#C9D98A', stroke: GD, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, ab);
    e('path', { d: 'M-14 -15 L96 -8 M-14 15 L96 8', fill: 'none', stroke: BR, 'stroke-width': 3.4, opacity: .6 }, ab);
    [2, 18, 34, 50, 66, 82].forEach(xx => e('path', { d: `M${xx} ${-14 + (xx + 14) * 0.06} L${xx} ${14 - (xx + 14) * 0.06}`, fill: 'none', stroke: GD, 'stroke-width': 1.5, opacity: .8 }, ab));
    // đường mổ dọc lưng: mở ra thấy chùm ống sinh tinh trắng đục có mỡ vàng bám quanh
    const op = api.g(g, 0, 0); op.style.display = 'none';
    e('path', { d: 'M0 0 Q40 -15 82 0 Q40 15 0 0 Z', fill: '#6B4A3A', stroke: '#3E2A20', 'stroke-width': 1.6 }, op);
    e('path', { d: 'M0 0 Q40 -15 82 0', fill: 'none', stroke: '#E8F0C8', 'stroke-width': 2.4 }, op); e('path', { d: 'M0 0 Q40 15 82 0', fill: 'none', stroke: '#E8F0C8', 'stroke-width': 2.4 }, op);
    const mass = api.g(op, 34, 0); gpMass(api, mass, 0.5);
    // cánh: dài quá cuối bụng, có dải nâu dọc hai mép
    const wing = api.g(g, 0, 0);
    e('path', { d: 'M-26 -14 L104 -9 Q124 0 104 9 L-26 14 Z', fill: '#9DC466', stroke: GD, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, wing);
    e('path', { d: 'M-26 -12 L104 -8 M-26 12 L104 8', fill: 'none', stroke: BR, 'stroke-width': 3.6, opacity: .75 }, wing);
    e('path', { d: 'M-24 0 L112 0 M-10 -6 L96 -4 M-10 6 L96 4', fill: 'none', stroke: GD, 'stroke-width': 1, opacity: .5 }, wing);
    // ngực trước (tấm lưng hình yên ngựa) và đầu; dải nâu chạy từ sau mắt dọc hai mép tấm lưng
    e('path', { d: 'M-80 -15 Q-50 -20 -22 -17 L-22 17 Q-50 20 -80 15 Z', fill: GR, stroke: GD, 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-80 -13 Q-50 -18 -22 -15 M-80 13 Q-50 18 -22 15', fill: 'none', stroke: BR, 'stroke-width': 3.6, opacity: .8 });
    e('path', { d: 'M-80 0 L-22 0', fill: 'none', stroke: GD, 'stroke-width': 1.2, opacity: .6 });
    e('ellipse', { cx: -98, cy: 0, rx: 21, ry: 16, fill: GR, stroke: GD, 'stroke-width': 2.4 });
    [-1, 1].forEach(s => e('ellipse', { cx: -100, cy: s * 12.5, rx: 7.5, ry: 5, fill: '#8C97A0', stroke: '#5B6670', 'stroke-width': 1.4 }));
    return {
      g,
      cutWings() { wing.style.display = 'none'; },
      cutBack() { op.style.display = ''; },
      take() { mass.style.display = 'none'; }
    };
  }
  // Chùm ống sinh tinh trắng đục; fat: mức mỡ vàng bám quanh (0…1)
  function gpMass(api, d, s, fat) {
    const m = api.g(d, 0, 0); m._extra = ` scale(${s || 1})`; api.place(m); const e = (t, a) => api.el(t, a, m), fg = api.g(m, 0, 0);
    [[-16, -6, 20], [-8, 5, -25], [0, -8, 60], [9, 4, 15], [17, -4, -40], [3, 10, 85], [-12, 9, 50]].forEach(q => {
      e('rect', { x: q[0] - 11, y: q[1] - 3.6, width: 22, height: 7.2, rx: 3.6, fill: '#FBFAF2', stroke: '#B0AA90', 'stroke-width': 1.3, transform: `rotate(${q[2]} ${q[0]} ${q[1]})` });
    });
    const blobs = [[-20, 8, 7], [14, -12, 6.5], [22, 8, 6], [-4, -14, 5.5]].map(q => api.el('circle', { cx: q[0], cy: q[1], r: q[2], fill: '#F2C744', stroke: '#B98A12', 'stroke-width': 1.2 }, fg));
    if (fat === 0) blobs.forEach(b => { b.style.display = 'none'; });
    return { clean() { blobs.forEach(b => { b.style.display = 'none'; }); } };
  }
  // Đĩa Petri nhìn chếch, có dung dịch (vẽ vào một nhóm). Trả về { g: nhóm để đặt vật vào trong đĩa }
  function gpPetri(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('ellipse', { cx: 2, cy: 17, rx: 66, ry: 9, fill: 'rgba(60,50,30,.13)' });
    e('path', { d: 'M-62 -4 L-59 9 Q0 27 59 9 L62 -4 Q0 14 -62 -4 Z', fill: 'rgba(226,242,252,.85)', stroke: '#7FA6C4', 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
    e('ellipse', { cx: 0, cy: -4, rx: 62, ry: 15, fill: 'rgba(226,242,252,.55)', stroke: '#7FA6C4', 'stroke-width': 2.6 });
    e('ellipse', { cx: 0, cy: -1.5, rx: 54, ry: 11.5, fill: 'rgba(150,205,240,.5)' });
    const inner = api.g(d, 0, -2);
    e('path', { d: 'M-50 -9 Q0 -20 50 -9', fill: 'none', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 1.6 });
    return { g: inner };
  }
  // Lọ thuỷ tinh nhỏ, miệng rộng, đựng dung dịch Carnoy. Trả về { g: nhóm để đặt vật vào trong lọ }
  function gpVial(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('ellipse', { cx: 2, cy: 30, rx: 30, ry: 6, fill: 'rgba(60,50,30,.13)' });
    e('path', { d: 'M-24 -40 L-24 22 Q-24 30 -16 30 L16 30 Q24 30 24 22 L24 -40', fill: 'rgba(226,242,252,.5)', stroke: '#7FA6C4', 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-22.6 -14 L-22.6 22 Q-22.6 28.6 -16 28.6 L16 28.6 Q22.6 28.6 22.6 22 L22.6 -14 Z', fill: 'rgba(238,232,170,.55)' });
    e('line', { x1: -22.6, y1: -14, x2: 22.6, y2: -14, stroke: 'rgba(190,180,110,.9)', 'stroke-width': 1.6 });
    e('ellipse', { cx: 0, cy: -40, rx: 24, ry: 5, fill: 'rgba(226,242,252,.6)', stroke: '#7FA6C4', 'stroke-width': 2.4 });
    const inner = api.g(d, 0, 12);
    return { g: inner };
  }
  // một đoạn ống sinh tinh (vẽ vào nhóm d): màu trắng đục, hoặc màu đỏ sau khi nhuộm
  const gpPiece = (api, d, c) => api.el('rect', { x: -9, y: -3.2, width: 18, height: 6.4, rx: 3.2, fill: c || '#FBFAF2', stroke: 'rgba(90,80,60,.7)', 'stroke-width': 1 }, d);

  D({
    id: 'TB32', code: 'TB 3.2', name: 'Quan sát tiêu bản giảm phân', icon: '🦗', grade: 'Sinh học 10 · Giảm phân',
    hook: 'Tinh trùng chỉ mang một nửa số nhiễm sắc thể của tế bào sinh ra nó. Số nhiễm sắc thể giảm đi một nửa ở giai đoạn nào?',
    goal: 'Em lấy ống sinh tinh của châu chấu đực, làm tiêu bản ép, tìm sáu giai đoạn của giảm phân dưới kính, xếp chúng theo thứ tự rồi đếm nhiễm sắc thể để biết số nhiễm sắc thể giảm đi một nửa lúc nào.',
    predict: { q: 'Em dự đoán: trong giảm phân, số nhiễm sắc thể của tế bào giảm đi một nửa sau lần phân bào nào?', o: ['Sau lần phân bào I', 'Sau lần phân bào II', 'Sau mỗi lần phân bào lại giảm một nửa', 'Không lần nào: số nhiễm sắc thể giữ nguyên'], a: 0 },
    truth: 'tế bào ở kì giữa I có 23 nhiễm sắc thể (11 cặp bắt đôi và một chiếc X đứng lẻ); hai tế bào sinh ra sau lần phân bào I chỉ còn 12 và 11 nhiễm sắc thể.',
    param: 'Châu chấu đực Oxya chinensis (2n = 23) · KCl nhược trương · dung dịch Carnoy · acetocarmine 2% · acid acetic đặc · kính hiển vi, vật kính 40× và 100×',
    conclusion: 'Trong giảm phân, các cặp nhiễm sắc thể tương đồng bắt đôi rồi tách nhau ở lần phân bào I, nên số nhiễm sắc thể giảm đi một nửa ngay sau lần phân bào I. Lần phân bào II chỉ tách hai bản của mỗi nhiễm sắc thể kép. Ở châu chấu đực Oxya chinensis (2n = 23), tinh tử mang 12 hoặc 11 nhiễm sắc thể.',
    note: 'Tiêu bản dưới kính là hình vẽ. Cách làm theo SGK Sinh học 10 Kết nối tri thức, bài 18; sách không ghi nồng độ KCl (một nghiên cứu nhiễm sắc thể châu chấu dùng KCl 0,075 M trong 30 phút: Phimphan và cs., 2018, KKU Science Journal 46: 469–477). Số theo nguồn: con đực Oxya chinensis có 2n = 23, gồm 4 cặp dài, 4 cặp vừa, 3 cặp ngắn và một nhiễm sắc thể X (Phimphan và cs., 2017, Nucleus 60: 9–15); ở châu chấu đực, X không có chiếc bắt cặp trong suốt giảm phân (Valdeolmillos và cs., 2007, PLoS Genetics 3: e28). Số suy ra từ cơ chế đó, chưa đọc được ở một bài về châu chấu: tế bào sinh ra sau lần phân bào I và tinh tử mang 12 hoặc 11 nhiễm sắc thể. Số minh hoạ: cỡ tế bào, hình và cỡ từng nhiễm sắc thể, cách các đám tế bào xếp dọc ống. Thời gian cố định 24 giờ được tua nhanh.',
    tests: [
      {
        n: 'Lấy ống sinh tinh', short: 'Ống sinh tinh', label: 'Phần 1/5 · Ống sinh tinh', say: 'Em nhìn phần cuối bụng của hai con châu chấu rồi chọn con đực', hint: 'So hai hình vẽ to rồi chọn ở bảng bên phải',
        custom(api, g, env) {
          gpSpec(env);
          const ttl = env.title(290, 40);
          // chặng đầu: hai hình vẽ to phần cuối bụng của hai con châu chấu (con A là con cái, con B là con đực)
          const pick = api.g(g, 0, 0);
          [['Con A', 166, 'f'], ['Con B', 414, 'm']].forEach(q => {
            api.el('rect', { x: q[1] - 118, y: 70, width: 236, height: 250, rx: 14, fill: '#FFFFFF', stroke: '#C3CCD6', 'stroke-width': 2 }, pick);
            api.text(pick, q[1], 102, q[0], fs(19), INK, 800);
            const tg = api.g(pick, q[1] + 16, 196); tg._extra = ' scale(1.4)'; api.place(tg); gpTail(api, tg, 0, 0, q[2]);
            api.text(pick, q[1], 300, 'Phần cuối bụng, vẽ to', fs(12.5), '#4A6A8A', 800);
          });
          env.fit([40, 18, 500, 320], 'panel');
          // chặng sau: khay mổ có châu chấu đực, đĩa Petri đựng KCl nhược trương, lọ dung dịch Carnoy, kệ dụng cụ
          const HX = 340, HY = 219, HS = 1.9, bench = api.g(g, 0, 0);
          api.el('rect', { x: 30, y: 64, width: 600, height: 310, rx: 20, fill: '#C9D5DE', stroke: '#8496A6', 'stroke-width': 3 }, bench);
          api.el('rect', { x: 44, y: 78, width: 572, height: 282, rx: 13, fill: '#EEF3F6', stroke: '#A9B8C5', 'stroke-width': 1.6 }, bench);
          api.text(bench, 330, 398, 'Khay mổ · châu chấu đực', fs(15), '#4A6A8A', 800);
          const hop = gpHopper(api, bench, HX, HY, HS);
          const DX = 730, DY = 276, DS = 1.4, VX = 896, VY = 264, VS = 1.4;
          const dg = api.g(bench, DX, DY); dg._extra = ` scale(${DS})`; api.place(dg); const PD = gpPetri(api, dg);
          ['Đĩa Petri', 'KCl nhược trương'].forEach((t, i) => api.text(bench, DX, DY + 46 + i * (fs(13.5) + 3), t, fs(13.5), '#4A6A8A', 800));
          const vg = api.g(bench, VX, VY); vg._extra = ` scale(${VS})`; api.place(vg); const VA = gpVial(api, vg);
          ['Lọ dung dịch', 'Carnoy'].forEach((t, i) => api.text(bench, VX, DY + 46 + i * (fs(13.5) + 3), t, fs(13.5), '#4A6A8A', 800));
          const sh1 = api.el('rect', { x: 650, y: 130, width: 300, height: 9, rx: 4, fill: '#C99A6B' }, bench);
          const it = {
            keo: env.item(690, 90, d => { K.art.scissors(api, d); K.art.cap(api, d, 'Kéo', 66 / 1.22); }, 1.22),
            kep: env.item(800, 90, d => { K.art.forceps(api, d); K.art.cap(api, d, 'Kẹp', 66 / 1.22); }, 1.22),
            kim: env.item(910, 90, d => { K.art.needle(api, d); K.art.cap(api, d, 'Kim|mũi mác', 66 / 1.22); }, 1.22)
          };
          Object.keys(it).forEach(k => { it[k]._rest = [it[k]._hx, it[k]._hy]; });
          const tools = [sh1, it.keo, it.kep, it.kim], later = [bench, it.keo, it.kep, it.kim];
          later.forEach(n => { n.style.display = 'none'; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next);
          const FULL = [20, 14, 940, 396], setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, q[i]));
          const open = { run(next) { pick.style.display = 'none'; later.forEach(n => { n.style.display = ''; }); setBox(FULL); ttl.setAttribute('x', 330); env.refit('full', true); api.wait(0.45, next); } };
          const TX = HX + 34 * HS, TY = HY;   // chỗ chùm ống sinh tinh trong bụng
          let mass = null, MA = null, inDish = null, DM = null, tub = null;
          K.steps(api, env, [
            {
              ask: {
                n: 'Chọn châu chấu đực', label: 'Con nào là con đực?', q: 'Chỉ con đực mới có ống sinh tinh. Nhìn phần cuối bụng: con nào là châu chấu đực?', o: [
                  { t: 'Con B: cuối bụng là một tấm cong lên, tròn đầu', ok: true, good: 'Cuối bụng châu chấu đực là một tấm cong lên như cái gàu, che cơ quan sinh dục từ phía dưới; nó không có mấu nhọn. Ở loài này, con đực cũng nhỏ hơn con cái.' },
                  { t: 'Con A: cuối bụng có hai đôi mấu nhọn, ngắn', bad: 'Hai đôi mấu nhọn ngắn ở cuối bụng là máng đẻ trứng: châu chấu cái dùng chúng để đào đất và đẻ trứng. Con A là con cái, không có ống sinh tinh.', sub: 'Chọn con có cuối bụng tròn, cong lên.' },
                  { t: 'Con nào cũng được: hai con giống hệt nhau', bad: 'Em nhìn kĩ phần cuối bụng ở hai hình vẽ to: một con có hai đôi mấu nhọn, con kia chỉ có một tấm cong lên, tròn đầu.', sub: 'So phần cuối bụng của hai con.' }]
              }
            },
            {
              run(next) {
                env.say('Em trả lời câu hỏi trước khi mổ'); env.hint('Trả lời câu hỏi ở khung bên phải');
                env.ask({
                  q: 'Vì sao chọn ống sinh tinh của châu chấu đực để quan sát giảm phân?', a: 0,
                  o: ['Vì ở đó có nhiều tế bào đang giảm phân để tạo tinh trùng', 'Vì tế bào ở đó không có nhân nên dễ nhuộm', 'Vì chỉ con đực mới có nhiễm sắc thể', 'Vì ở đó tế bào chỉ nguyên phân, không giảm phân'],
                  whys: ['', 'Tế bào trong ống sinh tinh đều có nhân. Chính nhân và nhiễm sắc thể là thứ em cần nhuộm để quan sát.', 'Con cái cũng có nhiễm sắc thể. Ở loài châu chấu này, con cái có 24 chiếc, con đực có 23 chiếc.', 'Ống sinh tinh là nơi tạo tinh trùng, mà tinh trùng được tạo ra nhờ giảm phân.'],
                  e: 'Ống sinh tinh là nơi tạo tinh trùng, nên trong ống có nhiều tế bào đang giảm phân ở các giai đoạn khác nhau. Chỉ một tiêu bản đã thấy được nhiều kì.'
                }, '🧪 Vì sao làm vậy?', () => { env.obs('Mẫu vật', 'Ống sinh tinh của châu chấu đực Oxya chinensis: nơi có nhiều tế bào đang giảm phân'); next(); });
              }
            },
            open,
            {
              drag: it.keo, to: [HX + 30 * HS, HY], r: 100, snap: [HX + 46 * HS, HY - 36], say: 'Kéo chiếc kéo tới lưng châu chấu: cắt bỏ hai đôi cánh', hint: 'Kéo chiếc kéo đang sáng thả vào phần cánh phủ trên lưng châu chấu', run(next, d) {
                NL.audio.play('click'); api.wait(0.3, () => { hop.cutWings(); NL.audio.play('pop'); back(d, next); });
              }
            },
            {
              drag: it.keo, to: [HX + 40 * HS, HY], r: 100, snap: [HX + 58 * HS, HY - 36], say: 'Kéo chiếc kéo tới bụng châu chấu: mổ bụng theo đường dọc giữa lưng', hint: 'Kéo chiếc kéo đang sáng thả vào phần bụng (đã lộ ra sau khi cắt cánh)', run(next, d) {
                NL.audio.play('click'); api.wait(0.3, () => { hop.cutBack(); NL.audio.play('pop'); back(d, next); });
              }
            },
            {
              drag: it.kep, to: [TX, TY], r: 96, snap: [TX + 30, TY - 36], say: 'Kéo kẹp tới chỗ vừa mổ: gắp chùm ống sinh tinh màu trắng đục', hint: 'Kéo chiếc kẹp đang sáng thả vào chùm ống màu trắng đục trong bụng', run(next, d) {
                NL.audio.play('click'); hop.take();
                mass = env.item(TX, TY, q => { MA = gpMass(api, q, 1); K.art.cap(api, q, 'Chùm ống sinh tinh', -24); }, 1.3);
                env.move(mass, TX + 44, TY - 94, 420, () => back(d, next));
              }
            },
            {
              drag: () => mass, to: [DX, DY - 8], r: 104, say: 'Kéo chùm ống sinh tinh thả vào đĩa Petri đựng dung dịch KCl nhược trương', hint: 'Kéo chùm ống sinh tinh đang sáng thả vào đĩa Petri', run(next, d) {
                d.style.display = 'none'; inDish = api.g(PD.g, 0, 0); DM = gpMass(api, inDish, 0.72); NL.audio.play('pop'); api.wait(0.4, next);
              }
            },
            {
              run(next) {
                env.refit('panel', true);
                env.say('Em trả lời câu hỏi về bước vừa làm'); env.hint('Trả lời câu hỏi ở khung bên phải');
                env.ask({
                  q: 'Ống sinh tinh được thả vào dung dịch KCl nhược trương để làm gì?', a: 0,
                  o: ['Tế bào trương lên, nhiễm sắc thể tản ra, ít chồng lên nhau', 'Nhuộm nhiễm sắc thể thành màu đỏ', 'Làm tế bào co lại cho dễ ép', 'Làm tế bào phân chia nhanh hơn trước khi soi'],
                  whys: ['', 'Dung dịch KCl không có màu. Thuốc nhuộm là acetocarmine, em sẽ nhỏ lên lam ở phần sau.', 'Ngược lại: trong dung dịch nhược trương, nước đi vào tế bào làm tế bào trương lên, không co lại.', 'KCl nhược trương không làm tế bào chia nhanh hơn. Nó làm nước đi vào tế bào.'],
                  e: 'Dung dịch nhược trương có nồng độ chất tan thấp hơn trong tế bào, nên nước đi vào làm tế bào trương lên. Nhờ vậy các nhiễm sắc thể tản ra, ít chồng lên nhau, dễ quan sát và dễ đếm.'
                }, '🧪 Vì sao làm vậy?', () => { env.obs('Ngâm KCl nhược trương', 'Tế bào trương lên, nhiễm sắc thể tản ra, ít chồng lên nhau'); env.refit('full', true); api.wait(0.4, next); });
              }
            },
            {
              drag: it.kim, to: [DX, DY - 12], r: 96, snap: [DX + 30, DY - 44], say: 'Kéo kim mũi mác tới đĩa Petri: gỡ sạch mỡ vàng để mỡ không che tế bào khi soi', hint: 'Kéo kim mũi mác đang sáng thả vào đĩa Petri. Mỡ vàng bám quanh ống sinh tinh sẽ che mất tế bào nếu không gỡ sạch', run(next, d) {
                NL.audio.play('click'); api.wait(0.5, () => { if (DM) DM.clean(); NL.audio.play('pop'); back(d, next); });
              }
            },
            {
              drag: it.kep, to: [DX, DY - 12], r: 96, snap: [DX + 28, DY - 46], say: 'Kéo kẹp tới đĩa Petri: gắp các ống sinh tinh đã sạch mỡ', hint: 'Kéo chiếc kẹp đang sáng thả vào đĩa Petri', run(next, d) {
                NL.audio.play('click'); if (inDish) inDish.style.display = 'none';
                tub = env.item(DX, DY - 10, q => { gpMass(api, q, 0.9, 0); K.art.cap(api, q, 'Ống sinh tinh', -22); }, 1.25);
                env.move(tub, DX + 50, DY - 92, 420, () => back(d, next));
              }
            },
            {
              drag: () => tub, to: [VX, VY - 24], r: 84, say: 'Kéo các ống sinh tinh thả vào lọ dung dịch Carnoy để cố định', hint: 'Kéo các ống sinh tinh đang sáng thả vào lọ dung dịch Carnoy', run(next, d) {
                d.style.display = 'none'; gpMass(api, VA.g, 0.52, 0); NL.audio.play('pop'); api.wait(0.4, next);
              }
            },
            { wait: { label: 'Cố định', total: 86400, unit: 'giờ', ms: 4600, at: [800, 380], say: 'Chờ 24 giờ cho dung dịch Carnoy cố định tế bào (đồng hồ đang tua nhanh)' } }
          ], () => { env.obs('Lấy ống sinh tinh', 'Cắt cánh, mổ bụng từ phía lưng, gắp chùm ống sinh tinh trắng đục vào KCl nhược trương, gỡ sạch mỡ vàng'); env.obs('Cố định', 'Dung dịch Carnoy, 24 giờ'); env.finish('Ống sinh tinh đã được cố định trong dung dịch Carnoy'); });
        }
      },
      {
        n: 'Làm tiêu bản ép', short: 'Ép tiêu bản', label: 'Phần 2/5 · Tiêu bản ép', say: 'Kéo kẹp tới lọ Carnoy: gắp một đoạn ống sinh tinh đã cố định', hint: 'Kéo chiếc kẹp đang sáng thả vào lọ Carnoy',
        custom(api, g, env) {
          gpSpec(env);
          // lọ Carnoy có ống sinh tinh đã cố định (mẫu lấy từ phần 1)
          const src = api.g(g, 196, 206); src._extra = ' scale(1.6)'; api.place(src);
          const VA = gpVial(api, src); gpMass(api, VA.g, 0.52, 0);
          api.text(g, 196, 286, 'Ống sinh tinh đã cố định', fs(16), '#4A6A8A', 800);
          const P = prepScene(api, g, env, { shelf: [{ id: 'kep', kind: 'forceps', n: 'Kẹp' }, { id: 'carm', kind: 'bottle', n: 'Acetocarmine|2%', c: 'rgba(170,30,70,.9)' }, { id: 'acid', kind: 'bottle', n: 'Acid acetic|đặc', c: 'rgba(215,232,245,.8)' }, { id: 'lamen', kind: 'cover', n: 'Lamen' }, { id: 'giay', kind: 'blot', n: 'Giấy thấm' }, { id: 'but', kind: 'pencil', n: 'Bút chì' }] });
          const S = P.S, c = P.c; let piece = null, bit = null, paper = null, film = null;
          const at = (u, v) => S.P(S.cu + u, v);
          K.steps(api, env, [
            P.tool('kep', [196, 214], 'Kéo kẹp tới lọ Carnoy: gắp một đoạn ống sinh tinh đã cố định', done => {
              NL.audio.play('click');
              piece = env.item(196, 196, q => { gpPiece(api, q); K.art.cap(api, q, 'Đoạn ống sinh tinh', 30); }, 1.5);
              env.move(piece, 276, 306, 420, done);
            }, { snap: [216, 178], hint: 'Kéo chiếc kẹp đang sáng thả vào lọ Carnoy' }),
            {
              drag: () => piece, to: c, r: 84, say: 'Kéo đoạn ống sinh tinh thả lên giữa lam kính', hint: 'Kéo đoạn ống sinh tinh đang sáng thả lên giữa lam kính', run(next, d) {
                d.style.display = 'none'; const p = at(0, 0); bit = api.g(S.lay, p[0], p[1]); gpPiece(api, bit); NL.audio.play('pop'); api.wait(0.4, next);
              }
            },
            P.drop('carm', 'rgba(170,30,70,.6)', 'Kéo lọ acetocarmine 2% tới lam kính: nhỏ một giọt lên đoạn ống sinh tinh', { dropColor: 'rgba(170,30,70,.95)', effect() { S.drop('rgba(170,30,70,.6)', 32); const r = bit && bit.querySelector('rect'); if (r) r.setAttribute('fill', 'rgb(150,50,95)'); if (bit) S.lay.appendChild(bit); } }),
            P.drop('acid', 'rgba(190,60,100,.5)', 'Kéo lọ acid acetic đặc tới lam kính: nhỏ thêm một giọt', { dropColor: 'rgba(205,225,240,.95)', effect() { S.drop('rgba(185,70,110,.42)', 37); if (bit) S.lay.appendChild(bit); } }),
            {
              run(next) {
                env.say('Em trả lời câu hỏi về bước vừa làm'); env.hint('Trả lời câu hỏi ở khung bên phải');
                env.ask({
                  q: 'Nhỏ thêm một giọt acid acetic đặc lên mẫu để làm gì?', a: 0,
                  o: ['Làm mềm mô để khi ép, các tế bào tách rời và dàn mỏng', 'Nhuộm nhiễm sắc thể thành màu đỏ', 'Làm tế bào trương lên như trong dung dịch KCl', 'Làm lamen dính chặt vào lam kính'],
                  whys: ['', 'Thuốc nhuộm là acetocarmine, giọt màu đỏ em vừa nhỏ trước đó. Acid acetic không có màu.', 'Việc làm tế bào trương lên đã xong ở bước ngâm KCl nhược trương. Giọt acid acetic đặc có việc khác.', 'Acid acetic không phải là keo dán. Giọt acid này tác động lên mô của đoạn ống sinh tinh.'],
                  e: 'Acid acetic đặc làm mềm mô. Nhờ vậy khi gõ nhẹ lên lamen, các tế bào tách rời nhau và dàn thành một lớp mỏng.'
                }, '🧪 Vì sao làm vậy?', () => { env.obs('Giọt acid acetic đặc', 'Làm mềm mô để các tế bào tách rời, dàn mỏng khi ép'); next(); });
              }
            },
            P.cover('lamen', 'Kéo lamen tới đậy lên mẫu'),
            P.tool('giay', [c[0], c[1] - 4], 'Kéo giấy thấm phủ lên lamen', done => {
              const q = [at(-62, -42), at(62, -42), at(62, 42), at(-62, 42)].map(p => p.join(',')).join(' ');
              paper = api.g(S.top, 0, 0); api.el('polygon', { points: q, fill: 'rgba(251,251,246,.93)', stroke: '#C9C6B6', 'stroke-width': 2, 'stroke-linejoin': 'round' }, paper);
              [-24, 0, 24].forEach(v => { const a = at(-52, v), b = at(52, v); api.el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#E4E1D2', 'stroke-width': 1.5 }, paper); });
              NL.audio.play('drop'); api.wait(0.35, done);
            }, { snap: [c[0] - 6, c[1] - 30], hint: 'Kéo giấy thấm đang sáng thả lên lamen' }),
            {
              drag: P.it.but, to: [c[0], c[1] - 10], r: 86, snap: [c[0] + 34, c[1] - 36], say: 'Kéo bút chì tới lamen: gõ nhẹ đầu bút lên giấy thấm để các tế bào dàn mỏng', hint: 'Kéo chiếc bút chì đang sáng thả lên tờ giấy thấm phủ trên lamen', run(next, d) {
                // đầu bút gõ nhẹ sáu lần lên lamen; đoạn ống bên dưới dàn mỏng dần thành một lớp
                const t0 = performance.now(), ms = 2400, cx0 = c[0] + 34, cy0 = c[1] - 36; NL.audio.play('click');
                const p = at(0, 0); film = api.el('ellipse', { cx: p[0], cy: p[1], rx: 9, ry: 3.4, fill: 'rgba(196,90,128,.5)', stroke: 'rgba(150,60,100,.5)', 'stroke-width': 1 }, S.lay);
                let beat = -1;
                api.loop((dt, now) => {
                  const k = Math.min(1, (now - t0) / ms), a = k * Math.PI * 12, b = Math.floor(k * 6);
                  if (b !== beat && b < 6) { beat = b; NL.audio.play('click'); }
                  d._hx = cx0 + (k - 0.5) * 16; d._hy = cy0 - Math.abs(Math.sin(a / 2)) * 11; api.place(d, env.F.X(d._hx), env.F.Y(d._hy));
                  film.setAttribute('rx', 9 + 20 * k); film.setAttribute('ry', 3.4 + 6.4 * k); film.setAttribute('fill', `rgba(206,110,146,${(0.5 - 0.18 * k).toFixed(2)})`);
                  if (bit) bit.setAttribute('opacity', (1 - k).toFixed(2));
                  if (k >= 1) { if (bit) bit.remove(); NL.audio.play('pop'); P.back(d, next); return false; }
                });
              }
            },
            { run(next) { env.say('Nhấc giấy thấm ra: tiêu bản ép đã xong'); api.wait(0.5, () => { if (paper) paper.remove(); NL.audio.play('ting'); api.wait(0.7, next); }); } }
          ], () => { env.obs('Tiêu bản ép ống sinh tinh', 'Một đoạn ống trên lam, 1 giọt acetocarmine 2% và 1 giọt acid acetic đặc, đậy lamen, phủ giấy thấm rồi gõ nhẹ'); env.finish('Tiêu bản ép đã xong: các tế bào đã dàn thành một lớp mỏng'); });
        }
      },
      {
        n: 'Nhận biết sáu giai đoạn', short: 'Sáu giai đoạn', label: 'Phần 3/5 · Sáu giai đoạn', say: 'Kéo trong khung phóng to để đẩy lam. Chạm một tế bào để chụp ảnh nó', hint: 'Khung bên phải vẽ to vùng trong ô nét đứt. Kéo trong khung để xem chỗ khác; chạm vào một tế bào để chụp',
        custom(api, g, env) {
          const spec = gpSpec(env), st = spec.st; st.field = null; st.tag = new Map();
          const ph = env.PH() > 1, Y1 = ph ? 46 : 50, ZH = ph ? 226 : 258, RR = ph ? 88 : 104, bx = 2 * RR + (ph ? 20 : 24), bw = 690 - bx, DIV = 56, co = spec.core, s0 = spec.cystOf('P1', 2);   // khung rộng 56 vạch × 2 µm = 112 µm
          const V = SC.view(api, g, { cx: RR + 8, cy: Y1 + RR, R: RR, spec, obj: 40, x: s0[0], y: s0[1], on: true });
          V.S.af = true; V.S.lampK = 1.22; V.S.lock.pan = true; V.S.hideMarks = true;
          const frame = api.el('rect', { x: bx, y: Y1, width: bw, height: ZH, rx: 10, fill: '#07090B' }, g);
          const t1 = api.text(g, bx + 4, Y1 - 10, 'Vùng trong ô nét đứt, phóng to · kéo để đẩy lam', fs(15), INK, 800); t1.setAttribute('text-anchor', 'start');
          if (!ph) api.text(g, RR + 8, Y1 + 2 * RR + 26, 'Thị trường · vật kính 40×', fs(14), INK, 800);
          // sáu ô có tên, xếp theo thứ tự ngẫu nhiên (thứ tự đúng em sẽ tự xếp ở phần sau)
          const ORD = shuffle(GP.K.slice()), sy = Y1 + ZH + 10, alb = gpAlbum(api, g, 6, sy, 688, ORD, { R: ph ? 28 : 36 }), slots = alb.slots, yB = sy + alb.h + 4;
          env.formFit = 'form'; env.fit([0, 18, 700, yB], 'form');
          const B = SC.band(api, V, frame, { from: 50 - DIV / 2, to: 50 + DIV / 2 });
          const um = DIV * V.gratUm(); V.S.zbox = { w: um, h: um * ZH / bw }; V.redraw();
          NL._zoom = { V, B, spec, slotAt: i => { const m = api.svg.getScreenCTM(), F2 = env.F; return [m.e + m.a * F2.X(slots[i].x), m.f + m.d * F2.Y(slots[i].y)]; }, slotOf: k => ORD.indexOf(k) };
          V.onChange(() => { const S2 = V.S, x = Math.max(co.x0, Math.min(co.x1, S2.x)), y = Math.max(co.y0, Math.min(co.y1, S2.y)); if (x !== S2.x || y !== S2.y) V.set({ x, y }); });
          // cột bên phải: khay «Ảnh vừa chụp» và nút mở thẻ dấu hiệu. Vẽ ngoài nhóm cảnh để không làm lệch phép căn.
          const F = env.F, Rf = env.region('form'), Ra = env.region('full'), cL = (Rf.xR - F.tx) / F.k + 14, cR = (Ra.xR - F.tx) / F.k - 6, cx = (cL + cR) / 2;
          const PR = ph ? 44 : 52, ty = Y1 + 34 + PR; let cnt, tip1, tip2;
          const tray = env.item(0, 0, d => {
            api.text(d, cx, Y1 + 12, 'Ảnh vừa chụp', fs(15), INK, 800);
            api.el('rect', { x: cx - PR - 6, y: ty - PR - 6, width: 2 * PR + 12, height: 2 * PR + 12, rx: 10, fill: '#FFFFFF', stroke: '#B4BFCA', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, d);
            tip1 = api.text(d, cx, ty - 2, 'Chưa có ảnh', fs(12.5), '#8A97A6', 800);
            cnt = api.text(d, cx, ty + PR + 30, 'Đã xếp 0/6 ảnh', fs(14), '#2E7D4F', 800);
            tip2 = api.text(d, cx, ty + PR + 30 + fs(14) + 6, '', fs(11.5), '#4A6A8A', 800);
            // nút mở thẻ dấu hiệu của sáu giai đoạn
            const bw2 = Math.min(cR - cL, 170), by = ty + PR + 30 + fs(14) + 6 + fs(11.5) + 14, gb = api.g(d, cx, by);
            api.el('rect', { x: -bw2 / 2, y: 0, width: bw2, height: fs(14) + 18, rx: (fs(14) + 18) / 2, fill: '#FFFFFF', stroke: '#4AA3E0', 'stroke-width': 2.4 }, gb);
            api.text(gb, 0, 9 + fs(14) * 0.82, '🔎 Dấu hiệu', fs(14), '#1E6FB0', 800);
            gb.style.cursor = 'pointer'; gb.setAttribute('class', 'gp-guide');
            gb.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); NL.audio.play('click'); gpGuide(); });
          });
          let imgEl = null;
          const photo = env.item(cx, ty, d => { imgEl = api.el('image', { x: -PR, y: -PR, width: 2 * PR, height: 2 * PR }, d); api.el('rect', { x: -PR, y: -PR, width: 2 * PR, height: 2 * PR, rx: 4, fill: 'none', stroke: '#E8A300', 'stroke-width': 3 }, d); });
          photo.style.display = 'none';
          const got = {}; let pending = null, n = 0;
          const missing = () => GP.K.filter(k => !got[k]);
          const idle = first => {
            pending = null; V.ringAt(null); photo.style.display = 'none'; api.setOn(photo, false); tip1.style.display = '';
            cnt.textContent = `Đã xếp ${n}/6 ảnh`; tip2.textContent = n ? 'Còn thiếu: ' + missing().map(k => GP.N[k].replace('Kì ', '')).join(', ') : '';
            if (!first) env.say(`Đã xếp ${n}/6 ảnh. Tìm và chụp tiếp một tế bào ở giai đoạn còn thiếu`);
            env.hint('Các tế bào nằm thành từng đám; mỗi đám một giai đoạn. Kéo trong khung phóng to để tìm đám khác, chạm vào tế bào em muốn chụp. Bấm «🔎 Dấu hiệu» để đọc mô tả từng giai đoạn');
            env.auto(() => { const k = missing()[0], q = spec.find(k, V, null, co); if (!q) return false; V.set({ x: q[0], y: q[1] }); shoot({ x: q[0], y: q[1] }); return 'tap'; });
          };
          const finishAll = () => {
            B.tapHandler = V.tapHandler = null; env.auto(null); B.lock = true; tray.style.display = 'none';
            env.store.gpAlbum = {}; GP.K.forEach(k => { env.store.gpAlbum[k] = got[k].url; });
            env.obs('Sáu ảnh đã chụp và nhận biết', 'Kì đầu I · kì giữa I · kì sau I · kì giữa II · kì sau II · tinh tử (mỗi giai đoạn một tế bào)');
            env.refit('panel', true); env.say('Em trả lời câu hỏi về kì giữa I'); env.hint('Nhìn lại ảnh kì giữa I em vừa xếp rồi trả lời câu hỏi ở khung bên phải');
            env.ask({
              q: 'Dấu hiệu nào phân biệt kì giữa I với kì giữa của nguyên phân?', a: 0,
              o: ['Các cặp bắt đôi xếp ở giữa tế bào, thành hai hàng', 'Từng chiếc đứng riêng, xếp một hàng ở giữa tế bào', 'Hai nhóm nhiễm sắc thể nằm ở hai cực của tế bào', 'Những sợi nhiễm sắc thể rối còn nằm trong nhân'],
              whys: ['', 'Một hàng, mỗi chiếc đứng riêng là kì giữa của nguyên phân (và của lần phân bào II). Ở kì giữa I, nhiễm sắc thể đứng theo từng cặp bắt đôi.', 'Hai nhóm ở hai cực là dấu hiệu của kì sau, không phải kì giữa.', 'Sợi rối nằm trong nhân là dấu hiệu của kì đầu, khi nhiễm sắc thể chưa xếp hàng.'],
              e: 'Ở kì giữa I, hai chiếc của mỗi cặp tương đồng bắt đôi với nhau rồi cả cặp xếp ở giữa tế bào, nên thấy hai hàng sát nhau. Ở kì giữa của nguyên phân, mỗi nhiễm sắc thể đứng riêng và tất cả xếp thành một hàng.'
            }, '🔎 So sánh', () => { env.obs('Kì giữa I khác kì giữa của nguyên phân', 'Nhiễm sắc thể xếp theo từng cặp bắt đôi (hai hàng), không phải một hàng'); env.finish('Em đã chụp và nhận biết đủ sáu giai đoạn'); });
          };
          const shoot = pt => {
            const cl = spec.at(pt.x, pt.y);
            if (!cl) { env.toast('Chỗ em vừa chạm không có tế bào. Em chạm vào giữa một tế bào nhé.'); return; }
            if (cl.sg === 'SZ') { env.toast('Đây là một bó tinh trùng đang hoàn thiện, không phải tế bào đang phân bào. Em chọn tế bào khác.'); return; }
            pending = { cl, url: npPhoto(spec, cl, 180) };
            V.ringAt(cl.cx, cl.cy, cl.r * 1.3, '#FFD54A');
            imgEl.setAttribute('href', pending.url); tip1.style.display = 'none'; NL.audio.play('click');
            photo._hx = cx; photo._hy = ty; api.place(photo, env.F.X(cx), env.F.Y(ty));
            env.say('Kéo ảnh vừa chụp thả vào ô của giai đoạn mà em cho là đúng'); env.hint('Kéo ảnh ở khung «Ảnh vừa chụp» thả vào một trong sáu ô bên dưới. Muốn chụp tế bào khác thì chạm vào tế bào đó');
            env.auto(null);
            const want = ORD.indexOf(cl.sg);
            npDragToSlots(api, env, photo, slots, want, (i, again) => {
              const k = ORD[i];
              if (k !== cl.sg) { env.miss(); env.toast(`Chưa đúng. ${GP.SIGN[k]} Em nhìn lại ảnh.`); again(); env.move(photo, cx, ty, 320, () => { if (pending && pending.cl === cl) api.setOn(photo, true); }); return; }
              if (got[k]) { env.toast(`Đúng là ${k === 'ST' ? 'tinh tử' : GP.N[k].toLowerCase().replace(' i', ' I')}, nhưng ô này đã có ảnh. Em tìm tế bào ở giai đoạn còn thiếu.`); idle(); return; }
              got[k] = { url: pending.url, id: cl.id }; slots[i].set(pending.url); st.tag.set(cl.id, { c: GP.C[k], t: '' }); V.redraw(); n++; NL.audio.play('pop');
              if (n >= 6) { photo.style.display = 'none'; V.ringAt(null); cnt.textContent = 'Đã xếp 6/6 ảnh'; tip2.textContent = ''; api.wait(0.8, finishAll); } else idle();
            });
          };
          B.tapHandler = pt => shoot(pt);
          V.tapHandler = pt => { if (!pending) V.set({ x: pt.x, y: pt.y }); };   // chạm vào thị trường tròn: đưa chỗ đó vào khung phóng to
          idle(true);
        }
      },
      {
        n: 'Xếp sáu giai đoạn theo thứ tự', short: 'Thứ tự', label: 'Phần 4/5 · Thứ tự', say: 'Kéo từng ảnh thả vào ô theo đúng thứ tự diễn ra của giảm phân', hint: 'Ô «Thứ 1» là giai đoạn xảy ra đầu tiên, ô «Thứ 6» là giai đoạn cuối cùng. Kéo một ảnh đang sáng thả vào ô em chọn',
        custom(api, g, env) {
          const ph = env.PH() > 1, urls = gpPhotos(env), W = 900, cw = W / 6, R = ph ? 52 : 46, f1 = Math.min(fs(13.5), (cw - 12) / 6.2);
          if (!ph) env.title(W / 2, 40, 'Sáu ảnh em đã chụp');
          const y1 = ph ? 24 : 62, ch = 2 * R + 20 + f1, y2 = y1 + ch + (ph ? 46 : 64);
          api.text(g, W / 2, y2 - (ph ? 14 : 22), 'Thứ tự diễn ra của giảm phân', fs(ph ? 13 : 15), INK, 800);
          const alb = gpAlbum(api, g, 0, y2, W, GP.K, { R, num: true, arrows: true }), slots = alb.slots;
          env.fit([0, ph ? 18 : 16, W, y2 + alb.h + 6 - (ph ? 18 : 0)], 'full');
          NL._zoom = { slotAt: i => { const m = api.svg.getScreenCTM(), F2 = env.F; return [m.e + m.a * F2.X(slots[i].x), m.f + m.d * F2.Y(slots[i].y)]; } };
          // sáu thẻ ảnh (có tên giai đoạn) xếp ngẫu nhiên ở hàng trên
          const ORD = shuffle(GP.K.slice()); let n = 0;
          ORD.forEach((k, j) => {
            const hx = cw * (j + 0.5), hy = y1 + 7 + R;
            const card = env.item(hx, hy, d => {
              api.el('rect', { x: -cw / 2 + 5, y: -R - 7, width: cw - 10, height: ch, rx: 12, fill: '#FFFFFF', stroke: GP.C[k], 'stroke-width': 2.6 }, d);
              api.el('image', { x: -R, y: -R, width: 2 * R, height: 2 * R, href: urls[k] }, d);
              api.text(d, 0, R + 6 + f1 * 0.8, GP.N[k], f1, GP.C[k], 800);
            });
            card.dataset.k = k;
            const want = GP.K.indexOf(k);
            const arm = () => npDragToSlots(api, env, card, slots, want, (i, again) => {
              if (slots[i].filled) { env.toast('Ô này đã có ảnh. Em chọn một ô còn trống.'); again(); env.move(card, hx, hy, 320, () => api.setOn(card, true)); return; }
              if (i !== want) { env.miss(); env.toast(`Chưa đúng chỗ. ${GP.ORDER[k]}`); again(); env.move(card, hx, hy, 320, () => api.setOn(card, true)); return; }
              card.style.display = 'none'; slots[i].set(urls[k], GP.N[k], GP.C[k]); n++; NL.audio.play('pop');
              env.say(n < 6 ? `Đã xếp ${n}/6 ảnh. Kéo tiếp một ảnh vào ô theo đúng thứ tự` : 'Sáu ảnh đã xếp đúng thứ tự');
              if (n >= 6) api.wait(0.8, done);
            });
            arm();
          });
          const done = () => {
            env.obs('Thứ tự của giảm phân', 'Kì đầu I → kì giữa I → kì sau I → kì giữa II → kì sau II → tinh tử');
            env.card({ kicker: '🔬 Hai lần phân bào liên tiếp', text: 'Giảm phân gồm hai lần phân bào nối tiếp nhau. Lần phân bào I (kì đầu I, kì giữa I, kì sau I) diễn ra ở tế bào to. Lần phân bào II (kì giữa II, kì sau II) diễn ra ở hai tế bào nhỏ hơn vừa sinh ra, và kết thúc bằng các tinh tử.', sub: 'Giữa hai lần phân bào, nhiễm sắc thể không nhân đôi thêm lần nào. Ở phần sau, em đếm nhiễm sắc thể để biết số lượng thay đổi ra sao.', btn: 'Đã hiểu ➜' }, () => env.finish('Em đã xếp sáu giai đoạn theo đúng thứ tự'));
          };
        }
      },
      {
        n: 'Đếm nhiễm sắc thể', short: 'Đếm NST', label: 'Phần 5/5 · Đếm', say: 'Em đếm nhiễm sắc thể của tế bào ở kì giữa I rồi ghi vào bảng', hint: 'Mỗi khối dày hai thuỳ là một cặp nhiễm sắc thể bắt đôi; thanh mảnh, đậm màu là chiếc đứng lẻ',
        custom(api, g, env) {
          const spec = gpSpec(env), ph = env.PH() > 1, W = ph ? 470 : 520, PX = ph ? 300 : 330;
          const ttl = env.title(W / 2, 38, 'Một tế bào ở kì giữa I · nhiễm sắc thể tản rộng');
          const url = kind => { try { return spec.plate(kind, 560).toDataURL('image/jpeg', 0.9); } catch (e) { return ''; } };
          const g1 = api.g(g, 0, 0), g2 = api.g(g, 0, 0); g2.style.display = 'none';
          const frame = (p, x, y, s, u, cap) => {
            api.el('rect', { x: x - 3, y: y - 3, width: s + 6, height: s + 6, rx: 10, fill: '#1B2026' }, p);
            api.el('image', { x, y, width: s, height: s, href: u, preserveAspectRatio: 'none' }, p);
            if (cap) api.text(p, x + s / 2, y + s + 8 + fs(14) * 0.8, cap, fs(14), INK, 800);
          };
          frame(g1, (W - PX) / 2, 56, PX, url('M1'));
          const nt = api.text(g1, W / 2, 56 + PX + 10 + fs(13) * 0.8, 'Vật kính 100× · tế bào đã trương trong KCl nhược trương rồi được ép dẹp', fs(12.5), '#4A6A8A', 800);
          const P2 = ph ? 222 : 246, gap = 16, x2 = (W - 2 * P2 - gap) / 2;
          frame(g2, x2, 56, P2, url('M2x'), 'Tế bào bên trái'); frame(g2, x2 + P2 + gap, 56, P2, url('M2o'), 'Tế bào bên phải');
          api.text(g2, W / 2, 56 + P2 + 8 + fs(14) + 12 + fs(13) * 0.8, 'Hai tế bào sinh ra từ một tế bào sau lần phân bào I', fs(12.5), '#4A6A8A', 800);
          env.fit([0, 16, W, 56 + PX + 14 + fs(13) + 6], 'panel');
          K.steps(api, env, [
            {
              run(next) {
                K.form(api, env, {
                  title: 'Kì giữa I', head: ['Em đếm', 'Số lượng'], fit: 'panel',
                  rows: [['Số cặp nhiễm sắc thể bắt đôi (khối dày, hai thuỳ)', { num: 11, w: 52 }], ['Số nhiễm sắc thể đứng lẻ (thanh mảnh, đậm màu)', { num: 1, w: 52 }], ['Tổng số nhiễm sắc thể (mỗi cặp gồm 2 chiếc)', { num: 23, w: 52 }]],
                  why: r => ['Em đếm lại các khối dày có hai thuỳ; đếm theo vòng từ ngoài vào trong để không sót.', 'Chiếc đứng lẻ là thanh mảnh, đậm màu, không có chiếc nào bắt đôi với nó.', 'Mỗi cặp bắt đôi gồm 2 nhiễm sắc thể: em lấy số cặp nhân 2 rồi cộng thêm chiếc đứng lẻ.'][r]
                }, (vals, card) => api.wait(0.8, () => { card.remove(); env.obs('Kì giữa I', '11 cặp nhiễm sắc thể bắt đôi và 1 chiếc đứng lẻ: 11 × 2 + 1 = 23 nhiễm sắc thể'); next(); }));
              }
            },
            {
              run(next) {
                g1.style.display = 'none'; g2.style.display = ''; ttl.textContent = 'Hai tế bào ở kì giữa II · nhiễm sắc thể tản rộng';
                const F = env.F; if (F && F.box) F.box.setAttribute('height', 56 + P2 + 8 + fs(14) + 12 + fs(13) + 6);
                env.refit('panel', true); env.say('Em đếm nhiễm sắc thể của từng tế bào ở kì giữa II rồi ghi vào bảng'); env.hint('Mỗi chữ V là một nhiễm sắc thể kép: hai bản còn dính nhau ở một đầu');
                K.form(api, env, {
                  title: 'Kì giữa II', head: ['Tế bào', 'Số nhiễm sắc thể'], fit: 'panel',
                  rows: [['Tế bào bên trái', { num: 12, w: 52 }], ['Tế bào bên phải', { num: 11, w: 52 }]],
                  note: 'Mỗi chữ V là một nhiễm sắc thể kép: hai bản còn dính nhau ở một đầu.',
                  why: () => 'Em đếm lại từng chữ V; đếm theo vòng từ ngoài vào trong để không sót.'
                }, (vals, card) => api.wait(0.8, () => { card.remove(); env.obs('Kì giữa II', 'Tế bào bên trái: 12 nhiễm sắc thể kép · tế bào bên phải: 11 nhiễm sắc thể kép'); next(); }));
              }
            },
            {
              run(next) {
                env.refit('panel', true); env.say('Từ các số vừa đếm, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                env.ask({
                  q: 'Từ các số em vừa đếm, số nhiễm sắc thể giảm đi một nửa sau lần phân bào nào?', a: 0,
                  o: ['Sau lần phân bào I: từ 23 chiếc còn 12 hoặc 11 chiếc', 'Sau lần phân bào II: ở kì giữa II vẫn còn đủ 23 chiếc', 'Không giảm: tế bào nào cũng có 23 chiếc', 'Giảm ngay ở kì đầu I, trước khi tế bào phân chia'],
                  whys: ['', 'Em xem lại số vừa đếm ở kì giữa II: mỗi tế bào chỉ có 12 hoặc 11 nhiễm sắc thể, không còn 23.', 'Em so hai lần đếm: kì giữa I có 23 chiếc, kì giữa II chỉ còn 12 hoặc 11 chiếc.', 'Ở kì giữa I em vẫn đếm được đủ 23 chiếc (11 cặp và một chiếc lẻ): lúc đó số nhiễm sắc thể chưa giảm.'],
                  e: 'Tế bào ở kì giữa I có 23 nhiễm sắc thể. Ở kì sau I, hai chiếc của mỗi cặp tương đồng tách nhau về hai cực, nên mỗi tế bào con chỉ nhận 12 hoặc 11 chiếc: số nhiễm sắc thể đã giảm một nửa ngay sau lần phân bào I.'
                }, '🧠 Kết luận', () => { env.concl('Số nhiễm sắc thể giảm đi một nửa ngay sau lần phân bào I, khi hai chiếc của mỗi cặp tương đồng tách nhau về hai cực'); next(); });
              }
            },
            { run(next) { env.card({ kicker: '🔬 Vì sao có tế bào 12, có tế bào 11?', text: 'Châu chấu đực Oxya chinensis có 23 nhiễm sắc thể: 11 cặp tương đồng và một nhiễm sắc thể X không có chiếc bắt cặp. Ở lần phân bào I, mỗi cặp tách đôi về hai cực, còn X đi nguyên về một cực. Vì vậy một tế bào con nhận 11 + 1 = 12 chiếc, tế bào kia nhận 11 chiếc.', sub: 'Ở lần phân bào II, hai bản của mỗi nhiễm sắc thể kép tách nhau, số nhiễm sắc thể không giảm nữa. Một nửa số tinh tử mang 12 nhiễm sắc thể (có X), nửa còn lại mang 11 (không có X).', btn: 'Đã hiểu ➜' }, next); } }
          ], () => env.finish('Em đã tìm ra lúc số nhiễm sắc thể giảm đi một nửa'));
        }
      }
    ]
  });
  // =====================================================================================================
  // TB34 · ỨC CHẾ TIẾP XÚC Ở TẾ BÀO (MÔ PHỎNG nuôi cấy tế bào động vật)
  // Nguồn. Todaro & Green 1963, Journal of Cell Biology 17(2): 299–313, https://doi.org/10.1083/jcb.17.2.299 (đọc toàn văn, theo PubMed; bản chữ nhận dạng từ ảnh quét):
  //   nguyên bào sợi phôi chuột, đĩa Petri nhựa đường kính 50 mm; gieo 3 × 10⁵ tế bào mỗi đĩa thì lúc đầu dòng 3T3 và dòng 3T12 mọc nhanh như nhau, nhân đôi khoảng 24 giờ một lần;
  //   3T3 ngừng hẳn khi tới gần 10⁶ tế bào mỗi đĩa, thành một lớp mỏng không chồng lên nhau; 3T12 mọc tiếp tới khoảng 7 × 10⁶ tế bào mỗi đĩa; các dòng khác 3T3 mọc chồng nhiều lớp.
  //   Thầy chốt ngày 26/12/2026: đĩa thứ hai ghi «dòng 3T12 đã mất ức chế tiếp xúc», không ghi «tế bào ung thư».
  // Vạch vệt trống: Gurney 1969, PNAS 62(3): 906–911, doi 10.1073/pnas.62.3.906 (tóm tắt): chỉ tế bào tự do ở mép vệt trống mọc nhanh lên; tế bào bị vây kín mọi phía không tổng hợp DNA
  //   trở lại dù chỉ cách vệt trống 0,2 mm. Dulbecco & Stoker 1970, PNAS 66(1): 204–210, doi 10.1073/pnas.66.1.204 (tóm tắt): theo dõi tế bào 3T3 di vào vệt trống bằng quay phim tua nhanh;
  //   vị trí của tế bào so với các tế bào quanh nó có vai trò lớn trong việc khởi động tổng hợp DNA. Lipton và cs. 1971, PNAS 68(11): 2799–2801 (tóm tắt): chỉ đứt tiếp xúc là chưa đủ, còn cần huyết thanh.
  // Mất ức chế tiếp xúc ở tế bào ung thư (tóm tắt, theo PubMed): Eisenhoffer & Rosenblatt 2013, Trends Cell Biol 23(4): 185–192, doi 10.1016/j.tcb.2012.11.006; Mendonsa, Na & Gumbiner 2018, Oncogene 37(35): 4769–4780, doi 10.1038/s41388-018-0304-2.
  // SỐ TÍNH từ các số của Todaro & Green: số tế bào từng ngày = nhân đôi mỗi 24 giờ cho tới mức dừng (3T3: 3 → 6 → gần 10 → 10 ×10⁵; 3T12: 3 → 6 → 12 → 24 ×10⁵, giả định vẫn nhân đôi đều);
  //   ô đếm 0,14 mm × 0,14 mm = 0,0196 mm², đáy đĩa 50 mm có π × 25² ≈ 1963 mm² (theo đường kính danh nghĩa) → ô đếm bằng 1/100 000 đáy đĩa: mỗi tế bào trong ô ứng với 10⁵ tế bào cả đĩa.
  // SỐ MINH HOẠ: hình dạng tế bào, bề rộng vệt trống, lúc thấy tế bào phân chia ở mép vệt (từ khoảng 22 giờ sau khi vạch), thời gian vệt trống kín lại (2 ngày).
  // Cách vẽ: tế bào còn thưa là các hình thoi rời nhau; lớp tế bào đã kín đáy vẽ bằng ô Voronoi quanh từng nhân (sát nhau, không chồng lên nhau);
  //   đĩa 3T12 ngày 3 vẽ một lớp kín ở dưới và một nửa số tế bào nằm đè lên trên.
  // =====================================================================================================
  const CC = { A: [3, 6, 10, 10], B: [3, 6, 12, 24], NA: 'Đĩa A · dòng 3T3', NB: 'Đĩa B · dòng 3T12', CA: '#1E7FCB', CB: '#D9731A', FOV: 420, H: 70, M: 9, WIN: 190 };
  // Khung bao của một cảnh cao: trên máy tính chừa thêm 34 đơn vị phía trên, để khi lời dẫn dài hai dòng thì cảnh không chạm thanh lời dẫn (trên điện thoại khung đã tự chừa).
  const ccExt = (x0, top, x1, bot, ph) => [x0, top - (ph ? 6 : 34), x1, bot];
  // Tập nhân tế bào của một thị trường cạnh 420 µm: đúng n nhân nằm trong ô đếm cạnh 140 µm ở giữa (không nhân nào nằm trên cạnh ô), 8n nhân ở ngoài ô (cùng mật độ).
  // Mỗi phần tử: { x, y (µm, gốc ở tâm thị trường), a (góc thân tế bào), r, in (nằm trong ô đếm), lay (0 lớp dưới | 1 lớp trên, chỉ dùng khi vẽ tế bào chồng lớp) }
  function ccCells(n, seed) {
    const R = SC.rng(seed * 7919 + n * 31), FOV = CC.FOV, H = CC.H, M = CC.M, d0 = Math.sqrt(4 * H * H / n), pts = [];
    const far = (x, y, d) => pts.every(p => (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) >= d * d);
    const add = (x, y, inn) => pts.push({ x, y, a: R() * Math.PI, r: R(), in: inn, lay: pts.length % 2 });
    const put = (cnt, ok, inn) => {
      let d = d0 * 0.76, tries = 0, got = 0;
      while (got < cnt && tries < 400000) { const x = (R() - 0.5) * FOV, y = (R() - 0.5) * FOV; tries++; if (tries % 3000 === 0) d = Math.max(15.5, d * 0.93); if (!ok(x, y) || !far(x, y, d)) continue; add(x, y, inn); got++; }
      return got;
    };
    let got = put(n, (x, y) => Math.abs(x) < H - M && Math.abs(y) < H - M, true);
    // phòng hờ (không xảy ra với n ≤ 24): còn thiếu nhân nào thì xếp nốt theo lưới, để số nhân trong ô luôn đúng bằng n
    for (let i = 0; got < n && i < 25; i++) { const x = -48 + (i % 5) * 24, y = -48 + Math.floor(i / 5) * 24; if (far(x, y, 15)) { add(x, y, true); got++; } }
    put(8 * n, (x, y) => Math.abs(x) > H + M || Math.abs(y) > H + M, false);
    return pts;
  }
  // Cắt đa giác poly bằng nửa mặt phẳng (X − m)·n ≤ 0 (Sutherland–Hodgman)
  function ccClip(poly, mx, my, nx, ny) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], da = (a[0] - mx) * nx + (a[1] - my) * ny, db = (b[0] - mx) * nx + (b[1] - my) * ny;
      if (da <= 0) out.push(a);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  }
  // Thân một tế bào trong lớp tế bào đã kín: phần mặt đáy gần nhân của nó hơn mọi nhân khác (ô Voronoi), không vượt quá bán kính Rm quanh nhân.
  // Nhờ vậy các tế bào nằm sát nhau mà KHÔNG chồng lên nhau, đúng với một lớp tế bào.
  function ccPoly(p, pts, Rm) {
    let poly = [];
    for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2 + p.a, rr = Rm * (0.92 + 0.16 * ((Math.sin(p.r * 50 + i * 2.4) + 1) / 2)); poly.push([p.x + rr * Math.cos(t), p.y + rr * Math.sin(t)]); }
    const lim = 5 * Rm * Rm;
    for (let i = 0; i < pts.length && poly.length > 2; i++) { const q = pts[i]; if (q === p) continue; const dx = q.x - p.x, dy = q.y - p.y; if (dx * dx + dy * dy > lim) continue; poly = ccClip(poly, (p.x + q.x) / 2, (p.y + q.y) / 2, dx, dy); }
    return poly;
  }
  // Vẽ một thị trường (hình vẽ) lên canvas rồi trả về địa chỉ ảnh.
  // o: { pts, n, seed, win: bề rộng vùng được vẽ (µm), px, sq: vẽ ô đếm,
  //      mode: 'sparse' tế bào còn thưa, hình thoi rời nhau | 'sheet' một lớp tế bào kín đáy, không chồng lên nhau | 'piled' tế bào chồng nhiều lớp (lớp dưới kín đáy, lớp trên nằm đè lên),
  //      hide(p): không vẽ tế bào này, clipTo(p, đa giác): cắt thêm thân tế bào (mép vệt trống), div: [{ x, y, a }] các đôi tế bào đang phân chia (tròn, sáng) }
  function ccDraw(o) {
    const px = o.px || 480, win = o.win || CC.FOV, k = px / win, H = CC.H, TAU2 = Math.PI * 2, cv = document.createElement('canvas'); cv.width = cv.height = px;
    const c = cv.getContext('2d'), R = SC.rng((o.seed || 1) * 977 + 5), d0 = Math.sqrt(4 * H * H / o.n), div = o.div || [], lim = win / 2 + 60, mode = o.mode || 'sparse';
    c.fillStyle = '#E8E4DB'; c.fillRect(0, 0, px, px);
    for (let q = 0; q < 260; q++) { c.fillStyle = `rgba(150,140,120,${(0.05 + 0.06 * R()).toFixed(3)})`; c.beginPath(); c.arc(R() * px, R() * px, 0.6 + R() * 1.2, 0, TAU2); c.fill(); }
    const all = o.pts.filter(p => !(o.hide && o.hide(p)) && div.every(dv => Math.hypot(dv.x - p.x, dv.y - p.y) > 21)), list = all.filter(p => Math.abs(p.x) < lim && Math.abs(p.y) < lim);
    c.save(); c.translate(px / 2, px / 2); c.scale(k, k); c.lineJoin = 'round';
    // thân tế bào hình thoi dẹt (tế bào còn thưa, hoặc tế bào nằm đè ở lớp trên)
    const spindle = (p, L, Wd, fill, line) => {
      const l2 = L * (0.85 + 0.3 * p.r) / 2, w2 = Wd * (0.85 + 0.3 * p.r) / 2;
      c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = fill; c.strokeStyle = line; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(-l2, 0); c.quadraticCurveTo(-l2 * 0.3, -w2 * 1.25, 0, -w2); c.quadraticCurveTo(l2 * 0.3, -w2 * 1.25, l2, 0); c.quadraticCurveTo(l2 * 0.3, w2 * 1.25, 0, w2); c.quadraticCurveTo(-l2 * 0.3, w2 * 1.25, -l2, 0); c.closePath(); c.fill(); c.stroke();
      c.restore();
    };
    // một lớp tế bào kín đáy: mỗi tế bào là một đa giác bo góc, sát các tế bào bên cạnh
    const sheet = (set, Rm) => set.forEach(p => {
      if (Math.abs(p.x) >= lim || Math.abs(p.y) >= lim) return;
      let poly = ccPoly(p, set, Rm); if (o.clipTo && poly.length > 2) poly = o.clipTo(p, poly); if (poly.length < 3) return;
      const v = poly.map(q => { const dx = q[0] - p.x, dy = q[1] - p.y, d = Math.hypot(dx, dy) || 1, f = Math.max(0, d - 1.2) / d; return [p.x + dx * f, p.y + dy * f]; }), n = v.length, T = 0.3;
      c.beginPath();
      for (let i = 0; i < n; i++) { const a = v[(i + n - 1) % n], b = v[i], e = v[(i + 1) % n], x1 = b[0] + (a[0] - b[0]) * T, y1 = b[1] + (a[1] - b[1]) * T, x2 = b[0] + (e[0] - b[0]) * T, y2 = b[1] + (e[1] - b[1]) * T; if (i) c.lineTo(x1, y1); else c.moveTo(x1, y1); c.quadraticCurveTo(b[0], b[1], x2, y2); }
      c.closePath(); c.fillStyle = 'rgba(205,192,172,.6)'; c.fill(); c.strokeStyle = 'rgba(118,100,82,.62)'; c.lineWidth = 0.9; c.stroke();
    });
    if (mode === 'sheet') sheet(all, 1.08 * d0);
    else if (mode === 'piled') {
      // lớp dưới (một nửa số tế bào) kín đáy; nửa còn lại nằm đè lên trên, bắt chéo qua ranh giới của các tế bào lớp dưới
      sheet(all.filter(p => !p.lay), 1.08 * d0 * Math.SQRT2);
      c.shadowColor = 'rgba(60,45,30,.4)'; c.shadowBlur = 2.2 * k; c.shadowOffsetY = 1 * k;
      list.filter(p => p.lay).forEach(p => spindle(p, Math.max(46, d0 * 1.8), Math.max(15, d0 * 0.56), 'rgba(178,158,134,.84)', 'rgba(92,74,58,.8)'));
      c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    } else list.forEach(p => spindle(p, Math.max(34, Math.min(74, d0 * 1.55)), Math.max(13, Math.min(24, d0 * 0.5)), 'rgba(205,192,172,.62)', 'rgba(118,100,82,.6)'));
    list.forEach(p => {
      c.save(); c.translate(p.x, p.y); c.rotate(p.a);
      c.fillStyle = '#75628A'; c.strokeStyle = '#4C3D60'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(0, 0, 7.4, 5.2, 0, 0, TAU2); c.fill(); c.stroke();
      c.fillStyle = 'rgba(40,28,52,.75)'; c.beginPath(); c.arc(-2.2, -0.8, 1.1, 0, TAU2); c.arc(2.4, 1, 1, 0, TAU2); c.fill();
      c.restore();
    });
    // đôi tế bào đang phân chia: hai tế bào con co tròn, sáng, có quầng sáng, nằm sát nhau
    div.forEach(dv => {
      c.save(); c.translate(dv.x, dv.y); c.rotate(dv.a);
      [-7.8, 7.8].forEach(s => {
        const gr = c.createRadialGradient(s, 0, 2, s, 0, 12); gr.addColorStop(0, 'rgba(255,254,244,1)'); gr.addColorStop(0.62, 'rgba(255,251,228,1)'); gr.addColorStop(0.7, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(s, 0, 12, 0, TAU2); c.fill();
        c.strokeStyle = '#6B5A48'; c.lineWidth = 1.1; c.beginPath(); c.arc(s, 0, 7.8, 0, TAU2); c.stroke();
        c.fillStyle = '#5A4772'; c.beginPath(); c.ellipse(s, 0, 2.2, 3.7, 0, 0, TAU2); c.fill();
      });
      c.restore();
    });
    if (o.sq) {
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4.6 / k; c.strokeRect(-H, -H, 2 * H, 2 * H);
      c.strokeStyle = '#1F4E79'; c.lineWidth = 2.6 / k; c.setLineDash([10 / k, 7 / k]); c.strokeRect(-H, -H, 2 * H, 2 * H); c.setLineDash([]);
    }
    c.restore();
    return cv.toDataURL('image/jpeg', 0.9);
  }
  // Khung ảnh thị trường có chú thích (vẽ vào nhóm p). Trả về { x, y, s, mk: lớp vẽ dấu, set(url), tag(chữ ở góc trên trái của ảnh) }
  function ccFrame(api, p, x, y, s, cap, col, id) {
    api.el('rect', { x: x - 4, y: y - 4, width: s + 8, height: s + 8, rx: 10, fill: '#1B2026' }, p);
    const im = api.el('image', { x, y, width: s, height: s, preserveAspectRatio: 'none' }, p);
    if (cap) api.text(p, x + s / 2, y - 12, cap, fs(15), col || INK, 800);
    const cp = api.el('clipPath', { id: 'ccClip' + (id || 'A') }, p); api.el('rect', { x, y, width: s, height: s }, cp);
    const mk = api.g(p, 0, 0); mk.setAttribute('clip-path', `url(#ccClip${id || 'A'})`);
    const f = fs(12.5), bg = api.el('rect', { x: x + 6, y: y + 6, width: 10, height: f + 10, rx: 7, fill: 'rgba(20,26,34,.82)' }, p), tg = api.text(p, x + 14, y + 11 + f * 0.8, '', f, '#FFFFFF', 800);
    tg.setAttribute('text-anchor', 'start'); bg.style.display = 'none';
    return {
      x, y, s, mk, set(u) { im.setAttribute('href', u); },
      tag(t) { tg.textContent = t || ''; bg.style.display = t ? '' : 'none'; if (!t) return; let w = t.length * f * 0.56; try { w = tg.getComputedTextLength() || w; } catch (e) { /* chưa đo được thì dùng ước lượng */ } bg.setAttribute('width', w + 16); }
    };
  }
  // Hình cắt ngang hai đĩa nuôi (SVG cho thẻ giải thích): đĩa A một lớp tế bào, đĩa B nhiều lớp chồng lên nhau
  function ccSideSvg() {
    const dish = (x, layers, t) => {
      let s = `<path d="M${x} 20 L${x} 78 Q${x} 86 ${x + 8} 86 L${x + 142} 86 Q${x + 150} 86 ${x + 150} 78 L${x + 150} 20" fill="rgba(240,160,170,.28)" stroke="#7FA6C4" stroke-width="2.6"/><rect x="${x + 2}" y="40" width="146" height="44" fill="rgba(240,150,160,.3)"/>`;
      for (let r = 0; r < layers; r++) for (let i = 0; i < 9 - r; i++) s += `<ellipse cx="${x + 15 + i * 15 + r * 7.5}" cy="${80 - r * 7}" rx="7.4" ry="3.6" fill="#C9B79C" stroke="#6B5A48" stroke-width="0.9"/><ellipse cx="${x + 15 + i * 15 + r * 7.5}" cy="${80 - r * 7}" rx="2.6" ry="1.7" fill="#75628A"/>`;
      return s + `<text x="${x + 75}" y="107" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="14" fill="#35506B">${t}</text>`;
    };
    // hình rộng hơn mức mặc định của thẻ (330 px) để chữ chú thích đọc được cả trên điện thoại
    return `<svg viewBox="0 0 330 114" xmlns="http://www.w3.org/2000/svg" style="width:min(100%,500px);max-height:32vh">${dish(8, 1, 'Đĩa A · 3T3: một lớp')}${dish(172, 3, 'Đĩa B · 3T12: nhiều lớp')}</svg>`;
  }
  // Đồ thị hai đường: số tế bào mỗi đĩa (× 10⁵) theo ngày; mỗi điểm có ghi số
  function ccChart(api, g, x, y, w, h, a, b) {
    const p = api.g(g, x, y), n = a.length, mx = Math.max(12, Math.ceil(Math.max.apply(null, a.concat(b)) / 6) * 6), X = i => 50 + (w - 100) * i / (n - 1), Y = v => h - 36 - (h - 70) * v / mx, f = fs(12.5);
    api.el('rect', { x: 0, y: 0, width: w, height: h, rx: 12, fill: '#FFFFFF', stroke: '#C3CCD6', 'stroke-width': 2 }, p);
    for (let v = 0; v <= mx; v += mx / 4) { api.el('line', { x1: 50, y1: Y(v), x2: w - 18, y2: Y(v), stroke: v ? '#E3E8EE' : '#7B8794', 'stroke-width': v ? 1 : 1.6 }, p); const t = api.text(p, 43, Y(v) + f * 0.36, String(v), f, '#4A6A8A', 800); t.setAttribute('text-anchor', 'end'); }
    api.el('line', { x1: 50, y1: Y(0), x2: 50, y2: 16, stroke: '#7B8794', 'stroke-width': 1.6 }, p);
    for (let i = 0; i < n; i++) api.text(p, X(i), h - 36 + f + 5, 'Ngày ' + i, f, '#4A6A8A', 800);
    const t2 = api.text(p, 56, 10 + f * 0.8, 'Số tế bào mỗi đĩa (× 10⁵)', f, '#4A6A8A', 800); t2.setAttribute('text-anchor', 'start');
    // chú giải: đặt ở góc trên trái, nơi hai đường còn thấp
    [[CC.CB, 'Đĩa B · dòng 3T12', 1], [CC.CA, 'Đĩa A · dòng 3T3', 0]].forEach((q, i) => {
      const ly = 10 + f + 12 + i * (f + 8);
      api.el('line', { x1: 60, y1: ly, x2: 92, y2: ly, stroke: q[0], 'stroke-width': 3.2, 'stroke-dasharray': q[2] ? '9 5' : 'none' }, p);
      if (q[2]) api.el('rect', { x: 71, y: ly - 5, width: 10, height: 10, fill: q[0], stroke: '#fff', 'stroke-width': 1.5 }, p); else api.el('circle', { cx: 76, cy: ly, r: 5.6, fill: q[0], stroke: '#fff', 'stroke-width': 1.5 }, p);
      const tl = api.text(p, 100, ly + f * 0.36, q[1], f, q[0], 800); tl.setAttribute('text-anchor', 'start');
    });
    [[a, CC.CA, 0], [b, CC.CB, 1]].forEach(q => {
      api.el('polyline', { points: q[0].map((v, i) => X(i) + ',' + Y(v)).join(' '), fill: 'none', stroke: q[1], 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-dasharray': q[2] ? '9 5' : 'none' }, p);
      q[0].forEach((v, i) => (q[2] ? api.el('rect', { x: X(i) - 5, y: Y(v) - 5, width: 10, height: 10, fill: q[1], stroke: '#fff', 'stroke-width': 1.5 }, p) : api.el('circle', { cx: X(i), cy: Y(v), r: 5.6, fill: q[1], stroke: '#fff', 'stroke-width': 1.5 }, p)));
      // số của từng điểm: đĩa B ghi phía trên, đĩa A ghi phía dưới; hai đĩa trùng số thì chỉ ghi một lần (màu mực chung)
      q[0].forEach((v, i) => { const same = a[i] === b[i]; if (same && !q[2]) return; api.text(p, X(i), q[2] ? Y(v) - 11 : Y(v) + f + 9, String(v), f, same ? INK : q[1], 800); });
    });
    return p;
  }
  // ---------- hình vẽ của phần gieo tế bào ----------
  // Ống chứa huyền phù tế bào (vẽ vào nhóm d)
  function ccTube(api, d, name) {
    const e = (t, a) => api.el(t, a, d);
    e('path', { d: 'M-11 -34 L-11 16 L0 36 L11 16 L11 -34 Z', fill: 'rgba(226,242,252,.6)', stroke: '#7FA6C4', 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-9.6 -14 L-9.6 15.5 L0 33 L9.6 15.5 L9.6 -14 Z', fill: 'rgba(240,150,160,.62)' });
    e('rect', { x: -14, y: -44, width: 28, height: 11, rx: 3, fill: '#4AA3E0', stroke: '#2B77B0', 'stroke-width': 1.6 });
    K.art.cap(api, d, name, 62);
  }
  // Đĩa nuôi nhìn chếch. Trả về { fill(màu môi trường) }
  function ccDish(api, d, name) {
    const e = (t, a) => api.el(t, a, d);
    e('ellipse', { cx: 2, cy: 17, rx: 66, ry: 9, fill: 'rgba(60,50,30,.13)' });
    e('path', { d: 'M-62 -4 L-59 9 Q0 27 59 9 L62 -4 Q0 14 -62 -4 Z', fill: 'rgba(226,242,252,.85)', stroke: '#7FA6C4', 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
    e('ellipse', { cx: 0, cy: -4, rx: 62, ry: 15, fill: 'rgba(226,242,252,.55)', stroke: '#7FA6C4', 'stroke-width': 2.6 });
    const liq = e('ellipse', { cx: 0, cy: -1.5, rx: 54, ry: 11.5, fill: 'none' });
    e('path', { d: 'M-50 -9 Q0 -20 50 -9', fill: 'none', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 1.6 });
    K.art.cap(api, d, name, 44);
    return { fill(c2) { liq.setAttribute('fill', c2 || 'none'); } };
  }
  // Tủ ấm mở cửa, có hai tầng giá (vẽ vào parent tại x, y: góc trên trái). Giá ở y + 128 và y + 232.
  function ccIncub(api, parent, x, y) {
    const g = api.g(parent, x, y), e = (t, a) => api.el(t, a, g);
    e('rect', { x: 0, y: 0, width: 250, height: 300, rx: 14, fill: '#D5DCE3', stroke: '#7B8794', 'stroke-width': 3 });
    e('rect', { x: 16, y: 44, width: 218, height: 240, rx: 8, fill: '#F7EFE2', stroke: '#9AA5B1', 'stroke-width': 2 });
    [128, 232].forEach(yy => e('rect', { x: 16, y: yy, width: 218, height: 7, fill: '#B4BFCA' }));
    e('rect', { x: 16, y: 12, width: 90, height: 22, rx: 6, fill: '#1B2026' }); api.text(g, 61, 28, 'Tủ ấm', fs(13), '#9BE38F', 800);
    e('circle', { cx: 216, cy: 23, r: 7, fill: '#E8A300', stroke: '#9A6C00', 'stroke-width': 1.6 });
    return g;
  }
  // Đầu tip nhựa vàng gắn trên micropipette (vẽ vào nhóm d): mũi nhọn ở gốc toạ độ, thân chếch lên phải. Trả về nhãn tên (để ẩn lúc đang vạch).
  function ccTip(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -10, y: -112, width: 88, height: 122, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M38 -74 L62 -118 L79 -109 L55 -65 Z', fill: '#DDE3EA', stroke: '#7B8794', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M0 0 L33 -60 L47 -52 Z', fill: 'rgba(250,214,92,.86)', stroke: '#B8860B', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M31 -63.5 L49.5 -53 L55.5 -64 L37 -74.5 Z', fill: '#F4C93A', stroke: '#B8860B', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    return api.text(d, 26, 24, 'Đầu tip', fs(13.5), INK, 800);
  }
  NL._cc = { cells: ccCells, draw: ccDraw };   // để bộ kiểm thử vẽ riêng từng thị trường

  D({
    id: 'TB34', code: 'TB 3.4', name: 'Ức chế tiếp xúc ở tế bào', icon: '🧫', grade: 'Sinh học 10 · Chu kì tế bào và kiểm soát phân bào',
    hook: 'Vết xước ngoài da liền lại rồi dừng, không mọc thành u. Tế bào bình thường biết dừng phân chia nhờ đâu, và tế bào ung thư khác ở điểm nào?',
    goal: 'Trong mô phỏng này, em gieo cùng một số tế bào của hai dòng vào hai đĩa nuôi, đếm tế bào mỗi ngày, rồi vạch một vệt trống trên đĩa đã kín đáy để xem tế bào dừng và chia trở lại lúc nào.',
    predict: { q: 'Em dự đoán: khi tế bào bình thường đã mọc kín đáy đĩa nuôi, chúng sẽ làm gì?', o: ['Ngừng phân chia, giữ nguyên một lớp', 'Tiếp tục phân chia, chồng lên nhau nhiều lớp', 'Chết dần vì không còn chỗ bám', 'Nhỏ dần đi để nhường chỗ cho nhau'], a: 0 },
    truth: 'dòng 3T3 dừng ở khoảng 10 × 10⁵ tế bào mỗi đĩa, thành một lớp kín đáy; dòng 3T12 đã mất ức chế tiếp xúc vẫn tăng tiếp và chồng nhiều lớp.',
    param: 'Mô phỏng nuôi cấy tế bào động vật · hai dòng nguyên bào sợi phôi chuột 3T3 và 3T12 · đĩa Petri 50 mm · gieo 3 × 10⁵ tế bào mỗi đĩa · tủ ấm · kính hiển vi soi ngược',
    conclusion: 'Tế bào còn ức chế tiếp xúc (dòng 3T3) phân chia tới khi phủ kín đáy đĩa thành một lớp rồi dừng. Khi có chỗ trống, chỉ các tế bào ở mép vệt trống di chuyển và chia trở lại cho tới khi kín. Dòng 3T12 đã mất ức chế tiếp xúc vẫn tiếp tục phân chia và chồng thành nhiều lớp, giống nhiều loại tế bào ung thư.',
    note: 'Đây là mô phỏng nuôi cấy tế bào động vật; hình trong thị trường là hình vẽ. Số theo nguồn (Todaro và Green, 1963, Journal of Cell Biology 17: 299–313): gieo 3 × 10⁵ tế bào mỗi đĩa Petri 50 mm; lúc đầu cả hai dòng nhân đôi khoảng 24 giờ một lần; dòng 3T3 dừng ở gần 10⁶ tế bào mỗi đĩa, thành một lớp; dòng 3T12 mọc tiếp tới khoảng 7 × 10⁶ tế bào mỗi đĩa. Số tính từ các số ấy: số tế bào từng ngày (nhân đôi mỗi 24 giờ cho tới mức dừng) và cỡ ô đếm 0,14 mm × 0,14 mm, bằng 1/100 000 diện tích đáy đĩa, nên mỗi tế bào trong ô ứng với 10⁵ tế bào trên cả đĩa. Chỉ tế bào ở mép vệt trống chia trở lại: Gurney (1969), Dulbecco và Stoker (1970); theo Lipton và cộng sự (1971), tế bào ở mép vệt chỉ chia trở lại khi môi trường nuôi có huyết thanh. Mất ức chế tiếp xúc là một dấu hiệu của tế bào ung thư: Eisenhoffer và Rosenblatt (2013), Mendonsa và cộng sự (2018). Số minh hoạ: bề rộng vệt trống, lúc thấy tế bào phân chia ở mép vệt (24 giờ), thời gian vệt trống kín lại (2 ngày), hình dạng tế bào.',
    tests: [
      {
        n: 'Gieo tế bào vào hai đĩa', short: 'Gieo tế bào', label: 'Phần 1/3 · Gieo tế bào', say: 'Em chọn cách gieo tế bào để so sánh được hai dòng', hint: 'Chọn một cách làm ở bảng bên phải',
        custom(api, g, env) {
          const ph = env.PH() > 1, bench = api.g(g, 0, 0), IX = 450, IY = 70, f1 = fs(14);
          api.el('rect', { x: 50, y: 200, width: 360, height: 8, rx: 4, fill: '#C99A6B' }, bench);
          api.text(bench, 230, 44 + f1 * 0.8, 'Huyền phù tế bào', f1, '#4A6A8A', 800);
          api.text(bench, 230, 44 + f1 * 0.8 + fs(13) + 3, '3 × 10⁵ tế bào mỗi ống', fs(13), '#4A6A8A', 800);
          ccIncub(api, bench, IX, IY);
          env.fit(ccExt(30, 44, 720, 400, ph), 'full');
          const tA = env.item(130, 150, d => ccTube(api, d, 'Dòng|3T3'), 1.35), tB = env.item(330, 150, d => ccTube(api, d, 'Dòng|3T12'), 1.35);
          let DA = null, DB = null;
          const dA = env.item(130, 330, d => { DA = ccDish(api, d, 'Đĩa A'); }, 1.3), dB = env.item(330, 330, d => { DB = ccDish(api, d, 'Đĩa B'); }, 1.3);
          [tA, tB, dA, dB].forEach(d => { d._rest = [d._hx, d._hy]; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next);
          const seed = (tube, dish, DD, name, line) => ({
            drag: tube, to: [dish._hx, dish._hy - 30], r: 96, snap: [dish._hx + 30, dish._hy - 96], say: `Kéo ống tế bào dòng ${line} tới ${name}: gieo 3 × 10⁵ tế bào`, hint: `Kéo ống tế bào dòng ${line} đang sáng thả vào ${name}`, run(next, d) {
              A.drop(api, g, dish._hx, dish._hy - 60, dish._hy - 4, 'rgba(240,150,160,.95)', () => { DD().fill('rgba(240,150,160,.55)'); NL.audio.play('pop'); back(d, next); });
            }
          });
          const store = (dish, name, yy) => ({ drag: dish, to: [IX + 125, yy], r: 96, snap: [IX + 125, yy], say: `Kéo ${name} đặt vào tủ ấm`, hint: `Kéo ${name} đang sáng thả vào trong tủ ấm`, run(next) { NL.audio.play('drop'); next(); } });
          K.steps(api, env, [
            {
              ask: {
                n: 'Cách gieo tế bào', label: 'Hai đĩa phải giống nhau những gì?', q: 'Muốn so sánh hai dòng tế bào, hai đĩa nuôi phải giống nhau những gì?', o: [
                  { t: 'Cùng số tế bào gieo, cùng môi trường, cùng tủ ấm; chỉ khác dòng tế bào', ok: true, good: 'Hai đĩa chỉ khác nhau ở một điểm là dòng tế bào. Nhờ vậy, nếu về sau số tế bào ở hai đĩa khác nhau thì đó là do dòng tế bào.' },
                  { t: 'Chỉ cần cùng loại đĩa và cùng tủ ấm; số tế bào gieo vào mỗi đĩa thì tuỳ ý', bad: 'Nếu hai đĩa được gieo số tế bào khác nhau, về sau em không biết đĩa nào nhiều tế bào hơn là do dòng tế bào hay do lúc đầu đã gieo nhiều hơn.', sub: 'Gieo cùng một số tế bào vào hai đĩa.' },
                  { t: 'Gieo dòng 3T12 ít hơn dòng 3T3, vì đoán trước là dòng 3T12 mọc nhanh hơn', bad: 'Em chưa đo mà đã chỉnh số gieo theo dự đoán thì hai đĩa khác nhau cả ở dòng tế bào lẫn số tế bào ban đầu: kết quả không còn so sánh được.', sub: 'Gieo cùng một số tế bào vào hai đĩa.' }]
              }
            },
            seed(tA, dA, () => DA, 'đĩa A', '3T3'), seed(tB, dB, () => DB, 'đĩa B', '3T12'),
            store(dA, 'đĩa A', IY + 128 - 23), store(dB, 'đĩa B', IY + 232 - 23)
          ], () => { env.obs('Gieo tế bào', 'Mỗi đĩa Petri 50 mm nhận 3 × 10⁵ tế bào; đĩa A dòng 3T3, đĩa B dòng 3T12; cùng môi trường, cùng tủ ấm'); env.finish('Hai đĩa đã được gieo cùng số tế bào và đặt vào tủ ấm'); });
        }
      },
      {
        n: 'Đếm tế bào mỗi ngày', short: 'Đếm theo ngày', label: 'Phần 2/3 · Đếm theo ngày', say: 'Ngày 0: chạm từng nhân trong ô vuông nét đứt để đếm', hint: 'Mỗi nhân (hạt màu tím) là một tế bào. Chạm vào từng nhân nằm trong ô vuông nét đứt của cả hai đĩa; chạm lần nữa để bỏ dấu. Xong thì bấm «Đếm xong»',
        custom(api, g, env) {
          const ph = env.PH() > 1, S = ph ? 330 : 300, gap = 24, X0 = 8, Y0 = 40, W = 2 * S + gap + 2 * X0, WIN = CC.WIN, U = S / WIN, sd = 3 + Math.floor(Math.random() * 40), fT = fs(14);
          const pic = api.g(g, 0, 0), ch = api.g(g, 0, 0), got = { A: [], B: [] }, list = [];
          const Q = [
            { k: 'A', name: 'đĩa A', Name: 'Đĩa A', col: CC.CA, fr: ccFrame(api, pic, X0, Y0, S, CC.NA, CC.CA, 'A'), pts: [], mark: new Set(), bad: new Set() },
            { k: 'B', name: 'đĩa B', Name: 'Đĩa B', col: CC.CB, fr: ccFrame(api, pic, X0 + S + gap, Y0, S, CC.NB, CC.CB, 'B'), pts: [], mark: new Set(), bad: new Set() }];
          // dòng «Đã đánh dấu» dưới mỗi ảnh; trên điện thoại bỏ dòng này (số đang đếm hiện ngay trong bảng bên phải) để ảnh được to nhất
          Q.forEach(q => { q.tl = api.text(pic, q.fr.x + S / 2, Y0 + S + 10 + fT * 0.8, '', fT, q.col, 800); if (ph) q.tl.style.display = 'none'; });
          // lớp phủ lúc hai đĩa đang ở trong tủ ấm
          const veil = api.g(pic, 0, 0); Q.forEach(q => { api.el('rect', { x: q.fr.x, y: Y0, width: S, height: S, fill: 'rgba(20,26,34,.74)' }, veil); api.text(veil, q.fr.x + S / 2, Y0 + S / 2 - fs(15) - 6, 'Đĩa đang ở trong tủ ấm', fs(15), '#FFFFFF', 800); }); veil.style.display = 'none';
          env.fit(ccExt(0, Y0 - 12 - fs(15), W, ph ? Y0 + S + 6 : Y0 + S + 10 + fT + 6, ph), 'form');
          // bảng ghi số đếm theo ngày (cột bên phải): số ở dòng của ngày đang đếm chính là số nhân học sinh đã đánh dấu
          const PW = ph ? 250 : 300, d = api.panel('', 'data-card hs-tbl bk-form');
          d.innerHTML = `${ph ? '' : '<div class="bk-ttl">Số tế bào đếm được trong ô</div>'}<table><tr><th>Ngày</th><th style="color:${CC.CA}">A · 3T3</th><th style="color:${CC.CB}">B · 3T12</th></tr>${[0, 1, 2, 3].map(i => `<tr data-d="${i}"><td>${i}</td><td class="cc-a">–</td><td class="cc-b">–</td></tr>`).join('')}</table><div class="bk-note">Ô vuông nét đứt có cạnh 0,14 mm. Mỗi tế bào trong ô ứng với 10⁵ tế bào trên cả đĩa.</div><div class="bk-msg"></div><button type="button" class="btn small pop bk-ok">✔ Đếm xong</button>`;
          d.classList.add('hs-glow'); d.style.width = PW + 'px'; d.style.maxWidth = PW + 'px'; d.style.boxSizing = 'border-box';
          requestAnimationFrame(() => { if (d.isConnected) env.refit('form', true); });
          const msg = d.querySelector('.bk-msg'), okB = d.querySelector('.bk-ok');
          let day = 0, live = false, fails = 0, after = null;
          const P2 = (q, p) => [q.fr.x + S / 2 + p.x * U, Y0 + S / 2 + p.y * U];
          const wipe = q => { while (q.fr.mk.firstChild) q.fr.mk.firstChild.remove(); };
          const paint = q => {
            wipe(q);
            q.mark.forEach(i => { const c = P2(q, q.pts[i]); api.el('circle', { cx: c[0], cy: c[1], r: 8.3 * U, fill: 'none', stroke: '#2B2100', 'stroke-width': 4 }, q.fr.mk); api.el('circle', { cx: c[0], cy: c[1], r: 8.3 * U, fill: 'none', stroke: '#FFD84A', 'stroke-width': 2.2 }, q.fr.mk); });
            q.bad.forEach(i => { const c = P2(q, q.pts[i]); api.el('circle', { cx: c[0], cy: c[1], r: 12 * U, fill: 'none', stroke: '#E5484D', 'stroke-width': 3.2, 'stroke-dasharray': '7 4' }, q.fr.mk); });
            q.tl.textContent = `Đã đánh dấu: ${q.mark.size}`;
            const td = d.querySelector(`tr[data-d="${day}"] .cc-${q.k.toLowerCase()}`); if (td) td.textContent = q.mark.size ? String(q.mark.size) : '…';
          };
          Q.forEach(q => {
            const hit = api.el('rect', { x: q.fr.x, y: Y0, width: S, height: S, fill: 'rgba(0,0,0,0)' }, pic); hit.style.pointerEvents = 'auto'; hit.style.cursor = 'crosshair'; q.hit = hit;
            hit.addEventListener('click', e => {
              if (!live) return;
              const r = hit.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width - 0.5) * WIN, y = ((e.clientY - r.top) / r.height - 0.5) * WIN;
              let best = -1, bd = 12.5;
              q.pts.forEach((p, i) => { if (Math.abs(p.x) > WIN / 2 - 3 || Math.abs(p.y) > WIN / 2 - 3) return; const dd = Math.hypot(p.x - x, p.y - y); if (dd < bd) { bd = dd; best = i; } });
              if (best < 0) { msg.textContent = 'Em chạm đúng vào nhân (hạt màu tím) của tế bào để đánh dấu.'; return; }
              if (q.mark.has(best)) q.mark.delete(best); else q.mark.add(best);
              q.bad.delete(best); NL.audio.play('pop'); msg.textContent = ''; paint(q);
            });
          });
          NL._zoom = { Q, WIN, live: () => live, day: () => day };   // để bộ kiểm thử chạm thật vào từng nhân
          const show = dd => {
            day = dd; fails = 0;
            Q.forEach(q => {
              const n = CC[q.k][dd]; q.pts = ccCells(n, sd + dd * 3 + (q.k === 'B' ? 50 : 0)); q.mark.clear(); q.bad.clear();
              q.fr.set(ccDraw({ pts: q.pts, n, seed: sd + dd, win: WIN, px: 600, sq: true, mode: n >= 20 ? 'piled' : n >= 10 ? 'sheet' : 'sparse' })); paint(q);
            });
            [...d.querySelectorAll('tr[data-d]')].forEach(tr => { tr.style.background = +tr.dataset.d === dd ? '#FFF4CC' : ''; });
          };
          okB.addEventListener('click', () => {
            if (!live) return; NL.audio.play('click');
            const st = Q.map(q => ({ q, out: [...q.mark].filter(i => !q.pts[i].in), miss: q.pts.map((p, i) => i).filter(i => q.pts[i].in && !q.mark.has(i)) }));
            const none = st.find(s => !s.q.mark.size);
            if (none) { msg.textContent = `Em chưa đánh dấu nhân nào ở ${none.q.name}. Chạm vào từng nhân (hạt màu tím) nằm trong ô vuông nét đứt.`; return; }
            const o1 = st.find(s => s.out.length), m1 = st.find(s => s.miss.length);
            if (!o1 && !m1) {
              live = false; env.auto(null); Q.forEach(q => { got[q.k][day] = q.mark.size; }); msg.textContent = `✅ Đã ghi số đếm của ngày ${day}.`; NL.audio.play('ting'); okB.style.display = 'none';
              env.obs(`Ngày ${day}`, `Đĩa A (3T3): ${got.A[day]} tế bào trong ô, tức ${got.A[day]} × 10⁵ mỗi đĩa · đĩa B (3T12): ${got.B[day]} tế bào trong ô, tức ${got.B[day]} × 10⁵ mỗi đĩa`);
              api.wait(0.8, () => { const f = after; after = null; if (f) f(); }); return;
            }
            env.miss(); fails++;
            if (o1) {
              msg.textContent = `${o1.q.Name}: có ${o1.out.length} dấu nằm ngoài ô vuông nét đứt${fails >= 2 ? ' (web đã khoanh đỏ)' : ''}. Em chạm lại vào dấu ấy để bỏ: chỉ đếm nhân nằm trong ô.`;
              if (fails >= 2) { o1.out.forEach(i => o1.q.bad.add(i)); paint(o1.q); } return;
            }
            if (fails < 2) msg.textContent = `${m1.q.Name}: trong ô còn nhân chưa được đánh dấu. Em rà lại từng hàng, từ trên xuống dưới.`;
            else { m1.miss.forEach(i => m1.q.bad.add(i)); paint(m1.q); msg.textContent = `${m1.q.Name}: còn ${m1.miss.length} nhân trong ô chưa được đánh dấu (web đã khoanh đỏ). Em chạm vào các nhân ấy.`; }
          });
          const count = dd => ({
            run(next) {
              veil.style.display = 'none'; show(dd); after = next; live = true; okB.style.display = ''; okB.textContent = `✔ Đếm xong ngày ${dd}`; msg.textContent = '';
              env.say(`Ngày ${dd}: chạm từng nhân trong ô vuông nét đứt để đếm`); env.hint('Mỗi nhân (hạt màu tím) là một tế bào. Chạm vào từng nhân nằm trong ô vuông nét đứt của cả hai đĩa; chạm lần nữa để bỏ dấu. Xong thì bấm «Đếm xong»');
              env.auto(() => { if (!live) return false; Q.forEach(q => { q.mark.clear(); q.bad.clear(); q.pts.forEach((p, i) => { if (p.in) q.mark.add(i); }); paint(q); }); okB.click(); return 'count'; });
            }
          });
          [0, 1, 2, 3].forEach(dd => {
            if (dd) {
              list.push({ run(next) { veil.style.display = ''; msg.textContent = ''; Q.forEach(q => { q.tl.textContent = ''; wipe(q); }); next(); } });
              list.push({ wait: { label: 'Trong tủ ấm', total: 86400, unit: 'giờ', ms: 3600, at: [W / 2, Y0 + S / 2 + 26], say: `Chờ 24 giờ: hai đĩa ở trong tủ ấm tới ngày ${dd}` } });
            }
            list.push(count(dd));
          });
          list.push({
            run(next) {
              // đổi hình: đồ thị hai đường dựng từ chính các số học sinh vừa đếm
              d.remove(); pic.style.display = 'none';
              const CH = ph ? 300 : 290, fTt = fs(20);
              api.text(ch, W / 2, 30, 'Số tế bào mỗi đĩa theo ngày', fTt, INK, 800); ccChart(api, ch, X0, 46, W - 2 * X0, CH, got.A, got.B);
              const F = env.F, e2 = ccExt(0, 30 - fTt, W, 46 + CH + 6, ph); if (F && F.box) { F.box.setAttribute('y', e2[1]); F.box.setAttribute('height', e2[3] - e2[1]); }
              env.refit('panel', true); env.say('Em nhìn đồ thị rồi trả lời câu hỏi'); env.hint('So hai đường từ ngày 2 sang ngày 3 rồi trả lời câu hỏi ở khung bên phải');
              env.ask({
                q: 'Từ ngày 2 sang ngày 3, số tế bào ở hai đĩa thay đổi thế nào?', a: 0,
                o: ['Đĩa A không tăng nữa; đĩa B vẫn tăng gấp đôi', 'Đĩa A vẫn tăng gấp đôi; đĩa B không tăng nữa', 'Cả hai đĩa cùng tăng gấp đôi như những ngày đầu', 'Cả hai đĩa cùng không tăng nữa vì đã kín đáy'],
                whys: ['', 'Em nhìn lại hai đường: đường đi ngang là của đĩa A (3T3), đường còn đi lên là của đĩa B (3T12).', `Em xem lại số của đĩa A: ngày 2 là ${got.A[2]}, ngày 3 vẫn là ${got.A[3]} (× 10⁵).`, `Em xem lại số của đĩa B: ngày 2 là ${got.B[2]}, ngày 3 là ${got.B[3]} (× 10⁵).`],
                e: `Đĩa A dừng ở ${got.A[3]} × 10⁵ tế bào. Đĩa B tăng từ ${got.B[2]} lên ${got.B[3]} × 10⁵, tức vẫn nhân đôi sau 24 giờ.`
              }, '🔎 Đọc đồ thị', () => { env.obs('Từ ngày 2 sang ngày 3', 'Đĩa A (3T3) không tăng nữa; đĩa B (3T12) vẫn tăng gấp đôi'); next(); });
            }
          });
          list.push({ run(next) { env.card({ kicker: '🔬 Nhìn ngang hai đĩa', pic: ccSideSvg(), text: 'Đĩa A: tế bào 3T3 phủ kín đáy thành một lớp rồi ngừng phân chia. Đĩa B: tế bào 3T12 không dừng lại khi đã kín đáy; chúng tiếp tục phân chia và chồng lên nhau thành nhiều lớp.', sub: 'Trong thí nghiệm của Todaro và Green (1963), dòng 3T3 dừng ở gần 10⁶ tế bào mỗi đĩa, còn dòng 3T12 mọc tiếp tới khoảng 7 × 10⁶ tế bào mỗi đĩa.', btn: 'Đã hiểu ➜' }, next); } });
          K.steps(api, env, list, () => { NL._zoom = null; env.finish('Đĩa A dừng lại khi kín đáy; đĩa B vẫn tăng'); });
        }
      },
      {
        n: 'Vạch vệt trống trên đĩa đã kín đáy', short: 'Vệt trống', label: 'Phần 3/3 · Vệt trống', say: 'Em dự đoán điều sẽ xảy ra ở mép vệt trống', hint: 'Chọn một phương án rồi bấm «Xác nhận dự đoán»',
        custom(api, g, env) {
          const ph = env.PH() > 1, S = ph ? 330 : 320, X0 = 8, Y0 = 40, W = X0 + S + 284, WIN = 360, G0 = 140, sd = 11 + Math.floor(Math.random() * 40), fC = fs(12.5);
          const base = ccCells(10, sd), FA = ccFrame(api, g, X0, Y0, S, CC.NA, CC.CA, 'C');
          // dòng chú thích dưới ảnh chỉ có trên máy tính; trên điện thoại bỏ đi để ảnh thị trường được to nhất
          if (!ph) api.text(g, X0 + S / 2, Y0 + S + 10 + fC * 0.8, 'Thị trường kính hiển vi soi ngược', fC, '#4A6A8A', 800);
          // Vệt trống (minh hoạ): dải dọc rộng G0 qua giữa thị trường. p = 0: vừa vạch; p = 1: đã kín (giống lúc chưa vạch). cut: đầu tip mới quệt tới tung độ này, phía dưới chưa bị cạo.
          const strip = c => Math.abs(c.x) < G0 / 2;
          const view = (p, cut) => {
            const G = G0 * (1 - p), stp = Math.round(p * 24), R = SC.rng(sd * 53 + stp * 17 + 3), div = [], whole = p >= 1 && cut === undefined;
            if (cut === undefined && p >= 0.45 && p <= 0.9) [[-1, -140], [1, -88], [-1, -28], [1, 34], [-1, 92], [1, 146]].forEach(q => div.push({ x: q[0] * (G / 2 + 17 + R() * 6), y: q[1] + (R() - 0.5) * 22, a: R() * Math.PI }));
            FA.set(ccDraw({
              pts: base, n: 10, seed: sd, win: WIN, px: 480, div, mode: 'sheet',
              hide: c => strip(c) && (cut !== undefined ? c.y < cut : (!whole && Math.abs(c.x) - G / 2 < 8)),
              // thân tế bào không vượt quá mép vệt trống (mép lùi dần vào giữa; mỗi tế bào lệch nhau vài micrômét cho mép vệt không thẳng tắp)
              clipTo: (c, poly) => {
                if (whole) return poly;
                if (cut !== undefined) { if (strip(c)) return ccClip(poly, 0, cut - 3, 0, -1); if (c.y > cut + 14) return poly; }
                const sg = c.x < 0 ? -1 : 1; return ccClip(poly, sg * (G / 2 - 5 + (c.r - 0.5) * 12), 0, -sg, 0);
              }
            }));
          };
          view(1); FA.tag('Ngày 3 · tế bào đã kín đáy');
          env.fit(ccExt(0, Y0 - 12 - fs(15), W, ph ? Y0 + S + 6 : Y0 + S + 10 + fC + 6, ph), 'full');
          let tipCap = null, guess = '', last = -1;
          const tip = env.item(X0 + S + 110, Y0 + 170, d => { tipCap = ccTip(api, d); }, 1.22); tip.style.display = 'none';
          const film = (lab, say, p0, h0) => ({ run(next) { last = -1; next(); } , _w: { wait: { label: lab, total: 86400, unit: 'giờ', ms: 4200, at: [X0 + S + 146, Y0 + S / 2], say, tick(k) { const s = Math.round(k * 12); if (s === last) return; last = s; view(p0 + s / 24); FA.tag(`${h0 + s * 2} giờ sau khi vạch`); } } } });
          const f1 = film('Ngày thứ nhất', 'Chờ 24 giờ: em xem vệt trống qua phim tua nhanh', 0, 0), f2 = film('Ngày thứ hai', 'Chờ thêm 24 giờ: em xem tiếp phim tua nhanh', 0.5, 24);
          K.steps(api, env, [
            {
              run(next) {
                NL.learn.ask({
                  predict: true, q: 'Em sắp vạch một đường qua lớp tế bào 3T3 đã kín đáy, để lại một vệt trống. Em dự đoán: tế bào ở mép vệt trống sẽ làm gì?',
                  options: [{ t: 'Di chuyển vào vệt trống và phân chia trở lại' }, { t: 'Vẫn đứng yên vì chúng đã ngừng phân chia từ trước' }, { t: 'Chết dần từ mép vệt trống lan vào phía trong' }, { t: 'Chồng lên nhau thành nhiều lớp ở hai mép vệt' }]
                }, r => { guess = r.answer; env.obs('Dự đoán trước khi vạch', guess); tip.style.display = ''; next(); });
              }
            },
            {
              drag: tip, to: [X0 + S / 2, Y0 + S / 2], r: 120, snap: [X0 + S / 2, Y0 + 6], say: 'Kéo đầu tip vạch một đường qua lớp tế bào', hint: 'Kéo đầu tip đang sáng thả vào giữa ảnh thị trường', run(next, d) {
                // đầu tip quệt từ trên xuống dưới, cạo sạch tế bào trong một dải dọc
                const t0 = performance.now(), ms = 1300; let stp = -1; NL.audio.play('click'); if (tipCap) tipCap.style.display = 'none';
                api.loop((dt, now) => {
                  const k = Math.max(0, Math.min(1, (now - t0) / ms)); d._hx = X0 + S / 2; d._hy = Y0 + 6 + (S - 12) * k; api.place(d, env.F.X(d._hx), env.F.Y(d._hy));
                  const s = Math.round(k * 12); if (s !== stp) { stp = s; view(0, -WIN / 2 + WIN * (6 + (S - 12) * k) / S); }
                  if (k >= 1) { view(0); FA.tag('Vừa vạch xong'); NL.audio.play('pop'); d.style.display = 'none'; api.wait(0.9, next); return false; }
                });
              }
            },
            f1, f1._w,
            {
              run(next) {
                view(0.5); FA.tag('24 giờ sau khi vạch'); env.refit('panel', true);
                env.say('Em quan sát thị trường rồi trả lời câu hỏi'); env.hint('Tế bào đang phân chia co tròn lại, sáng màu và nằm thành từng đôi. Em tìm xem chúng nằm ở đâu');
                env.ask({
                  q: 'Tế bào đang phân chia co tròn, sáng màu, nằm thành từng đôi. Sau 24 giờ, chúng nằm ở đâu?', a: 0,
                  o: ['Chỉ ở mép vệt trống', 'Rải đều khắp thị trường', 'Chỉ ở xa vệt trống', 'Không thấy tế bào nào đang phân chia'],
                  whys: ['', 'Em nhìn lại hai vùng ở xa vệt trống: ở đó không có đôi tế bào tròn, sáng màu nào.', 'Em nhìn lại: các đôi tế bào tròn, sáng màu đều nằm sát hai mép vệt trống.', 'Em nhìn sát hai mép vệt trống: có những đôi tế bào tròn, sáng màu.'],
                  e: 'Chỉ những tế bào ở mép vệt trống, nơi còn chỗ trống bên cạnh, mới phân chia trở lại. Tế bào ở xa vệt trống vẫn bị các tế bào khác vây kín mọi phía nên vẫn dừng.'
                }, '🔎 Quan sát', () => { env.obs('24 giờ sau khi vạch', 'Vệt trống hẹp lại vì tế bào ở hai mép di vào chỗ trống; chỉ ở mép vệt mới có tế bào đang phân chia'); env.refit('full', true); next(); });
              }
            },
            f2, f2._w,
            {
              run(next) {
                view(1); FA.tag('48 giờ sau khi vạch · đã kín');
                env.card({ kicker: '🔎 So với dự đoán của em', text: `Em đã dự đoán: «${guess}». Kết quả: tế bào ở hai mép vệt trống đã di vào chỗ trống và phân chia trở lại; khi vệt trống kín, chúng lại dừng.`, sub: 'Trong mô phỏng này, vệt trống kín sau 2 ngày (số minh hoạ).', btn: 'Tiếp ➜' }, next);
              }
            },
            {
              run(next) {
                env.refit('panel', true); env.say('Từ cả bài, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                env.ask({
                  q: 'Từ cả bài, tế bào 3T3 ngừng phân chia khi nào?', a: 0,
                  o: ['Khi đã chạm vào các tế bào khác ở mọi phía', 'Khi đã phân chia đủ một số lần nhất định', 'Khi môi trường nuôi đã hết chất dinh dưỡng', 'Khi đã ở trong tủ ấm đủ hai ngày'],
                  whys: ['', 'Sau khi vạch, chính những tế bào đã dừng ấy lại phân chia tiếp ở mép vệt trống: chúng chưa hề «hết lượt» phân chia.', 'Sau khi vạch, tế bào ở mép vệt trống vẫn phân chia trong cùng đĩa, cùng môi trường ấy, còn tế bào ở xa vệt thì không.', 'Ở ngày 4 và ngày 5, tế bào ở mép vệt trống vẫn phân chia: thời gian trong tủ ấm không phải là thứ làm chúng dừng.'],
                  e: 'Tế bào 3T3 phân chia khi bên cạnh còn chỗ trống và dừng khi đã bị các tế bào khác vây kín. Vệt trống cho thấy điều đó: chỉ tế bào ở mép vệt mới chia trở lại, và chúng lại dừng khi vệt đã kín.'
                }, '🧠 Kết luận', () => { env.concl('Tế bào 3T3 ngừng phân chia khi đã chạm vào các tế bào khác ở mọi phía, và chia trở lại khi bên cạnh có chỗ trống'); next(); });
              }
            },
            { run(next) { env.card({ kicker: '🔬 Ức chế tiếp xúc', text: 'Tế bào bình thường ngừng phân chia khi đã phủ kín bề mặt và chạm vào nhau ở mọi phía: hiện tượng này gọi là ức chế tiếp xúc. Khi có chỗ trống, như ở một vết xước, tế bào ở mép lại di chuyển và phân chia cho tới khi kín rồi dừng.', sub: 'Dòng 3T12 đã mất ức chế tiếp xúc nên cứ phân chia và chồng thành nhiều lớp. Nhiều loại tế bào ung thư cũng mất khả năng dừng lại này.', btn: 'Đã hiểu ➜' }, next); } }
          ], () => env.finish('Em đã tìm ra lúc tế bào dừng và lúc chúng chia trở lại'));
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
  NL.QUIZ.TB32 = [
    { q: 'Vì sao dùng ống sinh tinh của châu chấu đực để quan sát giảm phân?', o: ['Vì trong ống có nhiều tế bào đang giảm phân để tạo tinh trùng', 'Vì tế bào trong ống sinh tinh không có nhân nên rất dễ nhuộm màu', 'Vì chỉ có châu chấu đực mới mang nhiễm sắc thể trong tế bào', 'Vì tế bào trong ống sinh tinh chỉ nguyên phân, không giảm phân'], a: 0, e: 'Ống sinh tinh là nơi tạo tinh trùng, nên trong ống có nhiều tế bào đang giảm phân ở các giai đoạn khác nhau. Chỉ một tiêu bản đã thấy được nhiều kì.', h: 'Ống sinh tinh là nơi tạo ra tinh trùng.' },
    { q: 'Dấu hiệu nào ở cuối bụng cho biết một con châu chấu là con đực?', o: ['Một tấm cong lên như cái gàu, tròn đầu, không có mấu nhọn', 'Hai đôi mấu nhọn ngắn dùng để đào đất và đẻ trứng', 'Một ống dài và thẳng, dài hơn cả phần bụng của con vật ấy', 'Hai sợi râu dài mọc ra từ đốt bụng cuối cùng'], a: 0, e: 'Cuối bụng châu chấu đực là một tấm cong lên, tròn đầu, che cơ quan sinh dục từ phía dưới. Con cái có máng đẻ trứng gồm các mấu nhọn ngắn, dùng để đào đất và đẻ trứng.', h: 'Các mấu nhọn ở cuối bụng là máng đẻ trứng của con cái.' },
    { q: 'Ngâm ống sinh tinh trong dung dịch KCl nhược trương có tác dụng gì?', o: ['Làm tế bào trương lên, nhiễm sắc thể tản ra, ít chồng lên nhau', 'Làm nhiễm sắc thể bắt màu đỏ đậm để dễ nhìn dưới kính hiển vi', 'Làm tế bào co nhỏ lại để dễ ép thành một lớp mỏng trên lam', 'Làm tế bào dừng lại ở đúng một kì của quá trình giảm phân'], a: 0, e: 'Dung dịch nhược trương có nồng độ chất tan thấp hơn trong tế bào, nên nước đi vào làm tế bào trương lên. Nhờ vậy các nhiễm sắc thể tản ra, ít chồng lên nhau, dễ quan sát và dễ đếm.', h: 'Trong dung dịch nhược trương, nước đi vào tế bào.' },
    { q: 'Vì sao phải gỡ sạch mỡ vàng bám quanh ống sinh tinh trước khi làm tiêu bản?', o: ['Để mỡ không che mất tế bào khi soi dưới kính', 'Để mỡ không làm tế bào tiếp tục phân chia', 'Để thuốc nhuộm không làm mỡ đổi sang màu đỏ đậm', 'Để ống sinh tinh nổi lên mặt dung dịch KCl'], a: 0, e: 'Mỡ bám quanh ống sinh tinh nếu còn lại trên lam sẽ che mất tế bào, làm khó nhìn nhiễm sắc thể. Vì vậy cần gỡ sạch mỡ trước khi cố định và nhuộm.', h: 'Thứ gì nằm đè lên tế bào thì cản việc quan sát tế bào.' },
    { q: 'Trong tiêu bản ép ống sinh tinh, acetocarmine 2% được dùng để làm gì?', o: ['Nhuộm nhiễm sắc thể để nhìn rõ dưới kính', 'Làm mềm mô để các tế bào dễ tách rời', 'Làm tế bào trương lên trước khi đem ép', 'Cố định tế bào trong khoảng 24 giờ'], a: 0, e: 'Acetocarmine là thuốc nhuộm: nhiễm sắc thể bắt màu đỏ đậm nên nổi rõ. Làm mềm mô là việc của giọt acid acetic đặc; cố định tế bào là việc của dung dịch Carnoy.', h: 'Sau khi nhỏ dung dịch này, mẫu chuyển sang màu đỏ.' },
    { q: 'Dấu hiệu nào phân biệt kì giữa I của giảm phân với kì giữa của nguyên phân?', o: ['Các cặp nhiễm sắc thể bắt đôi xếp ở giữa tế bào, thành hai hàng', 'Từng nhiễm sắc thể đứng riêng, xếp thành một hàng ở giữa tế bào', 'Nhiễm sắc thể đã tách thành hai nhóm nằm ở hai cực của tế bào', 'Nhiễm sắc thể còn là những sợi rối nằm trong nhân của tế bào'], a: 0, e: 'Ở kì giữa I, hai chiếc của mỗi cặp tương đồng bắt đôi với nhau rồi cả cặp xếp ở giữa tế bào, nên thấy hai hàng. Ở kì giữa của nguyên phân, mỗi nhiễm sắc thể đứng riêng và tất cả xếp thành một hàng.', h: 'Ở kì giữa I, nhiễm sắc thể đứng theo từng cặp.' },
    { q: 'Thứ tự nào đúng với diễn biến của giảm phân?', o: ['Kì đầu I → kì giữa I → kì sau I → kì giữa II → kì sau II → tinh tử', 'Kì đầu I → kì giữa II → kì sau I → kì giữa I → kì sau II → tinh tử', 'Kì giữa I → kì đầu I → kì sau I → kì sau II → kì giữa II → tinh tử', 'Kì đầu I → kì sau I → kì giữa I → kì giữa II → kì sau II → tinh tử'], a: 0, e: 'Giảm phân gồm hai lần phân bào nối tiếp nhau: lần I (kì đầu I, kì giữa I, kì sau I) rồi lần II (kì giữa II, kì sau II), kết thúc bằng các tinh tử. Trong mỗi lần, kì giữa luôn đứng trước kì sau.', h: 'Lần phân bào I xong mới tới lần phân bào II; trong mỗi lần, kì giữa đứng trước kì sau.' },
    { q: 'Một tế bào của châu chấu đực Oxya chinensis ở kì giữa I có 11 cặp nhiễm sắc thể bắt đôi và 1 chiếc đứng lẻ. Tế bào đó có bao nhiêu nhiễm sắc thể?', o: ['23', '11', '12', '24'], a: 0, e: '11 cặp gồm 11 × 2 = 22 chiếc, cộng 1 chiếc đứng lẻ là 23 nhiễm sắc thể.', h: 'Mỗi cặp bắt đôi gồm 2 nhiễm sắc thể.' },
    { q: 'Trong giảm phân, số nhiễm sắc thể của tế bào giảm đi một nửa sau lần phân bào nào?', o: ['Sau lần phân bào I, khi các cặp tương đồng tách nhau về hai cực', 'Sau lần phân bào II, khi hai bản của mỗi nhiễm sắc thể tách nhau', 'Sau mỗi lần phân bào, số nhiễm sắc thể lại giảm đi một nửa', 'Không lần nào: số nhiễm sắc thể giữ nguyên tới khi thành tinh trùng'], a: 0, e: 'Ở kì sau I, hai chiếc của mỗi cặp tương đồng tách nhau về hai cực, nên mỗi tế bào con chỉ nhận một chiếc của mỗi cặp: số nhiễm sắc thể giảm một nửa ngay sau lần phân bào I. Lần phân bào II chỉ tách hai bản của mỗi nhiễm sắc thể kép.', h: 'Em nhớ lại hai lần đếm: 23 chiếc ở kì giữa I, 12 hoặc 11 chiếc ở kì giữa II.' },
    { q: 'Vì sao ở châu chấu đực Oxya chinensis, hai tế bào sinh ra sau lần phân bào I có 12 và 11 nhiễm sắc thể?', o: ['Vì nhiễm sắc thể X không có chiếc bắt cặp nên đi nguyên về một cực', 'Vì một nhiễm sắc thể đã bị mất đi trong lúc làm tiêu bản', 'Vì một cặp tương đồng không tách nhau mà đi cùng về một cực', 'Vì tế bào có 12 chiếc đã nhân đôi thêm một nhiễm sắc thể'], a: 0, e: 'Con đực có 23 nhiễm sắc thể: 11 cặp tương đồng và một nhiễm sắc thể X không có chiếc bắt cặp. Ở lần phân bào I, mỗi cặp tách đôi về hai cực, còn X đi nguyên về một cực: một tế bào nhận 11 + 1 = 12 chiếc, tế bào kia nhận 11 chiếc.', h: 'Con đực của loài này có 11 cặp nhiễm sắc thể và một chiếc X đứng lẻ.' }
  ];
  NL.QUIZ.TB34 = [
    { q: 'Ức chế tiếp xúc ở tế bào là hiện tượng gì?', o: ['Tế bào ngừng phân chia khi đã chạm nhau ở mọi phía', 'Tế bào ngừng phân chia khi môi trường hết chất dinh dưỡng', 'Tế bào chết dần khi bị các tế bào xung quanh chèn ép', 'Tế bào phân chia nhanh hơn khi chạm vào tế bào bên cạnh'], a: 0, e: 'Tế bào bình thường phân chia tới khi phủ kín bề mặt thành một lớp. Khi đã bị các tế bào khác vây kín ở mọi phía, chúng ngừng phân chia: đó là ức chế tiếp xúc.', h: 'Đĩa 3T3 dừng lại đúng lúc tế bào đã phủ kín đáy đĩa.' },
    { q: 'Vì sao hai đĩa nuôi phải được gieo cùng một số tế bào?', o: ['Để sự khác nhau về sau chỉ do dòng tế bào gây ra', 'Để hai đĩa dùng hết môi trường nuôi cùng một lúc', 'Để tế bào ở hai đĩa bám vào đáy đĩa nhanh như nhau', 'Để đếm tế bào ở hai đĩa cho nhanh và đỡ nhầm hơn'], a: 0, e: 'Muốn biết dòng tế bào có ảnh hưởng hay không thì hai đĩa chỉ được khác nhau ở dòng tế bào. Số tế bào gieo, môi trường nuôi và tủ ấm đều phải giống nhau.', h: 'Trong một thí nghiệm so sánh, hai đĩa chỉ được khác nhau ở một yếu tố.' },
    { q: 'Mỗi tế bào đếm được trong ô ứng với 10⁵ tế bào trên cả đĩa. Đếm được 6 tế bào trong ô thì cả đĩa có khoảng bao nhiêu tế bào?', o: ['6 × 10⁵ tế bào', '6 × 10⁴ tế bào', '6 × 10⁶ tế bào', '1 × 10⁵ tế bào'], a: 0, e: 'Mỗi tế bào trong ô ứng với 10⁵ tế bào trên cả đĩa, nên 6 tế bào trong ô ứng với 6 × 10⁵ tế bào.', h: 'Lấy số tế bào đếm được trong ô nhân với 10⁵.' },
    { q: 'Gieo 3 × 10⁵ tế bào vào đĩa; số tế bào tăng gấp đôi sau mỗi 24 giờ và chưa dừng. Sau 2 ngày, đĩa có bao nhiêu tế bào?', o: ['12 × 10⁵ tế bào', '6 × 10⁵ tế bào', '9 × 10⁵ tế bào', '24 × 10⁵ tế bào'], a: 0, e: 'Sau ngày thứ nhất: 3 × 2 = 6 (× 10⁵ tế bào). Sau ngày thứ hai: 6 × 2 = 12 (× 10⁵ tế bào).', h: 'Mỗi ngày số tế bào tăng gấp đôi: nhân với 2 hai lần.' },
    { q: 'Số tế bào của đĩa 3T3 ở ngày 2 và ở ngày 3 bằng nhau. Điều đó cho biết gì?', o: ['Tế bào 3T3 đã ngừng phân chia khi kín đáy đĩa', 'Tế bào 3T3 vẫn phân chia nhưng chậm hơn trước', 'Một nửa số tế bào 3T3 đã chết trong ngày thứ ba', 'Tế bào 3T3 chia nhanh gấp đôi so với ngày đầu'], a: 0, e: 'Số tế bào không đổi nghĩa là không có thêm tế bào mới: tế bào 3T3 đã ngừng phân chia. Lúc đó chúng đã phủ kín đáy đĩa thành một lớp.', h: 'Nếu tế bào còn phân chia thì số tế bào phải tăng.' },
    { q: 'Khi đã kín đáy đĩa, tế bào dòng 3T12 khác tế bào dòng 3T3 ở điểm nào?', o: ['Vẫn tiếp tục phân chia và chồng lên nhau thành nhiều lớp', 'Ngừng phân chia sớm hơn và chỉ phủ được một nửa đáy đĩa', 'Ngừng phân chia cùng lúc nhưng có kích thước lớn hơn hẳn', 'Tách khỏi đáy đĩa rồi trôi lơ lửng trong môi trường nuôi'], a: 0, e: 'Dòng 3T12 đã mất ức chế tiếp xúc: kín đáy rồi chúng vẫn phân chia, nên số tế bào tiếp tục tăng và tế bào chồng lên nhau. Dòng 3T3 thì dừng lại ở một lớp.', h: 'Từ ngày 2 sang ngày 3, số tế bào của đĩa 3T12 còn tăng hay đã đứng yên?' },
    { q: 'Vạch một vệt trống qua lớp tế bào 3T3 đã kín đáy. Sau 24 giờ, tế bào đang phân chia nằm ở đâu?', o: ['Ở hai mép vệt trống', 'Ở khắp nơi trong đĩa', 'Ở xa vệt trống nhất', 'Không ở nơi nào cả'], a: 0, e: 'Chỉ những tế bào ở mép vệt trống mới có chỗ trống bên cạnh, nên chỉ chúng di chuyển và phân chia trở lại.', h: 'Tìm nơi tế bào không còn bị vây kín ở mọi phía.' },
    { q: 'Vì sao tế bào 3T3 ở xa vệt trống không phân chia trở lại?', o: ['Vì chúng vẫn bị các tế bào khác vây kín ở mọi phía', 'Vì ở xa vệt trống thì môi trường nuôi nghèo dinh dưỡng hơn', 'Vì chúng đã già và không còn khả năng phân chia nữa', 'Vì chúng nằm xa đầu tip nên không bị kích thích'], a: 0, e: 'Tế bào ở xa vệt trống vẫn chạm vào các tế bào khác ở mọi phía nên vẫn bị ức chế tiếp xúc. Chúng ở cùng đĩa, cùng môi trường với tế bào ở mép vệt; cũng loại tế bào ấy, khi nằm ở mép vệt thì vẫn phân chia được.', h: 'Quanh tế bào ở mép vệt có chỗ trống. Quanh tế bào ở xa vệt thì sao?' },
    { q: 'Khi vệt trống đã được lấp kín, các tế bào 3T3 ở đó làm gì?', o: ['Ngừng phân chia trở lại vì đã chạm nhau ở mọi phía', 'Tiếp tục phân chia và chồng lên nhau thành nhiều lớp', 'Di chuyển sang nơi khác để tìm một chỗ trống mới', 'Tách khỏi đáy đĩa vì không còn đủ chỗ để bám nữa'], a: 0, e: 'Khi vệt trống đã kín, tế bào lại bị vây kín ở mọi phía nên lại ngừng phân chia. Lớp tế bào 3T3 vẫn chỉ có một lớp.', h: 'Tế bào 3T3 còn ức chế tiếp xúc. Khi hết chỗ trống thì điều gì lặp lại?' },
    { q: 'Nhiều loại tế bào ung thư giống dòng 3T12 ở điểm nào?', o: ['Mất ức chế tiếp xúc nên vẫn phân chia khi đã chạm nhau', 'Ngừng phân chia ngay khi vừa chạm vào một tế bào khác', 'Chỉ phân chia được khi có một vệt trống ở bên cạnh', 'Luôn giữ nguyên một lớp tế bào dù được nuôi rất lâu'], a: 0, e: 'Nhiều loại tế bào ung thư không còn dừng lại khi đã chạm vào các tế bào khác: chúng tiếp tục phân chia và chồng lên nhau, giống dòng 3T12.', h: 'Dòng 3T12 có dừng lại khi đã kín đáy đĩa không?' }
  ];
})();
