// Phòng mô hình Lab Hóa sinh – khu 1: 1.2 Nguyên tử carbon và mạch carbon; 1.3 Phân tử nước và liên kết hydrogen.
// (1.1 và 1.4 ở tệp hs1b.js)
(function () {
  const K = NL.hsKit, C3 = () => NL.chem3d;
  const A3 = v => [v.x, v.y, v.z];
  const sub = f => f.replace(/(\d+)/g, '<sub>$1</sub>');

  // =====================================================================================
  // 1.2 NGUYÊN TỬ CARBON VÀ MẠCH CARBON
  // =====================================================================================
  let BUILD = null;   // phân tử em đang tự lắp (giữ lại khi đổi tab)
  NL.m3d.register('HSM12', {
    title: 'Nguyên tử carbon và mạch carbon',
    tabs: [{ t: 'Methane', v: 'ch4' }, { t: 'Mạch carbon', v: 'chain' }, { t: 'Tự lắp mạch', v: 'build' }],
    build(api, tab) { if (K.ready(api, ['mol'])) ({ ch4, chain: chains, build: lego })[tab](api); }
  });
  const C_SRC = (api, ids) => K.source(api, `Cấu trúc phân tử: ChEBI ${ids.map(K.chebi).join(', ')} (giấy phép CC BY 4.0); hình dạng 3D dựng bằng RDKit, đã kiểm lại công thức với ChEBI. Carbon tạo bốn liên kết cộng hoá trị, methane hình tứ diện với góc 109,5°, liên kết đôi làm phân tử phẳng: OpenStax Biology 2e, mục 2.3.`);

  function ch4(api) {
    const T = api.T, m = { e: 'CHHHH', p: [0, 0, 0], b: [] }; C3().tetraFill(T, [], 4).forEach((d, k) => { m.p.push(Math.round(d.x * 109), Math.round(d.y * 109), Math.round(d.z * 109)); m.b.push(0, k + 1, 10); });   // hình tứ diện đều, C–H 1,09 Å
    api.view({ pos: [3, 2.5, 10], target: [0, 0, 0], min: 2, max: 30 });
    const mol = K.molecule(api, m, { k: 2.1 }), iC = m.e.indexOf('C'), hs = [0, 1, 2, 3, 4].filter(i => i !== iC);
    const edges = api.group(); for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const e = api.lineBetween(mol.pos[hs[a]], mol.pos[hs[b]], 0.018, api.mat(0x67E8F9, { opacity: 0.55 }), edges); e.userData.noPick = true; }
    const u = mol.pos[hs[0]].clone().sub(mol.pos[iC]), v = mol.pos[hs[1]].clone().sub(mol.pos[iC]), ang = u.angleTo(v) * 180 / Math.PI;
    const arc = C3().angleArc(api, mol.pos[iC], u, v, 1.0, null, '109,5°');
    api.part(mol.atoms[iC], { name: 'Nguyên tử carbon', rows: [['Số electron hoá trị', 4], ['Số liên kết cộng hoá trị', 4]], text: 'Bốn liên kết của carbon hướng về bốn đỉnh của một hình tứ diện đều.', focus: false });
    api.section('⚛️ Methane, CH₄');
    api.note('<b>Vật thật:</b> phân tử methane, hợp chất hữu cơ đơn giản nhất: một nguyên tử carbon nối với bốn nguyên tử hydrogen, vẽ theo hình tứ diện đều.');
    api.note(`Carbon có 4 electron ở lớp ngoài cùng nên tạo được <b>4 liên kết cộng hoá trị</b>. Bốn liên kết đẩy nhau ra xa nhất có thể, hướng về bốn đỉnh của một <b>hình tứ diện</b>. Mọi góc H–C–H đều bằng <b>109,5°</b>.`);
    api.toggle({ label: 'Các cạnh của hình tứ diện', value: true, onChange: x => { edges.visible = x; } });
    api.toggle({ label: 'Cung chỉ góc H–C–H', value: true, onChange: x => { arc.tube.visible = x; arc.label.show(x); } });
    api.choices({ label: 'Kiểu vẽ', value: 0, items: [{ t: 'Cầu – que', v: 0 }, { t: 'Đặc', v: 1 }], onPick: x => { mol.g.visible = !x; fillG.visible = !!x; } });
    const fillG = K.molecule(api, m, { k: 2.1, fill: true }).g; fillG.visible = false;
    K.legend(api, [[0x3A3A3A, 'C'], [0xF2F2F2, 'H']]);
    C_SRC(api, ['CHEBI:16183']);
  }

  const CH = {
    butane: ['Butane: mạch thẳng', 'Bốn carbon nối thành một mạch <b>không phân nhánh</b>. Mạch không thật «thẳng» mà gấp khúc, vì mỗi góc C–C–C gần bằng góc tứ diện.'],
    isobutane: ['Isobutane: mạch nhánh', 'Cũng C₄H₁₀ như butane nhưng một carbon ở giữa nối với ba carbon khác: mạch <b>phân nhánh</b>. Cùng công thức, khác cách nối: hai chất khác nhau (đồng phân).'],
    ethene: ['Ethene: liên kết đôi', 'Hai carbon nối nhau bằng <b>liên kết đôi</b> (que tím là liên kết thứ hai). Cả sáu nguyên tử nằm trên <b>một mặt phẳng</b> và hai nửa không quay tự do quanh liên kết đôi được.'],
    glc_b: ['Glucose: mạch vòng', 'Mạch carbon có thể khép lại thành <b>vòng</b>: ở glucose, năm carbon và một oxygen tạo vòng 6 cạnh.'],
    palmitic: ['Acid palmitic: mạch dài', 'Mạch <b>16 carbon</b> của một acid béo: carbon nối với carbon thành mạch dài làm khung cho các phân tử lớn của sự sống.']
  };
  function chains(api) {
    const M = K.data.mol, st = K.stage(api);
    api.view({ pos: [0, 2, 13], target: [0, 0, 0], min: 2.5, max: 40 });
    let key = 'butane', fill = false, info;
    function draw() {
      const m = M[key], mol = st.show(m, { k: key === 'palmitic' ? 0.5 : key === 'glc_b' ? 1.0 : 1.5, fill });
      // tổng bậc liên kết của từng carbon
      const val = new Array(m.e.length).fill(0); for (let q = 0; q < m.b.length; q += 3) { val[m.b[q]] += m.b[q + 2] / 10; val[m.b[q + 1]] += m.b[q + 2] / 10; }
      const cs = m.e.split('').map((e, i) => (e === 'C' ? val[i] : null)).filter(x => x != null), nC = cs.length;
      if (key === 'glc_b') { const r = new Set(m.sg.rings[0].ring); mol.paint((i, el) => (r.has(i) && el === 'C' ? 0x2DD4BF : null)); }
      info.set(`<b>${CH[key][0]}</b> (${sub(m.f)}). ${CH[key][1]}<br>Đếm trên mô hình: phân tử có ${nC} nguyên tử carbon, và <b>${cs.every(x => Math.abs(x - 4) < 0.01) ? 'carbon nào cũng có đúng 4 liên kết' : 'số liên kết của carbon: ' + cs.join(', ')}</b> (liên kết đôi tính là 2).`);
    }
    api.section('⛓️ Mạch carbon');
    api.note('<b>Vật thật:</b> năm phân tử hữu cơ có thật, cho thấy carbon nối với nhau thành mạch thẳng, mạch nhánh, mạch vòng, và tạo được cả liên kết đôi.');
    api.choices({ label: 'Chọn phân tử', value: key, items: Object.keys(CH).map(k => ({ t: CH[k][0].split(':')[0], v: k })), onPick: x => { key = x; draw(); } });
    api.choices({ label: 'Kiểu vẽ', value: 0, items: [{ t: 'Cầu – que', v: 0 }, { t: 'Đặc', v: 1 }], onPick: x => { fill = !!x; draw(); } });
    info = api.note('');
    K.legend(api, [[0x3A3A3A, 'C'], [0xF2F2F2, 'H'], [0xFF2A2A, 'O'], [0xA855F7, 'liên kết thứ hai của liên kết đôi']]);
    C_SRC(api, ['CHEBI:37808', 'CHEBI:30363', 'CHEBI:18153', 'CHEBI:15903', 'CHEBI:15756']);
    draw();
  }

  // Tự lắp mạch: chạm vào một H để thay nó bằng nhóm –CH3 hoặc nhóm –OH; bắt đầu từ methane hoặc từ một vòng 6 carbon
  let GROUP = 'C';
  function lego(api) {
    const T = api.T, CC = 1.54, CH1 = 1.09, MAX = 14;
    api.view({ pos: [0, 2, 14], target: [0, 0, 0], min: 2.5, max: 45 });
    // độ dài C–O, O–H và góc C–O–H: đo trên các nhóm –OH của β-glucose trong dữ liệu mô hình (ChEBI 15903, hình dạng 3D dựng bằng RDKit)
    const OHG = (() => {
      const m = K.data.mol.glc_b, g = K.graph(m), P = i => new T.Vector3(m.p[i * 3] / 100, m.p[i * 3 + 1] / 100, m.p[i * 3 + 2] / 100); let co = 0, oh = 0, an = 0, n = 0;
      for (let i = 0; i < m.e.length; i++) { if (m.e[i] !== 'O') continue; const c = g.nb[i].filter(j => m.e[j] === 'C'), h = g.nb[i].filter(j => m.e[j] === 'H'); if (c.length !== 1 || h.length !== 1) continue; const a = P(c[0]).sub(P(i)), b = P(h[0]).sub(P(i)); co += a.length(); oh += b.length(); an += a.angleTo(b); n++; }
      return { co: co / n, oh: oh / n, an: an / n, n };
    })();
    const fresh = () => { const c = new T.Vector3(0, 0, 0), at = [{ el: 'C', p: c }], bd = []; C3().tetraFill(T, [], 4).forEach(d => { at.push({ el: 'H', p: c.clone().add(d.multiplyScalar(CH1)) }); bd.push([0, at.length - 1]); }); return { at, bd }; };
    // vòng 6 carbon dạng ghế lí tưởng: mọi liên kết C–C dài 1,54 Å, mọi góc bằng góc tứ diện
    const ring6 = () => {
      const r = CC / Math.sqrt(1.125), hgt = r / (4 * Math.SQRT2), at = [], bd = [], cs = [];
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; cs.push(new T.Vector3(r * Math.cos(a), (k % 2 ? -1 : 1) * hgt, r * Math.sin(a))); at.push({ el: 'C', p: cs[k] }); }
      for (let k = 0; k < 6; k++) bd.push([k, (k + 1) % 6]);
      for (let k = 0; k < 6; k++) { const d1 = cs[(k + 1) % 6].clone().sub(cs[k]).normalize(), d2 = cs[(k + 5) % 6].clone().sub(cs[k]).normalize(); C3().tetraFill(T, [d1, d2], 2).forEach(d => { at.push({ el: 'H', p: cs[k].clone().add(d.multiplyScalar(CH1)) }); bd.push([k, at.length - 1]); }); }
      return { at, bd };
    };
    if (!BUILD) BUILD = fresh();
    const B = BUILD, cnt = el => B.at.filter(a => a.el === el).length, nC = cnt('C'), nH = cnt('H'), nO = cnt('O'), nRing = B.bd.length - B.at.length + 1;
    const nbOf = i => B.bd.filter(b => b[0] === i || b[1] === i).map(b => (b[0] === i ? b[1] : b[0]));
    // đưa phân tử về giữa cảnh
    const cen = B.at.reduce((a, x) => a.add(x.p), new T.Vector3()).multiplyScalar(1 / B.at.length);
    const m = { e: B.at.map(a => a.el).join(''), p: [], b: [] }; B.at.forEach(a => m.p.push(Math.round((a.p.x - cen.x) * 100), Math.round((a.p.y - cen.y) * 100), Math.round((a.p.z - cen.z) * 100))); B.bd.forEach(([i, j]) => m.b.push(i, j, 10));
    const mol = K.molecule(api, m, { k: 1.25 });
    function grow(h) {
      const ci = nbOf(h)[0], par = B.at[ci].el, addC = GROUP === 'C';
      if (addC && nC >= MAX) { api.toast(`Mô hình dừng ở ${MAX} carbon; bấm «Làm lại» để lắp phân tử khác`); api.deselect(); return; }
      if (!addC && par === 'O') { api.warn(null, 'Mô hình này không nối hai nguyên tử oxygen liền nhau. Em gắn nhóm –OH vào một nguyên tử H của carbon nhé.', 'Chưa gắn được'); api.deselect(); return; }
      const dir = B.at[h].p.clone().sub(B.at[ci].p).normalize(), len = addC && par === 'C' ? CC : OHG.co, pc = B.at[ci].p.clone().add(dir.clone().multiplyScalar(len)), back = dir.clone().negate();
      let add;
      if (addC) add = C3().tetraFill(T, [back.clone()], 3).map(d => pc.clone().add(d.multiplyScalar(CH1)));
      else {   // nguyên tử H của nhóm –OH: hợp với liên kết O–C một góc bằng góc đo được; thử 12 hướng quanh trục, lấy hướng thoáng nhất
        const x = new T.Vector3(1, 0, 0), y = new T.Vector3(0, 1, 0), perp0 = (Math.abs(back.dot(x)) < 0.9 ? x : y).clone().cross(back).normalize(); let best = null, far = -1;
        for (let q = 0; q < 12; q++) { const perp = perp0.clone().applyAxisAngle(back, q * Math.PI / 6), ph = pc.clone().add(back.clone().multiplyScalar(Math.cos(OHG.an)).add(perp.multiplyScalar(Math.sin(OHG.an))).multiplyScalar(OHG.oh)); const dmin = Math.min(...B.at.map((a, i) => (i === h ? 99 : a.p.distanceTo(ph)))); if (dmin > far) { far = dmin; best = ph; } }
        add = [best];
      }
      const clash = B.at.some((a, i) => i !== h && (a.p.distanceTo(pc) < 1.25 || add.some(q => a.p.distanceTo(q) < 0.75)));
      if (clash) { api.toast('Chỗ này chật quá, hai nguyên tử sẽ đè lên nhau. Em chọn nguyên tử H khác nhé'); api.deselect(); return; }
      B.at[h] = { el: addC ? 'C' : 'O', p: pc }; add.forEach(q => { B.at.push({ el: 'H', p: q }); B.bd.push([h, B.at.length - 1]); });
      api.setTab('build');
    }
    mol.atoms.forEach((a, i) => { if (m.e[i] === 'H') api.part(a, { name: 'Nguyên tử hydrogen', text: `Đang thay nguyên tử H này bằng một nhóm ${GROUP === 'C' ? '–CH₃' : '–OH'}…`, focus: false, onSelect: () => setTimeout(() => grow(i), 60) }); });
    const cNb = i => nbOf(i).filter(j => B.at[j].el === 'C').length, branched = B.at.some((a, i) => a.el === 'C' && cNb(i) >= 3);
    const f = (el, n) => (n ? el + (n > 1 ? '<sub>' + n + '</sub>' : '') : ''), shape = nC < 2 ? 'chỉ có một carbon' : nRing > 0 ? (branched ? '<b>vòng, có nhánh</b>' : '<b>vòng</b>') : branched ? '<b>phân nhánh</b>' : '<b>không phân nhánh</b>';
    api.section('🧱 Tự lắp mạch carbon');
    api.note('<b>Cách chơi:</b> chọn nhóm muốn gắn, rồi chạm vào một nguyên tử <b>H</b> (quả cầu trắng) để thay nó bằng nhóm đó. Gắn –CH₃ vào H ở đầu mạch thì mạch dài ra; gắn vào H ở giữa mạch thì tạo nhánh. Gắn –OH thì phân tử có thêm oxygen, như trong đường và rượu.');
    api.choices({ label: 'Chạm vào H để thay bằng', value: GROUP, items: [{ t: '–CH₃ (thêm carbon)', v: 'C' }, { t: '–OH (thêm oxygen)', v: 'O' }], onPick: v => { GROUP = v; } });
    api.note(`Phân tử em đang có: <b>${f('C', nC)}${f('H', nH)}${f('O', nO)}</b> · ${nC} carbon, ${nH} hydrogen${nO ? ', ' + nO + ' oxygen' : ''} · mạch carbon ${shape}.<br>Dù em lắp thế nào, mỗi carbon vẫn có đúng <b>4 liên kết</b>${nO ? ', mỗi oxygen có đúng <b>2 liên kết</b>' : ''}, và số hydrogen bằng ${nRing > 0 ? `2 × ${nC} + 2 − 2 × ${nRing} (số vòng) = ${2 * nC + 2 - 2 * nRing}` : `2 × ${nC} + 2 = ${2 * nC + 2}`}.`);
    api.button('↩️ Làm lại từ methane', () => { BUILD = fresh(); api.setTab('build'); });
    api.button('⬡ Bắt đầu từ vòng 6 carbon', () => { BUILD = ring6(); api.setTab('build'); }, 'ghost');
    api.button('❓ Thử gắn liên kết thứ 5 vào một carbon', () => api.warn(null, 'Không gắn được! Nguyên tử carbon chỉ có <b>4 electron hoá trị</b>, nên chỉ tạo được <b>4 liên kết cộng hoá trị</b>. Muốn gắn thêm một nhóm, phải bỏ bớt một nguyên tử H (đó chính là điều em làm khi chạm vào H).', 'Hoá trị của carbon'), 'ghost');
    K.legend(api, [[0x3A3A3A, 'C'], [0xF2F2F2, 'H'], [0xFF2A2A, 'O']]);
    K.source(api, `Mô hình lắp ghép dùng độ dài liên kết C–C 1,54 Å, C–H 1,09 Å và góc tứ diện 109,5° (giá trị chuẩn của alkane, cũng là các giá trị mô hình Hóa 6 «Cấu trúc hydrocarbon» của Nhà Láp đang dùng). Với nhóm –OH: C–O ${K.vn(OHG.co, 2)} Å, O–H ${K.vn(OHG.oh, 2)} Å, góc C–O–H ${K.vn(OHG.an * 180 / Math.PI, 1)}°, là trung bình đo trên ${OHG.n} nhóm –OH của β-glucose trong dữ liệu mô hình (ChEBI CHEBI:15903, hình dạng 3D dựng bằng RDKit). Hình dạng là hình lí tưởng, các nhóm có thể quay quanh liên kết đơn; vòng 6 carbon vẽ ở dạng ghế. Carbon tạo bốn liên kết: OpenStax Biology 2e, mục 2.3.`);
  }

  // =====================================================================================
  // 1.3 PHÂN TỬ NƯỚC VÀ LIÊN KẾT HYDROGEN
  // =====================================================================================
  NL.m3d.register('HSM13', {
    title: 'Phân tử nước và liên kết hydrogen',
    tabs: [{ t: 'Một phân tử nước', v: 'one' }, { t: 'Nước đá, nước lỏng, hơi nước', v: 'many' }, { t: 'Nước hoà tan muối', v: 'salt' }],
    build(api, tab) { ({ one: water1, many: waterN, salt: waterSalt })[tab](api); }
  });
  const OH = 0.958, HOH = 104.5 * Math.PI / 180;   // Å và độ: số đo thực nghiệm của phân tử nước (xem dòng nguồn)
  const W_SRC = api => K.source(api, 'Góc H–O–H 104,5°, liên kết O–H dài 0,958 Å, mỗi phân tử nước tạo được tối đa 4 liên kết hydrogen (cho 2, nhận 2), nước đá là mạng lục giác ba chiều trong đó mỗi phân tử nối với 4 phân tử bên cạnh, cấu trúc rỗng nên nhẹ hơn nước lỏng, hướng của phân tử nước quanh ion Na⁺ và Cl⁻: trang «Water» của khoá Hoá sinh CHEM 245, Đại học Gonzaga (J. D. Cronk). O mang điện âm một phần, H mang điện dương một phần, mạng nước đá có khoảng trống: OpenStax Biology 2e, mục 2.2.');
  const waterGeom = T => { const a = HOH / 2; return [new T.Vector3(Math.sin(a) * OH, Math.cos(a) * OH, 0), new T.Vector3(-Math.sin(a) * OH, Math.cos(a) * OH, 0)]; };

  function water1(api) {
    const T = api.T, k = 2.6, hd = waterGeom(T);
    api.view({ pos: [0, 1.2, 9], target: [0, 0.6, 0], min: 2, max: 30 });
    const m = { e: 'OHH', p: [0, 0, 0, Math.round(hd[0].x * 100), Math.round(hd[0].y * 100), 0, Math.round(hd[1].x * 100), Math.round(hd[1].y * 100), 0], b: [0, 1, 10, 0, 2, 10] };
    const mol = K.molecule(api, m, { k }), molF = K.molecule(api, m, { k, fill: true }); molF.g.visible = false;
    const arc = C3().angleArc(api, mol.pos[0], hd[0], hd[1], 0.95, null, '104,5°');
    const cloud = api.group(); api.sphere(1.75, api.mat(0xEF4444, { opacity: 0.16, depthWrite: false }), [0, -0.25, 0], cloud).userData.noPick = true; [1, 2].forEach(i => { api.sphere(1.0, api.mat(0x3B82F6, { opacity: 0.18, depthWrite: false }), A3(mol.pos[i]), cloud).userData.noPick = true; });
    api.label('<b>δ−</b> (âm một phần)', [0, -1.5, 0], { color: '#FCA5A5' }); api.label('<b>δ+</b>', A3(mol.pos[1].clone().add(new T.Vector3(0.9, 0.7, 0))), { color: '#93C5FD' }); api.label('<b>δ+</b>', A3(mol.pos[2].clone().add(new T.Vector3(-0.9, 0.7, 0))), { color: '#93C5FD' });
    api.part(mol.atoms[0], { name: 'Nguyên tử oxygen', text: 'Oxygen hút electron mạnh hơn hydrogen, nên cặp electron dùng chung lệch về phía oxygen: đầu oxygen mang điện âm một phần (δ−).', focus: false });
    [1, 2].forEach(i => api.part(mol.atoms[i], { name: 'Nguyên tử hydrogen', text: 'Electron dùng chung lệch về phía oxygen nên đầu hydrogen mang điện dương một phần (δ+).', focus: false }));
    api.section('💧 Một phân tử nước, H₂O');
    api.note('<b>Vật thật:</b> một phân tử nước, vẽ đúng số đo thực nghiệm: hai liên kết O–H dài 0,958 Å, hợp với nhau góc 104,5°. Phân tử <b>gấp khúc</b>, không thẳng hàng.');
    api.note('Vì oxygen hút electron mạnh hơn và phân tử lại gấp khúc, hai đầu của phân tử mang điện trái dấu: phía O âm một phần, phía hai H dương một phần. Nước là phân tử <b>phân cực</b>. Đầu δ+ của phân tử này hút đầu δ− của phân tử khác, tạo <b>liên kết hydrogen</b>: xem tab kế bên.');
    api.toggle({ label: 'Vùng điện tích (đỏ: âm, xanh: dương)', value: true, onChange: x => { cloud.visible = x; } });
    api.toggle({ label: 'Cung chỉ góc H–O–H', value: true, onChange: x => { arc.tube.visible = x; arc.label.show(x); } });
    api.choices({ label: 'Kiểu vẽ', value: 0, items: [{ t: 'Cầu – que', v: 0 }, { t: 'Đặc', v: 1 }], onPick: x => { mol.g.visible = !x; molF.g.visible = !!x; } });
    W_SRC(api);
  }

  // mạng nước đá Ih: các nguyên tử O ở vị trí kiểu wurtzite; trục c thẳng đứng. D là khoảng cách O…O dùng để vẽ.
  function iceLattice(T, nx, ny, nz) {
    const D = 2.76, a = D / 0.6124, c = a * 1.633, a1 = new T.Vector3(a, 0, 0), a2 = new T.Vector3(-a / 2, 0, a * Math.sqrt(3) / 2), cv = new T.Vector3(0, c, 0);
    const basis = [[1 / 3, 2 / 3, 0], [2 / 3, 1 / 3, 1 / 2], [1 / 3, 2 / 3, 3 / 8], [2 / 3, 1 / 3, 7 / 8]], O = [];   // hai vị trí đầu gọi là loại A, hai vị trí sau là loại B
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let l = 0; l < ny; l++) basis.forEach((b, bi) => O.push({ p: a1.clone().multiplyScalar(i + b[0]).add(a2.clone().multiplyScalar(j + b[1])).add(cv.clone().multiplyScalar(l + b[2])), b: bi }));
    const cen = O.reduce((s, o) => s.add(o.p), new T.Vector3()).multiplyScalar(1 / O.length); O.forEach(o => o.p.sub(cen));
    O.forEach((o, i) => { o.nb = []; O.forEach((q, j) => { if (j !== i && o.p.distanceTo(q.p) < D * 1.08) o.nb.push(j); }); });
    // hướng tới 4 láng giềng của mỗi loại vị trí, lấy từ một phân tử nằm bên trong mạng
    const ideal = {}; O.forEach(o => { if (o.nb.length === 4 && !ideal[o.b]) ideal[o.b] = o.nb.map(j => O[j].p.clone().sub(o.p).normalize()); });
    // quy tắc cho – nhận để mỗi phân tử cho đúng 2 H và nhận đúng 2 H: A cho H theo liên kết thẳng đứng và theo một trong ba liên kết xiên; B cho H theo hai liên kết xiên còn lại
    const kA = d => Math.floor(((Math.atan2(d.z, d.x) * 180 / Math.PI + 15) % 360 + 360) % 360 / 120);
    O.forEach(o => { const isA = o.b < 2; o.h = (ideal[o.b] || []).filter(d => { const vert = Math.abs(d.y) > 0.9; return isA ? (vert || kA(d) === 0) : (!vert && kA(d.clone().negate()) !== 0); }).slice(0, 2).map(d => d.clone()); });
    return { O, D };
  }

  function waterN(api) {
    const T = api.T, S = 0.5, L = iceLattice(T, 3, 2, 3), O = L.O, N = O.length;
    api.view({ pos: [6, 4, 20], target: [0, 0, 0], min: 3, max: 60 });
    const mO = new T.InstancedMesh(new T.SphereGeometry(0.3 * S * 1.6, 14, 10), new T.MeshStandardMaterial({ color: 0xFF2A2A, roughness: 0.35 }), N);
    const mH = new T.InstancedMesh(new T.SphereGeometry(0.2 * S * 1.6, 10, 8), new T.MeshStandardMaterial({ color: 0xF2F2F2, roughness: 0.35 }), N * 2);
    const mB = new T.InstancedMesh(new T.CylinderGeometry(0.05, 0.05, 1, 6), new T.MeshStandardMaterial({ color: 0xB8C2CC, roughness: 0.4 }), N * 2);
    [mO, mH, mB].forEach(o => { o.frustumCulled = false; o.userData.noPick = true; api.root.add(o); });
    const dz = C3().dashes(api, N * 2, 0x67E8F9, null, { dots: 4, r: 0.035 });
    const rnd = api.rand(17), ph = O.map(() => [rnd() * 6.3, rnd() * 6.3, rnd() * 6.3, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]);
    const drift = O.map(() => new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize());
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), SB = new T.Vector3(1, OH * S, 1), Yv = new T.Vector3(0, 1, 0), p = new T.Vector3(), q = new T.Vector3(), d = new T.Vector3(), ax = new T.Vector3(), pos = O.map(() => new T.Vector3()), hp = O.map(() => [new T.Vector3(), new T.Vector3()]);
    let temp = -10, info, nb = 0, tAcc = 0;
    const stateOf = t => (t <= 0 ? 'Nước đá' : t < 100 ? 'Nước lỏng' : 'Hơi nước');
    api.onFrame((dt, time) => {
      const ice = temp <= 0, gas = temp >= 100, liq = !ice && !gas;
      const scale = gas ? 2.1 : liq ? 0.95 : 1, amp = ice ? 0.05 : liq ? 0.3 + temp / 400 : 2.4, wob = ice ? 0.04 : liq ? 0.45 + temp / 300 : 3, sp = ice ? 3 : liq ? 0.9 + temp / 90 : 1.6;
      for (let i = 0; i < N; i++) {
        const f = ph[i]; p.copy(O[i].p).multiplyScalar(scale);
        p.x += Math.sin(time * sp + f[0]) * amp; p.y += Math.sin(time * sp * 0.83 + f[1]) * amp; p.z += Math.cos(time * sp * 0.91 + f[2]) * amp;
        if (gas) p.addScaledVector(drift[i], Math.sin(time * 0.5 + f[0]) * 3);
        pos[i].copy(p).multiplyScalar(S);
        ax.set(f[3], f[4], f[5]).normalize(); Q.setFromAxisAngle(ax, Math.sin(time * sp * 0.7 + f[1]) * wob + (gas ? time * (1 + f[3]) : 0));
        M4.makeTranslation(pos[i].x, pos[i].y, pos[i].z); mO.setMatrixAt(i, M4);
        for (let h = 0; h < 2; h++) {
          d.copy(O[i].h[h] || (h ? Yv : ax)).applyQuaternion(Q); hp[i][h].copy(pos[i]).addScaledVector(d, OH * S);
          M4.makeTranslation(hp[i][h].x, hp[i][h].y, hp[i][h].z); mH.setMatrixAt(i * 2 + h, M4);
          Q2.setFromUnitVectors(Yv, d); M4.compose(q.copy(pos[i]).addScaledVector(d, OH * S / 2), Q2, SB); mB.setMatrixAt(i * 2 + h, M4);
        }
      }
      [mO, mH, mB].forEach(o => { o.instanceMatrix.needsUpdate = true; });
      // liên kết hydrogen: H của phân tử này ở gần O của phân tử khác và ba nguyên tử O–H…O gần thẳng hàng
      const pairs = [];
      if (!gas) for (let i = 0; i < N; i++) for (let h = 0; h < 2; h++) { let best = -1, bd = 2.45 * S; for (let j = 0; j < N; j++) { if (j === i) continue; const dd = hp[i][h].distanceTo(pos[j]); if (dd < bd) { d.copy(hp[i][h]).sub(pos[i]).normalize(); q.copy(pos[j]).sub(hp[i][h]).normalize(); if (d.dot(q) > 0.66) { bd = dd; best = j; } } } if (best >= 0) pairs.push([hp[i][h], pos[best]]); }
      dz.set(pairs); nb = pairs.length; tAcc += dt;
      if (tAcc > 0.4) { tAcc = 0; info.set(`<b>${stateOf(temp)}</b> ở ${temp} °C · ${N} phân tử · đang có <b>${nb} liên kết hydrogen</b> (chấm xanh), trung bình ${K.vn(nb * 2 / N, 1)} liên kết cho mỗi phân tử.`); }
    });
    api.section('🧊 Nhiều phân tử nước');
    api.note(`<b>Điều mô hình mô tả:</b> ${N} phân tử nước ở ba trạng thái. Ở dạng nước đá, vị trí các nguyên tử O xếp theo mạng lục giác của nước đá thường; mỗi phân tử bên trong nối với đúng 4 phân tử bên cạnh. Chuyển động ở nước lỏng và hơi nước chỉ là minh hoạ, không phải mô phỏng vật lí.`);
    api.slider({ label: 'Nhiệt độ', min: -20, max: 120, value: -10, unit: '°C', onInput: x => { temp = x; } });
    info = api.note('');
    api.note('<b>Nước đá</b> (0 °C trở xuống): các phân tử đứng yên tại chỗ, mạng lưới có nhiều khoảng trống nên nước đá nhẹ hơn nước lỏng và nổi lên. <b>Nước lỏng</b>: liên kết hydrogen liên tục đứt rồi nối lại, các phân tử trượt qua nhau và nằm sát nhau hơn. <b>Hơi nước</b> (từ 100 °C): các phân tử rời hẳn nhau, không còn liên kết hydrogen.');
    K.legend(api, [[0xFF2A2A, 'O'], [0xF2F2F2, 'H'], [0x67E8F9, 'liên kết hydrogen']]);
    W_SRC(api);
  }

  function waterSalt(api) {
    const T = api.T, S = 0.85, hd = waterGeom(T), bis = new T.Vector3(0, 1, 0);
    api.view({ pos: [0, 1.5, 17], target: [0, 0, 0], min: 3, max: 45 });
    const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => new T.Vector3(...v));
    const waters = [];
    function shell(center, ionR, col, name, dist, toward) {
      const ion = api.sphere(ionR * S, api.mat(col, { roughness: 0.3, emissive: col, emissiveIntensity: 0.15 }), A3(center), null, 24);
      api.part(ion, { name, text: toward === 'O' ? 'Ion dương hút đầu oxygen (δ−) của các phân tử nước.' : 'Ion âm hút đầu hydrogen (δ+) của các phân tử nước.', focus: false });
      DIRS.forEach((dv, k) => {
        const g = api.group(null, A3(center.clone().addScaledVector(dv, dist * S)));
        const m = { e: 'OHH', p: [0, 0, 0, Math.round(hd[0].x * 100), Math.round(hd[0].y * 100), 0, Math.round(hd[1].x * 100), Math.round(hd[1].y * 100), 0], b: [0, 1, 10, 0, 2, 10] };
        K.molecule(api, m, { k: S, parent: g, seg: 14 });
        // hướng phân tử: với ion dương, đường phân giác H–O–H chĩa ra xa ion (O quay vào); với ion âm, một liên kết O–H chĩa thẳng vào ion
        const q0 = toward === 'O' ? new T.Quaternion().setFromUnitVectors(bis, dv) : new T.Quaternion().setFromUnitVectors(hd[0].clone().normalize(), dv.clone().negate());
        g.quaternion.copy(q0); waters.push({ g, q0, ax: dv, f: k * 1.3 + center.x });
      });
      return ion;
    }
    const cNa = new T.Vector3(-4, 0, 0), cCl = new T.Vector3(4, 0, 0);
    shell(cNa, 1.0, 0xAB5CF2, 'Ion sodium, Na⁺', 2.4, 'O'); shell(cCl, 1.75, 0x1FF01F, 'Ion chloride, Cl⁻', 3.2, 'H');
    api.label('<b>Na⁺</b>', A3(cNa), { color: '#D8B4FE' }); api.label('<b>Cl⁻</b>', A3(cCl), { color: '#86EFAC' });
    api.label('Đầu <b>O (δ−)</b> quay vào ion dương', [-4, 3.6, 0]); api.label('Đầu <b>H (δ+)</b> quay vào ion âm', [4, 4.2, 0]);
    const qt = new T.Quaternion();
    api.onFrame((dt, t) => waters.forEach(w => { qt.setFromAxisAngle(w.ax, Math.sin(t * 1.3 + w.f) * 0.5); w.g.quaternion.copy(qt).multiply(w.q0); }));
    api.section('🧂 Nước hoà tan muối ăn');
    api.note('<b>Điều mô hình mô tả:</b> một ion Na⁺ và một ion Cl⁻ của muối ăn sau khi tan trong nước, mỗi ion được một lớp phân tử nước bao quanh (lớp vỏ hydrate hoá). Số phân tử nước quanh mỗi ion (ở đây vẽ 6) và khoảng cách tới ion là minh hoạ.');
    api.note('Phân tử nước phân cực nên tự <b>xoay đúng đầu</b>: quanh ion dương Na⁺, đầu oxygen mang điện âm quay vào; quanh ion âm Cl⁻, đầu hydrogen mang điện dương quay vào. Các lớp vỏ nước tách các ion ra khỏi nhau và giữ chúng lơ lửng: muối tan. Nhờ vậy nước hoà tan được rất nhiều chất phân cực và chất mang điện.');
    K.legend(api, [[0xAB5CF2, 'Na⁺'], [0x1FF01F, 'Cl⁻'], [0xFF2A2A, 'O'], [0xF2F2F2, 'H']]);
    W_SRC(api);
  }
})();
