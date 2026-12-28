// Lab Tế bào học · Khu 2 «Trao đổi chất và chuyển hoá năng lượng». Gói này chỉ nạp khi học sinh mở một bài của khu (khai trong js/labs/manifest.js).
// Dựng theo bản kịch bản «Nhà Láp – Kịch bản thí nghiệm và mô hình 3D của 7 lab tầng Sinh học», tab «TN · Tế bào học», kèm «Ghi chú khi dựng (29/12/2026)» ở đầu Khu 2.
// Nguồn của từng bài và mức đã đọc: sổ nguồn Khu 2 của Lab Tế bào học trong Project.
(function () {
  const K = NL.bk, SC = NL.scope, A = NL.art, fs = NL.hs.fs, vn = NL.hs.vn, shuffle = NL.hs.shuffle;
  // cảnh làm tiêu bản, cảnh soi kính, cảnh đo, cảnh phóng to: dùng chung, nằm ở js/lab-scenes.js
  const { waitSharp, autoFocus, SHELF_AT, prepScene, scopeScene, measureScene, measureSteps, meanStep, plainSlide, formStep, zoomScene, snapPng, stage, INK } = NL.scn;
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
  // TB22 · TÍNH THẤM CHỌN LỌC CỦA MÀNG TẾ BÀO
  // Nguồn. SGK Sinh học 10 Cánh Diều, trang 60 (qua bản chép của VietJack, mở lại 29/12/2026): mầm giá đỗ dài khoảng 3–4 cm; ngâm một nửa số mầm trong nước sôi
  //   khoảng 5 phút; cho một mầm sống và một mầm đã ngâm nước sôi vào xanh methylene 0,5% khoảng 10 phút; dùng panh gắp ra, rửa sạch bằng nước cất; cắt 2–3 lát mỏng
  //   (dưới 0,5 mm) từ mỗi mầm, nhỏ nước, đậy lamen; soi vật kính 10× rồi 40×. Kết quả: tế bào của mầm đã ngâm nước sôi bị nhuộm màu xanh methylene, tế bào của mầm
  //   không ngâm nước sôi hầu như không bị nhuộm màu. Giải thích của trang: tế bào đã chết nên màng sinh chất mất tính thấm chọn lọc, xanh methylene khuếch tán vào;
  //   tế bào sống còn tính thấm chọn lọc nên thuốc nhuộm không vào. Kết luận: màng tế bào sống có tính thấm chọn lọc.
  //   Phần mở rộng về nấm men: trang «Methylene Blue Staining» của Khoa Trồng nho và Làm rượu vang, Đại học California, Davis (mở 29/12/2026): tế bào nấm men khoẻ
  //   làm thuốc nhuộm mất màu vì enzyme của tế bào khử xanh methylene; tế bào chết thì không. Franke và cs. 2020, BioTechniques 68(1): 7–13 (mới thấy đoạn trích
  //   của phần mở đầu): xanh methylene thuộc nhóm thuốc nhuộm báo tế bào sống qua một hoạt động chuyển hoá, khác nhóm thuốc nhuộm bị màng chặn như trypan blue.
  // HÌNH VẼ, SỐ MINH HOẠ: lát cắt (js/lab-spec.js, sprout); màu của cả mầm khi nhìn bằng mắt thường; mầm vẽ dài 3,5 cm trên thước.
  // =====================================================================================================
  const GD = { LIVE: '#F3EED8', BOILED: '#EFE7C6', BLUE: '#6C8FD2', COT: '#DAD27C', COTB: '#8FA9C4', DYE: 'rgba(44,92,200,.62)', WATER: 'rgba(150,210,245,.5)' };
  // trộn hai màu dạng '#rrggbb' theo tỉ lệ k (0..1), trả về '#rrggbb'
  const gdMix = (a, b, k) => { const h = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (B[i] - v) * k))).toString(16).padStart(2, '0')).join(''); };
  // mầm giá đỗ nằm ngang, dài L đơn vị (thân mầm trắng ngà, hai lá mầm ở đầu phải, rễ ở đầu trái). Trả về { g, set(màu thân) }
  function gdSprout(api, parent, x, y, o) {
    o = o || {}; const L = o.L || 150, s = api.g(parent, x, y), e = (t, a) => api.el(t, a, s);
    if (o.rot || o.sc) { s._extra = (o.rot ? ` rotate(${o.rot})` : '') + (o.sc ? ` scale(${o.sc})` : ''); api.place(s); }
    const d = `M${-L / 2} 4 Q${-L * 0.2} -10 ${L * 0.12} -2 Q${L * 0.34} 6 ${L / 2 - 16} -6`;
    e('path', { d: `M${-L / 2} 4 q-13 7 -25 1`, fill: 'none', stroke: '#D8CFAE', 'stroke-width': 4.5, 'stroke-linecap': 'round' });
    e('path', { d, fill: 'none', stroke: 'rgba(120,108,66,.6)', 'stroke-width': 16, 'stroke-linecap': 'round' });
    const body = e('path', { d, fill: 'none', stroke: o.col || GD.LIVE, 'stroke-width': 13, 'stroke-linecap': 'round' });
    e('path', { d: `M${-L / 2 + 6} 1 Q${-L * 0.2} -13 ${L * 0.12} -5`, fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
    const cot = [e('ellipse', { cx: L / 2 - 8, cy: -14, rx: 14, ry: 8, fill: o.cot || '#DAD27C', stroke: '#9C9440', 'stroke-width': 1.8, transform: `rotate(-28 ${L / 2 - 8} -14)` }), e('ellipse', { cx: L / 2 - 2, cy: -1, rx: 14, ry: 8, fill: o.cot || '#CFC86E', stroke: '#9C9440', 'stroke-width': 1.8, transform: `rotate(18 ${L / 2 - 2} -1)` })];
    return { g: s, set(col, cc) { body.setAttribute('stroke', col); if (cc) cot.forEach(q => q.setAttribute('fill', cc)); } };
  }
  // cốc nước sôi (hơi nước bốc lên). put(true): hiện mầm đang ngâm trong cốc
  function gdBeaker(api, parent, x, y) {
    const s = api.g(parent, x, y), e = (t, a, p) => api.el(t, a, p || s);
    e('ellipse', { cx: 4, cy: 74, rx: 82, ry: 10, fill: 'rgba(60,50,30,.13)' });
    ['M-26 -84 q-12 -14 0 -27 q12 -13 0 -26', 'M2 -88 q-12 -14 0 -27 q12 -13 0 -26', 'M30 -84 q-12 -14 0 -27 q12 -13 0 -26'].forEach(d => e('path', { d, fill: 'none', stroke: '#B4C2CF', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: .75 }));
    e('path', { d: 'M-64 -72 L-64 58 Q-64 70 -52 70 L52 70 Q64 70 64 58 L64 -72', fill: 'rgba(222,240,252,.5)', stroke: '#7FA6C4', 'stroke-width': 3.2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-61 -38 L-61 57 Q-61 67 -51 67 L51 67 Q61 67 61 57 L61 -38 Z', fill: 'rgba(140,200,240,.5)' });
    e('ellipse', { cx: 0, cy: -38, rx: 61, ry: 7, fill: 'rgba(190,225,250,.75)', stroke: 'rgba(110,165,205,.7)', 'stroke-width': 1.5 });
    const inside = api.g(s, 0, 0); inside.style.display = 'none';
    const sp = gdSprout(api, inside, 0, 22, { L: 104, rot: -28 });
    e('ellipse', { cx: 0, cy: -72, rx: 64, ry: 8, fill: 'none', stroke: '#7FA6C4', 'stroke-width': 3 });
    [[-40, 20], [-40, -4], [-40, 44]].forEach(q => e('line', { x1: q[0] - 8, y1: q[1], x2: q[0] + 6, y2: q[1], stroke: 'rgba(110,165,205,.8)', 'stroke-width': 2 }));
    api.text(s, 0, 100, 'Cốc nước sôi', fs(15), INK, 800);
    return { g: s, mouth: [x, y - 86], put(on) { inside.style.display = on ? '' : 'none'; }, cook(k) { sp.set(gdMix(GD.LIVE, GD.BOILED, k)); } };
  }
  // đĩa đồng hồ có nhãn. fill(màu): đổ dung dịch vào đĩa
  function gdDish(api, parent, x, y, label, sc) {
    const s = api.g(parent, x, y), e = (t, a) => api.el(t, a, s); sc = sc || 1;
    if (sc !== 1) { s._extra = ` scale(${sc})`; api.place(s); }
    e('ellipse', { cx: 3, cy: 11, rx: 112, ry: 27, fill: 'rgba(60,50,30,.12)' });
    e('ellipse', { cx: 0, cy: 0, rx: 106, ry: 29, fill: 'rgba(226,241,252,.7)', stroke: '#7FA6C4', 'stroke-width': 3 });
    const liq = e('ellipse', { cx: 0, cy: 2, rx: 88, ry: 21, fill: 'rgba(0,0,0,0)' });
    e('path', { d: 'M-88 -8 Q-40 -24 30 -22', fill: 'none', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 3, 'stroke-linecap': 'round' });
    String(label).split('|').forEach((ln, k) => api.text(s, 0, 52 + k * 17, ln, 14.5 * NL.hs.PH() / Math.max(1, sc * 0.9), INK, 800));
    return { g: s, at: [x, y], fill(col) { liq.setAttribute('fill', col); } };
  }
  // bình tia nước cất (vòi chúc sang trái) và dao lam: đồ kéo được
  function gdWash(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -21, y: -16, width: 42, height: 60, rx: 9, fill: 'rgba(238,247,253,.96)', stroke: '#7FA6C4', 'stroke-width': 2.4 });
    e('rect', { x: -17, y: 6, width: 34, height: 34, rx: 6, fill: 'rgba(150,210,245,.62)' });
    e('rect', { x: -12, y: -29, width: 24, height: 14, rx: 3, fill: '#3B8FD6', stroke: '#1F5F9E', 'stroke-width': 2 });
    e('path', { d: 'M0 -29 L0 -43 Q0 -52 -10 -51 L-36 -42', fill: 'none', stroke: '#1F5F9E', 'stroke-width': 4.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  }
  function gdBlade(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -27, y: -16, width: 54, height: 32, rx: 3, fill: '#D9E0E7', stroke: '#6F7C8A', 'stroke-width': 2.2 });
    e('rect', { x: -15, y: -4.5, width: 30, height: 9, rx: 4.5, fill: '#F8F4EA', stroke: '#6F7C8A', 'stroke-width': 1.5 });
    e('line', { x1: -27, y1: 16, x2: 27, y2: 16, stroke: '#2F3A45', 'stroke-width': 2.6 });
  }
  // đặt ngay một đồ kéo được tới điểm (x, y) của cảnh; đưa lên lớp trên cùng
  const gdJump = (api, env, d, x, y) => { const F = env.F; d._hx = x; d._hy = y; api.place(d, F.X(x), F.Y(y)); };
  const gdTop = d => { if (d.parentNode) d.parentNode.appendChild(d); };
  // câu hỏi tại bước ở cảnh đang trải cả màn hình: thu cảnh sang trái trong lúc trả lời rồi trả lại
  const gdAsk = (env, f, kicker, cb) => { env.refit('panel'); env.ask(f, kicker, () => { env.refit('full'); cb(); }); };
  const gdLive = env => (env.store.gdLive = env.store.gdLive || NL.spec.sprout({ seed: 5 }));
  const gdDead = env => (env.store.gdDead = env.store.gdDead || NL.spec.sprout({ seed: 8, dead: true }));
  D({
    id: 'TB22', code: 'TB 2.2', name: 'Tính thấm chọn lọc của màng tế bào', icon: '🌱', grade: 'Sinh học 10 · Trao đổi chất qua màng tế bào (tính thấm chọn lọc của màng)',
    hook: 'Màng sinh chất bao quanh mọi tế bào. Nó để mọi chất đi qua như một tấm lưới thưa, hay biết chọn chất nào được qua?',
    goal: 'Em ngâm một mầm giá đỗ còn sống và một mầm đã ngâm nước sôi vào cùng một thuốc nhuộm, rồi cắt lát soi dưới kính để xem thuốc nhuộm vào được tế bào của mầm nào.',
    predict: { q: 'Ngâm một mầm giá đỗ còn sống và một mầm đã ngâm nước sôi vào xanh methylene trong 10 phút. Em dự đoán tế bào của mầm nào bị nhuộm xanh?', o: ['Chỉ mầm đã ngâm nước sôi', 'Chỉ mầm còn sống', 'Cả hai mầm như nhau', 'Không mầm nào'], a: 0 },
    truth: 'tế bào của mầm đã ngâm nước sôi bị nhuộm xanh; tế bào của mầm còn sống hầu như không bắt màu.',
    param: 'Mầm giá đỗ dài 3–4 cm · nước sôi · xanh methylene 0,5% · nước cất · panh, dao lam, lam kính, lamen · kính hiển vi, vật kính 4×, 10×, 40×',
    conclusion: 'Tế bào của mầm đã ngâm nước sôi bị nhuộm xanh, tế bào của mầm còn sống hầu như không bắt màu. Màng sinh chất của tế bào sống có tính thấm chọn lọc: chỉ cho một số chất đi qua. Khi tế bào chết, màng mất tính thấm chọn lọc nên thuốc nhuộm đi vào.',
    note: 'Mẫu trong thị trường là hình vẽ. Quy trình và kết quả theo SGK Sinh học 10 Cánh Diều: mầm dài 3–4 cm, ngâm nước sôi khoảng 5 phút, xanh methylene 0,5% khoảng 10 phút, rửa bằng nước cất, cắt lát mỏng dưới 0,5 mm, soi ở vật kính 10× rồi 40×. Số minh hoạ: mầm vẽ dài 3,5 cm, lát cắt đường kính khoảng 2 mm, cỡ tế bào, màu của cả mầm khi nhìn bằng mắt thường và nhân bắt màu đậm ở tế bào chết. Phần mở rộng về nấm men theo trang hướng dẫn nhuộm xanh methylene của Đại học California, Davis.',
    tests: [
      {
        n: 'Chuẩn bị hai mầm giá đỗ', short: 'Hai mầm', label: 'Phần 1/5 · Hai mầm', say: 'Em chọn hai mầm giá đỗ để so sánh', hint: 'Chọn một cách làm ở bảng bên phải',
        custom(api, g, env) {
          const ttl = env.title(208, 44);
          const Lg = api.g(g, 0, 0), Rg = api.g(g, 0, 0), cap = (par, x, y, t) => api.text(par, x, y, t, fs(14.5), '#4A6A8A', 800);
          api.el('rect', { x: 40, y: 104, width: 336, height: 246, rx: 14, fill: '#FBF7EA', stroke: '#D9CFAE', 'stroke-width': 3 }, Lg);
          cap(Lg, 208, 94, 'Khay để mầm');
          // thước chia xentimét: 1 cm = 43 đơn vị
          const RX = 133, RY = 312, CM = 43;
          api.el('rect', { x: RX - 10, y: RY - 4, width: CM * 5 + 20, height: 30, rx: 4, fill: '#FFE9A8', stroke: '#C9A545', 'stroke-width': 2 }, Lg);
          for (let i = 0; i <= 50; i++) { const x = RX + i * CM / 10, h = i % 10 === 0 ? 13 : i % 5 === 0 ? 9 : 5; api.el('line', { x1: x, y1: RY - 4, x2: x, y2: RY - 4 + h, stroke: '#6B5310', 'stroke-width': i % 10 === 0 ? 1.8 : 1 }, Lg); }
          for (let i = 0; i <= 5; i++) api.text(Lg, RX + i * CM, RY + 23, String(i), 12 * env.PH(), '#6B5310', 800);
          api.text(Lg, RX + CM * 5 + 26, RY + 23, 'cm', 12 * env.PH(), '#6B5310', 800);
          // đĩa đựng mầm (nhiều mầm dài ngắn khác nhau, vài hạt đỗ khô)
          const pile = api.g(Lg, 208, 446);
          api.el('ellipse', { cx: 0, cy: 6, rx: 124, ry: 46, fill: 'rgba(60,50,30,.12)' }, pile); api.el('ellipse', { cx: 0, cy: 0, rx: 120, ry: 44, fill: '#F7FAFC', stroke: '#9DB4C6', 'stroke-width': 3 }, pile);
          [[-44, -8, 96, 12], [18, 8, 110, -16], [-12, -18, 60, 30], [44, -14, 34, -40], [-52, 14, 104, -6]].forEach(q => gdSprout(api, pile, q[0], q[1], { L: q[2], rot: q[3], sc: 0.72 }));
          [[70, 18], [86, 4], [-88, -6]].forEach(q => api.el('ellipse', { cx: q[0], cy: q[1], rx: 9, ry: 7, fill: '#6F9A4A', stroke: '#3F6426', 'stroke-width': 1.5 }, pile));
          cap(Lg, 208, 514, 'Đĩa mầm giá đỗ');
          const bk = gdBeaker(api, Rg, 572, 252);
          const d1 = gdDish(api, Rg, 832, 196, 'Đĩa «Sống»'), d2 = gdDish(api, Rg, 832, 396, 'Đĩa «Đã ngâm nước sôi»');
          api.el('rect', { x: 512, y: 506, width: 120, height: 9, rx: 4, fill: '#C99A6B' }, Rg);
          env.fit([20, 14, 396, 540], 'panel');
          const fc = env.item(572, 466, q => { K.art.forceps(api, q); K.art.cap(api, q, 'Panh', 66 / 1.22); }, 1.22); fc._rest = [fc._hx, fc._hy];
          const open = stage(api, env, ttl, [Rg, fc], [20, 980], 500);
          const mk = (x, y) => { let ctl; const d = env.item(x, y, q => { ctl = gdSprout(api, q, 0, 0, { L: 150 }); }, 1); d._ctl = ctl; return d; };
          let sA = null, sB = null;
          // panh gắp một mầm (a) đưa tới điểm (x, y) rồi thả; panh về kệ
          const carry = (d, a, x, y, after) => { gdTop(a); gdTop(d); env.move(a, x, y, 640); env.move(d, x + 20, y - 24, 640, () => { NL.audio.play('drop'); if (after) after(); env.move(d, d._rest[0], d._rest[1], 420); }); };
          K.steps(api, env, [
            {
              ask: {
                n: 'Chọn hai mầm', q: 'Em chọn hai mầm giá đỗ thế nào để so sánh?', o: [
                  { t: 'Hai mầm cùng mẻ, dài bằng nhau (3–4 cm)', ok: true, good: 'Hai mầm giống nhau thì điều khác nhau duy nhất sẽ là việc ngâm nước sôi. Khi đó kết quả khác nhau là do tế bào còn sống hay đã chết.' },
                  { t: 'Một mầm dài 4 cm và một mầm mới nhú', bad: 'Hai mầm khác tuổi thì mô đã khác nhau sẵn. Nếu hai lát cắt bắt màu khác nhau, em không biết đó là do nước sôi hay do tuổi của mầm.', sub: 'Chọn hai mầm giống nhau nhất có thể.' },
                  { t: 'Một mầm giá đỗ và một hạt đỗ khô', bad: 'Hạt khô và mầm đang lớn khác nhau quá nhiều: vỏ hạt, lượng nước, loại mô. Kết quả khác nhau sẽ không nói được gì về màng tế bào.', sub: 'Chọn hai mầm giống nhau nhất có thể.' }]
              }
            },
            open,
            { run(next) { env.say('Hai mầm cùng mẻ, dài bằng nhau được đặt lên khay, cạnh thước'); sA = mk(208, 440); sB = mk(208, 446); env.move(sA, 208, 172, 520); env.move(sB, 208, 250, 520, () => { NL.audio.play('pop'); api.wait(0.5, next); }); } },
            { drag: fc, to: [208, 250], r: 86, snap: [228, 226], say: 'Kéo panh tới mầm phía dưới: gắp mầm này thả vào cốc nước sôi', run(next, d) { carry(d, sB, bk.mouth[0], bk.mouth[1] + 8, () => { sB.style.display = 'none'; bk.put(true); api.wait(0.5, next); }); } },
            { wait: { label: 'Ngâm nước sôi', total: 300, unit: 'phút', ms: 6500, at: [572, 84], say: 'Chờ 5 phút cho mầm ngâm trong nước sôi (đồng hồ đang tua nhanh)', tick(k) { bk.cook(k); } } },
            {
              run(next) {
                env.say('Em trả lời câu hỏi về bước vừa làm'); env.hint('Trả lời câu hỏi ở khung bên phải');
                gdAsk(env, {
                  q: 'Ngâm mầm này trong nước sôi 5 phút để làm gì?', a: 0, o: ['Để làm chết các tế bào của mầm', 'Để rửa sạch mầm', 'Để mầm mềm, dễ cắt lát', 'Để thuốc nhuộm tan nhanh hơn'],
                  whys: ['', 'Rửa sạch thì chỉ cần nước thường. Nước sôi làm một việc khác hẳn với các tế bào của mầm.', 'Mầm có mềm đi, nhưng đó không phải mục đích. Bài này cần hai mầm khác nhau ở đúng một điểm: tế bào còn sống hay đã chết.', 'Ở bước này chưa có thuốc nhuộm. Lát nữa cả hai mầm đều ngâm thuốc nhuộm ở nhiệt độ phòng.'],
                  e: 'Nước sôi làm chết các tế bào. Mầm còn lại vẫn sống, nên hai mầm chỉ khác nhau ở đúng điểm này.'
                }, '🔎 Vì sao làm vậy?', () => { env.obs('Mầm ngâm nước sôi 5 phút', 'Các tế bào của mầm này đã chết'); api.wait(0.35, next); });
              }
            },
            {
              drag: fc, to: [572, 196], r: 92, snap: [592, 154], say: 'Kéo panh tới cốc: gắp mầm ra, đặt vào đĩa «Đã ngâm nước sôi»', run(next, d) {
                bk.put(false); sB._ctl.set(GD.BOILED); gdJump(api, env, sB, bk.mouth[0], bk.mouth[1] + 8); sB.style.display = '';
                carry(d, sB, d2.at[0], d2.at[1] - 4, () => api.wait(0.5, next));
              }
            },
            { drag: fc, to: [208, 172], r: 86, snap: [228, 148], say: 'Kéo panh tới mầm còn lại: gắp mầm sống đặt vào đĩa «Sống»', run(next, d) { carry(d, sA, d1.at[0], d1.at[1] - 4, () => api.wait(0.5, next)); } }
          ], () => { env.obs('Hai mầm giá đỗ', 'Cùng mẻ, dài bằng nhau · một mầm để sống, một mầm ngâm nước sôi 5 phút'); env.finish('Hai mầm đã sẵn sàng: một mầm sống, một mầm đã ngâm nước sôi'); });
        }
      },
      {
        n: 'Nhuộm xanh methylene rồi rửa', short: 'Nhuộm và rửa', label: 'Phần 2/5 · Nhuộm', say: 'Em chọn cách ngâm hai mầm vào thuốc nhuộm', hint: 'Chọn một cách làm ở bảng bên phải',
        custom(api, g, env) {
          const ttl = env.title(420, 44);
          const Sg = api.g(g, 0, 0), cap = (x, y, t) => api.text(g, x, y, t, fs(14.5), '#4A6A8A', 800);
          const d1 = gdDish(api, g, 240, 214, 'Đĩa «Sống»', 1.5), d2 = gdDish(api, g, 600, 214, 'Đĩa «Đã ngâm nước sôi»', 1.5);
          // cốc hứng nước rửa và gạch men để mầm đã rửa
          const cup = api.g(g, 150, 452);
          api.el('path', { d: 'M-52 -40 L-46 34 Q-45 42 -37 42 L37 42 Q45 42 46 34 L52 -40', fill: 'rgba(222,240,252,.55)', stroke: '#7FA6C4', 'stroke-width': 3, 'stroke-linejoin': 'round' }, cup);
          const waste = api.el('path', { d: 'M-47 20 L-46 34 Q-45 40 -38 40 L38 40 Q45 40 46 34 L47 20 Z', fill: 'rgba(120,170,230,0)' }, cup);
          cap(150, 520, 'Cốc hứng nước rửa');
          api.el('rect', { x: 300, y: 410, width: 430, height: 96, rx: 10, fill: '#FDFDFB', stroke: '#C9CEC6', 'stroke-width': 3 }, g);
          cap(515, 528, 'Gạch men: chỗ để mầm đã rửa');
          api.text(g, 408, 496, '«Sống»', fs(14), INK, 800); api.text(g, 622, 496, '«Đã ngâm nước sôi»', fs(14), INK, 800);
          [140, 300, 460].forEach(y => api.el('rect', { x: 818, y, width: 124, height: 9, rx: 4, fill: '#C99A6B' }, Sg));
          env.fit([20, 14, 790, 544], 'panel');
          const it = {};
          it.dye = env.item(880, 140 - 54, q => K.art.bottle(api, q, 'Xanh|methylene 0,5%', 'rgba(44,92,200,.85)'), 1.3);
          it.fc = env.item(880, 300 - 40, q => { K.art.forceps(api, q); K.art.cap(api, q, 'Panh', 66 / 1.22); }, 1.22);
          it.wash = env.item(880, 460 - 46, q => { gdWash(api, q); K.art.cap(api, q, 'Bình tia|nước cất', 62 / 1.25); }, 1.25);
          Object.keys(it).forEach(k => { it[k]._rest = [it[k]._hx, it[k]._hy]; });
          const open = stage(api, env, ttl, [Sg, it.dye, it.fc, it.wash], [20, 962], 430);
          const mk = (x, y, col) => { let ctl; const d = env.item(x, y, q => { ctl = gdSprout(api, q, 0, 0, { L: 150, col }); }, 1); d._ctl = ctl; return d; };
          const s1 = mk(240, 208, GD.LIVE), s2 = mk(600, 208, GD.BOILED);
          const IN1 = gdMix(GD.LIVE, '#6F8CD8', 0.5), IN2 = gdMix(GD.BOILED, '#6F8CD8', 0.5), INC = gdMix(GD.COT, '#7F9CCB', 0.5);   // màu mầm nhìn qua lớp thuốc nhuộm
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next);
          const pour = (dish, s, col, say) => ({ drag: it.dye, to: [dish.at[0], dish.at[1] - 90], r: 96, snap: [dish.at[0] + 6, dish.at[1] - 118], say, run(next, d) { A.drop(api, g, dish.at[0], dish.at[1] - 86, dish.at[1] - 6, 'rgba(44,92,200,.9)', () => { dish.fill(GD.DYE); s._ctl.set(col, INC); NL.audio.play('pop'); back(d, next); }); } });
          // rửa một mầm: panh gắp mầm lên giữ trên cốc hứng, bình tia xịt nước cất, rồi đặt mầm lên gạch men
          const HOLD = [150, 362];
          const rinse = (s, dish, name, spot, wet, clean) => [
            { drag: it.fc, to: dish.at, r: 96, snap: [dish.at[0] + 20, dish.at[1] - 30], say: `Kéo panh tới đĩa ${name}: gắp mầm ra, giữ trên cốc hứng`, run(next, d) { s._ctl.set(wet[0], wet[1]); gdTop(s); gdTop(d); env.move(s, HOLD[0], HOLD[1], 620); env.move(d, HOLD[0] + 20, HOLD[1] - 24, 620, () => api.wait(0.2, next)); } },
            {
              drag: it.wash, to: [HOLD[0] + 70, HOLD[1] - 10], r: 96, snap: [HOLD[0] + 112, HOLD[1] - 2], say: `Kéo bình tia tới mầm ${name}: xịt nước cất rửa sạch`, run(next, d) {
                const x0 = HOLD[0] + 112 - 36 * 1.25, y0 = HOLD[1] - 2 - 42 * 1.25, jet = api.el('line', { x1: x0, y1: y0, x2: HOLD[0] + 26, y2: HOLD[1] - 4, stroke: 'rgba(110,180,240,.9)', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': '10 7' }, g);
                A.bubbles(api, g, HOLD[0], HOLD[1] + 14, HOLD[1] + 96, 1100, 9); waste.setAttribute('fill', 'rgba(110,160,235,.45)');
                api.wait(1.2, () => { jet.remove(); s._ctl.set(clean[0], clean[1]); NL.audio.play('pop'); back(d); env.move(s, spot[0], spot[1], 560); env.move(it.fc, spot[0] + 20, spot[1] - 24, 560, () => back(it.fc, next)); });
              }
            }
          ];
          K.steps(api, env, [
            {
              ask: {
                n: 'Cách ngâm hai mầm', q: 'Em ngâm hai mầm vào xanh methylene thế nào?', o: [
                  { t: 'Cùng lượng thuốc nhuộm, cùng 10 phút', ok: true, good: 'Hai mầm được xử lí như nhau thì màu khác nhau chỉ còn do một điều: tế bào còn sống hay đã chết.' },
                  { t: 'Mầm đã ngâm nước sôi ngâm lâu gấp đôi', bad: 'Nếu mầm này xanh hơn, em không biết đó là do tế bào đã chết hay do ngâm lâu hơn.', sub: 'Giữ thời gian ngâm như nhau cho cả hai mầm.' },
                  { t: 'Mầm sống ngâm thuốc nhuộm pha loãng hơn', bad: 'Nếu mầm sống nhạt màu hơn, em không biết đó là do màng tế bào hay do thuốc nhuộm loãng.', sub: 'Dùng cùng một thuốc nhuộm, cùng một lượng cho cả hai mầm.' }]
              }
            },
            open,
            pour(d1, s1, IN1, 'Kéo lọ xanh methylene 0,5% tới đĩa «Sống» để rót thuốc nhuộm ngập mầm'),
            pour(d2, s2, IN2, 'Kéo lọ xanh methylene tới đĩa «Đã ngâm nước sôi»: rót cùng một lượng'),
            { wait: { label: 'Ngâm thuốc nhuộm', total: 600, unit: 'phút', ms: 8000, at: [420, 92], say: 'Chờ 10 phút cho hai mầm ngâm trong thuốc nhuộm (đồng hồ đang tua nhanh)', tick(k) { s2._ctl.set(gdMix(IN2, '#3F62B4', k), gdMix(INC, '#5F82B8', k)); } } },
            {
              ask: {
                n: 'Trước khi cắt lát', q: 'Gắp hai mầm ra khỏi thuốc nhuộm rồi, em làm gì trước khi cắt lát?', o: [
                  { t: 'Rửa sạch cả hai mầm bằng nước cất', ok: true, good: 'Nước cất rửa trôi thuốc nhuộm còn bám ngoài mặt mầm. Màu còn lại sau khi rửa là màu đã vào bên trong tế bào.' },
                  { t: 'Cắt lát ngay, không cần rửa', bad: 'Thuốc nhuộm còn bám ngoài mặt mầm theo lưỡi dao lem vào lát cắt. Lát cắt của mầm nào cũng loang lổ vệt xanh, kể cả mầm sống: không so sánh được.', sub: 'Rửa sạch cả hai mầm rồi mới cắt.', pic: () => SC.stillImg(NL.spec.sprout({ seed: 5, smear: true }), { obj: 10, x: 0, y: 0, px: 300 }, 150) },
                  { t: 'Chỉ rửa mầm đã ngâm nước sôi', bad: 'Hai mầm không còn được xử lí như nhau. Mầm sống chưa rửa sẽ dính thuốc nhuộm vào lát cắt và trông cũng xanh.', sub: 'Rửa cả hai mầm như nhau.' }]
              }
            }
          ].concat(rinse(s1, d1, '«Sống»', [408, 452], ['#C3CEEA', '#C9CC9E'], [GD.LIVE, GD.COT]), rinse(s2, d2, '«Đã ngâm nước sôi»', [622, 452], ['#4466BA', '#6F8FB8'], [GD.BLUE, GD.COTB])),
            () => { env.obs('Nhuộm và rửa', 'Hai mầm ngâm cùng lượng xanh methylene 0,5% trong 10 phút, rồi cùng rửa bằng nước cất'); env.finish('Hai mầm đã nhuộm và rửa xong'); });
        }
      },
      {
        n: 'Cắt lát và làm tiêu bản', short: 'Làm tiêu bản', label: 'Phần 3/5 · Tiêu bản', say: 'Kéo lọ nước cất tới lam kính «Sống» để nhỏ một giọt nước', hint: 'Kéo lọ nước cất đang sáng thả vào phía trên lam kính bên trái',
        custom(api, g, env) {
          env.title(400, 44);
          const el = (t, a) => api.el(t, a, g), cap = (x, y, t) => api.text(g, x, y, t, fs(14.5), '#4A6A8A', 800);
          el('rect', { x: 60, y: 86, width: 660, height: 196, rx: 10, fill: '#FDFDFB', stroke: '#C9CEC6', 'stroke-width': 3 });
          api.text(g, 152, 146, '«Sống»', fs(16), INK, 800); api.text(g, 152, 238, '«Đã ngâm nước sôi»', fs(16), INK, 800);
          gdSprout(api, g, 352, 140, { L: 150, col: GD.LIVE }); gdSprout(api, g, 352, 232, { L: 150, col: GD.BLUE, cot: GD.COTB });
          const S1 = K.art.slide(api, g, 212, 424, 0.86), S2 = K.art.slide(api, g, 588, 424, 0.86);
          api.text(g, 212, 498, 'Lam kính «Sống»', fs(15.5), '#4A6A8A', 800); api.text(g, 588, 498, 'Lam kính «Đã ngâm nước sôi»', fs(15.5), '#4A6A8A', 800);
          [140, 300, 460].forEach(y => el('rect', { x: 818, y, width: 124, height: 9, rx: 4, fill: '#C99A6B' }));
          env.fit([20, 14, 962, 516], 'full');
          const it = {};
          it.water = env.item(880, 140 - 54, q => K.art.bottle(api, q, 'Nước cất', GD.WATER.replace('.5)', '.8)')), 1.3);
          it.blade = env.item(880, 300 - 36, q => { gdBlade(api, q); K.art.cap(api, q, 'Dao lam', 56 / 1.2); }, 1.2);
          it.c1 = env.item(858, 460 - 20, q => { K.art.coverItem(api, q); }, 1.3); it.c2 = env.item(906, 460 - 22, q => { K.art.coverItem(api, q); K.art.cap(api, q, 'Lamen', 46 / 1.3); }, 1.3);
          Object.keys(it).forEach(k => { it[k]._rest = [it[k]._hx, it[k]._hy]; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next);
          const water = (S, say) => ({ drag: it.water, to: [S.center[0], S.center[1] - 70], r: 90, snap: [S.center[0] + 6, S.center[1] - 96], say, run(next, d) { const p = S.P(S.cu, 0); A.drop(api, S.g, p[0], p[1] - 76, p[1] - 4, 'rgba(120,190,240,.9)', () => { S.drop(GD.WATER, 40); NL.audio.play('pop'); back(d, next); }); } });
          const slice = {};
          // dao lam cắt mấy lát mỏng ở giữa thân mầm; một lát thành đồ kéo được
          const cut = (k, y, col, edge, say) => ({
            drag: it.blade, to: [376, y], r: 88, snap: [396, y - 26], say, run(next, d) {
              NL.audio.play('click');
              [0, 1, 2].forEach(i => api.wait(0.22 * (i + 1), () => { api.el('ellipse', { cx: 486 + i * 34, cy: y + 6, rx: 11, ry: 9, fill: col, stroke: edge, 'stroke-width': 1.8 }, g); NL.audio.play('click'); }));
              api.wait(0.95, () => {
                slice[k] = env.item(600, y + 4, q => { api.el('ellipse', { cx: 0, cy: 0, rx: 12, ry: 10, fill: col, stroke: edge, 'stroke-width': 2 }, q); K.art.cap(api, q, 'Lát cắt', 34); }, 1.25);
                back(d, next);
              });
            }
          });
          const put = (k, S, col, edge, say) => ({ drag: () => slice[k], to: S.center, r: 84, say, hint: 'Kéo lát cắt thả vào giọt nước trên lam kính', run(next, d) { d.style.display = 'none'; const p = S.P(S.cu, 0); api.el('ellipse', { cx: p[0], cy: p[1], rx: 13, ry: 7, fill: col, stroke: edge, 'stroke-width': 1.6 }, S.lay); NL.audio.play('pop'); api.wait(0.35, next); } });
          const cover = (S, d, say) => ({ drag: d, to: S.center, r: 84, snap: [S.center[0] + 26, S.center[1] - 34], say, run(next, q) { q.style.display = 'none'; S.cover(800, () => { NL.audio.play('drop'); api.wait(0.4, next); }); } });
          K.steps(api, env, [
            water(S1, 'Kéo lọ nước cất tới lam kính «Sống» để nhỏ một giọt nước'),
            water(S2, 'Kéo lọ nước cất tới lam kính «Đã ngâm nước sôi» để nhỏ một giọt nước'),
            {
              ask: {
                n: 'Độ dày của lát cắt', q: 'Em cắt lát mầm dày chừng nào để soi dưới kính?', o: [
                  { t: 'Thật mỏng, dưới 0,5 mm', ok: true, good: 'Lát càng mỏng thì ánh sáng càng dễ xuyên qua, các lớp tế bào ít chồng lên nhau nên nhìn rõ từng tế bào.' },
                  { t: 'Dày khoảng 3 mm cho dễ cầm', bad: 'Lát dày quá thì ánh sáng không xuyên qua được. Trong thị trường chỉ thấy một khối tối, không phân biệt được tế bào nào.', sub: 'Cắt lát thật mỏng, dưới 0,5 mm.' },
                  { t: 'Để nguyên cả mầm, không cắt', bad: 'Cả mầm quá dày và không trong suốt: ánh sáng của kính không đi qua được, em không thấy các tế bào bên trong.', sub: 'Cắt lát thật mỏng, dưới 0,5 mm.' }]
              }
            },
            cut(1, 140, '#F6F3E2', '#9A9D84', 'Kéo dao lam tới mầm «Sống»: cắt ngang thân mầm vài lát thật mỏng'),
            put(1, S1, '#F6F3E2', '#9A9D84', 'Kéo một lát cắt của mầm «Sống» thả vào giọt nước trên lam kính «Sống»'),
            cut(2, 232, '#7C9BDA', '#3F5E9E', 'Kéo dao lam tới mầm «Đã ngâm nước sôi»: cắt vài lát thật mỏng'),
            put(2, S2, '#7C9BDA', '#3F5E9E', 'Kéo một lát cắt của mầm «Đã ngâm nước sôi» thả vào giọt nước trên lam kính của nó'),
            cover(S1, it.c1, 'Kéo một lamen đậy lên lát cắt ở lam kính «Sống»'),
            cover(S2, it.c2, 'Kéo lamen còn lại đậy lên lát cắt ở lam kính «Đã ngâm nước sôi»')
          ], () => { env.obs('Hai tiêu bản', 'Mỗi mầm một lát cắt mỏng dưới 0,5 mm, nằm trong giọt nước, dưới lamen'); env.finish('Hai tiêu bản đã làm xong'); });
        }
      },
      {
        n: 'Soi hai tiêu bản', short: 'Soi kính', label: 'Phần 4/5 · Soi kính', say: 'Kéo tiêu bản «Sống» đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const live = gdLive(env), dead = gdDead(env);
          const T = scopeScene(api, g, env, { spec: live, objs: [4, 10, 40], startObj: 4, slideDraw: (a, d) => { plainSlide(a, d, 'rgba(240,236,214,.95)'); K.art.cap(a, d, '«Sống»', 36); } }), C = T.C, V = T.V;
          const sl2 = env.item(112, 72, d => { plainSlide(api, d, 'rgba(96,130,210,.9)'); K.art.cap(api, d, '«Đã ngâm nước sôi»', 36); }, 1); sl2.style.display = 'none';
          const shot = (no, name) => ({
            run(next) {
              C.show(false); env.say(`Chạm nút «📷 Chụp ảnh» để lưu lại ảnh ${no}: ${name}`); env.hint('Chạm nút màu cam ở góc trên bên trái');
              env.button('📷 Chụp ảnh', [112, 84], () => { env.store.gdShots = env.store.gdShots || {}; env.store.gdShots[no] = snapPng(V, 300); NL.audio.play('ting'); env.toast(`Đã lưu ảnh ${no}: ${name}`); C.show(true); api.wait(0.5, next); });
            }
          });
          K.steps(api, env, [
            T.place('Kéo tiêu bản «Sống» đặt lên bàn kính, giữa hai kẹp giữ lam'),
            T.focus('Vật kính 4× đang ở vị trí soi. Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ lát cắt'),
            T.obj(10), T.focus(),
            T.obj(40), T.focus(),
            shot(1, 'tế bào của mầm sống'),
            T.obj(4, 'Chạm nút «4×»: về vật kính nhỏ nhất trước khi đổi tiêu bản'),
            { drag: sl2, to: [122, 358], r: 75, say: 'Kéo tiêu bản «Đã ngâm nước sôi» đặt lên bàn kính thay cho tiêu bản cũ', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính', run(next, d) { d.style.display = 'none'; V.set({ spec: dead, x: 0, y: 0, z: V.S.z + (V.S.z > 52 ? -5 : 5) }); NL.audio.play('drop'); C.note('Tiêu bản «Đã ngâm nước sôi» đã nằm trên bàn kính'); api.wait(0.3, next); } },
            T.focus('Kéo thanh «Ốc chỉnh thô» cho lát cắt mới hiện rõ nét'),
            T.obj(10), T.focus(),
            T.obj(40), T.focus(),
            shot(2, 'tế bào của mầm đã ngâm nước sôi')
          ], () => { env.obs('Hai ảnh ở vật kính 40×', 'Đã chụp tế bào của mầm sống và của mầm đã ngâm nước sôi'); env.finish('Em đã soi và chụp ảnh cả hai tiêu bản'); });
        }
      },
      {
        n: 'So sánh hai mầm', short: 'So sánh', label: 'Phần 5/5 · So sánh', say: 'Em xem hai ảnh rồi ghi vào bảng ở khung bên phải', hint: 'Chọn từng ô rồi bấm «Kiểm tra»',
        custom(api, g, env) {
          const shots = env.store.gdShots || {}, X = [176, 524];
          env.title(350, 44);
          const CAP = [['Ảnh 1 · mầm còn sống', 'vật kính 40×'], ['Ảnh 2 · mầm đã ngâm nước sôi', 'vật kính 40×']];
          [gdLive(env), gdDead(env)].forEach((sp, i) => {
            let url = shots[i + 1] || ''; if (!url) { try { url = SC.still(sp, { obj: 40, x: 0, y: 0, px: 300 }).toDataURL('image/png'); } catch (e) { /* không có ảnh thì vẫn làm tiếp được */ } }
            if (url) api.el('image', { href: url, x: X[i] - 152, y: 64, width: 304, height: 304 }, g); else api.el('circle', { cx: X[i], cy: 216, r: 148, fill: '#DDE2EA', stroke: '#1B2026', 'stroke-width': 5 }, g);
            api.text(g, X[i], 394, CAP[i][0], fs(15), INK, 800); api.text(g, X[i], 394 + fs(15) + 3, CAP[i][1], fs(13.5), '#4A6A8A', 800);
          });
          env.fit([0, 16, 700, 394 + fs(15) + 16], 'panel');
          K.steps(api, env, [
            {
              run(next) {
                K.form(api, env, {
                  title: 'So sánh hai mầm', head: ['Điều em thấy', 'Em ghi'], rows: [
                    ['Tế bào của mầm sống', { pick: ['Hầu như không màu', 'Màu xanh'], a: 0 }],
                    ['Tế bào của mầm đã ngâm nước sôi', { pick: ['Hầu như không màu', 'Màu xanh'], a: 1 }],
                    ['Thuốc nhuộm vào tế bào mầm sống', { pick: ['Hầu như không', 'Có'], a: 0 }],
                    ['Thuốc nhuộm vào tế bào mầm đã ngâm nước sôi', { pick: ['Hầu như không', 'Có'], a: 1 }]],
                  why: r => ['Em nhìn ảnh 1: phần bên trong các tế bào có màu xanh không?', 'Em nhìn ảnh 2: phần bên trong các tế bào có màu gì?', 'Tế bào có màu của thuốc nhuộm thì thuốc nhuộm đã vào trong. Tế bào ở ảnh 1 có màu ấy không?', 'Tế bào có màu của thuốc nhuộm thì thuốc nhuộm đã vào trong. Tế bào ở ảnh 2 có màu ấy không?'][r]
                }, (vals, card) => api.wait(0.9, () => { card.remove(); env.obs('Tế bào của mầm sống', 'Hầu như không bắt màu: thuốc nhuộm hầu như không vào'); env.obs('Tế bào của mầm đã ngâm nước sôi', 'Bị nhuộm xanh: thuốc nhuộm đã vào trong tế bào'); next(); }));
              }
            },
            {
              run(next) {
                env.say('Từ cả bài, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                const f = {
                  q: 'Từ hai ảnh, màng sinh chất của tế bào sống khác màng của tế bào đã chết ở điểm nào?', a: 0,
                  o: ['Màng tế bào sống chọn lọc chất đi qua, giữ thuốc nhuộm ở ngoài; màng tế bào chết thì không', 'Màng tế bào sống không cho bất cứ chất nào đi qua', 'Nước sôi làm thủng thành tế bào nên thuốc nhuộm mới vào được', 'Xanh methylene cần nhiệt mới nhuộm được tế bào'],
                  whys: ['', 'Tế bào sống vẫn lấy nước và chất dinh dưỡng qua màng. Màng không chặn mọi chất: nó chọn chất nào được đi qua.', 'Thành tế bào vốn cho nước và các chất tan nhỏ đi qua ở cả hai mầm. Điều khác nhau nằm ở màng sinh chất bên trong thành.', 'Hai mầm ngâm chung một loại thuốc nhuộm ở nhiệt độ phòng. Nhiệt chỉ có ở bước ngâm nước sôi, trước khi nhuộm.'],
                  e: 'Màng sinh chất của tế bào sống có tính thấm chọn lọc. Khi tế bào chết, màng mất tính chất này.'
                };
                env.ask(f, '🧠 Kết luận', () => { env.concl(f.o[0]); next(); });
              }
            },
            { run(next) { env.card({ kicker: '🧫 Màng sinh chất thấm chọn lọc', text: 'Màng sinh chất của tế bào sống có tính thấm chọn lọc: nó chỉ cho một số chất đi qua, nên xanh methylene hầu như không vào được tế bào của mầm sống. Nước sôi làm tế bào chết, màng mất tính thấm chọn lọc: thuốc nhuộm khuếch tán vào và nhuộm xanh tế bào.', sub: 'Mở rộng: ở nấm men còn có thêm một lí do. Enzyme của tế bào nấm men sống khử xanh methylene thành dạng không màu, còn tế bào chết thì giữ màu xanh. Nhờ vậy người ta dùng xanh methylene để biết tế bào nấm men còn sống hay đã chết.', btn: 'Đã hiểu ➜' }, next); } }
          ], () => env.finish('Em đã so sánh xong hai mầm'));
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
  NL.QUIZ.TB22 = [
    { q: 'Tính thấm chọn lọc của màng sinh chất là gì?', o: ['Màng chỉ cho một số chất nhất định đi qua', 'Màng cho mọi chất đi qua như nhau', 'Màng không cho chất nào đi qua', 'Màng chỉ cho nước đi ra, không cho đi vào'], a: 0, e: 'Màng sinh chất của tế bào sống kiểm soát chất ra vào: có chất đi qua được, có chất bị giữ lại.', h: 'Em nhớ lại: thuốc nhuộm có vào được tế bào của mầm giá đỗ còn sống không?' },
    { q: 'Ngâm một mầm giá đỗ còn sống và một mầm đã ngâm nước sôi vào xanh methylene. Tế bào của mầm nào bị nhuộm xanh?', o: ['Mầm đã ngâm nước sôi', 'Mầm còn sống', 'Cả hai mầm như nhau', 'Không mầm nào'], a: 0, e: 'Tế bào của mầm đã ngâm nước sôi bị nhuộm xanh. Tế bào của mầm còn sống hầu như không bắt màu.', h: 'Em nhớ lại hai ảnh chụp ở vật kính 40×.' },
    { q: 'Vì sao xanh methylene vào được tế bào của mầm giá đỗ đã ngâm nước sôi?', o: ['Vì tế bào đã chết, màng mất tính thấm chọn lọc', 'Vì nước sôi làm tế bào to ra', 'Vì nước sôi làm thuốc nhuộm đậm hơn', 'Vì tế bào chín hút nước mạnh hơn'], a: 0, e: 'Nước sôi làm tế bào chết. Màng của tế bào chết không còn chọn lọc chất đi qua, nên thuốc nhuộm khuếch tán vào trong.', h: 'Nước sôi đã làm gì với các tế bào của mầm?' },
    { q: 'Trong thí nghiệm với hai mầm giá đỗ, ngâm một mầm vào nước sôi khoảng 5 phút nhằm mục đích gì?', o: ['Làm chết các tế bào của mầm đó', 'Làm sạch mầm', 'Làm mầm nóng lên để dễ bắt màu', 'Làm mềm mầm để dễ cắt'], a: 0, e: 'Thí nghiệm cần một mầm có tế bào sống và một mầm có tế bào chết để so sánh. Nước sôi làm chết các tế bào.', h: 'Hai mầm cần khác nhau ở đúng một điểm. Điểm đó là gì?' },
    { q: 'Vì sao nên chọn hai mầm giá đỗ cùng mẻ, dài bằng nhau cho thí nghiệm tính thấm chọn lọc?', o: ['Để hai mầm chỉ khác nhau ở việc ngâm nước sôi', 'Để tiết kiệm thuốc nhuộm', 'Để hai lát cắt to bằng nhau cho đẹp', 'Để mầm nào cũng chết'], a: 0, e: 'Hai mầm giống nhau thì kết quả khác nhau chỉ có thể do một nguyên nhân: tế bào còn sống hay đã chết.', h: 'Nếu hai mầm khác tuổi mà bắt màu khác nhau thì em có biết nguyên nhân không?' },
    { q: 'Vì sao phải rửa mầm giá đỗ bằng nước cất sau khi ngâm thuốc nhuộm, trước khi cắt lát?', o: ['Để rửa trôi thuốc nhuộm bám ngoài mặt mầm', 'Để mầm hút thêm nước cho căng', 'Để làm chết các tế bào', 'Để thuốc nhuộm ngấm sâu hơn'], a: 0, e: 'Thuốc nhuộm bám ngoài mặt mầm sẽ lem vào lát cắt. Rửa sạch rồi thì màu còn lại là màu đã vào bên trong tế bào.', h: 'Nếu không rửa, lưỡi dao lam sẽ mang gì vào lát cắt?' },
    { q: 'Vì sao lát cắt mầm giá đỗ phải thật mỏng, dưới 0,5 mm, khi soi kính hiển vi?', o: ['Để ánh sáng xuyên qua và nhìn rõ từng tế bào', 'Để lát cắt nhẹ, không làm vỡ lamen', 'Để thuốc nhuộm trôi hết ra ngoài', 'Để tế bào sống lâu hơn'], a: 0, e: 'Kính hiển vi quang học soi bằng ánh sáng đi xuyên qua mẫu. Lát mỏng thì ánh sáng qua được và các lớp tế bào ít chồng lên nhau.', h: 'Ánh sáng của kính đi từ dưới lên, xuyên qua mẫu.' },
    { q: 'Mầm giá đỗ còn sống ngâm xanh methylene 10 phút rồi rửa sạch. Dưới kính hiển vi, tế bào của nó trông thế nào?', o: ['Hầu như không bắt màu', 'Xanh đậm cả tế bào', 'Xanh giống hệt mầm đã ngâm nước sôi', 'Chuyển sang màu đỏ'], a: 0, e: 'Màng sinh chất của tế bào sống có tính thấm chọn lọc, nên thuốc nhuộm hầu như không vào được bên trong tế bào.', h: 'Em nhớ lại ảnh 1, chụp tế bào của mầm còn sống.' },
    { q: 'Khi so sánh mầm giá đỗ sống với mầm đã ngâm nước sôi, hai mầm phải được ngâm thuốc nhuộm thế nào?', o: ['Cùng loại thuốc nhuộm, cùng lượng, cùng thời gian', 'Mầm đã ngâm nước sôi ngâm lâu hơn', 'Mầm sống dùng thuốc nhuộm loãng hơn', 'Mỗi mầm một loại thuốc nhuộm'], a: 0, e: 'Hai mầm phải được xử lí như nhau. Khi đó màu khác nhau chỉ còn do tế bào sống hay chết.', h: 'Nếu thời gian ngâm khác nhau thì màu khác nhau có thể do đâu?' },
    { q: 'Kết quả nhuộm hai mầm giá đỗ cho thấy điều gì về màng sinh chất của tế bào sống?', o: ['Màng kiểm soát chất đi qua: có tính thấm chọn lọc', 'Màng là lớp vỏ cứng, không chất nào thấm qua', 'Màng chỉ có ở tế bào đã chết', 'Màng để thuốc nhuộm đi qua tự do'], a: 0, e: 'Tế bào sống hầu như không bắt màu, tế bào chết bị nhuộm xanh. Vậy màng của tế bào sống đã giữ thuốc nhuộm ở ngoài: màng có tính thấm chọn lọc.', h: 'Em so màu của tế bào ở hai ảnh rồi nghĩ xem màng nào đã chặn thuốc nhuộm.' }
  ];
})();
