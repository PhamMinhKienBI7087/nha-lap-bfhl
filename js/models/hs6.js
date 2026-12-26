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
  const GK_SRC = api => K.source(api, `Toạ độ glucokinase người: ${K.pdb('1V4S')} (dạng đóng, có glucose, 2,3 Å) và ${K.pdb('1V4T')} (dạng mở, 3,4 Å), dữ liệu RCSB PDB dùng tự do (CC0). Hai cấu trúc do Kamata và cs. công bố năm 2004 (Structure, <a href="https://doi.org/10.1016/j.str.2004.02.005" target="_blank" rel="noopener">doi:10.1016/j.str.2004.02.005</a>; Nhà Láp mới đọc phần tóm tắt, theo PubMed): glucose gắn vào làm cả phân tử enzyme đổi hình dạng. Trung tâm hoạt động, tính đặc hiệu với cơ chất, khớp cảm ứng, enzyme dùng lại nhiều lần: OpenStax Biology 2e, mục 6.5. Các số đo do Nhà Láp tính từ toạ độ.`);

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
    api.hitbox(2.3, 2.3, 2.3, A3(site), gg);   // vùng chạm vô hình, rộng hơn phân tử, cho dễ kéo
    // «phân tử khác hình»: hình vẽ minh hoạ, không phải một chất có thật
    const wg = api.group(), wm = api.mat(0xE879F9, { roughness: 0.4 }); wg.visible = false;
    [[0, 0, 0, 0.42], [0.62, 0.1, 0, 0.4], [1.2, -0.1, 0.1, 0.38], [-0.55, 0.35, 0, 0.38], [-0.9, 0.9, 0.1, 0.36], [0.1, -0.65, 0, 0.38], [0.2, -1.25, -0.1, 0.34], [1.75, 0.2, 0, 0.34]].forEach(([x, y, z, r]) => { const b = api.sphere(r, wm, [x, y, z], wg, 14); b.userData.noPick = true; });
    const lw = api.label('Phân tử khác hình (hình minh hoạ)', [0, 1.6, 0], { parent: wg, color: '#F0ABFC' }); lw.show(false);
    api.label('Thuỳ lớn', A3(PC.filter((_, i) => G.core[i] === '1').reduce((a, p) => a.add(p), new T.Vector3()).multiplyScalar(1 / (G.core.split("1").length - 1))), { color: "#7DD3FC" });
    let k = 0, busy = false, count = 0, info, sl;
    const put = t => gg.position.copy(out).sub(site).multiplyScalar(1 - t);     // t = 0: ở ngoài; t = 1: nằm trong túi
    const say = h => info.set(h + `<br><b>Số lượt xúc tác đã chạy: ${count}</b>. Sau mỗi lượt, enzyme trở lại hình dạng cũ và dùng lại được.`);
    function cycle() {
      if (busy) return; busy = true; ph.visible = false; lg.set('Glucose (cơ chất)');
      say('① Glucose đi vào khe giữa hai thuỳ, nơi có trung tâm hoạt động.');
      const from = gg.position.clone();   // xuất phát từ chỗ glucose đang đứng (kể cả khi học sinh vừa kéo nó tới)
      K.tween(api, 1.6, e => gg.position.copy(from).multiplyScalar(1 - e), () => {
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
    api.draggable(gg, { tapSelect: false, anchor: site.clone(), move(p) { if (busy || k > 0.02) return; gg.position.copy(p).sub(site); }, end() { if (busy || k > 0.02) return; if (gg.position.length() < 3.0) cycle(); else api.toast('Kéo glucose vào khe giữa hai thuỳ của enzyme, nơi có trung tâm hoạt động'); } });
    function wrong() {
      if (busy) return; busy = true; k = 0; setK(0); sl.set(0, true); put(0); ph.visible = false; lg.set('Glucose (cơ chất)');
      const dirS = site.clone().normalize(), p0 = out.clone().add(new T.Vector3(0, 2.6, 0)), p1 = site.clone().add(dirS.clone().multiplyScalar(2.4));
      wg.visible = true; lw.show(true); wg.position.copy(p0);
      say('① Một phân tử có hình dạng khác (hình vẽ minh hoạ, không phải một chất có thật) tiến tới khe của enzyme.');
      K.tween(api, 1.7, e => wg.position.lerpVectors(p0, p1, e), () => {
        say('② Nó không vừa với trung tâm hoạt động: không nằm được vào đúng chỗ và không tạo được các liên kết với những amino acid quanh túi. Enzyme <b>không khép lại</b>.');
        api.beep(200, 0.2, 'square', 0.05);
        K.tween(api, 2.4, e => { wg.position.copy(p1).addScaledVector(dirS, 0.4 * Math.abs(Math.sin(e * Math.PI * 4))); wg.rotation.z = Math.sin(e * Math.PI * 6) * 0.25; }, () => {
          wg.rotation.z = 0;
          K.tween(api, 1.6, e => wg.position.lerpVectors(p1, p0, e), () => { wg.visible = false; lw.show(false); busy = false; say('③ Phân tử đó rời đi, <b>không có phản ứng</b>. Trung tâm hoạt động chỉ vừa với cơ chất có hình dạng và các nhóm hoá học phù hợp: enzyme có <b>tính đặc hiệu</b>. Cảnh này minh hoạ nguyên tắc, không phải kết quả đo với một chất cụ thể.'); });
        });
      });
    }
    api.section('🧩 Enzyme và cơ chất');
    api.note(`<b>Vật thật:</b> enzyme glucokinase của người (enzyme gắn nhóm phosphate vào glucose), một chuỗi polypeptide; ở đây vẽ ${n} amino acid có mặt trong cả hai tinh thể, mỗi hạt là một amino acid. Dạng mở (chưa có glucose) lấy từ PDB 1V4T, dạng đóng (đang ôm glucose) lấy từ PDB 1V4S.`);
    api.button('▶️ Chạy một lượt xúc tác', () => cycle());
    api.button('🧪 Thử một phân tử khác hình', wrong, 'ghost');
    sl = api.slider({ label: 'Tự kéo: độ khép của enzyme', min: 0, max: 100, value: 0, unit: '%', lazy: true, onInput: v => { if (busy) return; k = v / 100; setK(k); put(k > 0.02 ? 1 : 0); } });
    info = api.note(''); say('👆 Kéo phân tử glucose (màu vàng) vào khe giữa hai thuỳ của enzyme, hoặc bấm «Chạy một lượt xúc tác», để xem glucose đi vào, enzyme khép lại, rồi nhả sản phẩm.');
    K.legend(api, [[0x7DD3FC, 'thuỳ lớn (gần như đứng yên)'], [0xFDBA74, 'thuỳ nhỏ (chuyển động)'], [0xFDE047, 'glucose'], [0xE879F9, 'phân tử khác hình (minh hoạ)']]);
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
    tabs: [{ t: 'Đèo năng lượng', v: 'hill' }, { t: 'Lát gan và oxy già', v: 'liver' }, { t: 'Enzyme catalase', v: 'cat' }],
    build(api, tab) { if (tab === 'cat') { if (K.ready(api, ['enz'])) catalase(api); } else if (tab === 'liver') liver(api); else hill(api); }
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
    api.toggle({ label: 'Có enzyme catalase', value: false, onChange: v => { enz = v; target = v ? 1.30 : 3.0; } });   // quãng leo = b − 0,55: 2,45 khi không có enzyme; 2,45 × 23/75 = 0,75 khi có enzyme
    api.slider({ label: 'Nhiệt độ', min: 0, max: 45, value: 37, unit: '°C', onInput: v => { temp = v; } });
    api.button('▶️ Thả 100 viên bi trong 10 giây', () => { if (running) return; reset(); running = true; tLeft = 10; say(); });
    info = api.note('Mỗi viên bi là một phân tử H₂O₂. Bấm nút để xem trong 10 giây có bao nhiêu viên đủ năng lượng vượt đèo.');
    tblNote = api.note(table());
    api.note('Enzyme <b>hạ thấp đỉnh đèo</b> nên nhiều phân tử vượt qua hơn trong cùng một khoảng thời gian; hai thung lũng không đổi độ cao, nghĩa là enzyme không làm thay đổi năng lượng của chất phản ứng và sản phẩm.');
    api.note('<b>Số đo thật</b> của phản ứng phân giải H₂O₂: năng lượng hoạt hoá khi không có chất xúc tác khoảng <b>75 kJ/mol</b>. Khi có catalase, hai nguồn ghi khác nhau: <b>23 kJ/mol</b> (bảng của F. Senese, catalase lấy từ gan) và <b>dưới 8 kJ/mol</b> (tờ trình diễn của Đại học Purdue). Trong hình, quãng leo lên đèo khi có enzyme được vẽ bằng 23/75 quãng leo khi không có enzyme.');
    api.note('⚠️ Đây là mô phỏng minh hoạ: tỉ lệ giữa hai độ cao của đèo lấy theo cặp số 75 và 23 kJ/mol, còn năng lượng của từng viên bi là số tự đặt (mỗi lần thử, viên bi nhận một mức năng lượng ngẫu nhiên, nhiệt độ càng cao thì mức trung bình càng lớn). Vì vậy số viên bi vượt đèo không phải số đo của phản ứng thật.');
    K.source(api, 'Năng lượng hoạt hoá và vai trò của enzyme: OpenStax Biology 2e, mục 6.2 và 6.5. Năng lượng hoạt hoá của phản ứng phân giải H₂O₂: bảng trên trang hỏi đáp <a href="https://antoine.frostburg.edu/chem/senese/101/kinetics/faq/Ea-catalyzed-h2o2-decomposition.shtml" target="_blank" rel="noopener">General Chemistry Online</a> của F. Senese (lấy theo sách Physical Chemistry của E. A. Moelwyn-Hughes, không ghi điều kiện đo) và tờ trình diễn <a href="https://chemed.chem.purdue.edu/genchem/demosheets/22.13.html" target="_blank" rel="noopener">«The Catalytic Decomposition of Hydrogen Peroxide»</a> của Đại học Purdue. Cấu trúc thật của catalase xem ở tab «Enzyme catalase».');
  }

  // Tab «Lát gan và oxy già»: hai cốc dung dịch H₂O₂, một cốc có lát gan tươi (dụng cụ vẽ theo sơ đồ)
  function liver(api) {
    const T = api.T, np = o => { o.userData.noPick = true; return o; }, rnd = api.rand(7);
    api.view({ pos: [0.6, 2.4, 14], target: [0.6, 0.7, 0], min: 3, max: 40 });
    np(api.box(13.5, 0.25, 4.6, api.mat(0xE2E8F0, { roughness: 0.85 }), [0.6, -1.45, 0]));
    const X = [-3.4, 0.4], SURF = -0.3, RIM = 1.3;
    X.forEach(x => { np(api.cyl(1.25, 1.12, 2.6, api.mat(0xBAE6FD, { opacity: 0.2, depthWrite: false, roughness: 0.1 }), [x, 0, 0], null, 32)); np(api.cyl(1.17, 1.07, 1.0, api.mat(0x7DD3FC, { opacity: 0.4, depthWrite: false }), [x, -0.8, 0], null, 32)); });
    api.label('Cốc 1: chỉ có oxy già (H₂O₂)', [X[0], 2.05, 0]); api.label('Cốc 2: oxy già + lát gan tươi', [X[1], 2.05, 0]);
    const l1 = api.label('Không thấy sủi bọt', [X[0], -0.75, 1.3], { cls: 'tiny' }), l2 = api.label('Sủi bọt mạnh: khí O₂', [X[1], -0.75, 1.3], { cls: 'tiny', color: '#FDE047' }); l1.show(false); l2.show(false);
    const liv = np(api.sphere(0.62, api.mat(0x7F1D1D, { roughness: 0.55 }), [X[1], 2.9, 0], null, 20)); liv.scale.set(1.25, 0.3, 0.9);
    const lLiv = api.label('Lát gan tươi', [X[1] + 1.5, 2.9, 0], { cls: 'tiny' });
    // bọt khí oxygen: 70 bọt đang nổi lên, phần còn lại nằm trong lớp bọt phía trên mặt dung dịch
    const NB = 260, bub = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.25, transparent: true, opacity: 0.82 }), NB); bub.frustumCulled = false; bub.userData.noPick = true; bub.count = 0; api.root.add(bub);
    const B = Array.from({ length: NB }, () => ({ a: rnd() * 6.283, r: Math.sqrt(rnd()) * 1.0, f: rnd(), s: 0.04 + rnd() * 0.05 })), M = new T.Matrix4();
    // que đóm: gốc toạ độ của nhóm là đầu que (tàn đỏ)
    const REST = new T.Vector3(2.5, -1.1, 1.7), TEST = new T.Vector3(X[1] + 0.15, RIM + 0.3, 0.2), spl = api.group(null, A3(REST));
    { const st = np(api.cyl(0.04, 0.04, 2.6, api.mat(0xD6B98C, { roughness: 0.8 }), [1.07, 0.74, 0], spl, 8)); st.rotation.z = 0.61 - Math.PI / 2; }
    np(api.sphere(0.075, api.mat(0xF97316, { emissive: 0xF97316, emissiveIntensity: 0.9 }), [0, 0, 0], spl, 10));
    const flame = np(new T.Mesh(new T.SphereGeometry(0.17, 14, 10), new T.MeshBasicMaterial({ color: 0xFDE047, transparent: true, opacity: 0.92 }))); flame.position.set(0, 0.24, 0); flame.visible = false; spl.add(flame);
    const lSp = api.label('Que đóm còn tàn đỏ', [1.3, 0.2, 0], { parent: spl, cls: 'tiny' });
    // vòng «kính lúp»: điều xảy ra ở mức phân tử (sơ đồ)
    const LC = [4.7, 0.95, 0.3], LR = 1.55, L = api.group(null, LC);
    { const d = np(new T.Mesh(new T.CircleGeometry(LR, 48), new T.MeshBasicMaterial({ color: 0x0B1B33, transparent: true, opacity: 0.92 }))); L.add(d); const r = np(new T.Mesh(new T.TorusGeometry(LR, 0.045, 8, 64), new T.MeshBasicMaterial({ color: 0xFDE047 }))); L.add(r); }
    api.label('🔍 Ở mức phân tử (sơ đồ)', [LC[0], LC[1] + LR + 0.32, LC[2]], { cls: 'tiny' });
    [[-0.2, 0.2, 0x60A5FA], [0.2, 0.2, 0xF87171], [-0.2, -0.2, 0x34D399], [0.2, -0.2, 0xFBBF24]].forEach(([x, y, c]) => np(api.sphere(0.3, api.mat(c, { roughness: 0.5 }), [x, y, 0.05], L, 14)));
    api.label('catalase', [LC[0], LC[1] - 0.78, LC[2] + 0.1], { cls: 'tiny' });
    const aO = (g, x, y) => np(api.sphere(0.11, 0xEF4444, [x, y, 0.4], g, 10)), aH = (g, x, y) => np(api.sphere(0.065, 0xF8FAFC, [x, y, 0.42], g, 8));
    const h2o2 = () => { const g = api.group(L); aO(g, -0.09, 0); aO(g, 0.09, 0); aH(g, -0.18, 0.12); aH(g, 0.18, -0.12); return g; };
    const h2o = () => { const g = api.group(L); aO(g, 0, 0); aH(g, -0.11, -0.09); aH(g, 0.11, -0.09); return g; };
    const inM = [h2o2(), h2o2()], outW = [h2o(), h2o()], outO = api.group(L); aO(outO, -0.1, 0); aO(outO, 0.1, 0);
    api.label('2 H₂O₂', [LC[0] - 1.0, LC[1] + 0.85, LC[2] + 0.1], { cls: 'tiny' }); api.label('2 H₂O + O₂', [LC[0] + 0.95, LC[1] - 1.05, LC[2] + 0.1], { cls: 'tiny' });
    let inCup = false, act = 0, foam = 0, testing = false, busy = false, info;
    const lens = u => {   // u: 0..1 một lượt phản ứng
      const a = Math.min(1, u / 0.42), gone = u > 0.5, v = Math.max(0, (u - 0.55) / 0.45);
      inM.forEach((g, q) => { g.visible = !gone; g.position.set(-1.25 + 0.75 * a, q ? -0.28 : 0.28, 0); g.scale.setScalar(u > 0.42 ? Math.max(0.01, 1 - (u - 0.42) / 0.08) : 1); });
      outW.forEach((g, q) => { g.visible = u >= 0.55; g.position.set(0.55 + 0.6 * v, (q ? -0.55 : -0.15) - 0.2 * v, 0); });
      outO.visible = u >= 0.55; outO.position.set(0.5 + 0.45 * v, 0.25 + 0.75 * v, 0);
    };
    lens(0);
    api.onFrame((dt, t) => {
      if (inCup) { act = Math.min(1, act + dt / 1.2); foam = Math.min(1, foam + dt / 6); }
      const top = SURF + foam * (RIM - 0.2 - SURF), n = Math.round(NB * act * (0.27 + 0.73 * foam));
      bub.count = n;
      for (let i = 0; i < n; i++) {
        const b = B[i]; let y;
        if (i < 70) y = -1.05 + ((t * (0.4 + b.s * 4) + b.f) % 1) * (top + 1.05); else y = SURF + b.f * (top - SURF) + Math.sin(t * 3 + b.a) * 0.012;
        M.makeScale(b.s, b.s, b.s); M.setPosition(X[1] + Math.cos(b.a) * b.r, y, Math.sin(b.a) * b.r); bub.setMatrixAt(i, M);
      }
      bub.instanceMatrix.needsUpdate = true;
      if (flame.visible) { const k = 1 + 0.18 * Math.sin(t * 23) + 0.1 * Math.sin(t * 37); flame.scale.set(0.8 * k, 1.9 * (2 - k), 0.8 * k); }
      if (inCup) lens((t * 0.42) % 1);
    });
    const say = h => info.set(h);
    function drop() {
      if (busy || inCup) return; busy = true; lLiv.show(false);
      const y0 = liv.position.y; K.tween(api, 1.1, e => { liv.position.y = y0 + (-1.02 - y0) * e * e; }, () => { busy = false; inCup = true; l1.show(true); l2.show(true); api.beep(520, 0.25, 'triangle', 0.08);
        say('Cốc 2 <b>sủi bọt mạnh</b>: catalase trong gan phân giải H₂O₂ thành nước và khí oxygen, khí oxygen thoát ra tạo thành bọt. Cốc 1 không có enzyme: H₂O₂ tự phân giải chậm nên mô hình không vẽ bọt ở cốc này.'); });
    }
    function test() {
      if (busy) return;
      if (!inCup) { say('Em thả lát gan vào cốc 2 trước, rồi mới thử khí bằng que đóm.'); return; }
      busy = true; const from = spl.position.clone(), to = testing ? REST : TEST; if (testing) flame.visible = false;
      K.tween(api, 1.2, e => spl.position.lerpVectors(from, to, e), () => { busy = false; testing = !testing; lSp.show(!testing);
        if (testing) { flame.visible = true; api.beep(880, 0.2, 'sine', 0.1); say('Que đóm còn tàn đỏ <b>bùng cháy trở lại</b> khi gặp khí thoát ra từ cốc 2: khí đó là <b>oxygen</b> (O₂). Bấm nút lần nữa để lấy que đóm ra.'); } });
    }
    function again() { if (busy) return; inCup = false; act = 0; foam = 0; testing = false; bub.count = 0; flame.visible = false; liv.position.y = 2.9; spl.position.copy(REST); lLiv.show(true); lSp.show(true); l1.show(false); l2.show(false); lens(0); say('Hai cốc đều chứa dung dịch oxy già. Bấm «Thả lát gan tươi vào cốc 2».'); }
    api.section('🧫 Lát gan và oxy già');
    api.note('<b>Điều mô hình mô tả:</b> thí nghiệm cho một lát gan tươi vào dung dịch hydrogen peroxide (oxy già, H₂O₂). Dụng cụ vẽ theo sơ đồ; lượng bọt và tốc độ sủi bọt là minh hoạ, không phải số đo.');
    api.button('🥩 Thả lát gan tươi vào cốc 2', drop);
    api.button('🔥 Thử khí ở cốc 2 bằng que đóm còn tàn đỏ', test);
    api.button('↩️ Làm lại từ đầu', again, 'ghost');
    info = api.note('Hai cốc đều chứa dung dịch oxy già. Bấm «Thả lát gan tươi vào cốc 2».');
    api.note('Phương trình phản ứng: <b>2 H₂O₂ → 2 H₂O + O₂</b> (chất xúc tác: enzyme catalase có trong gan). Sau phản ứng, enzyme không bị biến đổi nên tiếp tục phân giải các phân tử H₂O₂ khác.');
    api.note('Vì sao có enzyme thì phản ứng nhanh hơn hẳn: xem tab «Đèo năng lượng». Hình dạng thật của phân tử catalase: xem tab «Enzyme catalase».');
    api.note('🥽 Trong thí nghiệm thật ở lớp học, người ta dùng dung dịch hydrogen peroxide loãng và phải đeo kính bảo hộ.');
    K.legend(api, [[0x7F1D1D, 'lát gan'], [0xF8FAFC, 'bọt khí oxygen'], [0xEF4444, 'nguyên tử O'], [0xF2F2F2, 'nguyên tử H']]);
    K.source(api, 'Thí nghiệm lớp học cho mẩu gan, khoai tây, cần tây vào dung dịch hydrogen peroxide loãng (loại «5 volume») rồi thử khí bằng que đóm còn tàn đỏ; hydrogen peroxide tự phân giải chậm, catalase làm phản ứng nhanh lên; yêu cầu đeo kính bảo hộ: <a href="https://edu.rsc.org/resources/testing-for-enzymes/425.article" target="_blank" rel="noopener">«Testing for enzymes»</a> (Nuffield Foundation và Royal Society of Chemistry). Lát gan, lát khoai tây, catalase cho vào H₂O₂ đều sủi bọt; phương trình 2 H₂O₂ → 2 H₂O + O₂: tờ trình diễn <a href="https://chemed.chem.purdue.edu/genchem/demosheets/22.13.html" target="_blank" rel="noopener">«The Catalytic Decomposition of Hydrogen Peroxide»</a> của Đại học Purdue. Enzyme không bị biến đổi sau phản ứng: OpenStax Biology 2e, mục 6.5. Hình trong vòng kính lúp là sơ đồ do Nhà Láp dựng.');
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
    api.note('Catalase phân giải H₂O₂ thành nước và khí oxygen. Enzyme này cũng có trong gan: xem tab «Lát gan và oxy già». Chạm vào một chuỗi để xem thông tin.');
    K.source(api, `Toạ độ: ${K.pdb('1DGF')}, Putnam và cs. 2000 (J Mol Biol, doi:10.1006/jmbi.1999.3458), dữ liệu RCSB PDB dùng tự do (CC0). Số đếm do Nhà Láp tính từ toạ độ.`);
  }

  // =====================================================================================
  // 6.4 PHÂN TỬ ATP VÀ CHU TRÌNH ATP – ADP
  // =====================================================================================
  NL.m3d.register('HSM64', {
    title: 'Phân tử ATP và chu trình ATP – ADP',
    tabs: [{ t: 'Phân tử ATP', v: 'atp' }, { t: 'Tế bào cơ', v: 'cell' }, { t: 'ATP synthase', v: 'syn' }],
    build(api, tab) { if (tab === 'syn') { if (K.ready(api, ['atps'])) synthase(api); } else if (tab === 'cell') muscle(api); else if (K.ready(api, ['mol'])) atp(api); }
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
    api.note('Trong tế bào, ATP liên tục bị cắt thành ADP để lấy năng lượng (co cơ, vận chuyển chủ động, tổng hợp chất), rồi lại được nạp lại từ ADP và Pᵢ nhờ enzyme ATP synthase ở ti thể: xem tab «Tế bào cơ» và tab «ATP synthase».');
    K.source(api, `Cấu trúc ATP: ChEBI ${K.chebi('CHEBI:15422')} (dữ liệu ChEBI, giấy phép CC BY 4.0); hình dạng 3D dựng bằng RDKit và đã kiểm lại công thức, cấu hình không gian. Vai trò của ATP: OpenStax Biology 2e, mục 6.4 và 7.4.`);
    draw(); say();
  }

  // Tab «Tế bào cơ»: ATP bị cắt ở đầu myosin khi cơ co, ADP + Pᵢ được ghép lại thành ATP ở ti thể (sơ đồ)
  function muscle(api) {
    const T = api.T, np = o => { o.userData.noPick = true; return o; }, rnd = api.rand(23), SY = 1.5, ease = e => e * e * (3 - 2 * e);
    api.view({ pos: [0, 0.9, 15.5], target: [0, 0.45, 0], min: 3, max: 45 });
    const zM = api.mat(0x94A3B8, { roughness: 0.6 }), aM = api.mat(0xF9A8D4, { roughness: 0.5 }), mM = api.mat(0x7C3AED, { roughness: 0.5 }), hM = api.mat(0xC4B5FD, { roughness: 0.4 });
    const rod = (r, len, mat, pos, parent) => { const c = np(api.cyl(r, r, len, mat, pos, parent, 12)); c.rotation.z = Math.PI / 2; return c; };
    // hai nửa của đơn vị co cơ: mỗi nửa gồm một đĩa Z và các sợi actin gắn vào nó
    const halves = [-1, 1].map(sd => { const g = api.group(null, [sd * 4.3, SY, 0]); np(api.box(0.16, 3.7, 1.5, zM, [0, 0, 0], g)); [-1.5, -0.5, 0.5, 1.5].forEach(y => rod(0.05, 3.0, aM, [-sd * 1.5, y, 0], g)); return g; });
    np(api.box(0.05, 3.1, 0.3, api.mat(0x64748B), [0, SY, 0]));
    // các sợi myosin đứng yên ở giữa, mỗi sợi có nhiều đầu myosin chìa về phía sợi actin
    const heads = [];
    [-1, 0, 1].forEach(y => { rod(0.11, 4.0, mM, [0, SY + y, 0]); [-1, 1].forEach(sg => [0.6, 1.0, 1.4, 1.8].forEach(x => [-1, 1].forEach(ud => { const pv = api.group(null, [sg * x, SY + y, 0]); np(api.cyl(0.03, 0.03, 0.3, hM, [0, ud * 0.24, 0], pv, 8)); np(api.sphere(0.085, hM, [0, ud * 0.41, 0], pv, 10)); heads.push({ pv, sg, ud, ph: rnd() }); }))); });
    // ti thể (sơ đồ): màng ngoài trong mờ, màng trong gấp nếp
    const mito = np(api.sphere(1, api.mat(0xFB923C, { opacity: 0.3, depthWrite: false, roughness: 0.5 }), [0, -2.75, 0], null, 28)); mito.scale.set(3.0, 0.95, 0.9);
    { const cr = []; for (let i = 0; i <= 26; i++) { const u = i / 26; cr.push([-2.4 + 4.8 * u, -2.75 + (i % 2 ? 0.5 : -0.5) * Math.sqrt(Math.sin(Math.PI * u)), 0]); } np(api.tube(cr, 0.045, 0xEA580C, null, 140)); }
    api.label('Đĩa Z', [0, 2.15, 0], { parent: halves[0], cls: 'tiny' }); api.label('Đĩa Z', [0, 2.15, 0], { parent: halves[1], cls: 'tiny' });
    api.label('Sợi actin (mảnh)', [1.7, 2.05, 0], { parent: halves[0], color: '#F9A8D4' });
    api.label('Sợi myosin (dày) và các đầu myosin', [0, SY - 2.05, 0], { color: '#C4B5FD' });
    api.label('Ti thể: ADP + Pᵢ → ATP', [0, -1.6, 0], { color: '#FDBA74' });
    // các phân tử ATP: một quả cầu xanh (adenine + ribose) và ba hạt phosphate; khi thành ADP, hạt thứ ba tách ra đi kèm
    const NP = 12, parts = [];
    for (let i = 0; i < NP; i++) {
      const g = api.group(); np(api.sphere(0.13, api.mat(0x60A5FA, { roughness: 0.4 }), [0, 0, 0], g, 12));
      const beads = [0xFDBA74, 0xFB923C, 0xEF4444].map((c, q) => np(api.sphere(0.07, api.mat(c, { emissive: c, emissiveIntensity: 0.25 }), [0.19 + q * 0.13, 0, 0], g, 10)));
      const h = heads[(i * 7 + 3) % heads.length], hp = new T.Vector3(h.pv.position.x, h.pv.position.y + h.ud * 0.2, 0.6), mp = new T.Vector3(-2.1 + 4.2 * (i + 0.5) / NP, -2.75 + (rnd() - 0.5) * 0.5, 0.55);
      parts.push({ g, beads, hp, mp, st: i % 2 ? 0 : 3, t: i % 2 ? 0 : rnd() * 0.7, wait: 0.2 + rnd() * 0.9 });
    }
    { const ring = np(new T.Mesh(new T.TorusGeometry(0.33, 0.035, 8, 32), new T.MeshBasicMaterial({ color: 0xFFFFFF }))); ring.position.x = 0.2; parts[1].g.add(ring); api.label('Phân tử được đánh dấu', [0.2, 0.55, 0], { parent: parts[1].g, cls: 'tiny' }); }
    let c = 0, phase = 'rest', pt = 0, auto = false, used = 0, rech = 0, tagN = 0, info, shown = '';
    const NAME = { rest: 'đang nghỉ', contract: 'đang co', hold: 'đang giữ ở trạng thái co', relax: 'đang duỗi' };
    const say = () => { const k = phase + used + '/' + rech + '/' + tagN; if (k === shown) return; shown = k; info.set(`Cơ <b>${NAME[phase]}</b> · ATP đã bị cắt ở các đầu myosin: <b>${used}</b> · ADP đã được nạp lại thành ATP ở ti thể: <b>${rech}</b><br>Phân tử được đánh dấu (vòng trắng) đã đi hết <b>${tagN}</b> vòng ATP → ADP + Pᵢ → ATP.`); };
    api.onFrame((dt, t) => {
      if (phase === 'contract') { pt += dt / 2.6; c = ease(Math.min(1, pt)); if (pt >= 1) { phase = 'hold'; pt = 0; } }
      else if (phase === 'hold') { pt += dt / 1.6; if (pt >= 1) { phase = 'relax'; pt = 0; } }
      else if (phase === 'relax') { pt += dt / 2.2; c = 1 - ease(Math.min(1, pt)); if (pt >= 1) { phase = 'rest'; pt = 0; c = 0; } }
      else if (auto) { pt += dt; if (pt > 0.7) { phase = 'contract'; pt = 0; } }
      const L = 4.3 - 1.0 * c, on = phase === 'contract' || phase === 'hold';
      halves[0].position.x = -L; halves[1].position.x = L;
      // đầu myosin: khi cơ co, mỗi đầu lặp lại «bám – gập về phía giữa – nhả – vươn ra»; khi nghỉ thì đứng yên
      heads.forEach(h => { let q = -0.25; if (on) { const u = (t * 1.6 + h.ph) % 1; q = u < 0.7 ? -1 + 2 * (u / 0.7) : 1 - 2 * ((u - 0.7) / 0.3); } h.pv.rotation.z = h.ud * h.sg * 0.55 * q; });
      parts.forEach((p, i) => {
        if (p.st === 0) { p.g.position.copy(p.hp); if (on) { p.wait -= dt; if (p.wait <= 0) { p.st = 1; p.t = 0; used++; } } }
        else if (p.st === 1) { p.t += dt / 1.4; p.g.position.lerpVectors(p.hp, p.mp, ease(Math.min(1, p.t))); if (p.t >= 1) { p.st = 2; p.t = 0; } }
        else if (p.st === 2) { p.g.position.copy(p.mp); p.t += dt / 0.8; if (p.t >= 1) { p.st = 3; p.t = 0; rech++; if (i === 1) tagN++; } }
        else { p.t += dt / 1.4; p.g.position.lerpVectors(p.mp, p.hp, ease(Math.min(1, p.t))); if (p.t >= 1) { p.st = 0; p.wait = 0.15 + rnd() * 0.9; } }
        const adp = p.st === 1 || p.st === 2; p.beads[2].position.set(adp ? 0.66 : 0.45, adp ? -0.2 : 0, 0);
      });
      say();
    });
    api.section('💪 ATP trong tế bào cơ');
    api.note('<b>Điều mô hình mô tả:</b> một đơn vị co cơ của tơ cơ (nằm giữa hai đĩa Z) và một ti thể nằm cạnh. Hình vẽ theo sơ đồ, không theo tỉ lệ; số phân tử, tốc độ và các số đếm là minh hoạ.');
    api.button('💪 Co cơ một lần', () => { if (phase === 'rest') { phase = 'contract'; pt = 0; } });
    api.toggle({ label: 'Co – duỗi liên tục', value: false, onChange: v => { auto = v; } });
    info = api.note(''); say();
    api.note('<b>Khi cơ co:</b> đầu myosin bám vào sợi actin rồi gập lại, kéo sợi actin về phía giữa. Hai đĩa Z tiến lại gần nhau, còn chiều dài của từng sợi không đổi. Mỗi cú gập kéo sợi actin đi khoảng 10 nm.');
    api.note('<b>ATP dùng vào đâu:</b> ATP gắn vào thì đầu myosin rời sợi actin; ATP bị cắt thành ADP + Pᵢ thì đầu myosin bật về tư thế sẵn sàng cho cú gập tiếp theo. Sau cú gập, ADP rời ra và một ATP mới lại gắn vào.');
    api.note('<b>Nạp lại:</b> ADP và Pᵢ được ghép lại thành ATP ở ti thể nhờ enzyme ATP synthase (xem tab «ATP synthase»), nên cùng một phân tử được dùng đi dùng lại nhiều lần. Trong mô hình, khi cơ nghỉ thì các phân tử ATP chờ sẵn cạnh đầu myosin.');
    K.legend(api, [[0xF9A8D4, 'sợi actin'], [0x7C3AED, 'sợi myosin'], [0x94A3B8, 'đĩa Z'], [0x60A5FA, 'adenine + ribose'], [0xFB923C, 'nhóm phosphate'], [0xEF4444, 'phosphate thứ 3']]);
    K.source(api, 'Sợi actin trượt trên sợi myosin, hai đĩa Z tiến lại gần nhau; vai trò của ATP ở từng bước hoạt động của đầu myosin; mỗi cú gập kéo sợi actin khoảng 10 nm: OpenStax Biology 2e, mục 38.4. ATP được tạo lại ở ti thể nhờ ATP synthase: OpenStax Biology 2e, mục 7.4. Hình đơn vị co cơ và ti thể là sơ đồ do Nhà Láp dựng.');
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
