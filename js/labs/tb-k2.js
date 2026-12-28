// Lab Tế bào học · Khu 2 «Trao đổi chất và chuyển hoá năng lượng». Gói này chỉ nạp khi học sinh mở một bài của khu (khai trong js/labs/manifest.js).
// Dựng theo bản kịch bản «Nhà Láp – Kịch bản thí nghiệm và mô hình 3D của 7 lab tầng Sinh học», tab «TN · Tế bào học», kèm «Ghi chú khi dựng (29/12/2026)» ở đầu Khu 2.
// Nguồn của từng bài và mức đã đọc: sổ nguồn Khu 2 của Lab Tế bào học trong Project.
(function () {
  const K = NL.bk, SC = NL.scope, A = NL.art, fs = NL.hs.fs, vn = NL.hs.vn, shuffle = NL.hs.shuffle;
  // cảnh làm tiêu bản, cảnh soi kính, cảnh đo, cảnh phóng to: dùng chung, nằm ở js/lab-scenes.js
  const { waitSharp, autoFocus, SHELF_AT, prepScene, scopeScene, measureScene, measureSteps, meanStep, plainSlide, formStep, zoomScene, INK } = NL.scn;
  const D = NL.scn.def('tb');

  // =====================================================================================================
  // TB21 · CO VÀ PHẢN CO NGUYÊN SINH
  // Nguồn. SGK Sinh học 10 Cánh Diều, trang 60 (qua bản chép của VietJack, mở lại 29/12/2026): biểu bì mặt dưới lá thài lài tía; đối chứng: nhỏ nước cất lên lam,
  //   đặt lớp biểu bì, đậy lamen, soi 10× rồi 40×; co nguyên sinh: nhỏ NaCl 10% và thấm thay nước cất 2–3 lần, quan sát sau 5–10 phút; phản co nguyên sinh: nhỏ nước cất
  //   và thấm thay NaCl 2–3 lần, quan sát sau 10 phút; khí khổng mở (trong nước cất) → đóng (co nguyên sinh) → mở dần (phản co nguyên sinh).
  //   SGK Kết nối tri thức, bài 11 (VietJack): nhỏ nước cất ở mép một phía lamen, đặt giấy thấm ở phía đối diện; hiện tượng chậm thì tăng nồng độ NaCl, nhanh thì giảm.
  //   Một buổi thực hành thật (báo cáo của thầy Kiên, biểu bì hành tím): NaCl 10%, co nguyên sinh sau khoảng 5 phút; nhỏ nước thì phần lớn tế bào phản co.
  //   Lang và cs. 2014, Plants 3(4): 583–593 (đọc toàn văn theo PubMed): nước rời không bào, khối nguyên sinh chất tách khỏi thành tế bào; có kiểu lõm và kiểu lồi; thuận nghịch;
  //   chỉ tế bào sống mới co nguyên sinh; nhỏ dung dịch ở một cạnh lamen rồi hút ở cạnh đối diện bằng giấy lọc thì theo dõi được đúng một nhóm tế bào suốt cả chu trình.
  //   Khoảng trống giữa thành và màng chứa dung dịch bên ngoài (chất tan nhỏ như NaCl đi qua thành tế bào nhưng không qua màng): một sách sinh lí thực vật đăng trên rseco.org
  //   (trang không ghi tên sách); Wikipedia «Plasmolysis». Khí khổng của lá thài lài tía chỉ có ở mặt dưới (Chimpan & Şipoş 2009, Biharean Biologist 3: 1–4).
  // Cỡ tế bào và khí khổng trong hình vẽ: xem js/lab-spec.js (thailai). Thẻ kịch bản ghi NaCl 2% (theo SGK Chân trời sáng tạo, dùng cho hành tím); bản dựng theo SGK Cánh Diều vì
  //   sách này làm trên chính lá thài lài tía và có ghi thời gian.
  // =====================================================================================================
  const tlSpec = env => (env.store.tl = env.store.tl || NL.spec.thailai({ seed: 11 }));
  const tlAt = spec => spec.target(300, -200);
  // ảnh chụp thị trường (ảnh tròn, nền trong suốt) để đặt cạnh nhau ở phần so sánh
  function snapPng(V, n) {
    n = n || 300; const t = document.createElement('canvas'); t.width = t.height = n; const c = t.getContext('2d');
    c.save(); c.beginPath(); c.arc(n / 2, n / 2, n / 2 - 3, 0, 7); c.clip(); c.drawImage(V.canvas, 0, 0, n, n); c.restore();
    c.strokeStyle = '#1B2026'; c.lineWidth = 6; c.beginPath(); c.arc(n / 2, n / 2, n / 2 - 3, 0, 7); c.stroke();
    try { return t.toDataURL('image/png'); } catch (e) { return ''; }
  }
  // lá thài lài tía đã lật mặt dưới lên
  function tlLeaf(api, g, x, y) {
    const s = api.g(g, x, y), e = (t, a) => api.el(t, a, s);
    e('ellipse', { cx: 4, cy: 62, rx: 150, ry: 9, fill: 'rgba(60,50,30,.13)' });
    e('path', { d: 'M-158 8 Q-96 -60 24 -58 Q118 -52 160 -8 Q112 44 22 52 Q-84 58 -158 8 Z', fill: '#8D4489', stroke: '#5B2A5C', 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-158 8 Q-10 -10 160 -8', fill: 'none', stroke: '#B873B4', 'stroke-width': 3.2, 'stroke-linecap': 'round' });
    [[-96, -18, -70, -44], [-40, -10, -6, -50], [28, -8, 62, -46], [-90, 14, -60, 40], [-30, 6, 0, 46], [40, 0, 76, 36]].forEach(q => e('path', { d: `M${q[0]} ${q[1]} Q${(q[0] + q[2]) / 2 + 8} ${(q[1] + q[3]) / 2} ${q[2]} ${q[3]}`, fill: 'none', stroke: 'rgba(196,140,192,.6)', 'stroke-width': 1.4, 'stroke-linecap': 'round' }));
    e('path', { d: 'M-158 8 L-186 16', stroke: '#6E8A4A', 'stroke-width': 6, 'stroke-linecap': 'round' });
    return s;
  }
  // tiêu bản đang nằm trên bàn kính, nhìn từ trên xuống: lam kính, lamen, hai kẹp giữ lam, đầu vật kính phía trên lamen. Gốc (0, 0) ở tâm lamen.
  function stageTop(api, g, x, y, sc) {
    sc = sc || 1; const s = api.g(g, x, y), e = (t, a, p) => api.el(t, a, p || s);
    if (sc !== 1) { s._extra = ` scale(${sc})`; api.place(s); }
    e('rect', { x: -136, y: -104, width: 272, height: 208, rx: 16, fill: '#2E3640', stroke: '#1B2026', 'stroke-width': 3 });
    e('rect', { x: -130, y: -98, width: 260, height: 6, rx: 3, fill: '#55616E' });
    e('circle', { cx: 0, cy: 0, r: 31, fill: '#FFF3BF', stroke: '#B9912F', 'stroke-width': 2 });
    e('rect', { x: -122, y: -37, width: 244, height: 74, rx: 4, fill: 'rgba(222,240,252,.9)', stroke: '#7FA6C4', 'stroke-width': 2.5 });
    e('rect', { x: -122, y: -37, width: 44, height: 74, rx: 4, fill: 'rgba(255,255,255,.8)', stroke: 'rgba(127,166,196,.6)', 'stroke-width': 1.5 });
    e('polygon', { points: '-15,-12 16,-14 14,13 -17,12', fill: 'rgba(150,70,146,.6)', stroke: 'rgba(96,44,96,.7)', 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
    const lay = api.g(s, 0, 0);                                                                         // dung dịch đang chảy dưới lamen
    e('rect', { x: -38, y: -35, width: 76, height: 70, fill: 'rgba(190,225,250,.34)', stroke: '#5E93B8', 'stroke-width': 2 });
    e('line', { x1: -30, y1: -27, x2: 22, y2: -27, stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: .8 });
    const top = api.g(s, 0, 0);                                                                         // giọt dung dịch ở cạnh lamen
    [[-128, 1], [128, -1]].forEach(q => { e('path', { d: `M${q[0]} -58 L${q[0]} 30 Q${q[0]} 40 ${q[0] + q[1] * 10} 38 L${q[0] + q[1] * 40} 22`, fill: 'none', stroke: '#C9D3DC', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); e('circle', { cx: q[0], cy: -58, r: 7, fill: '#8E9BAA', stroke: '#1B2026', 'stroke-width': 2 }); });
    e('circle', { cx: 0, cy: 0, r: 21, fill: 'rgba(40,48,58,.2)', stroke: '#C9D3DC', 'stroke-width': 5 });
    e('circle', { cx: 0, cy: 0, r: 8, fill: 'rgba(20,26,32,.55)' });
    const T = {
      g: s, dropAt: [x + 47 * sc, y], edgeL: [x - 38 * sc, y],
      // giọt dung dịch đọng ở cạnh phải của lamen
      drop(color) { T.d = e('ellipse', { cx: 47, cy: 0, rx: 11, ry: 17, fill: color, stroke: 'rgba(70,120,170,.6)', 'stroke-width': 1.3 }, top); return T.d; },
      // giấy thấm hút ở cạnh trái: dung dịch chảy từ cạnh phải sang cạnh trái dưới lamen, giọt ở cạnh phải nhỏ dần
      flow(color, ms, done) {
        const band = e('rect', { x: 38, y: -35, width: 0, height: 70, fill: color }, lay), t0 = performance.now();
        api.loop((dt, now) => {
          const k = Math.max(0, Math.min(1, (now - t0) / ms)), w = 76 * k;
          band.setAttribute('x', 38 - w); band.setAttribute('width', w);
          if (T.d) { T.d.setAttribute('rx', 11 * (1 - 0.85 * k)); T.d.setAttribute('ry', 17 * (1 - 0.6 * k)); }
          if (k >= 1) { if (T.d) { T.d.remove(); T.d = null; } api.wait(0.25, () => { band.setAttribute('opacity', 0.45); done(); }); return false; }
        });
      }
    };
    return T;
  }
  // Cảnh «thay dung dịch dưới lamen ngay trên bàn kính». Cảnh có hai khối: bên trái là tiêu bản nhìn từ trên xuống cùng kệ dụng cụ, bên phải là thị trường ở vật kính 40×
  // (kính đã chỉnh nét sẵn). Cảnh đổi bố cục theo việc đang làm, để thứ cần nhìn luôn to nhất:
  //   · lúc chọn cách làm: chỉ hiện một khối (o.first: 'stage' hoặc 'field'), nằm ở phần màn hình bên trái của bảng chọn;
  //   · lúc thao tác (T.open): hiện cả hai khối, trải cả màn hình;
  //   · lúc trả lời câu hỏi và ghi bảng (T.zoom): chỉ còn thị trường, nằm ở phần màn hình bên trái của bảng.
  // o: { spec, x, y, first, shelf: [{ id, kind: 'bottle' | 'blot', n, c }] (hai món) }
  function irrigScene(api, g, env, o) {
    const first = o.first || 'stage', BOX = { stage: [10, 390, 205], field: [478, 424, 690], both: [10, 980, 500] };
    const ttl = env.title(BOX[first][2], 50);
    const L = api.g(g, 0, 0), RG = api.g(g, 0, 0), cap = (par, x, y, t) => api.text(par, x, y, t, fs(15), '#4A6A8A', 800);
    cap(L, 205, 88, 'Tiêu bản trên bàn kính, nhìn từ trên xuống');
    const ST = stageTop(api, L, 205, 240, 1.3);
    api.el('rect', { x: 62, y: 490, width: 286, height: 9, rx: 4, fill: '#C99A6B' }, L);
    const T = { V: null, ST, it: {} }, it = T.it;
    const mkView = () => {
      cap(RG, 690, 88, 'Thị trường ở vật kính 40×');
      const V = T.V = SC.view(api, RG, { cx: 690, cy: 286, R: 176, spec: o.spec, obj: 40, x: o.x, y: o.y, on: true });
      V.S.af = true; V.S.lampK = 1.22; V.S.lock.pan = true;
    };
    if (first === 'field') { mkView(); L.style.display = 'none'; }
    env.fit([BOX[first][0], 14, BOX[first][0] + BOX[first][1], 544], 'panel');
    o.shelf.forEach((sh, k) => {
      const x = [132, 280][k]; let d;
      if (sh.kind === 'bottle') d = env.item(x, 490 - 54, q => K.art.bottle(api, q, sh.n, sh.c || 'rgba(150,210,245,.75)'), 1.3);
      else d = env.item(x, 490 - 40, q => { K.art.blot(api, q); K.art.cap(api, q, sh.n, 66 / 1.22); }, 1.22);
      d._rest = [d._hx, d._hy]; it[sh.id] = d; if (first === 'field') d.style.display = 'none';
    });
    const layout = (k, mode) => {
      const F = env.F; if (F && F.box) { F.box.setAttribute('x', BOX[k][0]); F.box.setAttribute('width', BOX[k][1]); }
      ttl.setAttribute('x', BOX[k][2]); env.refit(mode, true);
    };
    T.back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next);
    // hiện cả tiêu bản lẫn thị trường để thao tác
    T.open = () => ({ run(next) { if (!T.V) mkView(); L.style.display = ''; Object.keys(it).forEach(k => { it[k].style.display = ''; }); layout('both', 'full'); api.wait(0.4, next); } });
    // cất tiêu bản và dụng cụ, chỉ để lại thị trường để vừa nhìn vừa trả lời
    T.zoom = () => ({ run(next) { L.style.display = 'none'; Object.keys(it).forEach(k => { it[k].style.display = 'none'; }); layout('field', 'panel'); api.wait(0.35, next); } });
    // một lượt thay dung dịch = hai bước: nhỏ một giọt ở cạnh phải của lamen, rồi áp giấy thấm vào cạnh trái
    T.irrigate = (id, color, sayDrop, sayBlot, onFlow) => [
      { drag: it[id], to: [ST.dropAt[0], ST.dropAt[1] - 80], r: 86, snap: [ST.dropAt[0] + 6, ST.dropAt[1] - 100], say: sayDrop, run(next, d) { A.drop(api, ST.g, 47, -72, -6, color, () => { ST.drop(color); NL.audio.play('pop'); T.back(d, next); }); } },
      { drag: it.giay, to: [ST.edgeL[0] - 26, ST.edgeL[1]], r: 86, snap: [ST.edgeL[0] - 27, ST.edgeL[1] + 2], say: sayBlot, run(next, d) { if (onFlow) onFlow(); ST.flow(color, 1500, () => { NL.audio.play('pop'); T.back(d, next); }); } }
    ];
    // chụp ảnh thị trường (nút bấm dưới thị trường); ảnh được giữ lại để so sánh ở phần cuối
    T.shot = (no, name) => ({
      run(next) {
        env.say(`Chạm nút «📷 Chụp ảnh» để lưu lại ảnh ${no}: ${name}`); env.hint('Chạm nút màu cam ở dưới thị trường');
        env.button('📷 Chụp ảnh', [690, 508], () => {
          env.store.tlShots = env.store.tlShots || {}; env.store.tlShots[no] = snapPng(T.V, 300);
          NL.audio.play('ting'); env.toast(`Đã lưu ảnh ${no}: ${name}`); api.wait(0.5, next);
        });
      }
    });
    return T;
  }
  // hình vẽ một tế bào (thành tế bào + khối màu tím) để vẽ mũi tên chỉ chiều nước đi; k = 0: khối tím áp sát thành, k = 1: khối tím đã co
  function cellSketch(api, g, x, y, k) {
    const s = api.g(g, x, y);
    api.el('rect', { x: -66, y: -36, width: 132, height: 72, rx: 8, fill: '#F7F4F8', stroke: '#6E5C7C', 'stroke-width': 4 }, s);
    const w = 124 - 46 * k, h = 64 - 22 * k;
    api.el('rect', { x: -w / 2 - 4 * k, y: -h / 2, width: w, height: h, rx: 6 + 22 * k, fill: k ? '#7A2A72' : '#B258A6', stroke: 'rgba(92,38,92,.7)', 'stroke-width': 1.5 }, s);
    const arrows = api.g(s, 0, 0); arrows.style.display = 'none';
    const dir = k ? 1 : -1;   // 1: nước đi ra; −1: nước đi vào
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(q => {
      const hor = q[0] !== 0, r0 = hor ? 34 : 14, r1 = hor ? 92 : 62, a = dir > 0 ? r0 : r1, b = dir > 0 ? r1 : r0;
      const x1 = q[0] * a, y1 = q[1] * a, x2 = q[0] * b, y2 = q[1] * b, hx = x2 - q[0] * 12 * dir, hy = y2 - q[1] * 12 * dir;
      api.el('line', { x1, y1, x2: x2 - q[0] * 6 * dir, y2: y2 - q[1] * 6 * dir, stroke: '#1E88E5', 'stroke-width': 5, 'stroke-linecap': 'round' }, arrows);
      api.el('polygon', { points: `${x2},${y2} ${hx - q[1] * 8},${hy - q[0] * 8} ${hx + q[1] * 8},${hy + q[0] * 8}`, fill: '#1E88E5' }, arrows);
    });
    return { g: s, show() { arrows.style.display = ''; } };
  }
  D({
    id: 'TB21', code: 'TB 2.1', name: 'Co và phản co nguyên sinh', icon: '🍃', grade: 'Sinh học 10 · Trao đổi chất qua màng tế bào (vận chuyển nước)',
    hook: 'Rau trộn muối một lúc thì mềm oặt và ra nước. Nước trong tế bào đã đi đâu, và có quay trở lại được không?',
    goal: 'Em làm tiêu bản biểu bì lá thài lài tía, soi trong nước cất, rồi cho dung dịch NaCl 10% và nước cất lần lượt chảy qua dưới lamen để theo dõi cùng một nhóm tế bào co nguyên sinh rồi phản co nguyên sinh.',
    predict: { q: 'Các tế bào biểu bì lá thài lài tía có không bào màu tím. Cho dung dịch NaCl 10% chảy qua, em dự đoán khối màu tím trong mỗi tế bào sẽ thế nào?', o: ['Co lại, tách khỏi thành tế bào', 'Phồng to tới khi tế bào vỡ', 'Giữ nguyên như cũ', 'Tan hết màu vào dung dịch'], a: 0 },
    truth: 'khối màu tím co lại, tách khỏi thành tế bào; khi thay dung dịch muối bằng nước cất thì nó nở ra áp sát thành như cũ.',
    param: 'Biểu bì mặt dưới lá thài lài tía · nước cất · dung dịch NaCl 10% · giấy thấm · kính hiển vi, vật kính 4×, 10×, 40×',
    conclusion: 'Trong dung dịch NaCl 10% (ưu trương), nước từ tế bào đi ra ngoài: khối nguyên sinh chất co lại, tách khỏi thành tế bào và khí khổng đóng. Thay bằng nước cất (nhược trương), nước đi vào: khối nguyên sinh chất nở ra áp sát thành, khí khổng mở lại. Thành tế bào giữ nguyên hình dạng trong cả hai lần.',
    note: 'Mẫu trong thị trường là hình vẽ. Nồng độ NaCl 10% và các mốc thời gian (quan sát co nguyên sinh sau 5–10 phút, phản co nguyên sinh sau 10 phút) theo SGK Sinh học 10 Cánh Diều; một buổi thực hành thật tại Trường ĐHSP Hà Nội với biểu bì hành tím và NaCl 10% thấy co nguyên sinh sau khoảng 5 phút. Cỡ tế bào biểu bì (dài 125–225 µm, rộng 80–125 µm) theo Chimpan và Şipoş (2009); cỡ và mật độ khí khổng theo loài cùng chi Tradescantia spathacea (Bercu 2013). Mức co của khối màu tím, việc tế bào nào co trước và màu nhạt của các tế bào quanh khí khổng là số minh hoạ.',
    tests: [
      {
        n: 'Làm tiêu bản biểu bì lá thài lài tía', short: 'Làm tiêu bản', label: 'Phần 1/5 · Tiêu bản', say: 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước', hint: 'Kéo lọ nước cất đang sáng thả vào phía trên lam kính',
        custom(api, g, env) {
          tlSpec(env);
          const lf = tlLeaf(api, g, 204, 196);
          const mark = api.el('rect', { x: -4, y: 4, width: 46, height: 36, fill: 'none', stroke: '#FFE27A', 'stroke-width': 2.6, 'stroke-dasharray': '6 4' }, lf);
          api.text(g, 204, 290, 'Lá thài lài tía (mặt dưới ngửa lên)', fs(17), '#4A6A8A', 800);
          const P = prepScene(api, g, env, { shelf: [{ id: 'nuoc', kind: 'bottle', n: 'Nước cất' }, { id: 'kim', kind: 'needle', n: 'Kim|mũi mác' }, { id: 'lamen', kind: 'cover', n: 'Lamen' }] });
          const S = P.S, c = P.c; let piece = null;
          K.steps(api, env, [
            P.drop('nuoc', 'rgba(150,210,245,.5)', 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước', { dropColor: 'rgba(120,190,240,.9)', rx: 40 }),
            {
              ask: {
                n: 'Mặt lá để bóc biểu bì', q: 'Em bóc lớp biểu bì ở mặt nào của lá thài lài tía để làm tiêu bản?', o: [
                  { t: 'Mặt dưới của lá', ok: true, good: 'Ở lá thài lài tía, khí khổng chỉ có ở mặt dưới. Lớp biểu bì mặt dưới lại có không bào màu tím, nên em thấy rõ cả khối nguyên sinh chất lẫn khí khổng.' },
                  { t: 'Mặt trên của lá', bad: 'Soi mảnh biểu bì mặt trên, em không tìm thấy khí khổng nào: ở lá thài lài tía, khí khổng chỉ có ở mặt dưới. Bài này cần theo dõi cả khí khổng đóng, mở.', sub: 'Bóc lớp biểu bì ở mặt dưới của lá.' }]
              }
            },
            P.tool('kim', [226, 214], 'Kéo kim mũi mác tới ô nét đứt trên mặt dưới lá: tách một mảnh biểu bì thật mỏng', done => {
              NL.audio.play('click'); mark.setAttribute('stroke-dasharray', ''); mark.setAttribute('stroke', '#5B2A5C');
              api.wait(0.45, () => {
                mark.setAttribute('fill', 'rgba(110,138,74,.75)');
                piece = env.item(226, 214, q => { api.el('polygon', { points: '-22,-17 24,-19 22,19 -24,17', fill: 'rgba(178,86,166,.62)', stroke: 'rgba(96,44,96,.8)', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, q); api.el('line', { x1: -13, y1: -9, x2: 11, y2: -11, stroke: '#fff', 'stroke-width': 2, opacity: .7 }, q); K.art.cap(api, q, 'Mảnh biểu bì', 40); }, 1.15);
                env.move(piece, 100, 364, 420, done);
              });
            }, { snap: [244, 192] }),
            {
              drag: () => piece, to: c, r: 84, say: 'Kéo mảnh biểu bì thả vào giọt nước trên lam kính, trải cho phẳng', hint: 'Kéo mảnh biểu bì vừa tách thả vào giọt nước', run(next, d) {
                d.style.display = 'none'; const q = [[S.cu - 24, -18], [S.cu + 24, -18], [S.cu + 24, 18], [S.cu - 24, 18]].map(p => S.P(p[0], p[1]).join(',')).join(' ');
                api.el('polygon', { points: q, fill: 'rgba(178,86,166,.6)', stroke: 'rgba(96,44,96,.75)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, S.lay); NL.audio.play('pop'); api.wait(0.4, next);
              }
            },
            P.cover('lamen', 'Kéo lamen tới đậy lên mảnh biểu bì: lamen hạ nghiêng từ một cạnh để không có bọt khí')
          ], () => { env.obs('Tiêu bản biểu bì lá thài lài tía', 'Mảnh biểu bì mặt dưới lá nằm trong giọt nước cất, dưới lamen'); env.finish('Tiêu bản biểu bì lá thài lài tía đã làm xong'); });
        }
      },
      {
        n: 'Soi tế bào trong nước cất', short: 'Soi lúc đầu', label: 'Phần 2/5 · Trong nước cất', say: 'Kéo tiêu bản đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const spec = tlSpec(env), tg = tlAt(spec); spec.st.p = 0; spec.st.pore = 1;
          const T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4, tint: 'rgba(170,84,160,.55)' }), C = T.C, V = T.V;
          K.steps(api, env, [
            T.place(),
            T.focus('Vật kính 4× đang ở vị trí soi. Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ mảnh biểu bì màu tím'),
            T.center([tg.x, tg.y], 'Đưa vùng được khoanh trên mảnh biểu bì vào giữa thị trường', 300),
            T.obj(10), T.focus(),
            T.center([tg.x, tg.y], 'Đưa vùng được khoanh vào đúng giữa thị trường để soi kĩ hơn', 80),
            T.obj(40), T.focus(),
            T.label([{ k: 'wall', n: 'Thành tế bào', hint: 'Chạm đúng vào đường viền bao quanh một tế bào' }, { k: 'vacuole', n: 'Khối màu tím', ask: 'khối màu tím bên trong một tế bào', hint: 'Chạm vào vùng màu tím ở giữa một tế bào' }, { k: 'guard', n: 'Tế bào khí khổng', ask: 'một tế bào khí khổng (tế bào hình hạt đậu, có hạt màu lục)', hint: 'Tìm hai tế bào hình hạt đậu úp vào nhau rồi chạm vào một trong hai' }, { k: 'pore', n: 'Lỗ khí', ask: 'lỗ khí (khe hở giữa hai tế bào khí khổng)', hint: 'Chạm vào khe sáng nằm giữa hai tế bào khí khổng' }], {
              tip: { wall: 'Thành tế bào là đường viền bao quanh mỗi tế bào.', vacuole: 'Khối màu tím là không bào lớn chứa sắc tố, chiếm gần hết tế bào.', guard: 'Hai tế bào khí khổng hình hạt đậu úp vào nhau, bên trong có các hạt màu lục.', pore: 'Lỗ khí là khe sáng nằm giữa hai tế bào khí khổng.' }
            }),
            formStep(api, env, C, {
              title: 'Tế bào trong nước cất · vật kính 40×', head: ['Đặc điểm', 'Em thấy'], rows: [
                ['Khối màu tím', { pick: ['Tách khỏi thành', 'Áp sát thành', 'Không thấy'], a: 1 }],
                ['Khí khổng', { pick: ['Đang mở', 'Đang đóng'], a: 0 }]],
              why: r => ['Em nhìn mép của khối màu tím: giữa nó và thành tế bào có khoảng trống nào không?', 'Em nhìn nhãn «Lỗ khí»: giữa hai tế bào khí khổng có khe hở không?'][r]
            }, () => env.obs('Tế bào trong nước cất', 'Khối màu tím áp sát thành tế bào · khí khổng mở')),
            {
              run(next) {
                C.show(false); env.say('Chạm nút «📷 Chụp ảnh» để lưu lại ảnh 1: tế bào trong nước cất'); env.hint('Chạm nút màu cam ở góc trên bên trái');
                env.button('📷 Chụp ảnh', [112, 84], () => { env.store.tlShots = env.store.tlShots || {}; env.store.tlShots[1] = snapPng(V, 300); NL.audio.play('ting'); env.toast('Đã lưu ảnh 1: tế bào trong nước cất'); api.wait(0.5, next); });
              }
            }
          ], () => env.finish('Em đã soi và chụp ảnh các tế bào trong nước cất'));
        }
      },
      {
        n: 'Co nguyên sinh', short: 'Co nguyên sinh', label: 'Phần 3/5 · Trong NaCl 10%', say: 'Em chọn cách đưa dung dịch NaCl tới các tế bào', hint: 'Chọn một cách làm ở bảng bên phải',
        custom(api, g, env) {
          const spec = tlSpec(env), tg = tlAt(spec); spec.st.p = 0; spec.st.pore = 1;
          const T = irrigScene(api, g, env, { spec, x: tg.x, y: tg.y, first: 'stage', shelf: [{ id: 'muoi', kind: 'bottle', n: 'NaCl 10%', c: 'rgba(205,225,240,.8)' }, { id: 'giay', kind: 'blot', n: 'Giấy thấm' }] });
          const SALT = 'rgba(176,206,232,.6)';
          K.steps(api, env, [
            {
              ask: {
                n: 'Cách thay dung dịch dưới lamen', q: 'Em đưa dung dịch NaCl 10% tới các tế bào đang nằm dưới lamen bằng cách nào?', o: [
                  { t: 'Nhỏ NaCl ở một cạnh lamen, áp giấy thấm vào cạnh đối diện', ok: true, good: 'Giấy thấm hút nước ở một phía và kéo dung dịch muối từ phía kia chảy qua dưới lamen. Mẫu không bị xê dịch, nên em theo dõi được đúng những tế bào vừa soi.', goodSub: 'Em sẽ làm hai lượt liên tiếp để dung dịch muối thay hết nước cất dưới lamen.' },
                  { t: 'Nhấc lamen lên, nhỏ NaCl rồi đậy lại', bad: 'Nhấc lamen làm mảnh biểu bì xê dịch và dễ cuộn lại. Em mất dấu những tế bào đang soi, phải tìm và chỉnh nét lại từ đầu.', sub: 'Giữ nguyên lamen và cho dung dịch chảy qua bên dưới.' },
                  { t: 'Nhỏ NaCl lên mặt trên của lamen', bad: 'Dung dịch nằm trên mặt lamen, không tới được các tế bào ở bên dưới. Giọt nước muối còn dễ dính lên vật kính.', sub: 'Dung dịch phải đi vào khe giữa lam kính và lamen.' }]
              }
            },
            T.open()
          ].concat(
            T.irrigate('muoi', SALT, 'Kéo lọ NaCl 10% tới cạnh phải của lamen để nhỏ một giọt', 'Kéo giấy thấm áp vào cạnh trái của lamen để hút dung dịch muối chảy qua', () => { spec.live = true; }),
            T.irrigate('muoi', SALT, 'Lượt hai: nhỏ thêm một giọt NaCl 10% ở cạnh phải của lamen', 'Lượt hai: áp giấy thấm vào cạnh trái của lamen lần nữa'),
            [
              { wait: { label: 'Trong NaCl 10%', total: 300, unit: 'phút', ms: 9500, at: [690, 508], say: 'Theo dõi các tế bào trong 5 phút (đồng hồ đang tua nhanh)', tick(k) { spec.st.p = 1 - Math.pow(1 - k, 2.2); spec.st.pore = 1 - Math.min(1, k / 0.45); } } },
              { run(next) { spec.st.p = 1; spec.st.pore = 0; spec.live = false; T.V.redraw(); next(); } },
              T.shot(2, 'tế bào trong NaCl 10% sau 5 phút'),
              T.zoom(),
              {
                run(next) {
                  env.say('Em quan sát thị trường rồi trả lời câu hỏi'); env.hint('Trả lời câu hỏi ở khung bên phải');
                  env.ask({
                    q: 'Giữa thành tế bào và khối màu tím vừa hiện ra một khoảng trống. Khoảng trống ấy chứa gì?', a: 0,
                    o: ['Dung dịch NaCl từ bên ngoài thấm qua thành tế bào', 'Không khí', 'Dịch màu tím chảy ra từ không bào', 'Không chứa gì cả'],
                    whys: ['', 'Mảnh biểu bì ngập trong dung dịch dưới lamen nên không khí không vào được. Nếu là bọt khí, em sẽ thấy viền đen dày như ở bài quan sát vảy hành.', 'Khoảng trống này không có màu tím: sắc tố vẫn nằm gọn trong khối đã co lại.', 'Thành tế bào cho nước và các chất tan nhỏ như NaCl đi qua dễ dàng, nên dung dịch bên ngoài tràn vào ngay chỗ màng vừa rời ra.'],
                    e: 'Thành tế bào không cản nước và các chất tan nhỏ. Màng sinh chất thì giữ muối lại bên ngoài, nên dung dịch NaCl lấp đầy khoảng giữa thành và màng.'
                  }, '🔎 Quan sát', () => { env.obs('Khoảng trống giữa thành và khối màu tím', 'Chứa dung dịch NaCl thấm qua thành tế bào'); next(); });
                }
              },
              {
                run(next) {
                  env.say('Ghi điều em thấy vào bảng ở khung bên phải'); env.hint('Chọn từng ô rồi bấm «Kiểm tra»');
                  K.form(api, env, {
                    title: 'Tế bào trong NaCl 10% · sau 5 phút', head: ['Đặc điểm', 'Em thấy'], rows: [
                      ['Khối màu tím', { pick: ['Áp sát thành', 'Tách khỏi thành', 'Phồng to hơn'], a: 1 }],
                      ['Thành tế bào', { pick: ['Giữ nguyên hình', 'Co lại theo', 'Bị vỡ'], a: 0 }],
                      ['Khí khổng', { pick: ['Đang mở', 'Đã đóng'], a: 1 }]],
                    why: r => ['Em so khối màu tím với đường viền của tế bào: chúng còn khít nhau không?', 'Em nhìn đường viền của từng tế bào: nó có đổi hình so với ảnh 1 không?', 'Em nhìn giữa hai tế bào khí khổng: khe sáng còn không?'][r]
                  }, (vals, card) => api.wait(0.9, () => { card.remove(); env.obs('Tế bào trong NaCl 10% sau 5 phút', 'Khối màu tím co lại, tách khỏi thành · thành tế bào giữ nguyên hình dạng · khí khổng đóng'); next(); }));
                }
              },
              { run(next) { env.card({ kicker: '💧 Co nguyên sinh', text: 'Dung dịch NaCl 10% có nồng độ chất tan cao hơn dịch tế bào. Nước từ không bào thấm qua màng ra ngoài, không bào nhỏ lại và kéo màng sinh chất rời khỏi thành tế bào. Hiện tượng này gọi là co nguyên sinh.', sub: 'Lúc đầu màng chỉ tách khỏi thành ở vài chỗ, về sau cả khối nguyên sinh chất bo tròn lại. Sắc tố tím bị dồn vào một thể tích nhỏ hơn nên trông đậm hơn.', btn: 'Đã hiểu ➜' }, next); } }
            ]), () => env.finish('Em đã theo dõi và chụp ảnh các tế bào co nguyên sinh'));
        }
      },
      {
        n: 'Phản co nguyên sinh', short: 'Phản co', label: 'Phần 4/5 · Trở lại nước cất', say: 'Em chọn lúc nhỏ nước cất', hint: 'Chọn một cách làm ở bảng bên phải',
        custom(api, g, env) {
          const spec = tlSpec(env), tg = tlAt(spec); spec.st.p = 1; spec.st.pore = 0;
          const T = irrigScene(api, g, env, { spec, x: tg.x, y: tg.y, first: 'field', shelf: [{ id: 'nuoc', kind: 'bottle', n: 'Nước cất' }, { id: 'giay', kind: 'blot', n: 'Giấy thấm' }] });
          const WATER = 'rgba(150,210,245,.5)';
          K.steps(api, env, [
            {
              ask: {
                n: 'Lúc nhỏ nước cất', q: 'Khi nào em nhỏ nước cất để các tế bào phản co nguyên sinh?', o: [
                  { t: 'Nhỏ ngay bây giờ', ok: true, good: 'Tế bào vừa co nguyên sinh vẫn còn sống, màng sinh chất còn nguyên vẹn, nên nước thấm trở lại được.', goodSub: 'Em cũng làm hai lượt liên tiếp để nước cất thay hết dung dịch muối dưới lamen.' },
                  { t: 'Để tiêu bản trong NaCl 10% thật lâu rồi mới nhỏ', bad: 'Nhỏ nước cất mà khối màu tím vẫn co, không nở lại: tế bào ngâm quá lâu trong dung dịch muối đặc đã chết. Chỉ tế bào còn sống mới phản co nguyên sinh.', sub: 'Thấy co nguyên sinh rõ là nhỏ nước cất ngay.', pic: () => SC.stillImg(NL.spec.thailai({ seed: 11, p: 1, pore: 0 }), { obj: 40, x: tg.x, y: tg.y, px: 300 }, 150) }]
              }
            },
            T.open()
          ].concat(
            T.irrigate('nuoc', WATER, 'Kéo lọ nước cất tới cạnh phải của lamen để nhỏ một giọt', 'Kéo giấy thấm áp vào cạnh trái của lamen để hút nước cất chảy qua', () => { spec.live = true; }),
            T.irrigate('nuoc', WATER, 'Lượt hai: nhỏ thêm một giọt nước cất ở cạnh phải của lamen', 'Lượt hai: áp giấy thấm vào cạnh trái của lamen lần nữa'),
            [
              { wait: { label: 'Trong nước cất', total: 600, unit: 'phút', ms: 9500, at: [690, 508], say: 'Theo dõi các tế bào trong 10 phút (đồng hồ đang tua nhanh)', tick(k) { spec.st.p = Math.pow(1 - k, 1.7); spec.st.pore = Math.max(0, Math.min(1, (k - 0.4) / 0.55)); } } },
              { run(next) { spec.st.p = 0; spec.st.pore = 1; spec.live = false; T.V.redraw(); next(); } },
              T.shot(3, 'tế bào trở lại nước cất sau 10 phút'),
              T.zoom(),
              {
                run(next) {
                  env.say('Ghi điều em thấy vào bảng ở khung bên phải'); env.hint('Chọn từng ô rồi bấm «Kiểm tra»');
                  K.form(api, env, {
                    title: 'Tế bào trở lại nước cất · sau 10 phút', head: ['Đặc điểm', 'Em thấy'], rows: [
                      ['Khối màu tím', { pick: ['Vẫn tách khỏi thành', 'Áp sát thành lại', 'Co nhỏ thêm'], a: 1 }],
                      ['Khí khổng', { pick: ['Mở trở lại', 'Vẫn đóng'], a: 0 }]],
                    why: r => ['Em so khối màu tím với đường viền của tế bào: khoảng trống ở ảnh 2 còn không?', 'Em nhìn giữa hai tế bào khí khổng: khe sáng đã hiện lại chưa?'][r]
                  }, (vals, card) => api.wait(0.9, () => { card.remove(); env.obs('Tế bào trở lại nước cất sau 10 phút', 'Khối màu tím nở ra, áp sát thành trở lại · khí khổng mở lại'); next(); }));
                }
              }
            ]), () => env.finish('Em đã theo dõi và chụp ảnh các tế bào phản co nguyên sinh'));
        }
      },
      {
        n: 'So sánh ba ảnh', short: 'So sánh', label: 'Phần 5/5 · So sánh', say: 'Em xem ba ảnh vừa chụp rồi trả lời câu hỏi', hint: 'Trả lời câu hỏi ở khung bên phải',
        custom(api, g, env) {
          const tg = tlAt(tlSpec(env)), shots = env.store.tlShots || {}, ph = env.PH() > 1;
          env.title(350, 44);
          const STATE = [{ p: 0, pore: 1 }, { p: 1, pore: 0 }, { p: 0, pore: 1 }], X = [118, 350, 582], sk = [], lab = [];
          const CAP = [['Ảnh 1 · lúc đầu', 'trong nước cất'], ['Ảnh 2 · sau 5 phút', 'trong NaCl 10%'], ['Ảnh 3 · sau 10 phút', 'trở lại nước cất']];
          const y1 = 290, y2 = y1 + fs(15) + 4, ys = y2 + 86, yl = ys + 72 + fs(13.5);
          STATE.forEach((q, i) => {
            let url = shots[i + 1] || ''; if (!url) { try { url = SC.still(NL.spec.thailai({ seed: 11, p: q.p, pore: q.pore }), { obj: 40, x: tg.x, y: tg.y, px: 300 }).toDataURL('image/png'); } catch (e) { /* không có ảnh thì vẫn làm tiếp được */ } }
            if (url) api.el('image', { href: url, x: X[i] - 103, y: 58, width: 206, height: 206 }, g); else api.el('circle', { cx: X[i], cy: 161, r: 100, fill: '#DDD6E0', stroke: '#1B2026', 'stroke-width': 5 }, g);
            api.text(g, X[i], y1, CAP[i][0], fs(15), INK, 800); api.text(g, X[i], y2, CAP[i][1], fs(14), '#4A6A8A', 800);
            if (i) { const w = api.g(g, X[i], ys); w._extra = ' scale(1.2)'; api.place(w); sk[i] = cellSketch(api, w, 0, 0, i === 1 ? 1 : 0); lab[i] = api.text(g, X[i], yl, '', fs(13.5), '#0D47A1', 800); }
          });
          [0, 1].forEach(i => { const x = (X[i] + X[i + 1]) / 2; api.el('polygon', { points: `${x - 8},150 ${x + 8},161 ${x - 8},172`, fill: '#8A9AAA' }, g); });
          env.fit([0, 16, 700, yl + 12], 'panel');
          const cw = ph ? 206 : 172, chh = ph ? 48 : 40;
          const chip = (y, t) => env.item(X[0], y, q => { api.el('rect', { x: -cw / 2, y: -chh / 2, width: cw, height: chh, rx: chh / 2, fill: '#E3F2FD', stroke: '#1E88E5', 'stroke-width': 2.5 }, q); api.text(q, 0, fs(15.5) * 0.36, t, fs(15.5), '#0D47A1', 800); }, 1);
          const cOut = chip(ys - chh / 2 - 4, '💧 Nước đi ra'), cIn = chip(ys + chh / 2 + 4, '💧 Nước đi vào');
          const dropOn = (i, t) => (next, d) => { d.style.display = 'none'; sk[i].show(); lab[i].textContent = t; NL.audio.play('pop'); api.wait(0.5, next); };
          const Q = (q, o, whys, e, obs) => ({ run(next) { env.say('Em xem ba ảnh rồi trả lời câu hỏi'); env.hint('Trả lời câu hỏi ở khung bên phải'); env.ask({ q, a: 0, o, whys, e }, '🔎 So sánh', () => { env.obs(obs[0], obs[1]); next(); }); } });
          K.steps(api, env, [
            Q('Từ ảnh 1 sang ảnh 2, khối màu tím nhỏ lại. Nước đã đi theo chiều nào?', ['Từ trong tế bào ra dung dịch NaCl', 'Từ dung dịch NaCl vào trong tế bào', 'Nước không di chuyển, chỉ có muối đi vào'],
              ['', 'Nếu nước đi vào thì không bào phải phồng lên. Ở ảnh 2, khối màu tím nhỏ lại.', 'Màng sinh chất giữ muối ở bên ngoài. Khối màu tím nhỏ lại vì chính nước đã rời khỏi không bào.'], 'Nước thấm từ nơi có nồng độ chất tan thấp (dịch tế bào) sang nơi có nồng độ chất tan cao (dung dịch NaCl 10%).', ['Từ ảnh 1 sang ảnh 2', 'Nước đi từ trong tế bào ra ngoài']),
            { drag: cOut, to: [X[1], ys], r: 100, say: 'Kéo thẻ «Nước đi ra» vào hình tế bào ở dưới ảnh 2', run: dropOn(1, 'Nước đi ra khỏi tế bào') },
            Q('Từ ảnh 2 sang ảnh 3, khối màu tím nở ra như cũ. Nước đã đi theo chiều nào?', ['Từ nước cất vào trong tế bào', 'Từ trong tế bào ra nước cất', 'Nước không di chuyển, chỉ có muối đi ra'],
              ['', 'Nếu nước tiếp tục đi ra thì khối màu tím phải co thêm. Ở ảnh 3, nó nở ra áp sát thành.', 'Khối màu tím to lên được là nhờ nước đi vào không bào.'], 'Nước cất gần như không có chất tan, nên nước thấm từ ngoài vào không bào.', ['Từ ảnh 2 sang ảnh 3', 'Nước đi từ ngoài vào trong tế bào']),
            { drag: cIn, to: [X[2], ys], r: 100, say: 'Kéo thẻ «Nước đi vào» vào hình tế bào ở dưới ảnh 3', run: dropOn(2, 'Nước đi vào tế bào') },
            {
              run(next) {
                env.say('Điền bảng tổng kết ở khung bên phải'); env.hint('Chọn từng ô rồi bấm «Kiểm tra»');
                K.form(api, env, {
                  title: 'Tổng kết ba ảnh', head: ['Câu hỏi', 'Em ghi'], rows: [
                    ['NaCl 10% so với dịch tế bào', { pick: ['Nhược trương', 'Đẳng trương', 'Ưu trương'], a: 2 }],
                    ['Nước cất so với dịch tế bào', { pick: ['Nhược trương', 'Đẳng trương', 'Ưu trương'], a: 0 }],
                    ['Khí khổng ở ảnh 2', { pick: ['Mở', 'Đóng'], a: 1 }],
                    ['Khí khổng ở ảnh 1 và ảnh 3', { pick: ['Mở', 'Đóng'], a: 0 }]],
                  why: r => ['Dung dịch có nồng độ chất tan cao hơn dịch tế bào gọi là ưu trương; thấp hơn gọi là nhược trương.', 'Nước cất gần như không có chất tan. So với dịch tế bào, nồng độ chất tan của nó cao hơn hay thấp hơn?', 'Em nhìn ảnh 2: giữa hai tế bào khí khổng còn khe sáng không?', 'Em nhìn ảnh 1 và ảnh 3: giữa hai tế bào khí khổng có khe sáng không?'][r]
                }, (vals, card) => api.wait(0.9, () => { card.remove(); env.obs('Môi trường và khí khổng', 'NaCl 10% ưu trương: khí khổng đóng · nước cất nhược trương: khí khổng mở'); next(); }));
              }
            },
            {
              run(next) {
                env.say('Từ cả bài, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                const f = {
                  q: 'Từ ba ảnh, phát biểu nào đúng về tế bào biểu bì lá thài lài tía?', a: 0,
                  o: ['Trong NaCl 10% tế bào mất nước nên co nguyên sinh; trở lại nước cất, tế bào hút nước và trở về như cũ', 'Muối đi vào không bào làm khối nguyên sinh chất co lại', 'Thành tế bào co lại khi gặp dung dịch muối', 'Tế bào đã co nguyên sinh thì không bao giờ trở lại như cũ'],
                  whys: ['', 'Màng sinh chất giữ muối ở bên ngoài. Khối màu tím nhỏ lại vì nước đi ra, không phải vì muối đi vào.', 'Em so ảnh 1 với ảnh 2: đường viền của từng tế bào vẫn nguyên hình, chỉ khối màu tím bên trong co lại.', 'Ảnh 3 cho thấy điều ngược lại: nhỏ nước cất thì khối màu tím nở ra áp sát thành như ở ảnh 1.'],
                  e: 'Co nguyên sinh và phản co nguyên sinh đều do nước thấm qua màng theo chênh lệch nồng độ chất tan.'
                };
                env.ask(f, '🧠 Kết luận', () => { env.concl(f.o[0]); next(); });
              }
            },
            { run(next) { env.card({ kicker: '🥗 Trở lại đĩa rau trộn muối', text: 'Muối rắc lên rau tan thành một lớp dung dịch rất đặc trên mặt lá. Nước từ các tế bào rau thấm ra ngoài như em vừa thấy dưới kính: tế bào mất nước nên rau mềm oặt, còn nước thì đọng dưới đáy đĩa.', sub: 'Chỉ tế bào còn sống mới co và phản co nguyên sinh, vì màng của tế bào chết không còn giữ được chất tan. Người ta dùng hai hiện tượng này để biết một tế bào thực vật còn sống hay đã chết.', btn: 'Đã hiểu ➜' }, next); } }
          ], () => env.finish('Em đã so sánh xong ba trạng thái của tế bào'));
        }
      }
    ]
  });

  // =====================================================================================================
  // CÂU HỎI ÔN (mỗi bài 10 câu, web rút 4 câu mỗi lần)
  // =====================================================================================================
  NL.QUIZ = NL.QUIZ || {};
  NL.QUIZ.TB21 = [
    { q: 'Co nguyên sinh ở tế bào thực vật là hiện tượng gì?', o: ['Khối nguyên sinh chất co lại, tách khỏi thành tế bào vì tế bào mất nước', 'Thành tế bào co lại vì tế bào mất nước', 'Tế bào phồng to rồi vỡ vì hút quá nhiều nước', 'Nhân tế bào co lại vì gặp dung dịch muối'], a: 0, e: 'Khi tế bào thực vật mất nước, không bào nhỏ lại và màng sinh chất rời khỏi thành tế bào. Thành tế bào cứng nên vẫn giữ nguyên hình dạng.', h: 'Em nhớ lại ảnh chụp tế bào trong dung dịch muối: phần nào đổi hình, phần nào giữ nguyên?' },
    { q: 'Đặt tế bào biểu bì lá thài lài tía vào dung dịch NaCl 10% thì nước di chuyển theo chiều nào?', o: ['Từ trong tế bào ra dung dịch', 'Từ dung dịch vào trong tế bào', 'Nước không di chuyển', 'Vào và ra với lượng bằng nhau'], a: 0, e: 'Dung dịch NaCl 10% có nồng độ chất tan cao hơn dịch tế bào, nên nước thấm từ trong tế bào ra ngoài.', h: 'Nước thấm qua màng về phía có nồng độ chất tan cao hơn.' },
    { q: 'So với dịch tế bào biểu bì lá thài lài tía, dung dịch NaCl 10% là môi trường gì?', o: ['Ưu trương', 'Nhược trương', 'Đẳng trương', 'Bão hoà'], a: 0, e: 'Môi trường có nồng độ chất tan cao hơn dịch tế bào gọi là ưu trương. Tế bào đặt trong môi trường ưu trương bị mất nước.', h: 'Tế bào đặt trong dung dịch này bị mất nước. Môi trường nào làm tế bào mất nước?' },
    { q: 'Muốn tế bào đang co nguyên sinh trở lại như cũ thì thay dung dịch muối bằng chất lỏng nào?', o: ['Nước cất', 'Dung dịch NaCl đặc hơn', 'Dung dịch đường đặc', 'Cồn 90°'], a: 0, e: 'Nước cất là môi trường nhược trương: nước thấm vào không bào, khối nguyên sinh chất nở ra áp sát thành tế bào. Hiện tượng này gọi là phản co nguyên sinh.', h: 'Cần một môi trường có nồng độ chất tan thấp hơn dịch tế bào.' },
    { q: 'Khi tế bào biểu bì co nguyên sinh, khoảng trống giữa thành tế bào và màng sinh chất chứa gì?', o: ['Dung dịch bên ngoài thấm qua thành tế bào', 'Không khí', 'Dịch chảy ra từ không bào', 'Không chứa gì'], a: 0, e: 'Thành tế bào cho nước và các chất tan nhỏ đi qua, còn màng sinh chất giữ chất tan lại. Vì vậy dung dịch bên ngoài lấp đầy khoảng giữa thành và màng.', h: 'Thành tế bào có cản được nước muối không?' },
    { q: 'Vì sao biểu bì mặt dưới lá thài lài tía thuận lợi cho việc quan sát co nguyên sinh?', o: ['Vì tế bào có sẵn màu tím và mặt này có khí khổng', 'Vì tế bào ở đây không có thành tế bào', 'Vì tế bào ở đây đã chết sẵn', 'Vì mặt dưới lá không chứa nước'], a: 0, e: 'Sắc tố tím trong không bào giúp thấy rõ khối nguyên sinh chất co lại mà không cần nhuộm. Mặt dưới lá còn có khí khổng để theo dõi sự đóng, mở.', h: 'Em nhớ lại màu của tế bào và các cấu trúc đã gắn nhãn ở vật kính 40×.' },
    { q: 'Khí khổng của lá thài lài tía thay đổi thế nào khi tế bào co nguyên sinh?', o: ['Đóng lại', 'Mở rộng hơn', 'Không thay đổi', 'Biến mất'], a: 0, e: 'Trong dung dịch NaCl 10%, tế bào khí khổng mất nước nên lỗ khí khép lại. Khi tế bào hút nước trở lại trong nước cất, lỗ khí mở ra.', h: 'Em so khe sáng giữa hai tế bào khí khổng ở ảnh trong nước cất và ảnh trong dung dịch muối.' },
    { q: 'Vì sao khi thay dung dịch dưới lamen, người ta nhỏ dung dịch ở một cạnh và đặt giấy thấm ở cạnh đối diện?', o: ['Để dung dịch mới chảy qua dưới lamen mà mẫu không bị xê dịch', 'Để làm khô tiêu bản', 'Để giấy thấm lau sạch mặt lamen', 'Để dung dịch không chạm vào tế bào'], a: 0, e: 'Giấy thấm hút dung dịch cũ ở một phía và kéo dung dịch mới từ phía kia chảy qua. Lamen và mẫu nằm yên, nên theo dõi được đúng những tế bào đang soi.', h: 'Nếu nhấc lamen lên để nhỏ dung dịch thì mảnh biểu bì sẽ ra sao?' },
    { q: 'Tế bào thực vật đã chết có co nguyên sinh khi đặt vào dung dịch muối đặc không?', o: ['Không, vì màng của tế bào chết không còn giữ được chất tan', 'Có, giống hệt tế bào còn sống', 'Có, vì thành tế bào vẫn còn', 'Có, nhưng chỉ ở tế bào có màu'], a: 0, e: 'Co nguyên sinh cần một màng sinh chất còn nguyên vẹn, cho nước qua nhưng giữ chất tan lại. Màng của tế bào chết để mọi chất đi qua, nên tế bào chết không co nguyên sinh.', h: 'Co nguyên sinh xảy ra nhờ màng sinh chất giữ muối ở bên ngoài.' },
    { q: 'Trong lúc khối nguyên sinh chất co lại, thành của tế bào biểu bì thay đổi thế nào?', o: ['Giữ nguyên hình dạng', 'Co lại theo khối nguyên sinh chất', 'Dày lên gấp đôi', 'Tan vào dung dịch'], a: 0, e: 'Thành tế bào cứng nên không co theo. Nhờ vậy mới thấy khoảng trống giữa thành tế bào và khối nguyên sinh chất.', h: 'Em nhớ lại đường viền của từng tế bào ở ảnh trong dung dịch muối.' }
  ];
})();
