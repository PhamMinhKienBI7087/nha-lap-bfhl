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
            T.focus('Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ mảnh biểu bì màu tím'),
            T.center([tg.x, tg.y], 'Đưa vùng được khoanh trên mảnh biểu bì vào giữa thị trường', 300),
            T.obj(10), T.focus(),
            T.center([tg.x, tg.y], 'Đưa vùng được khoanh vào đúng giữa thị trường để soi kĩ hơn', 80),
            T.obj(40), T.focus(),
            T.label([{ k: 'wall', n: 'Thành tế bào', hint: 'Chạm đúng vào đường viền bao quanh một tế bào' }, { k: 'vacuole', n: 'Khối màu tím', ask: 'khối màu tím bên trong một tế bào', hint: 'Chạm vào vùng màu tím ở giữa một tế bào' }, { k: 'guard', n: 'Tế bào khí khổng', ask: 'một tế bào khí khổng (hình hạt đậu)', hint: 'Tìm hai tế bào hình hạt đậu úp vào nhau rồi chạm vào một trong hai' }, { k: 'pore', n: 'Lỗ khí', ask: 'lỗ khí (khe hở giữa hai tế bào khí khổng)', hint: 'Chạm vào khe sáng nằm giữa hai tế bào khí khổng' }], {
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
          const RX = 133, RY = 304, CM = 43;
          api.el('rect', { x: RX - 12, y: RY - 4, width: CM * 5 + 62, height: 40, rx: 4, fill: '#FFE9A8', stroke: '#C9A545', 'stroke-width': 2 }, Lg);
          for (let i = 0; i <= 50; i++) { const x = RX + i * CM / 10, h = i % 10 === 0 ? 13 : i % 5 === 0 ? 9 : 5; api.el('line', { x1: x, y1: RY - 4, x2: x, y2: RY - 4 + h, stroke: '#6B5310', 'stroke-width': i % 10 === 0 ? 1.8 : 1 }, Lg); }
          for (let i = 0; i <= 5; i++) api.text(Lg, RX + i * CM, RY + 30, String(i), 17, '#6B5310', 800);
          api.text(Lg, RX + CM * 5 + 30, RY + 30, 'cm', 17, '#6B5310', 800);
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
  // TB23 · ẢNH HƯỞNG CỦA NHIỆT ĐỘ ĐẾN MÀNG TẾ BÀO (củ dền)
  // Nguồn. Practical Biology, «Investigating the effect of temperature on plant cell membranes» (mở lại 29/12/2026): khoan trụ củ dền bằng ống khoan cỡ 4, cắt đoạn 2 cm;
  //   ngâm nước cất qua đêm để bỏ sắc tố rỉ ra lúc cắt; mỗi ống 5 cm³ nước cất, để ống trong bể 5 phút cho cân bằng nhiệt rồi thả lát, ngâm 30 phút; máy so màu ở 530 nm.
  //   Bảng số mẫu (độ truyền qua, %; ba ống mỗi mức; cột cuối là màu dịch): 0 °C 100 / 98,5 / 99,0 (TB 99,2; trong); 22 °C 93,9 / 95,0 / 96,0 (95,0; hồng rất nhạt);
  //   42 °C 80,1 / 77,0 / 76,9 (78,0; hồng rất nhạt); mức thứ tư 26,3 / 29,9 / 31,0 (29,1; hồng); 87 °C 0,7 / 0,7 / 1,0 (0,8; hồng đậm); 93 °C 0,0 / 0,1 / 0,0 (0,0; đỏ).
  //   Mức thứ tư: Practical Biology in «635.», phiếu Eduqas in «63»; web dùng 63 °C.
  //   Phiếu thực hành của Eduqas (tg06in, mở lại 29/12/2026): lát 1 cm từ trụ 5–8 mm, rửa dưới vòi nước để bỏ sắc tố chảy ra khi cắt; cùng bảng số mẫu; giải thích: nhiệt làm
  //   các phân tử chuyển động mạnh hơn, xuất hiện khe hở giữa các phân tử phospholipid và có thể làm biến tính protein màng; betalain nằm trong không bào.
  //   Số đo với ethanol: báo cáo thực hành của thầy Kiên (khối củ dền cạnh 0,5 cm, ngâm 15 phút, đo A460, ba giếng mỗi nồng độ): 0%: 0,066; 0,063; 0,070 · 10%: 0,103; 0,109; 0,104 ·
  //   20%: 0,138; 0,140; 0,144 · 30%: 0,395; 0,433; 0,453 · 40%: 0,520; 0,521; 0,526.
  // HÌNH VẼ: màu dịch trong ống theo cột màu của bảng mẫu; củ dền, ống khoan, bể nước, máy so màu là hình minh hoạ. Trung bình là số tính.
  // =====================================================================================================
  const CD = {
    T: [0, 22, 42, 63, 87, 93], A: [100, 93.9, 80.1, 26.3, 0.7, 0], B: [98.5, 95, 77, 29.9, 0.7, 0.1], C: [99, 96, 76.9, 31, 1, 0],
    W: [196, 226, 247, 0.5], FIN: [[205, 228, 245, 0.5], [246, 208, 222, 0.6], [243, 190, 211, 0.66], [233, 122, 162, 0.8], [206, 52, 108, 0.9], [188, 26, 62, 0.96]],
    BEET: '#7B1E4E', BEET2: '#4E0F30',
    ET: [0, 10, 20, 30, 40], EA: [[0.066, 0.063, 0.07], [0.103, 0.109, 0.104], [0.138, 0.14, 0.144], [0.395, 0.433, 0.453], [0.52, 0.521, 0.526]]
  };
  const cdRgba = (a, b, k) => { const m = a.map((v, i) => v + ((b ? b[i] : v) - v) * (k || 0)); return `rgba(${Math.round(m[0])},${Math.round(m[1])},${Math.round(m[2])},${m[3].toFixed(2)})`; };
  const cdR1 = v => Math.round(v * 10) / 10;
  // hình một ống nghiệm có dịch màu (để đặt vào thẻ giải thích)
  const cdTubePic = col => `<svg viewBox="-30 -140 60 150" width="64" height="150" style="display:block;margin:0 auto"><path d="M-15 -62 L-15 -17 A15 15 0 0 0 15 -17 L15 -62 Z" fill="${col}"/><path d="M-17 -130 L-17 -17 A17 17 0 0 0 17 -17 L17 -130" fill="rgba(220,240,255,.25)" stroke="#8FBBD8" stroke-width="3.5"/></svg>`;
  const cdNum = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
  // một đoạn trụ củ dền nằm ngang (dài w, dày h)
  const cdPiece = (api, parent, x, y, w, h) => { const q = api.el('rect', { x, y: y - (h || 26) / 2, width: w, height: h || 26, rx: 5, fill: CD.BEET, stroke: CD.BEET2, 'stroke-width': 1.6 }, parent); api.el('rect', { x: x + 3, y: y - (h || 26) / 2 + 3, width: Math.max(2, w - 6), height: 3.5, rx: 1.75, fill: 'rgba(255,255,255,.28)' }, parent); return q; };
  function cdBorer(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('rect', { x: -6, y: -34, width: 12, height: 62, rx: 3, fill: '#C9D3DC', stroke: '#6F7C8A', 'stroke-width': 2 });
    e('rect', { x: -22, y: -42, width: 44, height: 11, rx: 5.5, fill: '#8E9BAA', stroke: '#566270', 'stroke-width': 2 });
    e('line', { x1: -6, y1: 28, x2: 6, y2: 28, stroke: '#3B4652', 'stroke-width': 2.6 });
  }
  function cdKnife(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('path', { d: 'M-34 8 L16 -18 Q30 -22 34 -12 L-22 18 Z', fill: '#D9E0E7', stroke: '#6F7C8A', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-34 8 L-22 18 L-40 30 Q-48 32 -50 24 Z', fill: '#8B5A2B', stroke: '#5E3B18', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  }
  function cdSieve(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('path', { d: 'M-40 -10 Q-36 26 0 28 Q36 26 40 -10 Z', fill: 'rgba(210,220,228,.9)', stroke: '#6F7C8A', 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
    for (let i = -3; i <= 3; i++) e('line', { x1: i * 10, y1: -8, x2: i * 8, y2: 24 - Math.abs(i) * 3, stroke: 'rgba(111,124,138,.55)', 'stroke-width': 1.2 });
    e('ellipse', { cx: 0, cy: -10, rx: 40, ry: 7, fill: 'rgba(235,240,244,.95)', stroke: '#6F7C8A', 'stroke-width': 2.4 });
    e('rect', { x: 38, y: -14, width: 34, height: 8, rx: 4, fill: '#8E9BAA', stroke: '#566270', 'stroke-width': 1.8 });
  }
  // đĩa đựng các lát củ dền đã rửa (đồ kéo được)
  function cdDish(api, d) {
    const e = (t, a) => api.el(t, a, d);
    e('ellipse', { cx: 0, cy: 6, rx: 56, ry: 16, fill: 'rgba(60,50,30,.12)' }); e('ellipse', { cx: 0, cy: 0, rx: 54, ry: 16, fill: '#F7FAFC', stroke: '#9DB4C6', 'stroke-width': 2.6 });
    [[-30, -3], [-8, -6], [14, -3], [-20, 4], [4, 5], [28, 3]].forEach(q => cdPiece(api, d, q[0] - 10, q[1], 20, 9));
  }
  // Bể nước giữ nhiệt: cốc thuỷ tinh có nước, ba ống nghiệm (mỗi ống 5 cm³ nước cất) và một nhiệt kế. Gốc ở giữa đáy cốc.
  function cdBath(api, parent, x, y, i) {
    const s = api.g(parent, x, y), e = (t, a, p) => api.el(t, a, p || s), T = CD.T[i];
    const hot = T > 30, wcol = T < 10 ? 'rgba(170,215,245,.5)' : hot ? `rgba(${200 + Math.round(T / 4)},${214 - Math.round(T / 5)},${226 - Math.round(T / 2.4)},.42)` : 'rgba(165,208,240,.45)';
    if (T > 80) ['M-18 -168 q-9 -11 0 -21 q9 -10 0 -20', 'M12 -170 q-9 -11 0 -21 q9 -10 0 -20'].forEach(d => e('path', { d, fill: 'none', stroke: '#B4C2CF', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .75 }));
    e('path', { d: 'M-54 -156 L-54 -12 Q-54 0 -42 0 L42 0 Q54 0 54 -12 L54 -156', fill: 'rgba(222,240,252,.45)', stroke: '#7FA6C4', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-51 -112 L-51 -12 Q-51 -3 -42 -3 L42 -3 Q51 -3 51 -12 L51 -112 Z', fill: wcol });
    if (T < 10) [[-40, -118], [-14, -122], [22, -117], [-28, -104], [8, -106]].forEach(q => e('rect', { x: q[0], y: q[1], width: 17, height: 14, rx: 3, fill: 'rgba(240,250,255,.9)', stroke: 'rgba(130,180,215,.8)', 'stroke-width': 1.4, transform: `rotate(${(q[0] * 7) % 30} ${q[0] + 8} ${q[1] + 7})` }));
    const tubes = [-30, -6, 18].map(dx => { const tb = A.tube(api, s, dx, -14, { h: 126, w: 17 }); tb.fill(cdRgba(CD.W), 0.42); return tb; });
    const bits = tubes.map((tb, k) => { const b = api.el('rect', { x: [-30, -6, 18][k] - 5, y: -40, width: 10, height: 17, rx: 3, fill: CD.BEET, stroke: CD.BEET2, 'stroke-width': 1.2 }, s); b.style.display = 'none'; return b; });
    // nhiệt kế: thang −10 đến 110 °C trên 132 đơn vị; cột màu đỏ cao theo nhiệt độ
    const ty = v => -22 - (v + 10) * 1.1;
    e('rect', { x: 38, y: ty(110) - 8, width: 9, height: 140 + 8, rx: 4.5, fill: 'rgba(255,255,255,.92)', stroke: '#8A97A6', 'stroke-width': 1.6 });
    e('circle', { cx: 42.5, cy: -18, r: 7, fill: '#D63A3A', stroke: '#8A97A6', 'stroke-width': 1.6 });
    e('rect', { x: 40.5, y: ty(T), width: 4, height: -18 - ty(T), fill: '#D63A3A' });
    for (let v = 0; v <= 100; v += 10) e('line', { x1: 47, y1: ty(v), x2: v % 50 === 0 ? 53 : 50.5, y2: ty(v), stroke: '#5E6B7A', 'stroke-width': 1 });
    const cap = api.text(s, 0, NL.hs.PH() > 1 ? 38 : 30, `Cốc ${i + 1}`, 15 * NL.hs.PH(), INK, 800);
    const ring = e('rect', { x: -62, y: -178, width: 124, height: 186, rx: 14, fill: 'rgba(255,226,122,0)', stroke: 'rgba(232,163,0,0)', 'stroke-width': 3, 'stroke-dasharray': '8 6' });
    return {
      g: s, x, y, T, tubes, cap,
      pick(on) { ring.setAttribute('stroke', on ? 'rgba(232,163,0,.95)' : 'rgba(232,163,0,0)'); ring.setAttribute('fill', on ? 'rgba(255,226,122,.18)' : 'rgba(255,226,122,0)'); },
      drop(on) { bits.forEach(b => { b.style.display = on ? '' : 'none'; }); },
      tint(k) { tubes.forEach(tb => tb.fill(cdRgba(CD.W, CD.FIN[i], k), 0.42)); }
    };
  }
  // Nhiệt kế phóng to: hiện đoạn thang quanh mực chất lỏng, mỗi vạch 1 °C, ghi số ở các vạch 5 °C
  function cdZoom(api, parent, x, y, h, w) {
    const s = api.g(parent, x, y); h = h || 330; w = w || 150;
    const ttl = api.text(s, 0, -h / 2 - 12 - fs(13), '', fs(15), INK, 800); api.text(s, 0, -h / 2 - 8, '(phóng to)', fs(13), '#4A6A8A', 800);
    api.el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 18, fill: '#FFFFFF', stroke: '#8A97A6', 'stroke-width': 3 }, s);
    const lay = api.g(s, 0, 0);
    return {
      g: s, set(T, n) {
        lay.innerHTML = ''; ttl.textContent = `Nhiệt kế của cốc ${n}`;
        const span = 16, u = (h - 28) / span, lo = T - 8, yy = v => h / 2 - 14 - (v - lo) * u, xl = -w / 2 + 22;
        api.el('rect', { x: xl, y: -h / 2 + 7, width: 18, height: h - 14, rx: 9, fill: '#F3F6F9', stroke: '#B4BFCA', 'stroke-width': 1.5 }, lay);
        api.el('rect', { x: xl + 4, y: yy(T), width: 10, height: h / 2 - 10 - yy(T), rx: 2, fill: '#D63A3A' }, lay);
        for (let v = Math.ceil(lo); v <= lo + span; v++) {
          const big = v % 5 === 0;
          api.el('line', { x1: xl + 24, y1: yy(v), x2: xl + (big ? 52 : 38), y2: yy(v), stroke: '#2F3A45', 'stroke-width': big ? 2.6 : 1.5 }, lay);
          if (big) { const tx = api.text(lay, xl + 60, yy(v) + fs(22) * 0.35, String(v), fs(22), '#2F3A45', 800); tx.setAttribute('text-anchor', 'start'); }
        }
        const un = api.text(lay, w / 2 - 10, -h / 2 + 10 + fs(13), '°C', fs(13), '#5E6B7A', 800); un.setAttribute('text-anchor', 'end');
      }
    };
  }
  // Mặt đồng hồ của máy so màu: nửa vòng tròn chia 0–100 (% ánh sáng đi qua), mỗi vạch 1%, ghi số mỗi 10%. set(v, ms, cb): kim quay tới v
  function cdMeter(api, parent, x, y, R) {
    const s = api.g(parent, x, y), e = (t, a) => api.el(t, a, s), ang = v => Math.PI * (1 - v / 100), P = (v, r) => [Math.cos(ang(v)) * r, -Math.sin(ang(v)) * r];
    e('path', { d: `M${-R - 14} 8 A${R + 14} ${R + 14} 0 0 1 ${R + 14} 8 Z`, fill: '#FFFFFF', stroke: '#5E6B7A', 'stroke-width': 3 });
    for (let v = 0; v <= 100; v++) { const big = v % 10 === 0, mid = v % 5 === 0, a = P(v, R), b = P(v, R - (big ? 20 : mid ? 14 : 8)); e('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#2F3A45', 'stroke-width': big ? 2.4 : mid ? 1.7 : 1 }); }
    for (let v = 0; v <= 100; v += 10) { const q = P(v, R - 36); api.text(s, q[0], q[1] + 5.5 * NL.hs.PH(), String(v), 15.5 * NL.hs.PH(), '#2F3A45', 800); }
    api.text(s, 0, -R * 0.36, 'Độ truyền qua (%)', fs(14), '#4A6A8A', 800);
    const nd = e('line', { x1: 0, y1: 0, x2: -(R - 10), y2: 0, stroke: '#C62828', 'stroke-width': 3.2, 'stroke-linecap': 'round' });
    e('circle', { cx: 0, cy: 0, r: 9, fill: '#2F3A45' });
    let cur = 0;
    const put = v => { const q = P(v, R - 10); nd.setAttribute('x2', q[0]); nd.setAttribute('y2', q[1]); };
    return {
      g: s, get value() { return cur; },
      set(v, ms, cb) {
        const v0 = cur, t0 = performance.now(); cur = v;
        if (!ms) { put(v); if (cb) cb(); return; }
        api.loop((dt, now) => { const k = Math.max(0, Math.min(1, (now - t0) / ms)), q = 1 - Math.pow(1 - k, 3), ov = k < 1 ? Math.sin(k * 9) * (1 - k) * 2.2 : 0; put(Math.max(0, Math.min(100, v0 + (v - v0) * q + ov))); if (k >= 1) { put(v); if (cb) cb(); return false; } });
      }
    };
  }
  D({
    id: 'TB23', code: 'TB 2.3', name: 'Ảnh hưởng của nhiệt độ đến màng tế bào', icon: '🌡️', grade: 'Sinh học 10 · Trao đổi chất qua màng tế bào (màng sinh chất và nhiệt độ)',
    hook: 'Củ dền rửa nước lạnh thì nước vẫn trong, luộc lên thì cả nồi đỏ. Màng tế bào bắt đầu để sắc tố rỉ ra từ nhiệt độ nào?',
    goal: 'Em ngâm các lát củ dền giống nhau trong nước ở sáu nhiệt độ, rồi dùng máy so màu đo xem dịch ngâm cho bao nhiêu phần trăm ánh sáng đi qua, để tìm khoảng nhiệt độ mà màng tế bào hỏng.',
    predict: { q: 'Ngâm sáu nhóm lát củ dền ở 0, 22, 42, 63, 87 và 93 °C trong 30 phút. Em dự đoán dịch ngâm đỏ lên thế nào khi nhiệt độ tăng?', o: ['Ít đỏ ở nhiệt độ thấp, rồi đỏ vọt lên từ một khoảng nhiệt độ', 'Đỏ lên đều đặn theo nhiệt độ', 'Đỏ như nhau ở mọi nhiệt độ', 'Càng nóng càng nhạt màu'], a: 0 },
    truth: 'dịch ngâm gần như không đỏ ở 0 °C và 22 °C, chỉ hơi hồng ở 42 °C, rồi đỏ lên rất nhanh: bước thay đổi lớn nhất nằm giữa 42 °C và 63 °C.',
    param: 'Củ dền, ống khoan cỡ 4, dao, thước · 18 ống nghiệm, mỗi ống 5 cm³ nước cất · sáu cốc nước ở 0, 22, 42, 63, 87, 93 °C · máy so màu, kính lọc 530 nm',
    conclusion: 'Ở 0 °C và 22 °C dịch ngâm gần như trong suốt; tới 42 °C dịch chỉ hơi hồng; từ 63 °C dịch đỏ lên rất nhanh. Độ truyền qua giảm nhiều nhất giữa 42 °C và 63 °C: trong khoảng nhiệt độ này màng tế bào củ dền hỏng và sắc tố rỉ ra ngoài.',
    note: 'Số liệu độ truyền qua ở 530 nm (ba ống mỗi nhiệt độ) là bộ số mẫu của Practical Biology, cũng được phiếu thực hành của Eduqas dùng. Quy trình theo hai tài liệu này: trụ củ dền khoan bằng ống khoan cỡ 4, cắt đoạn 2 cm, rửa bỏ sắc tố rỉ ra lúc cắt, mỗi ống 5 cm³ nước cất, để ống cân bằng nhiệt 5 phút rồi ngâm lát 30 phút. Ở bảng gốc, mức nhiệt thứ tư in là «63» (Eduqas) và «635.» (Practical Biology); web dùng 63 °C. Số em đọc trên máy là số của ống A trong bảng gốc; trung bình là số tính. Màu dịch trong ống vẽ theo cột mô tả màu của bảng gốc. Phần mở rộng với ethanol dùng số đo thật của một buổi thực hành tại Trường ĐHSP Hà Nội (khối củ dền cạnh 0,5 cm, ngâm 15 phút, đo độ hấp thụ ở 460 nm).',
    tests: [
      {
        n: 'Chuẩn bị các lát củ dền', short: 'Lát củ dền', label: 'Phần 1/5 · Lát củ dền', say: 'Kéo ống khoan tới củ dền để khoan lấy các trụ củ dền', hint: 'Kéo ống khoan đang sáng thả vào củ dền',
        custom(api, g, env) {
          env.title(470, 44);
          const el = (t, a, p) => api.el(t, a, p || g), cap = (x, y, t) => api.text(g, x, y, t, fs(14.5), '#4A6A8A', 800);
          // củ dền
          const bt = api.g(g, 140, 226);
          el('ellipse', { cx: 4, cy: 86, rx: 84, ry: 10, fill: 'rgba(60,50,30,.13)' }, bt);
          [[-16, -70, -34, -128, '#C2375F'], [0, -74, 2, -140, '#B02A52'], [16, -70, 36, -126, '#C2375F']].forEach(q => { el('path', { d: `M${q[0]} ${q[1]} Q${(q[0] + q[2]) / 2 - 6} ${(q[1] + q[3]) / 2} ${q[2]} ${q[3]}`, fill: 'none', stroke: q[4], 'stroke-width': 7, 'stroke-linecap': 'round' }, bt); el('ellipse', { cx: q[2], cy: q[3] - 14, rx: 15, ry: 24, fill: '#4E8A3A', stroke: '#2F5E22', 'stroke-width': 2, transform: `rotate(${q[2] * 0.7} ${q[2]} ${q[3] - 14})` }, bt); });
          el('path', { d: 'M0 -76 Q70 -76 78 -8 Q82 60 0 84 Q-82 60 -78 -8 Q-70 -76 0 -76 Z', fill: CD.BEET, stroke: CD.BEET2, 'stroke-width': 3 }, bt);
          el('path', { d: 'M0 84 Q6 104 -4 118', fill: 'none', stroke: CD.BEET2, 'stroke-width': 4, 'stroke-linecap': 'round' }, bt);
          el('path', { d: 'M-52 -30 Q-40 -58 -8 -62', fill: 'none', stroke: 'rgba(255,255,255,.3)', 'stroke-width': 6, 'stroke-linecap': 'round' }, bt);
          const holes = api.g(bt, 0, 0);
          cap(140, 366, 'Củ dền');
          // thớt và thước (1 cm = 36 đơn vị)
          const CM = 36, X0 = 290, ROW = [140, 174, 208, 242, 276, 310];
          el('rect', { x: 262, y: 106, width: 300, height: 286, rx: 12, fill: '#FDFDFB', stroke: '#C9CEC6', 'stroke-width': 3 });
          el('rect', { x: X0 - 10, y: 340, width: CM * 6 + 54, height: 38, rx: 4, fill: '#FFE9A8', stroke: '#C9A545', 'stroke-width': 2 });
          for (let i = 0; i <= 60; i++) { const x = X0 + i * CM / 10, h = i % 10 === 0 ? 13 : i % 5 === 0 ? 9 : 5; el('line', { x1: x, y1: 340, x2: x, y2: 340 + h, stroke: '#6B5310', 'stroke-width': i % 10 === 0 ? 1.8 : 1 }); }
          for (let i = 0; i <= 6; i++) api.text(g, X0 + i * CM, 372, String(i), 17, '#6B5310', 800);
          api.text(g, X0 + CM * 6 + 26, 372, 'cm', 17, '#6B5310', 800);
          cap(412, 96, 'Thớt và thước');
          const cyl = api.g(g, 0, 0), pcs = api.g(g, 0, 0);
          // vòi nước và chậu rửa
          const sink = api.g(g, 690, 0);
          el('path', { d: 'M-46 300 L-46 262 Q-46 236 -20 236 L0 236 Q14 236 14 250 L14 262', fill: 'none', stroke: '#8E9BAA', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, sink);
          el('rect', { x: -58, y: 296, width: 24, height: 12, rx: 3, fill: '#6F7C8A' }, sink);
          const stream = el('rect', { x: 10, y: 266, width: 8, height: 0, rx: 4, fill: 'rgba(120,190,240,.85)' }, sink);
          el('path', { d: 'M-70 402 L-58 486 Q-56 498 -44 498 L72 498 Q84 498 86 486 L98 402 Z', fill: 'rgba(222,240,252,.55)', stroke: '#7FA6C4', 'stroke-width': 3, 'stroke-linejoin': 'round' }, sink);
          const basin = el('path', { d: 'M-62 452 L-58 486 Q-56 494 -46 494 L74 494 Q84 494 86 486 L90 452 Z', fill: 'rgba(160,205,240,.0)' }, sink);
          cap(704, 524, 'Vòi nước và chậu rửa');
          [140, 300, 460].forEach(y => el('rect', { x: 836, y, width: 110, height: 9, rx: 4, fill: '#C99A6B' }));
          env.fit([20, 14, 966, 540], 'full');
          const it = {};
          it.borer = env.item(891, 140 - 46, q => { cdBorer(api, q); K.art.cap(api, q, 'Ống khoan', 62 / 1.25); }, 1.25);
          it.knife = env.item(891, 300 - 40, q => { cdKnife(api, q); K.art.cap(api, q, 'Dao', 60 / 1.2); }, 1.2);
          it.sieve = env.item(883, 460 - 34, q => { cdSieve(api, q); K.art.cap(api, q, 'Rây', 56 / 1.15); }, 1.15);
          Object.keys(it).forEach(k => { it[k]._rest = [it[k]._hx, it[k]._hy]; });
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next);
          K.steps(api, env, [
            {
              drag: it.borer, to: [140, 226], r: 96, snap: [150, 176], say: 'Kéo ống khoan tới củ dền để khoan lấy các trụ củ dền', run(next, d) {
                ROW.forEach((y, i) => api.wait(0.22 * (i + 1), () => { api.el('circle', { cx: -42 + (i % 3) * 42, cy: -22 + Math.floor(i / 3) * 44, r: 12, fill: '#3C0A24', stroke: CD.BEET2, 'stroke-width': 1.5 }, holes); cdPiece(api, cyl, X0, y, CM * 6, 27); NL.audio.play('click'); }));
                api.wait(0.22 * 7 + 0.2, () => back(d, next));
              }
            },
            {
              ask: {
                n: 'Cách cắt các trụ củ dền', q: 'Em cắt sáu trụ củ dền thành các lát thế nào?', o: [
                  { t: 'Các lát dài bằng nhau, mỗi lát 2 cm', ok: true, good: 'Các lát cùng cỡ thì có cùng lượng mô và cùng diện tích mặt ngoài. Khi đó lượng sắc tố rỉ ra khác nhau chỉ còn do nhiệt độ.' },
                  { t: 'Lát dài lát ngắn tuỳ ý', bad: 'Lát lớn chứa nhiều sắc tố hơn và có mặt ngoài rộng hơn lát nhỏ. Dịch ngâm đỏ hơn có thể chỉ vì lát to hơn, không phải vì nhiệt độ.', sub: 'Cắt các lát dài bằng nhau.' },
                  { t: 'Băm thật nhỏ cho nhanh ra màu', bad: 'Băm nhỏ là cắt vỡ rất nhiều tế bào: sắc tố chảy thẳng ra ngoài ở mọi nhiệt độ. Thí nghiệm không còn cho biết màng tế bào hỏng từ lúc nào.', sub: 'Giữ các lát nguyên vẹn, dài bằng nhau.' }]
              }
            },
            {
              drag: it.knife, to: [412, 226], r: 130, snap: [470, 150], say: 'Kéo dao tới các trụ trên thớt: cắt mỗi trụ thành ba lát dài 2 cm theo thước', run(next, d) {
                cyl.innerHTML = ''; ROW.forEach(y => [0, 1, 2].forEach(k => cdPiece(api, pcs, X0 + k * CM * 2 + 2, y, CM * 2 - 4, 27)));
                NL.audio.play('click'); api.wait(0.5, () => back(d, next));
              }
            },
            {
              ask: {
                n: 'Việc làm ngay sau khi cắt', q: 'Vừa cắt xong 18 lát củ dền, em làm gì trước khi đem ngâm?', o: [
                  { t: 'Rửa dưới vòi nước tới khi nước không còn đỏ', ok: true, good: 'Ống khoan và dao đã cắt vỡ các tế bào ở mặt cắt, sắc tố của chúng chảy ra. Rửa hết phần này thì màu về sau mới là sắc tố rỉ qua màng của tế bào còn nguyên.' },
                  { t: 'Cho ngay vào ống nghiệm', bad: 'Ống ở 0 °C cũng nhuốm đỏ: sắc tố từ các tế bào bị cắt vỡ tan vào nước. Em không còn biết màu nào là do nhiệt độ.', sub: 'Rửa các lát tới khi nước trong.', pic: () => cdTubePic('rgba(214,70,120,.85)') },
                  { t: 'Lau khô bằng giấy rồi dùng', bad: 'Giấy chỉ thấm phần nước ngoài mặt. Sắc tố từ các tế bào bị cắt vỡ vẫn còn ở mặt cắt và sẽ tan vào nước ngâm.', sub: 'Rửa các lát tới khi nước trong.' }]
              }
            },
            {
              drag: it.sieve, to: [412, 226], r: 130, snap: [430, 232], say: 'Kéo rây tới thớt: gom các lát vào rây rồi rửa dưới vòi nước', run(next, d) {
                pcs.innerHTML = ''; [[-22, -14], [0, -16], [20, -13], [-10, -8], [12, -9]].forEach(q => cdPiece(api, d, q[0] - 9, q[1], 18, 8));
                NL.audio.play('pop');
                env.move(d, 704, 400, 620, () => {
                  stream.setAttribute('height', 186); basin.setAttribute('fill', 'rgba(214,70,120,.6)'); NL.audio.play('pop');
                  const t0 = performance.now(), ck = K.clock(api, g, 470, 470);
                  api.loop((dt, now) => {
                    const k = Math.max(0, Math.min(1, (now - t0) / 3600));
                    basin.setAttribute('fill', cdRgba([214, 70, 120, 0.6], [160, 205, 240, 0.4], k)); ck.set(k < 1 ? 'Đang rửa: nước còn đỏ' : 'Nước chảy ra đã trong', 'rửa tới khi nước không còn màu');
                    if (k >= 1) { stream.setAttribute('height', 0); api.wait(0.9, () => { ck.remove(); next(); }); return false; }
                  });
                });
              }
            }
          ], () => { env.obs('Các lát củ dền', '18 lát dài 2 cm, đã rửa tới khi nước trong'); env.finish('18 lát củ dền dài bằng nhau đã rửa sạch'); });
        }
      },
      {
        n: 'Ngâm lát củ dền ở sáu nhiệt độ', short: 'Sáu cốc nước', label: 'Phần 2/5 · Sáu cốc nước', say: 'Em chọn dãy nhiệt độ để thử', hint: 'Chọn một cách làm ở bảng bên phải',
        custom(api, g, env) {
          const ttl = env.title(390, 44);
          const el = (t, a, p) => api.el(t, a, p || g);
          el('rect', { x: 262, y: 321, width: 496, height: 10, rx: 5, fill: '#3B4652', stroke: '#1F262E', 'stroke-width': 1.5 }); el('circle', { cx: 746, cy: 326, r: 3, fill: '#FF6B4A' });
          const BX = [84, 206, 328, 450, 572, 694], bath = BX.map((x, i) => cdBath(api, g, x, 320, i));
          const tl = bath.map((b, i) => api.text(g, b.x, 320 + (env.PH() > 1 ? 64 : 51), '', fs(15), '#B3541E', 800));
          const Z = cdZoom(api, g, 880, 296, 400, 150); Z.g.style.display = 'none';
          const choose = i => { bath.forEach((b, k) => b.pick(k === i)); Z.set(CD.T[i], i + 1); };
          // khung của cảnh: lúc đọc nhiệt kế thì có thêm nhiệt kế phóng to ở bên phải
          const frame = wide => { const F = env.F; if (F && F.box) { F.box.setAttribute('x', 20); F.box.setAttribute('width', (wide ? 966 : 762) - 20); } ttl.setAttribute('x', wide ? 470 : 390); Z.g.style.display = wide ? '' : 'none'; };
          bath.forEach((b, i) => { b.g.style.cursor = 'pointer'; b.g.addEventListener('click', () => { if (reading) { NL.audio.play('click'); choose(i); } }); });
          let reading = false; choose(0); bath[0].pick(false);
          el('rect', { x: 120, y: 500, width: 330, height: 9, rx: 4, fill: '#C99A6B' });
          env.fit([20, 14, 762, 540], 'full');
          const dish = env.item(200, 500 - 22, q => { cdDish(api, q); K.art.cap(api, q, '18 lát đã rửa', 42); }, 1.15), fc = env.item(380, 500 - 40, q => { K.art.forceps(api, q); K.art.cap(api, q, 'Panh', 66 / 1.22); }, 1.22);
          dish._rest = [dish._hx, dish._hy]; fc._rest = [fc._hx, fc._hy];
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next);
          K.steps(api, env, [
            {
              ask: {
                n: 'Dãy nhiệt độ', q: 'Muốn tìm nhiệt độ làm màng tế bào hỏng, em chọn dãy nhiệt độ nào?', o: [
                  { t: 'Sáu mức trải từ 0 °C tới trên 90 °C', ok: true, good: 'Dãy trải rộng cho thấy cả vùng màng còn nguyên lẫn vùng màng đã hỏng, nên nhìn ra được khoảng nhiệt độ mà sự thay đổi xảy ra.' },
                  { t: 'Chỉ hai mức: nước đá và nước sôi', bad: 'Hai mức chỉ cho biết ở nước đá dịch trong, ở nước sôi dịch đỏ. Giữa hai mức ấy màng hỏng từ đâu thì không biết.', sub: 'Chọn nhiều mức trải đều trên một khoảng rộng.' },
                  { t: 'Sáu mức sát nhau, từ 20 °C tới 30 °C', bad: 'Trong khoảng hẹp này sáu ống gần như giống hệt nhau: không ống nào đỏ. Dãy nhiệt độ không với tới vùng màng bị hỏng.', sub: 'Chọn nhiều mức trải đều trên một khoảng rộng.' }]
              }
            },
            {
              run(next) {
                reading = true; frame(true); choose(0);
                env.say('Chạm vào từng cốc để phóng to nhiệt kế, đọc nhiệt độ rồi ghi vào bảng'); env.hint('Chạm một cốc, đọc mực đỏ trên nhiệt kế phóng to (mỗi vạch nhỏ là 1 °C), điền vào ô của cốc đó');
                K.form(api, env, {
                  title: 'Nhiệt độ của sáu cốc', head: ['Cốc', 'Em đọc'], rows: CD.T.map((T, i) => [`Cốc ${i + 1}`, { num: T, tol: 0.6, unit: '°C', w: 62 }]), fit: 'form',
                  why: r => `Em chạm lại vào cốc ${r + 1} rồi đọc mực đỏ: mỗi vạch nhỏ là 1 °C, vạch dài có ghi số.`
                }, (vals, card) => api.wait(0.9, () => {
                  card.remove(); reading = false; bath.forEach((b, i) => { b.pick(false); tl[i].textContent = CD.T[i] + ' °C'; });
                  env.obs('Nhiệt độ của sáu cốc', CD.T.join(' · ') + ' °C'); frame(false); env.refit('full', true); api.wait(0.4, next);
                }));
              }
            },
            {
              ask: {
                n: 'Điều phải giữ giống nhau', q: 'Ngoài nhiệt độ, các ống nghiệm phải giống nhau ở những điểm nào?', o: [
                  { t: 'Cùng 5 cm³ nước cất, cùng cỡ lát, cùng ngâm 30 phút', ok: true, good: 'Khi mọi thứ khác giống nhau, màu dịch khác nhau giữa các cốc chỉ còn do nhiệt độ.', goodSub: 'Các ống đã được để sẵn trong cốc 5 phút, để nước trong ống bằng nhiệt độ của cốc trước khi thả lát.' },
                  { t: 'Ống ở cốc nóng thì ngâm ngắn hơn', bad: 'Ngâm ngắn hơn thì sắc tố có ít thời gian rỉ ra hơn. Khi đó em không tách được tác động của nhiệt độ khỏi tác động của thời gian.', sub: 'Giữ thời gian ngâm như nhau ở mọi cốc.' },
                  { t: 'Ống ở cốc lạnh cho nhiều nước hơn', bad: 'Cùng một lượng sắc tố mà nhiều nước hơn thì dịch nhạt hơn. Máy so màu sẽ đo sai giữa các cốc.', sub: 'Mỗi ống cùng 5 cm³ nước cất.' }]
              }
            },
            { drag: dish, to: [390, 246], r: 230, snap: [390, 122], say: 'Kéo đĩa lát củ dền tới dãy cốc: thả vào mỗi ống một lát', run(next, d) { bath.forEach((b, i) => api.wait(0.16 * (i + 1), () => { b.drop(true); NL.audio.play('drop'); })); api.wait(1.3, () => back(d, next)); } },
            { wait: { label: 'Ngâm', total: 1800, unit: 'phút', ms: 9000, at: [610, 470], say: 'Chờ 30 phút cho các lát ngâm trong sáu cốc (đồng hồ đang tua nhanh)', tick(k) { bath.forEach(b => b.tint(k)); } } },
            { drag: fc, to: [390, 246], r: 230, snap: [410, 126], say: 'Kéo panh tới dãy cốc: gắp hết các lát ra rồi lắc đều dịch trong ống', run(next, d) { bath.forEach((b, i) => api.wait(0.14 * (i + 1), () => { b.drop(false); NL.audio.play('click'); })); api.wait(1.2, () => back(d, next)); } },
            {
              run(next) {
                env.say('Em nhìn màu dịch trong các ống rồi ghi vào bảng'); env.hint('Chọn từng ô rồi bấm «Kiểm tra»');
                K.form(api, env, {
                  fit: 'form', title: 'Màu dịch sau 30 phút', head: ['Cốc', 'Màu dịch'], rows: [['Cốc 1 · 0 °C', { pick: ['Trong suốt', 'Hồng', 'Đỏ'], a: 0 }], ['Cốc 4 · 63 °C', { pick: ['Trong suốt', 'Hồng', 'Đỏ'], a: 1 }], ['Cốc 6 · 93 °C', { pick: ['Trong suốt', 'Hồng', 'Đỏ'], a: 2 }]],
                  why: r => ['Em nhìn ba ống trong cốc 1: dịch có màu không?', 'Em so ba ống của cốc 4 với cốc 1 và cốc 6: màu của nó đậm tới đâu?', 'Em nhìn ba ống trong cốc 6: đây là cốc có dịch đậm màu nhất.'][r]
                }, (vals, card) => api.wait(0.9, () => { card.remove(); env.obs('Màu dịch sau 30 phút', '0 °C: trong suốt · 63 °C: hồng · 93 °C: đỏ'); env.refit('full', true); api.wait(0.35, next); }));
              }
            }
          ], () => env.finish('Sáu cốc đã ngâm xong: mỗi cốc có ba ống dịch để đo'));
        }
      },
      {
        n: 'Đo bằng máy so màu', short: 'Máy so màu', label: 'Phần 3/5 · Máy so màu', say: 'Kéo ống nước cất vào khe đo của máy so màu', hint: 'Kéo ống đang sáng thả vào khe đo, giữa đèn và mắt đo',
        custom(api, g, env) {
          env.title(350, 34);
          const el = (t, a, p) => api.el(t, a, p || g), lab = (x, t) => api.text(g, x, 134, t, 12.5 * env.PH(), '#C9D3DC', 800);
          el('rect', { x: 20, y: 46, width: 660, height: 310, rx: 18, fill: '#E9EEF3', stroke: '#7C8A99', 'stroke-width': 3 });
          // đường đi của ánh sáng: đèn → kính lọc 530 nm → ống dịch → mắt đo
          el('rect', { x: 34, y: 56, width: 296, height: 84, rx: 10, fill: '#1F262E' });
          el('circle', { cx: 64, cy: 94, r: 15, fill: '#FFE27A', stroke: '#C9A545', 'stroke-width': 2.5 }); lab(64, 'Đèn');
          el('rect', { x: 122, y: 74, width: 9, height: 40, rx: 2, fill: '#3FBF6A', stroke: '#1F7A3F', 'stroke-width': 1.5 }); lab(128, 'Kính lọc');
          el('rect', { x: 79, y: 88, width: 117, height: 12, fill: 'rgba(90,230,130,.9)' });
          const beam2 = el('rect', { x: 228, y: 88, width: 64, height: 12, fill: 'rgba(90,230,130,.9)' });
          el('rect', { x: 292, y: 74, width: 20, height: 40, rx: 4, fill: '#8E9BAA', stroke: '#C9D3DC', 'stroke-width': 2 }); lab(298, 'Mắt đo');
          const slot = el('rect', { x: 196, y: 58, width: 32, height: 72, rx: 6, fill: 'rgba(255,255,255,.06)', stroke: '#FFE27A', 'stroke-width': 2, 'stroke-dasharray': '6 5' });
          api.text(g, 536, 72, 'MÁY SO MÀU', fs(15), '#4A6A8A', 800); api.text(g, 536, 72 + fs(13) + 5, 'kính lọc 530 nm', fs(13), '#4A6A8A', 800);
          const M = cdMeter(api, g, 440, 326, 200); M.set(0);
          const light = v => { beam2.setAttribute('fill', `rgba(90,230,130,${(0.06 + 0.84 * v / 100).toFixed(2)})`); };
          // giá ống: ống nước cất và sáu ống A
          el('rect', { x: 20, y: 478, width: 660, height: 9, rx: 4, fill: '#C99A6B' });
          env.fit([10, 12, 690, 514], 'panel');
          const NAME = ['Nước cất'].concat(CD.T.map(T => T + ' °C')), COL = [cdRgba(CD.W)].concat(CD.FIN.map(c => cdRgba(c)));
          const tb = NAME.map((n, i) => { const d = env.item(60 + i * 96, 440, q => { const t = A.tube(api, q, 0, 32, { h: 64, w: 22 }); t.fill(COL[i], 0.62); api.text(q, 0, 48 + 13.5 * env.PH() * 0.9, n, 13.5 * env.PH(), INK, 800); }, 1); d._rest = [d._hx, d._hy]; return d; });
          const rec = [];
          const measure = (i, val, say, after) => ({
            drag: tb[i], to: [212, 94], r: 84, snap: [212, 94], say, run(next, d) {
              NL.audio.play('drop'); slot.setAttribute('stroke', 'rgba(255,226,122,0)'); light(val);
              M.set(val, 1300, () => after(() => { slot.setAttribute('stroke', '#FFE27A'); beam2.setAttribute('fill', 'rgba(90,230,130,.9)'); env.move(d, d._rest[0], d._rest[1], 420, next); }));
            }
          });
          const read = i => measure(i + 1, CD.A[i], `Kéo ống ${CD.T[i]} °C vào khe đo, rồi đọc kim trên mặt đồng hồ`, done => {
            env.say(`Đọc số kim đang chỉ rồi ghi độ truyền qua của ống ${CD.T[i]} °C`); env.hint('Mỗi vạch nhỏ là 1%; vạch dài có ghi số. Điền số em đọc rồi bấm «Kiểm tra»');
            K.form(api, env, {
              title: `Ống A · cốc ${CD.T[i]} °C`, head: ['Đại lượng', 'Em đọc'], rows: [['Độ truyền qua', { num: CD.A[i], tol: 1.2, unit: '%', w: 66 }]],
              why: () => 'Số em ghi chưa khớp với chỗ kim đang chỉ. Em dóng mũi kim vào vạch chia: mỗi vạch nhỏ là 1%.'
            }, (vals, card) => api.wait(0.7, () => { card.remove(); rec[i] = cdNum(vals[0][1]); done(); }));
          });
          K.steps(api, env, [
            measure(0, 100, 'Kéo ống nước cất vào khe đo của máy so màu', done => {
              env.say('Em trả lời câu hỏi về bước vừa làm'); env.hint('Trả lời câu hỏi ở khung bên phải');
              env.ask({
                q: 'Kim chỉ 100% khi đo ống nước cất. Vì sao phải đo ống nước cất trước?', a: 0,
                o: ['Để lấy mốc 100%: nước cất không có sắc tố nên cho ánh sáng qua nhiều nhất', 'Để rửa sạch khe đo', 'Để làm nguội máy', 'Vì nước cất có màu đỏ nhạt'],
                whys: ['', 'Ống nghiệm không chạm vào nước ở khe đo nên không rửa được gì. Ống nước cất dùng để lấy một cái mốc.', 'Máy so màu không nóng lên khi đo. Ống nước cất dùng để lấy một cái mốc.', 'Nước cất không có màu. Chính vì vậy nó được dùng làm mốc.'],
                e: 'Máy được chỉnh để ống nước cất cho 100%. Dịch càng nhiều sắc tố thì càng giữ lại nhiều ánh sáng, kim càng lùi về phía 0.'
              }, '🔎 Vì sao làm vậy?', () => { env.obs('Ống nước cất', 'Độ truyền qua 100% (mốc của máy)'); done(); });
            })
          ].concat(CD.T.map((T, i) => read(i))), () => {
            env.store.cdA = rec.slice(); env.obs('Độ truyền qua của sáu ống A', CD.T.map((T, i) => `${T} °C: ${vn(rec[i])}%`).join(' · ')); env.finish('Em đã đo xong sáu ống A');
          });
        }
      },
      {
        n: 'Bảng số liệu và đồ thị', short: 'Đồ thị', label: 'Phần 4/5 · Đồ thị', say: 'Tính trung bình ba ống của hai mức nhiệt còn trống trong bảng', hint: 'Trung bình = (A + B + C) : 3, làm tròn tới một chữ số sau dấu phẩy. Ống B và ống C đã được đo sẵn',
        custom(api, g, env) {
          const sA = (env.store.cdA && env.store.cdA.length === 6) ? env.store.cdA : CD.A, mean = CD.T.map((T, i) => cdR1((sA[i] + CD.B[i] + CD.C[i]) / 3));
          env.title(330, 38);
          const el = (t, a, p) => api.el(t, a, p || g), X0 = 92, X1 = 512, Y0 = 404, Y1 = 84, px = T => X0 + (X1 - X0) * T / 100, py = v => Y0 - (Y0 - Y1) * v / 100;
          el('rect', { x: X0, y: Y1, width: X1 - X0, height: Y0 - Y1, fill: '#FFFFFF', stroke: '#8A97A6', 'stroke-width': 2 });
          for (let v = 0; v <= 100; v += 10) {
            el('line', { x1: X0, y1: py(v), x2: X1, y2: py(v), stroke: v % 50 === 0 ? '#C3CCD6' : '#E3E8EE', 'stroke-width': 1 }); el('line', { x1: px(v), y1: Y0, x2: px(v), y2: Y1, stroke: v % 50 === 0 ? '#C3CCD6' : '#E3E8EE', 'stroke-width': 1 });
            if (v % 20 === 0) { const a = api.text(g, X0 - 9, py(v) + 5 * env.PH(), String(v), 14 * env.PH(), '#2F3A45', 800); a.setAttribute('text-anchor', 'end'); api.text(g, px(v), Y0 + 19 * env.PH(), String(v), 14 * env.PH(), '#2F3A45', 800); }
          }
          api.text(g, (X0 + X1) / 2, Y0 + 19 * env.PH() + fs(14) + 4, 'Nhiệt độ (°C)', fs(14), INK, 800);
          const yl = api.text(g, 0, 0, 'Độ truyền qua (%)', fs(14), INK, 800); yl.setAttribute('transform', `translate(${X0 - 44 * env.PH()},${(Y0 + Y1) / 2}) rotate(-90)`);
          const line = el('polyline', { points: '', fill: 'none', stroke: '#C2185B', 'stroke-width': 3, 'stroke-linejoin': 'round' }), dots = api.g(g, 0, 0);
          const yB = Y0 + 19 * env.PH() + fs(14) + 14;
          env.fit([20, 14, 700, yB], 'panel');
          const chipW = env.PH() > 1 ? 178 : 150, chipH = env.PH() > 1 ? 40 : 34, chips = [];
          const mkChips = m => CD.T.forEach((T, i) => {
            const d = env.item(610, 100 + i * (chipH + 12), q => { api.el('rect', { x: -chipW / 2, y: -chipH / 2, width: chipW, height: chipH, rx: chipH / 2, fill: '#FCE4EC', stroke: '#C2185B', 'stroke-width': 2.4 }, q); api.el('circle', { cx: -chipW / 2 + 17, cy: 0, r: 6.5, fill: '#C2185B' }, q); api.text(q, 9, fs(13.5) * 0.36, `${T} °C · ${vn(m[i], 1)}%`, fs(13.5), '#880E4F', 800); }, 1);
            chips[i] = d;
          });
          let m = mean.slice();
          const plot = i => ({
            drag: () => chips[i], to: [px(CD.T[i]), py(mean[i])], r: 24, say: `Kéo chấm «${CD.T[i]} °C · ${vn(mean[i], 1)}%» vào đúng vị trí trên đồ thị`, hint: `Dóng từ ${CD.T[i]} trên trục nhiệt độ thẳng lên, và từ số phần trăm trên trục đứng sang ngang; thả chấm ở chỗ hai đường gặp nhau`,
            run(next, d) {
              d.style.display = 'none'; api.el('circle', { cx: px(CD.T[i]), cy: py(m[i]), r: 7, fill: '#C2185B', stroke: '#fff', 'stroke-width': 2 }, dots); NL.audio.play('pop');
              if (i === 5) line.setAttribute('points', CD.T.map((T, k) => `${px(T)},${py(m[k])}`).join(' '));
              api.wait(0.3, next);
            }
          });
          K.steps(api, env, [
            {
              run(next) {
                const row = i => [CD.T[i] + ' °C', vn(sA[i]), vn(CD.B[i], 1), vn(CD.C[i], 1), (i === 2 || i === 3) ? { num: mean[i], tol: 0.16, w: 58 } : vn(mean[i], 1)];
                K.form(api, env, {
                  title: 'Độ truyền qua (%) của ba ống mỗi cốc', head: ['Cốc', 'Ống A', 'Ống B', 'Ống C', 'Trung bình'], rows: CD.T.map((T, i) => row(i)),
                  note: 'Ống A: số em vừa đọc. Ống B, C: đã đo sẵn. Trung bình = (A + B + C) : 3.',
                  why: r => `Em cộng ba số của cốc ${CD.T[r]} °C rồi chia cho 3, làm tròn tới một chữ số sau dấu phẩy.`
                }, (vals, card) => api.wait(0.9, () => {
                  card.remove(); m = mean.slice(); mkChips(m); env.store.cdMean = m.slice();
                  env.obs('Trung bình độ truyền qua', CD.T.map((T, i) => `${T} °C: ${vn(m[i], 1)}%`).join(' · ')); env.calc('Trung bình ba ống', '(A + B + C) : 3'); next();
                }));
              }
            }
          ].concat(CD.T.map((T, i) => plot(i)), [
            {
              run(next) {
                env.say('Em nhìn đồ thị rồi trả lời câu hỏi'); env.hint('Trả lời câu hỏi ở khung bên phải');
                const dlt = k => vn(cdR1(m[k] - m[k + 1]), 1);
                env.ask({
                  q: 'Giữa hai mức nhiệt liền nhau nào, độ truyền qua giảm nhiều nhất?', a: 0, o: ['42 °C và 63 °C', '0 °C và 22 °C', '22 °C và 42 °C', '63 °C và 87 °C'],
                  whys: ['', `Từ 0 °C tới 22 °C độ truyền qua chỉ giảm ${dlt(0)} điểm phần trăm: đoạn đồ thị này gần như nằm ngang.`, `Từ 22 °C tới 42 °C độ truyền qua giảm ${dlt(1)} điểm phần trăm. Có một đoạn khác dốc hơn nhiều.`, `Từ 63 °C tới 87 °C độ truyền qua giảm ${dlt(3)} điểm phần trăm. Đoạn ngay trước đó còn dốc hơn.`],
                  e: `Từ 42 °C tới 63 °C độ truyền qua giảm ${dlt(2)} điểm phần trăm, nhiều hơn mọi đoạn khác.`
                }, '📈 Đọc đồ thị', () => { env.obs('Đoạn giảm nhiều nhất', `Giữa 42 °C và 63 °C (giảm ${dlt(2)} điểm phần trăm)`); next(); });
              }
            },
            {
              run(next) {
                env.say('Từ cả bài, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                const f = {
                  q: 'Từ đồ thị, nhiệt độ ảnh hưởng thế nào tới màng tế bào củ dền?', a: 0,
                  o: ['Màng giữ được sắc tố ở nhiệt độ thấp; từ khoảng 42–63 °C màng hỏng và sắc tố rỉ ra nhiều', 'Nhiệt độ tăng bao nhiêu thì sắc tố rỉ ra tăng đều bấy nhiêu', 'Nhiệt độ không ảnh hưởng tới màng tế bào', 'Nhiệt độ càng cao thì màng càng giữ sắc tố tốt hơn'],
                  whys: ['', 'Nếu tăng đều thì đồ thị là một đường thẳng. Đồ thị của em gần như nằm ngang lúc đầu rồi dốc hẳn xuống giữa 42 °C và 63 °C.', 'Độ truyền qua giảm từ gần 100% xuống gần 0%: dịch ngâm đỏ lên rất nhiều khi nhiệt độ tăng.', 'Độ truyền qua thấp nghĩa là dịch đỏ, tức sắc tố đã rỉ ra nhiều. Ở nhiệt độ cao, độ truyền qua thấp nhất.'],
                  e: 'Dịch càng đỏ thì ánh sáng đi qua càng ít. Đồ thị cho thấy sắc tố gần như không rỉ ra ở nhiệt độ thấp và rỉ ra rất nhiều khi nhiệt độ vượt một ngưỡng.'
                };
                env.ask(f, '🧠 Kết luận', () => { env.concl(f.o[0]); next(); });
              }
            },
            { run(next) { env.card({ kicker: '🌡️ Vì sao màng hỏng khi nóng lên?', text: 'Sắc tố đỏ của củ dền nằm trong không bào. Muốn ra ngoài, nó phải vượt qua màng không bào và màng sinh chất. Nhiệt độ cao làm các phân tử chuyển động mạnh hơn: giữa các phân tử phospholipid xuất hiện khe hở, còn protein của màng có thể bị biến tính. Màng không còn giữ được sắc tố.', sub: 'Ở nhiệt độ thấp, màng còn nguyên vẹn nên dịch ngâm gần như trong suốt. Vì vậy rửa củ dền bằng nước lạnh thì nước vẫn trong, còn luộc lên thì cả nồi đỏ.', btn: 'Đã hiểu ➜' }, next); } }
          ]), () => env.finish('Em đã vẽ xong đồ thị và tìm ra khoảng nhiệt độ làm màng hỏng'));
        }
      },
      {
        n: 'Mở rộng: ethanol và màng tế bào', short: 'Ethanol', label: 'Phần 5/5 · Ethanol', say: 'Tính trung bình ba lần đo của mức ethanol 30%', hint: 'Trung bình = tổng ba số chia cho 3, làm tròn tới ba chữ số sau dấu phẩy',
        custom(api, g, env) {
          const mean = CD.EA.map(r => Math.round((r[0] + r[1] + r[2]) / 3 * 1000) / 1000);
          env.title(330, 38);
          const el = (t, a, p) => api.el(t, a, p || g), X0 = 110, X1 = 610, Y0 = 400, Y1 = 96, YM = 0.6, py = v => Y0 - (Y0 - Y1) * v / YM, bw = 56;
          api.text(g, 330, 38 + fs(13.5) + 8, 'Lát củ dền ngâm 15 phút trong ethanol, đo độ hấp thụ ở 460 nm', fs(13.5), '#4A6A8A', 800);
          el('rect', { x: X0, y: Y1, width: X1 - X0, height: Y0 - Y1, fill: '#FFFFFF', stroke: '#8A97A6', 'stroke-width': 2 });
          for (let v = 0; v <= 6; v++) { const y = py(v / 10); el('line', { x1: X0, y1: y, x2: X1, y2: y, stroke: '#E3E8EE', 'stroke-width': 1 }); const a = api.text(g, X0 - 9, y + 5 * env.PH(), vn(v / 10, 1), 14 * env.PH(), '#2F3A45', 800); a.setAttribute('text-anchor', 'end'); }
          const bx = i => X0 + 60 + i * 95, bars = CD.ET.map((c, i) => { api.text(g, bx(i), Y0 + 19 * env.PH(), c + '%', 14 * env.PH(), '#2F3A45', 800); return [el('rect', { x: bx(i) - bw / 2, y: Y0, width: bw, height: 0, fill: '#C2185B', stroke: '#880E4F', 'stroke-width': 1.5 }), api.text(g, bx(i), Y0 - 8, '', 13.5 * env.PH(), '#880E4F', 800)]; });
          api.text(g, (X0 + X1) / 2, Y0 + 19 * env.PH() + fs(14) + 4, 'Nồng độ ethanol', fs(14), INK, 800);
          const yl = api.text(g, 0, 0, 'Độ hấp thụ ở 460 nm', fs(14), INK, 800); yl.setAttribute('transform', `translate(${X0 - 52 * env.PH()},${(Y0 + Y1) / 2}) rotate(-90)`);
          env.fit([20, 14, 660, Y0 + 19 * env.PH() + fs(14) + 14], 'panel');
          const grow = (i, done) => { const t0 = performance.now(); api.loop((dt, now) => { const k = Math.max(0, Math.min(1, (now - t0) / 500)), h = (Y0 - py(mean[i])) * k; bars[i][0].setAttribute('y', Y0 - h); bars[i][0].setAttribute('height', h); if (k >= 1) { bars[i][1].setAttribute('y', Y0 - h - 8); bars[i][1].textContent = vn(mean[i], 3); if (done) done(); return false; } }); };
          K.steps(api, env, [
            {
              run(next) {
                const f3 = v => vn(v, 3);
                K.form(api, env, {
                  title: 'Độ hấp thụ ở 460 nm (ba lần đo)', head: ['Ethanol', 'Lần 1', 'Lần 2', 'Lần 3', 'Trung bình'], rows: CD.ET.map((c, i) => [c + '%', f3(CD.EA[i][0]), f3(CD.EA[i][1]), f3(CD.EA[i][2]), i === 3 ? { num: mean[i], tol: 0.0011, w: 64 } : f3(mean[i])]),
                  note: 'Số đo của một buổi thực hành thật. Độ hấp thụ càng lớn thì dịch càng nhiều sắc tố.',
                  why: () => 'Em cộng ba số của mức 30% rồi chia cho 3, làm tròn tới ba chữ số sau dấu phẩy.'
                }, (vals, card) => api.wait(0.9, () => { card.remove(); env.calc('Trung bình ở ethanol 30%', vn(mean[3], 3)); let n = 0; CD.ET.forEach((c, i) => api.wait(0.18 * i, () => grow(i, () => { if (++n === 5) api.wait(0.4, next); }))); }));
              }
            },
            {
              run(next) {
                env.say('Em nhìn biểu đồ cột rồi trả lời câu hỏi'); env.hint('Trả lời câu hỏi ở khung bên phải');
                const up = k => vn(Math.round((mean[k + 1] - mean[k]) * 1000) / 1000, 3);
                env.ask({
                  q: 'Giữa hai nồng độ ethanol liền nhau nào, độ hấp thụ tăng nhiều nhất?', a: 0, o: ['20% và 30%', '0% và 10%', '10% và 20%', '30% và 40%'],
                  whys: ['', `Từ 0% tới 10% độ hấp thụ chỉ tăng ${up(0)}. Có một đoạn tăng nhiều hơn hẳn.`, `Từ 10% tới 20% độ hấp thụ chỉ tăng ${up(1)}. Có một đoạn tăng nhiều hơn hẳn.`, `Từ 30% tới 40% độ hấp thụ tăng ${up(3)}. Đoạn ngay trước đó tăng nhiều hơn.`],
                  e: `Từ 20% tới 30% độ hấp thụ tăng ${up(2)}, gấp nhiều lần các đoạn khác.`
                }, '📊 Đọc biểu đồ', () => { env.obs('Ethanol: đoạn tăng nhiều nhất', `Giữa 20% và 30% (tăng ${up(2)})`); next(); });
              }
            },
            {
              run(next) {
                env.ask({
                  q: 'Tác động của ethanol và của nhiệt độ lên lát củ dền giống nhau ở điểm nào?', a: 0,
                  o: ['Tới một ngưỡng thì sắc tố rỉ ra tăng vọt', 'Cả hai làm dịch ngâm nhạt màu dần', 'Cả hai không làm sắc tố rỉ ra', 'Cả hai làm sắc tố rỉ ra tăng đều từng bước'],
                  whys: ['', 'Ở cả hai thí nghiệm dịch ngâm đều đậm màu lên: độ truyền qua giảm, độ hấp thụ tăng.', 'Sắc tố có rỉ ra: dịch đỏ lên ở nhiệt độ cao và độ hấp thụ tăng ở ethanol đặc.', 'Nếu tăng đều thì các cột cao lên từng bậc bằng nhau. Ở đây có một bước nhảy lớn giữa 20% và 30%, giống bước giảm lớn giữa 42 °C và 63 °C.'],
                  e: 'Màng tế bào chịu được nhiệt độ thấp và ethanol loãng. Vượt một ngưỡng thì màng hỏng và sắc tố rỉ ra rất nhiều.'
                }, '🧠 So sánh', () => { env.obs('Điểm giống nhau', 'Vượt một ngưỡng (42–63 °C; ethanol 20–30%) thì sắc tố rỉ ra tăng vọt'); next(); });
              }
            }
          ], () => env.finish('Em đã xem xong số đo với ethanol'));
        }
      }
    ]
  });

  // =====================================================================================================
  // TB24 · THỰC BÀO Ở TRÙNG GIÀY
  // Nguồn. Phiếu «Feeding Paramecia» của Flinn Scientific (bản PDF, mở lại 29/12/2026): vẽ một vòng methyl cellulose 3% trên lam, nhỏ giọt dịch nuôi trùng giày vào giữa,
  //   thêm một giọt nấm men đã nhuộm đỏ Congo (nấm men đun sôi nhẹ 5 phút với thuốc nhuộm), đậy lamen, soi ngay; trùng giày nuốt nấm men có khi chỉ sau khoảng 10 giây;
  //   theo dõi một không bào ít nhất 10 phút; đỏ Congo đỏ ở pH 5, xanh ở pH thấp hơn.
  //   Allen & Fok 1983, J. Cell Biol. 97(2): 566–570, https://doi.org/10.1083/jcb.97.2.566 (đọc toàn văn theo PubMed, PMC2112527): các túi acid (acidosome, không phải lysosome)
  //   hoà vào không bào mới sau 15–30 giây; pH trong không bào từ 7,0 xuống 3,0 trong 5 phút; từ phút thứ 8 pH tăng nhanh về trung tính; lysosome chỉ hoà vào không bào
  //   đã từ 8 phút tuổi trở lên. Fok và cs. 1984, Eur. J. Cell Biol. 34: 265–270 (tóm tắt): bốn quá trình: hình thành; acid hoá và cô đặc; hoà lysosome và tiêu hoá; thải bã.
  //   Mast 1947, Biol. Bull. 92: 31–72 (đợt tra nguồn 26/12): với đỏ Congo, không bào ngả xanh trong lúc co nhỏ, nhỏ nhất sau khoảng 8 phút, rồi ngả cam khi phồng lại.
  //   Trang «Paramecium Morphology», Bảo tàng Cổ sinh vật học ĐH California Berkeley: không bào tiêu hoá hình thành ở cuối hầu, đi vòng trong tế bào, bã thải ra ở lỗ thoát.
  // Thẻ kịch bản ghi «lysosome hoà vào làm không bào acid hoá»: bản dựng sửa theo Allen & Fok 1983. Hình vẽ và các số minh hoạ: xem js/lab-spec.js (paramecium).
  // =====================================================================================================
  const tgSpec = env => (env.store.tg = env.store.tg || NL.spec.paramecium({ seed: 9, t: 1.2, on: true }));
  // KK: không bào được theo dõi (không bào thứ hai của mẫu, hình thành lúc T0 = 2,02 phút kể từ khi trùng giày bắt đầu ăn); RING: bán kính vòng đánh dấu (µm)
  const TG = { T: [1, 5, 8, 12], INK: { 'Đỏ': '#C22F22', 'Xanh tím': '#3A4EBE', 'Cam đỏ': '#C9541F' }, PICK: ['Đỏ', 'Xanh tím', 'Cam đỏ'], KK: 1, T0: 2.02, RING: 14 };
  // ảnh nhỏ hình tròn (cạnh n px) cắt từ giữa khung phóng to: vùng rộng um micromet quanh tâm; vẽ thêm vòng nét đứt bán kính ring µm (luôn cùng một cỡ) để so cỡ không bào giữa các ảnh
  function tgThumb(B, um, n, ring) {
    try {
      const cv = B.el.querySelector('canvas'), side = um * B.kb() * cv.width / Math.max(1, B.w), t = document.createElement('canvas'); t.width = t.height = n; const c = t.getContext('2d');
      c.save(); c.beginPath(); c.arc(n / 2, n / 2, n / 2 - 2, 0, 7); c.clip(); c.drawImage(cv, cv.width / 2 - side / 2, cv.height / 2 - side / 2, side, side, 0, 0, n, n); c.restore();
      if (ring) { c.strokeStyle = '#E8A300'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.arc(n / 2, n / 2, ring / um * n, 0, 7); c.stroke(); c.setLineDash([]); }
      c.strokeStyle = '#1B2026'; c.lineWidth = 4; c.beginPath(); c.arc(n / 2, n / 2, n / 2 - 2, 0, 7); c.stroke();
      return t.toDataURL('image/png');
    } catch (e) { return ''; }
  }
  // Sổ theo dõi: bốn ô (phút 1, 5, 8, 12 của một không bào); mỗi ô có ảnh nhỏ của không bào và màu học sinh đã ghi. y: mép trên của sổ.
  // o: { R: bán kính ảnh, hz: true = ô nằm ngang (ảnh bên trái, chữ bên phải; dùng cho màn hình thấp), cols: số ô một hàng (mặc định 4) }. rec: [{ url, col }]. Trả về { cells, h }
  function tgStrip(api, g, x0, y, w, rec, o) {
    o = o || {}; const R = o.R || 40, hz = !!o.hz, cols = o.cols || 4, cw = w / cols, f1 = fs(13.5), f2 = fs(hz ? 12.5 : 13), h = hz ? 2 * R + 12 : 2 * R + 22 + f1 + f2 + 10;
    const cells = TG.T.map((t, i) => {
      const s = api.g(g, x0 + (i % cols) * cw, y + Math.floor(i / cols) * (h + 8)), cx = hz ? 10 + R : cw / 2, cy = hz ? h / 2 : 8 + R;
      api.el('rect', { x: 4, y: 0, width: cw - 8, height: h, rx: 12, fill: '#FFFFFF', stroke: '#C3CCD6', 'stroke-width': 2 }, s);
      const hole = api.el('circle', { cx, cy, r: R - 1, fill: '#EEF1F4', stroke: '#B4BFCA', 'stroke-width': 2, 'stroke-dasharray': '5 5' }, s);
      const img = api.el('image', { x: cx - R, y: cy - R, width: 2 * R, height: 2 * R }, s); img.style.display = 'none';
      let tx;
      if (hz) {
        const tx0 = 2 * R + 16, t1 = api.text(s, tx0, h / 2 - 3, `Phút ${t}`, f1, INK, 800); t1.setAttribute('text-anchor', 'start');
        tx = api.text(s, tx0, h / 2 + f2 * 1.02, '', f2, '#4A6A8A', 800); tx.setAttribute('text-anchor', 'start');
      } else { api.text(s, cw / 2, 2 * R + 14 + f1 * 0.8, `Phút ${t}`, f1, INK, 800); tx = api.text(s, cw / 2, 2 * R + 18 + f1 + f2 * 0.8, '', f2, '#4A6A8A', 800); }
      const c = { set(url, col) { if (url) { img.setAttribute('href', url); img.style.display = ''; hole.style.display = 'none'; } tx.textContent = col || ''; tx.setAttribute('fill', TG.INK[col] || '#4A6A8A'); } };
      if (rec && rec[i]) c.set(rec[i].url, rec[i].col);
      return c;
    });
    const rows = Math.ceil(4 / cols);
    return { cells, h: rows * h + (rows - 1) * 8 };
  }
  D({
    id: 'TB24', code: 'TB 2.4', name: 'Thực bào ở trùng giày', icon: '🦠', grade: 'Sinh học 10 · Trao đổi chất qua màng tế bào (nhập bào, tiêu hoá nội bào)',
    hook: 'Trùng giày chỉ là một tế bào, không có dạ dày hay ruột, vậy mà vẫn «ăn» được nấm men. Thức ăn đi đâu và biến đổi thế nào bên trong tế bào?',
    goal: 'Em cho trùng giày ăn nấm men đã nhuộm đỏ Congo, một chất đổi màu theo độ acid, rồi bám theo một không bào tiêu hoá trong 12 phút để xem điều gì xảy ra với thức ăn.',
    predict: { q: 'Trùng giày nuốt nấm men đã nhuộm đỏ Congo, chất đổi màu theo độ acid. Em dự đoán màu của nấm men trong một không bào tiêu hoá thay đổi thế nào trong 12 phút?', o: ['Đỏ, rồi xanh tím, rồi ngả cam đỏ trở lại', 'Giữ nguyên màu đỏ', 'Đỏ rồi mất màu hẳn', 'Xanh tím ngay từ đầu rồi giữ nguyên'], a: 0 },
    truth: 'nấm men trong không bào đỏ lúc đầu, chuyển xanh tím sau khoảng 5 phút trong lúc không bào co nhỏ, rồi ngả cam đỏ khi không bào phồng lại sau phút thứ 8.',
    param: 'Dịch nuôi trùng giày · nấm men nhuộm đỏ Congo · methyl cellulose 3% · lam kính, lamen · kính hiển vi, vật kính 4×, 10×, 40×',
    conclusion: 'Lông bơi cuốn nấm men dọc rãnh miệng vào cuối hầu, nơi không bào tiêu hoá hình thành. Trong không bào, nấm men đổi từ đỏ sang xanh tím (dịch trở nên acid, không bào co nhỏ), rồi ngả cam đỏ khi không bào phồng lại (dịch bớt acid, thức ăn được tiêu hoá). Trùng giày tiêu hoá thức ăn ngay bên trong tế bào.',
    note: 'Mẫu trong thị trường là hình vẽ. Cách làm tiêu bản theo phiếu «Feeding Paramecia» của Flinn Scientific: vòng methyl cellulose 3%, nhỏ dịch nuôi rồi nấm men nhuộm đỏ Congo, soi ngay, theo dõi một không bào ít nhất 10 phút. Số đo: pH trong không bào từ 7,0 xuống 3,0 trong 5 phút, tăng trở lại từ phút thứ 8; lysosome chỉ hoà vào không bào từ 8 phút tuổi (Allen và Fok, 1983, J. Cell Biol. 97: 566–570). Không bào co nhỏ nhất sau khoảng 8 phút rồi phồng lại; với đỏ Congo, màu ngả xanh rồi ngả cam (Mast, 1947, Biol. Bull. 92: 31–72). Trùng giày Paramecium caudatum dài 170–330 µm (Wikipedia tiếng Anh), web vẽ 230 µm; một buổi thực hành thật tại Trường ĐHSP Hà Nội đo được khoảng 162,5 µm. Bề rộng thị trường 0,45 mm ở vật kính 40× là số tính cho kính ảo của web (18 mm : 40). Số minh hoạ: mức co của không bào, khoảng 2 phút có một không bào mới, đường đi của không bào trong tế bào; các chấm trùng giày trong bình nuôi vẽ to hơn thật nhiều lần.',
    tests: [
      {
        n: 'Làm tiêu bản trùng giày', short: 'Làm tiêu bản', label: 'Phần 1/5 · Tiêu bản', say: 'Em chọn cách để quan sát được trùng giày', hint: 'Chọn một cách làm ở bảng bên phải',
        custom(api, g, env) {
          tgSpec(env);
          // bình nuôi trùng giày (để biết mẫu lấy từ đâu); các chấm trắng bơi trong bình là trùng giày, vẽ to hơn thật nhiều lần cho dễ thấy
          const src = api.g(g, 0, 0), jar = api.g(src, 196, 214), je = (t, a) => api.el(t, a, jar);
          je('ellipse', { cx: 4, cy: 88, rx: 92, ry: 11, fill: 'rgba(60,50,30,.13)' });
          je('path', { d: 'M-30 -96 L-30 -52 L-78 70 Q-82 86 -64 86 L64 86 Q82 86 78 70 L30 -52 L30 -96 Z', fill: 'rgba(222,240,252,.5)', stroke: '#7FA6C4', 'stroke-width': 3.2, 'stroke-linejoin': 'round' });
          je('path', { d: 'M-52 6 L-75 70 Q-78 82 -64 82 L64 82 Q78 82 75 70 L52 6 Z', fill: 'rgba(176,196,150,.55)' });
          const rnd = SC.rng(24), swim = [];
          for (let i = 0; i < 9; i++) { const y = 16 + rnd() * 56, hw = 44 + (y - 6) * 0.36, a = rnd() * 6.283; swim.push({ x: (rnd() * 2 - 1) * hw, y, a, v: 11 + rnd() * 9, turn: 0, el: je('ellipse', { cx: 0, cy: 0, rx: 3.4, ry: 1.4, fill: 'rgba(250,252,244,.96)', stroke: 'rgba(96,110,92,.75)', 'stroke-width': 0.6 }) }); }
          api.loop(dt => {
            if (!jar.isConnected) return false; const d = Math.min(0.05, dt || 0.016);
            swim.forEach(q => {
              q.turn -= d; if (q.turn <= 0) { q.turn = 0.4 + rnd() * 1.2; q.a += (rnd() - 0.5) * 2.2; }
              q.x += Math.cos(q.a) * q.v * d; q.y += Math.sin(q.a) * q.v * d * 0.6;
              const hw = 44 + (q.y - 6) * 0.36; if (q.y < 14) { q.y = 14; q.a = -q.a; } if (q.y > 74) { q.y = 74; q.a = -q.a; } if (q.x < -hw) { q.x = -hw; q.a = Math.PI - q.a; } if (q.x > hw) { q.x = hw; q.a = Math.PI - q.a; }
              q.el.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(Math.atan2(Math.sin(q.a) * 0.6, Math.cos(q.a)) * 57.3).toFixed(0)})`);
            });
          });
          je('rect', { x: -36, y: -104, width: 72, height: 12, rx: 5, fill: 'rgba(222,240,252,.8)', stroke: '#7FA6C4', 'stroke-width': 3 });
          api.text(src, 196, 326, 'Bình nuôi trùng giày', fs(15), '#4A6A8A', 800);
          const P = prepScene(api, g, env, { shelf: [{ id: 'mc', kind: 'bottle', n: 'Methyl|cellulose 3%', c: 'rgba(226,226,204,.9)' }, { id: 'lamen', kind: 'cover', n: 'Lamen' }, { id: 'tg', kind: 'bottle', n: 'Dịch nuôi|trùng giày', c: 'rgba(176,196,150,.75)' }, { id: 'men', kind: 'bottle', n: 'Nấm men|đỏ Congo', c: 'rgba(214,66,52,.88)' }] });
          const S = P.S; let dropEl = null;
          // cảnh hai chặng: lúc chọn cách làm chỉ hiện bình nuôi (to, cạnh bảng chọn); chọn xong mới bày lam kính và kệ lọ
          const rest = [...g.children].filter(n => n !== src && n !== env.F.box).concat(Object.keys(P.it).map(k => P.it[k])), FULL = ['x', 'y', 'width', 'height'].map(k => env.F.box.getAttribute(k));
          const setBox = b => ['x', 'y', 'width', 'height'].forEach((k, i) => env.F.box.setAttribute(k, b[i]));
          rest.forEach(n => { n.style.display = 'none'; }); setBox([92, 96, 208, 244]); env.refit('panel', true);
          const open = { run(next) { rest.forEach(n => { n.style.display = ''; }); setBox(FULL); env.refit('full', true); api.wait(0.45, next); } };
          K.steps(api, env, [
            {
              ask: {
                n: 'Cách giữ trùng giày trong thị trường', q: 'Trùng giày bơi rất nhanh. Em làm gì để quan sát được nó dưới kính?', o: [
                  { t: 'Vẽ một vòng methyl cellulose 3% rồi nhỏ dịch nuôi vào giữa', ok: true, good: 'Methyl cellulose là dung dịch đặc sánh. Trùng giày bơi trong đó chậm hẳn lại nhưng vẫn sống và vẫn bắt mồi, nên em theo dõi được nó.' },
                  { t: 'Hơ lam trên ngọn lửa cho trùng giày đứng yên', bad: 'Trùng giày đứng yên thật, vì nó đã chết. Tế bào chết không còn cuốn nấm men vào, không còn không bào tiêu hoá nào để theo dõi.', sub: 'Làm cho trùng giày bơi chậm lại, không làm nó chết.' },
                  { t: 'Cứ soi bình thường rồi đẩy lam đuổi theo', bad: 'Ở vật kính 40×, thị trường chỉ rộng 0,45 mm. Trùng giày lướt qua trước khi em kịp nhìn, và em không thể bám theo một không bào suốt 10 phút.', sub: 'Làm cho trùng giày bơi chậm lại.' }]
              }
            },
            open,
            P.drop('mc', 'rgba(226,226,204,.9)', 'Kéo lọ methyl cellulose 3% tới lam kính để vẽ một vòng dung dịch sánh', { dropColor: 'rgba(214,214,190,.95)', effect() { const p = S.P(S.cu, 0); api.el('ellipse', { cx: p[0], cy: p[1], rx: 58, ry: 21, fill: 'none', stroke: 'rgba(206,206,178,.95)', 'stroke-width': 9 }, S.lay); api.el('ellipse', { cx: p[0], cy: p[1], rx: 58, ry: 21, fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 2, 'stroke-dasharray': '14 22' }, S.lay); } }),
            P.drop('tg', 'rgba(176,196,150,.6)', 'Kéo lọ dịch nuôi trùng giày tới lam: nhỏ một giọt vào giữa vòng', { dropColor: 'rgba(176,196,150,.95)', effect() { dropEl = S.drop('rgba(186,206,165,.6)', 36); } }),
            P.drop('men', 'rgba(214,66,52,.9)', 'Kéo lọ nấm men nhuộm đỏ Congo tới lam: nhỏ thêm một giọt vào giọt dịch nuôi', { dropColor: 'rgba(214,66,52,.95)', effect() { if (dropEl) dropEl.setAttribute('fill', 'rgba(226,150,130,.66)'); const p = S.P(S.cu, 0); [[-14, -3], [6, 4], [16, -5], [-4, 6], [0, -6]].forEach(q => api.el('circle', { cx: p[0] + q[0], cy: p[1] + q[1], r: 1.6, fill: '#D63A2C' }, S.lay)); } }),
            P.cover('lamen', 'Kéo lamen đậy lên giọt dịch'),
            {
              ask: {
                n: 'Lúc đem tiêu bản đi soi', q: 'Tiêu bản đã xong. Khi nào em đem soi?', o: [
                  { t: 'Soi ngay', ok: true, good: 'Trùng giày nuốt nấm men có khi chỉ sau khoảng 10 giây. Soi ngay thì em bắt gặp được một không bào tiêu hoá từ lúc nó vừa hình thành và tính được tuổi của nó.' },
                  { t: 'Để yên khoảng 30 phút rồi mới soi', bad: 'Sau 30 phút, trong tế bào đã có nhiều không bào ở đủ mọi giai đoạn. Em không còn biết không bào nào hình thành lúc nào, nên không tính được tuổi của nó.', sub: 'Em cần thấy một không bào từ lúc nó vừa hình thành.' },
                  { t: 'Chờ nấm men lắng hết xuống rồi soi', bad: 'Trùng giày nuốt nấm men có khi chỉ sau khoảng 10 giây. Chờ thêm thì em lỡ mất lúc những không bào đầu tiên hình thành.', sub: 'Em cần thấy một không bào từ lúc nó vừa hình thành.' }]
              }
            }
          ], () => { env.obs('Tiêu bản trùng giày', 'Giọt dịch nuôi trùng giày và nấm men nhuộm đỏ Congo, nằm trong vòng methyl cellulose 3%, dưới lamen'); env.obs('Lúc soi', 'Soi ngay sau khi đậy lamen'); env.finish('Tiêu bản đã xong: đem soi ngay khi trùng giày đang ăn'); });
        }
      },
      {
        n: 'Tìm trùng giày dưới kính', short: 'Soi kính', label: 'Phần 2/5 · Soi kính', say: 'Kéo tiêu bản đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const spec = tgSpec(env); spec.st.on = true; spec.st.t = 1.2;
          const T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4, tint: 'rgba(226,150,130,.6)' });
          K.steps(api, env, [
            T.place(),
            T.focus('Kéo thanh «Ốc chỉnh thô» tới khi thấy các chấm thuôn dài: đó là trùng giày'),
            T.center([0, 0], 'Đưa con trùng giày được khoanh vào giữa thị trường', 260),
            T.obj(10), T.focus(),
            T.center([0, 0], 'Đưa con trùng giày được khoanh vào đúng giữa thị trường để soi kĩ hơn', 60),
            T.obj(40), T.focus(),
            T.ask({
              q: 'Ở vật kính 40×, thị trường rộng 0,45 mm. Con trùng giày dài bằng khoảng một nửa đường kính thị trường. Nó dài khoảng bao nhiêu?', a: 1,
              o: ['Khoảng 0,02 mm', 'Khoảng 0,2 mm', 'Khoảng 2 mm', 'Khoảng 20 mm'],
              whys: ['0,02 mm chỉ bằng khoảng một phần hai mươi đường kính thị trường. Con trùng giày em thấy dài hơn thế nhiều.', '', '2 mm dài hơn cả đường kính thị trường (0,45 mm). Nếu dài 2 mm, em chỉ thấy được một đoạn của nó.', '20 mm là 2 cm, dài gấp hơn 40 lần đường kính thị trường.'],
              e: 'Một nửa của 0,45 mm là khoảng 0,2 mm, tức khoảng 200 µm. Cả con trùng giày ấy chỉ là một tế bào.'
            }, '📏 Ước lượng', () => env.obs('Kích thước trùng giày', 'Dài khoảng 0,2 mm (chiếm khoảng một nửa thị trường 0,45 mm ở vật kính 40×)'))
          ], () => env.finish('Trùng giày đã nằm giữa thị trường ở vật kính 40×'));
        }
      },
      {
        n: 'Nhận biết các bộ phận của trùng giày', short: 'Bộ phận', label: 'Phần 3/5 · Bộ phận', say: 'Quan sát khung phóng to: trùng giày đang ăn nấm men', hint: 'Khung bên phải vẽ to vùng nằm trong ô nét đứt ở giữa thị trường',
        custom(api, g, env) {
          const spec = tgSpec(env), st = spec.st; st.on = true; st.t = 1.2;
          const ph = env.PH() > 1, Y1 = ph ? 46 : 50, ZH = ph ? 240 : 330, RR = ph ? 88 : 104, bx = 2 * RR + (ph ? 20 : 24), bw = 690 - bx, DIV = 124;   // khung rộng 124 vạch × 2 µm = 248 µm: con trùng giày dài 230 µm nằm trọn trong khung
          const V = SC.view(api, g, { cx: RR + 8, cy: Y1 + RR, R: RR, spec, obj: 40, x: 0, y: 0, on: true });
          V.S.af = true; V.S.lampK = 1.22; V.S.lock.pan = true; V.S.hideMarks = true;
          const frame = api.el('rect', { x: bx, y: Y1, width: bw, height: ZH, rx: 10, fill: '#07090B' }, g);
          const t1 = api.text(g, bx + 4, Y1 - 10, 'Vùng trong ô nét đứt, phóng to', fs(15), INK, 800); t1.setAttribute('text-anchor', 'start');
          api.text(g, RR + 8, Y1 + 2 * RR + 26, ph ? 'Vật kính 40×' : 'Thị trường · vật kính 40×', fs(14), INK, 800);
          env.fit([0, 18, 700, Y1 + ZH + 8], 'full');
          const B = SC.band(api, V, frame, { from: 50 - DIV / 2, to: 50 + DIV / 2 }); B.lock = true;
          const um = DIV * V.gratUm(); V.S.zbox = { w: um, h: um * ZH / bw }; V.redraw(); NL._zoom = { V, B, spec };   // để bộ kiểm thử chạm thật vào khung
          const LBL = [
            { k: 'cilia', n: 'Lông bơi', ask: 'lông bơi', tip: 'Lông bơi là lớp lông tơ phủ quanh thân, đang đập liên tục.' },
            { k: 'groove', n: 'Rãnh miệng', ask: 'rãnh miệng', tip: 'Rãnh miệng là dải lõm ở một bên thân, nơi nấm men đang trôi vào.' },
            { k: 'cv', n: 'Không bào co bóp', ask: 'không bào co bóp (túi trong suốt, có ống toả ra)', tip: 'Không bào co bóp trong suốt, cứ phồng lên rồi xẹp xuống, quanh nó có các ống toả hình sao.' },
            { k: 'fv', n: 'Không bào tiêu hoá', ask: 'một không bào tiêu hoá (túi chứa nấm men đỏ)', tip: 'Không bào tiêu hoá là túi tròn nằm trong tế bào, bên trong có nấm men màu đỏ.' }];
          const NAME = { fv: 'một không bào tiêu hoá', cv: 'một không bào co bóp', groove: 'rãnh miệng', cilia: 'lông bơi', nucleus: 'nhân lớn', body: 'tế bào chất' };
          K.steps(api, env, [
            {
              run(next) {
                let i = 0;
                const one = () => {
                  if (i >= LBL.length) { B.tapHandler = V.tapHandler = null; env.auto(null); api.wait(0.7, next); return; }
                  const L = LBL[i]; env.say(`Gắn nhãn ${i + 1}/${LBL.length} · Chạm vào ${L.ask}`); env.hint('Chạm ngay trong khung phóng to. ' + L.tip);
                  B.tapHandler = V.tapHandler = pt => {
                    if (spec.test(L.k, pt.x, pt.y, V)) { const h = spec.hit(pt.x, pt.y, V), q = h && h.k === L.k && (L.k === 'fv' || L.k === 'cv') ? h : pt; V.mark(q.x, q.y, L.n); NL.audio.play('pop'); i++; one(); return; }
                    const h = spec.hit(pt.x, pt.y, V); env.miss();
                    env.toast((h ? `Chỗ em vừa chạm là ${NAME[h.k]}. ` : 'Chỗ em vừa chạm nằm ngoài tế bào. ') + L.tip);
                  };
                  env.auto(() => { const q = spec.find(L.k, V); if (!q) return false; B.tapHandler({ x: q[0], y: q[1] }); return 'label'; });
                };
                one();
              }
            },
            {
              run(next) {
                env.refit('panel', true); env.say('Quan sát trùng giày đang ăn rồi trả lời câu hỏi ở khung bên phải'); env.hint('Nhìn các tế bào nấm men màu đỏ đang trôi ở rãnh miệng');
                env.ask({
                  q: 'Nấm men màu đỏ đi vào tế bào trùng giày bằng đường nào?', a: 0,
                  o: ['Lông bơi cuốn nấm men dọc rãnh miệng vào khoang miệng', 'Nấm men thấm qua khắp bề mặt tế bào', 'Nấm men đi vào qua không bào co bóp', 'Nấm men tự bơi vào trong tế bào'],
                  whys: ['', 'Tế bào nấm men lớn hơn rất nhiều so với những chất thấm được qua màng. Em nhìn lại rãnh miệng: nấm men đang trôi dọc theo đó.', 'Không bào co bóp chỉ phồng lên rồi xẹp xuống tại chỗ, không có tế bào nấm men nào đi vào nó.', 'Nấm men trong tiêu bản đã được đun sôi khi nhuộm nên không tự di chuyển. Em nhìn lông bơi ở rãnh miệng: chính chúng tạo dòng nước cuốn nấm men đi.'],
                  e: 'Lông bơi ở rãnh miệng đập tạo dòng nước, dồn nấm men vào khoang miệng rồi xuống cuối hầu. Ở đó màng tế bào bao lấy thức ăn thành một không bào tiêu hoá.'
                }, '🔎 Quan sát', () => { env.obs('Đường đi của thức ăn', 'Lông bơi cuốn nấm men dọc rãnh miệng vào khoang miệng'); next(); });
              }
            }
          ], () => env.finish('Em đã nhận ra bốn bộ phận của trùng giày và đường đi của thức ăn'));
        }
      },
      {
        n: 'Theo dõi một không bào tiêu hoá', short: 'Theo dõi', label: 'Phần 4/5 · Theo dõi', say: 'Quan sát cuối hầu: nấm men đang được dồn lại thành một không bào tiêu hoá mới', hint: 'Nhìn khung phóng to: nấm men đỏ đang được dồn vào cuối hầu',
        custom(api, g, env) {
          const spec = tgSpec(env), st = spec.st; st.on = true; st.t = TG.T0 - 0.25;
          const ph = env.PH() > 1, Y1 = ph ? 46 : 50, ZH = ph ? 236 : 268, RR = ph ? 88 : 104, bx = 2 * RR + (ph ? 20 : 24), bw = 690 - bx, gp = spec.gullet(), DIV = 44;
          // thị trường tròn (toàn cảnh) bên trái, khung phóng to vùng giữa thị trường bên phải, sổ theo dõi ở dưới
          const V = SC.view(api, g, { cx: RR + 8, cy: Y1 + RR, R: RR, spec, obj: 40, x: gp[0], y: gp[1], on: true });
          V.S.af = true; V.S.lampK = 1.22; V.S.lock.pan = true; V.S.hideMarks = true;
          const frame = api.el('rect', { x: bx, y: Y1, width: bw, height: ZH, rx: 10, fill: '#07090B' }, g);
          const t1 = api.text(g, bx + 4, Y1 - 10, 'Vùng trong ô nét đứt, phóng to', fs(15), INK, 800); t1.setAttribute('text-anchor', 'start');
          if (!ph) api.text(g, RR + 8, Y1 + 2 * RR + 26, 'Thị trường · vật kính 40×', fs(14), INK, 800);
          const sy = Y1 + ZH + 10, strip = tgStrip(api, g, 6, sy, 688, null, { R: ph ? 32 : 40, hz: ph }), cells = strip.cells, yB = sy + strip.h + 4;
          env.formFit = 'form'; env.fit([0, 18, 700, yB], 'form');
          const B = SC.band(api, V, frame, { from: 50 - DIV / 2, to: 50 + DIV / 2 }); B.lock = true;
          const um = DIV * V.gratUm(); V.S.zbox = { w: um, h: um * ZH / bw }; V.redraw(); NL._zoom = { V, B, spec };   // để bộ kiểm thử chạm thật vào khung
          // cột bên phải (chỗ của bảng ghi): đồng hồ và dòng thời gian của không bào đang theo dõi. Vẽ ngoài nhóm cảnh để không làm lệch phép căn; ẩn đi khi bảng ghi hiện.
          const F = env.F, Rf = env.region('form'), Ra = env.region('full'), cL = (Rf.xR - F.tx) / F.k + 14, cR = (Ra.xR - F.tx) / F.k - 6, cx = (cL + cR) / 2;
          const hC = fs(15) + fs(12.5) + 20, yT = Y1 + (ph ? 16 : 18), ya = yT + hC + (ph ? 32 : 50), yb = yB - 16, ax = cx - (ph ? 58 : 52), yOf = a => ya + (yb - ya) * Math.max(0, Math.min(12, a)) / 12;
          let ck, mark, prog; const dots = [], labs = [];
          const tl = env.item(0, 0, d => {
            api.text(d, cx, yT, 'Tuổi của không bào', fs(15), INK, 800);
            ck = K.clock(api, d, cx, yT + 12 + hC / 2);
            api.el('line', { x1: ax, y1: ya, x2: ax, y2: yb, stroke: '#C3CCD6', 'stroke-width': 7, 'stroke-linecap': 'round' }, d);
            prog = api.el('line', { x1: ax, y1: ya, x2: ax, y2: ya, stroke: '#E0B23A', 'stroke-width': 7, 'stroke-linecap': 'round' }, d);
            api.el('circle', { cx: ax, cy: ya, r: 5, fill: '#8A97A6' }, d);
            TG.T.forEach((t, i) => { dots[i] = api.el('circle', { cx: ax, cy: yOf(t), r: 9, fill: '#FFFFFF', stroke: '#8A97A6', 'stroke-width': 3 }, d); labs[i] = api.text(d, ax + 22, yOf(t) + fs(13.5) * 0.36, `Phút ${t}`, fs(13.5), INK, 800); labs[i].setAttribute('text-anchor', 'start'); });
            mark = api.el('path', { d: 'M-25 -9 L-10 0 L-25 9 Z', fill: '#B3541E' }, d);
          });
          const tick = speed => {
            const a = st.t - TG.T0, y = yOf(a);
            ck.set(a < 0 ? '⏱ Chưa hình thành' : a < 1 ? `⏱ Tuổi: ${Math.round(a * 60)} giây` : `⏱ Tuổi: ${vn(a, 1)} phút`, speed ? `⏩ tua nhanh ${speed} lần` : '⏸ đang dừng');
            mark.setAttribute('transform', `translate(${ax} ${y})`); prog.setAttribute('y2', y);
          };
          tick(0);
          // bám theo không bào đã đánh dấu: tâm khung trượt dần về phía không bào, vòng nét đứt màu vàng (luôn cùng một cỡ) khoanh quanh nó
          let follow = false; const rec = [];
          const lp = api.loop(() => { if (!follow) return; const q = spec.vac(TG.KK); if (!q) return; const S = V.S; V.set({ x: S.x + (q.x - S.x) * 0.22, y: S.y + (q.y - S.y) * 0.22 }); V.ringAt(q.x, q.y, TG.RING, '#FFD54A'); });
          // tua nhanh tới lúc không bào được theo dõi tròn «age» phút tuổi
          const run = (age, ms, say) => ({
            run(next) {
              const from = st.t, to = TG.T0 + age, speed = Math.max(2, Math.round((to - from) * 60 / (ms / 1000))); let t0 = 0, fin = false;
              env.say(say); env.hint('Đồng hồ đang tua nhanh. Em theo dõi màu và cỡ của không bào trong khung phóng to.');
              api.loop((dt, now) => { if (!t0) t0 = now; const k = Math.max(0, Math.min(1, (now - t0) / ms)); st.t = from + (to - from) * k; tick(k < 1 ? speed : 0); if (k >= 1 && !fin) { fin = true; api.wait(0.45, next); return false; } });
            }
          });
          // ghi một mốc: web chụp ảnh nhỏ của không bào vào sổ theo dõi, học sinh tự ghi màu và tự so cỡ với ảnh của mốc trước
          const SIZE = ['Nhỏ hơn', 'Như cũ', 'To hơn'];
          const note = (i, cmp) => ({
            run(next) {
              tl.style.display = 'none';
              rec[i] = { url: tgThumb(B, 46, 140, TG.RING), col: '' }; cells[i].set(rec[i].url, ''); NL.audio.play('drop');
              const rows = [['Màu của nấm men', { pick: TG.PICK, a: [0, 1, 1, 2][i] }]];
              if (cmp) rows.push([`Cỡ, so với ảnh phút ${cmp.t}`, { pick: SIZE, a: cmp.a }]);
              env.say(`Phút thứ ${TG.T[i]}: ghi điều em thấy ở không bào đang theo dõi`); env.hint('Nhìn không bào trong vòng nét đứt màu vàng rồi chọn từng ô và bấm «Kiểm tra»');
              K.form(api, env, {
                title: `Không bào ở phút thứ ${TG.T[i]}`, head: ['Điều em thấy', 'Em ghi'], rows,
                why: r => (r ? `Em so hai ảnh «Phút ${cmp.t}» và «Phút ${TG.T[i]}» trong sổ theo dõi. Vòng nét đứt ở hai ảnh to bằng nhau.` : i === 3 ? 'Màu lúc này không còn xanh tím, cũng không đỏ tươi như lúc đầu. Em nhìn kĩ lại nhé.' : 'Em nhìn các tế bào nấm men nằm giữa vòng nét đứt màu vàng: chúng có màu gì?')
              }, (vals, card) => api.wait(0.7, () => {
                card.remove(); rec[i].col = vals[0][1]; cells[i].set(rec[i].url, rec[i].col);
                dots[i].setAttribute('fill', TG.INK[rec[i].col] || '#FFFFFF'); labs[i].textContent = `Phút ${TG.T[i]} ✓`;
                tl.style.display = ''; env.refit('form', true); NL.audio.play('ting'); next();
              }));
            }
          });
          K.steps(api, env, [
            run(0.35, 5200, 'Quan sát cuối hầu: nấm men đang được dồn lại thành một không bào tiêu hoá mới'),
            {
              run(next) {
                env.say('Chạm vào không bào vừa hình thành ở cuối hầu để đánh dấu nó'); env.hint('Trong khung phóng to, chạm vào túi tròn chứa nấm men đỏ nằm ngay cuối hầu');
                const pick = pt => {
                  const h = spec.hit(pt.x, pt.y, V);
                  if (h && h.k === 'fv' && h.kk === TG.KK) { B.tapHandler = V.tapHandler = null; env.auto(null); follow = true; NL.audio.play('pop'); env.toast('Đã đánh dấu: vòng nét đứt màu vàng sẽ đi theo không bào này'); api.wait(0.9, next); return; }
                  env.miss(); env.toast(h && h.k === 'fv' ? 'Không bào này hình thành từ trước rồi. Em tìm không bào vừa tách ra ở cuối hầu.' : 'Chưa trúng. Không bào mới là túi tròn chứa nấm men đỏ, nằm ngay cuối hầu.');
                };
                B.tapHandler = V.tapHandler = pick;
                env.auto(() => { const q = spec.vac(TG.KK); if (!q) return false; pick({ x: q.x, y: q.y }); return 'tap'; });
              }
            },
            run(1, 3800, 'Không bào rời cuối hầu, trôi vào trong tế bào (đồng hồ đang tua nhanh)'),
            note(0),
            run(5, 7000, 'Theo dõi không bào tới phút thứ 5 (đồng hồ đang tua nhanh)'),
            note(1, { t: 1, a: 0 }),
            run(8, 5200, 'Theo dõi không bào tới phút thứ 8 (đồng hồ đang tua nhanh)'),
            note(2, { t: 1, a: 0 }),
            run(12, 6400, 'Theo dõi không bào tới phút thứ 12 (đồng hồ đang tua nhanh)'),
            note(3, { t: 8, a: 2 })
          ], () => {
            lp.stop(); tl.style.display = 'none'; env.store.tgRec = rec.slice();
            env.obs('Màu nấm men trong không bào', 'Phút 1: đỏ · phút 5: xanh tím · phút 8: xanh tím · phút 12: cam đỏ'); env.obs('Cỡ của không bào', 'Co nhỏ dần tới phút 8, rồi phồng lại ở phút 12');
            env.finish('Em đã theo dõi một không bào tiêu hoá suốt 12 phút');
          });
        }
      },
      {
        n: 'Điều gì xảy ra trong không bào?', short: 'Giải thích', label: 'Phần 5/5 · Giải thích', say: 'Em nhìn sổ theo dõi rồi trả lời câu hỏi ở khung bên phải', hint: 'So màu của nấm men ở bốn ảnh rồi trả lời câu hỏi',
        custom(api, g, env) {
          const ph = env.PH() > 1, rec = env.store.tgRec || TG.T.map((t, i) => ({ url: '', col: ['Đỏ', 'Xanh tím', 'Xanh tím', 'Cam đỏ'][i] }));
          // Màn hình thấp có hai bố cục: lúc trả lời câu hỏi chỉ hiện sổ theo dõi xếp 2 × 2 (ảnh to) trong khung rộng 460; lúc xếp thẻ thì khung rộng 900 (thẻ ít dòng hơn) với một sổ theo dõi riêng xếp một hàng.
          const BW = ph ? 900 : 700, AW = ph ? 460 : 700, TT = ['Sổ theo dõi của em', 'Điều gì xảy ra trong không bào?'], ttl = env.title(AW / 2, 38, ph ? TT[0] : TT[1]), sA = api.g(g, 0, 0), cg = api.g(g, 0, 0);
          const strip = ph ? tgStrip(api, sA, 6, 54, AW - 12, rec, { R: 50, hz: true, cols: 2 }) : tgStrip(api, sA, 6, 54, 688, rec, { R: 62 }), sB = ph ? tgStrip(api, cg, 6, 54, BW - 12, rec, { R: 40, hz: true }) : strip;
          // bốn thẻ mô tả, xếp lộn thứ tự: A = lysosome hoà vào, tiêu hoá (việc 3) · B = hình thành (1) · C = thải bã (4) · D = acid hoá, co nhỏ (2). Chỉ hiện sau câu hỏi đầu.
          const CARD = [['A', 'Lysosome hoà vào không bào, đưa enzyme tới. Thức ăn bị phân giải, dịch bớt acid, không bào phồng lại.'], ['B', 'Lông bơi dồn nấm men xuống cuối hầu. Màng bao lấy thức ăn thành một túi rồi túi tách ra.'], ['C', 'Phần không tiêu hoá được bị đẩy ra ngoài qua lỗ thoát trên màng tế bào.'], ['D', 'Các túi nhỏ chứa acid hoà vào không bào. Dịch bên trong acid dần, không bào co nhỏ lại.']];
          const y0 = 54 + sB.h + 12, cw = (BW - 20) / 2, lf = fs(15), per = Math.floor((cw - 66) / (lf * 0.57));
          const wrap = t => { const out = []; let cur = ''; t.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > per) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) out.push(cur.trim()); return out; };
          const LN = CARD.map(c => wrap(c[1])), chh = Math.max.apply(null, LN.map(l => l.length)) * (lf + 4) + 20;
          CARD.forEach((cd, i) => {
            const s = api.g(cg, 6 + (i % 2) * (cw + 8), y0 + Math.floor(i / 2) * (chh + 8));
            api.el('rect', { x: 0, y: 0, width: cw, height: chh, rx: 12, fill: '#FFFDF4', stroke: '#E0B23A', 'stroke-width': 2.2 }, s);
            api.el('circle', { cx: 25, cy: chh / 2, r: 16, fill: '#E0B23A' }, s); api.text(s, 25, chh / 2 + fs(16) * 0.36, cd[0], fs(16), '#FFFFFF', 800);
            LN[i].forEach((ln, k) => { const tx = api.text(s, 52, 12 + lf * 0.82 + k * (lf + 4), ln, lf, INK, 800); tx.setAttribute('text-anchor', 'start'); });
          });
          cg.style.display = 'none';
          env.formFit = 'form'; env.fit([0, 18, AW, 54 + strip.h + 6], 'panel');
          const lay = cards => {
            cg.style.display = cards ? '' : 'none'; if (ph) { sA.style.display = cards ? 'none' : ''; ttl.setAttribute('x', cards ? BW / 2 : AW / 2); ttl.textContent = TT[cards ? 1 : 0]; }
            const F = env.F; if (F && F.box) { F.box.setAttribute('width', cards ? BW : AW); F.box.setAttribute('height', (cards ? y0 + 2 * chh + 14 : 54 + strip.h + 6) - 18); }
          };
          K.steps(api, env, [
            {
              run(next) {
                env.ask({
                  q: 'Nấm men trong không bào đổi từ đỏ sang xanh tím. Điều gì đã thay đổi bên trong không bào?', a: 0,
                  o: ['Dịch trong không bào đã trở nên acid', 'Không bào vừa nhận thêm thuốc nhuộm màu xanh', 'Nấm men trong không bào đã sinh sản thêm', 'Không bào đã bị không bào co bóp hút hết nước'],
                  whys: ['', 'Trong tiêu bản chỉ có một thuốc nhuộm là đỏ Congo. Chất này tự đổi màu khi môi trường quanh nó thay đổi.', 'Nấm men đã được đun sôi khi nhuộm nên không còn sinh sản. Màu đổi là do chất nhuộm trên nấm men gặp môi trường khác đi.', 'Không bào co bóp nằm ở chỗ khác và chỉ bơm nước ra khỏi tế bào. Mất nước không làm đỏ Congo đổi sang xanh tím.'],
                  e: 'Đỏ Congo là chất chỉ thị pH: đỏ khi pH từ khoảng 5 trở lên, xanh tím khi pH xuống gần 3. Nấm men chuyển xanh tím nghĩa là dịch trong không bào đã rất acid.'
                }, '🔎 Đọc sổ theo dõi', () => { env.obs('Nấm men đổi từ đỏ sang xanh tím', 'Dịch trong không bào đã trở nên acid'); next(); });
              }
            },
            {
              run(next) {
                lay(true);
                env.say('Đọc bốn thẻ A, B, C, D rồi xếp theo đúng thứ tự xảy ra'); env.hint('Đối chiếu từng thẻ với sổ theo dõi rồi chọn thứ tự ở bảng bên phải');
                K.form(api, env, {
                  title: 'Thứ tự các việc', head: ['Thứ tự', 'Thẻ'], rows: [['Việc đầu tiên', { pick: ['A', 'B', 'C', 'D'], a: 1 }], ['Việc thứ hai', { pick: ['A', 'B', 'C', 'D'], a: 3 }], ['Việc thứ ba', { pick: ['A', 'B', 'C', 'D'], a: 0 }], ['Việc cuối cùng', { pick: ['A', 'B', 'C', 'D'], a: 2 }]],
                  why: r => ['Việc đầu tiên phải là lúc không bào được tạo ra. Thẻ nào nói về điều đó?', 'Em nhìn ô «Phút 5» và «Phút 8»: không bào co nhỏ, nấm men chuyển xanh tím. Thẻ nào nói về điều đó?', 'Em nhìn ô «Phút 12»: không bào phồng lại, nấm men ngả cam đỏ. Thẻ nào nói về điều đó?', 'Việc cuối cùng xảy ra khi thức ăn đã được tiêu hoá xong. Thẻ nào nói về phần còn lại?'][r]
                }, (vals, card) => api.wait(0.9, () => { card.remove(); env.obs('Thứ tự các việc trong không bào tiêu hoá', 'Hình thành ở cuối hầu → acid hoá và co nhỏ → lysosome hoà vào, tiêu hoá → thải bã'); next(); }));
              }
            },
            {
              run(next) {
                if (ph) lay(false); env.refit('panel', true); env.say('Từ cả bài, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                const f = {
                  q: 'Từ sổ theo dõi, thức ăn của trùng giày được tiêu hoá ở đâu?', a: 0,
                  o: ['Bên trong tế bào, trong không bào tiêu hoá', 'Bên ngoài tế bào, ngay ở rãnh miệng', 'Trong không bào co bóp', 'Trong nhân của tế bào'],
                  whys: ['', 'Ở rãnh miệng, nấm men vẫn nguyên màu đỏ. Sự thay đổi chỉ bắt đầu khi nấm men đã nằm trong không bào.', 'Không bào co bóp không hề chứa nấm men: nó chỉ phồng lên rồi xẹp xuống để bơm nước ra ngoài.', 'Không có tế bào nấm men nào đi vào nhân. Mọi thay đổi em ghi được đều xảy ra trong không bào chứa nấm men.'],
                  e: 'Thức ăn được bao trong không bào tiêu hoá và bị phân giải ngay bên trong tế bào: đó là tiêu hoá nội bào.'
                };
                env.ask(f, '🧠 Kết luận', () => { env.concl(f.o[0]); next(); });
              }
            },
            { run(next) { env.card({ kicker: '🔬 Tiêu hoá ngay trong tế bào', text: 'Màng tế bào ở cuối hầu bao lấy nấm men thành một không bào tiêu hoá: đó là thực bào. Màu của đỏ Congo cho biết độ acid trong không bào: gần trung tính lúc mới hình thành, rất acid sau khoảng 5 phút (pH từ 7 xuống 3), rồi bớt acid từ phút thứ 8.', sub: 'Dịch trở nên acid là nhờ các túi nhỏ chứa acid hoà vào không bào ngay trong nửa phút đầu. Lysosome mang enzyme tiêu hoá chỉ hoà vào khi không bào đã khoảng 8 phút tuổi; lúc đó thức ăn mới bị phân giải (Allen và Fok, 1983).', btn: 'Đã hiểu ➜' }, next); } }
          ], () => env.finish('Em đã giải thích được điều xảy ra trong không bào tiêu hoá'));
        }
      }
    ]
  });

  // =====================================================================================================
  // CÂU HỎI ÔN (mỗi bài 10 câu, web rút 4 câu mỗi lần)
  // =====================================================================================================
  NL.QUIZ = NL.QUIZ || {};
  NL.QUIZ.TB21 = [
    { q: 'Co nguyên sinh ở tế bào thực vật là hiện tượng gì?', o: ['Khối nguyên sinh chất co lại, rời khỏi thành tế bào', 'Thành tế bào co lại, ép sát vào khối nguyên sinh chất', 'Tế bào phồng to dần rồi vỡ ra vì hút quá nhiều nước', 'Nhân tế bào co lại, rời khỏi tế bào chất xung quanh'], a: 0, e: 'Khi tế bào thực vật mất nước, không bào nhỏ lại và màng sinh chất rời khỏi thành tế bào. Thành tế bào cứng nên vẫn giữ nguyên hình dạng.', h: 'Em nhớ lại ảnh chụp tế bào trong dung dịch muối: phần nào đổi hình, phần nào giữ nguyên?' },
    { q: 'Đặt tế bào biểu bì lá thài lài tía vào dung dịch NaCl 10% thì nước di chuyển theo chiều nào?', o: ['Từ trong tế bào ra dung dịch', 'Từ dung dịch vào trong tế bào', 'Nước không di chuyển', 'Vào và ra với lượng bằng nhau'], a: 0, e: 'Dung dịch NaCl 10% có nồng độ chất tan cao hơn dịch tế bào, nên nước thấm từ trong tế bào ra ngoài.', h: 'Nước thấm qua màng về phía có nồng độ chất tan cao hơn.' },
    { q: 'So với dịch tế bào biểu bì lá thài lài tía, dung dịch NaCl 10% là môi trường gì?', o: ['Ưu trương', 'Nhược trương', 'Đẳng trương', 'Bão hoà'], a: 0, e: 'Môi trường có nồng độ chất tan cao hơn dịch tế bào gọi là ưu trương. Tế bào đặt trong môi trường ưu trương bị mất nước.', h: 'Tế bào đặt trong dung dịch này bị mất nước. Môi trường nào làm tế bào mất nước?' },
    { q: 'Muốn tế bào đang co nguyên sinh trở lại như cũ thì thay dung dịch muối bằng chất lỏng nào?', o: ['Nước cất', 'Dung dịch NaCl đặc hơn', 'Dung dịch đường đặc', 'Cồn 90°'], a: 0, e: 'Nước cất là môi trường nhược trương: nước thấm vào không bào, khối nguyên sinh chất nở ra áp sát thành tế bào. Hiện tượng này gọi là phản co nguyên sinh.', h: 'Cần một môi trường có nồng độ chất tan thấp hơn dịch tế bào.' },
    { q: 'Khi tế bào biểu bì co nguyên sinh, khoảng trống giữa thành tế bào và màng sinh chất chứa gì?', o: ['Dung dịch bên ngoài thấm qua thành tế bào', 'Không khí lọt vào qua các khí khổng của lá', 'Dịch tế bào chảy ra từ không bào trung tâm', 'Không chứa gì: đó là một khoảng chân không'], a: 0, e: 'Thành tế bào cho nước và các chất tan nhỏ đi qua, còn màng sinh chất giữ chất tan lại. Vì vậy dung dịch bên ngoài lấp đầy khoảng giữa thành và màng.', h: 'Thành tế bào có cản được nước muối không?' },
    { q: 'Vì sao biểu bì mặt dưới lá thài lài tía thuận lợi cho việc quan sát co nguyên sinh?', o: ['Vì tế bào có sẵn màu tím và mặt này có khí khổng', 'Vì tế bào ở mặt này không có thành tế bào bao ngoài', 'Vì tế bào ở mặt này đã chết sẵn nên không đổi hình', 'Vì tế bào ở mặt dưới của lá không chứa chút nước nào'], a: 0, e: 'Sắc tố tím trong không bào giúp thấy rõ khối nguyên sinh chất co lại mà không cần nhuộm. Mặt dưới lá còn có khí khổng để theo dõi sự đóng, mở.', h: 'Em nhớ lại màu của tế bào và các cấu trúc đã gắn nhãn ở vật kính 40×.' },
    { q: 'Khí khổng của lá thài lài tía thay đổi thế nào khi tế bào co nguyên sinh?', o: ['Đóng lại', 'Mở rộng hơn', 'Không thay đổi', 'Biến mất'], a: 0, e: 'Trong dung dịch NaCl 10%, tế bào khí khổng mất nước nên lỗ khí khép lại. Khi tế bào hút nước trở lại trong nước cất, lỗ khí mở ra.', h: 'Em so khe sáng giữa hai tế bào khí khổng ở ảnh trong nước cất và ảnh trong dung dịch muối.' },
    { q: 'Vì sao khi thay dung dịch dưới lamen, người ta nhỏ dung dịch ở một cạnh và đặt giấy thấm ở cạnh đối diện?', o: ['Để dung dịch mới chảy qua dưới lamen mà mẫu không bị xê dịch', 'Để giấy thấm hút hết dung dịch, làm khô hẳn tiêu bản', 'Để giấy thấm lau sạch các vết bẩn ở mặt trên của lamen', 'Để dung dịch mới chỉ chảy quanh lamen, không chạm vào mẫu'], a: 0, e: 'Giấy thấm hút dung dịch cũ ở một phía và kéo dung dịch mới từ phía kia chảy qua. Lamen và mẫu nằm yên, nên theo dõi được đúng những tế bào đang soi.', h: 'Nếu nhấc lamen lên để nhỏ dung dịch thì mảnh biểu bì sẽ ra sao?' },
    { q: 'Tế bào thực vật đã chết có co nguyên sinh khi đặt vào dung dịch muối đặc không?', o: ['Không, vì màng của tế bào chết không còn giữ được chất tan', 'Có, giống hệt tế bào còn sống vì muối vẫn rút nước ra', 'Có, vì thành tế bào vẫn còn nguyên nên vẫn co lại được', 'Có, nhưng chỉ ở những tế bào còn giữ sắc tố màu tím'], a: 0, e: 'Co nguyên sinh cần một màng sinh chất còn nguyên vẹn, cho nước qua nhưng giữ chất tan lại. Màng của tế bào chết để mọi chất đi qua, nên tế bào chết không co nguyên sinh.', h: 'Co nguyên sinh xảy ra nhờ màng sinh chất giữ muối ở bên ngoài.' },
    { q: 'Trong lúc khối nguyên sinh chất co lại, thành của tế bào biểu bì thay đổi thế nào?', o: ['Giữ nguyên hình dạng', 'Co lại theo khối nguyên sinh chất', 'Dày lên gấp đôi', 'Tan vào dung dịch'], a: 0, e: 'Thành tế bào cứng nên không co theo. Nhờ vậy mới thấy khoảng trống giữa thành tế bào và khối nguyên sinh chất.', h: 'Em nhớ lại đường viền của từng tế bào ở ảnh trong dung dịch muối.' }
  ];
  NL.QUIZ.TB22 = [
    { q: 'Tính thấm chọn lọc của màng sinh chất là gì?', o: ['Màng chỉ cho một số chất nhất định đi qua', 'Màng cho mọi chất đi qua như nhau', 'Màng không cho chất nào đi qua', 'Màng chỉ cho nước đi ra, không cho đi vào'], a: 0, e: 'Màng sinh chất của tế bào sống kiểm soát chất ra vào: có chất đi qua được, có chất bị giữ lại.', h: 'Em nhớ lại: thuốc nhuộm có vào được tế bào của mầm giá đỗ còn sống không?' },
    { q: 'Ngâm một mầm giá đỗ còn sống và một mầm đã ngâm nước sôi vào xanh methylene. Tế bào của mầm nào bị nhuộm xanh?', o: ['Mầm đã ngâm nước sôi', 'Mầm còn sống', 'Cả hai mầm như nhau', 'Không mầm nào'], a: 0, e: 'Tế bào của mầm đã ngâm nước sôi bị nhuộm xanh. Tế bào của mầm còn sống hầu như không bắt màu.', h: 'Em nhớ lại hai ảnh chụp ở vật kính 40×.' },
    { q: 'Vì sao xanh methylene vào được tế bào của mầm giá đỗ đã ngâm nước sôi?', o: ['Vì tế bào đã chết, màng mất tính thấm chọn lọc', 'Vì nước sôi làm tế bào to ra gấp nhiều lần', 'Vì nước sôi làm thuốc nhuộm đậm đặc hơn trước', 'Vì tế bào đã chín hút nước mạnh hơn tế bào sống'], a: 0, e: 'Nước sôi làm tế bào chết. Màng của tế bào chết không còn chọn lọc chất đi qua, nên thuốc nhuộm khuếch tán vào trong.', h: 'Nước sôi đã làm gì với các tế bào của mầm?' },
    { q: 'Trong thí nghiệm với hai mầm giá đỗ, ngâm một mầm vào nước sôi khoảng 5 phút nhằm mục đích gì?', o: ['Làm chết các tế bào của mầm đó', 'Làm sạch mầm', 'Làm mầm nóng lên để dễ bắt màu', 'Làm mềm mầm để dễ cắt'], a: 0, e: 'Thí nghiệm cần một mầm có tế bào sống và một mầm có tế bào chết để so sánh. Nước sôi làm chết các tế bào.', h: 'Hai mầm cần khác nhau ở đúng một điểm. Điểm đó là gì?' },
    { q: 'Vì sao nên chọn hai mầm giá đỗ cùng mẻ, dài bằng nhau cho thí nghiệm tính thấm chọn lọc?', o: ['Để hai mầm chỉ khác nhau ở việc ngâm nước sôi', 'Để hai mầm dùng hết cùng một lượng thuốc nhuộm', 'Để hai lát cắt to bằng nhau, tiêu bản đẹp hơn', 'Để cả hai mầm cùng chết sau khi ngâm nước sôi'], a: 0, e: 'Hai mầm giống nhau thì kết quả khác nhau chỉ có thể do một nguyên nhân: tế bào còn sống hay đã chết.', h: 'Nếu hai mầm khác tuổi mà bắt màu khác nhau thì em có biết nguyên nhân không?' },
    { q: 'Vì sao phải rửa mầm giá đỗ bằng nước cất sau khi ngâm thuốc nhuộm, trước khi cắt lát?', o: ['Để rửa trôi thuốc nhuộm bám ngoài mặt mầm', 'Để mầm hút thêm nước cho căng, dễ cắt hơn', 'Để làm chết hết các tế bào còn sống của mầm', 'Để thuốc nhuộm ngấm sâu hơn vào trong mầm'], a: 0, e: 'Thuốc nhuộm bám ngoài mặt mầm sẽ lem vào lát cắt. Rửa sạch rồi thì màu còn lại là màu đã vào bên trong tế bào.', h: 'Nếu không rửa, lưỡi dao lam sẽ mang gì vào lát cắt?' },
    { q: 'Vì sao lát cắt mầm giá đỗ phải thật mỏng, dưới 0,5 mm, khi soi kính hiển vi?', o: ['Để ánh sáng xuyên qua và nhìn rõ từng tế bào', 'Để lát cắt đủ nhẹ, không làm vỡ lamen đậy trên', 'Để thuốc nhuộm trong lát cắt trôi hết ra ngoài', 'Để các tế bào trong lát cắt sống được lâu hơn'], a: 0, e: 'Kính hiển vi quang học soi bằng ánh sáng đi xuyên qua mẫu. Lát mỏng thì ánh sáng qua được và các lớp tế bào ít chồng lên nhau.', h: 'Ánh sáng của kính đi từ dưới lên, xuyên qua mẫu.' },
    { q: 'Mầm giá đỗ còn sống ngâm xanh methylene 10 phút rồi rửa sạch. Dưới kính hiển vi, tế bào của nó trông thế nào?', o: ['Hầu như không bắt màu', 'Xanh đậm cả tế bào', 'Xanh giống hệt mầm đã ngâm nước sôi', 'Chuyển sang màu đỏ'], a: 0, e: 'Màng sinh chất của tế bào sống có tính thấm chọn lọc, nên thuốc nhuộm hầu như không vào được bên trong tế bào.', h: 'Em nhớ lại ảnh 1, chụp tế bào của mầm còn sống.' },
    { q: 'Khi so sánh mầm giá đỗ sống với mầm đã ngâm nước sôi, hai mầm phải được ngâm thuốc nhuộm thế nào?', o: ['Cùng loại thuốc nhuộm, cùng lượng, cùng thời gian', 'Mầm đã ngâm nước sôi được ngâm thuốc nhuộm lâu hơn', 'Mầm còn sống được ngâm trong thuốc nhuộm loãng hơn', 'Mỗi mầm ngâm trong một loại thuốc nhuộm khác nhau'], a: 0, e: 'Hai mầm phải được xử lí như nhau. Khi đó màu khác nhau chỉ còn do tế bào sống hay chết.', h: 'Nếu thời gian ngâm khác nhau thì màu khác nhau có thể do đâu?' },
    { q: 'Kết quả nhuộm hai mầm giá đỗ cho thấy điều gì về màng sinh chất của tế bào sống?', o: ['Màng kiểm soát chất đi qua: có tính thấm chọn lọc', 'Màng là lớp vỏ cứng, không chất nào thấm qua', 'Màng chỉ có ở tế bào đã chết', 'Màng để thuốc nhuộm đi qua tự do'], a: 0, e: 'Tế bào sống hầu như không bắt màu, tế bào chết bị nhuộm xanh. Vậy màng của tế bào sống đã giữ thuốc nhuộm ở ngoài: màng có tính thấm chọn lọc.', h: 'Em so màu của tế bào ở hai ảnh rồi nghĩ xem màng nào đã chặn thuốc nhuộm.' }
  ];
  NL.QUIZ.TB23 = [
    { q: 'Sắc tố đỏ của củ dền nằm ở đâu trong tế bào?', o: ['Trong không bào', 'Trong thành tế bào', 'Trong nhân', 'Trong lục lạp'], a: 0, e: 'Sắc tố đỏ của củ dền tan trong dịch không bào. Muốn ra ngoài tế bào, nó phải vượt qua màng không bào và màng sinh chất.', h: 'Bào quan này chiếm phần lớn thể tích của tế bào thực vật và chứa dịch.' },
    { q: 'Vì sao phải rửa các lát củ dền sau khi cắt, trước khi đem ngâm ở các nhiệt độ?', o: ['Để bỏ sắc tố chảy ra từ các tế bào bị cắt vỡ', 'Để các lát củ dền mềm hơn, dễ cho vào ống', 'Để làm chết các tế bào ở mặt ngoài của lát', 'Để các lát củ dền hút nước và nở to đều nhau'], a: 0, e: 'Dao và ống khoan cắt vỡ các tế bào ở mặt cắt, sắc tố của chúng chảy ra. Rửa hết phần này thì màu về sau mới là sắc tố rỉ qua màng.', h: 'Mặt cắt của củ dền luôn rớm đỏ. Màu đỏ ấy từ đâu ra?' },
    { q: 'Trong thí nghiệm ngâm lát củ dền để tìm hiểu tác động của nhiệt độ lên màng tế bào, yếu tố nào được thay đổi có chủ ý?', o: ['Nhiệt độ của nước ngâm', 'Thể tích nước trong ống', 'Cỡ của lát củ dền', 'Thời gian ngâm'], a: 0, e: 'Chỉ nhiệt độ được thay đổi. Thể tích nước, cỡ lát và thời gian ngâm phải giữ như nhau ở mọi ống.', h: 'Thí nghiệm hỏi về tác động của yếu tố nào?' },
    { q: 'Dịch ngâm lát củ dền càng đỏ thì độ truyền qua đo bằng máy so màu thế nào?', o: ['Càng thấp', 'Càng cao', 'Không đổi', 'Luôn bằng 100%'], a: 0, e: 'Dịch có nhiều sắc tố giữ lại nhiều ánh sáng hơn, nên phần ánh sáng đi qua được càng ít.', h: 'Độ truyền qua là phần ánh sáng đi xuyên qua được ống dịch.' },
    { q: 'Trước khi đo các ống dịch ngâm, vì sao phải đặt ống nước cất vào máy so màu?', o: ['Để lấy mốc 100% ánh sáng đi qua', 'Để rửa sạch khe đo của máy so màu', 'Để làm nguội bóng đèn của máy', 'Để xem nước cất có đổi màu không'], a: 0, e: 'Nước cất không có sắc tố nên cho ánh sáng qua nhiều nhất. Máy lấy ống này làm mốc 100% để so các ống khác.', h: 'Muốn nói «ống này cho 80% ánh sáng đi qua» thì phải có một ống được coi là 100%.' },
    { q: 'Ngâm lát củ dền 30 phút ở 0, 22, 42, 63, 87 và 93 °C. Độ truyền qua của dịch ngâm giảm mạnh nhất giữa hai mức nào?', o: ['42 °C và 63 °C', '0 °C và 22 °C', '22 °C và 42 °C', '87 °C và 93 °C'], a: 0, e: 'Ở bộ số đã đo, độ truyền qua trung bình là 78,0% ở 42 °C và 29,1% ở 63 °C: giảm 48,9 điểm phần trăm, nhiều hơn mọi đoạn khác.', h: 'Em nhớ lại đoạn dốc nhất của đồ thị.' },
    { q: 'Vì sao nhiệt độ cao làm sắc tố của củ dền rỉ ra ngoài tế bào?', o: ['Vì màng hỏng: lớp phospholipid hở ra, protein màng biến tính', 'Vì sắc tố sôi lên, bay hơi rồi ngưng tụ lại trong nước ngâm', 'Vì thành tế bào tan hết trong nước nóng, để hở không bào', 'Vì tế bào tạo thêm rất nhiều sắc tố mới khi gặp nhiệt độ cao'], a: 0, e: 'Nhiệt độ cao làm các phân tử chuyển động mạnh: giữa các phân tử phospholipid xuất hiện khe hở, protein của màng có thể biến tính. Màng không còn giữ được sắc tố.', h: 'Thứ gì ngăn sắc tố đi từ không bào ra ngoài tế bào?' },
    { q: 'Vì sao mỗi mức nhiệt độ cần đo ba ống dịch rồi lấy trung bình?', o: ['Để kết quả đáng tin hơn, bớt ảnh hưởng của sai lệch ở từng ống', 'Để dùng hết số lát củ dền đã cắt, tránh bỏ phí mẫu vật', 'Để dịch ngâm của ba ống gộp lại có màu đỏ đậm hơn một ống', 'Vì máy so màu chỉ cho kết quả khi đã đo đủ ba ống liên tiếp'], a: 0, e: 'Mỗi ống có thể lệch đôi chút do lát cắt hoặc do cách đo. Trung bình của ba ống gần với giá trị thật hơn số đo của một ống.', h: 'Ba ống cùng một nhiệt độ có cho ba số giống hệt nhau không?' },
    { q: 'Vì sao các lát củ dền dùng trong thí nghiệm phải dài bằng nhau?', o: ['Để lượng sắc tố rỉ ra chỉ khác nhau do nhiệt độ', 'Để các lát xếp vừa khít vào đáy ống nghiệm', 'Để thời gian ngâm của các lát được rút ngắn', 'Để lát nào cũng chìm hẳn trong nước của ống ngâm'], a: 0, e: 'Lát lớn chứa nhiều sắc tố hơn lát nhỏ. Các lát cùng cỡ thì màu dịch khác nhau chỉ còn do nhiệt độ.', h: 'Nếu một lát to gấp đôi lát khác thì dịch của nó sẽ ra sao?' },
    { q: 'Ở 0 °C và 22 °C, dịch ngâm lát củ dền gần như trong suốt. Điều đó cho thấy gì?', o: ['Màng tế bào còn nguyên vẹn, giữ sắc tố ở trong', 'Củ dền ở hai nhiệt độ này không có sắc tố nào', 'Sắc tố rỉ ra đã bị nước lạnh phá huỷ hết màu', 'Các tế bào của lát củ dền đã chết hết từ trước'], a: 0, e: 'Sắc tố vẫn nằm trong không bào vì màng còn nguyên vẹn. Chỉ khi màng hỏng, sắc tố mới rỉ ra làm đỏ dịch ngâm.', h: 'Lát củ dền vẫn đỏ thẫm. Vậy sắc tố đang ở đâu?' }
  ];
  NL.QUIZ.TB24 = [
    { q: 'Khi làm tiêu bản trùng giày, người ta vẽ một vòng methyl cellulose 3% quanh giọt dịch nuôi để làm gì?', o: ['Để trùng giày bơi chậm lại, dễ quan sát', 'Để nhuộm màu cho trùng giày dễ nhìn hơn', 'Để làm chết trùng giày trước khi soi kính', 'Để trùng giày lớn nhanh hơn trong lúc soi'], a: 0, e: 'Methyl cellulose là dung dịch đặc sánh. Trùng giày bơi trong đó chậm hẳn lại nhưng vẫn sống và vẫn bắt mồi.', h: 'Trùng giày bơi rất nhanh, lướt qua thị trường trong chớp mắt.' },
    { q: 'Vì sao cho trùng giày ăn nấm men đã nhuộm đỏ Congo, chứ không dùng nấm men không nhuộm?', o: ['Vì đỏ Congo đổi màu theo độ acid của dịch trong không bào', 'Vì đỏ Congo kích thích trùng giày ăn nhiều nấm men hơn', 'Vì đỏ Congo làm trùng giày bơi chậm lại, dễ quan sát hơn', 'Vì đỏ Congo làm tế bào nấm men to ra, dễ bị nuốt hơn'], a: 0, e: 'Đỏ Congo là chất chỉ thị pH: đỏ khi pH từ khoảng 5 trở lên, xanh tím khi pH xuống gần 3. Nhìn màu của nấm men là biết dịch trong không bào acid tới đâu.', h: 'Đỏ Congo thuộc nhóm chất chỉ thị.' },
    { q: 'Thức ăn đi vào tế bào trùng giày qua bộ phận nào?', o: ['Rãnh miệng', 'Không bào co bóp', 'Nhân lớn', 'Lỗ thoát'], a: 0, e: 'Lông bơi ở rãnh miệng đập tạo dòng nước, cuốn thức ăn dọc rãnh miệng vào khoang miệng rồi xuống cuối hầu.', h: 'Bộ phận này là một dải lõm ở một bên thân.' },
    { q: 'Không bào tiêu hoá của trùng giày hình thành ở đâu?', o: ['Ở cuối hầu', 'Ở trong nhân lớn', 'Ở đầu các lông bơi', 'Ở không bào co bóp'], a: 0, e: 'Thức ăn được dồn xuống cuối hầu. Ở đó màng tế bào bao lấy thức ăn thành một túi, rồi túi tách ra thành không bào tiêu hoá.', h: 'Thức ăn đi theo rãnh miệng, qua khoang miệng, rồi tới đâu?' },
    { q: 'Tế bào dùng màng bao lấy một hạt thức ăn lớn rồi đưa vào trong thành một túi. Kiểu vận chuyển này gọi là gì?', o: ['Thực bào', 'Khuếch tán', 'Thẩm thấu', 'Xuất bào'], a: 0, e: 'Thực bào là một kiểu nhập bào: màng tế bào bao lấy hạt rắn lớn, như một tế bào nấm men, tạo thành túi rồi đưa vào trong tế bào.', h: 'Tên gọi có nghĩa là «tế bào ăn».' },
    { q: 'Trùng giày ăn nấm men nhuộm đỏ Congo. Sau khoảng 5 phút, nấm men trong không bào tiêu hoá có màu gì?', o: ['Xanh tím', 'Đỏ tươi như lúc đầu', 'Vàng chanh', 'Mất màu hẳn'], a: 0, e: 'Trong khoảng 5 phút đầu, pH trong không bào giảm từ 7 xuống 3. Ở pH gần 3, đỏ Congo có màu xanh tím.', h: 'Lúc này dịch trong không bào đã rất acid.' },
    { q: 'Nấm men nhuộm đỏ Congo trong không bào tiêu hoá chuyển từ đỏ sang xanh tím. Điều đó cho biết gì?', o: ['Dịch trong không bào đã trở nên acid', 'Nấm men đang sinh sản trong không bào', 'Không bào tiêu hoá đã vỡ ra từ trước', 'Trùng giày đã chết vì ăn phải đỏ Congo'], a: 0, e: 'Đỏ Congo có màu xanh tím khi pH xuống gần 3. Màu đổi nghĩa là dịch trong không bào đã acid hơn nhiều.', h: 'Đỏ Congo đổi màu theo yếu tố nào của môi trường?' },
    { q: 'Trong 8 phút đầu sau khi hình thành, kích thước của không bào tiêu hoá ở trùng giày thay đổi thế nào?', o: ['Co nhỏ dần', 'Phồng to dần', 'Giữ nguyên', 'Phồng lên rồi xẹp xuống theo nhịp'], a: 0, e: 'Không bào co nhỏ dần trong lúc dịch bên trong acid dần, nhỏ nhất sau khoảng 8 phút, rồi mới phồng lại.', h: 'Giai đoạn này thức ăn trong không bào bị cô đặc lại.' },
    { q: 'Bào quan nào mang enzyme tới phân giải thức ăn trong không bào tiêu hoá?', o: ['Lysosome', 'Ribosome', 'Nhân tế bào', 'Không bào co bóp'], a: 0, e: 'Lysosome chứa enzyme tiêu hoá. Ở trùng giày, lysosome hoà vào không bào tiêu hoá khi không bào đã khoảng 8 phút tuổi; lúc đó thức ăn mới bị phân giải.', h: 'Bào quan này là một túi chứa enzyme thuỷ phân.' },
    { q: 'Không bào co bóp của trùng giày làm nhiệm vụ gì?', o: ['Bơm nước thừa ra khỏi tế bào', 'Tiêu hoá thức ăn', 'Giúp tế bào bơi', 'Chứa vật chất di truyền'], a: 0, e: 'Nước từ môi trường liên tục đi vào tế bào trùng giày. Không bào co bóp gom nước thừa rồi bơm ra ngoài, nên nó cứ phồng lên rồi xẹp xuống.', h: 'Bộ phận này trong suốt, cứ phồng lên rồi xẹp xuống theo nhịp.' }
  ];
})();
