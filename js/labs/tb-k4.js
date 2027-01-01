// Lab Tế bào học · Khu 4 «Công nghệ tế bào». Gói này chỉ nạp khi học sinh mở một bài của khu (khai trong js/labs/manifest.js).
// Dựng theo bản kịch bản «Nhà Láp – Kịch bản thí nghiệm và mô hình 3D của 7 lab tầng Sinh học», tab «TN · Tế bào học», Khu 4.
// Bốn bài của khu ngoài đời cần phòng thí nghiệm chuyên sâu nên trên web đều là MÔ PHỎNG và ghi rõ như vậy; học sinh vẫn tự tay làm từng thao tác chính.
// Nguồn của từng bài và mức đã đọc: sổ nguồn Khu 4 của Lab Tế bào học trong Project.
(function () {
  const K = NL.bk, SC = NL.scope, A = NL.art, fs = NL.hs.fs, vn = NL.hs.vn, shuffle = NL.hs.shuffle;
  const INK = NL.scn.INK;
  const D = NL.scn.def('tb');

  // =====================================================================================================
  // TB41 · NHÂN BẢN VÔ TÍNH (MÔ PHỎNG vi thao tác chuyển nhân · Phần 1: ếch Xenopus laevis · Phần 2: cừu Dolly)
  // Nguồn phần ếch. Gurdon, bài giảng Nobel 2012, bản đăng lại Rambam Maimonides Med J 2015; 6(3): e0023, doi 10.5041/RMMJ.10208 (PMC4524396, đọc qua bản tóm tắt tự động):
  //   trứng Xenopus được chiếu tia tử ngoại vào cực động vật để phá huỷ nhiễm sắc thể của trứng; nhân được đưa vào bằng vi ống hút; một dòng vô tính ếch đực bạch tạng sinh ra từ nhân của
  //   tế bào phôi bạch tạng chuyển vào trứng đã bỏ nhân của ếch cái kiểu dại (hình 6 của bài giảng); Xenopus tới phôi nang sau 8 giờ; nhân tế bào ruột của nòng nọc đang ăn: 1,5% số lần
  //   chuyển nhân cho nòng nọc hoàn toàn bình thường, lớn thành ếch hữu thụ. Gurdon & Byrne 2003, PNAS 100(14): 8048–8052, doi 10.1073/pnas.1337135100 (đoạn trích trang PMC):
  //   Briggs & King thu được nòng nọc bình thường ở tới 40% số lần thử với nhân phôi nang (một bài khác của Gurdon, 2006, ghi 30%; chỉ thấy đoạn trích).
  //   Zahn và cs. 2022, Development 149(14): dev200356, doi 10.1242/dev.200356 (đọc toàn văn, theo PubMed): bán cầu động vật của trứng sẫm màu, bán cầu thực vật nhạt màu; ở 23 °C lần phân chia
  //   đầu khoảng 90 phút sau thụ tinh, bốn lần sau cách nhau 20–30 phút; chi trước nhú ra ở giai đoạn 58, khoảng ngày 44; giai đoạn 66 là ếch con đã tiêu hết đuôi.
  //   Shan và cs. 2023, J Anat 242(6): 1051, doi 10.1111/joa.13835 (tóm tắt, theo PubMed): ở 23 °C phôi bạch tạng phát triển nhanh như phôi kiểu dại, qua 66 giai đoạn trong khoảng 58 ngày.
  // Nguồn phần cừu. Wilmut, Schnieke, McWhir, Kind & Campbell 1997, Nature 385: 810–813, doi 10.1038/385810a0 (bản chép lại toàn văn, đọc qua bản tóm tắt tự động; bản đính chính Nature 386: 200 chưa mở):
  //   tế bào tuyến vú của cừu cái Finn Dorset 6 tuổi; noãn bào và cừu nhận phôi giống Scottish Blackface; huyết thanh hạ từ 10% xuống 0,5% trong 5 ngày (G0); dung hợp và hoạt hoá bằng cùng các
  //   xung điện; nuôi 6 ngày trong ống dẫn trứng cừu đã thắt; 277 cặp dung hợp → thu lại 247 → 29 phôi dâu hoặc phôi nang → cấy vào 13 cừu cái → 1 cừu mang thai → 1 cừu con (148 ngày, 6,6 kg).
  //   ĐH Edinburgh «The Life of Dolly»: Finn Dorset mặt trắng; cừu cho trứng và cừu mang thai hộ là Scottish Blackface mặt đen; Dolly sinh 5/7/1996, mặt trắng.
  //   Hiệp hội cừu Blackface (scottish-blackface.co.uk): cừu Blackface nào cũng có sừng; mặt và chân đen hoặc đen trắng. Evans và cs. 1999, Nat Genet 23: 90–93, doi 10.1038/12696 (tóm tắt, theo PubMed):
  //   DNA ti thể của Dolly đến hoàn toàn từ noãn bào nhận. Cách bỏ nhân và đặt tế bào (bài 1997 không ghi): Campbell 2002, J Anat 200(3): 267–275, doi 10.1046/j.1469-7580.2002.00035.x (hút một ít
  //   tế bào chất ngay dưới thể cực thứ nhất; kiểm bằng thuốc nhuộm DNA huỳnh quang); Lee & Maalouf, «Nuclear Transfer in Ruminants» (bơm cả tế bào cho nhân vào khe dưới màng trong suốt;
  //   xung điện một chiều giữa hai điện cực).
  // SỐ TÍNH: 1 : 277 ≈ 0,36%, làm tròn «khoảng 0,4%». SỐ MINH HOẠ: hình dạng mọi con vật, tế bào, dụng cụ; nhịp phân chia của phôi trong phim tua nhanh; hình phôi cừu theo từng ngày.
  // =====================================================================================================
  const NB = { L: 205, T: 40, W: 440, H: 344, X: 425, Y: 212, INK: '#1F4E79', GL: '#7FA6C4', DNA: '#4B3FA8' };
  let nbUid = 0;
  const nbGrad = (api, p, kind, stops, at) => {
    const id = 'nbg' + (++nbUid), gr = api.el(kind === 'l' ? 'linearGradient' : 'radialGradient', Object.assign({ id }, at || {}), p);
    stops.forEach(s => api.el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] === undefined ? 1 : s[2] }, gr));
    return `url(#${id})`;
  };
  const nbSc = (api, g, s) => { if (s && s !== 1) { g._extra = ` scale(${s})`; api.place(g); } return g; };
  // Khung bao của cảnh: trên máy tính chừa thêm phía trên để lời dẫn hai dòng không chạm khung thị trường
  const nbExt = (ph, x1, bot) => [0, ph ? 26 : 0, x1 || 900, bot || 400];
  // chạy một giá trị e từ 0 tới 1 trong ms mili giây (êm ở hai đầu); f(e) vẽ lại, xong thì gọi cb
  function nbTween(api, ms, f, cb) {
    const t0 = performance.now();
    api.loop((dt, now) => { const k = Math.max(0, Math.min(1, (now - t0) / ms)); f(k * k * (3 - 2 * k), k); if (k >= 1) { if (cb) cb(); return false; } });
  }
  // nhãn tên dưới một đồ vật kéo được; ẩn nhãn khi đồ vật rời kệ (capShow(d, false)) để chữ không đè lên hình khác
  const nbCap = (api, d, name, dy) => { d._cap = api.g(d, 0, 0); K.art.cap(api, d._cap, name, dy); };
  const capShow = (d, on) => { if (d && d._cap) d._cap.style.display = on ? '' : 'none'; };

  // ---------- ếch Xenopus nhìn từ trên xuống; alb = thể bạch tạng ----------
  function nbFrog(api, p, x, y, s, alb) {
    const g = nbSc(api, api.g(p, x, y), s), e = (t, a) => api.el(t, a, g);
    const C = alb ? { b: '#F8E8D2', d: '#EBD0B2', l: '#FFF8EC', st: '#C39C78', eye: '#E0564E', pup: '#9A241E', web: '#FBEFE0' }
      : { b: '#6F7E3E', d: '#4C5927', l: '#96A65C', st: '#38431E', eye: '#D9B53A', pup: '#1C2110', web: '#8E9C58' };
    e('ellipse', { cx: 3, cy: 12, rx: 50, ry: 58, fill: 'rgba(40,50,60,.12)' });
    [-1, 1].forEach(sg => {
      // chân sau: đùi, ống chân gập lại, bàn chân có màng bơi
      e('path', { d: `M${sg * 18} 26 C${sg * 44} 14 ${sg * 64} 28 ${sg * 62} 46 C${sg * 50} 56 ${sg * 30} 50 ${sg * 18} 40 Z`, fill: C.b, stroke: C.st, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
      e('path', { d: `M${sg * 62} 46 C${sg * 68} 62 ${sg * 56} 74 ${sg * 40} 74 C${sg * 36} 66 ${sg * 44} 58 ${sg * 52} 50 Z`, fill: C.b, stroke: C.st, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
      e('path', { d: `M${sg * 40} 72 L${sg * 68} 82 L${sg * 62} 94 L${sg * 50} 99 L${sg * 38} 95 L${sg * 31} 85 Z`, fill: C.web, stroke: C.st, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
      [[68, 82], [62, 94], [50, 99], [38, 95]].forEach(q => e('line', { x1: sg * 40, y1: 73, x2: sg * q[0], y2: q[1], stroke: C.st, 'stroke-width': 1.2, 'stroke-linecap': 'round' }));
      // chân trước nhỏ, chĩa về phía trước
      e('path', { d: `M${sg * 22} -24 Q${sg * 40} -32 ${sg * 44} -50`, fill: 'none', stroke: C.st, 'stroke-width': 8.4, 'stroke-linecap': 'round' });
      e('path', { d: `M${sg * 22} -24 Q${sg * 40} -32 ${sg * 44} -50`, fill: 'none', stroke: C.b, 'stroke-width': 5.4, 'stroke-linecap': 'round' });
      [-7, -2, 3, 8].forEach(a => e('line', { x1: sg * 44, y1: -50, x2: sg * (44 + a), y2: -62 + Math.abs(a - 0.5) * 0.5, stroke: C.st, 'stroke-width': 1.5, 'stroke-linecap': 'round' }));
    });
    // thân liền đầu
    e('path', { d: 'M0 -66 C15 -66 24 -54 25 -41 C35 -26 38 0 33 24 C28 44 14 52 0 52 C-14 52 -28 44 -33 24 C-38 0 -35 -26 -25 -41 C-24 -54 -15 -66 0 -66 Z', fill: C.b, stroke: C.st, 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-14 -50 C-24 -30 -26 0 -20 26 C-12 20 -8 -20 -6 -52 Z', fill: C.l, opacity: .4 });
    [[11, -8, 7, 5], [-13, 20, 6, 4.5], [13, 26, 8, 5.5], [-3, 38, 6, 3.5], [-15, -18, 5, 3.5], [4, 8, 4.5, 3.2], [16, -28, 4, 3]].forEach(m => e('ellipse', { cx: m[0], cy: m[1], rx: m[2], ry: m[3], fill: C.d, opacity: alb ? .55 : .8 }));
    [-1, 1].forEach(sg => { e('circle', { cx: sg * 11.5, cy: -50, r: 6.2, fill: C.eye, stroke: C.st, 'stroke-width': 1.4 }); e('circle', { cx: sg * 11.5, cy: -50, r: 2.7, fill: C.pup }); e('circle', { cx: sg * 11.5 - 1.6, cy: -51.8, r: 1.1, fill: '#FFFFFF', opacity: .85 }); });
    [-1, 1].forEach(sg => e('circle', { cx: sg * 4, cy: -61, r: 1.2, fill: C.st }));
    return g;
  }
  // ---------- nòng nọc bạch tạng nhìn ngang (đầu ở bên trái); legs: 0 chưa có chân · 1 có chân sau · 2 có cả chân trước ----------
  function nbTadpole(api, p, x, y, s, legs) {
    const g = nbSc(api, api.g(p, x, y), s), e = (t, a) => api.el(t, a, g), st = '#C39C78', b = '#F8E8D2';
    e('path', { d: 'M18 0 C58 -30 112 -24 156 0 C112 22 58 30 18 0 Z', fill: 'rgba(246,230,206,.55)', stroke: 'rgba(195,156,120,.75)', 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
    e('path', { d: 'M16 -7 C60 -9 112 -4 152 0 C112 4 60 9 16 7 Z', fill: b, stroke: st, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
    if (legs >= 1) { e('path', { d: 'M20 10 Q30 26 44 22', fill: 'none', stroke: st, 'stroke-width': 7, 'stroke-linecap': 'round' }); e('path', { d: 'M20 10 Q30 26 44 22', fill: 'none', stroke: b, 'stroke-width': 4.4, 'stroke-linecap': 'round' }); [[50, 18], [51, 23], [49, 28]].forEach(q => e('line', { x1: 44, y1: 22, x2: q[0], y2: q[1], stroke: st, 'stroke-width': 1.3, 'stroke-linecap': 'round' })); }
    e('ellipse', { cx: 0, cy: 0, rx: 32, ry: 20, fill: b, stroke: st, 'stroke-width': 2 });
    e('ellipse', { cx: -6, cy: -7, rx: 15, ry: 6, fill: '#FFFDF6', opacity: .65 });
    if (legs >= 2) { e('path', { d: 'M-6 14 Q-2 26 -14 30', fill: 'none', stroke: st, 'stroke-width': 6, 'stroke-linecap': 'round' }); e('path', { d: 'M-6 14 Q-2 26 -14 30', fill: 'none', stroke: b, 'stroke-width': 3.6, 'stroke-linecap': 'round' }); [[-19, 28], [-19, 32], [-16, 35]].forEach(q => e('line', { x1: -14, y1: 30, x2: q[0], y2: q[1], stroke: st, 'stroke-width': 1.2, 'stroke-linecap': 'round' })); }
    e('circle', { cx: -17, cy: -5, r: 4, fill: '#E0564E', stroke: '#9A241E', 'stroke-width': 1 }); e('circle', { cx: -18, cy: -6.2, r: 1, fill: '#FFFFFF', opacity: .9 });
    e('path', { d: 'M-31 4 Q-27 7 -23 5', fill: 'none', stroke: st, 'stroke-width': 1.3, 'stroke-linecap': 'round' });
    return g;
  }
  // ---------- trứng ếch nhìn ngang: bán cầu động vật (trên) sẫm màu, bán cầu thực vật (dưới) nhạt màu; alb: trứng, phôi của ếch bạch tạng ----------
  function nbEgg(api, p, x, y, r, alb) {
    const g = api.g(p, x, y);
    const body = alb ? nbGrad(api, g, 'l', [[0, '#F3E1BC'], [0.55, '#F7EBCB'], [1, '#FBF4DE']], { x1: 0, y1: 0, x2: 0, y2: 1 })
      : nbGrad(api, g, 'l', [[0, '#3B2C20'], [0.42, '#5E4832'], [0.56, '#A78C60'], [0.68, '#EADCB1'], [1, '#F7EDCD']], { x1: 0, y1: 0, x2: 0, y2: 1 });
    const shade = nbGrad(api, g, 'r', [[0.6, '#000000', 0], [1, '#000000', alb ? 0.16 : 0.3]], { cx: '50%', cy: '50%', r: '50%' });
    const shine = nbGrad(api, g, 'r', [[0, '#FFFFFF', 0.5], [0.55, '#FFFFFF', 0.1], [1, '#FFFFFF', 0]], { cx: '33%', cy: '27%', r: '44%' });
    api.el('circle', { cx: 0, cy: 0, r, fill: body, stroke: alb ? '#C3A777' : '#2A1F17', 'stroke-width': Math.max(1, r * 0.022) }, g);
    api.el('circle', { cx: 0, cy: 0, r, fill: shade }, g);
    const lines = api.g(g, 0, 0);
    api.el('circle', { cx: 0, cy: 0, r, fill: shine, 'pointer-events': 'none' }, g);
    return { g, lines, r };
  }
  // rãnh phân cắt của phôi ếch (vẽ theo lối sơ đồ, nhìn chếch): stage 0 một tế bào · 1 hai · 2 bốn · 3 tám · 4 nhiều tế bào · 5 phôi nang
  function nbCleave(api, E, stage) {
    const r = E.r, L = E.lines; L.innerHTML = '';
    const put = d => { api.el('path', { d, fill: 'none', stroke: 'rgba(24,16,8,.5)', 'stroke-width': 3.2, 'stroke-linecap': 'round' }, L); api.el('path', { d, fill: 'none', stroke: 'rgba(242,230,198,.92)', 'stroke-width': 1.25, 'stroke-linecap': 'round' }, L); };
    // đoạn kinh tuyến lam (−1..1) nằm giữa hai vĩ độ y = a·r và y = b·r (mặc định: từ cực trên tới cực dưới)
    const mer = (lam, a, b) => { const t0 = Math.acos(-(a === undefined ? -1 : a)), t1 = Math.acos(-(b === undefined ? 1 : b)), pts = []; for (let i = 0; i <= 10; i++) { const t = t0 + (t1 - t0) * i / 10; pts.push([lam * r * Math.sin(t), -r * Math.cos(t)]); } put('M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L')); };
    const lat = v => { const y0 = v * r, x0 = Math.sqrt(Math.max(0, r * r - y0 * y0)); put(`M${(-x0).toFixed(1)} ${y0.toFixed(1)} A${x0.toFixed(1)} ${(x0 * 0.2).toFixed(1)} 0 0 0 ${x0.toFixed(1)} ${y0.toFixed(1)}`); };
    // các đai vĩ độ ys[j]..ys[j+1]; đai thứ j có các kinh tuyến sets[j] (so le giữa các đai)
    const bands = (ys, sets) => { for (let j = 0; j < ys.length - 1; j++) sets[j].forEach(v => mer(v, ys[j], ys[j + 1])); ys.slice(1, -1).forEach(lat); };
    if (stage === 1) mer(-0.32);
    else if (stage === 2) { mer(-0.32); mer(0.74); }
    else if (stage === 3) { mer(-0.32); mer(0.74); lat(-0.2); }
    else if (stage === 4) bands([-1, -0.6, -0.14, 0.36, 1], [[-0.32, 0.74], [-0.74, 0.16, 0.88], [-0.36, 0.5], [-0.62, 0.22]]);
    else if (stage >= 5) {
      bands([-1, -0.88, -0.74, -0.58, -0.42, -0.25, -0.08, 0.1], [[-0.5, 0.5], [-0.8, -0.3, 0.2, 0.7], [-0.9, -0.55, -0.15, 0.25, 0.6, 0.9], [-0.75, -0.4, -0.05, 0.3, 0.62, 0.86], [-0.92, -0.66, -0.38, -0.1, 0.18, 0.46, 0.72, 0.93], [-0.82, -0.52, -0.24, 0.04, 0.32, 0.6, 0.84], [-0.92, -0.68, -0.4, -0.12, 0.16, 0.44, 0.7, 0.92]]);
      lat(0.1); bands([0.1, 0.38, 0.66, 1], [[-0.8, -0.36, 0.08, 0.5, 0.86], [-0.58, -0.08, 0.4, 0.8], [-0.3, 0.42]]);
    }
  }

  // ---------- chân dung cừu nhìn thẳng. o = { face: 'w' | 'b', horn, tag: màu thẻ tai, blaze: vệt trắng trên mõm (cừu mặt đen) } ----------
  function nbSheep(api, p, x, y, s, o) {
    const g = nbSc(api, api.g(p, x, y), s), e = (t, a) => api.el(t, a, g), W = '#F6F2E7', WS = '#CBC2AA', blk = o.face === 'b';
    const F = blk ? { f: '#2B2B2E', s: '#0F0F11', inn: '#514648', nose: '#77707A', hi: 'rgba(255,255,255,.13)' } : { f: '#FCF8EF', s: '#BDB297', inn: '#F1C6BE', nose: '#C58781', hi: 'rgba(255,255,255,.7)' };
    const puff = (cx, cy, rx, ry, n, rr) => { for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n; e('circle', { cx: cx + Math.cos(a) * rx, cy: cy + Math.sin(a) * ry, r: rr, fill: W, stroke: WS, 'stroke-width': 1.6 }); } e('ellipse', { cx, cy, rx: rx + rr * 0.3, ry: ry + rr * 0.3, fill: W }); };
    puff(0, 38, 40, 18, 12, 13);                                              // lông cổ và vai
    [[-16, 34], [4, 42], [20, 32], [-4, 28]].forEach(q => e('path', { d: `M${q[0] - 6} ${q[1]} q6 -6 12 0`, fill: 'none', stroke: WS, 'stroke-width': 1.3, 'stroke-linecap': 'round' }));
    if (o.horn) [-1, 1].forEach(sg => {                                       // sừng cong ra sau rồi vòng xuống
      e('path', { d: `M${sg * 13} -27 C${sg * 34} -48 ${sg * 58} -30 ${sg * 50} -6 C${sg * 46} 4 ${sg * 36} 2 ${sg * 39} -7 C${sg * 44} -22 ${sg * 32} -30 ${sg * 17} -19 Z`, fill: '#DCCBA2', stroke: '#8F7C50', 'stroke-width': 1.7, 'stroke-linejoin': 'round' });
      [[25, -35, 29, -27], [36, -36, 37, -27], [46, -29, 42, -22], [50, -18, 43, -15]].forEach(q => e('line', { x1: sg * q[0], y1: q[1], x2: sg * q[2], y2: q[3], stroke: '#8F7C50', 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: .8 }));
    });
    [-1, 1].forEach(sg => {                                                   // tai
      e('path', { d: `M${sg * 17} -13 C${sg * 30} -23 ${sg * 47} -18 ${sg * 48} -9 C${sg * 40} -2 ${sg * 26} -3 ${sg * 17} -7 Z`, fill: F.f, stroke: F.s, 'stroke-width': 1.7, 'stroke-linejoin': 'round' });
      e('path', { d: `M${sg * 24} -12 C${sg * 32} -17 ${sg * 41} -14 ${sg * 42} -9 C${sg * 36} -6 ${sg * 29} -7 ${sg * 24} -9 Z`, fill: F.inn, opacity: .85 });
    });
    if (o.tag) e('rect', { x: 34, y: -9, width: 10, height: 12, rx: 2.4, fill: o.tag, stroke: '#FFFFFF', 'stroke-width': 1.3 });
    e('path', { d: 'M0 -31 C14 -31 22 -21 21 -6 C20 11 13 27 0 29 C-13 27 -20 11 -21 -6 C-22 -21 -14 -31 0 -31 Z', fill: F.f, stroke: F.s, 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-12 -20 C-17 -8 -15 8 -9 20 C-9 6 -9 -8 -6 -22 Z', fill: F.hi });
    if (blk && o.blaze) e('path', { d: 'M0 5 C6 7 8 16 6 22 C4 27 -4 27 -6 22 C-8 16 -6 7 0 5 Z', fill: '#EEE8DB' });
    [[-11, -30, 8], [0, -35, 9.5], [11, -30, 8], [-5, -27, 7], [6, -27, 7]].forEach(c => e('circle', { cx: c[0], cy: c[1], r: c[2], fill: W, stroke: WS, 'stroke-width': 1.5 }));   // chỏm lông trên đầu
    e('ellipse', { cx: 0, cy: -29.5, rx: 14, ry: 6.5, fill: W });
    [-1, 1].forEach(sg => {                                                   // mắt màu hổ phách, con ngươi nằm ngang
      e('ellipse', { cx: sg * 9.5, cy: -8, rx: 4, ry: 4.2, fill: '#D8A441', stroke: blk ? '#0B0B0C' : '#7A5A1E', 'stroke-width': 1 });
      e('rect', { x: sg * 9.5 - 2.7, y: -9.4, width: 5.4, height: 2.8, rx: 1.4, fill: '#1A1410' }); e('circle', { cx: sg * 9.5 - 1.4, cy: -9.6, r: 0.9, fill: '#FFFFFF', opacity: .9 });
    });
    const nz = blk && o.blaze ? '#8A7F84' : F.nose;
    e('path', { d: 'M-4.5 15 Q0 18.5 4.5 15 Q0 20.5 -4.5 15 Z', fill: nz, stroke: nz, 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M0 19 L0 22.5 M0 22.5 Q-4 25.5 -7 22.5 M0 22.5 Q4 25.5 7 22.5', fill: 'none', stroke: nz, 'stroke-width': 1.5, 'stroke-linecap': 'round' });
    return g;
  }

  // ---------- khung thị trường của kính: nền sáng, bo góc; hình bên trong bị cắt theo khung; tag(t): nhãn trạng thái ở góc trên trái ----------
  function nbField(api, p, low) {
    const x = NB.L, y = NB.T, w = NB.W, h = NB.H, id = 'nbclip' + (++nbUid), f = api.g(p, 0, 0);
    const cp = api.el('clipPath', { id }, f); api.el('rect', { x, y, width: w, height: h, rx: 18 }, cp);
    api.el('rect', { x: x - 6, y: y - 6, width: w + 12, height: h + 12, rx: 23, fill: '#33424F' }, f);
    const bg = nbGrad(api, f, 'r', [[0, '#FAFCFD'], [0.7, '#EAF1F5'], [1, '#D5E0E8']], { cx: '50%', cy: '48%', r: '72%' });
    api.el('rect', { x, y, width: w, height: h, rx: 18, fill: bg }, f);
    const inner = api.el('g', { 'clip-path': `url(#${id})` }, f), lay = api.g(inner, 0, 0), top = api.g(inner, 0, 0);
    const tf = fs(13), ty = low ? y + h - 21 - tf : y + 10, bgT = api.el('rect', { x: x + 10, y: ty, width: 10, height: tf + 11, rx: 8, fill: 'rgba(31,58,86,.9)' }, f), tx = api.text(f, x + 19, ty + 5.5 + tf * 0.8, '', tf, '#FFFFFF', 800);
    tx.setAttribute('text-anchor', 'start'); bgT.style.display = 'none';
    return { f, g: lay, top, tag(t) { tx.textContent = t || ''; bgT.style.display = t ? '' : 'none'; if (!t) return; let wd = t.length * tf * 0.56; try { wd = tx.getComputedTextLength() || wd; } catch (e) { /* chưa đo được thì dùng ước lượng */ } bgT.setAttribute('width', wd + 18); } };
  }
  // nhãn có đường chỉ trong thị trường: chữ ở (tx, ty), đường chỉ tới (px, py)
  function nbLabel(api, p, str, tx, ty, px, py, anchor) {
    const q = api.g(p, 0, 0), f = fs(12.5), lines = String(str).split('|');
    api.el('line', { x1: tx, y1: ty + (py > ty ? 4 + (lines.length - 1) * (f + 1) : -f * 0.9), x2: px, y2: py, stroke: '#33424F', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, q);
    api.el('circle', { cx: px, cy: py, r: 2.6, fill: '#33424F' }, q);
    lines.forEach((ln, i) => { const t = api.text(q, tx, ty + i * (f + 1), ln, f, '#22384D', 800); if (anchor) t.setAttribute('text-anchor', anchor); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke', 'rgba(250,252,253,.92)'); t.setAttribute('stroke-width', 3.4); });
    return q;
  }

  // ---------- noãn bào cừu (trứng chưa thụ tinh): màng trong suốt, khe quanh noãn, thể cực và bộ nhiễm sắc thể ngay dưới thể cực (phía 3 giờ) ----------
  function nbOocyte(api, p, x, y, R) {
    const g = api.g(p, x, y), e = (t, a, q) => api.el(t, a, q || g);
    const cyt = nbGrad(api, g, 'r', [[0, '#F8EDCF'], [0.72, '#ECDBAE'], [1, '#D8C189']], { cx: '42%', cy: '40%', r: '62%' });
    e('circle', { cx: 0, cy: 0, r: R + 15.5, fill: 'none', stroke: 'rgba(176,202,218,.8)', 'stroke-width': 11 });
    e('circle', { cx: 0, cy: 0, r: R + 21, fill: 'none', stroke: '#86A3B5', 'stroke-width': 1.5 }); e('circle', { cx: 0, cy: 0, r: R + 10, fill: 'none', stroke: '#97B1C2', 'stroke-width': 1.2 });
    const slit = e('path', { d: `M${R + 9} -5 L${R + 22} -6 L${R + 22} 6 L${R + 9} 5 Z`, fill: '#EEF4F7' }); slit.style.display = 'none';   // lỗ vi ống hút để lại trên màng trong suốt
    const cell = e('circle', { cx: 0, cy: 0, r: R, fill: cyt, stroke: '#A58C4B', 'stroke-width': 2 });
    const R0 = SC.rng(41), dots = api.g(g, 0, 0); for (let i = 0; i < 110; i++) { const a = R0() * 6.283, d = Math.sqrt(R0()) * (R - 8); e('circle', { cx: Math.cos(a) * d, cy: Math.sin(a) * d, r: 1 + R0() * 1.7, fill: 'rgba(150,120,60,.26)' }, dots); }
    const chr = api.g(g, R - 15, 0); [-9.6, -4.8, 0, 4.8, 9.6].forEach((v, i) => e('rect', { x: -3.4 + (i % 2) * 1.4, y: v - 1.7, width: 7, height: 3.4, rx: 1.7, fill: NB.DNA }, chr));
    const pb = api.g(g, R + 4, 0); e('circle', { cx: 0, cy: 0, r: 8, fill: '#F2E5BF', stroke: '#A58C4B', 'stroke-width': 1.5 }, pb); e('circle', { cx: 0.5, cy: 0, r: 3, fill: NB.DNA, opacity: .85 }, pb);
    e('ellipse', { cx: -R * 0.3, cy: -R * 0.38, rx: R * 0.36, ry: R * 0.2, fill: '#FFFFFF', opacity: .26, transform: `rotate(-24 ${-R * 0.3} ${-R * 0.38})` });
    return { g, R, cell, dots, chr, pb, slit };
  }
  // phôi cừu bên trong màng trong suốt: st 0 một tế bào (có nhân) · 1 hai · 2 bốn · 3 tám · 4 phôi dâu · 5 phôi nang
  function nbEmbryo(api, p, x, y, R, st) {
    const g = api.g(p, x, y), e = (t, a) => api.el(t, a, g), cf = '#EFDFB4', cs = '#A58C4B';
    e('circle', { cx: 0, cy: 0, r: R + 15.5, fill: 'none', stroke: 'rgba(176,202,218,.8)', 'stroke-width': st >= 5 ? 7 : 11 });
    e('circle', { cx: 0, cy: 0, r: R + (st >= 5 ? 19 : 21), fill: 'none', stroke: '#86A3B5', 'stroke-width': 1.5 }); e('circle', { cx: 0, cy: 0, r: R + (st >= 5 ? 12 : 10), fill: 'none', stroke: '#97B1C2', 'stroke-width': 1.2 });
    const cell = (cx, cy, r, nuc) => { e('circle', { cx, cy, r, fill: cf, stroke: cs, 'stroke-width': 1.8 }); e('ellipse', { cx: cx - r * 0.28, cy: cy - r * 0.32, rx: r * 0.36, ry: r * 0.2, fill: '#FFFFFF', opacity: .3 }); if (nuc !== false) { e('circle', { cx, cy, r: Math.max(3, r * 0.2), fill: '#9C8FE0', stroke: NB.DNA, 'stroke-width': 1.2 }); } };
    if (st <= 0) cell(0, 0, R);
    else if (st === 1) { cell(-R * 0.46, 0, R * 0.56); cell(R * 0.46, 0, R * 0.56); }
    else if (st === 2) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => cell(q[0] * R * 0.42, q[1] * R * 0.42, R * 0.46));
    else if (st === 3) { [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].forEach(q => cell(q[0] * R, q[1] * R, R * 0.38, false)); [[0, -0.44], [-0.44, 0], [0.44, 0], [0, 0.44]].forEach(q => cell(q[0] * R, q[1] * R, R * 0.4)); }
    else if (st === 4) { const R0 = SC.rng(7); for (let ring = 2; ring >= 0; ring--) { const n = [1, 7, 12][ring], rr = [0, 0.42, 0.74][ring] * R; for (let i = 0; i < n; i++) { const a = 6.283 * i / n + ring * 0.4; cell(Math.cos(a) * rr + (R0() - 0.5) * 3, Math.sin(a) * rr + (R0() - 0.5) * 3, R * 0.23, ring < 2); } } }
    else {
      e('circle', { cx: 0, cy: 0, r: R + 6, fill: '#F6F9FB', stroke: cs, 'stroke-width': 1.6 });                 // khoang phôi nang
      for (let i = 0; i < 26; i++) { const a = 6.283 * i / 26; e('ellipse', { cx: Math.cos(a) * (R + 1), cy: Math.sin(a) * (R + 1), rx: 11.5, ry: 5.6, fill: cf, stroke: cs, 'stroke-width': 1.3, transform: `rotate(${a * 180 / Math.PI + 90} ${Math.cos(a) * (R + 1)} ${Math.sin(a) * (R + 1)})` }); }
      const R0 = SC.rng(11); for (let i = 0; i < 13; i++) { const a = R0() * 6.283, d = Math.sqrt(R0()) * R * 0.34; cell(-R * 0.5 + Math.cos(a) * d, R * 0.16 + Math.sin(a) * d, R * 0.15, false); }   // khối tế bào bên trong
    }
    return g;
  }
  // ---------- dụng cụ trong thị trường ----------
  // Thân ống luôn được vẽ vừa tới mép khung: khung bao của cảnh (getBBox) tính cả phần hình đã bị cắt, nên không hình nào được thò ra ngoài khung thị trường.
  // ống hút giữ: nằm ngang ở độ cao y, thân đi từ mép trái của khung tới miệng ống (đã hơ tròn) ở x = xm; đổi xm bằng set(xm)
  function nbHold(api, p, y) {
    const g = api.g(p, 0, y), H = 25, x0 = NB.L - 8;
    const lum = api.el('rect', { x: x0, y: -8, width: 1, height: 16, fill: 'rgba(236,246,252,.55)' }, g);
    const w = [-1, 1].map(() => api.el('path', { fill: 'rgba(206,228,243,.9)', stroke: NB.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g));
    const hi = api.el('line', { x1: x0, y1: -H + 5.5, x2: x0, y2: -H + 5.5, stroke: '#FFFFFF', 'stroke-width': 2.6, opacity: .85, 'stroke-linecap': 'round' }, g);
    const set = xm => { lum.setAttribute('width', Math.max(1, xm - 4 - x0)); w.forEach((q, i) => { const sg = i ? 1 : -1; q.setAttribute('d', `M${x0} ${sg * H} L${xm - 11} ${sg * H} Q${xm} ${sg * H} ${xm} ${sg * (H - 9)} Q${xm} ${sg * 8} ${xm - 12} ${sg * 8} L${x0} ${sg * 8} Z`); }); hi.setAttribute('x2', Math.max(x0, xm - 16)); };
    set(x0 + 14);
    return { g, set };
  }
  // vi ống hút: đầu vát đặt ở (tx, ty) bằng set(tx, ty); thân đi theo hướng rot (độ; 0 = sang phải) tới vừa ngoài mép khung; sc: hệ số thu nhỏ; load: thứ nằm trong lòng ống
  function nbThin(api, p, rot, sc) {
    const g = api.g(p, 0, 0), k = sc || 1, a = (rot || 0) * Math.PI / 180, dir = [Math.cos(a), Math.sin(a)];
    const body = api.el('path', { fill: 'rgba(224,240,250,.82)', stroke: NB.GL, 'stroke-width': 1.8 / k, 'stroke-linejoin': 'round' }, g), load = api.g(g, 0, 0);
    const hi = api.el('line', { x1: 22, y1: -5.5, x2: 22, y2: -7, stroke: '#FFFFFF', 'stroke-width': 1.7, opacity: .9, 'stroke-linecap': 'round' }, g);
    const lenTo = (tx, ty) => { let t = 1e9; if (dir[0] > 1e-6) t = Math.min(t, (NB.L + NB.W + 8 - tx) / dir[0]); if (dir[0] < -1e-6) t = Math.min(t, (NB.L - 8 - tx) / dir[0]); if (dir[1] > 1e-6) t = Math.min(t, (NB.T + NB.H + 8 - ty) / dir[1]); if (dir[1] < -1e-6) t = Math.min(t, (NB.T - 8 - ty) / dir[1]); return Math.max(24, t) / k; };
    const T = { g, load, x: 0, y: 0, set(tx, ty) { const L = lenTo(tx, ty).toFixed(1); T.x = tx; T.y = ty; g._extra = ` rotate(${rot || 0}) scale(${k})`; api.place(g, tx, ty); body.setAttribute('d', `M0 3 L16 -9 L${L} -11 L${L} 11 L12 9 Z`); hi.setAttribute('x2', L); } };
    return T;
  }
  // ---------- đồ vật kéo được và đĩa mẫu ----------
  // đĩa Petri nhỏ nhìn chếch; kind: 'eggs' trứng ếch kiểu dại · 'embryo' phôi ếch bạch tạng · 'oocyte' trứng cừu · 'cells' tế bào nuôi cấy
  function nbDish(api, d, kind) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -42, y: -28, width: 84, height: 56, fill: 'rgba(0,0,0,0)' });
    e('ellipse', { cx: 0, cy: 8, rx: 37, ry: 13, fill: 'rgba(40,50,60,.12)' });
    e('path', { d: 'M-36 -2 L-36 6 A36 12 0 0 0 36 6 L36 -2 Z', fill: 'rgba(214,232,244,.8)', stroke: NB.GL, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
    e('ellipse', { cx: 0, cy: -2, rx: 36, ry: 12, fill: kind === 'cells' ? 'rgba(244,168,178,.55)' : 'rgba(226,241,250,.92)', stroke: NB.GL, 'stroke-width': 1.8 });
    if (kind === 'eggs') [[-17, -3], [-3, 1], [11, -4], [21, 1], [-9, -7]].forEach(q => { e('circle', { cx: q[0], cy: q[1], r: 5.6, fill: '#F1E4BC', stroke: '#2A1F17', 'stroke-width': .9 }); e('path', { d: `M${q[0] - 5.6} ${q[1]} A5.6 5.6 0 0 1 ${q[0] + 5.6} ${q[1]} Z`, fill: '#4A3827' }); });
    if (kind === 'embryo') { e('circle', { cx: 0, cy: -3, r: 8.5, fill: '#F7EBCB', stroke: '#B39866', 'stroke-width': 1.2 }); [[-8.5, -3, 8.5, -3], [0, -11.5, 0, 5.5], [-6, -9, 6, 3], [6, -9, -6, 3], [-7.4, -7, 7.4, -7]].forEach(q => e('line', { x1: q[0], y1: q[1], x2: q[2], y2: q[3], stroke: '#B39866', 'stroke-width': .8 })); }
    if (kind === 'oocyte') [[-14, -3], [2, 0], [17, -4]].forEach(q => { e('circle', { cx: q[0], cy: q[1], r: 6.4, fill: 'rgba(190,212,226,.9)', stroke: '#86A3B5', 'stroke-width': .9 }); e('circle', { cx: q[0], cy: q[1], r: 4.3, fill: '#EFDFB4', stroke: '#A58C4B', 'stroke-width': .8 }); });
    if (kind === 'cells') { const R0 = SC.rng(5); for (let i = 0; i < 34; i++) { const a = R0() * 6.283, r = Math.sqrt(R0()); e('ellipse', { cx: Math.cos(a) * r * 30, cy: -2 + Math.sin(a) * r * 9, rx: 2.6, ry: 1.3, fill: '#C9B28C', stroke: '#7E6A4B', 'stroke-width': .5, transform: `rotate(${R0() * 180} ${Math.cos(a) * r * 30} ${-2 + Math.sin(a) * r * 9})` }); } }
    e('path', { d: 'M-27 -7 A30 8 0 0 1 2 -12', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 1.8, opacity: .8, 'stroke-linecap': 'round' });
  }
  // đèn tia tử ngoại (bóng đèn chúc xuống)
  function nbLamp(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -38, y: -40, width: 76, height: 80, fill: 'rgba(0,0,0,0)' });
    e('rect', { x: -5, y: -38, width: 10, height: 22, rx: 3, fill: '#6B7784', stroke: '#3B4550', 'stroke-width': 1.5 });
    e('path', { d: 'M-24 -18 L24 -18 L31 4 L-31 4 Z', fill: '#4A5663', stroke: '#2B333C', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('rect', { x: -27, y: 4, width: 54, height: 8, rx: 3.5, fill: '#B890FF', stroke: '#6E45C9', 'stroke-width': 1.4 });
    e('path', { d: 'M-25 12 L25 12 L36 36 L-36 36 Z', fill: 'rgba(160,110,255,.22)' });
    e('path', { d: 'M-18 -12 L-6 -12', stroke: '#FFFFFF', 'stroke-width': 2, opacity: .5, 'stroke-linecap': 'round' });
  }
  // vi ống hút cầm tay (đầu nhọn ở dưới bên trái); trả về chấm tế bào ở đầu ống (ẩn sẵn)
  function nbPipIcon(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -38, y: -40, width: 78, height: 80, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-30 30 L-8 2 L2 12 Z', fill: 'rgba(224,240,250,.95)', stroke: NB.GL, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-8 2 L12 -18 L22 -8 L2 12 Z', fill: 'rgba(224,240,250,.95)', stroke: NB.GL, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
    e('path', { d: 'M10 -20 L26 -36 L38 -24 L22 -8 Z', fill: '#5A6673', stroke: '#2B333C', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
    e('line', { x1: -4, y1: 2, x2: 14, y2: -16, stroke: '#FFFFFF', 'stroke-width': 1.6, opacity: .9, 'stroke-linecap': 'round' });
    const c = api.g(d, -25, 25); api.el('circle', { cx: 0, cy: 0, r: 6, fill: '#F7EBCB', stroke: '#A58C4B', 'stroke-width': 1.3 }, c); api.el('circle', { cx: 0, cy: 0, r: 2.6, fill: '#9C8FE0', stroke: NB.DNA, 'stroke-width': .9 }, c); c.style.display = 'none';
    return c;
  }
  // ống hút giữ cầm tay
  function nbHoldIcon(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -38, y: -40, width: 78, height: 80, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-30 18 Q-36 24 -30 30 L-24 36 Q-18 40 -13 35 L20 2 L6 -12 Z', fill: 'rgba(206,228,243,.95)', stroke: NB.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('line', { x1: -24, y1: 30, x2: 12, y2: -6, stroke: 'rgba(120,160,190,.7)', 'stroke-width': 3, 'stroke-linecap': 'round' });
    e('path', { d: 'M4 -14 L24 -34 L40 -18 L20 2 Z', fill: '#5A6673', stroke: '#2B333C', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
  }
  // máy phát xung điện (chạm để phát xung)
  function nbPulser(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -40, y: -36, width: 80, height: 72, fill: 'rgba(0,0,0,0)' });
    e('rect', { x: -36, y: -26, width: 72, height: 52, rx: 8, fill: '#4A5663', stroke: '#2B333C', 'stroke-width': 2 });
    e('rect', { x: -29, y: -19, width: 32, height: 18, rx: 3, fill: '#0F2A1C', stroke: '#2B333C', 'stroke-width': 1.2 });
    e('path', { d: 'M-25 -10 L-19 -10 L-19 -16 L-13 -16 L-13 -10 L-1 -10', fill: 'none', stroke: '#5BE08A', 'stroke-width': 1.6, 'stroke-linejoin': 'round' });
    e('circle', { cx: 20, cy: -9, r: 11, fill: '#F2B33D', stroke: '#9A6A0C', 'stroke-width': 2 });
    e('path', { d: 'M22 -17 L15 -8 L20 -8 L17 -1 L25 -11 L20 -11 Z', fill: '#FFFFFF' });
    [[-24, 12], [-12, 12]].forEach(q => e('circle', { cx: q[0], cy: q[1], r: 4, fill: '#C9D3DC', stroke: '#2B333C', 'stroke-width': 1.2 }));
    e('rect', { x: 2, y: 8, width: 26, height: 8, rx: 2, fill: '#33424F' });
  }
  NL._nb = { field: nbField, label: nbLabel, frog: nbFrog, tadpole: nbTadpole, egg: nbEgg, cleave: nbCleave, sheep: nbSheep, oocyte: nbOocyte, embryo: nbEmbryo, hold: nbHold, thin: nbThin, dish: nbDish, lamp: nbLamp, pip: nbPipIcon, holdIcon: nbHoldIcon, pulser: nbPulser };   // để bộ kiểm thử vẽ riêng từng hình

  D({
    id: 'TB41', code: 'TB 4.1', name: 'Nhân bản vô tính', icon: '🐑', grade: 'Sinh học 10 · Công nghệ tế bào',
    hook: 'Cừu Dolly có ba «mẹ» nhưng chỉ giống một con. Thông tin quy định đặc điểm của cơ thể nằm ở nhân hay ở tế bào chất của trứng?',
    goal: 'Trong mô phỏng này, em tự tay chuyển nhân ở ếch rồi ở cừu: bỏ nhân của trứng, đưa nhân của một tế bào khác vào, rồi so con sinh ra với các con vật ban đầu.',
    predict: { q: 'Cừu Dolly lớn lên từ trứng của cừu B, mang nhân lấy từ cừu A và do cừu C mang thai. Em dự đoán: Dolly giống con nào?', o: ['Giống cừu A, con cho nhân', 'Giống cừu B, con cho trứng', 'Giống cừu C, con mang thai hộ', 'Mang đặc điểm của cả ba con'], a: 0 },
    truth: 'ếch con bạch tạng như bên cho nhân; cừu con mặt trắng như cừu A cho nhân. Con sinh ra mang đặc điểm của bên cho nhân.',
    param: 'Mô phỏng vi thao tác chuyển nhân · Phần 1: ếch Xenopus laevis (trứng của ếch kiểu dại, nhân của phôi bạch tạng) · Phần 2: cừu Dolly (nhân từ cừu Finn Dorset mặt trắng; trứng và cừu mang thai hộ thuộc giống Scottish Blackface mặt đen)',
    conclusion: 'Con sinh ra mang đặc điểm của bên cho nhân, không theo bên cho trứng hay con mang thai hộ: thông tin quy định đặc điểm của cơ thể nằm chủ yếu trong nhân. Nhân của một tế bào đã biệt hoá vẫn giữ đủ thông tin để tạo ra cả một cơ thể. Riêng DNA ti thể thì đến từ trứng.',
    note: 'Đây là mô phỏng; mọi hình là hình vẽ và các thao tác đã được giản lược. Phần ếch theo Gurdon (bài giảng Nobel 2012): chiếu tia tử ngoại vào cực động vật để phá huỷ nhiễm sắc thể của trứng; nhân của tế bào phôi bạch tạng chuyển vào trứng của ếch cái kiểu dại cho ra ếch bạch tạng; ếch Xenopus tới phôi nang sau 8 giờ; nhân tế bào ruột của nòng nọc chỉ cho 1,5% nòng nọc bình thường. «Tới 40%» với nhân phôi nang là số của Briggs và King, theo Gurdon và Byrne (2003); một bài khác của Gurdon (2006) ghi 30%. Khoảng 58 ngày để qua 66 giai đoạn phát triển ở 23 °C: Shan và cộng sự (2023); chi trước nhú ra khoảng ngày 44: Zahn và cộng sự (2022); hai số này đo ở phôi thường, không phải phôi chuyển nhân. Phần cừu theo Wilmut và cộng sự (1997, Nature 385: 810–813; bài có một bản đính chính em chưa mở): 5 ngày với 0,5% huyết thanh, 6 ngày trong ống dẫn trứng, 148 ngày mang thai, 6,6 kg, các số 277 → 247 → 29 → 13 → 1 → 1. Màu mặt của ba cừu và ngày sinh 5/7/1996: Đại học Edinburgh; cừu Blackface có sừng: Hiệp hội cừu Blackface. DNA ti thể của Dolly: Evans và cộng sự (1999). Bài năm 1997 không ghi cách bỏ nhân và cách đặt tế bào; hình vẽ theo mô tả chung của Campbell (2002) và quy trình của Lee và Maalouf. Số tính: 1 : 277 ≈ 0,4%. Số minh hoạ: nhịp phân chia của phôi ếch và hình phôi cừu theo từng ngày trong phim tua nhanh.',
    tests: [
      {
        n: 'Chuyển nhân ở ếch', short: 'Ếch', label: 'Phần 1/2 · Chuyển nhân ở ếch', say: 'Kéo đĩa trứng của ếch kiểu dại vào thị trường kính', hint: 'Kéo đĩa trứng đang sáng ở cột bên trái thả vào khung thị trường ở giữa',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), X = NB.X + 37, Y = NB.Y + 6, R = 104, lf = fs(13.5), f2 = fs(12.5);
          const two = (p, x, y, a, b, f, c) => { api.text(p, x, y, a, f || lf, c || NB.INK, 800); if (b) api.text(p, x, y + (f || lf) + 2, b, f || lf, c || NB.INK, 800); };
          // cột trái: bên cho trứng (trên), bên cho nhân (dưới)
          const left = api.g(main, 0, 0);
          nbFrog(api, left, 58, 98, 0.56, false); two(left, 96, 159 + lf * 0.8, 'Ếch kiểu dại', 'cho trứng');
          nbFrog(api, left, 58, 290, 0.56, true); two(left, 96, 351 + lf * 0.8, 'Ếch bạch tạng', 'phôi cho nhân');
          nbDish(api, api.g(left, 148, 104), 'eggs'); nbDish(api, api.g(left, 148, 296), 'embryo');
          const F = nbField(api, main, true), shelf = [166, 322].map(y => api.el('rect', { x: 688, y, width: 196, height: 8, rx: 4, fill: '#C99A6B' }, main));
          env.fit(nbExt(ph), 'full');
          // lúc hỏi: chỉ giữ thị trường kính (focF) hoặc thị trường kính và hai con ếch (focL), để phần cần nhìn vẫn to bên cạnh bảng chọn
          const FB = [NB.L - 8, NB.T - 8, NB.L + NB.W + 8, NB.T + NB.H + 8];
          const focF = { box: FB, hide: () => [left, eggs, lamp, pip].concat(shelf) }, focL = { box: [0, FB[1], FB[2], FB[3]], hide: () => [lamp, pip].concat(shelf) };
          const setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, [q[0], q[1], q[2] - q[0], q[3] - q[1]][i]));
          const eggs = env.item(148, 104, d => nbDish(api, d, 'eggs'), 1);
          const lamp = env.item(786, 116, d => { nbLamp(api, d); nbCap(api, d, 'Đèn tia|tử ngoại', 68); }, 1.15);
          let cellDot = null;
          const pip = env.item(786, 270, d => { cellDot = nbPipIcon(api, d); nbCap(api, d, 'Vi ống hút', 68); }, 1.15);
          [eggs, lamp, pip].forEach(d => { d._rest = [d._hx, d._hy]; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, () => { capShow(d, true); if (next) next(); });
          // trứng trong thị trường và «kính lúp» phóng to vùng cực trên của trứng
          const IX = 270, IY = 138, IR = 38;
          let E = null, jelly = null, ins = null, rodG = null, lead = null, ring = null, nucDot = null, insT = [], cs = -1, zoo = null, tad = null, ts = -1;
          const rods = [];
          const insLab = arr => { insT.forEach(t => t.remove()); insT = arr.map((s, i) => api.text(ins, IX, IY + IR + 7 + f2 * 0.8 + i * (f2 + 1), s, f2, '#22384D', 800)); };
          const putEgg = () => {
            jelly = api.el('circle', { cx: X, cy: Y, r: R + 14, fill: 'rgba(255,255,255,.4)', stroke: 'rgba(120,150,172,.75)', 'stroke-width': 1.6 }, F.g);
            E = nbEgg(api, F.g, X, Y, R, false);
            ins = api.g(F.top, 0, 0);
            lead = api.el('line', { x1: IX + IR * 0.8, y1: IY - IR * 0.6, x2: X - 10, y2: Y - R + 11, stroke: '#33424F', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, ins);
            ring = api.el('circle', { cx: X, cy: Y - R + 13, r: 10, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.2 }, ins);
            api.el('circle', { cx: IX, cy: IY, r: IR, fill: '#FFFDF6', stroke: '#33424F', 'stroke-width': 3.2 }, ins);
            rodG = api.g(ins, IX, IY);
            [-15, -7.5, 0, 7.5, 15].forEach((v, i) => { const q = api.el('rect', { x: v - 2.7, y: -9.5 + (i % 2) * 4, width: 5.4, height: 16, rx: 2.7, fill: NB.DNA, transform: `rotate(${(i - 2) * 6} ${v} 0)` }, rodG); q._v = v; q._i = i; rods.push(q); });
            insLab(['Nhiễm sắc', 'thể của trứng']);
          };
          const showCmp = () => {
            main.style.display = 'none'; [eggs, lamp, pip].forEach(d => { d.style.display = 'none'; });
            const c = api.g(g, 0, 0), f3 = fs(13.5);
            api.el('rect', { x: 6, y: 44, width: 568, height: 326 + 2 * f3, rx: 18, fill: 'rgba(255,255,255,.6)', stroke: '#C9D6E0', 'stroke-width': 2 }, c);
            [[100, 176, false, 1.12, 'Ếch kiểu dại', 'đã cho trứng'], [290, 176, true, 1.12, 'Ếch bạch tạng', 'phôi cho nhân'], [478, 192, true, 0.8, 'Ếch con', 'sau chuyển nhân']].forEach(q => {
              nbFrog(api, c, q[0], q[1], q[3], q[2]); two(c, q[0], 318 + f3 * 0.8, q[4], q[5], f3, q[0] > 400 ? '#B3541E' : NB.INK);
            });
            setBox([0, ph ? 34 : 14, 580, 378 + 2 * f3]); env.refit('form', true);
          };
          K.steps(api, env, [
            {
              drag: eggs, to: [NB.X, NB.Y], r: 170, snap: [X - 40, Y + 40], run(next, d) {
                d.style.display = 'none'; putEgg(); NL.audio.play('pop'); F.tag('Trứng chưa thụ tinh của ếch kiểu dại');
                env.obs('Trứng nhận nhân', 'Trứng chưa thụ tinh của ếch cái kiểu dại (da sẫm màu)'); api.wait(0.6, next);
              }
            },
            {
              focus: focF, ask: {
                n: 'Trước khi đưa nhân mới vào', label: 'Vì sao phải phá nhân của trứng?', q: 'Vì sao phải phá huỷ nhiễm sắc thể của trứng trước khi đưa nhân mới vào?', o: [
                  { t: 'Để ếch con chỉ mang thông tin di truyền của nhân mới đưa vào', ok: true, good: 'Khi nhiễm sắc thể của trứng đã bị phá huỷ, nhân mới là nhân duy nhất trong trứng. Ếch con giống bên nào thì đó là do nhân mới hoặc do tế bào chất của trứng, không còn lẫn với nhân của ếch mẹ.' },
                  { t: 'Không cần phá: cứ đưa nhân mới vào, trứng sẽ tự chọn lấy một nhân', bad: 'Nếu giữ lại nhiễm sắc thể của trứng, trứng mang thông tin di truyền của cả ếch mẹ kiểu dại lẫn nhân mới. Khi đó ếch con ra màu nào em cũng không biết màu ấy do nhân nào quy định.', sub: 'Phải phá huỷ nhiễm sắc thể của trứng trước.' },
                  { t: 'Để trứng có thêm chỗ trống cho nhân mới, vì trứng vốn đã chật', bad: 'Trứng ếch là một tế bào rất lớn so với nhân mới nên không thiếu chỗ. Lí do nằm ở cách bố trí thí nghiệm: trong trứng chỉ được có một nhân, để biết đặc điểm của ếch con do đâu mà có.', sub: 'Nghĩ xem: nếu trứng còn nhiễm sắc thể của ếch mẹ thì kết quả nói lên điều gì?' }]
              }
            },
            {
              drag: lamp, to: [X, Y], r: 150, snap: [X, NB.T + 34], say: 'Kéo đèn tia tử ngoại chiếu vào cực trên của trứng', hint: 'Nhiễm sắc thể của trứng nằm ở cực trên (cực động vật). Kéo đèn đang sáng thả vào quả trứng', run(next, d) {
                capShow(d, false);
                const beam = api.el('path', { d: `M${X - 30} ${NB.T + 50} L${X + 30} ${NB.T + 50} L${X + 13} ${Y - R + 18} L${X - 13} ${Y - R + 18} Z`, fill: 'rgba(150,95,255,.5)' }, F.top), t0 = performance.now(), ms = 2400;
                NL.audio.play('click');
                api.loop((dt, now) => {
                  const k = Math.max(0, Math.min(1, (now - t0) / ms)); beam.setAttribute('opacity', 0.6 + 0.4 * Math.sin(now / 60));
                  rods.forEach(q => { const i = q._i; q.setAttribute('transform', `translate(${(i - 2) * 3 * k},${(i % 2 ? 7 : -7) * k}) rotate(${(i - 2) * 6 + (i % 2 ? 62 : -52) * k} ${q._v} 0)`); q.setAttribute('opacity', 1 - 0.7 * k); if (k > 0.45) q.setAttribute('fill', '#8F8CA3'); });
                  if (k >= 1) {
                    beam.remove(); ring.setAttribute('stroke', '#C9C6D6'); ring.setAttribute('stroke-dasharray', '3 3'); insLab(['Đã bị', 'phá huỷ']); F.tag('Nhiễm sắc thể của trứng đã bị phá huỷ'); NL.audio.play('ting');
                    env.obs('Bỏ nhân của trứng', 'Chiếu tia tử ngoại vào cực trên của trứng: nhiễm sắc thể của trứng bị phá huỷ'); back(d, next); return false;
                  }
                });
              }
            },
            {
              focus: focL, ask: {
                n: 'Chọn bên cho nhân', label: 'Vì sao lấy nhân của phôi bạch tạng?', q: 'Trứng là của ếch da sẫm. Vì sao nên lấy nhân từ phôi ếch bạch tạng, da nhạt?', o: [
                  { t: 'Để nhìn màu da là biết ếch con theo bên cho nhân hay bên cho trứng', ok: true, good: 'Hai bên khác nhau ở một đặc điểm nhìn là thấy: màu da. Ếch con da nhạt thì theo bên cho nhân, da sẫm thì theo bên cho trứng.' },
                  { t: 'Vì lấy nhân từ phôi nào cũng được, miễn là tế bào của phôi còn sống', bad: 'Nếu lấy nhân từ một phôi kiểu dại thì bên cho nhân và bên cho trứng đều da sẫm. Ếch con sinh ra da sẫm, em không biết nó theo bên nào.', sub: 'Hai bên phải khác nhau ở một đặc điểm dễ thấy.' },
                  { t: 'Vì phôi bạch tạng không có sắc tố nên nhân của nó dễ hút ra hơn', bad: 'Việc hút nhân không phụ thuộc vào màu của phôi. Phôi bạch tạng được chọn vì màu da là dấu hiệu để nhận ra ếch con theo bên nào.', sub: 'Nghĩ xem: màu da giúp em phân biệt điều gì ở ếch con?' }]
              }
            },
            {
              drag: pip, to: [148, 296], r: 90, snap: [183, 258], say: 'Kéo vi ống hút tới phôi bạch tạng để hút một tế bào', hint: 'Kéo vi ống hút đang sáng thả vào đĩa phôi bạch tạng ở cột bên trái', run(next) {
                capShow(pip, false); cellDot.style.display = ''; NL.audio.play('pop'); F.tag('Vi ống hút đang giữ một tế bào phôi'); api.wait(0.5, next);
              }
            },
            {
              drag: pip, to: [X, Y], r: 150, snap: [X + 150, Y - 150], say: 'Kéo vi ống hút tới trứng để bơm nhân vào', hint: 'Kéo vi ống hút đang giữ tế bào thả vào quả trứng ở giữa thị trường', run(next, d) {
                d.style.display = 'none';
                // vi ống hút trong thị trường: đi chếch từ góc trên phải xuống, đầu ống dừng ở nửa trên của trứng
                const ang = -40 * Math.PI / 180, dir = [Math.cos(ang), Math.sin(ang)], tipIn = [X + 18, Y - 42], D0 = (NB.T - 4 - tipIn[1]) / dir[1];
                const T = nbThin(api, F.top, -40, 0.62), c = api.g(T.load, 22, 0), go = v => T.set(tipIn[0] + dir[0] * v, tipIn[1] + dir[1] * v);
                api.el('circle', { cx: 0, cy: 0, r: 8.5, fill: '#F7EBCB', stroke: '#A58C4B', 'stroke-width': 1.4 }, c); api.el('circle', { cx: 0, cy: 0, r: 4, fill: '#9C8FE0', stroke: NB.DNA, 'stroke-width': 1 }, c);
                go(D0);
                nbTween(api, 1000, e => go(D0 * (1 - e)), () => {
                  NL.audio.play('pop'); c.remove();
                  nucDot = api.g(F.top, tipIn[0] - 8, tipIn[1] + 8); api.el('circle', { cx: 0, cy: 0, r: 7, fill: '#B9ACF2', stroke: '#FFFFFF', 'stroke-width': 1.8 }, nucDot);
                  // kính lúp nay chỉ vào nhân mới
                  rodG.innerHTML = ''; api.el('circle', { cx: 0, cy: 0, r: 19, fill: '#A99BEA', stroke: NB.DNA, 'stroke-width': 2.2 }, rodG); api.el('circle', { cx: 5, cy: -4, r: 5, fill: '#6E5FC8' }, rodG); api.el('ellipse', { cx: -7, cy: -8, rx: 6, ry: 3.4, fill: '#FFFFFF', opacity: .45 }, rodG);
                  ring.style.display = 'none'; lead.setAttribute('x2', tipIn[0] - 15); lead.setAttribute('y2', tipIn[1] + 4); insLab(['Nhân mới:', 'của phôi', 'bạch tạng']);
                  api.wait(0.5, () => nbTween(api, 800, e => go(D0 * e), () => {
                    T.g.remove(); F.tag('Trứng nay mang nhân của phôi bạch tạng');
                    env.obs('Chuyển nhân', 'Bơm nhân của một tế bào phôi bạch tạng vào trứng đã bị phá huỷ nhiễm sắc thể'); api.wait(0.9, next);
                  }));
                });
              }
            },
            { run(next) { [lamp, pip].forEach(d => { d.style.display = 'none'; }); shelf.forEach(s => { s.style.display = 'none'; }); ins.style.display = 'none'; cs = -1; next(); } },
            {
              wait: {
                label: 'Phôi phát triển', total: 8 * 3600, unit: 'giờ', ms: 5600, at: [786, 200], say: 'Chờ 8 giờ: trứng phân chia thành phôi nang', tick(k) {
                  const s = k < 0.1875 ? 0 : k < 0.25 ? 1 : k < 0.31 ? 2 : k < 0.38 ? 3 : k < 0.62 ? 4 : 5; if (s === cs) return; cs = s;
                  if (s > 0 && nucDot) { nucDot.remove(); nucDot = null; }
                  nbCleave(api, E, s); F.tag(['1 tế bào', '2 tế bào', '4 tế bào', '8 tế bào', 'Nhiều tế bào', 'Phôi nang'][s]);
                }
              }
            },
            { run(next) { F.tag('Sau 8 giờ: phôi nang'); env.obs('Sau 8 giờ', 'Trứng đã chuyển nhân phân chia thành phôi nang'); api.wait(1.1, () => { E.g.remove(); jelly.remove(); zoo = api.g(F.g, 0, 0); ts = -1; next(); }); } },
            {
              wait: {
                label: 'Nuôi lớn', total: 58 * 86400, unit: 'ngày', ms: 6400, at: [786, 200], say: 'Chờ 58 ngày: phôi thành nòng nọc rồi ếch con', tick(k) {
                  const s = k < 0.5 ? 0 : k < 0.76 ? 1 : k < 0.94 ? 2 : 3, now = performance.now();
                  if (s !== ts) {
                    ts = s; zoo.innerHTML = ''; tad = null;
                    if (s < 3) tad = nbTadpole(api, zoo, X - 110, Y, 1, s); else nbFrog(api, zoo, X - 6, Y - 4, 1.05, true);
                    F.tag(['Phôi lớn lên thành nòng nọc', 'Nòng nọc đã mọc chân sau', 'Khoảng ngày 44: mọc chân trước', 'Khoảng ngày 58: ếch con'][s]);
                  }
                  if (tad) { const sc = 0.55 + 1.15 * Math.min(1, k / 0.76); tad._extra = ` scale(${sc.toFixed(3)})`; api.place(tad, NB.X - 62 * sc + 16 * Math.sin(now / 520), Y + 7 * Math.sin(now / 760)); }
                }
              }
            },
            { run(next) { env.obs('Ếch con', 'Da nhạt màu (bạch tạng)'); api.wait(1.2, () => { showCmp(); next(); }); } },
            {
              say: 'So màu da của ếch con với hai bên rồi điền bảng', hint: 'Ở mỗi dòng của bảng bên phải, chọn «Giống» hoặc «Khác» rồi bấm «Kiểm tra»', run(next) {
                K.form(api, env, {
                  title: 'Màu da so với ếch con', head: ['Ếch', 'Đã cho', 'Màu da'], fit: 'form',
                  rows: [['Kiểu dại', 'Trứng', { pick: ['Giống ếch con', 'Khác ếch con'], a: 1 }], ['Bạch tạng', 'Nhân', { pick: ['Giống ếch con', 'Khác ếch con'], a: 0 }]],
                  why: () => 'Em nhìn lại màu da của ếch con rồi so với từng bên: bên nào cùng màu, bên nào khác màu?'
                }, (vals, d) => { env.obs('So sánh', 'Ếch con có màu da giống bên cho nhân (bạch tạng), khác bên cho trứng (kiểu dại)'); api.wait(0.7, () => { d.remove(); next(); }); });
              }
            },
            {
              run(next) {
                env.refit('panel', true); env.say('Từ màu da của ếch con, em rút ra điều gì?'); env.hint('Trả lời câu hỏi ở khung bên phải');
                env.ask({
                  q: 'Tế bào chất là của trứng ếch kiểu dại, mà ếch con lại da nhạt. Điều đó cho thấy gì?', a: 0,
                  o: ['Màu da do nhân quy định', 'Màu da do tế bào chất quy định', 'Màu da do cả hai cùng quy định', 'Màu da do nước nuôi quy định'],
                  whys: ['', 'Tế bào chất là của trứng ếch kiểu dại. Nếu nó quy định màu da thì ếch con phải sẫm màu như ếch kiểu dại.', 'Nếu tế bào chất của trứng kiểu dại cũng góp phần thì ếch con phải có sắc tố sẫm; nhưng ếch con bạch tạng như bên cho nhân.', 'Trong thí nghiệm này thứ được thay là nhân, không phải nước nuôi; và ếch con có màu da giống đúng bên cho nhân.'],
                  e: 'Trứng chỉ còn tế bào chất của ếch kiểu dại, còn nhân là của phôi bạch tạng. Ếch con bạch tạng như bên cho nhân, nên thông tin quy định màu da nằm trong nhân.'
                }, '🧠 Kết luận', () => { env.concl('Ếch con mang màu da của bên cho nhân: thông tin quy định màu da nằm trong nhân'); env.refit('full', true); next(); });
              }
            },
            {
              run(next) {
                env.card({
                  kicker: '📊 Không phải lần nào cũng thành công', text: 'Với nhân lấy từ phôi nang, Briggs và King thu được nòng nọc bình thường ở tới 40% số lần thử (theo Gurdon và Byrne, 2003). Với nhân lấy từ tế bào ruột của nòng nọc, một loại tế bào đã biệt hoá, Gurdon chỉ thu được 1,5%.',
                  sub: 'Dù ít, những nòng nọc ấy lớn thành ếch trưởng thành: nhân của tế bào đã biệt hoá vẫn giữ đủ thông tin để tạo ra cả một cơ thể. Ở Phần 2, em làm điều đó với một tế bào của cừu trưởng thành.', btn: 'Tiếp ➜'
                }, next);
              }
            }
          ], () => env.finish('Ếch con mang màu da của bên cho nhân'));
        }
      },
      {
        n: 'Cừu Dolly', short: 'Cừu Dolly', label: 'Phần 2/2 · Cừu Dolly', say: 'Kéo đĩa trứng của cừu B vào thị trường kính', hint: 'Kéo đĩa trứng đang sáng cạnh cừu B thả vào khung thị trường ở giữa',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), X = NB.X, Y = NB.Y, R = 92, lf = fs(13.5), f2 = fs(12.5);
          const two = (p, x, y, a, b, f, c) => { api.text(p, x, y, a, f || lf, c || NB.INK, 800); if (b) api.text(p, x, y + (f || lf) + 2, b, f || lf, c || NB.INK, 800); };
          const SH = [{ face: 'w', tag: '#1E7FCB' }, { face: 'b', horn: true, tag: '#D9731A' }, { face: 'b', horn: true, tag: '#2E9E5B' }], YS = [70, 192, 314], NAME = ['A · cho nhân', 'B · cho trứng', 'C · mang thai hộ'];
          const left = api.g(main, 0, 0);
          const labs = SH.map((o, i) => { nbSheep(api, left, 58, YS[i], 0.8, o); return api.text(left, 96, YS[i] + 59 + lf * 0.8, NAME[i], lf, NB.INK, 800); });
          nbDish(api, api.g(left, 150, YS[0] + 8), 'cells'); nbDish(api, api.g(left, 150, YS[1] + 8), 'oocyte');
          const F = nbField(api, main), shelf = [158, 300].map(y => api.el('rect', { x: 688, y, width: 196, height: 8, rx: 4, fill: '#C99A6B' }, main));
          env.fit(nbExt(ph), 'full');
          const focF = { box: [NB.L - 8, NB.T - 8, NB.L + NB.W + 8, NB.T + NB.H + 8], hide: () => [left, ooc, holdI, pip, pul].concat(shelf) };   // lúc hỏi chỉ giữ thị trường kính
          const setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, [q[0], q[1], q[2] - q[0], q[3] - q[1]][i]));
          const ooc = env.item(150, YS[1] + 8, d => nbDish(api, d, 'oocyte'), 1);
          const holdI = env.item(730, 106, d => { nbHoldIcon(api, d); nbCap(api, d, 'Ống hút|giữ', 68); }, 1.15);
          let cellDot = null;
          const pip = env.item(842, 106, d => { cellDot = nbPipIcon(api, d); nbCap(api, d, 'Vi ống|hút', 68); }, 1.15);
          const pul = env.item(786, 262, d => { nbPulser(api, d); nbCap(api, d, 'Máy phát|xung điện', 56); }, 1.15);
          [ooc, holdI, pip, pul].forEach(d => { d._rest = [d._hx, d._hy]; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, () => { capShow(d, true); if (next) next(); });
          let O = null, lb = [], hold = null, cell = null, cellNuc = null, cellLb = null, elec = null, emb = null, es = -1, embI = null, lamb = null, preg = null;
          const thinIn = (stop, after) => {                       // vi ống hút đi vào từ mép phải tới x = stop rồi gọi after(T, out); out(cb): rút ống ra
            const T = nbThin(api, F.top, 0, 1), x0 = NB.L + NB.W - 2, x1 = X + R + 24; T.set(x0, Y);
            const out = cb => { const xa = T.x; nbTween(api, 800, e => T.set(xa + (x0 - xa) * e, Y), () => { T.g.remove(); cb(); }); };
            nbTween(api, 800, e => T.set(x0 + (x1 - x0) * e, Y), () => nbTween(api, 650, e => T.set(x1 + (stop - x1) * e, Y), () => after(T, out)));
          };
          const showCmp = () => {
            main.style.display = 'none'; [ooc, holdI, pip, pul].forEach(d => { d.style.display = 'none'; }); if (embI) embI.style.display = 'none';
            const c = api.g(g, 0, 0), f3 = fs(13.5);
            api.el('rect', { x: 6, y: 52, width: 616, height: 252 + 2 * f3, rx: 18, fill: 'rgba(255,255,255,.6)', stroke: '#C9D6E0', 'stroke-width': 2 }, c);
            [[84, 'Cừu A', 'cho nhân', SH[0], 1.3], [234, 'Cừu B', 'cho trứng', SH[1], 1.3], [384, 'Cừu C', 'mang thai hộ', SH[2], 1.3], [534, 'Cừu con', 'vừa chào đời', { face: 'w' }, 1.04]].forEach((q, i) => {
              nbSheep(api, c, q[0], i === 3 ? 172 : 160, q[4], q[3]); two(c, q[0], 262 + f3 * 0.8, q[1], q[2], f3, i === 3 ? '#B3541E' : NB.INK);
            });
            setBox([0, ph ? 40 : 18, 628, 312 + 2 * f3]); env.refit('form', true);
          };
          K.steps(api, env, [
            {
              drag: ooc, to: [X, Y], r: 170, snap: [X - 40, Y + 40], run(next, d) {
                d.style.display = 'none'; O = nbOocyte(api, F.g, X, Y, R); NL.audio.play('pop'); F.tag('Trứng chưa thụ tinh của cừu B');
                lb = [nbLabel(api, F.top, 'Thể cực', 588, 112, X + R + 7, Y - 8), nbLabel(api, F.top, 'Nhiễm sắc thể|của trứng', 578, 316, X + R - 12, Y + 12), nbLabel(api, F.top, 'Màng trong suốt', 290, 340, X - 82, Y + 82)];
                env.obs('Trứng nhận nhân', 'Trứng chưa thụ tinh của cừu B (giống Scottish Blackface, mặt đen)'); api.wait(0.6, next);
              }
            },
            {
              drag: holdI, to: [X, Y], r: 150, snap: [X - 150, Y - 60], say: 'Kéo ống hút giữ tới trứng để giữ yên trứng', hint: 'Kéo ống hút giữ đang sáng ở kệ bên phải thả vào quả trứng', run(next, d) {
                d.style.display = 'none'; hold = nbHold(api, F.g, Y); const xa = NB.L + 6, xb = X - R - 21;
                nbTween(api, 900, e => hold.set(xa + (xb - xa) * e), () => { NL.audio.play('pop'); F.tag('Ống hút giữ đang giữ yên trứng'); api.wait(0.5, next); });
              }
            },
            {
              focus: focF, ask: {
                n: 'Bỏ nhân của trứng', label: 'Hút ở chỗ nào của trứng?', q: 'Muốn hút bỏ nhiễm sắc thể của trứng, vi ống hút phải hút ở chỗ nào?', o: [
                  { t: 'Ngay dưới thể cực, nơi có nhiễm sắc thể của trứng', ok: true, good: 'Nhiễm sắc thể của trứng nằm ngay dưới thể cực. Hút thể cực cùng một ít tế bào chất bên dưới nó là lấy được nhiễm sắc thể ra. Ngoài đời, người ta còn nhuộm DNA bằng thuốc nhuộm huỳnh quang để kiểm tra phần vừa hút.' },
                  { t: 'Chính giữa trứng, nơi có nhiều tế bào chất nhất để hút', bad: 'Hút ở giữa trứng chỉ lấy ra tế bào chất. Nhiễm sắc thể của trứng nằm sát mép, ngay dưới thể cực, nên vẫn còn nguyên trong trứng.', sub: 'Nhìn hình: nhiễm sắc thể của trứng nằm ở đâu?' },
                  { t: 'Ở mép trứng phía xa thể cực nhất, cho dễ hút', bad: 'Ở phía xa thể cực chỉ có tế bào chất. Hút ở đó thì nhiễm sắc thể của trứng vẫn còn trong trứng.', sub: 'Nhìn hình: nhiễm sắc thể của trứng nằm ở đâu?' }]
              }
            },
            {
              drag: pip, to: [X, Y], r: 150, snap: [X + 150, Y - 70], say: 'Kéo vi ống hút tới thể cực để hút bỏ nhân của trứng', hint: 'Kéo vi ống hút đang sáng ở kệ bên phải thả vào quả trứng', run(next, d) {
                d.style.display = 'none'; capShow(d, false);
                thinIn(X + R - 27, (T, out) => {
                  O.slit.style.display = ''; O.pb.style.display = 'none'; O.chr.style.display = 'none'; lb[0].remove(); lb[1].remove(); NL.audio.play('pop');
                  // phần vừa hút nằm trong lòng ống: thể cực và bộ nhiễm sắc thể cùng một ít tế bào chất
                  const bl = api.g(T.load, 0, 0); api.el('ellipse', { cx: 34, cy: 0, rx: 17, ry: 7, fill: '#EBD9AC', stroke: '#A58C4B', 'stroke-width': 1.2 }, bl);
                  [25, 30, 35].forEach(v => api.el('rect', { x: v, y: -3, width: 3.4, height: 6, rx: 1.5, fill: NB.DNA }, bl)); api.el('circle', { cx: 45, cy: 0, r: 2.8, fill: NB.DNA, opacity: .85 }, bl);
                  api.wait(0.6, () => out(() => {
                    F.tag('Trứng đã mất nhân'); env.obs('Bỏ nhân của trứng', 'Hút thể cực cùng phần tế bào chất ngay dưới nó: nhiễm sắc thể của trứng bị lấy ra');
                    d.style.display = ''; back(d, next);
                  }));
                });
              }
            },
            { info: { k: 'Bí quyết của nhóm Wilmut', t: 'Trước khi dùng, tế bào tuyến vú của cừu A được nuôi 5 ngày trong môi trường chỉ còn 0,5% huyết thanh (bình thường là 10%). Thiếu huyết thanh, tế bào ngừng phân chia và nghỉ ở pha G0.', sub: 'Nhóm nghiên cứu cho rằng chính việc cho tế bào nghỉ trước khi chuyển nhân đã giúp phôi phát triển bình thường (Wilmut và cộng sự, 1997).' } },
            {
              drag: pip, to: [150, YS[0] + 8], r: 90, snap: [185, YS[0] - 30], say: 'Kéo vi ống hút tới đĩa tế bào tuyến vú của cừu A', hint: 'Kéo vi ống hút đang sáng thả vào đĩa tế bào (màu hồng) cạnh cừu A', run(next) {
                capShow(pip, false); cellDot.style.display = ''; NL.audio.play('pop'); F.tag('Vi ống hút giữ một tế bào của cừu A'); api.wait(0.5, next);
              }
            },
            {
              drag: pip, to: [X, Y], r: 150, snap: [X + 150, Y - 70], say: 'Kéo vi ống hút đặt tế bào vào sát trứng đã mất nhân', hint: 'Kéo vi ống hút đang giữ tế bào thả vào quả trứng ở giữa thị trường', run(next, d) {
                d.style.display = 'none';
                thinIn(X + R + 12, (T, out) => {
                  NL.audio.play('pop');
                  cell = api.g(F.top, X + R + 5.5, Y); api.el('circle', { cx: 0, cy: 0, r: 8, fill: '#F7EBCB', stroke: '#8A7440', 'stroke-width': 1.6 }, cell); cellNuc = api.el('circle', { cx: 0, cy: 0, r: 3.6, fill: '#9C8FE0', stroke: NB.DNA, 'stroke-width': 1.1 }, cell);
                  out(() => {
                    cellLb = nbLabel(api, F.top, 'Tế bào|của cừu A', 586, 112, X + R + 9, Y - 8); F.tag('Tế bào của cừu A nằm sát trứng');
                    env.obs('Đặt tế bào cho nhân', 'Một tế bào tuyến vú của cừu A (giống Finn Dorset, mặt trắng) được đặt sát trứng đã mất nhân'); cellDot.style.display = 'none'; d.style.display = ''; back(d, next);
                  });
                });
              }
            },
            {
              run(next) {
                // rút ống hút giữ, đặt trứng vào giữa hai điện cực của buồng dung hợp
                lb[2].remove();
                const xa = X - R - 21, xb = NB.L + 6;
                nbTween(api, 800, e => hold.set(xa + (xb - xa) * e), () => {
                  hold.g.remove(); elec = api.g(F.g, 0, 0); elec.setAttribute('opacity', 0);
                  [-1, 1].forEach(sg => { api.el('rect', { x: X + sg * 168 - 9, y: NB.T - 10, width: 18, height: NB.H + 20, fill: '#B9C2CC', stroke: '#6F7C8A', 'stroke-width': 2 }, elec); api.el('rect', { x: X + sg * 168 - 4, y: NB.T - 10, width: 4, height: NB.H + 20, fill: '#FFFFFF', opacity: .55 }, elec); });
                  const t0 = performance.now(); api.loop((dt, now) => { const k = Math.min(1, (now - t0) / 500); elec.setAttribute('opacity', k); if (k >= 1) { F.tag('Trứng nằm giữa hai điện cực'); next(); return false; } });
                });
              }
            },
            {
              tap: pul, say: 'Chạm máy phát xung điện để cho một xung điện ngắn', hint: 'Chạm vào máy phát xung điện đang sáng ở kệ bên phải', run(next) {
                const fl = api.el('rect', { x: X - 159, y: NB.T, width: 318, height: NB.H, fill: 'rgba(255,236,140,.75)' }, F.top), t0 = performance.now(), ms = 1500; NL.audio.play('ting');
                api.loop((dt, now) => {
                  const k = Math.max(0, Math.min(1, (now - t0) / ms));
                  fl.setAttribute('opacity', k < 0.3 ? (Math.sin(now / 24) > 0 ? 0.9 : 0.25) : 0);
                  // màng hai tế bào hoà vào nhau: tế bào nhỏ lùi vào trong trứng, nhân của nó to dần
                  const e = Math.max(0, (k - 0.3) / 0.7), q = e * e * (3 - 2 * e);
                  api.place(cell, X + R + 5.5 - 30 * q, Y); cell.firstChild.setAttribute('opacity', 1 - q); cellNuc.setAttribute('r', 3.6 + 4.4 * q);
                  if (k >= 1) {
                    fl.remove(); O.slit.style.display = 'none'; cellLb.remove(); cellLb = nbLabel(api, F.top, 'Nhân|của cừu A', 586, 112, X + R - 22, Y - 8); F.tag('Đã dung hợp; trứng được kích hoạt');
                    env.obs('Xung điện', 'Tế bào của cừu A dung hợp với trứng đã mất nhân; trứng được kích hoạt'); api.wait(0.8, next); return false;
                  }
                });
              }
            },
            { info: { k: 'Một xung điện, hai việc', t: 'Xung điện làm màng của hai tế bào hoà vào nhau, nên nhân của tế bào tuyến vú nằm gọn trong trứng. Cũng chính xung điện ấy kích hoạt trứng bắt đầu phân chia.', sub: 'Trứng lúc này có tế bào chất của cừu B và nhân của cừu A (Wilmut và cộng sự, 1997).' } },
            { run(next) { [holdI, pip, pul].forEach(d => { d.style.display = 'none'; }); shelf.forEach(s => { s.style.display = 'none'; }); elec.remove(); cellLb.remove(); cell.remove(); O.g.remove(); es = -1; next(); } },
            {
              wait: {
                label: 'Nuôi phôi', total: 6 * 86400, unit: 'ngày', ms: 5600, at: [786, 200], say: 'Chờ 6 ngày: phôi lớn lên trong ống dẫn trứng của cừu', tick(k) {
                  const s = k < 0.2 ? 0 : k < 0.36 ? 1 : k < 0.5 ? 2 : k < 0.64 ? 3 : k < 0.86 ? 4 : 5; if (s === es) return; es = s;
                  if (emb) emb.remove(); emb = nbEmbryo(api, F.g, X, Y, 86, s); F.tag(['1 tế bào', '2 tế bào', '4 tế bào', '8 tế bào', 'Phôi dâu', 'Phôi nang'][s]);
                }
              }
            },
            {
              run(next) {
                F.tag('Sau 6 ngày: phôi nang'); env.obs('Sau 6 ngày', 'Trứng đã dung hợp phát triển thành phôi nang (nuôi tạm trong ống dẫn trứng của một cừu cái)');
                api.wait(1, () => { emb.remove(); embI = env.item(X, Y, d => { api.el('rect', { x: -56, y: -56, width: 112, height: 112, fill: 'rgba(0,0,0,0)' }, d); nbEmbryo(api, d, 0, 0, 30, 5); nbCap(api, d, 'Phôi nang', 70); }, 1); next(); });
              }
            },
            {
              drag: () => embI, to: [58, YS[2]], r: 96, snap: [96, YS[2] + 6], say: 'Kéo phôi tới cừu C để cấy vào tử cung của nó', hint: 'Kéo phôi nang đang sáng ở giữa thị trường thả vào cừu C ở cột bên trái', run(next, d) {
                d.style.display = 'none'; NL.audio.play('pop'); labs[2].textContent = 'C · đang mang thai'; F.tag('Cừu C đang mang thai'); preg = nbSheep(api, F.g, X, Y - 44, 1.9, SH[2]);
                env.obs('Cấy phôi', 'Phôi nang được cấy vào tử cung của cừu C (giống Scottish Blackface, mặt đen)'); api.wait(0.5, next);
              }
            },
            { wait: { label: 'Cừu C mang thai', total: 148 * 86400, unit: 'ngày', ms: 5200, at: [X, NB.T + NB.H - 50], say: 'Chờ 148 ngày: cừu C mang thai rồi đẻ' } },
            {
              run(next) {
                labs[2].textContent = NAME[2]; if (preg) preg.remove(); lamb = nbSheep(api, F.g, X, Y - 18, 2.1, { face: 'w' }); NL.audio.play('ting'); F.tag('Cừu con đã chào đời');
                api.wait(1.6, () => { env.obs('Cừu con', 'Mặt trắng'); showCmp(); next(); });
              }
            },
            {
              say: 'So khuôn mặt cừu con với ba cừu mẹ rồi điền bảng', hint: 'Ở mỗi dòng của bảng bên phải, chọn «Giống» hoặc «Khác» rồi bấm «Kiểm tra»', run(next) {
                K.form(api, env, {
                  title: 'Màu mặt so với cừu con', head: ['Cừu', 'Đã góp', 'Màu mặt'], fit: 'form',
                  rows: [['A', 'Nhân', { pick: ['Giống cừu con', 'Khác cừu con'], a: 0 }], ['B', 'Trứng', { pick: ['Giống cừu con', 'Khác cừu con'], a: 1 }], ['C', 'Mang thai', { pick: ['Giống cừu con', 'Khác cừu con'], a: 1 }]],
                  why: () => 'Em nhìn lại khuôn mặt cừu con: mặt nó trắng hay đen? Rồi so với từng cừu mẹ.'
                }, (vals, d) => { env.obs('So sánh', 'Cừu con mặt trắng giống cừu A (cho nhân), khác cừu B (cho trứng) và cừu C (mang thai hộ)'); api.wait(0.7, () => { d.remove(); next(); }); });
              }
            },
            {
              run(next) {
                env.refit('panel', true); env.say('Em thử một giả thuyết khác rồi đối chiếu với kết quả'); env.hint('Trả lời câu hỏi ở khung bên phải');
                env.ask({
                  q: 'Nếu tế bào chất của trứng quy định đặc điểm thì cừu con phải giống con nào?', a: 0,
                  o: ['Giống cừu B, con đã cho trứng', 'Giống cừu A, con đã cho nhân', 'Giống cừu C, con đã mang thai hộ', 'Không giống con nào trong ba con'],
                  whys: ['', 'Cừu A chỉ cho nhân. Nếu tế bào chất của trứng quy định đặc điểm thì phải nhìn vào con đã cho trứng.', 'Cừu C chỉ mang thai hộ: nó không cho nhân, cũng không cho tế bào chất của trứng.', 'Tế bào chất của trứng là của cừu B. Nếu nó quy định đặc điểm thì cừu con phải giống cừu B.'],
                  e: 'Trứng là của cừu B mặt đen, nên theo giả thuyết này cừu con phải mặt đen. Thực tế nó mặt trắng như cừu A: giả thuyết bị bác bỏ.'
                }, '🤔 Thử một giả thuyết', () => next());
              }
            },
            {
              run(next) {
                env.say('Từ cả hai phần, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                env.ask({
                  q: 'Từ cả hai phần, thông tin quy định đặc điểm của cơ thể nằm chủ yếu ở đâu?', a: 0,
                  o: ['Trong nhân của tế bào', 'Trong tế bào chất của trứng', 'Trong cơ thể con mang thai hộ', 'Trong môi trường nuôi phôi'],
                  whys: ['', 'Tế bào chất của trứng là của ếch kiểu dại và của cừu B, nhưng con sinh ra lại giống bên cho nhân.', 'Cừu C mang thai suốt 148 ngày mà cừu con vẫn không có mặt đen như nó.', 'Phôi cừu còn được nuôi tạm 6 ngày ở một cừu cái khác, nhưng cừu con vẫn giống cừu cho nhân.'],
                  e: 'Ở ếch cũng như ở cừu, con sinh ra mang đặc điểm của bên cho nhân. Thông tin di truyền quy định các đặc điểm ấy nằm trong nhân tế bào.'
                }, '🧠 Kết luận', () => { env.concl('Cừu con mặt trắng như cừu A cho nhân: thông tin quy định đặc điểm của cơ thể nằm chủ yếu trong nhân'); next(); });
              }
            },
            {
              run(next) {
                env.card({
                  kicker: '📊 Một cừu con từ 277 lần thử', text: 'Số thật của nhóm Wilmut (1997) với tế bào tuyến vú: 277 cặp tế bào – trứng dung hợp → thu lại 247 → 29 phôi dâu hoặc phôi nang → cấy vào 13 cừu cái → 1 cừu mang thai → 1 cừu con, đặt tên là Dolly.',
                  sub: 'Dolly chào đời ngày 5/7/1996 sau 148 ngày mang thai, nặng 6,6 kg.', btn: 'Tiếp ➜'
                }, next);
              }
            },
            {
              run(next) {
                env.say('Em tính tỉ lệ thành công từ số của bài báo'); env.hint('Lấy số cừu con chia cho số cặp dung hợp rồi đổi ra phần trăm');
                env.ask({
                  q: 'Từ 277 cặp dung hợp chỉ có 1 cừu con ra đời. Tỉ lệ ấy vào khoảng bao nhiêu?', a: 0,
                  o: ['Khoảng 0,4%', 'Khoảng 4%', 'Khoảng 10%', 'Khoảng 28%'],
                  whys: ['', '4% nghĩa là cứ 100 cặp thì được 4 cừu con, tức 277 cặp phải cho khoảng 11 cừu con.', '10% ứng với khoảng 28 cừu con từ 277 cặp; thực tế chỉ có 1.', '28% ứng với khoảng 78 cừu con từ 277 cặp; thực tế chỉ có 1.'],
                  e: '1 : 277 ≈ 0,0036, tức khoảng 0,4%. Chuyển nhân từ tế bào đã biệt hoá là việc rất khó thành công.'
                }, '🧮 Tính', () => { env.calc('Tỉ lệ cừu con trên số cặp dung hợp', '1 : 277 ≈ 0,4%'); env.refit('full', true); next(); }, true);
              }
            },
            {
              run(next) {
                env.card({
                  kicker: '🧬 Dolly có giống hệt cừu A không?', text: 'Nhân của Dolly là của cừu A, nên các đặc điểm do nhân quy định giống cừu A. Nhưng ti thể nằm trong tế bào chất và có DNA riêng: phân tích cho thấy DNA ti thể của Dolly đến hoàn toàn từ trứng nhận (Evans và cộng sự, 1999).',
                  sub: 'Vì vậy Dolly là bản sao của cừu A về nhân, còn DNA ti thể thì theo cừu cho trứng.', btn: 'Đã hiểu ➜'
                }, next);
              }
            }
          ], () => env.finish('Em đã đi hết quy trình tạo ra cừu Dolly'));
        }
      }
    ]
  });
  // =====================================================================================================
  // TB42 · NUÔI CẤY MÔ THỰC VẬT (MÔ PHỎNG nhân giống lan Dendrobium trong ống nghiệm, ba phần: lấy mẫu và khử trùng · cấy và chọn môi trường · ra vườn ươm)
  // Nguồn. Quy tắc hai hormone: Skoog & Miller 1957 (Symp Soc Exp Biol 11: 118–130, chưa đọc bản gốc), theo Melnyk 2023, Quantitative Plant Biology, doi 10.1017/qpb.2023.9 (đọc toàn văn, theo PubMed):
  //   ở mô sẹo thuốc lá, auxin cao và cytokinin thấp cho rễ; cytokinin cao và auxin thấp cho chồi; cả hai cùng cao cho mô sẹo; chỉ có một trong hai thì mô mọc kém. Bài không ghi nồng độ.
  // Khử trùng và tạo mô sẹo: Ma, Khoo, Lee, Soon & Shukor 2020, Plant Science Today 7(3): 476–482, doi 10.14719/pst.2020.7.3.724 (bản PDF, đọc qua bản tóm tắt tự động): đoạn thân giữa hai đốt của lan
  //   Dendrobium aurantiacum; ngâm chất tẩy rửa 30 phút, xả nước 15 phút; cồn 70% 5 phút rồi nước Clorox (NaOCl 6%) pha 20% trong 15 phút: sau 2 tuần 16,7 ± 5,8% mẫu nhiễm, sau 1 tháng 73,3 ± 5,8% mẫu sống
  //   (30 mẫu mỗi cách); Clorox 5% trong 5 phút: 100% mẫu nhiễm; Clorox 30%: nhiễm 13,3% nhưng 33,3% mẫu hoá nâu. Môi trường MS + 2,4-D 1,0 mg/L + kinetin 0,5 mg/L: thấy mô sẹo sau 5 ngày.
  // Từ mô sẹo ra cây con: Khosravi, Kadir, Kazemin, Zaman & De Silva 2008, African Journal of Biotechnology 7(22): 4093–4099 (bản PDF, đọc qua bản tóm tắt tự động): lan Dendrobium «Serdang Beauty»;
  //   mô sẹo trên MS + kinetin 1 mg/L: 80% mẫu ra cây con, 4–5 cây mỗi mẫu, cây con hiện ra sau khoảng 8 tuần; chỉ có auxin NAA 1,5 mg/L: 1,6 cây mỗi mẫu (không khác đối chứng); không hormone: 10% mẫu, 0,4 cây;
  //   mẫu lá và mẫu đầu rễ hoá nâu, không tạo mô sẹo; ra giá thể trong buồng phun sương 28 °C, ẩm 60%: sống 80–100% sau 16 tuần.
  // Rễ và chồi ở cây con: Nongdam & Tikendra 2014, The Scientific World Journal 2014: 740150, doi 10.1155/2014/740150 (đọc toàn văn, theo PubMed): lan Dendrobium chrysotoxum; chuyển cây con từ môi trường
  //   BAP 2,5 + IBA 0,8 mg/L sang BAP 0,5 + IBA 3,0 mg/L: sau 2 tuần số rễ mỗi cây tăng từ 5,3 ± 0,9 lên 13,2 ± 1,3, số chồi giảm từ 4,1 ± 1,1 xuống 3,4 ± 0,4; sang BAP 3,5 + IBA 0,5 mg/L: ra chồi rõ, rễ tăng ít;
  //   khâu huấn luyện cây con là khâu hao cây (bài nêu tỉ lệ chết cao ở khâu này là một trở ngại của nhân giống loài lan này).
  // BA NGHIÊN CỨU LÀM TRÊN BA LOẠI LAN DENDROBIUM KHÁC NHAU: trong bài, mỗi chặng ghi theo đúng nghiên cứu của chặng đó. SỐ TÍNH: tổng thời gian 5 ngày + 8 tuần + 2 tuần + 16 tuần ≈ 27 tuần.
  // SỐ MINH HOẠ: hình cây, mẫu, bình nuôi, dụng cụ; số lần rửa nước cất vô trùng (nguồn không ghi); cách hơ dụng cụ.
  // =====================================================================================================
  const TC = { INK: '#1F4E79', GL: '#7FA6C4', AGAR: '#F0E3B2', LEAF: '#5E9E45', LEAF2: '#3E7A2F', STEM: '#A9C46A', CAL: '#F4EBCF' };
  // ---------- cây lan Dendrobium mẹ trong chậu (gốc toạ độ ở giữa miệng chậu); trả về toạ độ chỗ cắt trên thân giữa ----------
  function tcPlant(api, p, x, y, s) {
    const g = nbSc(api, api.g(p, x, y), s), e = (t, a) => api.el(t, a, g);
    e('ellipse', { cx: 2, cy: 50, rx: 44, ry: 7, fill: 'rgba(40,50,60,.14)' });
    const leaf = (x0, y0, len, ang, col) => e('path', { d: `M0 0 Q${len * 0.5} ${-len * 0.2} ${len} 0 Q${len * 0.5} ${len * 0.2} 0 0 Z`, fill: col || TC.LEAF, stroke: TC.LEAF2, 'stroke-width': 1.3, 'stroke-linejoin': 'round', transform: `translate(${x0} ${y0}) rotate(${ang})` });
    // thân (giả hành) chia đốt: x0 chân thân, h chiều cao, lean độ nghiêng ở ngọn
    const cane = (x0, h, lean, nl) => {
      const top = [x0 + lean, -6 - h], at = t => [x0 + lean * t * t, -6 - h * t];
      for (let i = nl; i >= 1; i--) { const t = 1 - (i - 0.5) * 0.11, q = at(t), sg = i % 2 ? 1 : -1; leaf(q[0], q[1], 46 - i * 2, sg > 0 ? -28 : -152); }
      const d = `M${x0} -4 Q${x0} ${-6 - h * 0.5} ${top[0]} ${top[1]}`;
      e('path', { d, fill: 'none', stroke: '#62822F', 'stroke-width': 13, 'stroke-linecap': 'round' }); e('path', { d, fill: 'none', stroke: TC.STEM, 'stroke-width': 9.4, 'stroke-linecap': 'round' });
      e('path', { d: `M${x0 - 2.4} -8 Q${x0 - 2.4} ${-6 - h * 0.5} ${top[0] - 2.4} ${top[1] + 4}`, fill: 'none', stroke: '#CFE08F', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: .8 });
      for (let k = 1; k * 21 < h - 6; k++) { const q = at(k * 21 / h); e('line', { x1: q[0] - 6.2, y1: q[1], x2: q[0] + 6.2, y2: q[1], stroke: '#62822F', 'stroke-width': 1.6, 'stroke-linecap': 'round' }); }
      return at;
    };
    cane(-20, 96, -22, 4); const mid = cane(4, 138, 8, 5); cane(24, 80, 26, 3);
    // cành hoa nhỏ ở ngọn thân giữa
    [[22, -150, 7], [32, -140, 6], [14, -160, 6]].forEach(q => { for (let i = 0; i < 5; i++) { const a = Math.PI * 2 * i / 5; e('ellipse', { cx: q[0] + Math.cos(a) * q[2] * 0.75, cy: q[1] + Math.sin(a) * q[2] * 0.75, rx: q[2] * 0.62, ry: q[2] * 0.36, fill: '#F4B9DD', stroke: '#A9508F', 'stroke-width': .9, transform: `rotate(${a * 180 / Math.PI} ${q[0] + Math.cos(a) * q[2] * 0.75} ${q[1] + Math.sin(a) * q[2] * 0.75})` }); } e('circle', { cx: q[0], cy: q[1], r: q[2] * 0.3, fill: '#8E2C77' }); });
    // chậu và giá thể
    e('path', { d: 'M-38 0 L38 0 L30 44 L-30 44 Z', fill: '#C97B4A', stroke: '#8A4E2A', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('rect', { x: -43, y: -9, width: 86, height: 13, rx: 4.5, fill: '#D98A58', stroke: '#8A4E2A', 'stroke-width': 2 });
    e('path', { d: 'M-28 6 L-24 40', stroke: '#E7A77A', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .7 });
    const c = mid(0.52);
    return { g, cut: [x + c[0] * s, y + c[1] * s] };
  }
  // ---------- mẫu cấy: một đoạn thân giữa hai đốt (nằm ngang, dài khoảng 34); kind: 'ok' xanh · 'brown' hoá nâu ----------
  function tcSeg(api, d, kind) {
    const e = (t, a) => api.el(t, a, d), br = kind === 'brown';
    e('rect', { x: -17, y: -6.5, width: 34, height: 13, rx: 5, fill: br ? '#9B7B4B' : TC.STEM, stroke: br ? '#5E4526' : '#62822F', 'stroke-width': 1.8 });
    [-9, 9].forEach(v => e('line', { x1: v, y1: -6.5, x2: v, y2: 6.5, stroke: br ? '#5E4526' : '#62822F', 'stroke-width': 1.6 }));
    e('line', { x1: -13, y1: -3, x2: 13, y2: -3, stroke: br ? '#C1A377' : '#D6E79A', 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: .85 });
  }
  // ---------- cốc thuỷ tinh đựng dung dịch (gốc ở giữa đáy cốc); col: màu dung dịch ----------
  function tcBeaker(api, p, x, y, col, sc) {
    const g = nbSc(api, api.g(p, x, y), sc), e = (t, a) => api.el(t, a, g);
    e('ellipse', { cx: 2, cy: 2, rx: 38, ry: 6, fill: 'rgba(40,50,60,.13)' });
    e('path', { d: 'M-30 -40 L-30 -6 Q-30 0 -24 0 L24 0 Q30 0 30 -6 L30 -40 Z', fill: col });
    e('path', { d: 'M-33 -74 L-30 -70 L-30 -6 Q-30 0 -24 0 L24 0 Q30 0 30 -6 L30 -70 L34 -76', fill: 'rgba(230,243,252,.35)', stroke: TC.GL, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    e('line', { x1: -30, y1: -40, x2: 30, y2: -40, stroke: 'rgba(90,140,180,.55)', 'stroke-width': 1.5 });
    [-56, -48, -32, -24].forEach(v => e('line', { x1: 18, y1: v, x2: 27, y2: v, stroke: 'rgba(90,140,180,.6)', 'stroke-width': 1.2 }));
    e('line', { x1: -24, y1: -64, x2: -24, y2: -14, stroke: '#FFFFFF', 'stroke-width': 2.6, opacity: .75, 'stroke-linecap': 'round' });
    return { g, top: [x, y - 40 * (sc || 1)] };
  }
  // ---------- bình nuôi cấy (lọ thuỷ tinh có nắp, đáy là lớp môi trường thạch). Gốc ở giữa đáy bình. set(kind) vẽ lại thứ nằm trong bình ----------
  // kind: '' bình chưa cấy · 'explant' mẫu mới cấy · 'callus' mẫu có mô sẹo · 'lump' khối mô sẹo · 'few' mô sẹo lớn, chỉ một chồi nhỏ · 'shoots' mô sẹo ra 4–5 chồi
  //       'moreshoots' cây con thêm chồi, ít rễ · 'rooted' cây con nhiều rễ · 'mould' mẫu bị nấm mốc phủ · 'brown' mẫu hoá nâu
  function tcJar(api, p, x, y, s) {
    const g = nbSc(api, api.g(p, x, y), s), e = (t, a, q) => api.el(t, a, q || g), W = 38, H = 96, AG = 26;
    e('ellipse', { cx: 2, cy: 2, rx: W + 8, ry: 6, fill: 'rgba(40,50,60,.13)' });
    e('path', { d: `M${-W} ${-AG} L${-W} -6 Q${-W} 0 ${-W + 6} 0 L${W - 6} 0 Q${W} 0 ${W} -6 L${W} ${-AG} Z`, fill: TC.AGAR });
    e('line', { x1: -W, y1: -AG, x2: W, y2: -AG, stroke: '#CDBB7E', 'stroke-width': 1.4 });
    const inside = api.g(g, 0, -AG), roots = api.g(g, 0, -AG);
    e('path', { d: `M${-W} ${-H + 8} L${-W} -6 Q${-W} 0 ${-W + 6} 0 L${W - 6} 0 Q${W} 0 ${W} -6 L${W} ${-H + 8} Q${W} ${-H} ${W - 8} ${-H} L${-W + 8} ${-H} Q${-W} ${-H} ${-W} ${-H + 8} Z`, fill: 'rgba(230,243,252,.28)', stroke: TC.GL, 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
    const lid = e('rect', { x: -W + 6, y: -H - 12, width: 2 * W - 12, height: 14, rx: 4, fill: '#E9EEF3', stroke: '#8FA3B5', 'stroke-width': 2 });
    e('line', { x1: -W + 7, y1: -H + 14, x2: -W + 7, y2: -30, stroke: '#FFFFFF', 'stroke-width': 2.8, opacity: .7, 'stroke-linecap': 'round' });
    const lump = (cx, cy, r, n, sd) => { const R0 = SC.rng(sd); for (let i = 0; i < n; i++) { const a = R0() * 6.283, d = Math.sqrt(R0()) * r; e('circle', { cx: cx + Math.cos(a) * d, cy: cy + Math.sin(a) * d * 0.7 - r * 0.25, r: r * (0.3 + R0() * 0.22), fill: TC.CAL, stroke: '#C9B98A', 'stroke-width': 1 }, inside); } };
    const shoot = (cx, cy, h, q) => { e('path', { d: `M${cx} ${cy} Q${cx - 1} ${cy - h * 0.5} ${cx} ${cy - h}`, fill: 'none', stroke: TC.LEAF2, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, q || inside); [[-1, 0.55], [1, 0.8], [-1, 1]].forEach(z => e('path', { d: `M0 0 Q${z[0] * h * 0.3} ${-h * 0.14} ${z[0] * h * 0.5} ${-h * 0.05} Q${z[0] * h * 0.26} ${h * 0.05} 0 0 Z`, fill: TC.LEAF, stroke: TC.LEAF2, 'stroke-width': .9, transform: `translate(${cx} ${cy - h * z[1]}) rotate(${z[0] * -24})` }, q || inside)); };
    const root = (cx, n, len) => { for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * 3.2; e('path', { d: `M${cx} 0 q${dx * 1.2} ${len * 0.5} ${dx * 2} ${len}`, fill: 'none', stroke: '#8F7C45', 'stroke-width': 2.8, 'stroke-linecap': 'round' }, roots); e('path', { d: `M${cx} 0 q${dx * 1.2} ${len * 0.5} ${dx * 2} ${len}`, fill: 'none', stroke: '#FFFDF2', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, roots); } };
    const J = {
      g, kind: '', top: [x, y - (H + 12) * (s || 1)], mid: [x, y - 50 * (s || 1)],
      // mở nắp: nắp nhấc lên và nghiêng sang trái, chừa miệng bình cho kẹp đưa mẫu vào
      open(on) { if (on) lid.setAttribute('transform', `translate(-22 -24) rotate(-24 ${-W + 6} ${-H - 5})`); else lid.removeAttribute('transform'); },
      set(kind) {
        J.kind = kind; inside.innerHTML = ''; roots.innerHTML = '';
        const seg = k => { const q = api.g(inside, 0, -7); q._extra = ' scale(.8)'; api.place(q); tcSeg(api, q, k); };
        if (kind === 'explant') seg('ok');
        else if (kind === 'brown') seg('brown');
        else if (kind === 'callus') { seg('ok'); lump(-15, -6, 6, 6, 3); lump(15, -6, 6, 6, 4); }
        else if (kind === 'lump') lump(0, -6, 17, 22, 5);
        else if (kind === 'few') { lump(0, -7, 20, 28, 6); shoot(9, -22, 12); }
        else if (kind === 'shoots') { lump(0, -5, 15, 18, 7); [[-16, -14, 22], [-7, -18, 30], [3, -19, 34], [12, -17, 27], [20, -12, 20]].forEach(q => shoot(q[0], q[1], q[2])); }
        else if (kind === 'moreshoots') { [[-22, -2, 30], [-12, -3, 40], [-3, -3, 46], [7, -3, 42], [16, -3, 34], [24, -2, 26]].forEach(q => shoot(q[0], q[1], q[2])); root(-12, 2, 9); root(7, 2, 9); }
        else if (kind === 'plants') [[-18, -2, 34], [0, -3, 42], [18, -2, 36]].forEach(q => shoot(q[0], q[1], q[2]));
        else if (kind === 'rooted') { [[-18, -2, 38], [0, -3, 48], [18, -2, 40]].forEach(q => shoot(q[0], q[1], q[2])); root(-18, 5, 20); root(0, 6, 21); root(18, 5, 20); }
        else if (kind === 'rooted2') { [[-18, -2, 38], [18, -2, 40]].forEach(q => shoot(q[0], q[1], q[2])); root(-18, 5, 20); root(18, 5, 20); }
        else if (kind === 'mould') {
          seg('brown'); const R0 = SC.rng(9);
          for (let i = 0; i < 26; i++) { const cx = -30 + R0() * 60, cy = -3 - R0() * 13, r = 4 + R0() * 6; e('circle', { cx, cy, r, fill: i % 3 ? 'rgba(150,165,150,.8)' : 'rgba(90,120,95,.85)', stroke: 'rgba(235,240,232,.95)', 'stroke-width': 1.6, 'stroke-dasharray': '1.4 1.6' }, inside); }
          for (let i = 0; i < 9; i++) e('circle', { cx: -26 + R0() * 52, cy: -6 - R0() * 12, r: 1.6, fill: '#2F3B30' }, inside);
        }
      }
    };
    return J;
  }
  const tcJarSvg = (api, kind) => { const v = api.el('svg', { viewBox: '-62 -122 124 134', xmlns: 'http://www.w3.org/2000/svg', style: 'width:min(100%,190px);max-height:28vh' }); tcJar(api, v, 0, 0, 1).set(kind); return v.outerHTML; };
  // ---------- tủ cấy vô trùng nhìn từ phía người ngồi: hộp kính có quạt lọc ở trên; mọi thứ bên trong vẽ vào g ----------
  function tcHood(api, p, x, y, w, h) {
    const f = api.g(p, 0, 0), e = (t, a) => api.el(t, a, f);
    e('rect', { x: x - 10, y: y - 34, width: w + 20, height: 40, rx: 8, fill: '#C9D3DC', stroke: '#7F8E9C', 'stroke-width': 2 });
    for (let i = 0; i < 14; i++) e('line', { x1: x + 14 + i * (w - 28) / 13, y1: y - 26, x2: x + 14 + i * (w - 28) / 13, y2: y - 6, stroke: '#9AA8B5', 'stroke-width': 2, 'stroke-linecap': 'round' });
    e('rect', { x: x - 10, y, width: w + 20, height: h, fill: '#F3F8FB', stroke: '#7F8E9C', 'stroke-width': 2 });
    e('rect', { x: x - 10, y: y + h - 14, width: w + 20, height: 22, rx: 4, fill: '#DDE4EA', stroke: '#7F8E9C', 'stroke-width': 2 });
    e('rect', { x: x - 10, y, width: w + 20, height: 26, fill: 'rgba(170,205,230,.32)' });
    e('line', { x1: x - 10, y1: y + 26, x2: x + w + 10, y2: y + 26, stroke: '#8FB0C8', 'stroke-width': 2 });
    const g = api.g(f, 0, 0);
    return { f, g, floor: y + h - 14 };
  }
  // ---------- chậu ươm có giá thể rời; plant: 1 = cây con vừa trồng, 2 = cây đã lớn hơn; gốc ở giữa miệng chậu ----------
  function tcPot(api, p, x, y, s, plant) {
    const g = nbSc(api, api.g(p, x, y), s), e = (t, a, q) => api.el(t, a, q || g);
    e('ellipse', { cx: 2, cy: 40, rx: 34, ry: 6, fill: 'rgba(40,50,60,.14)' });
    if (plant) {
      const pg = api.g(g, 0, -2); pg._extra = plant === 2 ? ' scale(1.42)' : ''; api.place(pg, 0, -2);
      [[-8, 26, -100], [0, 34, -88], [8, 28, -74]].forEach(q => e('path', { d: `M${q[0] * 0.3} 0 Q${q[0]} ${-q[1] * 0.5} ${q[0] * 1.4} ${-q[1]}`, fill: 'none', stroke: TC.LEAF2, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, pg));
      [[-12, -22, -150], [12, -26, -32], [-4, -34, -112], [6, -18, -24], [-10, -10, -160]].concat(plant === 2 ? [[10, -10, -16], [-14, -30, -138]] : []).forEach(q => e('path', { d: 'M0 0 Q9 -5 19 0 Q9 5 0 0 Z', fill: TC.LEAF, stroke: TC.LEAF2, 'stroke-width': 1, transform: `translate(${q[0]} ${q[1]}) rotate(${q[2]})` }, pg));
    }
    e('path', { d: 'M-29 0 L29 0 L23 36 L-23 36 Z', fill: '#C97B4A', stroke: '#8A4E2A', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('rect', { x: -33, y: -7, width: 66, height: 11, rx: 4, fill: '#D98A58', stroke: '#8A4E2A', 'stroke-width': 2 });
    [[-20, -6, '#3A3A3A'], [-9, -8, '#7A5230'], [2, -6, '#3A3A3A'], [12, -8, '#7A5230'], [21, -6, '#3A3A3A']].forEach(q => e('rect', { x: q[0] - 5, y: q[1] - 3, width: 10, height: 7, rx: 2, fill: q[2], stroke: '#1F1F1F', 'stroke-width': .8, transform: `rotate(${q[0]} ${q[0]} ${q[1]})` }));
    return g;
  }
  // chụp phun sương giữ ẩm (vòm trong suốt có giọt nước)
  function tcDome(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -44, y: -52, width: 88, height: 84, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-38 26 L-38 -14 Q-38 -48 0 -48 Q38 -48 38 -14 L38 26 Z', fill: 'rgba(210,235,250,.38)', stroke: TC.GL, 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-28 -12 Q-26 -36 -6 -40', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3, opacity: .8, 'stroke-linecap': 'round' });
    [[-20, 4], [-8, -18], [10, -6], [22, 10], [2, 14], [-26, 18], [18, -24]].forEach(q => e('path', { d: `M${q[0]} ${q[1] - 4} q3.4 4.6 0 7 q-3.4 -2.4 0 -7 Z`, fill: 'rgba(120,180,225,.85)' }));
  }
  // dao mổ cầm tay (lưỡi ở dưới bên trái)
  function tcScalpel(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -38, y: -40, width: 78, height: 80, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-4 6 L24 -22 L32 -14 L4 14 Z', fill: '#8E9BAA', stroke: '#5B6876', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-30 32 Q-24 12 -6 4 L6 16 Q-8 28 -30 32 Z', fill: '#E3E9EF', stroke: '#6F7C8A', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
    e('line', { x1: 2, y1: 6, x2: 24, y2: -16, stroke: '#FFFFFF', 'stroke-width': 1.6, opacity: .6, 'stroke-linecap': 'round' });
  }
  // kẹp (panh) cầm tay to hơn bản dùng chung, có thể kẹp sẵn một mẫu ở đầu kẹp; trả về nhóm «thứ đang kẹp»
  function tcForceps(api, d) {
    const e = (t, a, q) => api.el(t, a, q || d);
    e('rect', { x: -38, y: -40, width: 78, height: 80, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-28 30 L-23 35 L24 -16 L30 -32 L14 -24 Z', fill: '#C9D3DC', stroke: '#6F7C8A', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-21 26 L19 -19', stroke: '#8E9BAA', 'stroke-width': 2 });
    const hold = api.g(d, -26, 33); hold.style.display = 'none';
    return hold;
  }
  // ---------- nhật kí ảnh: mỗi mốc một ô ảnh. list: [{ t: '5 ngày', n: 'Mô sẹo', k: 'cut' | 'pot' | kiểu hình trong bình }] ; cw: bề rộng một ô ----------
  function tcLog(api, p, x, y, list, cw) {
    const g = api.g(p, 0, 0), f = fs(12.5), w = cw || 118, h = 112 + 2 * f + 10;
    list.forEach((it, i) => {
      const x0 = x + i * (w + 14), cx = x0 + w / 2;
      if (i) api.el('path', { d: `M${x0 - 12} ${y + 56} l8 0 m-4 -4 l4 4 l-4 4`, fill: 'none', stroke: '#6E8CA6', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      api.el('rect', { x: x0, y, width: w, height: h, rx: 12, fill: '#FFFFFF', stroke: '#B7C7D5', 'stroke-width': 1.8 }, g);
      api.el('rect', { x: x0 + 6, y: y + 6, width: w - 12, height: 100, rx: 8, fill: '#EEF4F8' }, g);
      if (it.k === 'cut') { const q = api.g(g, cx, y + 58); q._extra = ' scale(1.5)'; api.place(q); tcSeg(api, q, 'ok'); }
      else if (it.k === 'pot') tcPot(api, g, cx, y + 70, 0.8, 2);
      else tcJar(api, g, cx, y + 100, 0.78).set(it.k);
      api.text(g, cx, y + 112 + f * 0.8, it.t, f, '#2E7D4F', 800); api.text(g, cx, y + 114 + f * 1.85, it.n, f, TC.INK, 800);
    });
    return { g, w: list.length * (w + 14) - 14, h };
  }
  Object.assign(NL._nb, { tcPlant, tcSeg, tcBeaker, tcJar, tcJarSvg, tcHood, tcPot, tcDome, tcScalpel, tcForceps, tcLog });

  D({
    id: 'TB42', code: 'TB 4.2', name: 'Nuôi cấy mô thực vật', icon: '🌱', grade: 'Sinh học 10 · Công nghệ tế bào',
    hook: 'Từ một mẩu thân nhỏ, phòng nuôi cấy mô tạo ra được rất nhiều cây lan con. Một mẩu mô trở thành cây hoàn chỉnh qua những bước nào?',
    goal: 'Trong mô phỏng này, em nhân giống một cây lan Dendrobium trong bình nuôi: lấy mẫu, khử trùng, cấy vô trùng, chọn môi trường có hormone phù hợp cho từng giai đoạn, rồi đưa cây con ra vườn ươm.',
    predict: { q: 'Em dự đoán: muốn khối mô sẹo mọc ra chồi, môi trường nuôi cần nhiều hormone nào hơn?', o: ['Nhiều cytokinin hơn auxin', 'Nhiều auxin hơn cytokinin', 'Hai hormone nhiều ngang nhau', 'Không cần hormone nào cả'], a: 0 },
    truth: 'mô sẹo lan ra cây con khi môi trường có cytokinin (kinetin); khi auxin cao, cytokinin thấp thì cây con ra nhiều rễ.',
    param: 'Mô phỏng nhân giống lan Dendrobium bằng nuôi cấy mô · mẫu cấy là đoạn thân giữa hai đốt · khử trùng bằng cồn 70% và nước Clorox 20% · ba bình môi trường: tạo mô sẹo, tạo chồi, tạo rễ · buồng phun sương',
    conclusion: 'Một mẩu mô đã khử trùng, nuôi trong điều kiện vô trùng, lần lượt tạo mô sẹo, ra chồi rồi ra rễ thành cây hoàn chỉnh. Tỉ lệ giữa cytokinin và auxin trong môi trường quyết định mô ra chồi hay ra rễ: nhiều cytokinin thì ra chồi, nhiều auxin thì ra rễ. Cơ sở của kĩ thuật này là tính toàn năng của tế bào thực vật.',
    note: 'Đây là mô phỏng; mọi hình là hình vẽ. Ba chặng của bài lấy số từ ba nghiên cứu trên ba loại lan Dendrobium khác nhau, nên đây không phải một quy trình đã được làm trọn vẹn trên một cây. Khử trùng và tạo mô sẹo: Ma và cộng sự (2020, Plant Science Today 7: 476–482), lan Dendrobium aurantiacum, mỗi cách khử trùng 30 lần lặp: cồn 70% 5 phút rồi nước Clorox 20% 15 phút cho 16,7% mẫu nhiễm sau 2 tuần, 73,3% mẫu sống sau 1 tháng, 3,3% mẫu hoá nâu (số trong bảng và tóm tắt của bài; phần kết luận của bài lại ghi 83,3% mẫu sống); các cách dùng Clorox 5% có từ 60% mẫu nhiễm trở lên; một cách dùng Clorox 30% có 13,3% mẫu nhiễm, 86,7% mẫu sống nhưng 33,3% mẫu hoá nâu, và các tác giả chọn mức 20%; mô sẹo thấy được sau 5 ngày trên môi trường có 2,4-D 1,0 mg/L và kinetin 0,5 mg/L. Từ mô sẹo ra cây con: Khosravi và cộng sự (2008, African Journal of Biotechnology 7: 4093–4099), lan Dendrobium «Serdang Beauty»: kinetin 1 mg/L cho 80% mẫu ra cây con, 4–5 cây mỗi mẫu, sau khoảng 8 tuần; chỉ có auxin NAA 1,5 mg/L cho 1,6 cây; không hormone cho 0,4 cây; mẫu lá và mẫu đầu rễ bị hoại tử; ra giá thể (than củi, đá vụn, mùn cưa) trong buồng phun sương 28 °C, ẩm 60% thì sống 80–100% sau 16 tuần. Ra rễ: Nongdam và Tikendra (2014, The Scientific World Journal, bài số 740150), cây con lan Dendrobium chrysotoxum gieo từ hạt: chuyển từ môi trường BAP 2,5 + IBA 0,8 mg/L sang IBA 3,0 + BAP 0,5 mg/L thì số rễ mỗi cây tăng từ 5,3 lên 13,2, số chồi từ 4,1 xuống 3,4; sang BAP 3,5 + IBA 0,5 mg/L thì số chồi lên 5,7, số rễ lên 7,5 (số đo ghi 2 tuần sau khi chuyển). Quy tắc «cytokinin cao ra chồi, auxin cao ra rễ, hai chất cùng cao ra mô sẹo» là của Skoog và Miller (1957) trên thuốc lá, theo bài tổng quan của Melnyk (2023); em chưa tìm được nguồn mở ghi nồng độ của thí nghiệm năm 1957. Số tính: 5 ngày + 8 tuần + 2 tuần + 16 tuần ≈ 27 tuần (chỉ cộng các chặng có trong bài; thời gian nuôi cho mô sẹo đủ lớn để tách không có trong các nguồn đã đọc). Phần minh hoạ, không lấy từ số đo: hình dạng cây, mẫu, mô sẹo, bình bị nhiễm; việc hơ kẹp trước mỗi lần gắp là thao tác vô trùng thông thường; việc rửa lại bằng nước cất vô trùng có trong bài của Nongdam và Tikendra (4–5 lần, sau khi khử trùng quả lan), bài của Ma và cộng sự không ghi.',
    tests: [
      {
        n: 'Lấy mẫu và khử trùng', short: 'Khử trùng', label: 'Phần 1/3 · Khử trùng mẫu', say: 'Em lấy phần nào của cây lan mẹ để làm mẫu cấy?', hint: 'Chọn một phương án ở bảng bên phải',
        custom(api, g, env) {
          // hai cảnh dùng chung một khung: cảnh A (cây lan mẹ, dao mổ, đĩa) để cắt mẫu; cảnh B (đĩa và ba cốc lớn) để khử trùng
          const ph = env.PH() > 1, main = api.g(g, 0, 0), lf = fs(13.5), gA = api.g(main, 0, 0), gD = api.g(main, 0, 0), gB = api.g(main, 0, 0);
          const two = (p, x, y, a, b, f, c) => { const t = api.text(p, x, y, a, f || lf, c || TC.INK, 800); return [t, b ? api.text(p, x, y + (f || lf) + 2, b, f || lf, c || TC.INK, 800) : null]; };
          const P = tcPlant(api, gA, 430, 296, 1.3); two(gA, 430, 376 + lf * 0.8, 'Cây lan mẹ', 'Dendrobium')[1].setAttribute('font-style', 'italic');
          const shelf = api.el('rect', { x: 620, y: 176, width: 160, height: 8, rx: 4, fill: '#C99A6B' }, gA);
          // đĩa Petri đặt mẫu vừa cắt
          const DX = 172, DY = 318;
          api.el('ellipse', { cx: DX + 2, cy: DY + 14, rx: 60, ry: 9, fill: 'rgba(40,50,60,.12)' }, gD);
          api.el('path', { d: `M${DX - 56} ${DY} L${DX - 56} ${DY + 9} A56 15 0 0 0 ${DX + 56} ${DY + 9} L${DX + 56} ${DY} Z`, fill: 'rgba(214,232,244,.8)', stroke: TC.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' }, gD);
          api.el('ellipse', { cx: DX, cy: DY, rx: 56, ry: 15, fill: 'rgba(232,244,251,.95)', stroke: TC.GL, 'stroke-width': 2 }, gD);
          api.text(gD, DX, 350 + lf * 0.8, 'Đĩa đựng mẫu', lf, TC.INK, 800);
          const BK = [[372, 'rgba(206,232,250,.78)', 'Cồn 70%', ''], [542, 'rgba(228,238,168,.82)', 'Nước Clorox', '20%'], [712, 'rgba(226,243,252,.55)', 'Nước cất', 'vô trùng']].map(q => { const b = tcBeaker(api, gB, q[0], 334, q[1], 1.5); two(gB, q[0], 350 + lf * 0.8, q[2], q[3]); return b; });
          gB.style.display = 'none';
          env.fit([100, ph ? 26 : 0, 790, 382 + lf * 2], 'full');
          const knife = env.item(700, 126, d => { tcScalpel(api, d); nbCap(api, d, 'Dao mổ', 68); }, 1.15); knife._rest = [700, 126];
          const focP = { hide: () => [gD, shelf, knife] };                           // lúc hỏi về mẫu cấy chỉ giữ cây lan mẹ
          const setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, [q[0], q[1], q[2] - q[0], q[3] - q[1]][i]));
          let seg = null;
          const soak = (i, say, hint, run) => ({ drag: () => seg, to: [BK[i].top[0], BK[i].top[1] + 14], r: 96, snap: [BK[i].top[0], BK[i].top[1] + 34], say, hint, run: run || (next => { NL.audio.play('drop'); next(); }) });
          K.steps(api, env, [
            {
              focus: focP, ask: {
                n: 'Chọn mẫu cấy', label: 'Lấy phần nào làm mẫu cấy?', q: 'Em lấy phần nào của cây lan mẹ để làm mẫu cấy?', o: [
                  { t: 'Một đoạn thân giữa hai đốt', ok: true, good: 'Nghiên cứu của Ma và cộng sự (2020) dùng đúng loại mẫu này ở lan Dendrobium: đoạn thân cắt giữa hai đốt, đặt lên môi trường thích hợp thì 5 ngày sau đã thấy mô sẹo.' },
                  { t: 'Một mảnh cắt ra từ phiến lá', bad: 'Ở một giống lan Dendrobium khác, mẫu lấy từ lá bị hoại tử, tức là mô chết dần (Khosravi và cộng sự, 2008).', sub: 'Em thử chọn một phần khác của cây.' },
                  { t: 'Một đoạn cắt ở đầu rễ', bad: 'Ở một giống lan Dendrobium khác, mẫu lấy từ đầu rễ bị hoại tử, tức là mô chết dần (Khosravi và cộng sự, 2008).', sub: 'Em thử chọn một phần khác của cây.' }]
              }
            },
            {
              drag: knife, to: P.cut, r: 130, snap: [P.cut[0] + 38, P.cut[1] - 40], say: 'Kéo dao mổ tới thân cây lan để cắt một đoạn thân', hint: 'Kéo dao mổ đang sáng ở kệ bên phải thả vào thân cây lan', run(next, d) {
                capShow(d, false); NL.audio.play('click');
                seg = env.item(P.cut[0], P.cut[1], q => { api.el('rect', { x: -34, y: -26, width: 68, height: 52, fill: 'rgba(0,0,0,0)' }, q); tcSeg(api, q, 'ok'); }, 1.6);
                env.move(seg, DX, DY - 7, 800, () => { env.move(d, d._rest[0], d._rest[1], 420, () => capShow(d, true)); env.obs('Mẫu cấy', 'Một đoạn thân của lan Dendrobium, cắt giữa hai đốt'); api.wait(0.7, next); });
              }
            },
            { info: { k: 'Rửa sơ mẫu', t: 'Mẫu vừa cắt được bóc lớp vỏ ngoài, ngâm 30 phút trong dung dịch chất tẩy rửa, rồi xả dưới vòi nước 15 phút (Ma và cộng sự, 2020). Web đã làm giúp em bước này.', sub: 'Rửa sơ chưa diệt hết vi sinh vật bám trên mẫu. Bước tiếp theo là khử trùng bề mặt mẫu.' } },
            { run(next) { gA.style.display = 'none'; knife.style.display = 'none'; gB.style.display = ''; setBox([100, 136, 790, 382 + lf * 2]); env.refit('full', true); api.wait(0.4, next); } },
            {
              focus: { hide: () => [] }, ask: {
                n: 'Khử trùng bề mặt mẫu', label: 'Khử trùng mẫu thế nào?', q: 'Em khử trùng bề mặt mẫu bằng cách nào?', o: [
                  { t: 'Cồn 70% 5 phút, rồi nước Clorox 20% 15 phút', ok: true, good: 'Với cách này, sau 2 tuần chỉ 16,7% số mẫu bị nhiễm và sau 1 tháng 73,3% số mẫu còn sống (Ma và cộng sự, 2020; mỗi cách làm 30 lần lặp).' },
                  { t: 'Cồn 70%, rồi nước Clorox thật loãng (5%) cho mẫu khỏi hỏng', bad: 'Khử trùng nhẹ như vậy không đủ: trong nghiên cứu của Ma và cộng sự (2020), các cách dùng nước Clorox 5% đều có từ 60% số mẫu trở lên bị nhiễm sau 2 tuần, so với 16,7% ở cách tốt nhất.', sub: 'Cần khử trùng đủ mạnh.', pic: () => tcJarSvg(api, 'mould') },
                  { t: 'Cồn 70%, rồi nước Clorox thật đặc (30%) để diệt sạch vi sinh vật', bad: 'Trong nghiên cứu, mức 30% cho ít mẫu nhiễm (13,3%) nhưng 33,3% số mẫu bị hoá nâu, so với 3,3% ở mức 20%. Các tác giả coi hoá nâu là tác hại của thuốc tẩy đặc và chọn mức 20%.', sub: 'Chọn mức đủ diệt vi sinh vật mà mẫu ít bị hại nhất.', pic: () => tcJarSvg(api, 'brown') }]
              }
            },
            soak(0, 'Kéo mẫu thả vào cốc cồn 70%', 'Kéo mẫu đang sáng trong đĩa thả vào cốc cồn 70%'),
            { wait: { label: 'Ngâm cồn 70%', total: 300, unit: 'phút', ms: 2600, at: [542, 174], say: 'Chờ 5 phút: mẫu ngâm trong cồn 70%' } },
            soak(1, 'Kéo mẫu sang cốc nước Clorox 20%', 'Kéo mẫu đang sáng thả vào cốc nước Clorox 20%'),
            { wait: { label: 'Ngâm Clorox 20%', total: 900, unit: 'phút', ms: 3400, at: [542, 174], say: 'Chờ 15 phút: mẫu ngâm trong nước Clorox 20%' } },
            soak(2, 'Kéo mẫu sang cốc nước cất vô trùng để rửa', 'Kéo mẫu đang sáng thả vào cốc nước cất vô trùng', (next, d) => {
              // lắc nhẹ mẫu trong nước cất vô trùng cho trôi thuốc khử trùng còn bám
              const x0 = BK[2].top[0], y0 = BK[2].top[1] + 34, t0 = performance.now(); NL.audio.play('drop');
              api.loop((dt, now) => { const k = Math.min(1, (now - t0) / 1500); d._hx = x0 + Math.sin(k * Math.PI * 6) * 12; d._hy = y0; api.place(d, env.F.X(d._hx), env.F.Y(d._hy)); if (k >= 1) { env.obs('Khử trùng bề mặt', 'Cồn 70% 5 phút, nước Clorox 20% 15 phút, rồi rửa lại bằng nước cất vô trùng'); next(); return false; } });
            })
          ], () => env.finish('Mẫu cấy đã được khử trùng bề mặt'));
        }
      },
      {
        n: 'Cấy mẫu và chọn môi trường', short: 'Cấy mẫu', label: 'Phần 2/3 · Cấy mẫu', say: 'Vì sao phải hơ kẹp qua lửa trước khi gắp mẫu?', hint: 'Chọn một phương án ở bảng bên phải',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), lf = fs(13.5), HX = 60, HY = 78, HW = 690, HH = 246, S = 1.3, JS0 = 1.35;
          const H = tcHood(api, main, HX, HY, HW, HH), FL = H.floor;
          api.text(main, HX + HW / 2, HY + 13 + fs(13) * 0.38, 'Tủ cấy vô trùng', fs(13), '#4A6A8A', 800);
          const under = (x, a, b, c) => { api.text(main, x, HY + HH + 12 + lf * 0.8, a, lf, TC.INK, 800); if (b) api.text(main, x, HY + HH + 14 + lf * 1.8, b, lf, c || TC.INK, 800); };
          // cốc thuỷ tinh gác kẹp
          const CX = HX + 34;
          api.el('ellipse', { cx: CX + 1, cy: FL + 1, rx: 24, ry: 4, fill: 'rgba(40,50,60,.13)' }, H.g);
          api.el('path', { d: `M${CX - 18} ${FL - 44} L${CX - 16} ${FL - 5} Q${CX - 16} ${FL} ${CX - 11} ${FL} L${CX + 11} ${FL} Q${CX + 16} ${FL} ${CX + 16} ${FL - 5} L${CX + 18} ${FL - 44}`, fill: 'rgba(230,243,252,.45)', stroke: TC.GL, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, H.g);
          // đèn cồn đang cháy
          const LX = HX + 172, FY = FL - 101, lg = api.g(H.g, LX, FL - 85); lg._extra = ' scale(.9)'; api.place(lg); const L = A.lamp(api, lg, 0, 0); if (L && L.fire) L.fire(true);
          // đĩa đựng mẫu đã khử trùng
          const DX = HX + 292, DY = FL - 14;
          api.el('path', { d: `M${DX - 50} ${DY} L${DX - 50} ${DY + 8} A50 13.5 0 0 0 ${DX + 50} ${DY + 8} L${DX + 50} ${DY} Z`, fill: 'rgba(214,232,244,.8)', stroke: TC.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' }, H.g);
          api.el('ellipse', { cx: DX, cy: DY, rx: 50, ry: 13.5, fill: 'rgba(232,244,251,.95)', stroke: TC.GL, 'stroke-width': 2 }, H.g);
          const dseg = api.g(H.g, DX, DY - 4); dseg._extra = ' scale(1.25)'; api.place(dseg); tcSeg(api, dseg, 'ok');
          // ba bình môi trường; mọi nhãn ghi thành một hàng dưới chân tủ
          const JX = [HX + 408, HX + 524, HX + 640], JN = [['Bình 1', 'tạo mô sẹo'], ['Bình 2', 'tạo chồi'], ['Bình 3', 'tạo rễ']];
          under(CX + 20, 'Kẹp'); under(LX, 'Đèn cồn'); under(DX, 'Mẫu đã', 'khử trùng');
          const JS = JX.map((x, i) => { under(x, JN[i][0], JN[i][1], '#2E7D4F'); return tcJar(api, H.g, x, FL, JS0); }), J1 = JS[0], J2 = JS[1], J3 = JS[2];
          env.fit([HX - 18, ph ? 26 : 0, HX + HW + 18, HY + HH + 18 + lf * 2], 'full');
          let hold = null;
          // kẹp gác trong cốc: hai đầu kẹp nằm ở đáy cốc
          const fc = env.item(CX + 26 * S, FL - 6 - 33 * S, d => { hold = tcForceps(api, d); }, S); fc._rest = [fc._hx, fc._hy];
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, () => { if (next) next(); });
          const tipAt = (x, y) => [x + 26 * S, y - 33 * S];                          // đặt đầu kẹp vào đúng điểm (x, y)
          const carry = draw => { hold.innerHTML = ''; if (draw) { draw(hold); hold.style.display = ''; } else hold.style.display = 'none'; };
          const CK = [HX + HW / 2 + 70, HY + (ph ? 57 : 52)];
          // hơ kẹp: đầu kẹp nằm trong ngọn lửa, một quầng sáng nháy trong khoảng 1 giây
          const flame = (say, hint, obs) => ({
            drag: fc, to: [LX, FY], r: 100, snap: tipAt(LX, FY + 2), say, hint, run(next) {
              const gl = api.el('circle', { cx: LX, cy: FY, r: 10, fill: 'rgba(255,150,40,.85)' }, H.g), t0 = performance.now(); NL.audio.play('bubble');
              api.loop((dt, now) => { const k = Math.min(1, (now - t0) / 1100); gl.setAttribute('r', 8 + 5 * Math.sin(now / 70)); gl.setAttribute('opacity', 0.9 - 0.5 * k); if (k >= 1) { gl.remove(); if (obs) env.obs('Dụng cụ', obs); next(); return false; } });
            }
          });
          const jt = J => tipAt(J.top[0] - 18 * JS0, FL - 40 * JS0);
          const pick = (J, say, hint, what, left) => ({ drag: fc, to: J.mid, r: 100, snap: jt(J), say, hint, before() { J.open(true); }, run(next) { NL.audio.play('pop'); carry(what); J.set(left); api.wait(0.4, next); } });
          const put = (J, from, kind, say, hint, obs) => ({ drag: fc, to: J.mid, r: 100, snap: jt(J), say, hint, before() { J.open(true); }, run(next, d) { NL.audio.play('drop'); carry(null); J.set(kind); if (from) from.open(false); env.obs(obs[0], obs[1]); back(d, () => { J.open(false); next(); }); } });
          const lumpDraw = q => { [[0, 0, 5], [-5, 3, 4], [5, 3, 4], [0, -5, 4]].forEach(c => api.el('circle', { cx: c[0], cy: c[1], r: c[2], fill: TC.CAL, stroke: '#C9B98A', 'stroke-width': 1 }, q)); };
          const shootDraw = q => { api.el('path', { d: 'M0 2 L0 -16', fill: 'none', stroke: TC.LEAF2, 'stroke-width': 2, 'stroke-linecap': 'round' }, q); [[-1, -8], [1, -12], [-1, -16]].forEach(z => api.el('path', { d: `M0 0 Q${z[0] * 6} -3 ${z[0] * 10} -1 Q${z[0] * 5} 2 0 0 Z`, fill: TC.LEAF, stroke: TC.LEAF2, 'stroke-width': .8, transform: `translate(0 ${z[1]})` }, q)); };
          let s8 = '', s2 = '';
          K.steps(api, env, [
            {
              focus: {}, ask: {
                n: 'Dụng cụ vô trùng', label: 'Vì sao phải hơ kẹp?', q: 'Vì sao phải hơ kẹp qua lửa trước khi gắp mẫu?', o: [
                  { t: 'Để diệt vi sinh vật bám trên kẹp', ok: true, good: 'Môi trường nuôi có đường, nên vi khuẩn và nấm lọt vào bình sẽ mọc rất nhanh và lấn át mẫu. Vì vậy mẫu đã khử trùng chỉ được chạm vào dụng cụ vô trùng, và mọi thao tác làm trong tủ cấy vô trùng.' },
                  { t: 'Để kẹp ấm lên, mẫu bám vào kẹp chắc hơn', bad: 'Hơ lửa không nhằm làm mẫu bám chắc hơn; kẹp còn phải để nguội bớt rồi mới gắp mẫu. Mục đích là diệt vi sinh vật bám trên kẹp, để chúng không theo kẹp vào bình nuôi.', sub: 'Nghĩ xem: thứ gì có thể theo kẹp vào bình nuôi?' },
                  { t: 'Để làm bay hết nước còn đọng trên kẹp', bad: 'Nước đọng không phải là điều đáng lo. Điều đáng lo là vi khuẩn và bào tử nấm bám trên kẹp: chúng sẽ theo kẹp vào bình nuôi và mọc lấn át mẫu.', sub: 'Nghĩ xem: thứ gì có thể theo kẹp vào bình nuôi?' }]
              }
            },
            flame('Kéo kẹp tới ngọn lửa đèn cồn để hơ đầu kẹp', 'Kéo kẹp đang sáng trong cốc bên trái thả vào ngọn lửa đèn cồn', 'Hơ kẹp qua ngọn lửa đèn cồn trước mỗi lần gắp'),
            { drag: fc, to: [DX, DY - 6], r: 96, snap: tipAt(DX, DY - 5), say: 'Kéo kẹp tới đĩa để gắp mẫu đã khử trùng', hint: 'Kéo kẹp đang sáng thả vào đĩa đựng mẫu trong tủ cấy', run(next) { NL.audio.play('pop'); dseg.style.display = 'none'; carry(q => { const w = api.g(q, 0, 0); w._extra = ' scale(.85)'; api.place(w); tcSeg(api, w, 'ok'); }); api.wait(0.4, next); } },
            put(J1, null, 'explant', 'Kéo kẹp tới bình 1 để cấy mẫu lên môi trường', 'Kéo kẹp đang giữ mẫu thả vào bình 1 (tạo mô sẹo)', ['Cấy mẫu', 'Đặt mẫu lên môi trường có 2,4-D 1,0 mg/L và kinetin 0,5 mg/L (bình 1)']),
            { wait: { label: 'Nuôi mẫu', total: 5 * 86400, unit: 'ngày', ms: 4200, at: CK, say: 'Chờ 5 ngày: mẫu nằm trên môi trường của bình 1', tick(k) { if (k >= 0.72 && J1.kind !== 'callus') J1.set('callus'); } } },
            { info: { k: 'Mô sẹo', t: 'Trên mẫu đã xuất hiện mô sẹo: những khối tế bào chưa biệt hoá. Trên môi trường có cả auxin (2,4-D 1,0 mg/L) và cytokinin (kinetin 0,5 mg/L), mẫu thân lan Dendrobium cho thấy mô sẹo sau 5 ngày (Ma và cộng sự, 2020).', sub: 'Tiếp theo, em tách mô sẹo sang một bình khác để mô sẹo ra chồi.' } },
            { run(next) { env.obs('Sau 5 ngày', 'Trên mẫu trong bình 1 xuất hiện mô sẹo'); api.wait(0.3, next); } },
            {
              focus: {}, ask: {
                n: 'Môi trường tạo chồi', label: 'Bình 2 cần hormone nào để ra chồi?', q: 'Muốn mô sẹo ra chồi, bình 2 cần hormone nào?', o: [
                  { t: 'Có cytokinin, không thêm auxin (kinetin 1 mg/L)', ok: true, good: 'Trên môi trường có kinetin 1 mg/L, 80% mẫu mô sẹo lan Dendrobium ra cây con, 4–5 cây mỗi mẫu (Khosravi và cộng sự, 2008).' },
                  { t: 'Chỉ có auxin, không có cytokinin (NAA 1,5 mg/L)', bad: 'Với môi trường chỉ có auxin, mỗi mẫu mô sẹo lan chỉ cho 1,6 cây con, so với 4–5 cây khi có kinetin (Khosravi và cộng sự, 2008). Ở thuốc lá, Skoog và Miller thấy auxin cao, cytokinin thấp làm mô sẹo ra rễ.', sub: 'Muốn ra chồi, cần cytokinin.', pic: () => tcJarSvg(api, 'few') },
                  { t: 'Không cho hormone nào, chỉ có đường và khoáng', bad: 'Không có hormone, chỉ 10% mẫu mô sẹo lan ra cây con, trung bình 0,4 cây mỗi mẫu (Khosravi và cộng sự, 2008).', sub: 'Mô sẹo cần hormone để ra chồi.', pic: () => tcJarSvg(api, 'lump') }]
              }
            },
            flame('Hơ lại kẹp qua ngọn lửa trước khi gắp mô sẹo', 'Kéo kẹp đang sáng trong cốc bên trái thả vào ngọn lửa đèn cồn'),
            pick(J1, 'Kéo kẹp tới bình 1 để gắp khối mô sẹo', 'Kéo kẹp đang sáng thả vào bình 1', lumpDraw, 'explant'),
            put(J2, J1, 'lump', 'Kéo kẹp sang bình 2 để cấy mô sẹo', 'Kéo kẹp đang giữ mô sẹo thả vào bình 2 (tạo chồi)', ['Cấy chuyển lần 1', 'Chuyển mô sẹo sang môi trường có kinetin 1 mg/L (bình 2)']),
            { wait: { label: 'Nuôi mô sẹo', total: 8 * 604800, unit: 'tuần', ms: 5200, at: CK, say: 'Chờ 8 tuần: mô sẹo nằm trên môi trường của bình 2', tick(k) { const s = k < 0.45 ? 'lump' : k < 0.8 ? 'few' : 'shoots'; if (s !== s8) { s8 = s; J2.set(s); } } } },
            { run(next) { env.obs('Sau 8 tuần', 'Mô sẹo trong bình 2 mọc ra các chồi (cây con)'); api.wait(0.8, next); } },
            {
              focus: {}, ask: {
                n: 'Môi trường tạo rễ', label: 'Bình 3 cần hormone nào để ra rễ?', q: 'Muốn cây con ra nhiều rễ, bình 3 cần hormone nào?', o: [
                  { t: 'Auxin cao, cytokinin thấp (IBA 3,0 + BAP 0,5 mg/L)', ok: true, good: 'Ở cây con lan Dendrobium, 2 tuần sau khi chuyển sang môi trường này, số rễ mỗi cây tăng từ 5,3 lên 13,2 (Nongdam và Tikendra, 2014).' },
                  { t: 'Cytokinin cao, auxin thấp (BAP 3,5 + IBA 0,5 mg/L)', bad: 'Với môi trường nhiều cytokinin, cây con lan ra thêm chồi (từ 4,1 lên 5,7 chồi) còn số rễ chỉ từ 5,3 lên 7,5, so với 13,2 rễ ở môi trường nhiều auxin (Nongdam và Tikendra, 2014).', sub: 'Muốn ra rễ, cần nhiều auxin hơn cytokinin.', pic: () => tcJarSvg(api, 'moreshoots') },
                  { t: 'Giữ nguyên như bình 2, chỉ có kinetin 1 mg/L', bad: 'Bình 2 là môi trường để mô ra chồi. Trong nghiên cứu của Nongdam và Tikendra (2014), cây con lan chỉ ra nhiều rễ khi auxin cao hơn hẳn cytokinin.', sub: 'Muốn ra rễ, cần nhiều auxin hơn cytokinin.', pic: () => tcJarSvg(api, 'shoots') }]
              }
            },
            flame('Hơ lại kẹp qua ngọn lửa trước khi gắp cây con', 'Kéo kẹp đang sáng trong cốc bên trái thả vào ngọn lửa đèn cồn'),
            pick(J2, 'Kéo kẹp tới bình 2 để gắp các cây con', 'Kéo kẹp đang sáng thả vào bình 2', shootDraw, 'lump'),
            put(J3, J2, 'plants', 'Kéo kẹp sang bình 3 để cấy cây con', 'Kéo kẹp đang giữ cây con thả vào bình 3 (tạo rễ)', ['Cấy chuyển lần 2', 'Chuyển cây con sang môi trường có IBA 3,0 mg/L và BAP 0,5 mg/L (bình 3)']),
            { wait: { label: 'Nuôi cây con', total: 2 * 604800, unit: 'tuần', ms: 4200, at: CK, say: 'Chờ 2 tuần: cây con nằm trên môi trường của bình 3', tick(k) { const s = k < 0.6 ? 'plants' : 'rooted'; if (s !== s2) { s2 = s; J3.set(s); } } } },
            { run(next) { env.obs('Sau 2 tuần', 'Cây con trong bình 3 ra nhiều rễ'); api.wait(0.8, next); } }
          ], () => env.finish('Cây con đã có đủ chồi và rễ'));
        }
      },
      {
        n: 'Ra vườn ươm', short: 'Vườn ươm', label: 'Phần 3/3 · Ra vườn ươm', say: 'Kéo kẹp tới bình 3 để lấy một cây con đã có rễ', hint: 'Kéo kẹp đang sáng ở kệ bên phải thả vào bình 3',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), lf = fs(13.5), gJ = api.g(main, 0, 0), gPot = api.g(main, 0, 0), FS = 1.6;
          const two = (p, x, y, a, b, f, c) => { api.text(p, x, y, a, f || lf, c || TC.INK, 800); if (b) api.text(p, x, y + (f || lf) + 2, b, f || lf, c || TC.INK, 800); };
          const J = tcJar(api, gJ, 150, 330, 1.7); J.set('rooted'); two(gJ, 150, 350 + lf * 0.8, 'Bình 3', 'cây con đã có rễ');
          const PX = 450, PY = 262;
          let pot = tcPot(api, gPot, PX, PY, 1.9, 0); two(gPot, PX, 350 + lf * 0.8, 'Chậu ươm', 'than củi, đá vụn, mùn cưa');
          const setPot = n => { pot.remove(); pot = tcPot(api, gPot, PX, PY, 1.9, n); };
          const shelf = api.el('rect', { x: 676, y: 178, width: 220, height: 8, rx: 4, fill: '#C99A6B' }, main);
          env.fit(nbExt(ph), 'full');
          const setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, [q[0], q[1], q[2] - q[0], q[3] - q[1]][i]));
          let hold = null, grown = false;
          const fc = env.item(736, 108, d => { hold = tcForceps(api, d); nbCap(api, d, 'Kẹp', 59); }, FS); fc._rest = [736, 108];
          const dome = env.item(850, 138, d => { tcDome(api, d); nbCap(api, d, 'Chụp|phun sương', 62); }, 1.0); dome._rest = [850, 138];
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, () => { capShow(d, true); if (next) next(); });
          const tipAt = (x, y) => [x + 26 * FS, y - 33 * FS];
          const focPot = { hide: () => [gJ, shelf, fc, dome] };                      // lúc hỏi chỉ giữ chậu cây
          const LOG = [{ t: 'Bắt đầu', n: 'Cắt mẫu', k: 'cut' }, { t: '5 ngày', n: 'Mô sẹo', k: 'callus' }, { t: '8 tuần', n: 'Ra chồi', k: 'shoots' }, { t: '2 tuần', n: 'Ra rễ', k: 'rooted' }, { t: '16 tuần', n: 'Ra vườn', k: 'pot' }];
          const showLog = () => {
            main.style.display = 'none'; [fc, dome].forEach(d => { d.style.display = 'none'; });
            const c = api.g(g, 0, 0), f3 = fs(14), Lg = tcLog(api, c, 8, 96, LOG, 112);
            api.text(c, 8 + Lg.w / 2, 70 + f3 * 0.4, 'Nhật kí nuôi cấy: thời gian của từng chặng', f3, TC.INK, 800);
            api.text(c, 8 + Lg.w / 2, 96 + Lg.h + 14 + fs(12.5) * 0.8, 'Cộng các chặng trong bài: khoảng 27 tuần', fs(12.5), '#4A6A8A', 800);
            setBox([0, ph ? 44 : 22, 16 + Lg.w, 96 + Lg.h + 24 + fs(12.5) * 1.6]); env.refit('form', true);
          };
          K.steps(api, env, [
            {
              drag: fc, to: J.mid, r: 110, snap: tipAt(150 - 34, 330 - 75), before() { J.open(true); }, run(next, d) {
                capShow(d, false); NL.audio.play('pop'); J.set('rooted2'); hold.innerHTML = ''; hold.style.display = '';
                api.el('path', { d: 'M0 2 L0 -16', fill: 'none', stroke: TC.LEAF2, 'stroke-width': 2, 'stroke-linecap': 'round' }, hold);
                [[-1, -8], [1, -12], [-1, -16]].forEach(z => api.el('path', { d: `M0 0 Q${z[0] * 6} -3 ${z[0] * 10} -1 Q${z[0] * 5} 2 0 0 Z`, fill: TC.LEAF, stroke: TC.LEAF2, 'stroke-width': .8, transform: `translate(0 ${z[1]})` }, hold));
                [-3, 0, 3].forEach(v => { api.el('path', { d: `M0 2 q${v} 5 ${v * 1.6} 10`, fill: 'none', stroke: '#8F7C45', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, hold); api.el('path', { d: `M0 2 q${v} 5 ${v * 1.6} 10`, fill: 'none', stroke: '#FFFDF2', 'stroke-width': 1.1, 'stroke-linecap': 'round' }, hold); });
                api.wait(0.4, next);
              }
            },
            {
              drag: fc, to: [PX, PY - 10], r: 110, snap: tipAt(PX, PY - 6), say: 'Kéo kẹp tới chậu ươm để trồng cây con vào giá thể', hint: 'Kéo kẹp đang giữ cây con thả vào chậu ươm ở giữa', run(next, d) {
                NL.audio.play('drop'); hold.style.display = 'none'; setPot(1); J.open(false);
                env.obs('Ra chậu', 'Trồng cây con đã có rễ vào giá thể rời (than củi, đá vụn, mùn cưa)'); back(d, next);
              }
            },
            {
              focus: focPot, ask: {
                n: 'Chăm cây con', label: 'Đặt chậu cây con ở đâu?', q: 'Cây con vừa ra khỏi bình. Em đặt chậu cây ở đâu?', o: [
                  { t: 'Trong buồng phun sương, ẩm khoảng 60%, ở 28 °C', ok: true, good: 'Trong buồng phun sương như vậy, 80–100% cây con lan Dendrobium còn sống sau 16 tuần (Khosravi và cộng sự, 2008).' },
                  { t: 'Ngoài sân, phơi nắng cả ngày cho cây nhanh cứng cáp', bad: 'Cây con lớn lên trong bình kín và ẩm. Khâu đưa cây ra ngoài vốn là khâu hao cây của nhân giống lan (Nongdam và Tikendra, 2014); các nghiên cứu đều cho cây quen dần trong nơi được giữ ẩm.', sub: 'Cây con cần được giữ ẩm khi mới ra khỏi bình.' },
                  { t: 'Trồng lại vào đất vườn và tưới đẫm mỗi ngày', bad: 'Các nghiên cứu trên lan Dendrobium đều trồng cây con vào giá thể rời (than củi, đá vụn, mùn cưa; hoặc gạch vụn, vỏ thông, than, rêu), không trồng vào đất vườn.', sub: 'Giữ cây trong chậu giá thể rời và chọn nơi đủ ẩm.' }]
              }
            },
            { drag: dome, to: [PX, PY - 30], r: 120, snap: [PX, PY - 36], say: 'Kéo chụp phun sương úp lên chậu cây con', hint: 'Kéo chụp phun sương đang sáng ở kệ bên phải thả vào chậu cây', run(next, d) { capShow(d, false); NL.audio.play('drop'); d._bs = 2.3; d._extra = ` scale(${(env.F.k * 2.3).toFixed(3)})`; api.place(d); env.obs('Giữ ẩm', 'Đặt chậu cây con trong buồng phun sương (28 °C, ẩm khoảng 60%)'); next(); } },
            { wait: { label: 'Huấn luyện', total: 16 * 604800, unit: 'tuần', ms: 5200, at: [746, 300], say: 'Chờ 16 tuần: cây con quen dần với bên ngoài', tick(k) { if (k >= 0.55 && !grown) { grown = true; setPot(2); } } } },
            { run(next) { dome._bs = 1; dome._extra = ` scale(${env.F.k.toFixed(3)})`; api.place(dome); back(dome, next); } },
            { info: { k: 'Cây con ra vườn', t: 'Sau 16 tuần trong buồng phun sương, 80–100% cây con lan Dendrobium còn sống (Khosravi và cộng sự, 2008).', sub: 'Mỗi mẫu mô sẹo cho 4–5 cây con. Chia nhỏ mô sẹo rồi cấy tiếp thì số cây con nhân lên sau mỗi lần cấy.' } },
            { run(next) { env.obs('Sau 16 tuần', 'Cây con sống và lớn lên trong chậu ươm'); showLog(); next(); } },
            {
              say: 'Nhìn lại nhật kí rồi điền bảng hormone', hint: 'Ở mỗi dòng của bảng bên phải, chọn thứ mẫu mọc ra rồi bấm «Kiểm tra»', run(next) {
                K.form(api, env, {
                  title: 'Mỗi bình cho ra gì?', head: ['Bình', 'Hormone', 'Mẫu ra gì?'], fit: 'form',
                  rows: [['1', 'auxin và cytokinin', { pick: ['Mô sẹo', 'Chồi', 'Nhiều rễ'], a: 0 }], ['2', 'có cytokinin', { pick: ['Mô sẹo', 'Chồi', 'Nhiều rễ'], a: 1 }], ['3', 'auxin cao', { pick: ['Mô sẹo', 'Chồi', 'Nhiều rễ'], a: 2 }]],
                  why: () => 'Em nhớ lại từng bình: bình 1 cho mô sẹo, bình 2 cho chồi, bình 3 cho cây con nhiều rễ.'
                }, (vals, d) => { env.obs('Hormone', 'Auxin và cytokinin: mô sẹo; có cytokinin: chồi; auxin cao, cytokinin thấp: nhiều rễ'); api.wait(0.7, () => { d.remove(); next(); }); });
              }
            },
            {
              run(next) {
                env.refit('panel', true); env.say('Từ cả bài, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                env.ask({
                  q: 'Cùng là mô của một cây lan, vì sao lúc thì ra chồi, lúc thì ra rễ?', a: 0,
                  o: ['Do tỉ lệ cytokinin và auxin', 'Do bình đặt chỗ sáng hay tối', 'Do dùng kẹp khác nhau', 'Do cách khử trùng mẫu'],
                  whys: ['', 'Trong bài, thứ em đổi giữa các bình là hormone trong môi trường, không phải ánh sáng.', 'Chiếc kẹp chỉ để gắp mẫu; nó không quyết định mô mọc thành gì.', 'Mẫu chỉ được khử trùng một lần lúc đầu, trước khi vào bình 1.'],
                  e: 'Thứ em đổi giữa các bình là hormone: có cytokinin thì mô sẹo ra chồi, auxin cao và cytokinin thấp thì cây con ra nhiều rễ.'
                }, '🧠 Kết luận', () => { env.concl('Tỉ lệ cytokinin và auxin trong môi trường quyết định mô ra chồi hay ra rễ'); env.refit('form', true); next(); });
              }
            },
            {
              run(next) {
                env.card({
                  kicker: '🌱 Tính toàn năng của tế bào thực vật', text: 'Một mẩu thân nhỏ mọc lại thành cây hoàn chỉnh vì tế bào thực vật còn giữ đủ thông tin di truyền và có thể phân chia, biệt hoá lại thành mọi loại mô của cây. Khả năng ấy gọi là tính toàn năng.',
                  sub: 'Quy tắc «cytokinin cao ra chồi, auxin cao ra rễ, hai chất cùng cao ra mô sẹo» do Skoog và Miller tìm ra năm 1957 trên thuốc lá.', btn: 'Đã hiểu ➜'
                }, next);
              }
            }
          ], () => env.finish('Em đã đi hết các chặng nuôi cấy mô cây lan'));
        }
      }
    ]
  });




  // =====================================================================================================
  // TB43 · Biệt hoá tế bào gốc — hình vẽ (mô phỏng; mọi hình là hình vẽ, không phải ảnh thật)
  // Nguồn của quy trình và số liệu: Pagliuca và cs. 2014, Cell 159: 428–439 (đọc toàn văn, theo PubMed).
  // Sơ đồ cụm tế bào: màu của nhân và của tế bào chất là QUY ƯỚC để chỉ «gene nào đang bật», không phải màu thật của tế bào.
  // =====================================================================================================
  const STC = {
    INK: NB.INK, GL: NB.GL, MED: 'rgba(244,170,186,.55)', CELL: '#F3E9DC', CELLS: '#C9B9A3',
    // màu quy ước của từng trạng thái: [màu nhân, viền nhân (dấu NKX6-1), màu tế bào chất]
    ipsc: ['#8E7CC3', '', ''], de: ['#2A9D8F', '', ''], pp1: ['#E9A03B', '', ''], pp2: ['#E9A03B', '#C2334D', ''],
    beta: ['#9AA7B4', '#C2334D', '#7BCB86'], poly: ['#9AA7B4', '', '#E3C23C'], alpha: ['#9AA7B4', '', '#F0A29A'], other: ['#B9C2CB', '', '']
  };
  const STNAME = { ipsc: 'OCT4 (vạn năng)', de: 'SOX17 (nội bì)', pp1: 'PDX1', pp2: 'PDX1 + NKX6-1', beta: 'Có insulin', poly: 'Insulin + glucagon', alpha: 'Chỉ có glucagon', other: 'Loại khác' };

  // ---------- bình khuấy nuôi huyền phù đặt trên máy khuấy từ; gốc ở giữa mặt máy khuấy. fill(on): có môi trường và cụm tế bào; spin(): cánh khuấy quay ----------
  function scFlask(api, p, x, y, s, label) {
    const g = nbSc(api, api.g(p, x, y), s), e = (t, a, q) => api.el(t, a, q || g);
    // máy khuấy từ
    e('ellipse', { cx: 2, cy: 17, rx: 78, ry: 6, fill: 'rgba(40,50,60,.14)' });
    e('rect', { x: -72, y: 0, width: 144, height: 16, rx: 5, fill: '#CBD3DB', stroke: '#7F8E9C', 'stroke-width': 1.8 });
    e('circle', { cx: 52, cy: 8, r: 4, fill: '#6FBF73', stroke: '#3E7A45', 'stroke-width': 1 }); e('rect', { x: -60, y: 5, width: 30, height: 6, rx: 3, fill: '#9AA8B5' });
    // môi trường nuôi (vẽ trước thân bình)
    const med = e('path', { d: 'M-52 -58 L-52 -12 Q-52 -2 -42 -2 L42 -2 Q52 -2 52 -12 L52 -58 Z', fill: STC.MED }), surf = e('line', { x1: -52, y1: -58, x2: 52, y2: -58, stroke: 'rgba(200,110,130,.55)', 'stroke-width': 1.4 });
    const dots = api.g(g, 0, 0), R0 = SC.rng(7 + Math.round(x)), cl = [];
    for (let i = 0; i < 16; i++) { const cx = -42 + R0() * 84, cy = -50 + R0() * 40, c = e('circle', { cx, cy, r: 2.2 + R0() * 1.6, fill: '#F6EEDD', stroke: '#B9A684', 'stroke-width': .9 }, dots); cl.push({ c, cx, cy, ph: R0() * 6.28, a: 4 + R0() * 7 }); }
    // trục và cánh khuấy
    e('line', { x1: 0, y1: -122, x2: 0, y2: -20, stroke: '#8795A3', 'stroke-width': 3, 'stroke-linecap': 'round' });
    const blade = e('rect', { x: -22, y: -30, width: 44, height: 14, rx: 4, fill: '#DDE4EA', stroke: '#7F8E9C', 'stroke-width': 1.6 });
    // thân bình, cổ và hai vai
    e('path', { d: 'M-18 -112 L-18 -100 Q-54 -98 -54 -72 L-54 -12 Q-54 0 -42 0 L42 0 Q54 0 54 -12 L54 -72 Q54 -98 18 -100 L18 -112', fill: 'rgba(230,243,252,.28)', stroke: STC.GL, 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    e('rect', { x: -22, y: -126, width: 44, height: 16, rx: 5, fill: '#5C7FA3', stroke: '#3D5A78', 'stroke-width': 1.6 });
    [-1, 1].forEach(k => { e('path', { d: `M${k * 40} -92 L${k * 62} -112`, stroke: STC.GL, 'stroke-width': 9, 'stroke-linecap': 'round' }); e('path', { d: `M${k * 40} -92 L${k * 62} -112`, stroke: 'rgba(238,247,253,.95)', 'stroke-width': 4.6, 'stroke-linecap': 'round' }); e('circle', { cx: k * 64, cy: -114, r: 7.5, fill: '#5C7FA3', stroke: '#3D5A78', 'stroke-width': 1.4 }); });
    e('line', { x1: -46, y1: -84, x2: -46, y2: -18, stroke: '#FFFFFF', 'stroke-width': 3, opacity: .7, 'stroke-linecap': 'round' });
    let lab = null; if (label) { const lf = fs(13) / (s || 1); lab = api.text(g, 0, 34 + lf * 0.4, label, lf, STC.INK, 800); }
    let on = false, run = false;
    const F = {
      g, lab, mid: [x, y - 56 * (s || 1)], top: [x, y - 130 * (s || 1)],
      fill(v) { on = !!v; med.style.display = surf.style.display = on ? '' : 'none'; dots.style.display = on ? '' : 'none'; },
      // cánh khuấy quay, cụm tế bào trôi theo dòng; tự dừng khi cảnh bị gỡ
      spin() {
        if (run) return; run = true;
        api.loop((dt, now) => {
          if (!g.isConnected) return false;
          const t = now / 1000, w = Math.abs(Math.cos(t * 5.2)); blade.setAttribute('x', -22 * w - 1); blade.setAttribute('width', 44 * w + 2);
          if (on) cl.forEach(q => { q.c.setAttribute('cx', Math.max(-46, Math.min(46, q.cx + Math.sin(t * 1.7 + q.ph) * q.a))); q.c.setAttribute('cy', q.cy + Math.cos(t * 1.3 + q.ph) * 3); });
        });
      }
    };
    F.fill(false); return F;
  }
  // ---------- lọ chất cảm ứng có số (đồ kéo thả); col: màu nắp ----------
  function scBottle(api, d, num, col) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -30, y: -36, width: 60, height: 72, fill: 'rgba(0,0,0,0)' });
    e('ellipse', { cx: 1, cy: 27, rx: 19, ry: 4, fill: 'rgba(40,50,60,.14)' });
    e('path', { d: 'M-15 -10 L-15 20 Q-15 26 -9 26 L9 26 Q15 26 15 20 L15 -10 Q15 -16 8 -18 L8 -22 L-8 -22 L-8 -18 Q-15 -16 -15 -10 Z', fill: 'rgba(232,244,251,.9)', stroke: STC.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-13 4 L-13 20 Q-13 24 -9 24 L9 24 Q13 24 13 20 L13 4 Z', fill: col, opacity: .55 });
    e('rect', { x: -10, y: -31, width: 20, height: 10, rx: 3, fill: col, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1.2 });
    e('rect', { x: -11, y: -8, width: 22, height: 20, rx: 3, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 1 });
    const t = api.text(d, 0, 7, String(num), 15, STC.INK, 800); t.setAttribute('font-size', 15);
  }
  // ống tế bào gốc (ống nhỏ có nắp vặn, đáy có dịch tế bào màu hồng)
  function scVial(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -30, y: -36, width: 60, height: 72, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-9 -16 L-9 16 Q-9 27 0 27 Q9 27 9 16 L9 -16 Z', fill: 'rgba(232,244,251,.9)', stroke: STC.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-7 2 L-7 16 Q-7 25 0 25 Q7 25 7 16 L7 2 Z', fill: 'rgba(244,150,170,.75)' });
    [[-3, 12], [2, 17], [3, 8], [-2, 20]].forEach(q => e('circle', { cx: q[0], cy: q[1], r: 1.7, fill: '#FFF6E6', stroke: '#B9A684', 'stroke-width': .7 }));
    e('rect', { x: -11, y: -28, width: 22, height: 13, rx: 3, fill: '#8E7CC3', stroke: '#5E4E96', 'stroke-width': 1.4 });
  }
  // ---------- sơ đồ một cụm tế bào: các tế bào tròn xếp sát nhau trong một hình tròn; mỗi tế bào có nhân. set(i, trạng thái) đổi màu theo quy ước STC ----------
  function scCluster(api, p, cx, cy, R, d, seed) {
    const g = api.g(p, 0, 0), R0 = SC.rng(seed || 3), cells = [], rr = d * 0.5;
    api.el('circle', { cx, cy, r: R + 5, fill: 'rgba(255,255,255,.55)', stroke: 'rgba(150,165,180,.5)', 'stroke-width': 1.2 }, g);
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) {
      const x = (i + (j & 1 ? 0.5 : 0)) * d + (R0() - 0.5) * d * 0.16, y = j * d * 0.87 + (R0() - 0.5) * d * 0.16;
      if (Math.hypot(x, y) > R - rr * 0.8) continue;
      const q = api.g(g, cx + x, cy + y), body = api.el('circle', { r: rr * 1.02, fill: STC.CELL, stroke: STC.CELLS, 'stroke-width': 1.1 }, q);
      const ring = api.el('circle', { r: rr * 0.52, fill: 'none', stroke: '#C2334D', 'stroke-width': rr * 0.2 }, q), nuc = api.el('circle', { r: rr * 0.42, fill: STC.other[0] }, q);
      ring.style.display = 'none'; cells.push({ q, body, nuc, ring, st: 'other', key: R0() });
    }
    const C = {
      g, cells, n: cells.length,
      set(i, st) { const c = cells[i], k = STC[st] || STC.other; c.st = st; c.nuc.setAttribute('fill', k[0]); c.ring.style.display = k[1] ? '' : 'none'; c.body.setAttribute('fill', k[2] || STC.CELL); },
      all(st) { cells.forEach((c, i) => C.set(i, st)); },
      // đổi dần: trong số các tế bào đang ở trạng thái «from» (hoặc mọi tế bào nếu from rỗng), cho tới khi có đúng «count» tế bào ở trạng thái «to»; thứ tự đổi cố định theo key
      grow(to, count, from) { const have = cells.filter(c => c.st === to).length; let need = count - have; if (need <= 0) return; cells.map((c, i) => [c.key, i]).sort((a, b) => a[0] - b[0]).forEach(q => { const c = cells[q[1]]; if (need > 0 && c.st !== to && (!from || from.indexOf(c.st) >= 0)) { C.set(q[1], to); need--; } }); },
      count(st) { return cells.filter(c => c.st === st).length; }
    };
    return C;
  }
  // bảng chú giải màu (các dòng: trạng thái đang có trong cảnh)
  function scLegend(api, p, x, y, list) {
    const g = api.g(p, 0, 0), f = fs(11), lh = f + 7;
    api.el('rect', { x: x - 8, y: y - 8, width: 10, height: list.length * lh + 10, rx: 9, fill: 'rgba(255,255,255,.86)', stroke: 'rgba(150,165,180,.6)', 'stroke-width': 1 }, g);
    let wmax = 0;
    list.forEach((st, i) => {
      const k = STC[st], cy = y + i * lh + lh / 2 - 2;
      api.el('circle', { cx: x + 8, cy, r: 8, fill: k[2] || STC.CELL, stroke: STC.CELLS, 'stroke-width': 1 }, g);
      if (k[1]) api.el('circle', { cx: x + 8, cy, r: 4.6, fill: 'none', stroke: k[1], 'stroke-width': 1.8 }, g);
      api.el('circle', { cx: x + 8, cy, r: 3.6, fill: k[0] }, g);
      const t = api.text(g, x + 22, cy + f * 0.36, STNAME[st], f, '#22384D', 800); t.setAttribute('text-anchor', 'start');
      try { wmax = Math.max(wmax, t.getComputedTextLength()); } catch (e2) { wmax = Math.max(wmax, STNAME[st].length * f * 0.55); }
    });
    g.firstChild.setAttribute('width', wmax + 38);
    return g;
  }
  // ---------- dải thời gian 35 ngày chia sáu giai đoạn; set(day): tô tới ngày đó ----------
  function scTimeline(api, p, x, y, w) {
    const g = api.g(p, 0, 0), f = fs(11), D = [0, 3, 6, 8, 13, 20, 35], px = d => x + w * d / 35, COL = ['#2A9D8F', '#5FB3A1', '#E9A03B', '#D9822B', '#6FBF73', '#3E9B57'];
    api.el('rect', { x: x - 6, y: y - 8 - f, width: w + 12, height: 34 + f * 2, rx: 10, fill: 'rgba(255,255,255,.86)', stroke: 'rgba(150,165,180,.6)', 'stroke-width': 1 }, g);
    const fills = [];
    for (let i = 0; i < 6; i++) {
      api.el('rect', { x: px(D[i]), y, width: px(D[i + 1]) - px(D[i]), height: 14, fill: '#E4EAEF', stroke: '#FFFFFF', 'stroke-width': 1.5 }, g);
      fills.push(api.el('rect', { x: px(D[i]), y, width: 0, height: 14, fill: COL[i] }, g));
      api.text(g, (px(D[i]) + px(D[i + 1])) / 2, y - 4, String(i + 1), f, '#4A6076', 800);
    }
    D.forEach(d => api.text(g, px(d), y + 17 + f * 0.8, String(d), f, '#4A6076', 800));
    const lab = api.text(g, x + w, y - 4, 'ngày', f, '#4A6076', 800); lab.setAttribute('text-anchor', 'end'); lab.setAttribute('x', x + w + 2); lab.style.display = 'none';
    const mk = api.el('path', { d: 'M0 0 L-5 -8 L5 -8 Z', fill: '#C2334D' }, g);
    const T = { g, set(day) { for (let i = 0; i < 6; i++) fills[i].setAttribute('width', Math.max(0, Math.min(px(D[i + 1]), px(day)) - px(D[i]))); mk.setAttribute('transform', `translate(${px(day)} ${y - 1})`); } };
    T.set(0); return T;
  }
  // ---------- thị trường huỳnh quang (hình vẽ): nền tối, nhân xanh lam, tế bào chất xanh lục = C-peptide, đỏ = glucagon. kind 'A' | 'B'; show('all' | 'g' | 'r') ----------
  function scFluo(api, p, x, y, w, h, kind) {
    const id = 'scfl' + (++nbUid), g = api.g(p, 0, 0), cp = api.el('clipPath', { id }, g); api.el('rect', { x, y, width: w, height: h, rx: 16 }, cp);
    api.el('rect', { x: x - 5, y: y - 5, width: w + 10, height: h + 10, rx: 20, fill: '#33424F' }, g);
    api.el('rect', { x, y, width: w, height: h, rx: 16, fill: '#05070D' }, g);
    const lay = api.el('g', { 'clip-path': `url(#${id})` }, g), R0 = SC.rng(kind === 'A' ? 41 : 57), cells = [], d = 33, cx = x + w / 2, cy = y + h / 2, R = Math.min(w, h) * 0.44;
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
      const px = (i + (j & 1 ? 0.5 : 0)) * d + (R0() - 0.5) * 5, py = j * d * 0.87 + (R0() - 0.5) * 5;
      if (Math.hypot(px, py) > R) continue; cells.push({ x: cx + px, y: cy + py, key: R0() });
    }
    // số tế bào từng loại: bình A theo tỉ lệ của bài báo (khoảng 1/3 có insulin; trong đó khoảng 8% có cả glucagon); bình B là minh hoạ «phần lớn tế bào có insulin mang cả glucagon»
    const n = cells.length, nIns = Math.round(n / 3), ord = cells.map((c, i) => [c.key, i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const nBoth = kind === 'A' ? Math.max(1, Math.round(nIns * 0.08)) : Math.round(nIns * 0.8), nGcg = kind === 'A' ? Math.round(n * 0.14) : Math.round(n * 0.1);
    const gG = api.g(lay, 0, 0), gR = api.g(lay, 0, 0), gN = api.g(lay, 0, 0);
    ord.forEach((ci, k) => {
      const c = cells[ci], ins = k < nIns, both = k < nBoth, gcg = both || (k >= nIns && k < nIns + nGcg);
      c.ins = ins; c.gcg = gcg;
      if (ins) api.el('circle', { cx: c.x, cy: c.y, r: 14.5, fill: '#2BD65A', opacity: .82 }, gG);
      if (gcg) api.el('circle', { cx: c.x, cy: c.y, r: 14.5, fill: '#FF3B30', opacity: .82 }, gR);
      api.el('circle', { cx: c.x, cy: c.y, r: 6.4, fill: '#3F6BFF', opacity: .95 }, gN);
    });
    gR.style.mixBlendMode = 'screen';
    const bl = api.el('filter', { id: id + 'b', x: '-20%', y: '-20%', width: '140%', height: '140%' }, g); api.el('feGaussianBlur', { stdDeviation: 1.3 }, bl); [gG, gR].forEach(q => q.setAttribute('filter', `url(#${id}b)`));
    return { g, n, nIns, nBoth, nGcg, show(ch) { gG.style.display = ch === 'r' ? 'none' : ''; gR.style.display = ch === 'g' ? 'none' : ''; } };
  }
  // ---------- giá hai ống thử chức năng (đồ kéo thả): ống A và ống B, đáy có cụm tế bào ----------
  function scRack(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -52, y: -52, width: 104, height: 100, fill: 'rgba(0,0,0,0)' });
    [[-22, 'A', '#1E7FCB'], [22, 'B', '#D9731A']].forEach(q => {
      e('path', { d: `M${q[0] - 13} -40 L${q[0] - 13} 22 Q${q[0] - 13} 38 ${q[0]} 38 Q${q[0] + 13} 38 ${q[0] + 13} 22 L${q[0] + 13} -40`, fill: 'rgba(232,244,251,.75)', stroke: STC.GL, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      [[-5, 28], [3, 31], [6, 24], [-2, 22], [0, 34]].forEach(c => e('circle', { cx: q[0] + c[0], cy: c[1], r: 2.6, fill: '#F6EEDD', stroke: '#B9A684', 'stroke-width': .8 }));
      e('rect', { x: q[0] - 10, y: -30, width: 20, height: 18, rx: 3, fill: '#FFFFFF', stroke: q[2], 'stroke-width': 1.6 });
      const t = api.text(d, q[0], -16, q[1], 14, q[2], 800); t.setAttribute('font-size', 14);
    });
    e('rect', { x: -46, y: -8, width: 92, height: 9, rx: 3, fill: '#8FA3B5', stroke: '#5B6876', 'stroke-width': 1.4 });
  }
  // micropipette cầm tay (đồ kéo thả), đầu tip ở dưới bên trái
  function scPipette(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -38, y: -40, width: 78, height: 80, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-26 34 L-8 10 L-2 15 Z', fill: 'rgba(255,248,214,.95)', stroke: '#B9A25A', 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-10 12 L14 -18 L24 -10 L0 20 Z', fill: '#E9EEF3', stroke: '#6F7C8A', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
    e('path', { d: 'M14 -18 L24 -32 L34 -24 L24 -10 Z', fill: '#3FA2E3', stroke: '#2B7FBE', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
    e('circle', { cx: 31, cy: -31, r: 5, fill: '#F2994A', stroke: '#B96A22', 'stroke-width': 1.4 });
  }
  // ---------- dải giếng ELISA: 2 hàng (A, B) × 6 giếng (2 mM, 20 mM lặp 3 lần). put(r, c, v): nhỏ mẫu; read(): hiện màu theo lượng insulin và in số ----------
  function scPlate(api, p, x, y, vals) {
    const g = api.g(p, 0, 0), f = fs(12), cw = 46, rh = 52, wells = [], nums = [];
    api.el('rect', { x: x - 34, y: y - 30 - f, width: 6 * cw + 46, height: 2 * rh + 50 + f * 2, rx: 12, fill: '#F7FAFC', stroke: '#9FB4C8', 'stroke-width': 2 }, g);
    ['2', '20', '2', '20', '2', '20'].forEach((t, c) => api.text(g, x + c * cw + cw / 2, y - 12, t, f, c % 2 ? '#B3541E' : '#2B7FBE', 800));
    const hd = api.text(g, x + 3 * cw, y - 14 - f, 'Glucose (mM)', f, '#4A6076', 800);
    ['A', 'B'].forEach((t, r) => {
      api.text(g, x - 18, y + r * rh + rh / 2 + f * 0.1, t, fs(14), r ? '#D9731A' : '#1E7FCB', 800);
      wells.push([]); nums.push([]);
      for (let c = 0; c < 6; c++) {
        const cx = x + c * cw + cw / 2, cy = y + r * rh + rh / 2 - 6;
        api.el('circle', { cx, cy, r: 15, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 1.8 }, g);
        const w = api.el('circle', { cx, cy, r: 12.2, fill: 'rgba(214,232,244,.55)' }, g); w.style.display = 'none'; wells[r].push(w);
        const n = api.text(g, cx, cy + 15 + f * 0.86, '', f, '#22384D', 800); nums[r].push(n);
      }
    });
    const P = {
      g, at: (r, c) => [x + c * cw + cw / 2, y + r * rh + rh / 2 - 6], mid: [x + 3 * cw, y + rh],
      put(c) { [0, 1].forEach(r => { wells[r][c].style.display = ''; }); },
      // phản ứng màu của ELISA: giếng càng nhiều insulin, màu vàng càng đậm; số in ra dưới giếng (µIU trên 1000 tế bào)
      read() { [0, 1].forEach(r => { for (let c = 0; c < 6; c++) { const v = vals[r][c]; wells[r][c].setAttribute('fill', `rgba(245,${Math.round(205 - v * 22)},${Math.round(120 - v * 55)},${(0.28 + v * 0.4).toFixed(2)})`); nums[r][c].textContent = vn(v, 1); } }); }
    };
    return P;
  }
  // ---------- biểu đồ cột: insulin tiết ra ở glucose 2 mM và 20 mM của hai bình ----------
  function scBars(api, p, x, y, w, h, data) {
    const g = api.g(p, 0, 0), f = fs(12), ymax = 2, py = v => y + h - h * v / ymax;
    api.el('rect', { x: x - 44, y: y - 26 - f, width: w + 62, height: h + 66 + f * 2.2, rx: 12, fill: '#FFFFFF', stroke: '#C9D6E0', 'stroke-width': 2 }, g);
    api.text(g, x + w / 2, y - 14, 'Insulin tiết ra (µIU trên 1000 tế bào)', f, '#22384D', 800);
    [0, 0.5, 1, 1.5, 2].forEach(v => { api.el('line', { x1: x, y1: py(v), x2: x + w, y2: py(v), stroke: v ? '#E4EAEF' : '#6F7C8A', 'stroke-width': v ? 1 : 1.6 }, g); const t = api.text(g, x - 6, py(v) + f * 0.36, vn(v, 1), f, '#4A6076', 800); t.setAttribute('text-anchor', 'end'); });
    api.el('line', { x1: x, y1: y, x2: x, y2: y + h, stroke: '#6F7C8A', 'stroke-width': 1.6 }, g);
    const bw = w / 7;
    data.forEach((d, i) => {
      const gx = x + bw * (0.7 + i * 3.1);
      [[d.lo, '#8EC5F0', '2 mM'], [d.hi, '#F2994A', '20 mM']].forEach((q, k) => {
        const bx = gx + k * bw * 1.15; api.el('rect', { x: bx, y: py(q[0]), width: bw, height: y + h - py(q[0]), fill: q[1], stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1 }, g);
        api.text(g, bx + bw / 2, py(q[0]) - 5, vn(q[0], 2).replace(/0$/, '').replace(/,$/, ''), f, '#22384D', 800); api.text(g, bx + bw / 2, y + h + 6 + f * 0.8, q[2], f * 0.92, '#4A6076', 800);
      });
      api.text(g, gx + bw * 1.08, y + h + 10 + f * 1.9, d.name, f, d.col, 800);
    });
    return g;
  }
  Object.assign(NL._nb, { scFlask, scBottle, scVial, scCluster, scLegend, scTimeline, scFluo, scRack, scPipette, scPlate, scBars });

  D({
    id: 'TB43', code: 'TB 4.3', name: 'Biệt hóa tế bào gốc', icon: '💉', grade: 'Sinh học 10 · Công nghệ tế bào',
    hook: 'Người mắc đái tháo đường type 1 mất các tế bào tiết insulin. Có thể «nuôi» lại loại tế bào ấy từ tế bào gốc không, và làm sao biết tế bào nuôi được đã làm đúng việc?',
    goal: 'Trong mô phỏng này, em dẫn tế bào gốc vạn năng của người qua sáu giai đoạn trong 35 ngày để thành tế bào tiết insulin, rồi kiểm tra chúng bằng nhuộm huỳnh quang và bằng phép thử với glucose.',
    predict: { q: 'Em dự đoán: tế bào β hoạt động đúng thì khi glucose tăng từ 2 mM lên 20 mM, lượng insulin tiết ra thay đổi thế nào?', o: ['Tăng lên rõ rệt', 'Giữ nguyên như cũ', 'Giảm đi rõ rệt', 'Ngừng tiết hẳn'], a: 0 },
    truth: 'tế bào của bình A tiết insulin ở glucose 20 mM nhiều gấp khoảng 2,2 lần ở glucose 2 mM.',
    param: 'Mô phỏng theo quy trình của Pagliuca và cộng sự (2014) · tế bào gốc vạn năng của người nuôi thành cụm trong bình khuấy · sáu giai đoạn, 35 ngày, 11 chất tín hiệu · bình B làm đối chứng với công thức cũ từ ngày 14 · nhuộm C-peptide và glucagon · thử tiết insulin ở glucose 2 mM và 20 mM',
    conclusion: 'Tế bào gốc vạn năng được dẫn qua sáu giai đoạn bằng các nhóm chất tín hiệu thêm vào đúng thứ tự; ở mỗi giai đoạn tế bào bật một nhóm gene mới. Tế bào chỉ được coi là tế bào β dùng được khi nó làm đúng việc: tiết insulin nhiều hơn rõ rệt khi glucose tăng. Có insulin trong tế bào thì chưa đủ.',
    note: 'Đây là mô phỏng; mọi hình là hình vẽ (kể cả hai thị trường huỳnh quang). Quy trình và số đo lấy từ Pagliuca và cộng sự (2014, Cell 159: 428–439): tế bào gốc vạn năng của người nuôi thành cụm đường kính khoảng 100–200 µm trong bình khuấy 70 vòng/phút; lịch thêm chất theo ngày như trong bài; hơn 95% tế bào có SOX17 ở giai đoạn nội bì, hơn 85% có PDX1 ở giai đoạn tiền thân tuỵ 1, hơn 55% có cả PDX1 và NKX6-1 ở giai đoạn tiền thân tuỵ 2; cuối quy trình 33 ± 2% tế bào có cả C-peptide và NKX6-1; phép thử chức năng ủ trước 2 giờ ở glucose 2 mM rồi 30 phút ở 2 mM, 30 phút ở 20 mM, lặp ba vòng; ở 20 mM tế bào tiết trung bình 1,6 ± 0,2 µIU insulin trên 1000 tế bào, gấp 2,2 ± 0,3 lần ở 2 mM (tiểu đảo tuỵ người: 3,6 ± 0,7 và 2,1 ± 0,9 lần). Số tính: mức tiết ở 2 mM của bình A (khoảng 0,73 = 1,6 : 2,2); mốc ngày của từng giai đoạn (3, 6, 8, 13, 20, 35) em suy từ lịch đổi môi trường của bài. Số minh hoạ: ba giá trị lẻ của mỗi lần đo (đặt quanh trung bình của bài báo); mọi số của bình B (bài báo chỉ ghi tế bào làm theo quy trình cũ «tiết rất ít insulin và không đáp ứng glucose», không ghi số trong lời văn); số tế bào của từng loại trong sơ đồ cụm và trong hình huỳnh quang của bình B. Màu của nhân trong sơ đồ cụm tế bào là quy ước của web. Bài báo không thử việc thêm các nhóm chất sai thứ tự, nên web không mô phỏng tình huống ấy. Thử trên người: Reichman và cộng sự (2025, New England Journal of Medicine 393: 858–868). Tình trạng cấp phép em tra ngày 01/01/2027 qua thông cáo của hãng Vertex và các trang tin: tới cuối năm 2026 chưa thấy tin nộp hồ sơ hay được cấp phép.',
    tests: [
      {
        n: 'Nuôi tế bào qua sáu giai đoạn', short: 'Nuôi 35 ngày', label: 'Phần 1/3 · Nuôi tế bào', say: 'Kéo ống tế bào gốc thả vào bình A', hint: 'Kéo ống tế bào gốc đang sáng ở hàng dưới của kệ thả vào bình A',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), left = api.g(main, 0, 0), DAY = [0, 3, 6, 8, 13, 20, 35];
          const FA = scFlask(api, left, 100, 172, 0.95, 'Bình A'), FB = scFlask(api, left, 100, 352, 0.95, 'Bình B'); FB.g.style.opacity = 0.4; FA.spin(); FB.spin();
          const F = nbField(api, main);
          let CA = scCluster(api, F.g, 332, 206, 100, 30, 3), CB = null, LG = null; CA.all('ipsc'); CA.g.style.display = 'none';
          const empty = api.g(F.g, 0, 0); api.text(empty, NB.X, NB.Y - 26, 'Sơ đồ cụm tế bào', fs(14), '#8795A3', 800); api.text(empty, NB.X, NB.Y - 26 + fs(14) + 6, 'hiện ở đây khi bình A có tế bào', fs(12.5), '#9AA8B5', 800);
          const TL = scTimeline(api, F.top, NB.L + 26, NB.T + NB.H - 46, NB.W - 52);
          const legend = list => { if (LG) LG.remove(); LG = scLegend(api, F.top, NB.L + NB.W - (ph ? 198 : 178), NB.T + 116, list); };
          const shelf = [116, 228, 340].map(y => api.el('rect', { x: 686, y, width: 208, height: 7, rx: 3.5, fill: '#C99A6B' }, main));
          shelf.push(api.text(main, 790, 228 + 9 + fs(12.5), 'Sáu nhóm chất tín hiệu', fs(12.5), STC.INK, 800));
          env.fit(nbExt(ph), 'full');
          const COL = ['#2A9D8F', '#5FB3A1', '#E9A03B', '#D9822B', '#6FBF73', '#3E9B57'], SX = [718, 790, 862], SY = [82, 194, 306];
          const vial = env.item(SX[0], SY[2], d => { scVial(api, d); nbCap(api, d, 'Tế bào|gốc', 50); }, 1);
          const bt = [1, 2, 3, 4, 5, 6].map((n, i) => env.item(SX[i % 3], SY[Math.floor(i / 3)], d => scBottle(api, d, n, COL[i]), 1));
          const btC = env.item(SX[1], SY[2], d => { scBottle(api, d, 'C', '#8795A3'); nbCap(api, d, 'Công|thức cũ', 50); }, 1);
          const pip = env.item(SX[2], SY[2], d => { scPipette(api, d); nbCap(api, d, 'Pipet', 50); }, 0.9);
          const items = [vial, btC, pip].concat(bt); items.forEach(d => { d._rest = [d._hx, d._hy]; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, () => { capShow(d, true); if (next) next(); });
          // lúc hỏi: chỉ giữ thị trường (focF) hoặc thị trường và hai bình (focL)
          const FBX = [NB.L - 8, NB.T - 8, NB.L + NB.W + 8, NB.T + NB.H + 8];
          const focF = { box: FBX, hide: () => [left].concat(items, shelf) }, focL = { box: [0, FBX[1], FBX[2], FBX[3]], hide: () => items.concat(shelf) };
          const pourTo = (d, FL, say, hint, after) => ({ drag: d, to: FL.mid, r: 100, snap: [FL.top[0] + 46, FL.top[1] - 2], say, hint, run(next, it) { capShow(it, false); NL.audio.play('drop'); after(); api.wait(0.5, () => back(it, next)); } });
          const grow = (i, say, tick) => ({ wait: { label: 'Nuôi', total: (DAY[i + 1] - DAY[i]) * 86400, unit: 'ngày', ms: 2400 + (DAY[i + 1] - DAY[i]) * 170, at: [NB.X, NB.T + 34], say, tick(k) { TL.set(DAY[i] + (DAY[i + 1] - DAY[i]) * k); if (tick) tick(k); } } });
          const tag = (t, ob) => ({ run(next) { F.tag(t); if (ob) env.obs(ob[0], ob[1]); api.wait(0.5, next); } }), clr = { run(next) { F.tag(''); next(); } };
          const split = () => {
            CA.g.remove(); CA = scCluster(api, F.g, 266, 198, 56, 24, 11); CB = scCluster(api, F.g, 386, 198, 56, 24, 12);
            [CA, CB].forEach(C => { C.all('pp1'); C.grow('pp2', Math.round(C.n * 0.55), ['pp1']); });
            api.text(F.g, 266, 198 + 56 + 10 + fs(12.5), 'Bình A', fs(12.5), '#1E7FCB', 800); api.text(F.g, 386, 198 + 56 + 10 + fs(12.5), 'Bình B', fs(12.5), '#D9731A', 800);
          };
          K.steps(api, env, [
            {
              drag: vial, to: FA.mid, r: 100, snap: [FA.top[0] + 46, FA.top[1] - 2], run(next, it) {
                capShow(it, false); NL.audio.play('drop'); FA.fill(true); empty.remove(); CA.g.style.display = ''; legend(['ipsc']); F.tag('Ngày 0 · tế bào gốc');
                env.obs('Gieo tế bào', 'Tế bào gốc vạn năng của người, nuôi thành cụm lơ lửng trong bình khuấy (70 vòng/phút, 37 °C)'); api.wait(0.6, () => { it.style.display = 'none'; next(); });
              }
            },
            { info: { k: 'Cụm tế bào gốc', t: 'Tế bào gốc vạn năng của người được nuôi thành từng cụm nhỏ, đường kính khoảng 0,1–0,2 mm, mỗi cụm vài trăm tế bào, lơ lửng trong bình khuấy 70 vòng/phút ở 37 °C (Pagliuca và cộng sự, 2014).', sub: 'Khung giữa màn hình là sơ đồ một cụm tế bào. Màu của nhân là quy ước của web để chỉ gene nào đang bật, không phải màu thật của tế bào.' } },
            {
              focus: focF, ask: {
                n: 'Cách dẫn tế bào gốc', label: 'Hướng tế bào gốc thế nào?', q: 'Làm sao hướng tế bào gốc thành tế bào tiết insulin?', o: [
                  { t: 'Thêm lần lượt từng nhóm chất tín hiệu theo giai đoạn', ok: true, good: 'Nhóm Pagliuca (2014) dẫn tế bào qua sáu giai đoạn nối tiếp bằng 11 chất tín hiệu, không chuyển gene nào vào tế bào. Mỗi nhóm chất làm tế bào bật một nhóm gene mới.' },
                  { t: 'Chuyển thêm gene insulin vào tế bào gốc rồi nuôi tiếp', bad: 'Quy trình của Pagliuca và cộng sự (2014) không chuyển gene nào vào tế bào. Tế bào gốc vốn đã có sẵn gene insulin; việc cần làm là dẫn tế bào tới trạng thái mà gene ấy được bật.', sub: 'Nghĩ xem: thứ gì làm một gene có sẵn được bật lên?' },
                  { t: 'Nuôi thật lâu trong môi trường cũ, chờ tế bào tự đổi', bad: 'Môi trường nuôi ban đầu được pha để giữ tế bào ở trạng thái vạn năng. Muốn tế bào biệt hoá theo hướng mong muốn, bài báo phải đổi môi trường và thêm chất tín hiệu ở từng giai đoạn.', sub: 'Tế bào cần tín hiệu từ bên ngoài để đổi hướng.' }]
              }
            },
            pourTo(bt[0], FA, 'Kéo lọ nhóm 1 thả vào bình A', 'Kéo lọ số 1 đang sáng ở kệ bên phải thả vào bình A', () => env.obs('Ngày 1–3', 'Nhóm 1: Activin A, CHIR99021')), clr,
            grow(0, 'Chờ 3 ngày: tế bào chuyển thành nội bì', k => { CA.grow('de', Math.round(CA.n * 0.95 * k), ['ipsc']); if (k > 0.2 && LG && LG._n !== 2) { legend(['ipsc', 'de']); LG._n = 2; } }),
            tag('Ngày 3 · nội bì', ['Ngày 3', 'Hơn 95% tế bào có SOX17 (nội bì)']),
            { info: { k: 'Biệt hoá là gì?', t: 'Sau 3 ngày với Activin A và CHIR99021, hơn 95% tế bào đã bật gene SOX17, dấu hiệu của nội bì (Pagliuca và cộng sự, 2014). Trong phôi, nội bì là lớp tế bào tạo ra ống tiêu hoá và các tuyến như gan, tuỵ.', sub: 'Biệt hoá là như vậy: tế bào nhận tín hiệu, bật nhóm gene này và tắt nhóm gene khác, rồi dần mang hình dạng và chức năng riêng.' } },
            pourTo(bt[1], FA, 'Kéo lọ nhóm 2 thả vào bình A', 'Kéo lọ số 2 đang sáng thả vào bình A', () => env.obs('Ngày 4–6', 'Nhóm 2: KGF')), clr,
            grow(1, 'Chờ 3 ngày: nội bì thành ống ruột nguyên thuỷ'),
            tag('Ngày 6 · ống ruột nguyên thuỷ'),
            pourTo(bt[2], FA, 'Kéo lọ nhóm 3 thả vào bình A', 'Kéo lọ số 3 đang sáng thả vào bình A', () => { env.obs('Ngày 7–8', 'Nhóm 3: KGF, SANT1, RA, LDN193189, PdBU'); legend(['de', 'pp1']); }), clr,
            grow(2, 'Chờ 2 ngày: tế bào thành tiền thân tuỵ 1', k => CA.grow('pp1', Math.round(CA.n * 0.85 * k), ['de'])),
            tag('Ngày 8 · tiền thân tuỵ 1', ['Ngày 8', 'Hơn 85% tế bào có PDX1 (tiền thân tuỵ 1)']),
            pourTo(bt[3], FA, 'Kéo lọ nhóm 4 thả vào bình A', 'Kéo lọ số 4 đang sáng thả vào bình A', () => { env.obs('Ngày 9–13', 'Nhóm 4: KGF, SANT1, RA nồng độ thấp'); legend(['pp1', 'pp2']); }), clr,
            grow(3, 'Chờ 5 ngày: tế bào thành tiền thân tuỵ 2', k => CA.grow('pp2', Math.round(CA.n * 0.55 * k), ['pp1'])),
            tag('Ngày 13 · tiền thân tuỵ 2', ['Ngày 13', 'Hơn 55% tế bào có cả PDX1 và NKX6-1 (tiền thân tuỵ 2)']),
            {
              focus: focL, ask: {
                n: 'Đối chứng', label: 'So công thức mới với công thức cũ', q: 'Làm sao biết công thức mới tốt hơn công thức cũ?', o: [
                  { t: 'Chia tế bào làm hai bình, chỉ khác nhau ở nhóm chất thêm vào', ok: true, good: 'Hai bình cùng một mẻ tế bào, cùng điều kiện nuôi, chỉ khác nhóm chất từ ngày 14, nên kết quả khác nhau là do nhóm chất. Bài báo cũng làm đối chứng như vậy: hai nhánh giống nhau tới ngày 14 rồi mới tách.' },
                  { t: 'Dùng công thức mới cho cả bình, rồi so với số liệu trong sách', bad: 'Số liệu ở nơi khác đo trên tế bào khác, nuôi theo cách khác, nên không so trực tiếp được. Cần một bình đối chứng nuôi song song, cùng mẻ tế bào.', sub: 'Đối chứng phải giống mẫu thử ở mọi điểm, trừ điều đang muốn so.' },
                  { t: 'Dùng hai dòng tế bào gốc khác nhau cho hai công thức', bad: 'Khi đó hai bình khác nhau cả ở dòng tế bào lẫn ở công thức. Nếu kết quả khác nhau, em không biết là do đâu.', sub: 'Đối chứng phải giống mẫu thử ở mọi điểm, trừ điều đang muốn so.' }]
              }
            },
            { drag: pip, to: FA.mid, r: 100, snap: [FA.top[0] + 21, FA.top[1] + 2], say: 'Kéo pipet tới bình A để hút một nửa dịch nuôi', hint: 'Kéo pipet đang sáng ở kệ bên phải thả vào bình A', run(next, it) { capShow(it, false); NL.audio.play('pop'); api.wait(0.4, next); } },
            {
              drag: pip, to: FB.mid, r: 100, snap: [FB.top[0] + 21, FB.top[1] + 2], say: 'Kéo pipet sang bình B để chuyển tế bào sang', hint: 'Kéo pipet đang giữ dịch nuôi thả vào bình B', run(next, it) {
                NL.audio.play('drop'); FB.g.style.opacity = 1; FB.fill(true); split(); legend(['pp1', 'pp2']); F.tag('Ngày 13 · chia hai bình');
                env.obs('Đối chứng', 'Ngày 13: chia tế bào làm hai bình A và B, chỉ khác nhóm chất thêm vào từ ngày 14'); back(it, next);
              }
            },
            pourTo(bt[4], FA, 'Kéo lọ nhóm 5 thả vào bình A', 'Kéo lọ số 5 đang sáng thả vào bình A', () => env.obs('Bình A, ngày 14–20', 'Nhóm 5: SANT1, RA, XXI, Alk5i, T3, betacellulin')),
            pourTo(btC, FB, 'Kéo lọ «công thức cũ» thả vào bình B', 'Kéo lọ C đang sáng thả vào bình B', () => { env.obs('Bình B, từ ngày 14', 'Công thức cũ: Alk5i nồng độ thấp, LDN193189, RA'); legend(['pp1', 'pp2', 'beta', 'poly']); }), clr,
            grow(4, 'Chờ 7 ngày: hai bình đi theo hai công thức', k => { CA.grow('beta', Math.round(CA.n * 0.2 * k), ['pp2']); CB.grow('poly', Math.round(CB.n * 0.2 * k), ['pp2']); }),
            tag('Ngày 20 · tế bào nội tiết'),
            pourTo(bt[5], FA, 'Kéo lọ nhóm 6 thả vào bình A', 'Kéo lọ số 6 đang sáng thả vào bình A', () => { env.obs('Bình A, ngày 21–35', 'Nhóm 6: Alk5i, T3 (bình B vẫn theo công thức cũ)'); legend(['pp1', 'pp2', 'beta', 'poly', 'alpha']); }), clr,
            grow(5, 'Chờ 15 ngày: giai đoạn cuối của hai bình', k => { CA.grow('beta', Math.round(CA.n / 3 * k), ['pp2']); CB.grow('poly', Math.round(CB.n / 3 * k), ['pp2']); if (k > 0.5) { CA.grow('alpha', 2, ['pp1', 'other']); CB.grow('alpha', 2, ['pp1', 'other']); } }),
            tag('Ngày 35 · kết thúc nuôi', ['Ngày 35', 'Bình A: khoảng 1/3 số tế bào có insulin và NKX6-1, còn lại là tế bào nội tiết khác và tế bào tiền thân. Bình B: nhiều tế bào có insulin mang cả glucagon']),
            { info: { k: 'Một công thức, rất nhiều lần thử', t: 'Quy trình 35 ngày này dùng 5 loại môi trường nền và 11 chất tín hiệu. Để tìm ra nó, nhóm nghiên cứu đã thử hơn 150 cách phối hợp của hơn 70 chất (Pagliuca và cộng sự, 2014).', sub: 'Cuối quy trình, khoảng một phần ba số tế bào của bình A có insulin cùng NKX6-1 (33 ± 2%); phần còn lại là tế bào nội tiết khác và tế bào tiền thân còn PDX1 chưa biệt hoá. Phần tiếp theo kiểm tra hai bình bằng thuốc nhuộm.' } }
          ], () => env.finish('Sau 35 ngày, hai bình đã sẵn sàng để kiểm tra'));
        }
      },
      {
        n: 'Nhuộm và soi huỳnh quang', short: 'Soi huỳnh quang', label: 'Phần 2/3 · Soi huỳnh quang', say: 'Kéo lam kính A thả vào khung soi bên trái', hint: 'Kéo lam kính A đang sáng ở kệ bên phải thả vào khung soi bên trái',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), lf = fs(13.5), W = 300, Hh = 250, XA = 40, XB = 372, Y0 = 64;
          const frame = (x, name, col) => {
            const q = api.g(main, 0, 0); api.el('rect', { x: x - 5, y: Y0 - 5, width: W + 10, height: Hh + 10, rx: 20, fill: '#33424F' }, q); api.el('rect', { x, y: Y0, width: W, height: Hh, rx: 16, fill: '#10141C' }, q);
            api.text(q, x + W / 2, Y0 + Hh / 2 + 5, 'Chưa có lam kính', lf, '#8795A3', 800); api.text(main, x + W / 2, Y0 - 14, name, lf, col, 800); return q;
          };
          const eA = frame(XA, 'Bình A · công thức mới', '#1E7FCB'), eB = frame(XB, 'Bình B · công thức cũ', '#D9731A');
          const shelf = [144, 284].map(y => api.el('rect', { x: 738, y, width: 124, height: 7, rx: 3.5, fill: '#C99A6B' }, main));
          env.fit([20, ph ? 26 : 0, 900, 392], 'full');
          const setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, [q[0], q[1], q[2] - q[0], q[3] - q[1]][i]));
          const slide = (y, name, col) => env.item(800, y, d => {
            api.el('rect', { x: -34, y: -30, width: 68, height: 60, fill: 'rgba(0,0,0,0)' }, d);
            api.el('rect', { x: -30, y: -11, width: 60, height: 22, rx: 3, fill: 'rgba(226,240,250,.92)', stroke: STC.GL, 'stroke-width': 1.8 }, d);
            api.el('circle', { cx: 6, cy: 0, r: 6.5, fill: '#F4C9D2', stroke: '#C98A98', 'stroke-width': 1 }, d); api.el('rect', { x: -27, y: -8, width: 15, height: 16, rx: 2, fill: '#FFFFFF', stroke: col, 'stroke-width': 1.4 }, d);
            const t = api.text(d, -19.5, 5, name, 13, col, 800); t.setAttribute('font-size', 13); nbCap(api, d, 'Lam kính ' + name, 34);
          }, 1.25);
          const sA = slide(110, 'A', '#1E7FCB'), sB = slide(250, 'B', '#D9731A');
          // ba nút kính lọc (chạm để đổi): cả hai màu, chỉ xanh lục, chỉ đỏ
          const cf = fs(12.5), CH = [['all', 'Cả hai màu'], ['g', 'Xanh lục: C-peptide'], ['r', 'Đỏ: glucagon']], chip = {};
          CH.forEach(q => { q[2] = q[1].length * cf * 0.56 + 30; });
          { let x = (XA + XB + W) / 2 - (CH[0][2] + CH[1][2] + CH[2][2] + 28) / 2; CH.forEach(q => { q[3] = x + q[2] / 2; x += q[2] + 14; }); }
          CH.forEach(q => {
            chip[q[0]] = env.item(q[3], 354, d => { d._bg = api.el('rect', { x: -q[2] / 2, y: -cf / 2 - 9, width: q[2], height: cf + 18, rx: cf / 2 + 9, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 2 }, d); const t = api.text(d, 0, cf * 0.36, q[1], cf, STC.INK, 800); t.setAttribute('font-size', cf); }, 1);
            chip[q[0]].style.display = 'none';
          });
          let fA = null, fB = null;
          const mode = m => { [fA, fB].forEach(f => f && f.show(m)); CH.forEach(q => chip[q[0]]._bg.setAttribute('stroke', q[0] === m ? '#F2994A' : '#9FB4C8')); };
          const put = (sl, x, e, kind, say, hint) => ({ drag: sl, to: [x + W / 2, Y0 + Hh / 2], r: 150, snap: [x + W / 2, Y0 + Hh / 2], say, hint, run(next, it) { capShow(it, false); NL.audio.play('pop'); it.style.display = 'none'; e.remove(); const f = scFluo(api, main, x, Y0, W, Hh, kind); if (kind === 'A') fA = f; else fB = f; api.wait(0.5, next); } });
          const tapCh = (m, say, hint, ob) => ({ tap: chip[m], say, hint, run(next) { NL.audio.play('click'); mode(m); if (ob) env.obs(ob[0], ob[1]); api.wait(1.1, next); } });
          K.steps(api, env, [
            { info: { k: 'Cố định và nhuộm', t: 'Cụm tế bào của mỗi bình được cố định bằng PFA 4% trong 1 giờ, đúc khối và cắt lát mỏng, rồi ủ với kháng thể thứ nhất qua đêm và kháng thể gắn chất huỳnh quang trong 2 giờ (Pagliuca và cộng sự, 2014). Web đã làm giúp em các bước này.', sub: 'Trong hình: màu xanh lục là C-peptide, màu đỏ là glucagon, màu xanh lam là nhân tế bào. C-peptide là đoạn được cắt ra khi tế bào tự tạo insulin, nên chỗ nào có C-peptide là chỗ tế bào đang tự làm insulin.' } },
            put(sA, XA, eA, 'A'),
            put(sB, XB, eB, 'B', 'Kéo lam kính B thả vào khung soi bên phải', 'Kéo lam kính B đang sáng ở kệ bên phải thả vào khung soi bên phải'),
            { run(next) { shelf.forEach(n => { n.style.display = 'none'; }); CH.forEach(q => { chip[q[0]].style.display = ''; }); mode('all'); setBox([20, ph ? 26 : 0, 692, 392]); env.refit('full', true); api.wait(0.5, next); } },
            tapCh('g', 'Chạm nút «Xanh lục» để xem riêng C-peptide', 'Chạm vào nút «Xanh lục: C-peptide» đang sáng ở dưới hai khung soi', ['Kênh xanh lục', 'Cả hai bình đều có tế bào chứa C-peptide (tế bào tự tạo insulin)']),
            tapCh('r', 'Chạm nút «Đỏ» để xem riêng glucagon', 'Chạm vào nút «Đỏ: glucagon» đang sáng ở dưới hai khung soi'),
            tapCh('all', 'Chạm nút «Cả hai màu» để so hai bình', 'Chạm vào nút «Cả hai màu» đang sáng ở dưới hai khung soi', ['Cả hai màu', 'Bình A: tế bào xanh lục hầu như không có màu đỏ. Bình B: nhiều tế bào xanh lục có cả màu đỏ (ngả vàng)']),
            {
              say: 'Ghi điều em thấy ở hai bình vào bảng', hint: 'Ở mỗi ô của bảng bên phải, chọn điều em thấy rồi bấm «Kiểm tra»', run(next) {
                K.form(api, env, {
                  title: 'Em thấy gì ở hai bình?', head: ['Bình', 'Có tế bào xanh lục?', 'Tế bào xanh lục có cả đỏ?'], fit: 'form',
                  rows: [['A', { pick: ['Có', 'Không'], a: 0 }, { pick: ['Rất ít', 'Nhiều'], a: 0 }], ['B', { pick: ['Có', 'Không'], a: 0 }, { pick: ['Rất ít', 'Nhiều'], a: 1 }]],
                  why: (r, c) => c === 1 ? 'Em nhìn lại kênh xanh lục: bình nào có tế bào phát màu xanh lục?' : 'Em nhìn hình có cả hai màu: tế bào vừa xanh lục vừa đỏ sẽ ngả màu vàng.'
                }, (vals, d) => api.wait(0.7, () => { d.remove(); env.refit('full', true); next(); }));
              }
            },
            { info: { k: 'Tế bào đa hormone', t: 'Ở bình B, nhiều tế bào có insulin lại mang cả glucagon: một tế bào chứa hai hormone. Tế bào β thật chỉ tạo insulin. Bài báo gọi loại tế bào của các quy trình cũ là tế bào đa hormone (Pagliuca và cộng sự, 2014).', sub: 'Ở bình A, chỉ khoảng 7,7% số tế bào có C-peptide mang cả glucagon. Khoảng một phần ba số tế bào của bình A có C-peptide cùng NKX6-1 (33 ± 2%), gần với tiểu đảo tuỵ của người hiến (26 ± 3%).' } },
            {
              focus: { hide: () => CH.map(q => chip[q[0]]) }, ask: {
                n: 'Bằng chứng', label: 'Có insulin đã đủ chưa?', q: 'Có insulin rồi, đã đủ để gọi là tế bào β dùng được chưa?', o: [
                  { t: 'Chưa: phải thử xem tế bào có tiết insulin theo glucose không', ok: true, good: 'Việc của tế bào β là tiết insulin nhiều lên khi đường trong máu tăng. Vì vậy phải đo lượng insulin tế bào tiết ra khi glucose thấp và khi glucose cao.' },
                  { t: 'Đủ rồi: tế bào nào tạo được insulin cũng là tế bào β dùng được', bad: 'Chưa đủ. Trong bài báo, tế bào làm theo quy trình đối chứng kiểu cũ cũng có insulin, nhưng tiết rất ít và không đáp ứng với glucose (Pagliuca và cộng sự, 2014).', sub: 'Nghĩ xem: việc của tế bào β trong cơ thể là gì?' },
                  { t: 'Đủ rồi: tế bào đã tụ thành cụm tròn giống tiểu đảo tuỵ', bad: 'Hình dạng của cụm không nói lên chức năng: cả hai bình đều là cụm tròn. Phải đo xem tế bào tiết bao nhiêu insulin khi glucose thấp và khi glucose cao.', sub: 'Nghĩ xem: việc của tế bào β trong cơ thể là gì?' }]
              }
            }
          ], () => env.finish('Cả hai bình đều có tế bào chứa insulin'));
        }
      },
      {
        n: 'Thử chức năng với glucose', short: 'Thử glucose', label: 'Phần 3/3 · Thử với glucose', say: 'Em thử thế nào để biết tế bào có đáp ứng với glucose?', hint: 'Chọn một phương án ở bảng bên phải',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), bench = api.g(main, 0, 0), lf = fs(13.5), VALS = [[0.7, 1.5, 0.8, 1.7, 0.7, 1.6], [0.1, 0.2, 0.2, 0.1, 0.1, 0.1]];
          const two = (p, x, y, a, b, c) => { api.text(p, x, y, a, lf, c || STC.INK, 800); if (b) api.text(p, x, y + lf + 2, b, lf, c || STC.INK, 800); };
          const BX = [322, 476], BK = [tcBeaker(api, bench, BX[0], 334, 'rgba(206,232,250,.72)', 1.5), tcBeaker(api, bench, BX[1], 334, 'rgba(250,222,186,.78)', 1.5)];
          two(bench, BX[0], 350 + lf * 0.8, 'Glucose', '2 mM', '#2B7FBE'); two(bench, BX[1], 350 + lf * 0.8, 'Glucose', '20 mM', '#B3541E');
          const shelf = api.el('rect', { x: 346, y: 172, width: 110, height: 7, rx: 3.5, fill: '#C99A6B' }, bench);
          const P = scPlate(api, main, 606, 112, VALS);
          const plateLab = api.text(main, 733, 262 + lf * 0.8, 'Dải giếng ELISA', lf, STC.INK, 800);
          env.fit([30, ph ? 26 : 0, 900, 382 + lf * 2], 'full');
          const setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, [q[0], q[1], q[2] - q[0], q[3] - q[1]][i]));
          const rack = env.item(118, 288, d => { scRack(api, d); nbCap(api, d, 'Hai ống|tế bào', 62); }, 1.25); rack._rest = [118, 288];
          const pip = env.item(401, 124, d => { scPipette(api, d); nbCap(api, d, 'Pipet', 58); }, 1); pip._rest = [401, 124];
          const reader = env.item(733, 330, d => {
            api.el('rect', { x: -70, y: -26, width: 140, height: 52, rx: 10, fill: '#E9EEF3', stroke: '#6F7C8A', 'stroke-width': 2 }, d); api.el('rect', { x: -56, y: -14, width: 70, height: 14, rx: 3, fill: '#33424F' }, d);
            api.el('circle', { cx: 44, cy: -7, r: 6, fill: '#6FBF73', stroke: '#3E7A45', 'stroke-width': 1.2 }, d); const t = api.text(d, 0, 18, 'Máy đọc ELISA', 12.5, STC.INK, 800); t.setAttribute('font-size', 12.5);
          }, ph ? 1.3 : 1);
          const RY = 334 - 6 - 38 * 1.25, tipOff = [26, -34], back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, () => { capShow(d, true); if (next) next(); });
          const dip = (i, say, hint) => ({ drag: rack, to: [BX[i], 290], r: 100, snap: [BX[i], RY], say, hint, run(next, it) { capShow(it, false); NL.audio.play('drop'); next(); } });
          const suck = (i, say, hint) => ({ drag: pip, to: [BX[i], RY - 30], r: 96, snap: [BX[i] - 27 + tipOff[0], RY - 44 + tipOff[1]], say, hint, run(next, it) { capShow(it, false); NL.audio.play('pop'); api.wait(0.4, next); } });
          const drop = (c, say, hint) => ({ drag: pip, to: [P.at(0, c)[0], (P.at(0, c)[1] + P.at(1, c)[1]) / 2], r: 150, snap: [P.at(0, c)[0] + tipOff[0], P.at(0, c)[1] - 8 + tipOff[1]], say, hint, run(next, it) { NL.audio.play('drop'); P.put(c); api.wait(0.5, () => back(it, next)); } });
          const half = (label, say) => ({ wait: { label, total: 1800, unit: 'phút', ms: 3000, at: [190, 96], say } });
          let stage = -1;
          const showChart = () => {
            main.style.display = 'none'; [rack, pip, reader].forEach(d => { d.style.display = 'none'; });
            const c = api.g(g, 0, 0); scBars(api, c, 110, 96, 380, 214, [{ name: 'Bình A', col: '#1E7FCB', lo: 0.73, hi: 1.6 }, { name: 'Bình B', col: '#D9731A', lo: 0.13, hi: 0.13 }]);
            setBox([56, 52, 520, 360 + fs(12) * 2.2]); env.refit('panel', true);
          };
          K.steps(api, env, [
            {
              focus: { box: [36, 204, 572, 384 + lf * 2], hide: () => [P.g, plateLab, reader, pip, shelf] }, ask: {
                n: 'Cách thử', label: 'Thử đáp ứng với glucose thế nào?', q: 'Em thử thế nào để biết tế bào có đáp ứng với glucose?', o: [
                  { t: 'Đo insulin ở glucose thấp rồi glucose cao, trên cùng một mẫu', ok: true, good: 'Đáp ứng nghĩa là cùng những tế bào ấy tiết nhiều insulin hơn khi glucose tăng. Bài báo đo ở 2 mM rồi 20 mM, mỗi lần 30 phút, và lặp lại ba vòng (Pagliuca và cộng sự, 2014).' },
                  { t: 'Chỉ đo một lần ở glucose cao, thấy có insulin là đạt', bad: 'Chỉ một số đo ở glucose cao thì chưa biết tế bào có đổi mức tiết theo glucose hay không: có thể lúc nào tế bào cũng tiết chừng ấy.', sub: 'Muốn thấy «đáp ứng» thì phải so hai mức glucose.' },
                  { t: 'Bình A đo ở glucose cao, bình B đo ở glucose thấp, rồi so hai bình', bad: 'Khi đó hai bình khác nhau cả ở tế bào lẫn ở mức glucose, nên không biết chênh lệch là do đâu. Mỗi bình phải được đo ở cả hai mức glucose.', sub: 'Muốn thấy «đáp ứng» thì phải so hai mức glucose trên cùng một mẫu.' }]
              }
            },
            { info: { k: 'Chuẩn bị mẫu', t: 'Từ mỗi bình lấy khoảng 500 000 tế bào, rửa bằng dung dịch đệm, rồi ủ trước 2 giờ trong glucose 2 mM để loại bỏ insulin còn sót lại (Pagliuca và cộng sự, 2014). Web đã làm giúp em bước này.', sub: 'Ống A chứa cụm tế bào của bình A, ống B của bình B. Hai ống luôn đi cùng nhau trên một giá để được xử lí giống hệt nhau.' } },
            dip(0, 'Kéo giá hai ống thả vào cốc glucose 2 mM', 'Kéo giá hai ống đang sáng thả vào cốc glucose 2 mM'),
            half('Ủ ở 2 mM', 'Chờ 30 phút: tế bào ở trong glucose 2 mM'),
            suck(0, 'Kéo pipet tới hai ống để hút dịch nổi', 'Kéo pipet đang sáng ở kệ thả vào hai ống trong cốc'),
            drop(0, 'Kéo pipet tới dải giếng, nhỏ mẫu vào cột thứ nhất', 'Kéo pipet đang giữ mẫu thả vào dải giếng ELISA bên phải'),
            dip(1, 'Kéo giá hai ống sang cốc glucose 20 mM', 'Kéo giá hai ống đang sáng thả vào cốc glucose 20 mM'),
            half('Ủ ở 20 mM', 'Chờ 30 phút: tế bào ở trong glucose 20 mM'),
            suck(1, 'Kéo pipet tới hai ống để hút dịch nổi', 'Kéo pipet đang sáng ở kệ thả vào hai ống trong cốc'),
            drop(1, 'Kéo pipet tới dải giếng, nhỏ mẫu vào cột thứ hai', 'Kéo pipet đang giữ mẫu thả vào dải giếng ELISA bên phải'),
            {
              wait: {
                label: 'Hai vòng nữa', total: 7200, unit: 'phút', ms: 5600, at: [190, 96], say: 'Web lặp lại thêm hai vòng: 2 mM rồi 20 mM', tick(k) {
                  const s = Math.min(3, Math.floor(k * 4));
                  if (s !== stage) { stage = s; env.move(rack, BX[s % 2], RY, 380); if (s > 0) P.put(s + 1); }
                  if (k >= 1 && stage !== 9) { stage = 9; P.put(5); }
                }
              }
            },
            { run(next) { env.obs('Cách thử', 'Mỗi ống: 30 phút ở glucose 2 mM rồi 30 phút ở glucose 20 mM, lặp ba vòng; thu dịch sau mỗi lần ủ'); back(rack, next); } },
            { tap: reader, say: 'Chạm vào máy đọc ELISA để đo insulin trong các giếng', hint: 'Chạm vào máy đọc ELISA đang sáng ở dưới dải giếng', run(next) { NL.audio.play('ting'); P.read(); api.wait(0.8, next); } },
            { info: { k: 'Đọc dải giếng', t: 'Trong phép thử ELISA, giếng càng nhiều insulin thì màu càng đậm; máy đọc đổi độ đậm màu thành lượng insulin. Số dưới mỗi giếng là lượng insulin tế bào đã tiết ra trong 30 phút, đã chia cho số tế bào đếm được, tính bằng µIU trên 1000 tế bào.', sub: 'Mỗi hàng là một bình. Các cột xen kẽ: glucose 2 mM rồi 20 mM, ba vòng liên tiếp.' } },
            {
              say: 'Tính trung bình ba lần đo của mỗi bình ở mỗi mức glucose', hint: 'Đọc số dưới các giếng, tính trung bình rồi điền vào bảng bên phải', run(next) {
                bench.style.display = 'none'; [rack, pip, reader].forEach(d => { d.style.display = 'none'; }); setBox([562, 56, 904, 262 + lf * 2]);
                K.form(api, env, {
                  title: 'Insulin tiết ra (µIU trên 1000 tế bào)', head: ['Bình', 'Glucose', 'Trung bình 3 lần'], fit: 'form',
                  rows: [['A', '2 mM', { num: 0.73, tol: 0.045, w: 70 }], ['A', '20 mM', { num: 1.6, tol: 0.05, w: 70 }], ['B', '2 mM', { num: 0.13, tol: 0.04, w: 70 }], ['B', '20 mM', { num: 0.13, tol: 0.04, w: 70 }]],
                  note: 'Trung bình = tổng ba lần đo chia cho 3. Dùng dấu phẩy cho số thập phân.',
                  why: r => 'Em cộng ba số của bình ' + (r < 2 ? 'A' : 'B') + ' ở các cột glucose ' + (r % 2 ? '20' : '2') + ' mM rồi chia cho 3.'
                }, (vals, d) => { env.obs('Trung bình', 'Bình A: 0,73 (2 mM) và 1,6 (20 mM). Bình B: 0,13 và 0,13 (µIU trên 1000 tế bào)'); api.wait(0.6, () => { d.remove(); next(); }); });
              }
            },
            {
              say: 'Tính xem ở 20 mM tế bào tiết gấp mấy lần ở 2 mM', hint: 'Lấy trung bình ở 20 mM chia cho trung bình ở 2 mM rồi điền vào bảng', run(next) {
                K.form(api, env, {
                  title: 'Mức tiết ở 20 mM gấp mấy lần ở 2 mM?', head: ['Bình', '2 mM', '20 mM', 'Gấp (lần)'], fit: 'form',
                  rows: [['A', '0,73', '1,6', { num: 2.2, tol: 0.14, w: 64 }], ['B', '0,13', '0,13', { num: 1, tol: 0.1, w: 64 }]],
                  why: () => 'Em lấy số ở cột 20 mM chia cho số ở cột 2 mM của cùng một bình.'
                }, (vals, d) => { env.calc('Bình A: mức tiết ở 20 mM so với ở 2 mM', '1,6 : 0,73 ≈ 2,2 lần'); env.calc('Bình B: mức tiết ở 20 mM so với ở 2 mM', '0,13 : 0,13 = 1 lần'); api.wait(0.6, () => { d.remove(); next(); }); });
              }
            },
            {
              run(next) {
                showChart(); env.say('Nhìn biểu đồ rồi rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                env.ask({
                  q: 'Bình nào tạo được tế bào làm đúng việc của tế bào β?', a: 0,
                  o: ['Bình A: tiết nhiều hơn khi glucose cao', 'Bình B: tiết đều ở mọi mức glucose', 'Cả hai bình, vì đều có tế bào chứa insulin', 'Chưa bình nào, vì lượng tiết còn nhỏ'],
                  whys: ['', 'Tiết đều nghĩa là không đáp ứng. Tế bào β phải tiết nhiều lên khi glucose tăng.', 'Có insulin trong tế bào là chưa đủ: bình B có insulin nhưng không đổi mức tiết theo glucose.', 'Điều cần xét là mức tiết có tăng theo glucose không. Ở bình A, mức tiết tăng gấp khoảng 2,2 lần.'],
                  e: 'Ở bình A, mức tiết insulin tăng gấp khoảng 2,2 lần khi glucose tăng từ 2 mM lên 20 mM. Ở bình B, mức tiết rất thấp và không đổi.'
                }, '🧠 Kết luận', () => { env.concl('Chỉ tế bào của bình A đáp ứng với glucose: mức tiết insulin ở 20 mM gấp khoảng 2,2 lần ở 2 mM'); next(); });
              }
            },
            {
              run(next) {
                env.card({
                  kicker: '📊 So với tiểu đảo tuỵ của người', text: 'Trong bài báo, tế bào làm từ tế bào gốc tiết ở 20 mM gấp 2,2 ± 0,3 lần ở 2 mM; tiểu đảo tuỵ của người hiến là 2,1 ± 0,9 lần. Lượng insulin ở 20 mM là 1,6 ± 0,2 so với 3,6 ± 0,7 µIU trên 1000 tế bào.',
                  sub: 'Không phải lần thử nào tế bào cũng đáp ứng: tế bào làm từ tế bào gốc đáp ứng ở khoảng 75% số lần thử, tiểu đảo tuỵ người ở khoảng 72% (Pagliuca và cộng sự, 2014).', btn: 'Tiếp ➜'
                }, next);
              }
            },
            {
              run(next) {
                env.card({
                  kicker: '🏥 Từ phòng thí nghiệm tới người bệnh', text: 'Năm 2025, một thử nghiệm nhỏ truyền tế bào tiểu đảo làm từ tế bào gốc cho người mắc đái tháo đường type 1: sau một năm, 10 trong 12 người nhận đủ liều không còn phải tiêm insulin (Reichman và cộng sự, 2025).',
                  sub: 'Người bệnh phải dùng thuốc ức chế miễn dịch để tế bào ghép không bị thải; thử nghiệm đã ghi nhận biến cố nặng, kể cả 2 ca tử vong. Tính tới cuối năm 2026, cách chữa này vẫn đang được thử nghiệm, chưa được cấp phép.', btn: 'Đã hiểu ➜'
                }, next);
              }
            }
          ], () => env.finish('Em đã kiểm tra xong chức năng của hai bình tế bào'));
        }
      }
    ]
  });




  // =====================================================================================================
  // TB44 · Lai tế bào sinh dưỡng — hình vẽ (mô phỏng; mọi hình là hình vẽ, không phải ảnh thật)
  // Cặp loài theo Melchers, Sacristán & Holder 1978 (mới đọc tóm tắt): tế bào trần thịt lá cà chua (có lục lạp xanh nhạt)
  // và tế bào trần của khoai tây nuôi cấy (chỉ có tiền lạp thể không màu). Hình dạng tế bào trong thị trường là hình vẽ giản lược.
  // =====================================================================================================
  const HB = { INK: NB.INK, GL: NB.GL, CHL: '#5DAE4B', CHLS: '#2F7A2C', MEM: '#6F8FA6', TOM: 'rgba(228,244,216,.97)', POT: 'rgba(250,246,234,.97)', NT: '#6FA287', NP: '#C9A877', WT: '#6E9440', WP: '#B59A6A', ENZ: 'rgba(250,232,176,.72)', MAN: 'rgba(206,232,250,.66)', PEG: 'rgba(228,216,250,.74)', CA: 'rgba(250,214,196,.7)' };
  const hbChl = (api, g, cx, cy, r, a) => api.el('ellipse', { cx, cy, rx: r, ry: r * 0.66, fill: HB.CHL, stroke: HB.CHLS, 'stroke-width': Math.max(.6, r * 0.13), transform: `rotate(${a} ${cx} ${cy})` }, g);
  const hbGran = (api, g, cx, cy, r) => api.el('circle', { cx, cy, r, fill: '#F3E9D2', stroke: '#C9B88F', 'stroke-width': Math.max(.5, r * 0.18) }, g);
  const hbNuc = (api, g, cx, cy, r, col) => { api.el('circle', { cx, cy, r, fill: col, stroke: 'rgba(0,0,0,.32)', 'stroke-width': Math.max(.7, r * 0.1) }, g); api.el('circle', { cx: cx + r * 0.25, cy: cy - r * 0.2, r: r * 0.3, fill: 'rgba(0,0,0,.2)' }, g); };
  // nhân lai (sau khi hai nhân hoà làm một): vẽ hai nửa hai màu để chỉ «mang nhiễm sắc thể của cả hai loài» — quy ước của web
  const hbNucH = (api, g, cx, cy, r) => { api.el('path', { d: `M${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx} ${cy + r} Z`, fill: HB.NT }, g); api.el('path', { d: `M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} Z`, fill: HB.NP }, g); api.el('circle', { cx, cy, r, fill: 'none', stroke: 'rgba(0,0,0,.35)', 'stroke-width': Math.max(.7, r * 0.1) }, g); };
  const hbShine = (api, g, r) => api.el('path', { d: `M${-r * 0.66} ${-r * 0.4} A${r * 0.78} ${r * 0.78} 0 0 1 ${-r * 0.12} ${-r * 0.76}`, fill: 'none', stroke: '#FFFFFF', 'stroke-width': Math.max(1, r * 0.07), opacity: .8, 'stroke-linecap': 'round' }, g);

  // ---------- tế bào trần: hình cầu, chỉ còn màng sinh chất. 'tom': tế bào thịt lá cà chua, lục lạp xanh nằm sát màng; 'pot': tế bào khoai tây nuôi cấy, không màu ----------
  function hbProto(api, p, x, y, r, kind, seed) {
    const g = api.g(p, x, y), R0 = SC.rng(seed || 1), tom = kind === 'tom';
    api.el('circle', { cx: 0, cy: 0, r, fill: tom ? HB.TOM : HB.POT, stroke: HB.MEM, 'stroke-width': Math.max(1.2, r * 0.075) }, g);
    api.el('circle', { cx: r * 0.06, cy: r * 0.05, r: r * 0.5, fill: 'rgba(255,255,255,.6)' }, g);
    if (tom) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R0() * 0.35, d = r * (0.7 + R0() * 0.08); hbChl(api, g, Math.cos(a) * d, Math.sin(a) * d, r * 0.17, a * 57.3 + 90); }
    else for (let i = 0; i < 7; i++) { const a = R0() * 6.283, d = r * (0.25 + R0() * 0.5); hbGran(api, g, Math.cos(a) * d, Math.sin(a) * d, r * 0.075); }
    const na = R0() * 6.283; hbNuc(api, g, Math.cos(na) * r * 0.3, Math.sin(na) * r * 0.3, r * 0.2, tom ? HB.NT : HB.NP);
    hbShine(api, g, r); g._kind = kind; return g;
  }
  // ---------- tế bào vừa dung hợp (chưa có thành). 'het': cà chua + khoai tây, một phần có lục lạp xanh, một phần không màu, hai nhân; 'tt', 'pp': hai tế bào cùng loài ----------
  function hbFused(api, p, x, y, r, kind, seed, rot) {
    const g = api.g(p, x, y), q = api.g(g, 0, 0), R = r * 1.26, R0 = SC.rng(seed || 7);
    if (rot) { q._extra = ` rotate(${rot})`; api.place(q); }
    api.el('circle', { cx: 0, cy: 0, r: R, fill: kind === 'pp' ? HB.POT : kind === 'tt' ? HB.TOM : 'rgba(240,246,226,.97)', stroke: HB.MEM, 'stroke-width': Math.max(1.2, R * 0.07) }, q);
    if (kind === 'het') api.el('path', { d: `M0 ${-R * 0.96} A${R * 0.96} ${R * 0.96} 0 0 1 0 ${R * 0.96} Q${R * 0.16} 0 0 ${-R * 0.96} Z`, fill: HB.POT }, q);
    api.el('circle', { cx: R * 0.05, cy: R * 0.04, r: R * 0.46, fill: 'rgba(255,255,255,.55)' }, q);
    if (kind !== 'pp') { const n = kind === 'tt' ? 16 : 10, a0 = kind === 'tt' ? 0 : 1.75, span = kind === 'tt' ? 6.283 : 2.78; for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) / n * span + (R0() - 0.5) * 0.12, d = R * (0.72 + R0() * 0.07); hbChl(api, q, Math.cos(a) * d, Math.sin(a) * d, r * 0.17, a * 57.3 + 90); } }
    if (kind === 'het') [[-0.42, -0.3], [-0.5, 0.22], [-0.3, 0.5]].forEach(c => hbChl(api, q, c[0] * R, c[1] * R, r * 0.16, R0() * 180));
    if (kind !== 'tt') { const n = kind === 'pp' ? 12 : 7; for (let i = 0; i < n; i++) { const a = kind === 'pp' ? R0() * 6.283 : -1.25 + R0() * 2.5, d = R * (0.3 + R0() * 0.5); hbGran(api, q, Math.cos(a) * d, Math.sin(a) * d, r * 0.075); } }
    hbNuc(api, q, -R * 0.24, R * 0.06, r * 0.2, kind === 'pp' ? HB.NP : HB.NT); hbNuc(api, q, R * 0.26, -R * 0.08, r * 0.2, kind === 'tt' ? HB.NT : HB.NP);
    hbShine(api, g, R); g._kind = kind; return g;
  }
  // ---------- mô lá cà chua và cụm tế bào khoai tây nuôi cấy TRƯỚC khi ủ enzyme: tế bào có thành, có góc cạnh, dính vào nhau ----------
  function hbTissue(api, p, x, y, kind) {
    const g = api.g(p, x, y), R0 = SC.rng(kind === 'tom' ? 11 : 12);
    if (kind === 'tom') {
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const w = 50, h = 62, cx = (c - 1) * w + (r % 2 ? 9 : -9), cy = (r - 1) * h, q = api.g(g, cx, cy);
        api.el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 11, fill: HB.TOM, stroke: HB.WT, 'stroke-width': 5, 'stroke-linejoin': 'round' }, q);
        api.el('rect', { x: -w / 2 + 12, y: -h / 2 + 13, width: w - 24, height: h - 26, rx: 8, fill: 'rgba(255,255,255,.6)' }, q);
        [[-15, -20], [0, -23], [15, -20], [-17, -2], [17, 0], [-15, 19], [1, 22], [15, 19]].forEach(k => hbChl(api, q, k[0] + (R0() - 0.5) * 3, k[1] + (R0() - 0.5) * 3, 5.6, Math.abs(k[0]) > 10 && Math.abs(k[1]) < 10 ? 90 : 0));
        hbNuc(api, q, (R0() - 0.5) * 12, (R0() - 0.5) * 18, 6.4, HB.NT);
      }
    } else {
      [[-44, -46, 56, 50, -8], [14, -54, 52, 46, 6], [58, -16, 46, 54, 12], [-58, 6, 50, 52, 4], [-6, -4, 56, 52, -4], [36, 38, 56, 48, -10], [-26, 50, 54, 46, 8]].forEach(k => {
        const q = api.g(g, k[0], k[1]); q._extra = ` rotate(${k[4]})`; api.place(q);
        api.el('rect', { x: -k[2] / 2, y: -k[3] / 2, width: k[2], height: k[3], rx: 13, fill: HB.POT, stroke: HB.WP, 'stroke-width': 5, 'stroke-linejoin': 'round' }, q);
        for (let i = 0; i < 5; i++) hbGran(api, q, (R0() - 0.5) * (k[2] - 22), (R0() - 0.5) * (k[3] - 22), 3.1);
        hbNuc(api, q, (R0() - 0.5) * 14, (R0() - 0.5) * 12, 7.4, HB.NP);
      });
    }
    return g;
  }
  // ---------- tế bào lai lớn dần khi nuôi: 0 vừa dung hợp (hai nhân, chưa có thành) · 1 đã có thành mới, hai nhân nằm sát nhau · 2 hai tế bào con, mỗi tế bào một nhân lai · 3 bốn tế bào · 4 cụm nhỏ · 5 mô sẹo ----------
  function hbStage(api, p, x, y) {
    const g = api.g(p, x, y), lay = [], R = 62;
    const small = (q, cx, cy, rc, k) => { api.el('circle', { cx, cy, r: rc, fill: 'rgba(232,244,220,.98)', stroke: HB.WT, 'stroke-width': Math.max(1.6, rc * 0.16) }, q); const a = k * 2.1; [0, 2.1, 4.2].forEach(d => hbChl(api, q, cx + Math.cos(a + d) * rc * 0.56, cy + Math.sin(a + d) * rc * 0.56, rc * 0.2, (a + d) * 57.3 + 90)); hbNucH(api, q, cx, cy, rc * 0.27); };
    const ring = q => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + 0.2; hbChl(api, q, Math.cos(a) * R * 0.76, Math.sin(a) * R * 0.76, 8.6, a * 57.3 + 90); } };
    const draw = [
      q => { const f = hbFused(api, q, 0, 0, R / 1.26, 'het', 7); f._kind = 'het'; },
      q => { api.el('circle', { cx: 0, cy: 0, r: R + 5, fill: 'rgba(236,246,224,.98)', stroke: HB.WT, 'stroke-width': 6 }, q); api.el('circle', { cx: 2, cy: 2, r: R * 0.44, fill: 'rgba(255,255,255,.55)' }, q); ring(q); hbNuc(api, q, -10, 0, 12, HB.NT); hbNuc(api, q, 11, -1, 12, HB.NP); },
      q => { api.el('circle', { cx: 0, cy: 0, r: R + 5, fill: 'rgba(236,246,224,.98)', stroke: HB.WT, 'stroke-width': 6 }, q); ring(q); api.el('line', { x1: 0, y1: -R - 3, x2: 0, y2: R + 3, stroke: HB.WT, 'stroke-width': 5.5 }, q); hbNucH(api, q, -30, 0, 12.5); hbNucH(api, q, 30, 0, 12.5); },
      q => { api.el('circle', { cx: 0, cy: 0, r: R + 7, fill: 'rgba(236,246,224,.98)', stroke: HB.WT, 'stroke-width': 6 }, q); ring(q); api.el('line', { x1: 0, y1: -R - 5, x2: 0, y2: R + 5, stroke: HB.WT, 'stroke-width': 5 }, q); api.el('line', { x1: -R - 5, y1: 0, x2: R + 5, y2: 0, stroke: HB.WT, 'stroke-width': 5 }, q); [[-27, -27], [27, -27], [-27, 27], [27, 27]].forEach(c => hbNucH(api, q, c[0], c[1], 10.5)); },
      q => { api.el('circle', { cx: 0, cy: 0, r: R + 14, fill: 'rgba(214,236,196,.55)' }, q); const n = 12; for (let i = 0; i < n; i++) { const rr = (R + 2) * Math.sqrt((i + 0.5) / n) * 0.8, a = i * 2.39996; small(q, Math.cos(a) * rr, Math.sin(a) * rr, 19.5, i); } },
      q => { const R0 = SC.rng(21); api.el('path', { d: 'M-78 6 Q-84 -40 -46 -62 Q-14 -86 22 -70 Q66 -66 80 -26 Q96 16 66 48 Q34 82 -10 72 Q-60 70 -78 6 Z', fill: 'rgba(206,232,184,.9)', stroke: '#8DB36B', 'stroke-width': 2.4 }, q); const n = 46; for (let i = 0; i < n; i++) { const rr = 70 * Math.sqrt((i + 0.5) / n), a = i * 2.39996; small(q, Math.cos(a) * rr * 1.02 + (R0() - 0.5) * 4, Math.sin(a) * rr * 0.92 + (R0() - 0.5) * 4, 10.2, i); } }
    ];
    const S = { g, st: -1, set(st) { if (!lay[st]) { lay[st] = api.g(g, 0, 0); draw[st](lay[st]); } lay.forEach((q, i) => { if (q) q.style.display = i === st ? '' : 'none'; }); S.st = st; } };
    return S;
  }

  // ---------- lá kép của cây cà chua (vật kéo thả) ----------
  function hbLeaf(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -38, y: -38, width: 76, height: 76, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-26 30 Q-6 8 22 -22', fill: 'none', stroke: '#5F8F3A', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
    const lf = (cx, cy, l, a) => { const q = api.g(d, cx, cy); q._extra = ` rotate(${a})`; api.place(q); api.el('path', { d: `M0 0 Q${l * 0.18} ${-l * 0.42} ${l * 0.36} ${-l * 0.3} Q${l * 0.5} ${-l * 0.5} ${l * 0.66} ${-l * 0.24} Q${l * 0.86} ${-l * 0.26} ${l} 0 Q${l * 0.86} ${l * 0.26} ${l * 0.66} ${l * 0.24} Q${l * 0.5} ${l * 0.5} ${l * 0.36} ${l * 0.3} Q${l * 0.18} ${l * 0.42} 0 0 Z`, fill: '#6DB955', stroke: '#3E8A38', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, q); api.el('line', { x1: 2, y1: 0, x2: l * 0.86, y2: 0, stroke: '#3E8A38', 'stroke-width': 1.1 }, q); };
    lf(22, -22, 26, -48); lf(9, -9, 24, -116); lf(7, -6, 24, 20); lf(-8, 10, 21, -120); lf(-10, 13, 21, 24);
  }
  // ---------- bình tam giác nuôi tế bào khoai tây trong môi trường lỏng ----------
  function hbCulture(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -34, y: -40, width: 68, height: 78, fill: 'rgba(0,0,0,0)' });
    e('ellipse', { cx: 1, cy: 30, rx: 27, ry: 4.5, fill: 'rgba(40,50,60,.14)' });
    e('path', { d: 'M-8 -30 L-8 -10 L-26 22 Q-29 29 -21 29 L21 29 Q29 29 26 22 L8 -10 L8 -30 Z', fill: 'rgba(232,244,251,.9)', stroke: HB.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-17.5 7 L-25 21 Q-27 27 -21 27 L21 27 Q27 27 25 21 L17.5 7 Z', fill: 'rgba(244,232,198,.9)' });
    const R0 = SC.rng(4); for (let i = 0; i < 12; i++) hbGran(api, d, (R0() - 0.5) * 34, 12 + R0() * 12, 2.2);
    e('rect', { x: -11, y: -38, width: 22, height: 10, rx: 4, fill: '#D9DEE4', stroke: '#8795A3', 'stroke-width': 1.4 });
  }
  // lọ hoá chất có nhãn chữ (E, M, PEG, Ca²⁺…)
  function hbBottle(api, d, text, col) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -30, y: -36, width: 60, height: 72, fill: 'rgba(0,0,0,0)' });
    e('ellipse', { cx: 1, cy: 27, rx: 20, ry: 4, fill: 'rgba(40,50,60,.14)' });
    e('path', { d: 'M-17 -10 L-17 20 Q-17 26 -11 26 L11 26 Q17 26 17 20 L17 -10 Q17 -16 9 -18 L9 -22 L-9 -22 L-9 -18 Q-17 -16 -17 -10 Z', fill: 'rgba(232,244,251,.9)', stroke: HB.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-15 3 L-15 20 Q-15 24 -11 24 L11 24 Q15 24 15 20 L15 3 Z', fill: col, opacity: .85 });
    e('rect', { x: -11, y: -31, width: 22, height: 10, rx: 3, fill: '#5A6673', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1.2 });
    e('rect', { x: -15.5, y: -9, width: 31, height: 19, rx: 3, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 1 });
    const f = text.length > 3 ? 12.5 : text.length > 1 ? 12.5 : 15, t = api.text(d, 0, 0.5 + f * 0.36, text, f, HB.INK, 800); t.setAttribute('font-size', f);
  }
  // ---------- đĩa petri lớn (đích thả). set(kind): 'empty' · 'leaf' lá cắt sợi · 'cells' cụm tế bào · thêm hậu tố E: có dung dịch enzyme · 'ptom'/'ppot': tế bào trần trong mannitol · 'mix' · 'peg' · 'ca' ----------
  function hbDish(api, p, x, y, s) {
    const g = nbSc(api, api.g(p, x, y), s || 1), e = (t, a, q) => api.el(t, a, q || g);
    e('ellipse', { cx: 2, cy: 17, rx: 64, ry: 14, fill: 'rgba(40,50,60,.13)' });
    e('path', { d: 'M-60 0 L-60 12 A60 19 0 0 0 60 12 L60 0 Z', fill: 'rgba(214,232,244,.85)', stroke: HB.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('ellipse', { cx: 0, cy: 0, rx: 60, ry: 19, fill: 'rgba(238,246,251,.95)', stroke: HB.GL, 'stroke-width': 2 });
    const c = api.g(g, 0, 0); e('path', { d: 'M-46 -8 A50 13 0 0 1 2 -16', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.2, opacity: .85, 'stroke-linecap': 'round' });
    const D = {
      g, kind: 'empty', mid: [x, y - 2], top: [x, y - 14 * (s || 1)],
      set(kind) {
        while (c.firstChild) c.removeChild(c.firstChild); D.kind = kind; const R0 = SC.rng(9), q = (t, a) => api.el(t, a, c);
        const liq = { leafE: HB.ENZ, cellsE: HB.ENZ, ptom: 'rgba(206,236,196,.75)', ppot: 'rgba(246,238,214,.8)', mix: 'rgba(226,238,206,.78)', peg: HB.PEG, ca: HB.CA, med: 'rgba(250,224,206,.72)', callusD: 'rgba(250,224,206,.72)' }[kind];
        if (liq) q('ellipse', { cx: 0, cy: 1, rx: 54, ry: 16, fill: liq });
        if (kind === 'leaf' || kind === 'leafE') for (let i = 0; i < 9; i++) { const a = R0() * 6.283, r = Math.sqrt(R0()); q('rect', { x: Math.cos(a) * r * 38 - 10, y: 1 + Math.sin(a) * r * 10 - 1.8, width: 20, height: 3.6, rx: 1.4, fill: '#69B552', stroke: '#3E8A38', 'stroke-width': .7, transform: `rotate(${(R0() - 0.5) * 70} ${Math.cos(a) * r * 38} ${1 + Math.sin(a) * r * 10})` }); }
        if (kind === 'cells' || kind === 'cellsE') for (let i = 0; i < 9; i++) { const a = R0() * 6.283, r = Math.sqrt(R0()); q('ellipse', { cx: Math.cos(a) * r * 38, cy: 1 + Math.sin(a) * r * 10, rx: 5.4, ry: 2.8, fill: '#F1E7CF', stroke: '#B9A684', 'stroke-width': .8 }); }
        const dots = { ptom: ['#6DB955'], ppot: ['#F6EEDD'], mix: ['#6DB955', '#F6EEDD'], peg: ['#6DB955', '#F6EEDD'], ca: ['#6DB955', '#F6EEDD'] }[kind];
        if (kind === 'callusD') { q('path', { d: 'M-13 3 Q-15 -5 -6 -6 Q0 -11 7 -6 Q15 -5 13 3 Q6 8 -4 7 Q-11 7 -13 3 Z', fill: '#CFE4AE', stroke: '#8DB36B', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }); [[-5, -1], [3, -3], [6, 2], [-1, 3]].forEach(k => q('circle', { cx: k[0], cy: k[1], r: 2.2, fill: '#DDEDC4', stroke: '#8DB36B', 'stroke-width': .6 })); }
        if (dots) for (let i = 0; i < 26; i++) { const a = R0() * 6.283, r = Math.sqrt(R0()); q('circle', { cx: Math.cos(a) * r * 44, cy: 1 + Math.sin(a) * r * 12, r: 2.3, fill: dots[i % dots.length], stroke: i % dots.length ? '#B9A684' : '#3E8A38', 'stroke-width': .6 }); }
      }
    };
    return D;
  }
  // ống li tâm đựng tế bào trần đã rửa ('tom' xanh nhạt, 'pot' kem nhạt)
  function hbTube(api, d, kind) {
    const e = (t, a) => api.el(t, a, d), tom = kind === 'tom';
    e('rect', { x: -26, y: -40, width: 52, height: 80, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-11 -26 L-11 14 L0 34 L11 14 L11 -26 Z', fill: 'rgba(232,244,251,.88)', stroke: HB.GL, 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-9 -2 L-9 13 L0 30 L9 13 L9 -2 Z', fill: tom ? 'rgba(196,232,180,.9)' : 'rgba(246,236,206,.95)' });
    [[-4, 4], [3, 9], [-2, 15], [4, 1], [0, 22], [-5, 11]].forEach(c => e('circle', { cx: c[0], cy: c[1], r: 2.1, fill: tom ? '#6DB955' : '#FBF5E6', stroke: tom ? '#3E8A38' : '#B9A684', 'stroke-width': .6 }));
    e('rect', { x: -13, y: -36, width: 26, height: 11, rx: 3, fill: tom ? '#4FA85A' : '#D9A441', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1.2 });
  }
  // ---------- bình nuôi có môi trường đặc: set('empty' | 'callus' | 'shoot') ----------
  function hbJar(api, p, x, y, s) {
    const g = nbSc(api, api.g(p, x, y), s || 1), e = (t, a, q) => api.el(t, a, q || g), W = 38, H = 96, AG = 24;
    e('ellipse', { cx: 2, cy: 2, rx: W + 8, ry: 6, fill: 'rgba(40,50,60,.13)' });
    e('path', { d: `M${-W} ${-AG} L${-W} -6 Q${-W} 0 ${-W + 6} 0 L${W - 6} 0 Q${W} 0 ${W} -6 L${W} ${-AG} Z`, fill: '#F1E6B8' });
    e('line', { x1: -W, y1: -AG, x2: W, y2: -AG, stroke: '#CDBB7E', 'stroke-width': 1.4 });
    const c = api.g(g, 0, -AG);
    e('path', { d: `M${-W} ${-H + 8} L${-W} -6 Q${-W} 0 ${-W + 6} 0 L${W - 6} 0 Q${W} 0 ${W} -6 L${W} ${-H + 8} Q${W} ${-H} ${W - 8} ${-H} L${-W + 8} ${-H} Q${-W} ${-H} ${-W} ${-H + 8} Z`, fill: 'rgba(230,243,252,.28)', stroke: HB.GL, 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
    e('rect', { x: -W - 3, y: -H - 9, width: 2 * W + 6, height: 12, rx: 4, fill: '#D9DEE4', stroke: '#8795A3', 'stroke-width': 1.6 });
    e('path', { d: `M${-W + 7} ${-H + 14} L${-W + 7} -34`, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.4, opacity: .7, 'stroke-linecap': 'round' });
    const J = {
      g, kind: 'empty', mid: [x, y - H * 0.5 * (s || 1)], top: [x, y - H * (s || 1)],
      set(kind) {
        while (c.firstChild) c.removeChild(c.firstChild); J.kind = kind; const q = (t, a) => api.el(t, a, c);
        if (kind === 'empty') return;
        q('path', { d: 'M-17 0 Q-20 -12 -9 -15 Q-3 -21 6 -16 Q17 -17 18 -6 Q21 0 15 1 Z', fill: '#CFE4AE', stroke: '#8DB36B', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
        [[-8, -7], [2, -10], [9, -5], [-2, -3]].forEach(k => q('circle', { cx: k[0], cy: k[1], r: 3.2, fill: '#DDEDC4', stroke: '#8DB36B', 'stroke-width': .8 }));
        if (kind !== 'shoot') return;
        q('path', { d: 'M1 -15 Q-1 -34 2 -52', fill: 'none', stroke: '#5F8F3A', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
        const lf = (cx, cy, l, a) => { const k = api.g(c, cx, cy); k._extra = ` rotate(${a})`; api.place(k); api.el('path', { d: `M0 0 Q${l * 0.3} ${-l * 0.46} ${l * 0.62} ${-l * 0.3} Q${l * 0.9} ${-l * 0.22} ${l} 0 Q${l * 0.9} ${l * 0.22} ${l * 0.62} ${l * 0.3} Q${l * 0.3} ${l * 0.46} 0 0 Z`, fill: '#6DB955', stroke: '#3E8A38', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, k); };
        lf(1, -24, 17, -158); lf(1, -30, 17, -22); lf(1, -40, 15, -150); lf(2, -44, 15, -30); lf(2, -52, 13, -90);
      }
    };
    return J;
  }
  // chậu cây lai (cây con thân thảo, lá rộng; bài gốc không có mô tả hình dạng cây đọc được nên chỉ vẽ cây con chung chung, không vẽ quả hay củ)
  function hbPlant(api, p, x, y, s) {
    const g = nbSc(api, api.g(p, x, y), s || 1), e = (t, a) => api.el(t, a, g);
    e('ellipse', { cx: 2, cy: 3, rx: 34, ry: 6, fill: 'rgba(40,50,60,.14)' });
    e('path', { d: 'M-26 -34 L-20 0 L20 0 L26 -34 Z', fill: '#C9824F', stroke: '#8C5630', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('rect', { x: -30, y: -42, width: 60, height: 10, rx: 3, fill: '#D99562', stroke: '#8C5630', 'stroke-width': 2 });
    e('ellipse', { cx: 0, cy: -41, rx: 25, ry: 4, fill: '#5B4230' });
    e('path', { d: 'M0 -42 Q-4 -70 1 -98 Q4 -116 0 -132', fill: 'none', stroke: '#5F8F3A', 'stroke-width': 3.4, 'stroke-linecap': 'round' });
    const lf = (cx, cy, l, a) => { const k = api.g(g, cx, cy); k._extra = ` rotate(${a})`; api.place(k); api.el('path', { d: `M0 0 Q${l * 0.2} ${-l * 0.44} ${l * 0.4} ${-l * 0.3} Q${l * 0.55} ${-l * 0.48} ${l * 0.7} ${-l * 0.24} Q${l * 0.9} ${-l * 0.24} ${l} 0 Q${l * 0.9} ${l * 0.24} ${l * 0.7} ${l * 0.24} Q${l * 0.55} ${l * 0.48} ${l * 0.4} ${l * 0.3} Q${l * 0.2} ${l * 0.44} 0 0 Z`, fill: '#6DB955', stroke: '#3E8A38', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, k); api.el('line', { x1: 2, y1: 0, x2: l * 0.88, y2: 0, stroke: '#3E8A38', 'stroke-width': 1 }, k); };
    lf(-1, -58, 30, -160); lf(0, -66, 30, -18); lf(-1, -84, 27, -152); lf(1, -92, 27, -28); lf(1, -110, 22, -146); lf(2, -116, 22, -36); lf(0, -130, 18, -90);
    return g;
  }
  // hình cho thẻ «Sai nhanh, học nhanh» ở bước rửa tế bào trần: 'burst' phồng lên rồi vỡ trong nước cất · 'shrunk' co lại trong dung dịch quá đậm đặc
  const hbOsmoSvg = (api, kind) => {
    const v = api.el('svg', { viewBox: '-100 -52 200 104', xmlns: 'http://www.w3.org/2000/svg', style: 'width:min(100%,250px);max-height:26vh' });
    hbProto(api, v, -62, 4, 26, 'tom', 3);
    api.el('path', { d: 'M-26 4 l22 0 m-7 -6 l7 6 l-7 6', fill: 'none', stroke: '#6E8CA6', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, v);
    const g = api.g(v, 50, 4);
    if (kind === 'burst') {
      api.el('path', { d: 'M-30 -26 A40 40 0 1 0 28 -28', fill: 'rgba(228,244,216,.5)', stroke: HB.MEM, 'stroke-width': 2, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round' }, g);
      [[-8, -40, 20], [6, -46, 70], [20, -38, 120], [-20, -32, 150], [0, -30, 40], [30, -44, 10], [-2, 6, 60], [14, 12, 100]].forEach(k => hbChl(api, g, k[0], k[1], 5.2, k[2]));
      hbNuc(api, g, -10, 14, 6, HB.NT);
    } else {
      api.el('path', { d: 'M-14 -10 Q-8 -18 0 -12 Q9 -19 13 -9 Q21 -3 13 4 Q17 13 6 13 Q0 21 -7 13 Q-18 14 -14 4 Q-21 -3 -14 -10 Z', fill: HB.TOM, stroke: HB.MEM, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
      [[-7, -5, 30], [3, -7, 80], [8, 2, 130], [-3, 6, 10], [-9, 3, 60], [2, 0, 100]].forEach(k => hbChl(api, g, k[0], k[1], 3.6, k[2]));
    }
    return v.outerHTML;
  };
  const hbPlantSvg = api => { const v = api.el('svg', { viewBox: '-50 -142 100 152', xmlns: 'http://www.w3.org/2000/svg', style: 'width:min(100%,130px);max-height:26vh' }); hbPlant(api, v, 0, 0, 1); return v.outerHTML; };
  // mô sẹo nhỏ (vật kéo thả)
  function hbCallus(api, d) {
    api.el('rect', { x: -26, y: -22, width: 52, height: 44, fill: 'rgba(0,0,0,0)' }, d);
    api.el('path', { d: 'M-15 4 Q-18 -6 -7 -8 Q0 -14 8 -8 Q18 -7 15 4 Q7 10 -4 9 Q-12 9 -15 4 Z', fill: '#CFE4AE', stroke: '#8DB36B', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, d);
    [[-6, -1], [3, -4], [7, 2], [-1, 4]].forEach(k => api.el('circle', { cx: k[0], cy: k[1], r: 2.6, fill: '#DDEDC4', stroke: '#8DB36B', 'stroke-width': .7 }, d));
  }
  Object.assign(NL._nb, { hbProto, hbFused, hbTissue, hbStage, hbLeaf, hbCulture, hbBottle, hbDish, hbTube, hbJar, hbPlant, hbOsmoSvg, hbPlantSvg, hbCallus });

  D({
    id: 'TB44', code: 'TB 4.4', name: 'Lai tế bào sinh dưỡng', icon: '🌿', grade: 'Sinh học 10 · Công nghệ tế bào',
    hook: 'Khoai tây và cà chua không thụ phấn được cho nhau. Vậy làm thế nào để tế bào của hai loài, vốn có thành cứng bao bọc, hoà vào nhau thành một tế bào lai?',
    goal: 'Trong mô phỏng này, em dùng enzyme loại thành tế bào của lá cà chua và của tế bào khoai tây nuôi cấy, cho hai loại tế bào trần dung hợp bằng polyethylene glycol, tìm tế bào lai dưới kính rồi nuôi nó thành mô sẹo và chồi.',
    predict: { q: 'Em dự đoán: tế bào lai giữa tế bào lá cà chua (xanh) và tế bào khoai tây nuôi cấy (không màu) trông thế nào?', o: ['Một phần xanh, một phần không màu', 'Xanh đều khắp cả tế bào', 'Không màu hoàn toàn', 'Chuyển hẳn sang màu đỏ'], a: 0 },
    truth: 'tế bào lai vừa dung hợp có một phần mang lục lạp xanh của cà chua và một phần không màu của khoai tây.',
    param: 'Mô phỏng theo Melchers, Sacristán và Holder (1978) · tế bào trần thịt lá cà chua và tế bào trần của khoai tây nuôi cấy · enzyme phân giải thành tế bào, pha trong mannitol · dung hợp bằng polyethylene glycol rồi dung dịch nhiều Ca²⁺, pH cao · nuôi tế bào lai thành mô sẹo và chồi',
    conclusion: 'Thành tế bào ngăn hai tế bào thực vật hoà vào nhau. Khi enzyme đã phân giải thành, tế bào trần chỉ còn màng sinh chất bao quanh; polyethylene glycol kéo chúng dính sát nhau và màng của chúng hoà làm một. Tế bào lai mang nhân và tế bào chất của cả hai loài, rồi nhờ nuôi cấy mô mà mọc thành cây lai, kể cả khi hai loài không lai hữu tính được.',
    note: 'Đây là mô phỏng; mọi hình là hình vẽ (kể cả các thị trường kính hiển vi). Cặp loài và kết quả theo Melchers, Sacristán và Holder (1978, Carlsberg Research Communications 43: 203–218), bài em mới đọc được phần tóm tắt và đoạn mở đầu (bản PDF không mở được): tế bào trần thịt lá cà chua đột biến «yellow green 6» được ủ chung với tế bào trần từ mô sẹo nuôi lỏng của khoai tây nhị bội đơn, trước hết với polyethylene glycol rồi với Ca²⁺ nồng độ cao; tế bào vừa dung hợp có một phần không màu và một phần xanh; vài mô sẹo ra chồi; bốn cây được xác nhận là cây lai nhờ tiểu đơn vị nhỏ của Rubisco; số nhiễm sắc thể gần 50 ở ba cây và gần 72 ở cây thứ tư. Vì chưa đọc được phần phương pháp của bài gốc, các mốc thời gian và nồng độ trong bài lấy từ hai quy trình khác trên cây họ Cà: (1) bằng sáng chế Hoa Kỳ số US 4863863 «Method of producing somatic hybrids of the genus Lycopersicon» (lá cà chua + dịch huyền phù tế bào cà chua dại; trang không ghi tên tác giả và ngày cấp): ủ enzyme 15 giờ trong dung dịch có 9% mannitol, PEG 6000 39% trong 25–30 phút, dung dịch CaCl₂ ở pH 10,4 trong 10 phút, 5–7% tế bào dung hợp khác loài, tế bào dung hợp bắt đầu chia sau 10 ngày, cụm xanh nhỏ sau khoảng 1 tháng, mô sẹo ra chồi sau 30 ngày trên môi trường có zeatin; (2) Przetakiewicz và cộng sự (2007, Cellular & Molecular Biology Letters 12: 253–267) trên lá khoai tây: 1% cellulase với 0,1% enzyme phân giải pectin, ủ 16 giờ trong tối ở 22 °C, tế bào lai chiếm 0,8–21%, trung bình 6%. Bài dùng mốc 16 giờ cho cả hai đĩa. Số tính: 9% mannitol ứng với khoảng 0,49 M. Khoảng mannitol 0,4–0,6 M: em đếm trong bảng 1 của Reed và Bargmann (2021). Vai trò của việc rửa PEG và của dung dịch Ca²⁺, pH cao; hai nhân hoà làm một ở lần nguyên phân đầu: tóm tắt của Kao và Michayluk (1974) và Kao và cộng sự (1974), làm trên các loài khác (đậu, đậu tương, lúa mạch). Số minh hoạ: số tế bào trong các thị trường (18 tế bào ở phần dung hợp; 30 tế bào với 2 tế bào lai ở phần đếm, chọn để tỉ lệ 6,7% nằm trong khoảng 5–7%); thời điểm có thành mới trong 10 ngày đầu. Bài gốc của Melchers không hút riêng tế bào lai mà nuôi chung rồi kiểm tra cây; bước hút tế bào lai bằng vi ống trong bài làm theo Przetakiewicz và cộng sự (2007). Hình cây lai chỉ là cây con vẽ chung chung, không theo ảnh nào. Ý «bất thụ»: Jacobsen và cộng sự (1992); glycoalkaloid trong «củ»: Roddick và Melchers (1985); ứng dụng trong chọn giống: Cho và cộng sự (2016), Smyda và cộng sự (2013), Yu và cộng sự (2013); các bài này em đọc tóm tắt, riêng Smyda đọc toàn văn.',
    tests: [
      {
        n: 'Tách tế bào trần', short: 'Tách tế bào trần', label: 'Phần 1/3 · Tách tế bào trần', say: 'Kéo lá cà chua thả vào đĩa A', hint: 'Kéo lá cà chua đang sáng ở kệ bên phải thả vào đĩa A bên trái',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), left = api.g(main, 0, 0), lf = fs(12.5);
          const DA = hbDish(api, left, 100, 146, 1.12), DB = hbDish(api, left, 100, 306, 1.12); DA.set('empty'); DB.set('empty');
          api.text(left, 100, 146 + 42 + lf * 0.8, 'Đĩa A · cà chua', lf, '#2E7D4F', 800); api.text(left, 100, 306 + 42 + lf * 0.8, 'Đĩa B · khoai tây', lf, '#9A6B1F', 800);
          const F = nbField(api, main), XA = NB.L + NB.W * 0.25, XB = NB.L + NB.W * 0.75, YC = NB.Y + 6;
          api.el('line', { x1: NB.X, y1: NB.T + 64, x2: NB.X, y2: NB.T + NB.H - 12, stroke: 'rgba(51,66,79,.35)', 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, F.g);
          api.text(F.top, XA, NB.T + NB.H - 14, 'Đĩa A · cà chua', lf, '#2E7D4F', 800); api.text(F.top, XB, NB.T + NB.H - 14, 'Đĩa B · khoai tây', lf, '#9A6B1F', 800);
          const eA = api.text(F.g, XA, YC, 'Chưa có mẫu', lf, '#8795A3', 800), eB = api.text(F.g, XB, YC, 'Chưa có mẫu', lf, '#8795A3', 800);
          const wA = nbSc(api, api.g(F.g, XA, YC), 0.84), wB = nbSc(api, api.g(F.g, XB, YC), 0.84); hbTissue(api, wA, 0, 0, 'tom'); hbTissue(api, wB, 0, 0, 'pot'); wA.style.display = wB.style.display = 'none';
          const pA = api.g(F.g, 0, 0), pB = api.g(F.g, 0, 0); pA.style.opacity = pB.style.opacity = 0;
          [[-62, -76], [30, -90], [70, -28], [-8, -20], [-70, 14], [42, 46], [-28, 72]].forEach((q, i) => { hbProto(api, pA, XA + q[0], YC + q[1], 25, 'tom', 30 + i); hbProto(api, pB, XB - q[0] * 0.98, YC + q[1] * 0.98, 25, 'pot', 50 + i); });
          const shelf = [116, 228].map(y => api.el('rect', { x: 690, y, width: 204, height: 7, rx: 3.5, fill: '#C99A6B' }, main));
          env.fit(nbExt(ph), 'full');
          const leaf = env.item(740, 82, d => { hbLeaf(api, d); nbCap(api, d, 'Lá|cà chua', 50); }, 1);
          const cult = env.item(846, 80, d => { hbCulture(api, d); nbCap(api, d, 'Tế bào|khoai tây', 52); }, 1);
          const enz = env.item(740, 194, d => { hbBottle(api, d, 'E', 'rgba(250,226,160,.95)'); nbCap(api, d, 'Enzyme', 50); }, 1);
          const man = env.item(846, 194, d => { hbBottle(api, d, 'M', 'rgba(196,226,250,.95)'); nbCap(api, d, 'Mannitol|0,5 M', 50); }, 1);
          let items = [leaf, cult, enz, man]; items.forEach(d => { d._rest = [d._hx, d._hy]; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, () => { capShow(d, true); if (next) next(); });
          const FBX = [NB.L - 8, NB.T - 8, NB.L + NB.W + 8, NB.T + NB.H + 8], focF = { box: FBX, hide: () => [left].concat(items, shelf) };
          const setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, [q[0], q[1], q[2] - q[0], q[3] - q[1]][i]));
          const only = on => { [left].concat(items, shelf).forEach(n => { n.style.display = on ? 'none' : ''; }); setBox(on ? FBX : nbExt(ph)); };
          const pour = (d, D2, say, hint, after) => ({ drag: d, to: D2.mid, r: 92, snap: [D2.mid[0] + 30, D2.mid[1] - 46], say, hint, run(next, it) { capShow(it, false); NL.audio.play('drop'); after(); api.wait(0.5, () => back(it, next)); } });
          const tag = (t, ob) => ({ run(next) { F.tag(t); if (ob) env.obs(ob[0], ob[1]); api.wait(0.5, next); } }), clr = { run(next) { F.tag(''); next(); } };
          K.steps(api, env, [
            {
              drag: leaf, to: DA.mid, r: 92, snap: [DA.mid[0], DA.mid[1] - 30], run(next, it) {
                capShow(it, false); NL.audio.play('drop'); it.style.display = 'none'; items = items.filter(d => d !== leaf); DA.set('leaf'); eA.remove(); wA.style.display = ''; F.tag('Trước khi ủ enzyme');
                env.obs('Đĩa A', 'Lá cà chua được cắt thành sợi nhỏ để enzyme ngấm vào mô; tế bào thịt lá có lục lạp xanh'); api.wait(0.5, next);
              }
            },
            pour(cult, DB, 'Kéo bình tế bào khoai tây thả vào đĩa B', 'Kéo bình nuôi tế bào khoai tây đang sáng ở kệ thả vào đĩa B', () => { DB.set('cells'); eB.remove(); wB.style.display = ''; env.obs('Đĩa B', 'Tế bào khoai tây lấy từ bình nuôi cấy lỏng; chúng không có lục lạp xanh'); }),
            {
              focus: focF, ask: {
                n: 'Lí do loại thành', label: 'Vì sao phải loại thành tế bào?', q: 'Vì sao phải loại thành tế bào trước khi cho hai tế bào dung hợp?', o: [
                  { t: 'Vì thành cứng ngăn hai màng sinh chất chạm vào nhau', ok: true, good: 'Thành tế bào là lớp vỏ cứng bằng cellulose và pectin bọc ngoài màng sinh chất. Khi không còn thành, màng của hai tế bào mới áp sát và hoà vào nhau được.' },
                  { t: 'Vì thành tế bào chứa chất độc làm chết tế bào lai', bad: 'Thành tế bào không độc: nó là lớp vỏ cứng bằng cellulose và pectin. Trở ngại là lớp vỏ ấy ngăn màng sinh chất của hai tế bào chạm vào nhau.', sub: 'Nhìn hình: giữa hai tế bào nằm cạnh nhau có gì ngăn cách?' },
                  { t: 'Vì thành tế bào làm tế bào nặng, khó hút bằng pipet', bad: 'Khối lượng của tế bào không phải là trở ngại. Trở ngại là lớp thành cứng ngăn màng sinh chất của hai tế bào chạm vào nhau.', sub: 'Nhìn hình: giữa hai tế bào nằm cạnh nhau có gì ngăn cách?' }]
              }
            },
            pour(enz, DA, 'Kéo lọ enzyme thả vào đĩa A', 'Kéo lọ E đang sáng ở kệ bên phải thả vào đĩa A', () => { DA.set('leafE'); env.obs('Enzyme', 'Cellulase và một enzyme phân giải pectin, pha trong dung dịch có mannitol'); }),
            pour(enz, DB, 'Kéo lọ enzyme thả vào đĩa B', 'Kéo lọ E đang sáng ở kệ bên phải thả vào đĩa B', () => DB.set('cellsE')), clr,
            {
              wait: {
                label: 'Ủ enzyme', total: 16 * 3600, unit: 'giờ', ms: 5200, at: [NB.X, NB.T + 34], say: 'Chờ 16 giờ: enzyme phân giải thành tế bào', tick(k) {
                  const a = Math.min(1, Math.max(0, (k - 0.15) / 0.5)), b = Math.min(1, Math.max(0, (k - 0.4) / 0.5));
                  wA.style.opacity = wB.style.opacity = 1 - a; pA.style.opacity = pB.style.opacity = b; if (k >= 1) wA.style.display = wB.style.display = 'none';
                }
              }
            },
            tag('Sau 16 giờ ủ enzyme'),
            {
              say: 'Ghi điều em thấy ở hai đĩa vào bảng', hint: 'Ở mỗi ô của bảng bên phải, chọn điều em thấy rồi bấm «Kiểm tra»', run(next) {
                only(true);
                K.form(api, env, {
                  title: 'Sau khi ủ enzyme, tế bào trông thế nào?', head: ['Đĩa', 'Hình dạng', 'Lục lạp xanh'], fit: 'form',
                  rows: [['A', { pick: ['Tròn', 'Có góc cạnh'], a: 0 }, { pick: ['Có', 'Không'], a: 0 }], ['B', { pick: ['Tròn', 'Có góc cạnh'], a: 0 }, { pick: ['Có', 'Không'], a: 1 }]],
                  why: (r, c) => c === 1 ? 'Em nhìn lại thị trường: sau khi ủ, tế bào còn góc cạnh như trước không?' : 'Lục lạp là những hạt màu xanh lục nằm sát màng tế bào.'
                }, (vals, d) => { env.obs('Sau khi ủ enzyme', 'Cả hai đĩa: tế bào tròn, rời nhau. Đĩa A có lục lạp xanh, đĩa B không màu'); api.wait(0.7, () => { d.remove(); only(false); env.refit('full', true); next(); }); });
              }
            },
            { info: { k: 'Tế bào trần', t: 'Cellulase phân giải cellulose; enzyme thứ hai phân giải pectin, chất gắn các tế bào với nhau. Mất thành, tế bào rời nhau và co tròn lại, chỉ còn màng sinh chất bao quanh: đó là tế bào trần.', sub: 'Một quy trình trên lá khoai tây dùng 1% cellulase với 0,1% enzyme phân giải pectin, ủ 16 giờ trong tối ở 22 °C (Przetakiewicz và cộng sự, 2007).' } },
            {
              focus: focF, ask: {
                n: 'Rửa tế bào trần', label: 'Rửa tế bào trần bằng gì?', q: 'Em rửa tế bào trần bằng dung dịch nào để bỏ enzyme?', o: [
                  { t: 'Dung dịch mannitol khoảng 0,5 M', ok: true, good: 'Mannitol giữ cho áp suất thẩm thấu của dung dịch đủ cao, nên nước không tràn vào tế bào trần. Các quy trình tách tế bào trần thường dùng mannitol 0,4–0,6 M (Reed và Bargmann, 2021).' },
                  { t: 'Nước cất vô trùng, cho thật sạch', bad: 'Không còn thành che chở, tế bào trần hút nước, phồng lên rồi vỡ.', sub: 'Dung dịch rửa phải giữ được áp suất thẩm thấu.', pic: () => hbOsmoSvg(api, 'burst') },
                  { t: 'Dung dịch muối thật đậm đặc', bad: 'Trong dung dịch quá đậm đặc, tế bào trần mất nước và co lại. Áp suất thẩm thấu quá cao còn cản tế bào trần tạo lại thành và phân chia (Reed và Bargmann, 2021).', sub: 'Dung dịch rửa không được quá loãng, cũng không được quá đậm đặc.', pic: () => hbOsmoSvg(api, 'shrunk') }]
              }
            },
            pour(man, DA, 'Kéo lọ mannitol thả vào đĩa A để rửa tế bào trần', 'Kéo lọ M đang sáng ở kệ bên phải thả vào đĩa A', () => DA.set('ptom')),
            pour(man, DB, 'Kéo lọ mannitol thả vào đĩa B để rửa tế bào trần', 'Kéo lọ M đang sáng ở kệ bên phải thả vào đĩa B', () => { DB.set('ppot'); F.tag('Tế bào trần trong mannitol'); env.obs('Rửa', 'Tế bào trần được rửa và giữ trong dung dịch có mannitol khoảng 0,5 M'); })
          ], () => env.finish('Em đã có tế bào trần của hai loài'));
        }
      },
      {
        n: 'Dung hợp tế bào trần', short: 'Dung hợp', label: 'Phần 2/3 · Dung hợp', say: 'Kéo ống tế bào trần cà chua thả vào đĩa dung hợp', hint: 'Kéo ống nắp xanh đang sáng ở kệ bên phải thả vào đĩa bên trái',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), left = api.g(main, 0, 0), lf = fs(12.5), r = 19, T = 'tom', P = 'pot';
          const DF = hbDish(api, left, 100, 210, 1.3); DF.set('empty'); api.text(left, 100, 210 + 50 + lf * 0.8, 'Đĩa dung hợp', lf, HB.INK, 800);
          const F = nbField(api, main), cells = api.g(F.g, 0, 0), C = [], FU = [];
          const empty = api.text(F.g, NB.X, NB.Y, 'Đĩa chưa có tế bào', lf, '#8795A3', 800);
          // 18 tế bào trần. Mỗi tế bào có ba vị trí: lúc mới trộn · khi dính đôi trong PEG · sau khi rửa PEG
          const mk = (kind, p0, p1, p2, seed) => { const q = hbProto(api, cells, p0[0], p0[1], r, kind, seed); q.style.display = 'none'; const c = { g: q, kind, p: [p0, p1, p2 || p1] }; C.push(c); return c; };
          [[322, 168, 20, T, P, 'het'], [508, 150, -30, T, T, 'tt'], [548, 276, 40, P, P, 'pp'], [286, 286, -15, T, P, ''], [420, 236, 70, P, T, ''], [402, 128, 0, T, P, 'apart']].forEach((q, i) => {
            const a = q[2] / 57.3, ux = Math.cos(a), uy = Math.sin(a), d2 = q[5] === 'apart' ? 27 : 17, at = d => [q[0] + ux * d, q[1] + uy * d];
            const c1 = mk(q[3], at(-34), at(-17), at(-d2), 60 + i * 2), c2 = mk(q[4], at(34), at(17), at(d2), 61 + i * 2);
            if (q[5] && q[5] !== 'apart') { const f = hbFused(api, cells, q[0], q[1], r, q[5], 80 + i, q[2]); f.style.opacity = 0; f.style.display = 'none'; FU.push({ g: f, a: c1, b: c2 }); }
          });
          [[T, 246, 120, 252, 126], [T, 590, 200, 584, 204], [T, 372, 304, 368, 298], [P, 250, 214, 256, 212], [P, 474, 306, 478, 300], [P, 604, 120, 598, 126]].forEach((q, i) => mk(q[0], [q[1], q[2]], [q[3], q[4]], null, 90 + i));
          const ease = k => k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
          const lerp = (i, k) => C.forEach(c => { const a = c.p[i], b = c.p[i + 1]; api.place(c.g, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); });
          const shelf = [116, 228].map(y => api.el('rect', { x: 690, y, width: 204, height: 7, rx: 3.5, fill: '#C99A6B' }, main));
          env.fit(nbExt(ph), 'full');
          const tA = env.item(740, 80, d => { hbTube(api, d, T); nbCap(api, d, 'Cà chua', 52); }, 1);
          const tB = env.item(846, 80, d => { hbTube(api, d, P); nbCap(api, d, 'Khoai tây', 52); }, 1);
          const peg = env.item(740, 194, d => { hbBottle(api, d, 'PEG', 'rgba(220,206,250,.95)'); nbCap(api, d, 'PEG', 50); }, 1);
          const ca = env.item(846, 194, d => { hbBottle(api, d, 'Ca²⁺', 'rgba(250,208,188,.95)'); nbCap(api, d, 'Ca²⁺ cao,|pH cao', 50); }, 1);
          let items = [tA, tB, peg, ca]; items.forEach(d => { d._rest = [d._hx, d._hy]; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, () => { capShow(d, true); if (next) next(); });
          const FBX = [NB.L - 8, NB.T - 8, NB.L + NB.W + 8, NB.T + NB.H + 8], focF = { box: FBX, hide: () => [left].concat(items, shelf) };
          const pour = (d, say, hint, after) => ({ drag: d, to: DF.mid, r: 100, snap: [DF.mid[0] + 34, DF.mid[1] - 52], say, hint, run(next, it) { capShow(it, false); NL.audio.play('drop'); after(); api.wait(0.5, () => back(it, next)); } });
          const tube = (d, kind, say, hint, after) => ({ drag: d, to: DF.mid, r: 100, snap: [DF.mid[0] + 26, DF.mid[1] - 56], say, hint, run(next, it) { capShow(it, false); NL.audio.play('drop'); empty.style.display = 'none'; C.forEach(c => { if (c.kind === kind) c.g.style.display = ''; }); after(); api.wait(0.5, () => { it.style.display = 'none'; items = items.filter(q => q !== it); next(); }); } });
          const tag = (t, ob) => ({ run(next) { F.tag(t); if (ob) env.obs(ob[0], ob[1]); api.wait(0.5, next); } }), clr = { run(next) { F.tag(''); next(); } };
          K.steps(api, env, [
            tube(tA, T, undefined, undefined, () => { DF.set('ptom'); F.tag('Tế bào trần cà chua'); }),
            tube(tB, P, 'Kéo ống tế bào trần khoai tây thả vào đĩa dung hợp', 'Kéo ống nắp vàng đang sáng ở kệ bên phải thả vào đĩa bên trái', () => { DF.set('mix'); F.tag('Hai loại tế bào trần, tỉ lệ 1 : 1'); env.obs('Trộn', 'Trộn tế bào trần cà chua với tế bào trần khoai tây theo tỉ lệ 1 : 1'); }),
            { info: { k: 'Hai loại tế bào trần', t: 'Trong thị trường, tế bào trần cà chua có lục lạp xanh; tế bào trần khoai tây nuôi cấy không màu. Chúng nằm rời nhau, chưa dính vào nhau.', sub: 'Đây là cặp tế bào trong thí nghiệm lai khoai tây với cà chua của Melchers và cộng sự (1978).' } },
            pour(peg, 'Kéo lọ PEG thả vào đĩa dung hợp', 'Kéo lọ PEG đang sáng ở kệ bên phải thả vào đĩa bên trái', () => { DF.set('peg'); env.obs('PEG', 'Thêm dung dịch polyethylene glycol (PEG) đậm đặc'); }), clr,
            { wait: { label: 'Ủ với PEG', total: 1800, unit: 'phút', ms: 4400, at: [NB.X, NB.T + 34], say: 'Chờ 30 phút: tế bào trần ở trong dung dịch PEG', tick(k) { lerp(0, ease(k)); } } },
            tag('Trong PEG · tế bào trần dính thành đôi', ['Trong PEG', 'Các tế bào trần dính sát vào nhau thành từng đôi, cùng loài cũng như khác loài']),
            {
              focus: focF, ask: {
                n: 'Bước dung hợp', label: 'Làm gì để tế bào dung hợp?', q: 'Trong PEG, tế bào trần mới chỉ dính vào nhau. Làm gì để chúng dung hợp?', o: [
                  { t: 'Rửa PEG bằng dung dịch nhiều Ca²⁺, pH cao', ok: true, good: 'Rất ít tế bào dung hợp khi còn ngâm trong PEG; phần lớn dung hợp ngay sau khi PEG được rửa đi (Kao và Michayluk, 1974). Rửa bằng dung dịch nhiều Ca²⁺, pH cao cho nhiều tế bào dung hợp hơn hẳn so với rửa bằng môi trường nuôi (Kao và cộng sự, 1974).' },
                  { t: 'Cứ để yên trong PEG thêm vài giờ nữa', bad: 'Khi còn ngâm trong PEG, tế bào trần dính chặt vào nhau nhưng rất ít tế bào dung hợp (Kao và Michayluk, 1974).', sub: 'Phần lớn tế bào dung hợp sau khi PEG được rửa đi.' },
                  { t: 'Lắc thật mạnh đĩa để ép các tế bào vào nhau', bad: 'Tế bào trần chỉ còn lớp màng mỏng bao quanh nên rất dễ vỡ. Trong một quy trình trên cà chua, dung dịch PEG được hút ra thật nhẹ để không khuấy động tế bào trần.', sub: 'Phần lớn tế bào dung hợp sau khi PEG được rửa đi.' }]
              }
            },
            pour(ca, 'Kéo lọ Ca²⁺ thả vào đĩa để rửa PEG', 'Kéo lọ Ca²⁺ đang sáng ở kệ bên phải thả vào đĩa bên trái', () => { DF.set('ca'); env.obs('Rửa PEG', 'Thay PEG bằng dung dịch nhiều Ca²⁺, pH 10,4'); }), clr,
            {
              wait: {
                label: 'Rửa PEG', total: 600, unit: 'phút', ms: 4400, at: [NB.X, NB.T + 34], say: 'Chờ 10 phút: tế bào trần ở trong dung dịch Ca²⁺', tick(k) {
                  lerp(1, ease(Math.min(1, k / 0.5))); const f = Math.min(1, Math.max(0, (k - 0.35) / 0.4));
                  FU.forEach(q => { q.g.style.display = f > 0 ? '' : 'none'; q.g.style.opacity = f; q.a.g.style.opacity = q.b.g.style.opacity = 1 - f; if (f >= 1) q.a.g.style.display = q.b.g.style.display = 'none'; });
                }
              }
            },
            tag('Sau khi rửa PEG · có tế bào dung hợp', ['Sau khi rửa PEG', 'Một số đôi tế bào trần đã hoà thành một tế bào lớn hơn, có hai nhân']),
            { info: { k: 'Dung hợp', t: 'PEG kéo các tế bào trần dính sát vào nhau, không phân biệt loài. Khi PEG được rửa đi bằng dung dịch nhiều Ca²⁺ và pH cao, màng của hai tế bào đang áp sát hoà làm một: hai tế bào thành một tế bào có hai nhân.', sub: 'Thời gian trong bài lấy từ một quy trình lai tế bào trần ở cà chua: PEG 39% trong khoảng 25–30 phút, rồi dung dịch Ca²⁺ ở pH 10,4 trong 10 phút (bằng sáng chế Hoa Kỳ số US 4863863).' } }
          ], () => env.finish('Trong đĩa đã có tế bào dung hợp'));
        }
      },
      {
        n: 'Tìm và nuôi tế bào lai', short: 'Nuôi tế bào lai', label: 'Phần 3/3 · Tìm và nuôi tế bào lai', say: 'Trong thị trường, tế bào nào là tế bào lai giữa hai loài?', hint: 'Chọn một phương án ở bảng bên phải',
        custom(api, g, env) {
          const ph = env.PH() > 1, main = api.g(g, 0, 0), left = api.g(main, 0, 0), lf = fs(12.5), r = 17;
          const DC = hbDish(api, left, 100, 112, 1.1); DC.set('med'); api.text(left, 100, 112 + 42 + lf * 0.8, 'Đĩa nuôi', lf, HB.INK, 800);
          const J = hbJar(api, left, 100, 336, 0.95); J.set('empty'); api.text(left, 100, 336 + 10 + lf * 0.8, 'Bình tái sinh', lf, HB.INK, 800);
          const F = nbField(api, main), cells = api.g(F.g, 0, 0), R0 = SC.rng(31), hets = [];
          // 30 tế bào sau dung hợp: 13 cà chua (t), 13 khoai tây (p), 2 lai khác loài (H), 1 cà chua + cà chua (A), 1 khoai tây + khoai tây (B); hai đôi «tp» chỉ dính nhau
          ['tp.tptp', 'pHtp.tp', 'tptBpt.', '.tptpHt', 'ptAptp.'].forEach((row, j) => row.split('').forEach((ch, i) => {
            if (ch === '.') return;
            let x = 242 + i * 61 + (R0() - 0.5) * 8, y = 110 + j * 56 + (R0() - 0.5) * 8;
            if (j === 0 && i < 2) { x = 242 + 30.5 + (i ? 16.5 : -16.5); y = 110 + (i ? 3 : -2); }
            if (j === 2 && (i === 4 || i === 5)) { x = 242 + 4.5 * 61 + (i === 5 ? 16.5 : -16.5); y = 110 + 2 * 56 + (i === 5 ? -3 : 2); }
            if (ch === 't' || ch === 'p') hbProto(api, cells, x, y, r, ch === 't' ? 'tom' : 'pot', 100 + j * 7 + i);
            else { const f = hbFused(api, cells, x, y, r, ch === 'H' ? 'het' : ch === 'A' ? 'tt' : 'pp', 130 + j * 7 + i, ch === 'H' ? (j === 1 ? 35 : 205) : 0); if (ch === 'H') hets.push({ g: f, x, y }); }
          }));
          F.tag('Sau dung hợp · 30 tế bào');
          const shelf = [api.el('rect', { x: 718, y: 116, width: 144, height: 7, rx: 3.5, fill: '#C99A6B' }, main)];
          env.fit(nbExt(ph), 'full');
          const mp = env.item(790, 82, d => { nbPipIcon(api, d); nbCap(api, d, 'Vi ống hút', 50); }, 1); mp._rest = [mp._hx, mp._hy];
          const cal = env.item(DC.mid[0], DC.mid[1] - 2, d => hbCallus(api, d), 1.1); cal.style.display = 'none';
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, () => { capShow(d, true); if (next) next(); });
          const FBX = [NB.L - 8, NB.T - 8, NB.L + NB.W + 8, NB.T + NB.H + 8], focF = { box: FBX, hide: () => [left, mp, cal].concat(shelf) };
          const setBox = q => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, [q[0], q[1], q[2] - q[0], q[3] - q[1]][i]));
          let calOn = false;
          const only = on => { [left, mp].concat(shelf).forEach(n => { n.style.display = on ? 'none' : ''; }); cal.style.display = !on && calOn ? '' : 'none'; setBox(on ? FBX : nbExt(ph)); };
          const tag = (t, ob) => ({ run(next) { F.tag(t); if (ob) env.obs(ob[0], ob[1]); api.wait(0.5, next); } }), clr = { run(next) { F.tag(''); next(); } };
          let S = null, JF = null;
          K.steps(api, env, [
            {
              focus: focF, ask: {
                n: 'Nhận ra tế bào lai', label: 'Tế bào lai trông thế nào?', q: 'Trong thị trường, tế bào nào là tế bào lai giữa hai loài?', o: [
                  { t: 'Tế bào to, một phần có lục lạp xanh, một phần không màu', ok: true, good: 'Phần có lục lạp xanh đến từ tế bào lá cà chua, phần không màu đến từ tế bào khoai tây nuôi cấy. Melchers và cộng sự (1978) cũng nhận ra tế bào vừa dung hợp nhờ hai phần khác màu như vậy.' },
                  { t: 'Tế bào to, lục lạp xanh nằm khắp quanh tế bào', bad: 'Tế bào ấy do hai tế bào trần cà chua dung hợp với nhau nên cả hai phần đều có lục lạp. PEG làm tế bào trần dính vào nhau không phân biệt loài (Kao và Michayluk, 1974).', sub: 'Tế bào lai khác loài phải có phần của cả hai loài.' },
                  { t: 'Hai tế bào xanh và không màu nằm sát nhau, còn màng ngăn ở giữa', bad: 'Hai tế bào ấy mới dính vào nhau: mỗi tế bào vẫn còn màng riêng. Tế bào lai là một tế bào duy nhất, chung một màng.', sub: 'Tìm tế bào chỉ có một màng bao quanh cả hai phần.' }]
              }
            },
            {
              say: 'Đếm tế bào lai khác loài rồi tính tỉ lệ', hint: 'Đếm trong thị trường rồi điền vào bảng bên phải', run(next) {
                only(true);
                K.form(api, env, {
                  title: 'Đếm tế bào lai', head: ['Đại lượng', 'Giá trị'], fit: 'form',
                  rows: [['Số tế bào lai khác loài', { num: 2, tol: 0, w: 64 }], ['Tổng số tế bào', '30'], ['Tỉ lệ tế bào lai (%)', { num: 6.7, tol: 0.35, w: 64 }]],
                  note: 'Tỉ lệ = số tế bào lai : tổng số tế bào × 100. Dùng dấu phẩy cho số thập phân.',
                  why: r2 => r2 === 0 ? 'Chỉ đếm tế bào to có một phần xanh và một phần không màu, chung một màng.' : 'Em lấy số tế bào lai chia cho 30 rồi nhân với 100.'
                }, (vals, d) => { env.obs('Tế bào lai khác loài', '2 trên 30 tế bào, khoảng 6,7%'); env.calc('Tỉ lệ tế bào lai khác loài', '2 : 30 × 100 ≈ 6,7%'); api.wait(0.6, () => { d.remove(); only(false); env.refit('full', true); next(); }); });
              }
            },
            { info: { k: 'Ít nhưng đủ dùng', t: 'Chỉ một phần nhỏ tế bào dung hợp khác loài: 5–7% trong một quy trình trên cà chua (bằng sáng chế Hoa Kỳ số US 4863863), trung bình 6% trong một nghiên cứu trên khoai tây (Przetakiewicz và cộng sự, 2007).', sub: 'Thị trường trong bài là hình vẽ; số tế bào được chọn để tỉ lệ nằm trong khoảng ấy.' } },
            { drag: mp, to: [NB.X, NB.Y], r: 175, snap: [hets[0].x + 30, hets[0].y - 30], say: 'Kéo vi ống hút tới thị trường để hút tế bào lai', hint: 'Kéo vi ống hút đang sáng ở kệ bên phải thả vào thị trường', run(next, it) { capShow(it, false); NL.audio.play('pop'); hets.forEach(h => { h.g.style.display = 'none'; }); api.wait(0.5, next); } },
            {
              drag: mp, to: DC.mid, r: 92, snap: [DC.mid[0] + 30, DC.mid[1] - 34], say: 'Kéo vi ống hút thả tế bào lai vào đĩa nuôi', hint: 'Kéo vi ống hút đang giữ tế bào lai thả vào đĩa nuôi bên trái', run(next, it) {
                NL.audio.play('drop'); cells.style.display = 'none'; S = hbStage(api, F.g, NB.X, NB.Y + 16); S.g._extra = ' scale(1.42)'; api.place(S.g); S.set(0); F.tag('Ngày 0 · tế bào lai vừa dung hợp');
                env.obs('Chọn tế bào lai', 'Hút riêng tế bào lai bằng vi ống hút rồi đưa sang đĩa nuôi'); back(it, next);
              }
            },
            clr,
            { wait: { label: 'Nuôi', total: 10 * 86400, unit: 'ngày', ms: 4800, at: [NB.X, NB.T + 34], say: 'Chờ 10 ngày: tế bào lai tạo thành mới và phân chia', tick(k) { if (k > 0.3 && S.st < 1) S.set(1); if (k > 0.82 && S.st < 2) S.set(2); } } },
            tag('Ngày 10 · lần phân chia đầu tiên', ['Ngày 10', 'Tế bào lai đã có thành mới và chia thành hai tế bào con']),
            { info: { k: 'Từ hai nhân thành một nhân', t: 'Tế bào lai tạo lại thành tế bào rồi phân chia. Hai nhân thường hoà làm một ngay trong lần nguyên phân đầu tiên, nên mỗi tế bào con có một nhân mang nhiễm sắc thể của cả hai loài (Kao và cộng sự, 1974).', sub: 'Trong một quy trình trên cà chua, tế bào dung hợp bắt đầu phân chia sau khoảng 10 ngày (bằng sáng chế Hoa Kỳ số US 4863863). Trong hình, nhân lai được vẽ hai màu; đó là quy ước của web.' } },
            clr,
            { wait: { label: 'Nuôi tiếp', total: 4 * 604800, unit: 'tuần', ms: 5000, at: [NB.X, NB.T + 34], say: 'Chờ 4 tuần: các tế bào con chia tiếp thành mô sẹo', tick(k) { if (k > 0.15 && S.st < 3) S.set(3); if (k > 0.45 && S.st < 4) S.set(4); if (k > 0.8 && S.st < 5) { S.set(5); DC.set('med'); calOn = true; cal.style.display = ''; } } } },
            tag('Mô sẹo nhỏ, xanh nhạt', ['Mô sẹo', 'Các tế bào con chia tiếp thành cụm rồi thành mô sẹo xanh nhạt']),
            {
              drag: cal, to: J.mid, r: 92, snap: [J.mid[0], J.mid[1] - 10], say: 'Kéo mô sẹo thả vào bình tái sinh', hint: 'Kéo mô sẹo đang sáng ở đĩa nuôi thả vào bình tái sinh bên dưới', run(next, it) {
                NL.audio.play('drop'); it.style.display = 'none'; calOn = false; J.set('callus'); S.g.style.display = 'none'; JF = hbJar(api, F.g, NB.X, NB.Y + 124, 2.05); JF.set('callus'); F.tag('Bình tái sinh');
                env.obs('Tái sinh', 'Mô sẹo được chuyển sang môi trường có cytokinin (zeatin) để ra chồi'); api.wait(0.5, next);
              }
            },
            clr,
            { wait: { label: 'Tái sinh', total: 30 * 86400, unit: 'ngày', ms: 4400, at: [NB.X, NB.T + 34], say: 'Chờ 30 ngày: mô sẹo ra chồi', tick(k) { if (k > 0.7 && J.kind !== 'shoot') { J.set('shoot'); JF.set('shoot'); } } } },
            tag('Chồi của cây lai', ['Chồi', 'Sau khoảng 30 ngày trên môi trường có zeatin, mô sẹo mọc ra chồi']),
            { info: { k: 'Cây lai', t: 'Chồi được cho ra rễ rồi đem trồng, như ở bài Nuôi cấy mô thực vật. Bốn cây lai khoai tây–cà chua đầu tiên được xác nhận nhờ enzyme Rubisco của chúng có phần do gene trong nhân của cả hai loài quy định (Melchers và cộng sự, 1978).', sub: 'Số nhiễm sắc thể của bốn cây ấy: khoảng 50 ở ba cây (số mong đợi là 24 + 24 = 48) và khoảng 72 ở cây thứ tư.', pic: () => hbPlantSvg(api) } },
            {
              say: 'Ghi lại điều em đã thấy ở từng giai đoạn', hint: 'Ở mỗi dòng của bảng bên phải, chọn điều em đã thấy rồi bấm «Kiểm tra»', run(next) {
                only(true);
                K.form(api, env, {
                  title: 'Ở mỗi giai đoạn, em đã thấy gì?', head: ['Giai đoạn', 'Em đã thấy'], fit: 'form',
                  rows: [['Sau khi ủ enzyme', { pick: ['Tế bào tròn, rời nhau', 'Tế bào dính thành đôi', 'Có tế bào hai nhân'], a: 0 }], ['Trong PEG', { pick: ['Tế bào tròn, rời nhau', 'Tế bào dính thành đôi', 'Có tế bào hai nhân'], a: 1 }], ['Sau khi rửa PEG', { pick: ['Tế bào tròn, rời nhau', 'Tế bào dính thành đôi', 'Có tế bào hai nhân'], a: 2 }]],
                  why: r2 => ['Enzyme làm tế bào mất thành: chúng rời nhau và co tròn lại.', 'PEG kéo các tế bào trần dính sát vào nhau.', 'Sau khi PEG được rửa đi, hai tế bào đang dính nhau hoà làm một.'][r2]
                }, (vals, d) => api.wait(0.6, () => { d.remove(); env.refit('panel', true); next(); }));
              }
            },
            {
              run(next) {
                env.say('Rút ra kết luận của bài'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                env.ask({
                  q: 'Vì sao chỉ tế bào trần mới dung hợp được với nhau?', a: 0,
                  o: ['Vì không còn thành ngăn hai màng', 'Vì enzyme đã cắt bỏ nhân của một tế bào', 'Vì hai loài có cùng số nhiễm sắc thể', 'Vì tế bào trần không cần dinh dưỡng'],
                  whys: ['', 'Enzyme trong bài chỉ phân giải thành tế bào; tế bào lai vừa dung hợp vẫn có đủ hai nhân.', 'Số nhiễm sắc thể không quyết định việc dung hợp: PEG làm tế bào trần dính vào nhau không phân biệt loài.', 'Tế bào trần vẫn cần môi trường nuôi; điều khác là chúng không còn thành ngăn cách.'],
                  e: 'Thành tế bào ngăn hai màng sinh chất chạm nhau. Khi enzyme đã phân giải thành, PEG kéo tế bào trần dính sát vào nhau và màng của chúng hoà làm một.'
                }, '🧠 Kết luận', () => { env.concl('Không còn thành, màng sinh chất của hai tế bào trần hoà làm một, tạo tế bào lai mang nhân và tế bào chất của cả hai loài'); next(); });
              }
            },
            {
              run(next) {
                env.card({
                  kicker: '🥔🍅 Cây lai khoai tây–cà chua có dùng được không?', text: 'Trong một nghiên cứu về sau, mọi cây lai khoai tây–cà chua tạo được đều bất thụ (Jacobsen và cộng sự, 1992). «Củ» của cây lai chứa glycoalkaloid, nhóm chất có solanine, nhiều gấp 5–15 lần củ khoai tây thường (Roddick và Melchers, 1985).',
                  sub: 'Cây lai mang lạp thể của khoai tây được gọi là «pomato», cây mang lạp thể của cà chua là «topato».', btn: 'Tiếp ➜'
                }, next);
              }
            },
            {
              run(next) {
                env.card({
                  kicker: '🌾 Lai tế bào sinh dưỡng dùng để làm gì?', text: 'Trong chọn giống khoai tây, kĩ thuật này được dùng để đưa tính kháng bệnh từ các loài họ hàng hoang dại vào cây trồng, vượt qua rào cản của lai hữu tính (Cho và cộng sự, 2016).',
                  sub: 'Ví dụ: cây lai giữa khoai tây trồng và một loài khoai tây dại kháng bệnh mốc sương (Smyda và cộng sự, 2013); đưa tính kháng bệnh héo xanh vi khuẩn từ cà tím sang khoai tây (Yu và cộng sự, 2013).', btn: 'Đã hiểu ➜'
                }, next);
              }
            }
          ], () => env.finish('Em đã theo tế bào lai từ lúc dung hợp tới khi ra chồi'));
        }
      }
    ]
  });
  // =====================================================================================================
  // CÂU HỎI ÔN (mỗi bài 10 câu, web rút 4 câu mỗi lần)
  // =====================================================================================================
  NL.QUIZ = NL.QUIZ || {};
  NL.QUIZ.TB41 = [
    { q: 'Nhân bản vô tính bằng chuyển nhân là làm gì?', o: ['Đưa nhân của một tế bào vào trứng đã bị lấy mất nhân', 'Cho trứng thụ tinh với tinh trùng trong ống nghiệm', 'Cắt một phôi thành nhiều phần để mỗi phần thành một con', 'Ghép một đoạn DNA của loài này vào tế bào của loài khác'], a: 0, e: 'Trong chuyển nhân, trứng bị bỏ nhân rồi nhận nhân của một tế bào khác. Trứng ấy phát triển thành một cơ thể mang thông tin di truyền của nhân đã đưa vào.', h: 'Nhớ lại hai việc em đã làm với quả trứng.' },
    { q: 'Vì sao phải bỏ nhân của trứng trước khi đưa nhân mới vào?', o: ['Để con chỉ mang thông tin di truyền của nhân mới', 'Để trứng nhẹ đi và dễ giữ bằng ống hút hơn', 'Để trứng không tự phân chia trước khi nhận nhân mới', 'Để tế bào chất của trứng không còn ảnh hưởng gì nữa'], a: 0, e: 'Nếu trứng còn nhân của chính nó thì con sinh ra mang thông tin di truyền của cả hai nhân, không kết luận được đặc điểm do nhân nào quy định.', h: 'Nếu trong trứng có hai nhân thì con sinh ra theo nhân nào?' },
    { q: 'Trong bài, nhiễm sắc thể của trứng ếch bị phá huỷ bằng cách nào?', o: ['Chiếu tia tử ngoại vào cực trên của trứng', 'Ngâm trứng trong nước nóng khoảng một phút', 'Nhuộm trứng bằng thuốc nhuộm huỳnh quang', 'Cho một xung điện ngắn chạy qua quả trứng'], a: 0, e: 'Gurdon chiếu tia tử ngoại vào cực động vật của trứng ếch, nơi có nhiễm sắc thể của trứng, để phá huỷ chúng.', h: 'Em đã kéo dụng cụ nào tới phía trên quả trứng ếch?' },
    { q: 'Trứng của ếch da sẫm nhận nhân từ phôi ếch bạch tạng. Ếch con có màu da thế nào?', o: ['Nhạt màu, giống bên cho nhân', 'Sẫm màu, giống bên cho trứng', 'Nửa sẫm nửa nhạt, pha trộn hai bên', 'Mỗi con một màu, không theo bên nào'], a: 0, e: 'Ếch con bạch tạng như bên cho nhân, vì thông tin quy định màu da nằm trong nhân.', h: 'Ếch con trong bài có màu da giống bên nào?' },
    { q: 'Ở trứng cừu chưa thụ tinh, nhiễm sắc thể của trứng nằm ở đâu?', o: ['Ngay dưới thể cực, sát mép trứng', 'Chính giữa trứng, xa mọi phía của mép trứng', 'Nằm lẫn trong màng trong suốt', 'Rải đều khắp tế bào chất'], a: 0, e: 'Nhiễm sắc thể của trứng nằm ngay dưới thể cực. Vì vậy người ta hút thể cực cùng một ít tế bào chất bên dưới nó để bỏ nhân của trứng.', h: 'Vi ống hút đã hút ở chỗ nào của trứng cừu?' },
    { q: 'Tế bào tuyến vú của cừu A được nuôi 5 ngày với rất ít huyết thanh để làm gì?', o: ['Để tế bào ngừng phân chia, nghỉ ở pha G0', 'Để tế bào phân chia nhanh hơn bình thường', 'Để tế bào to ra cho dễ hút vào vi ống hút', 'Để tế bào mất nhân trước khi dung hợp'], a: 0, e: 'Nhóm Wilmut hạ huyết thanh từ 10% xuống 0,5% trong 5 ngày để tế bào ngừng phân chia và nghỉ ở pha G0 trước khi chuyển nhân.', h: 'Thiếu huyết thanh thì tế bào nuôi cấy còn phân chia không?' },
    { q: 'Trong quy trình tạo cừu Dolly, xung điện có tác dụng gì?', o: ['Làm hai tế bào dung hợp và kích hoạt trứng phân chia', 'Phá huỷ nhiễm sắc thể còn sót lại trong trứng đã bỏ nhân', 'Làm màng trong suốt quanh trứng tan ra', 'Giữ cho trứng nằm yên dưới kính hiển vi'], a: 0, e: 'Xung điện làm màng của tế bào tuyến vú và của trứng hoà vào nhau, đồng thời kích hoạt trứng bắt đầu phân chia.', h: 'Sau xung điện, tế bào nhỏ nằm sát trứng đã biến đi đâu?' },
    { q: 'Cừu cho nhân mặt trắng; cừu cho trứng và cừu mang thai hộ mặt đen. Dolly có mặt màu gì?', o: ['Mặt trắng, giống cừu cho nhân', 'Mặt đen, giống cừu cho trứng', 'Mặt đen, giống cừu mang thai hộ', 'Mặt loang trắng đen, pha trộn cả ba'], a: 0, e: 'Dolly mặt trắng như cừu Finn Dorset đã cho nhân, không giống hai cừu Scottish Blackface mặt đen đã cho trứng và mang thai hộ.', h: 'Con sinh ra mang đặc điểm của bên cho gì?' },
    { q: 'Nhóm Wilmut dung hợp 277 cặp tế bào – trứng và chỉ thu được 1 cừu con. Con số ấy cho thấy điều gì?', o: ['Chuyển nhân từ tế bào đã biệt hoá rất khó thành công', 'Cứ chuyển nhân là chắc chắn thu được cừu con', 'Tế bào tuyến vú không còn đủ thông tin di truyền', 'Phải cần đúng 277 quả trứng mới tạo được một cừu con'], a: 0, e: '1 trên 277 là khoảng 0,4%. Nhân của tế bào đã biệt hoá vẫn tạo được một cơ thể hoàn chỉnh, nhưng tỉ lệ thành công rất thấp.', h: 'Em thử tính 1 chia cho 277.' },
    { q: 'DNA ti thể của cừu Dolly có nguồn gốc từ đâu?', o: ['Từ trứng nhận, tức từ cừu cho trứng', 'Từ tế bào tuyến vú của cừu cho nhân', 'Từ cừu mang thai hộ, qua nhau thai', 'Một nửa từ cừu cho nhân, một nửa từ cừu cho trứng'], a: 0, e: 'Ti thể nằm trong tế bào chất. Phân tích cho thấy DNA ti thể của Dolly đến hoàn toàn từ trứng nhận (Evans và cộng sự, 1999).', h: 'Ti thể nằm trong nhân hay trong tế bào chất?' }
  ];
  NL.QUIZ.TB42 = [
    { q: 'Nuôi cấy mô thực vật là làm gì?', o: ['Nuôi một mẩu mô trong bình vô trùng để tạo ra cây mới', 'Gieo hạt của cây trong chậu đất đã được khử trùng thật kĩ', 'Ghép cành của cây này lên gốc của một cây khác', 'Cho hạt phấn của hoa này thụ phấn cho hoa khác'], a: 0, e: 'Trong nuôi cấy mô, một mẩu mô được nuôi trên môi trường dinh dưỡng, trong điều kiện vô trùng, để lớn lên thành cây hoàn chỉnh.', h: 'Em đã bắt đầu bài từ một mẩu thân nhỏ đặt trong bình nuôi.' },
    { q: 'Để nuôi cấy mô lan Dendrobium, bài thực hành lấy phần nào của cây làm mẫu cấy?', o: ['Một đoạn thân giữa hai đốt', 'Một mảnh cắt ra từ phiến lá', 'Một đoạn cắt ở đầu rễ', 'Một cánh hoa vừa mới nở'], a: 0, e: 'Bài dùng đoạn thân cắt giữa hai đốt, như nghiên cứu của Ma và cộng sự (2020) trên lan Dendrobium. Ở một giống lan Dendrobium khác, mẫu lá và mẫu đầu rễ bị hoại tử (Khosravi và cộng sự, 2008).', h: 'Dao mổ đã cắt vào phần nào của cây lan mẹ?' },
    { q: 'Vì sao phải khử trùng bề mặt mẫu trước khi đưa mẫu vào bình nuôi?', o: ['Để diệt vi khuẩn và nấm bám trên mẫu', 'Để mẫu hút môi trường dinh dưỡng nhanh hơn', 'Để mẫu mềm ra và dễ cắt thành miếng nhỏ', 'Để làm mẫu đổi màu cho dễ quan sát'], a: 0, e: 'Môi trường nuôi có đường, nên vi khuẩn và nấm theo mẫu vào bình sẽ mọc rất nhanh và lấn át mẫu. Vì vậy phải diệt chúng trước khi cấy.', h: 'Thứ gì bám sẵn trên một mẩu thân vừa cắt từ cây ngoài vườn?' },
    { q: 'Mẫu thân lan được khử trùng bề mặt bằng hai dung dịch nào, theo thứ tự nào?', o: ['Cồn 70% trước, rồi nước Clorox 20%', 'Nước Clorox 20% trước, rồi cồn 70%', 'Nước cất vô trùng trước, rồi cồn 70%', 'Nước muối loãng trước, rồi nước cất'], a: 0, e: 'Mẫu ngâm cồn 70% 5 phút, rồi nước Clorox 20% 15 phút. Với cách này chỉ 16,7% số mẫu bị nhiễm sau 2 tuần (Ma và cộng sự, 2020).', h: 'Em đã thả mẫu vào cốc nào trước?' },
    { q: 'Vì sao phải hơ kẹp qua ngọn lửa đèn cồn trước mỗi lần gắp mẫu?', o: ['Để diệt vi sinh vật bám trên kẹp', 'Để kẹp ấm lên, mẫu bám vào kẹp chắc hơn', 'Để làm khô hết nước đọng trên kẹp', 'Để kẹp giãn ra và mở rộng hơn'], a: 0, e: 'Vi khuẩn và bào tử nấm bám trên kẹp sẽ theo kẹp vào bình nuôi. Hơ lửa diệt chúng, nên mẫu đã khử trùng chỉ chạm vào dụng cụ vô trùng.', h: 'Thứ gì có thể theo kẹp vào bình nuôi?' },
    { q: 'Mô sẹo trong nuôi cấy mô thực vật là gì?', o: ['Khối tế bào chưa biệt hoá mọc ra từ mẫu cấy', 'Vết sẹo đã khô lại trên thân cây sau khi bị cắt', 'Lớp vỏ cứng bao quanh hạt của cây lan', 'Phần rễ già đã ngừng hút nước và khoáng'], a: 0, e: 'Mô sẹo là khối tế bào chưa biệt hoá. Trên môi trường có cả auxin và cytokinin, mẫu thân lan Dendrobium cho thấy mô sẹo sau 5 ngày (Ma và cộng sự, 2020).', h: 'Sau 5 ngày trong bình 1, trên mẫu xuất hiện thứ gì?' },
    { q: 'Muốn mô sẹo của lan mọc ra chồi, môi trường nuôi cần hormone nào?', o: ['Có cytokinin, không cần thêm auxin', 'Chỉ có auxin, không có cytokinin', 'Không có hormone nào, chỉ có đường', 'Chỉ có nước cất vô trùng và agar'], a: 0, e: 'Trên môi trường có kinetin (một cytokinin) 1 mg/L, 80% mẫu mô sẹo lan ra cây con, 4–5 cây mỗi mẫu; chỉ có auxin thì mỗi mẫu cho 1,6 cây (Khosravi và cộng sự, 2008).', h: 'Bình 2 trong bài chứa hormone nào?' },
    { q: 'Muốn cây con trong bình nuôi ra nhiều rễ, hai hormone trong môi trường phải thế nào?', o: ['Auxin cao, cytokinin thấp', 'Cytokinin cao, auxin thấp', 'Hai hormone cao ngang nhau', 'Không cần hormone nào cả'], a: 0, e: 'Hai tuần sau khi chuyển sang môi trường nhiều auxin, ít cytokinin (IBA 3,0 + BAP 0,5 mg/L), số rễ mỗi cây con lan tăng từ 5,3 lên 13,2 (Nongdam và Tikendra, 2014).', h: 'Bình 3 trong bài có nhiều IBA, một loại auxin.' },
    { q: 'Cây con vừa lấy ra khỏi bình nuôi cần được chăm thế nào?', o: ['Giữ trong buồng phun sương, đủ ẩm', 'Đem phơi nắng cả ngày ngoài sân', 'Trồng ngay vào đất vườn, tưới đẫm', 'Để trong tủ lạnh vài tuần cho quen'], a: 0, e: 'Cây con lớn lên trong bình kín và ẩm, nên cần quen dần với bên ngoài. Trong buồng phun sương (28 °C, ẩm khoảng 60%), 80–100% cây con lan còn sống sau 16 tuần (Khosravi và cộng sự, 2008).', h: 'Em đã úp thứ gì lên chậu cây con?' },
    { q: 'Vì sao một mẩu mô nhỏ có thể mọc lại thành một cây hoàn chỉnh?', o: ['Vì tế bào thực vật có tính toàn năng', 'Vì mẩu mô đã chứa sẵn một cây con thu nhỏ', 'Vì môi trường nuôi có sẵn hạt giống của cây', 'Vì vi khuẩn trong bình giúp mô mọc thành cây'], a: 0, e: 'Tế bào thực vật còn giữ đủ thông tin di truyền và có thể phân chia, biệt hoá lại thành mọi loại mô của cây. Khả năng ấy gọi là tính toàn năng.', h: 'Mỗi tế bào của mẩu mô còn giữ đủ thông tin di truyền của cả cây.' }
  ];
  NL.QUIZ.TB43 = [
    { q: 'Biệt hoá tế bào là gì?', o: ['Tế bào bật, tắt các nhóm gene để nhận chức năng riêng', 'Tế bào lớn lên rồi chia đôi thành hai tế bào con giống nhau', 'Tế bào nhận thêm gene mới từ một tế bào khác', 'Tế bào chết đi theo chương trình đã định sẵn'], a: 0, e: 'Khi biệt hoá, tế bào nhận tín hiệu rồi bật nhóm gene này và tắt nhóm gene khác, từ đó mang hình dạng và chức năng riêng. Tế bào không nhận thêm gene nào từ bên ngoài.', h: 'Ở mỗi giai đoạn trong bài, tế bào bật một nhóm gene mới.' },
    { q: 'Tế bào gốc vạn năng có khả năng gì?', o: ['Biệt hoá thành nhiều loại tế bào khác nhau của cơ thể', 'Chỉ tạo ra được đúng một loại tế bào là tế bào máu', 'Tiết insulin ngay mà không cần biệt hoá', 'Sống được ngoài cơ thể mà không cần môi trường nuôi dưỡng'], a: 0, e: 'Tế bào gốc vạn năng có thể phân chia nhiều lần và biệt hoá thành nhiều loại tế bào của cơ thể. Trong bài, chúng được dẫn thành tế bào tiết insulin.', h: 'Từ loại tế bào này, bài đã tạo ra tế bào nội bì rồi tế bào của tuỵ.' },
    { q: 'Quy trình 35 ngày dẫn tế bào gốc thành tế bào tiết insulin bằng cách nào?', o: ['Thêm lần lượt từng nhóm chất tín hiệu theo giai đoạn', 'Chuyển thêm gene insulin vào từng tế bào gốc', 'Chiếu tia tử ngoại vào bình nuôi mỗi ngày một lần', 'Nuôi thật lâu trong môi trường cũ, chờ tế bào tự đổi'], a: 0, e: 'Quy trình của Pagliuca và cộng sự (2014) thêm lần lượt 11 chất tín hiệu qua sáu giai đoạn và không chuyển gene nào vào tế bào.', h: 'Em đã lần lượt thả sáu lọ, mỗi lọ ở một giai đoạn.' },
    { q: 'Sau 3 ngày đầu, hơn 95% tế bào bật gene SOX17. Khi đó tế bào đang ở giai đoạn nào?', o: ['Nội bì', 'Tiền thân tuỵ', 'Tế bào gốc vạn năng', 'Tế bào tiết insulin'], a: 0, e: 'SOX17 là dấu hiệu của nội bì. Trong phôi, nội bì tạo ra ống tiêu hoá và các tuyến như gan, tuỵ; tế bào trong bài cũng đi qua giai đoạn này trước khi thành tế bào của tuỵ.', h: 'Đây là giai đoạn đầu tiên, ngay sau khi thả lọ nhóm 1.' },
    { q: 'Vì sao phải chia tế bào làm hai bình chỉ khác nhau ở nhóm chất thêm vào?', o: ['Để biết kết quả khác nhau là do nhóm chất', 'Để có nhiều tế bào hơn cho phép thử cuối cùng', 'Để tế bào ở mỗi bình có thêm chỗ mà lớn', 'Để phòng khi một trong hai bình bị nhiễm khuẩn'], a: 0, e: 'Hai bình cùng một mẻ tế bào, cùng điều kiện nuôi, chỉ khác nhóm chất từ ngày 14. Vì vậy nếu kết quả khác nhau thì nguyên nhân là nhóm chất.', h: 'Bình B là bình đối chứng.' },
    { q: 'Nhuộm C-peptide màu xanh lục, glucagon màu đỏ. Tế bào có cả hai màu cho biết điều gì?', o: ['Một tế bào chứa cả insulin lẫn glucagon', 'Tế bào ấy là tế bào β đã trưởng thành', 'Tế bào ấy không chứa hormone nào cả', 'Thuốc nhuộm bị hỏng nên lẫn màu với nhau'], a: 0, e: 'C-peptide được cắt ra khi tế bào tự tạo insulin, nên tế bào có cả màu xanh lục lẫn màu đỏ là tế bào chứa cả insulin và glucagon (tế bào đa hormone). Tế bào β thật chỉ tạo insulin.', h: 'Mỗi màu ứng với một chất có trong tế bào.' },
    { q: 'Vì sao thấy insulin trong tế bào vẫn chưa đủ để coi đó là tế bào β dùng được?', o: ['Vì tế bào β còn phải tiết insulin theo mức glucose', 'Vì insulin trong tế bào sẽ tự mất đi sau vài ngày nuôi', 'Vì tế bào β thật không bao giờ chứa insulin bên trong', 'Vì thuốc nhuộm huỳnh quang không bám được vào insulin'], a: 0, e: 'Việc của tế bào β là tiết insulin nhiều lên khi glucose tăng. Trong bài báo, tế bào làm theo quy trình đối chứng cũng có insulin nhưng tiết rất ít và không đáp ứng với glucose (Pagliuca và cộng sự, 2014).', h: 'Nghĩ tới việc của tế bào β trong cơ thể.' },
    { q: 'Tế bào tiết 0,73 đơn vị insulin ở glucose 2 mM và 1,6 ở 20 mM. Mức tiết tăng gấp mấy lần?', o: ['Khoảng 2,2 lần', 'Khoảng 0,5 lần', 'Khoảng 1,2 lần', 'Khoảng 10 lần'], a: 0, e: '1,6 : 0,73 ≈ 2,2. Mức tiết insulin tăng gấp khoảng 2,2 lần khi glucose tăng từ 2 mM lên 20 mM.', h: 'Lấy mức tiết ở 20 mM chia cho mức tiết ở 2 mM.' },
    { q: 'Dấu hiệu nào cho thấy tế bào nuôi được làm đúng việc của tế bào β?', o: ['Tiết insulin nhiều hơn rõ rệt khi glucose tăng', 'Tiết insulin đều như nhau ở mọi mức glucose', 'Ngừng tiết insulin mỗi khi glucose tăng lên cao', 'Chứa thật nhiều glucagon bên trong tế bào'], a: 0, e: 'Tế bào β tiết insulin nhiều lên khi đường trong máu tăng. Trong bài báo, tế bào làm từ tế bào gốc tiết ở glucose 20 mM gấp khoảng 2,2 lần ở 2 mM, gần với tiểu đảo tuỵ của người (khoảng 2,1 lần).', h: 'So mức tiết insulin ở glucose thấp và ở glucose cao.' },
    { q: 'Người mắc đái tháo đường type 1 thiếu loại tế bào nào?', o: ['Tế bào β của tuỵ, loại tế bào tiết insulin', 'Tế bào hồng cầu, loại tế bào chở oxygen', 'Tế bào thần kinh, loại tế bào dẫn truyền xung', 'Tế bào cơ tim, loại tế bào co bóp đẩy máu'], a: 0, e: 'Ở đái tháo đường type 1, các tế bào β của tuỵ bị phá huỷ nên cơ thể thiếu insulin. Vì vậy người ta tìm cách tạo lại tế bào β từ tế bào gốc.', h: 'Đó là loại tế bào mà bài thực hành tìm cách tạo ra.' }
  ];
  NL.QUIZ.TB44 = [
    { q: 'Lai tế bào sinh dưỡng là gì?', o: ['Cho hai tế bào sinh dưỡng của hai loài hoà làm một tế bào lai', 'Cho hạt phấn của loài này thụ phấn cho hoa của loài khác', 'Ghép cành của loài này lên gốc của một loài khác gần gũi', 'Chuyển một gene của loài này vào hệ gene của loài khác bằng plasmid'], a: 0, e: 'Trong lai tế bào sinh dưỡng, hai tế bào sinh dưỡng (không phải giao tử) của hai loài được dung hợp thành một tế bào lai, rồi tế bào lai được nuôi thành cây.', h: 'Bài đã cho tế bào lá cà chua và tế bào khoai tây hoà vào nhau.' },
    { q: 'Tế bào trần là gì?', o: ['Tế bào thực vật đã mất thành, chỉ còn màng sinh chất bao quanh', 'Tế bào thực vật đã mất nhân, chỉ còn lại tế bào chất và lục lạp', 'Tế bào thực vật đã mất hết lục lạp nên không còn màu xanh', 'Tế bào thực vật vừa phân chia xong, chưa kịp lớn lên như cũ'], a: 0, e: 'Tế bào trần là tế bào thực vật đã được loại bỏ thành, chỉ còn màng sinh chất bao quanh nên có dạng tròn.', h: 'Sau khi ủ enzyme, tế bào trong hai đĩa trông thế nào?' },
    { q: 'Người ta dùng gì để loại thành của tế bào thực vật?', o: ['Enzyme cellulase cùng một enzyme phân giải pectin', 'Dung dịch polyethylene glycol (PEG) đậm đặc', 'Nước cất vô trùng ngâm qua đêm ở nhiệt độ phòng', 'Dao mổ thật sắc để gọt từng tế bào dưới kính hiển vi'], a: 0, e: 'Thành tế bào thực vật có cellulose và pectin, nên người ta ủ mô trong dung dịch chứa cellulase và một enzyme phân giải pectin.', h: 'Lọ E trong bài chứa gì?' },
    { q: 'Vì sao phải rửa và giữ tế bào trần trong dung dịch mannitol khoảng 0,5 M?', o: ['Để tế bào trần không hút nước rồi vỡ', 'Để tế bào trần có đường mà quang hợp', 'Để tế bào trần mọc lại thành ngay', 'Để diệt hết vi khuẩn trong đĩa nuôi'], a: 0, e: 'Không còn thành che chở, tế bào trần đặt trong nước cất sẽ hút nước, phồng lên rồi vỡ. Mannitol giữ cho áp suất thẩm thấu của dung dịch đủ cao để điều đó không xảy ra.', h: 'Nghĩ tới sự thẩm thấu của nước qua màng.' },
    { q: 'Polyethylene glycol (PEG) có tác dụng gì với các tế bào trần?', o: ['Kéo các tế bào trần dính sát vào nhau', 'Phân giải thành tế bào còn sót lại', 'Nhuộm xanh tế bào trần của khoai tây', 'Kích thích tế bào trần mọc rễ ngay'], a: 0, e: 'Trong dung dịch PEG đậm đặc, các tế bào trần dính sát vào nhau, không phân biệt loài (Kao và Michayluk, 1974).', h: 'Trong PEG, các tế bào trần trong thị trường đã xếp lại thế nào?' },
    { q: 'Bước nào làm các tế bào trần đang dính nhau hoà thành một tế bào?', o: ['Rửa PEG bằng dung dịch nhiều Ca²⁺, pH cao', 'Thêm enzyme cellulase vào đĩa một lần nữa', 'Chiếu đèn thật sáng vào đĩa suốt một ngày', 'Đặt đĩa vào ngăn đá tủ lạnh qua đêm'], a: 0, e: 'Rất ít tế bào dung hợp khi còn ngâm trong PEG; phần lớn dung hợp ngay sau khi PEG được rửa đi, nhất là khi rửa bằng dung dịch nhiều Ca²⁺ và pH cao (Kao và cộng sự, 1974).', h: 'Lọ thứ hai em thả vào đĩa dung hợp chứa gì?' },
    { q: 'Dưới kính, tế bào lai giữa tế bào lá cà chua và tế bào khoai tây nuôi cấy trông thế nào?', o: ['Một phần có lục lạp xanh, một phần không màu', 'Lục lạp xanh nằm khắp quanh tế bào', 'Không màu hoàn toàn, không có lục lạp', 'Hai tế bào nằm sát nhau, mỗi tế bào một màng'], a: 0, e: 'Phần có lục lạp xanh đến từ tế bào lá cà chua, phần không màu đến từ tế bào khoai tây nuôi cấy; cả hai phần nằm chung trong một màng.', h: 'Em đã đếm được hai tế bào như vậy trong thị trường.' },
    { q: 'Trong 30 tế bào đếm được có 2 tế bào lai khác loài. Tỉ lệ tế bào lai là bao nhiêu?', o: ['Khoảng 6,7%', 'Khoảng 0,7%', 'Khoảng 15%', 'Khoảng 28%'], a: 0, e: '2 : 30 × 100 ≈ 6,7%. Chỉ một phần nhỏ tế bào dung hợp khác loài.', h: 'Lấy số tế bào lai chia cho tổng số tế bào rồi nhân với 100.' },
    { q: 'Sau lần nguyên phân đầu tiên của tế bào lai, mỗi tế bào con có gì?', o: ['Một nhân mang nhiễm sắc thể của cả hai loài', 'Hai nhân riêng rẽ, mỗi nhân của một loài', 'Một nhân chỉ mang nhiễm sắc thể của cà chua', 'Không có nhân, chỉ có tế bào chất và lục lạp'], a: 0, e: 'Hai nhân của tế bào lai thường hoà làm một ngay trong lần nguyên phân đầu tiên, nên mỗi tế bào con có một nhân mang nhiễm sắc thể của cả hai loài (Kao và cộng sự, 1974).', h: 'Trong hình, nhân của tế bào con được vẽ hai màu.' },
    { q: 'Lai tế bào sinh dưỡng có ích gì trong chọn giống cây trồng?', o: ['Tạo cây lai giữa những loài không lai hữu tính được', 'Làm cây trồng ra hoa sớm hơn bình thường vài tuần', 'Thay cho việc bón phân và tưới nước hằng ngày cho cây', 'Giúp hạt giống nảy mầm mà không cần đất và nước'], a: 0, e: 'Dung hợp tế bào trần vượt qua rào cản của lai hữu tính. Trong chọn giống khoai tây, kĩ thuật này được dùng để đưa tính kháng bệnh từ loài hoang dại vào cây trồng (Cho và cộng sự, 2016).', h: 'Khoai tây và cà chua không thụ phấn được cho nhau.' }
  ];
})();
