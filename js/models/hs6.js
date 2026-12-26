// Phòng mô hình Lab Hóa sinh – khu 6: 6.1 Enzyme và khớp cảm ứng (PDB 1V4S, 1V4T); 6.2 Năng lượng hoạt hoá (PDB 1DGF);
// 6.3 Chất ức chế; 6.4 ATP và ATP synthase (ChEBI 15422, 16761; PDB 5ARA).
(function () {
  const K = NL.hsKit;
  const A3 = v => [v.x, v.y, v.z];
  const AA3 = { SER: 'Ser', PHE: 'Phe', PRO: 'Pro', THR: 'Thr', LYS: 'Lys', ASN: 'Asn', ASP: 'Asp', ILE: 'Ile', GLY: 'Gly', CYS: 'Cys', GLU: 'Glu', GLN: 'Gln', TYR: 'Tyr', HIS: 'His', ALA: 'Ala', VAL: 'Val', LEU: 'Leu', MET: 'Met', TRP: 'Trp', ARG: 'Arg' };

  // =====================================================================================
  // 6.1 CẤU TRÚC VÀ CƠ CHẾ TÁC ĐỘNG CỦA ENZYME
  // =====================================================================================
  NL.m3d.register('HSM61', {
    title: 'Cấu trúc và cơ chế tác động của enzyme',
    tabs: [{ t: 'Khớp cảm ứng', v: 'fit' }, { t: 'Trung tâm hoạt động', v: 'site' }],
    build(api, tab) { if (!K.ready(api, ['enz'])) return; (tab === 'site' ? gkSite : gkFit)(api); }
  });
  const GK_SRC = api => K.source(api, `Toạ độ glucokinase người: ${K.pdb('1V4S')} (dạng đóng, có glucose, 2,3 Å) và ${K.pdb('1V4T')} (dạng mở, 3,4 Å), dữ liệu RCSB PDB dùng tự do (CC0). Hai cấu trúc do Kamata và cs. công bố năm 2004 (Structure, <a href="https://doi.org/10.1016/j.str.2004.02.005" target="_blank" rel="noopener">doi:10.1016/j.str.2004.02.005</a>; Nhà Láp mới đọc phần tóm tắt, theo PubMed): glucose gắn vào làm cả phân tử enzyme đổi hình dạng. Trung tâm hoạt động, khớp cảm ứng, enzyme dùng lại nhiều lần: OpenStax Biology 2e, mục 6.5. Các số đo do Nhà Láp tính từ toạ độ.`);

  function gkFit(api) {
    const G = K.data.enz.gk, T = api.T, s = 0.016, n = G.num.length;
    api.view({ pos: [0, 1, 16], target: [0, 0, 0], min: 3, max: 45 });
    const PO = Array.from({ length: n }, (_, i) => K.vec(api, G.open, i, s)), PC = Array.from({ length: n }, (_, i) => K.vec(api, G.closed, i, s)), cur = PO.map(p => p.clone());
    const bd = K.beads(api, n, { r: 0.3, br: G.br, color: i => (G.core[i] === '1' ? 0x7DD3FC : 0xFDBA74) });
    const setK = k => { for (let i = 0; i < n; i++) cur[i].lerpVectors(PO[i], PC[i], k); bd.set(cur); };
    // glucose (12 nguyên tử C, O trong tinh thể), vẽ đặc cho dễ thấy
    const gg = api.group(), ge = G.glc.el.split('');
    const gl = K.cloud(api, ge, G.glc.p, G.glc.b, { s: s / 10, fill: true, k: 1.15, parent: gg, color: i => (ge[i] === 'C' ? 0xFDE047 : null) });
    const site = gl.center(), out = site.clone().normalize().multiplyScalar(7.5).add(new T.Vector3(0, 0.5, 0));
    const ph = api.sphere(0.36, api.mat(0xFB923C, { emissive: 0xFB923C, emissiveIntensity: 0.35 }), A3(site.clone().add(site.clone().normalize().multiplyScalar(0.55))), gg, 16); ph.visible = false;
    const lg = api.label('Glucose (cơ chất)', A3(site), { parent: gg, color: '#FDE047' });
    api.label('Thuỳ lớn', A3(PC.filter((_, i) => G.core[i] === '1').reduce((a, p) => a.add(p), new T.Vector3()).multiplyScalar(1 / (G.core.split("1").length - 1))), { color: "#7DD3FC" });
    let k = 0, busy = false, count = 0, info, sl;
    const put = t => gg.position.copy(out).sub(site).multiplyScalar(1 - t);     // t = 0: ở ngoài; t = 1: nằm trong túi
    const say = h => info.set(h + `<br><b>Số lượt xúc tác đã chạy: ${count}</b>. Sau mỗi lượt, enzyme trở lại hình dạng cũ và dùng lại được.`);
    function cycle() {
      if (busy) return; busy = true; ph.visible = false; lg.set('Glucose (cơ chất)');
      say('① Glucose đi vào khe giữa hai thuỳ, nơi có trung tâm hoạt động.');
      K.tween(api, 1.6, e => put(e), () => {
        say('② Glucose vừa gắn vào thì thuỳ nhỏ (màu cam) khép lại ôm lấy nó: enzyme đổi hình dạng cho khít với cơ chất (khớp cảm ứng), tạo phức hệ enzyme – cơ chất.');
        K.tween(api, 2.2, e => { k = e; setK(k); sl.set(Math.round(e * 100), true); }, () => {
          ph.visible = true; lg.set('Sản phẩm: glucose đã gắn nhóm phosphate'); api.beep(880, 0.2, 'sine', 0.12);
          say('③ Trong túi kín, phản ứng xảy ra: một nhóm phosphate (quả cầu cam, vẽ minh hoạ) được gắn vào glucose.');
          setTimeout(() => K.tween(api, 2.0, e => { k = 1 - e; setK(k); sl.set(Math.round(k * 100), true); }, () => {
            K.tween(api, 1.5, e => put(1 - e), () => { busy = false; count++; say('④ Enzyme mở ra, sản phẩm rời đi. Enzyme không bị biến đổi sau phản ứng.'); });
          }), 900);
        });
      });
    }
    api.section('🧩 Enzyme và cơ chất');
    api.note(`<b>Vật thật:</b> enzyme glucokinase của người (enzyme gắn nhóm phosphate vào glucose), một chuỗi polypeptide; ở đây vẽ ${n} amino acid có mặt trong cả hai tinh thể, mỗi hạt là một amino acid. Dạng mở (chưa có glucose) lấy từ PDB 1V4T, dạng đóng (đang ôm glucose) lấy từ PDB 1V4S.`);
    api.button('▶️ Chạy một lượt xúc tác', cycle);
    sl = api.slider({ label: 'Tự kéo: độ khép của enzyme', min: 0, max: 100, value: 0, unit: '%', lazy: true, onInput: v => { if (busy) return; k = v / 100; setK(k); put(k > 0.02 ? 1 : 0); } });
    info = api.note(''); say('Bấm «Chạy một lượt xúc tác» để xem glucose đi vào, enzyme khép lại, rồi nhả sản phẩm.');
    K.legend(api, [[0x7DD3FC, 'thuỳ lớn (gần như đứng yên)'], [0xFDBA74, 'thuỳ nhỏ (chuyển động)'], [0xFDE047, 'glucose']]);
    api.section('📏 Số đo từ hai tinh thể');
    api.note('Chồng hai cấu trúc lên nhau: <b>278</b> amino acid của thuỳ lớn gần như trùng khít (lệch trung bình 0,8 Å), còn <b>145</b> amino acid của thuỳ nhỏ dịch đi trung bình <b>16 Å</b> khi glucose gắn vào. Đường đi giữa hai dạng trong mô hình là nội suy thẳng giữa hai toạ độ đo được, chỉ để minh hoạ.');
    GK_SRC(api);
    setK(0); put(0);
  }

  function gkSite(api) {
    const G = K.data.enz.gk, T = api.T, s = 0.045, n = G.num.length, S = G.site;
    const ge = G.glc.el.split(''), se = S.el.split(''), names = S.nm.split(',');
    const g = api.group();
    const gl = K.cloud(api, ge, G.glc.p, G.glc.b, { s: s / 10, r: 0.34, rb: 0.15, parent: g, color: i => (ge[i] === 'C' ? 0xFDE047 : null) });
    const c = gl.center(); g.position.copy(c).multiplyScalar(-1);
    const sc = K.cloud(api, se, S.p, S.b, { s: s / 10, r: 0.26, rb: 0.11, parent: g });
    const tb = K.tubeTrace(api, G.closed, { s, r: 0.12, br: G.br, parent: g, sub: 3, color: () => 0x475569 }); tb.g.traverse(o => { if (o.material) o.material.opacity = 0.35; });
    api.view({ pos: [0, 2, 10], target: [0, 0, 0], min: 2, max: 45 });
    // nhãn từng amino acid ở Cα của nó
    S.res.forEach(([num, r]) => { const i = names.findIndex((nm, q) => nm === 'CA' && S.ri[q] === num); if (i >= 0) api.label(`${AA3[r] || r} ${num}`, A3(sc.P[i]), { parent: g }); });
    api.label('<b>Glucose</b>', A3(gl.center().add(new T.Vector3(0, 0.5, 0))), { parent: g, color: '#FDE047' });
    // liên kết hydrogen giữa O của glucose và N, O của enzyme (không quá 3,2 Å)
    const pairs = []; gl.P.forEach((p, i) => { if (ge[i] !== 'O') return; sc.P.forEach((q, j) => { if ((se[j] === 'N' || se[j] === 'O') && p.distanceTo(q) <= 3.2 * s * 10) pairs.push([p, q]); }); });
    const hb = K.hbonds(api, pairs, { r: 0.03, dots: 5, parent: g });
    api.section('🎯 Trung tâm hoạt động');
    api.note(`<b>Vật thật:</b> túi gắn glucose của glucokinase người ở dạng đóng (PDB 1V4S). Chỉ vẽ glucose và <b>${S.res.length} amino acid</b> có nguyên tử nằm cách glucose không quá 4 Å; phần còn lại của chuỗi là ống xám mờ.`);
    api.note(`Các amino acid đó là: ${S.res.map(([num, r]) => (AA3[r] || r) + ' ' + num).join(', ')}. Trên chuỗi, chúng nằm rải từ vị trí <b>${S.res[0][0]}</b> đến <b>${S.res[S.res.length - 1][0]}</b>, cách nhau rất xa; nhờ chuỗi cuộn gập (cấu trúc bậc 3) mà chúng quây lại thành một cái túi vừa với glucose.`);
    api.note(`Giữa các nguyên tử O của glucose và các nguyên tử N, O của enzyme đếm được <b>${pairs.length} cặp</b> cách nhau không quá 3,2 Å, đủ gần để tạo liên kết hydrogen (chấm xanh). Nhiều liên kết yếu cùng lúc giữ cơ chất đúng chỗ, đúng hướng.`);
    api.toggle({ label: 'Liên kết hydrogen (chấm xanh)', value: true, onChange: v => hb.set(v ? pairs : []) });
    api.toggle({ label: 'Phần còn lại của chuỗi (ống mờ)', value: true, onChange: v => { tb.g.visible = v; } });
    K.legend(api, [[0xFDE047, 'C của glucose'], [0x3A3A3A, 'C'], [0x3050F8, 'N'], [0xFF2A2A, 'O'], [0xFFE030, 'S']]);
    GK_SRC(api);
  }

  // =====================================================================================
  // 6.2 ENZYME LÀM GIẢM NĂNG LƯỢNG HOẠT HOÁ
  // =====================================================================================
  NL.m3d.register('HSM62', {
    title: 'Enzyme làm giảm năng lượng hoạt hoá',
    tabs: [{ t: 'Đèo năng lượng', v: 'hill' }, { t: 'Enzyme catalase', v: 'cat' }],
    build(api, tab) { if (tab === 'cat') { if (K.ready(api, ['enz'])) catalase(api); } else hill(api); }
  });

  function hill(api) {
    const T = api.T, NX = 90, NZ = 40, W = 11, D = 5, N = 100;
    api.view({ pos: [0, 6.5, 11.5], target: [0, 0.6, 0], min: 4, max: 40 });
    let barrier = 3.0, target = 3.0, temp = 37, running = false, tLeft = 0, crossed = 0, enz = false;
    const height = (x, z, b) => b * Math.exp(-x * x / 1.1) - 0.55 * (1 + Math.tanh(x * 1.1)) + 0.16 * z * z;
    const geo = new T.PlaneGeometry(W, D, NX, NZ); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new T.Color();
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const surf = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.02, side: T.DoubleSide })); api.root.add(surf);
    function shape() {
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = height(x, z, barrier); pos.setY(i, y); c.setHSL(0.62 - Math.min(1, Math.max(0, (y + 1.1) / 4.3)) * 0.62, 0.75, 0.52); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      pos.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
    }
    shape();
    const lA = api.label('Chất phản ứng: H₂O₂', [-3.6, 1.3, 0]), lB = api.label('Sản phẩm: H₂O + O₂', [3.6, 0.3, 0]), lT = api.label('Đỉnh đèo', [0, 3.6, 0]);
    // 100 viên bi: mỗi viên một "phân tử"
    const balls = new T.InstancedMesh(new T.SphereGeometry(0.11, 10, 8), new T.MeshStandardMaterial({ color: 0xFDE047, roughness: 0.3, metalness: 0.1 }), N); balls.frustumCulled = false; balls.userData.noPick = true; api.root.add(balls);
    const rnd = api.rand(11), st = [], M = new T.Matrix4();
    const reset = () => { st.length = 0; for (let i = 0; i < N; i++) st.push({ x: -3.2 + (rnd() - 0.5) * 1.4, z: (rnd() - 0.5) * 2.6, ph: rnd() * 6.3, go: 0, done: false, next: rnd() * 0.6 }); crossed = 0; };
    reset();
    let info, tbl = [], tblNote;
    const say = () => info.set(running ? `Đang chạy: còn ${Math.ceil(tLeft)} giây · đã vượt đèo: <b>${crossed}</b> / ${N} viên` : `Lượt vừa rồi: <b>${crossed}</b> / ${N} viên vượt được đèo trong 10 giây.`);
    api.onFrame((dt, t) => {
      if (Math.abs(barrier - target) > 0.005) { barrier += (target - barrier) * Math.min(1, dt * 4); shape(); lT.pos && lT.pos.set(0, barrier + 0.6, 0); }
      if (running) { tLeft -= dt; if (tLeft <= 0) { running = false; tbl.push([enz ? 'có enzyme' : 'không có enzyme', temp, crossed]); tblNote.set(table()); } say(); }
      const kT = 0.30 * (temp + 273) / 310;   // "nhiệt năng" của bi, đơn vị tự đặt
      for (let i = 0; i < N; i++) {
        const b = st[i];
        if (b.go > 0) { b.go = Math.min(1, b.go + dt / 1.1); b.x = b.x0 + (b.x1 - b.x0) * b.go; if (b.go >= 1) { b.go = 0; b.done = true; } }
        else if (running && !b.done) {
          b.next -= dt;
          if (b.next <= 0) { b.next = 0.35 + rnd() * 0.3; const e = -Math.log(1 - rnd()) * kT; if (e > barrier + 0.0) { b.go = 0.001; b.x0 = b.x; b.x1 = 3.0 + (rnd() - 0.5) * 1.5; crossed++; } }
        }
        const jig = b.go > 0 ? 0 : 0.05 * Math.sin(t * (6 + temp / 12) + b.ph);
        M.makeTranslation(b.x + jig, height(b.x + jig, b.z, barrier) + 0.11, b.z + 0.05 * Math.cos(t * 5 + b.ph)); balls.setMatrixAt(i, M);
      }
      balls.instanceMatrix.needsUpdate = true;
    });
    const table = () => tbl.length ? '<b>Các lượt đã chạy</b><br>' + tbl.slice(-6).map((r, k) => `${tbl.length - Math.min(6, tbl.length) + k + 1}. ${r[0]}, ${r[1]} °C: <b>${r[2]}</b> viên vượt đèo`).join('<br>') : 'Chưa chạy lượt nào.';
    api.section('⛰️ Đèo năng lượng');
    api.note('<b>Điều mô hình mô tả:</b> phản ứng phân giải hydrogen peroxide, 2 H₂O₂ → 2 H₂O + O₂. Thung lũng bên trái là chất phản ứng, thung lũng bên phải (thấp hơn) là sản phẩm, đỉnh đèo ở giữa là mức năng lượng phân tử phải đạt tới thì phản ứng mới xảy ra. Độ cao từ thung lũng trái lên đỉnh đèo là <b>năng lượng hoạt hoá</b>.');
    api.toggle({ label: 'Có enzyme catalase', value: false, onChange: v => { enz = v; target = v ? 1.25 : 3.0; } });
    api.slider({ label: 'Nhiệt độ', min: 0, max: 45, value: 37, unit: '°C', onInput: v => { temp = v; } });
    api.button('▶️ Thả 100 viên bi trong 10 giây', () => { if (running) return; reset(); running = true; tLeft = 10; say(); });
    info = api.note('Mỗi viên bi là một phân tử H₂O₂. Bấm nút để xem trong 10 giây có bao nhiêu viên đủ năng lượng vượt đèo.');
    tblNote = api.note(table());
    api.note('Enzyme <b>hạ thấp đỉnh đèo</b> nên nhiều phân tử vượt qua hơn trong cùng một khoảng thời gian; hai thung lũng không đổi độ cao, nghĩa là enzyme không làm thay đổi năng lượng của chất phản ứng và sản phẩm.');
    api.note('⚠️ Đây là mô phỏng minh hoạ: độ cao của đèo và năng lượng của từng viên bi là số tự đặt (mỗi lần thử, viên bi nhận một mức năng lượng ngẫu nhiên, nhiệt độ càng cao thì mức trung bình càng lớn), không phải số đo của phản ứng thật.');
    K.source(api, 'Năng lượng hoạt hoá và vai trò của enzyme: OpenStax Biology 2e, mục 6.2 và 6.5. Cấu trúc thật của catalase xem ở tab «Enzyme catalase».');
  }

  function catalase(api) {
    const C = K.data.enz.cat, s = 0.011, COL = [0x60A5FA, 0xF87171, 0x34D399, 0xFBBF24];
    api.view({ pos: [0, 1, 17], target: [0, 0, 0], min: 3, max: 50 });
    const parts = C.chains.map((ch, k) => {
      const g = api.group(), c = [0, 0, 0]; for (let i = 0; i < ch.ca.length; i++) c[i % 3] += ch.ca[i] / ch.n;
      g.userData.dir = api.V(c[0], c[1], c[2]).normalize();
      K.tubeTrace(api, ch.ca, { s, r: 0.16, br: ch.br, parent: g, sub: 3, color: () => COL[k] });
      const h = C.hemes[k], e = h.el.split(','); K.cloud(api, e, h.p, h.b, { s: s / 10, fill: true, parent: g, color: i => (e[i] === 'Fe' ? 0xF97316 : e[i] === 'C' ? 0xFDA4AF : null) });
      api.part(g, { name: `Chuỗi ${ch.id} của catalase`, rows: [['Số amino acid thấy trong tinh thể', ch.n], ['Đi kèm', '1 nhóm heme có Fe']], text: 'Bốn chuỗi giống hệt nhau. Nguyên tử Fe của heme gắn với nguyên tử O của tyrosine số 358 (đo trên toạ độ: cách 1,9–2,0 Å).', focus: false });
      return g;
    });
    api.section('🧬 Catalase của người');
    api.note('<b>Vật thật:</b> enzyme catalase lấy từ hồng cầu người, PDB 1DGF, độ phân giải 1,5 Å. Đếm trên toạ độ: <b>4 chuỗi polypeptide giống nhau</b>, mỗi chuỗi 497 amino acid thấy được trong tinh thể, và <b>4 nhóm heme</b>, mỗi nhóm một nguyên tử Fe nằm sâu bên trong.');
    api.slider({ label: 'Tách bốn chuỗi để thấy nhóm heme', min: 0, max: 100, value: 0, unit: '%', onInput: v => parts.forEach(g => g.position.copy(g.userData.dir).multiplyScalar(v / 100 * 4)) });
    K.legend(api, C.chains.map((ch, k) => [COL[k], 'chuỗi ' + ch.id]).concat([[0xFDA4AF, 'heme'], [0xF97316, 'Fe']]));
    api.note('Catalase là enzyme của thí nghiệm «gan và nước oxy già» trong Lab Hóa sinh: nó phân giải H₂O₂ thành nước và khí oxygen. Chạm vào một chuỗi để xem thông tin.');
    K.source(api, `Toạ độ: ${K.pdb('1DGF')}, Putnam và cs. 2000 (J Mol Biol, doi:10.1006/jmbi.1999.3458), dữ liệu RCSB PDB dùng tự do (CC0). Số đếm do Nhà Láp tính từ toạ độ.`);
  }

  // =====================================================================================
  // 6.4 PHÂN TỬ ATP VÀ CHU TRÌNH ATP – ADP
  // =====================================================================================
  NL.m3d.register('HSM64', {
    title: 'Phân tử ATP và chu trình ATP – ADP',
    tabs: [{ t: 'Phân tử ATP', v: 'atp' }, { t: 'ATP synthase', v: 'syn' }],
    build(api, tab) { if (tab === 'syn') { if (K.ready(api, ['atps'])) synthase(api); } else if (K.ready(api, ['mol'])) atp(api); }
  });

  function atp(api) {
    const m = K.data.mol.atp, T = api.T, part = m.atp.part, PC = { a: 0x60A5FA, r: 0x34D399, 1: 0xFDBA74, 2: 0xFB923C, 3: 0xEF4444, b: 0xFDE68A };
    api.view({ pos: [0, 1, 13], target: [0, 0, 0], min: 2.5, max: 40 });
    let mode = 'part', fill = false, mol, cut = false, busy = false, count = 0, info;
    const gam = []; for (let i = 0; i < part.length; i++) if (part[i] === '3') gam.push(i);
    const [pb, pg] = [m.atp.P[1], m.atp.P[2]], ob = m.atp.bridge[1];
    let labs = [];
    function draw() {
      if (mol) { api.root.remove(mol.g); mol.g.traverse(o => { o.geometry && o.geometry.dispose(); }); }
      labs.forEach(l => l.remove()); labs = [];
      mol = K.molecule(api, m, { fill, k: 0.62, color: i => (mode === 'part' ? (m.e[i] === 'H' ? null : PC[part[i]]) : null) });
      mol.gam = api.group(mol.g); gam.forEach(i => mol.gam.attach(mol.atoms[i]));
      mol.bonds.forEach(b => { const [i, j] = b.userData.ij; if (part[i] === '3' && part[j] === '3') mol.gam.attach(b); if ((i === ob && j === pg) || (j === ob && i === pg)) mol.link = b; });
      const cen = k => { const c = new T.Vector3(); let q = 0; for (let i = 0; i < part.length; i++) if (part[i] === k && m.e[i] !== 'H') { c.add(mol.pos[i]); q++; } return c.multiplyScalar(1 / q); };
      labs.push(api.label('Adenine', A3(cen('a').add(new T.Vector3(0, 1.3, 0))), { color: '#60A5FA' }), api.label('Đường ribose', A3(cen('r').add(new T.Vector3(0, -1.5, 0))), { color: '#34D399' }),
        api.label('Phosphate 1', A3(cen('1').add(new T.Vector3(0, 1.2, 0)))), api.label('Phosphate 2', A3(cen('2').add(new T.Vector3(0, -1.2, 0)))), api.label('<b>Phosphate 3</b> (ngoài cùng)', A3(cen('3').add(new T.Vector3(0, 1.2, 0))), { parent: mol.gam, color: '#FCA5A5' }));
      pose(cut ? 1 : 0);
    }
    const dirOut = () => mol.pos[pg].clone().sub(mol.pos[pb]).normalize();
    function pose(k) { mol.gam.position.copy(dirOut()).multiplyScalar(k * 2.3); if (mol.link) mol.link.visible = k < 0.05; }
    const say = () => info.set((cut ? '<b>ADP + nhóm phosphate (Pᵢ)</b>: liên kết giữa nhóm phosphate thứ 2 và thứ 3 đã bị cắt (phản ứng thuỷ phân, có nước tham gia), năng lượng được giải phóng cho tế bào dùng.' : '<b>ATP</b>: adenine + đường ribose + ba nhóm phosphate nối tiếp nhau.') + `<br>Số vòng ATP → ADP → ATP đã chạy: <b>${count}</b>.`);
    function flip(toCut) {
      if (busy || cut === toCut) return; busy = true;
      if (toCut) api.beep(660, 0.25, 'triangle', 0.12);
      K.tween(api, 1.3, e => pose(toCut ? e : 1 - e), () => { busy = false; cut = toCut; if (!cut) count++; say(); });
    }
    api.section('🔋 Phân tử ATP');
    api.note('<b>Vật thật:</b> phân tử adenosine triphosphate (ATP), công thức C₁₀H₁₆N₅O₁₃P₃, 47 nguyên tử. Cấu trúc lấy từ cơ sở dữ liệu ChEBI (CHEBI:15422); hình dạng 3D do máy tính dựng nên có thể khác đôi chút với phân tử trong tế bào.');
    api.button('✂️ Cắt nhóm phosphate ngoài cùng (ATP → ADP + Pᵢ)', () => flip(true));
    api.button('🔧 Gắn lại nhóm phosphate (ADP + Pᵢ → ATP)', () => flip(false), 'ghost');
    info = api.note('');
    api.choices({ label: 'Tô màu', value: 'part', items: [{ t: 'Theo ba phần của ATP', v: 'part' }, { t: 'Theo nguyên tố', v: 'el' }], onPick: v => { mode = v; draw(); } });
    api.choices({ label: 'Kiểu vẽ', value: 0, items: [{ t: 'Cầu – que', v: 0 }, { t: 'Đặc', v: 1 }], onPick: v => { fill = !!v; draw(); } });
    K.legend(api, [[PC.a, 'adenine'], [PC.r, 'ribose'], [PC[1], 'phosphate 1'], [PC[2], 'phosphate 2'], [PC[3], 'phosphate 3'], [0xF2F2F2, 'H']]);
    api.note('Trong tế bào, ATP liên tục bị cắt thành ADP để lấy năng lượng (co cơ, vận chuyển chủ động, tổng hợp chất), rồi lại được nạp lại từ ADP và Pᵢ nhờ enzyme ATP synthase ở ti thể: xem tab «ATP synthase».');
    K.source(api, `Cấu trúc ATP: ChEBI ${K.chebi('CHEBI:15422')} (dữ liệu ChEBI, giấy phép CC BY 4.0); hình dạng 3D dựng bằng RDKit và đã kiểm lại công thức, cấu hình không gian. Vai trò của ATP: OpenStax Biology 2e, mục 6.4 và 7.4.`);
    draw(); say();
  }

  function synthase(api) {
    const A = K.data.atps, T = api.T, s = 0.0045, mt = A.meta;
    api.view({ pos: [0, 0.5, 17], target: [0, 0.3, 0], min: 3, max: 50 });
    const KIND = [
      [/ALPHA/, 'α', 0x60A5FA, 'Tiểu đơn vị α (3 chuỗi)'], [/BETA/, 'β', 0xF87171, 'Tiểu đơn vị β (3 chuỗi), nơi ADP và Pᵢ được ghép thành ATP'], [/GAMMA/, 'γ', 0xFACC15, 'Tiểu đơn vị γ: trục quay ở giữa'], [/DELTA/, 'δ', 0xFB923C, 'Tiểu đơn vị δ (phần trục quay)'], [/EPSILON/, 'ε', 0xF472B6, 'Tiểu đơn vị ε (phần trục quay)'],
      [/SUBUNIT C1/, 'c', 0x34D399, 'Vòng c: 8 chuỗi c xếp thành vòng nằm trong màng, quay cùng trục'], [/SUBUNIT O/, 'OSCP', 0xA78BFA, 'Tiểu đơn vị OSCP (phần cột giữ bên ngoài)'], [/SUBUNIT B1/, 'b', 0x94A3B8, 'Tiểu đơn vị b (cột giữ bên ngoài)'], [/SUBUNIT D/, 'd', 0x64748B, 'Tiểu đơn vị d (cột giữ bên ngoài)'], [/FACTOR 6/, 'F6', 0xCBD5E1, 'Tiểu đơn vị F6 (cột giữ bên ngoài)']
    ];
    const kindOf = ch => (ch.id === 'W' ? ['a', 0x22D3EE, 'Tiểu đơn vị a (nằm trong màng, áp sát vòng c): cùng với vòng c tạo đường cho H⁺ đi qua. Tệp PDB ghi nhầm tên chuỗi này; RCSB gắn nó với mã UniProt P00847.'] : (KIND.find(k => k[0].test(ch.name)) || [0, '?', 0xFFFFFF, ch.name]).slice(1));
    const rotor = api.group(), stator = api.group(), groups = {};
    A.chains.forEach(ch => {
      const [kd, col, desc] = kindOf(ch), key = kd;
      if (!groups[key]) { groups[key] = { g: api.group(ch.rot ? rotor : stator), n: 0, res: 0, desc, col, up: ch.up }; }
      K.tubeTrace(api, ch.ca, { s, r: 0.085, br: ch.br, parent: groups[key].g, sub: 2, rad: 6, color: () => col, caps: false }); groups[key].n++; groups[key].res += ch.n;
    });
    Object.entries(groups).forEach(([k, o]) => api.part(o.g, { name: 'Tiểu đơn vị ' + k, rows: [['Số chuỗi trong phức hệ', o.n], ['Số amino acid có toạ độ', o.res], ['Mã UniProt', o.up || '–'], ['Thuộc phần', (['γ', 'δ', 'ε', 'c'].includes(k) ? 'quay (rotor)' : 'đứng yên (stator)')]], text: o.desc, focus: false }));
    // màng trong ti thể: lớp mờ ôm vòng c
    const y0 = mt.cring_y[0] * s * 10, y1 = mt.cring_y[1] * s * 10, mem = api.box(13, (y1 - y0) * 0.72, 7, api.mat(0xFDE68A, { opacity: 0.2, depthWrite: false, roughness: 0.9 }), [0, (y0 + y1) / 2, 0]); mem.userData.noPick = true;
    api.label('Màng trong ti thể', [-5.6, (y0 + y1) / 2, 0]); api.label('Chất nền ti thể (phía có đầu F₁)', [-5, y1 + 2.6, 0]); api.label('Khoang giữa hai màng', [-5, y0 - 0.9, 0]);
    // dòng H⁺ (minh hoạ): đi từ khoang giữa hai màng, qua chỗ tiếp giáp tiểu đơn vị a với vòng c, sang chất nền
    const NH = 26, hp = new T.InstancedMesh(new T.SphereGeometry(0.1, 8, 6), new T.MeshBasicMaterial({ color: 0xFDE047 }), NH); hp.frustumCulled = false; hp.userData.noPick = true; api.root.add(hp);
    const M = new T.Matrix4(), rnd = api.rand(5), hs = Array.from({ length: NH }, () => ({ t: rnd(), x: 1.3 + rnd() * 0.5, z: (rnd() - 0.5) * 0.8 }));
    let on = false, ang = 0, made = 0, third = 0, info;
    const say = () => info.set(on ? `H⁺ đang chảy qua màng: vòng c và trục γ quay, kéo theo ba tiểu đơn vị β lần lượt đổi hình dạng để ghép ADP với Pᵢ. <b>ATP đã tạo: ${made}</b>` : `Dòng H⁺ đang tắt: trục đứng yên, không có ATP mới. <b>ATP đã tạo: ${made}</b>`);
    api.onFrame(dt => {
      if (on) { const da = dt * 1.6; ang += da; rotor.rotation.y = ang; third += da; if (third >= Math.PI * 2 / 3) { third -= Math.PI * 2 / 3; made++; api.beep(990, 0.08, 'sine', 0.05); say(); } }
      for (let i = 0; i < NH; i++) { const h = hs[i]; if (on) h.t = (h.t + dt * 0.35) % 1; const y = y0 - 1.0 + (y1 - y0 + 2.0) * h.t; M.makeTranslation(h.x, y, h.z); hp.setMatrixAt(i, M); }
      hp.instanceMatrix.needsUpdate = true; hp.visible = on;
    });
    api.section('⚙️ ATP synthase');
    api.note(`<b>Vật thật:</b> enzyme ATP synthase ở ti thể tim bò, dựng từ ảnh hiển vi điện tử lạnh (PDB 5ARA, độ phân giải 7,4 Å): <b>${A.chains.length} chuỗi polypeptide</b>, ${mt.nres} amino acid có toạ độ, cao khoảng ${Math.round(mt.height / 10)} nm. Mỗi ống đi qua các nguyên tử Cα của một chuỗi.`);
    api.toggle({ label: 'Cho dòng H⁺ chảy qua màng', value: false, onChange: v => { on = v; say(); } });
    info = api.note(''); say();
    K.legend(api, Object.entries(groups).map(([k, o]) => [o.col, k]), 'Màu theo tiểu đơn vị');
    api.note('Phần <b>quay</b>: vòng c (8 chuỗi) trong màng cùng trục γ, δ, ε. Phần <b>đứng yên</b>: đầu F₁ gồm 3 α và 3 β xếp xen kẽ, cột giữ bên ngoài (OSCP, b, d, F6) và tiểu đơn vị a. Chạm vào từng phần để xem thông tin.');
    api.note('⚠️ Tốc độ quay, chiều quay, các hạt H⁺ màu vàng và số đếm ATP là minh hoạ cho cơ chế, không phải số đo. Mô hình đếm 1 ATP cho mỗi một phần ba vòng quay vì đầu F₁ có ba tiểu đơn vị β.');
    K.source(api, `Toạ độ: ${K.pdb('5ARA')}, Zhou và cs. 2015 (eLife, <a href="https://doi.org/10.7554/eLife.10180" target="_blank" rel="noopener">doi:10.7554/eLife.10180</a>; Nhà Láp mới đọc phần tóm tắt, theo PubMed): dòng proton qua phần F<sub>O</sub> nằm trong màng làm trục giữa quay, nhờ đó ATP được tổng hợp ở phần F₁; vòng c có 8 chuỗi. Dữ liệu RCSB PDB dùng tự do (CC0). H⁺ đi từ khoang giữa hai màng vào chất nền: OpenStax Biology 2e, mục 7.4.`);
  }
})();
