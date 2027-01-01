// Phòng mô hình Lab Hóa sinh – khu 2 và khu 3: 2.1 Đường đơn và đường đôi; 2.2 Đường đa; 3.1 Các loại lipid; 3.2 Phospholipid tự xếp thành lớp kép.
// Phân tử nhỏ: cấu trúc ChEBI, hình dạng 3D dựng bằng RDKit (tệp data/hsd-mol.js). Mô hình 2.2 và 3.2 là sơ đồ 3D ở mức "mỗi khối một phân tử".
(function () {
  const K = NL.hsKit;
  const A3 = v => [v.x, v.y, v.z];
  const greek = s => K.cleanName(s).replace(/alpha/g, 'α').replace(/beta/g, 'β');
  const CHEBI_SRC = (api, ids, extra) => K.source(api, `Cấu trúc phân tử: ChEBI ${ids.map(K.chebi).join(', ')} (dữ liệu ChEBI, giấy phép CC BY 4.0). Hình dạng 3D do Nhà Láp dựng bằng RDKit rồi kiểm lại công thức và cấu hình không gian với ChEBI; đây là một hình dạng hợp lí của phân tử, không phải toạ độ đo. ${extra || ''}`);
  const styleCtl = (api, cb) => api.choices({ label: 'Kiểu vẽ', value: 0, items: [{ t: 'Cầu – que', v: 0 }, { t: 'Đặc', v: 1 }], onPick: v => cb(!!v) });

  // =====================================================================================
  // 2.1 ĐƯỜNG ĐƠN VÀ ĐƯỜNG ĐÔI
  // =====================================================================================
  const SUG = {
    glc_a: 'α-glucose', glc_b: 'β-glucose', fru_b: 'β-fructose', gal_b: 'β-galactose',
    maltose: ['Maltose (đường mạch nha)', ['glucose', 'glucose']], sucrose: ['Saccharose (đường mía)', null], lactose: ['Lactose (đường sữa)', null]
  };
  NL.m3d.register('HSM21', {
    title: 'Đường đơn và đường đôi',
    tabs: [{ t: 'Đường đơn', v: 'mono' }, { t: 'Đường đôi', v: 'di' }, { t: 'Ghép và cắt', v: 'join' }],
    build(api, tab) { if (!K.ready(api, ['mol'])) return; ({ mono, di, join })[tab](api); }
  });
  // nhóm thế ở mỗi carbon của vòng nằm phía nào của mặt vòng (so với phía của nhóm CH2OH cuối mạch)
  function ringSides(mol, ring) {
    const T = THREE, P = mol.pos, c = new T.Vector3(); ring.ring.forEach(i => c.add(P[i])); c.multiplyScalar(1 / ring.ring.length);
    const nrm = new T.Vector3(); for (let k = 0; k < ring.ring.length; k++) { const a = P[ring.ring[k]].clone().sub(c), b = P[ring.ring[(k + 1) % ring.ring.length]].clone().sub(c); nrm.add(a.cross(b)); } nrm.normalize();
    const lab = new Map(ring.lab), inRing = new Set(ring.ring), side = i => Math.sign(P[i].clone().sub(c).dot(nrm));
    const last = Math.max(...ring.lab.map(x => x[1])), cLast = ring.lab.find(x => x[1] === last)[0], ref = side(cLast), out = [];
    ring.lab.forEach(([ci, num]) => { if (!inRing.has(ci)) return; const o = mol.nb(ci).find(j => mol.m.e[j] === 'O' && !inRing.has(j)); if (o != null) out.push([num, side(o) === ref]); });
    return { c, nrm, sides: out.sort((a, b) => a[0] - b[0]), last };
  }
  function numberCarbons(st, mol, sg, on, prime) { if (!on) return; sg.rings.forEach((r, k) => r.lab.forEach(([ci, num]) => st.label(num + (prime && k ? '′' : ''), A3(mol.pos[ci].clone().add(new THREE.Vector3(0, 0.38, 0))), { cls: 'tiny' }))); }

  function mono(api) {
    const M = K.data.mol, st = K.stage(api);
    api.view({ pos: [0, 2.5, 12], target: [0, 0, 0], min: 2.5, max: 40 });
    let key = 'glc_a', fill = false, nums = true, info;
    function draw() {
      const m = M[key], r = m.sg.rings[0], mol = st.show(m, { k: 1.15, fill });
      mol.paint(i => (i === r.anO ? 0xE879F9 : i === r.ro ? 0xFB923C : null));
      numberCarbons(st, mol, m.sg, nums);
      const rs = ringSides(mol, r), an = r.lab.find(x => x[0] === r.an)[1], same = rs.sides.find(x => x[0] === an);
      st.label(`–OH ở carbon số ${an}`, A3(mol.pos[r.anO].clone().add(new THREE.Vector3(0.5, 0.5, 0))), { color: '#F0ABFC' });
      const tbl = rs.sides.map(x => `C${x[0]}: ${x[1] ? 'cùng phía' : 'khác phía'}`).join(' · ');
      info.set(`<b>${SUG[key]}</b>, công thức ${m.f.replace(/(\d+)/g, '<sub>$1</sub>')} (${m.e.length} nguyên tử). Vòng <b>${r.ring.length} cạnh</b> gồm ${r.ring.length - 1} nguyên tử C và 1 nguyên tử O (màu cam). Nhóm –OH ở carbon số ${an} (màu tím hồng) nằm <b>${same && same[1] ? 'cùng phía' : 'khác phía'}</b> với nhóm –CH₂OH (carbon số ${rs.last}) so với mặt vòng: đó là dạng <b>${key.endsWith('_a') ? 'α' : 'β'}</b>.<br>Hướng của các nhóm –OH gắn vào vòng, so với phía của nhóm –CH₂OH: ${tbl}.`);
    }
    api.section('🍬 Đường đơn');
    api.note('<b>Vật thật:</b> bốn phân tử đường đơn 6 carbon ở dạng vòng, dạng chủ yếu khi tan trong nước. Glucose, fructose và galactose có cùng công thức C₆H₁₂O₆ nhưng các nguyên tử sắp xếp khác nhau.');
    api.choices({ label: 'Chọn đường', value: key, items: ['glc_a', 'glc_b', 'gal_b', 'fru_b'].map(k => ({ t: SUG[k], v: k })), onPick: v => { key = v; draw(); } });
    styleCtl(api, v => { fill = v; draw(); });
    api.toggle({ label: 'Đánh số các nguyên tử carbon', value: true, onChange: v => { nums = v; draw(); } });
    info = api.note('');
    K.legend(api, [[0x3A3A3A, 'C'], [0xFF2A2A, 'O'], [0xF2F2F2, 'H'], [0xFB923C, 'O trong vòng'], [0xE879F9, 'O của nhóm –OH quyết định dạng α hay β']]);
    api.note('So sánh: <b>α-glucose và β-glucose</b> chỉ khác hướng của nhóm –OH ở carbon số 1. <b>Glucose và galactose</b> chỉ khác hướng của nhóm –OH ở carbon số 4 (xem dòng «Hướng của các nhóm –OH»). <b>Fructose</b> đóng vòng 5 cạnh.');
    CHEBI_SRC(api, ['CHEBI:17925', 'CHEBI:15903', 'CHEBI:27667', 'CHEBI:28645'], 'Vòng 6 cạnh của glucose, vòng 5 cạnh của fructose, dạng α và β: OpenStax Biology 2e, mục 3.2.');
    draw();
  }

  function residues(m) {   // nguyên tử thuộc gốc đường nào: gần vòng nào hơn trên đồ thị liên kết
    const g = K.graph(m), ds = m.sg.rings.map(r => g.dist(r.ring));
    return m.e.split('').map((_, i) => (ds.length > 1 && ds[1][i] < ds[0][i] ? 1 : 0));
  }
  function di(api) {
    const M = K.data.mol, st = K.stage(api), RC = [0x38BDF8, 0xFBBF24];
    api.view({ pos: [0, 2.5, 14], target: [0, 0, 0], min: 2.5, max: 40 });
    let key = 'maltose', fill = false, nums = true, red = false, info;
    const nameOf = (k, r) => (k === 'maltose' ? 'glucose' : k === 'sucrose' ? (r.ring.length === 5 ? 'fructose' : 'glucose') : (r.free ? 'glucose' : 'galactose'));
    function draw() {
      const m = M[key], sg = m.sg, res = residues(m), gl = sg.gly[0], mol = st.show(m, { k: 0.95, fill });
      const freeO = new Set(sg.rings.filter(r => r.free).map(r => r.anO));
      mol.paint((i, el) => (i === gl.o ? 0xE879F9 : red && freeO.has(i) ? 0x22D3EE : el === 'C' ? RC[res[i]] : null));
      if (red) { if (freeO.size) freeO.forEach(i => st.label('<b>Nhóm khử</b>: –OH tự do ở carbon số 1', A3(mol.pos[i].clone().add(new THREE.Vector3(0.4, -0.9, 0))), { color: '#67E8F9' })); else st.label('Không còn nhóm –OH tự do ở hai carbon này: <b>không có nhóm khử</b>', A3(mol.pos[gl.o].clone().add(new THREE.Vector3(0, -1.5, 0))), { color: '#67E8F9' }); }
      numberCarbons(st, mol, sg, nums, true);
      sg.rings.forEach((r, k) => { const c = new THREE.Vector3(); r.ring.forEach(i => c.add(mol.pos[i])); c.multiplyScalar(1 / r.ring.length); st.label(`Gốc <b>${nameOf(key, r)}</b>`, A3(c.add(new THREE.Vector3(0, -1.9, 0))), { color: '#' + RC[k].toString(16) }); });
      st.label(`Liên kết glycosidic: C${gl.num[0]} – O – C${gl.num[1]}${gl.res[1] !== gl.res[0] ? '′' : ''}`, A3(mol.pos[gl.o].clone().add(new THREE.Vector3(0, 1.3, 0))), { color: '#F0ABFC' });
      const free = sg.rings.filter(r => r.free).length;
      info.set(`<b>${SUG[key][0]}</b>, công thức ${m.f.replace(/(\d+)/g, '<sub>$1</sub>')}: một gốc ${nameOf(key, sg.rings[gl.res[0]])} nối với một gốc ${nameOf(key, sg.rings[gl.res[1]])} qua một nguyên tử O (màu tím hồng), giữa carbon số ${gl.num[0]} của gốc này và carbon số ${gl.num[1]} của gốc kia. Tên đầy đủ theo ChEBI: <i>${greek(m.iu)}</i>.<br>${free ? 'Một gốc vẫn còn nhóm –OH tự do ở carbon số 1 (carbon mang nhóm quyết định dạng α hay β).' : 'Cả hai carbon mang nhóm quyết định dạng α, β của hai gốc đều đã dùng để tạo liên kết glycosidic, không còn nhóm –OH tự do ở vị trí đó.'}${red ? '<br><b>Nhóm khử:</b> ' + (free ? 'nhờ còn nhóm –OH tự do này, ' + SUG[key][0].split(' (')[0].toLowerCase() + ' là <b>đường khử</b>: đun với thuốc thử Benedict cho kết tủa đỏ gạch (bàn 2.\u20601 «Nhận biết đường khử và phản ứng thuỷ phân»).' : 'saccharose <b>không phải đường khử</b>: đun với thuốc thử Benedict không cho kết tủa đỏ gạch, trừ khi đã bị thuỷ phân thành glucose và fructose (bàn 2.\u20601).') : ''}`);
    }
    api.section('🍭 Đường đôi');
    api.note('<b>Vật thật:</b> ba đường đôi quen thuộc, mỗi phân tử gồm hai gốc đường đơn nối với nhau bằng liên kết glycosidic.');
    api.choices({ label: 'Chọn đường', value: key, items: ['maltose', 'sucrose', 'lactose'].map(k => ({ t: SUG[k][0], v: k })), onPick: v => { key = v; draw(); } });
    styleCtl(api, v => { fill = v; draw(); });
    api.toggle({ label: 'Đánh số các nguyên tử carbon', value: true, onChange: v => { nums = v; draw(); } });
    api.toggle({ label: 'Tô sáng nhóm khử (liên hệ phép thử Benedict)', value: false, onChange: v => { red = v; draw(); } });
    info = api.note('');
    K.legend(api, [[RC[0], 'C của gốc đường thứ nhất'], [RC[1], 'C của gốc đường thứ hai'], [0xE879F9, 'O của liên kết glycosidic'], [0x22D3EE, 'O của nhóm khử (khi bật)'], [0xFF2A2A, 'O khác'], [0xF2F2F2, 'H']]);
    CHEBI_SRC(api, ['CHEBI:18167', 'CHEBI:17992', 'CHEBI:36218'], 'Vị trí liên kết (1→4, 1→2) và dạng α, β đọc từ chính cấu trúc và tên của ChEBI. Liên kết glycosidic: OpenStax Biology 2e, mục 3.2. Đường khử và phép thử Benedict: xem nguồn của bàn thí nghiệm 2.1.');
    draw();
  }

  function join(api) {
    const M = K.data.mol, T = api.T, NEAR = 3.0, HOME = 4.4;
    api.view({ pos: [0, 2, 17], target: [0, 0, 0], min: 3, max: 45 });
    const gA = api.group(null, [-HOME, 0, 0]), gB = api.group(null, [HOME, 0, 0]), gM = api.group(), gW = api.group(null, [0, 2.4, 0]);
    K.molecule(api, M.glc_a, { k: 0.85, parent: gA }); K.molecule(api, M.glc_a, { k: 0.85, parent: gB });
    const mm = K.molecule(api, M.maltose, { k: 0.85, parent: gM }), go = M.maltose.sg.gly[0].o; mm.paint(i => (i === go ? 0xE879F9 : null));
    K.molecule(api, M.water, { k: 1.1, parent: gW });
    const lw = api.label('H₂O', [0, 0.6, 0], { parent: gW, color: '#7DD3FC' });
    const lA = api.label('👆 Kéo phân tử này', [0, -2.6, 0], { parent: gA }), lB = api.label('tới gần phân tử này', [0, -2.6, 0], { parent: gB });
    let joined = false, busy = false, info;
    const show = () => { gA.visible = gB.visible = !joined; gM.visible = gW.visible = joined; lw.show(joined); lA.show(!joined); lB.show(!joined); info.set(joined ? '<b>Maltose + nước.</b> Nhóm –OH ở carbon số 1 của glucose này và nhóm –OH ở carbon số 4 của glucose kia đã phản ứng: một phân tử H₂O tách ra, hai vòng nối nhau qua một nguyên tử O (màu tím hồng). Đây là phản ứng ngưng tụ (tách nước).' : '<b>Hai phân tử α-glucose</b> đứng riêng. Em <b>kéo một phân tử lại gần phân tử kia</b> (hoặc bấm «Ghép») để tạo liên kết glycosidic.'); };
    function run(toJoin) {
      if (busy || joined === toJoin) return; busy = true;
      if (toJoin) { const a0 = gA.position.clone(), b0 = gB.position.clone(), a1 = new T.Vector3(-NEAR, 0, 0), b1 = new T.Vector3(NEAR, 0, 0); K.tween(api, 0.8, e => { gA.position.lerpVectors(a0, a1, e); gB.position.lerpVectors(b0, b1, e); }, () => { joined = true; show(); gW.position.y = 1.2; api.beep(784, 0.15, 'sine', 0.1); K.tween(api, 1.1, e => { gW.position.y = 1.2 + 2.2 * e; }, () => { busy = false; }); }); }
      else K.tween(api, 1.0, e => { gW.position.y = 3.4 - 2.2 * e; }, () => { joined = false; show(); K.tween(api, 0.9, e => { gA.position.set(-NEAR - (HOME - NEAR) * e, 0, 0); gB.position.set(NEAR + (HOME - NEAR) * e, 0, 0); }, () => { busy = false; }); });
    }
    // kéo thả: thả một phân tử glucose ở gần phân tử kia thì hai phân tử ghép lại
    [gA, gB].forEach(g => api.draggable(g, { tapSelect: false, move(p) { if (busy || joined) return; g.position.set(Math.max(-7.5, Math.min(7.5, p.x)), Math.max(-3, Math.min(3.6, p.y)), 0); }, end() { if (busy || joined) return; if (gA.position.distanceTo(gB.position) < 6.6) run(true); else api.toast('Kéo lại gần hơn nữa: hai phân tử phải chạm vào nhau mới phản ứng được'); } }));
    api.section('🔗 Ghép hai đường đơn, cắt một đường đôi');
    api.note('<b>Điều mô hình mô tả:</b> hai phân tử glucose ghép thành maltose và ngược lại. Hình trước và sau phản ứng là cấu trúc thật của từng chất; đoạn chuyển động ở giữa chỉ minh hoạ.');
    api.button('🔗 Ghép (ngưng tụ, tách ra 1 H₂O)', () => run(true));
    api.button('✂️ Cắt (thuỷ phân, thêm vào 1 H₂O)', () => run(false), 'ghost');
    info = api.note('');
    api.note('Thuỷ phân là phản ứng ngược lại: một phân tử nước chen vào cắt liên kết glycosidic, trả lại hai phân tử đường đơn. Trong ống tiêu hoá, phản ứng này do enzyme xúc tác.');
    CHEBI_SRC(api, ['CHEBI:17925', 'CHEBI:18167', 'CHEBI:15377'], 'Phản ứng tách nước tạo liên kết glycosidic và phản ứng thuỷ phân: OpenStax Biology 2e, mục 3.1 và 3.2.');
    show();
  }

  // =====================================================================================
  // 3.1 CÁC LOẠI LIPID
  // =====================================================================================
  NL.m3d.register('HSM31', {
    title: 'Các loại lipid',
    tabs: [{ t: 'Acid béo', v: 'fa' }, { t: 'Mỡ và dầu', v: 'tg' }, { t: 'Phospholipid', v: 'pl' }, { t: 'Steroid và sáp', v: 'st' }],
    build(api, tab) { if (!K.ready(api, ['mol'])) return; ({ fa, tg, pl, st: ster })[tab](api); }
  });
  const POL = [0x38BDF8, 0xFACC15];   // phần ưa nước, phần kị nước
  const polPaint = m => { const h = K.hydrophobic(m); return i => (h[i] ? POL[1] : POL[0]); };
  const sub = f => f.replace(/(\d+)/g, '<sub>$1</sub>');
  // carbon của nhóm –COOH hoặc ester: C nối với 2 nguyên tử O
  const carboxylC = (m, g) => m.e.split('').map((el, i) => i).filter(i => m.e[i] === 'C' && g.nb[i].filter(j => m.e[j] === 'O').length === 2);
  function upright(mol, m, g) { const cc = carboxylC(m, g); if (cc.length && cc.reduce((a, i) => a + mol.pos[i].y, 0) / cc.length < 0) mol.g.rotation.z = Math.PI; }

  function fa(api) {
    const M = K.data.mol, T = api.T, LIST = [['palmitic', 'Acid palmitic', -4.2], ['stearic', 'Acid stearic', 0], ['oleic', 'Acid oleic', 4.2]];
    api.view({ pos: [0, 0.5, 17], target: [0, 0, 0], min: 3, max: 45 });
    let fill = false, pack = false, grp = null, labs = [];
    const dbl = m => { for (let q = 0; q < m.b.length; q += 3) if (m.b[q + 2] === 20 && m.e[m.b[q]] === 'C' && m.e[m.b[q + 1]] === 'C') return [m.b[q], m.b[q + 1]]; return null; };
    // khoảng cách nhỏ nhất (Å) để hai bản sao đặt cạnh nhau theo trục x không chồng lên nhau
    function minGap(m) { const n = m.e.length, P = []; for (let i = 0; i < n; i++) P.push([m.p[i * 3] / 100, m.p[i * 3 + 1] / 100, m.p[i * 3 + 2] / 100]); for (let d = 3; d < 14; d += 0.1) { let ok = true; for (let i = 0; i < n && ok; i++) for (let j = 0; j < n; j++) { const dx = P[i][0] - P[j][0] - d, dy = P[i][1] - P[j][1], dz = P[i][2] - P[j][2], lim = (K.VDW[m.e[i]] + K.VDW[m.e[j]]) * 0.9; if (dx * dx + dy * dy + dz * dz < lim * lim) { ok = false; break; } } if (ok) return d; } return 14; }
    let info;
    function draw() {
      const st0 = K.stage(api); if (grp) st0.drop(grp); labs.forEach(l => l.remove()); labs = []; grp = api.group();
      if (!pack) {
        LIST.forEach(([k, name, x]) => {
          const m = M[k], g = K.graph(m), db = dbl(m), mol = K.molecule(api, m, { k: 0.38, fill, parent: grp, at: [x, -0.6, 0], seg: 14 }); upright(mol, m, g);
          if (db) mol.paint(i => (db.includes(i) ? 0x22C55E : null));
          const nC = m.e.split('').filter(e => e === 'C').length;
          labs.push(api.label(`<b>${name}</b><br>${sub(m.f)} · ${nC} C${db ? ', 1 liên kết đôi' : ', không có liên kết đôi'}`, [x, 4.9, 0]));
          if (db) { const d = g.dist(carboxylC(m, g)), a = Math.min(d[db[0]], d[db[1]]) + 1; labs.push(api.label(`Liên kết đôi dạng cis giữa C${a} và C${a + 1}: mạch gãy khúc`, [x + 1.2, (mol.g.rotation.z ? -mol.pos[db[0]].y : mol.pos[db[0]].y) - 0.6, 0], { color: '#86EFAC' })); }
        });
        info.set('Ba acid béo có thật: mỗi phân tử là một mạch carbon dài, một đầu có nhóm <b>–COOH</b> (ở phía trên). Acid palmitic và acid stearic <b>bão hoà</b> (chỉ có liên kết đơn giữa các carbon) nên mạch duỗi thẳng. Acid oleic <b>không bão hoà</b>: liên kết đôi dạng cis làm mạch gãy khúc.');
      } else {
        const gaps = {};
        [['stearic', -5.6], ['oleic', 0.6]].forEach(([k, y]) => {
          const m = M[k], d = minGap(m); gaps[k] = d;
          for (let c = 0; c < 4; c++) { const g2 = api.group(grp, [y + c * d * 0.28, 0, 0]); K.cloud(api, m.e, m.p, null, { s: 0.0028, fill: true, parent: g2, color: i => (m.e[i] === 'C' ? (k === 'oleic' ? 0xFACC15 : 0x94A3B8) : null) }); }
          labs.push(api.label(`4 phân tử ${k === 'oleic' ? 'acid oleic' : 'acid stearic'}: cách nhau ${K.vn(d, 1)} Å`, [y + 1.5 * d * 0.28, 4.4, 0]));
        });
        info.set(`Xếp 4 phân tử đứng sát nhau thành một hàng, vừa đủ để các nguyên tử không chồng lên nhau (tính trên hình dạng trong mô hình): acid stearic cách nhau <b>${K.vn(gaps.stearic, 1)} Å</b>, acid oleic phải cách <b>${K.vn(gaps.oleic, 1)} Å</b>. Mạch thẳng xếp khít hơn mạch gãy khúc; đó là lí do chất béo bão hoà thường rắn, còn dầu không bão hoà thường lỏng ở nhiệt độ phòng.`);
      }
    }
    api.section('🧈 Acid béo');
    api.note('<b>Vật thật:</b> acid palmitic (16 carbon), acid stearic (18 carbon) và acid oleic (18 carbon, một liên kết đôi dạng cis), ba acid béo phổ biến trong mỡ động vật và dầu thực vật.');
    api.toggle({ label: 'Xếp nhiều phân tử cạnh nhau (bão hoà so với không bão hoà)', value: false, onChange: v => { pack = v; draw(); } });
    styleCtl(api, v => { fill = v; if (!pack) draw(); });
    info = api.note('');
    K.legend(api, [[0x3A3A3A, 'C'], [0xFF2A2A, 'O'], [0xF2F2F2, 'H'], [0x22C55E, 'hai C của liên kết đôi']]);
    api.note('Vị trí liên kết đôi của acid oleic lấy theo ChEBI: (9Z)-octadec-9-enoic acid, tức giữa carbon số 9 và số 10 tính từ đầu –COOH (trang OpenStax ghi «giữa carbon 8 và 9»; Nhà Láp theo ChEBI).');
    CHEBI_SRC(api, ['CHEBI:15756', 'CHEBI:28842', 'CHEBI:16196'], 'Bão hoà, không bão hoà, chỗ gãy khúc của liên kết đôi cis và trạng thái rắn, lỏng: OpenStax Biology 2e, mục 3.3.');
    draw();
  }

  function tg(api) {
    const M = K.data.mol, st = K.stage(api);
    api.view({ pos: [0, 0.5, 17], target: [0, 0, 0], min: 3, max: 45 });
    let key = 'tripalmitin', fill = false, pol = false, info;
    function draw() {
      const m = M[key], g = K.graph(m), mol = st.show(m, { k: 0.34, fill, seg: 12 }); upright(mol, m, g);
      const cc = carboxylC(m, g), est = new Set(); cc.forEach(c => { est.add(c); g.nb[c].forEach(j => { if (m.e[j] === 'O') est.add(j); }); });
      const pp = polPaint(m); mol.paint(i => (pol ? pp(i) : est.has(i) ? 0xE879F9 : null));
      const flip = mol.g.rotation.z ? -1 : 1, top = Math.max(...cc.map(c => mol.pos[c].y * flip));
      st.label('<b>Glycerol</b> và 3 liên kết ester', [0, top + 1.3, 0], { color: '#F0ABFC' }); st.label('Ba mạch acid béo', [0, top - 5.5, 0], { color: '#FDE047' });
      const nd = []; for (let q = 0; q < m.b.length; q += 3) if (m.b[q + 2] === 20 && m.e[m.b[q]] === 'C' && m.e[m.b[q + 1]] === 'C') nd.push(q);
      info.set(`<b>${key === 'tripalmitin' ? 'Tripalmitin' : 'Triolein'}</b>, công thức ${sub(m.f)} (${m.e.length} nguyên tử): một phân tử glycerol nối với <b>ba acid ${key === 'tripalmitin' ? 'palmitic (bão hoà)' : 'oleic (không bão hoà)'}</b> bằng ba liên kết ester (màu tím hồng). ${nd.length ? `Ba mạch có tổng cộng ${nd.length} liên kết đôi dạng cis nên gãy khúc, khó xếp khít: chất béo không bão hoà như vậy thường lỏng ở nhiệt độ phòng (ví dụ dầu ô liu, loại dầu có một liên kết đôi ở mỗi mạch acid béo).` : 'Ba mạch đều thẳng, xếp khít được với nhau: chất béo bão hoà thường rắn ở nhiệt độ phòng.'} Khi ghép, mỗi liên kết ester tách ra một phân tử nước.`);
    }
    api.section('🥓 Mỡ và dầu (triglyceride)');
    api.note('<b>Vật thật:</b> hai phân tử chất béo trung tính. Hình dạng duỗi thẳng ba mạch là một hình dạng hợp lí do máy tính dựng; trong mỡ và dầu thật các mạch luôn chuyển động.');
    api.choices({ label: 'Chọn chất', value: key, items: [{ t: 'Tripalmitin (bão hoà)', v: 'tripalmitin' }, { t: 'Triolein (không bão hoà)', v: 'triolein' }], onPick: v => { key = v; draw(); } });
    api.toggle({ label: 'Tô màu phần ưa nước / kị nước', value: false, onChange: v => { pol = v; draw(); } });
    styleCtl(api, v => { fill = v; draw(); });
    info = api.note('');
    K.legend(api, [[POL[0], 'phần phân cực, ưa nước'], [POL[1], 'phần không phân cực, kị nước'], [0xE879F9, 'nhóm ester']]);
    CHEBI_SRC(api, ['CHEBI:77393', 'CHEBI:53753'], 'Glycerol, liên kết ester, tách ba phân tử nước: OpenStax Biology 2e, mục 3.3.');
    draw();
  }

  function pl(api) {
    const M = K.data.mol, m = M.popc, g = K.graph(m), st = K.stage(api);
    api.view({ pos: [0, 0.5, 22], target: [0, 0.3, 0], min: 3, max: 45 });   // lùi máy quay để thấy trọn phân tử từ đầu choline tới cuối hai đuôi
    let fill = false, pol = true;
    function draw() {
      const mol = st.show(m, { k: 0.4, fill, seg: 12 }), pp = polPaint(m), iP = m.e.indexOf('P'), iN = m.e.indexOf('N');
      if (mol.pos[iP].y < 0) mol.g.rotation.z = Math.PI;
      mol.paint(i => (pol ? pp(i) : null));
      const f = mol.g.rotation.z ? -1 : 1;
      st.label('<b>Đầu ưa nước</b>: choline, phosphate, glycerol', [0.5, mol.pos[iP].y * f + 1.4, 0], { color: '#7DD3FC' }); st.label('<b>Hai đuôi kị nước</b>: hai mạch acid béo', [0.5, mol.pos[iP].y * f - 6.5, 0], { color: '#FDE047' });
      st.label('P', A3(new THREE.Vector3(mol.pos[iP].x * f - 0.6, mol.pos[iP].y * f, 0))); st.label('N⁺', A3(new THREE.Vector3(mol.pos[iN].x * f - 0.6, mol.pos[iN].y * f, 0)));
    }
    api.section('🫧 Phospholipid');
    api.note(`<b>Vật thật:</b> một phân tử phosphatidylcholine (POPC), loại phospholipid phổ biến trong màng tế bào, công thức ${sub(m.f)} (${m.e.length} nguyên tử): glycerol nối với <b>hai acid béo</b> (một palmitic bão hoà, một oleic không bão hoà) và một <b>nhóm phosphate gắn choline</b>.`);
    api.toggle({ label: 'Tô màu phần ưa nước / kị nước', value: true, onChange: v => { pol = v; draw(); } });
    styleCtl(api, v => { fill = v; draw(); });
    K.legend(api, [[POL[0], 'đầu phân cực, ưa nước'], [POL[1], 'đuôi không phân cực, kị nước']]);
    api.note('Một phân tử vừa có đầu ưa nước vừa có đuôi kị nước nên khi vào nước, các phân tử tự quay đầu ra phía nước, giấu đuôi vào trong: xem mô hình 3.\u20602 «Phospholipid tự xếp thành lớp kép».');
    CHEBI_SRC(api, ['CHEBI:73001'], 'Cấu tạo phospholipid, đầu ưa nước và đuôi kị nước: OpenStax Biology 2e, mục 3.3.');
    draw();
  }

  function ster(api) {
    const M = K.data.mol, st = K.stage(api);
    api.view({ pos: [0, 1, 15], target: [0, 0, 0], min: 3, max: 45 });
    let key = 'cholesterol', fill = false, info;
    function draw() {
      const m = M[key], g = K.graph(m), mol = st.show(m, { k: key === 'wax' ? 0.24 : 0.62, fill, seg: 14 });
      if (key === 'cholesterol') {
        const rb = g.ringBonds(), ra = new Set(); rb.forEach(([u, v]) => { ra.add(u); ra.add(v); });
        const iO = m.e.indexOf('O'); if (mol.pos[iO].y < 0) mol.g.rotation.z = Math.PI;
        mol.paint(i => (ra.has(i) ? 0x2DD4BF : null));
        info.set(`<b>Cholesterol</b>, công thức ${sub(m.f)}: khung gồm <b>${rb.length - ra.size + 1} vòng carbon nối liền nhau</b> (${ra.size} nguyên tử C màu lục lam), một đuôi carbon ngắn và chỉ một nhóm –OH. Phân tử gần như phẳng và cứng. Cholesterol có trong màng tế bào động vật và là nguyên liệu để cơ thể tạo hormone steroid, vitamin D, muối mật.`);
      } else {
        upright(mol, m, g); const cc = carboxylC(m, g), est = new Set(); cc.forEach(c => { est.add(c); g.nb[c].forEach(j => { if (m.e[j] === 'O') est.add(j); }); });
        mol.paint(i => (est.has(i) ? 0xE879F9 : null));
        info.set(`<b>Một ester sáp</b> (cetyl palmitate, ${sub(m.f)}): một acid béo mạch dài (acid palmitic, 16 C) nối bằng liên kết ester (màu tím hồng) với một alcohol mạch dài (16 C). Cả phân tử gần như chỉ là hai mạch carbon kị nước, nên sáp không thấm nước: lớp sáp trên lá cây, trên lông chim nước giúp nước không bám vào.`);
      }
    }
    api.section('🧪 Steroid và sáp');
    api.note('<b>Vật thật:</b> cholesterol (một steroid) và cetyl palmitate (một ester sáp). Hai chất này không có glycerol nhưng vẫn là lipid vì kị nước.');
    api.choices({ label: 'Chọn chất', value: key, items: [{ t: 'Cholesterol', v: 'cholesterol' }, { t: 'Ester sáp', v: 'wax' }], onPick: v => { key = v; draw(); } });
    styleCtl(api, v => { fill = v; draw(); });
    info = api.note('');
    CHEBI_SRC(api, ['CHEBI:16113', 'CHEBI:75584'], 'Steroid có bốn vòng carbon nối liền; sáp là acid béo mạch dài ester hoá với alcohol mạch dài: OpenStax Biology 2e, mục 3.3. Số vòng của cholesterol đếm trên cấu trúc.');
    draw();
  }

  // =====================================================================================
  // 2.2 ĐƯỜNG ĐA: DỰ TRỮ VÀ CẤU TRÚC (sơ đồ 3D: mỗi khối lục giác là một gốc glucose)
  // =====================================================================================
  NL.m3d.register('HSM22', {
    title: 'Đường đa: dự trữ và cấu trúc',
    tabs: [{ t: 'Tinh bột', v: 'starch' }, { t: 'Glycogen', v: 'gly' }, { t: 'Cellulose và chitin', v: 'cel' }, { t: 'Soi củ khoai tây', v: 'zoom' }],
    build(api, tab) { tab === 'zoom' ? potato(api) : poly(api, tab); }
  });
  function poly(api, tab) {
    const T = api.T, X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), STEP = 0.78;
    api.view({ pos: [0, 1.5, tab === 'starch' ? 17 : 21], target: [0, 0, 0], min: 3, max: 55 });
    // mỗi gốc: { p, dir (hướng mạch), up (pháp tuyến mặt vòng), col, flip, br (là điểm nhánh) }
    let units = [], links = [], hpairs = [];
    const add = (p, dir, up, col, extra) => { units.push(Object.assign({ p: p.clone(), dir: dir.clone().normalize(), up: up.clone().normalize(), col, off: new T.Vector3() }, extra)); return units.length - 1; };
    const link = (a, b, col) => links.push([a, b, col || 0xE2E8F0]);
    function chain(start, dirFn, n, col, from, linkCol) {
      let p = start.clone(), prev = from;
      for (let i = 0; i < n; i++) { const d = dirFn(i).normalize(), up = new T.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? X : Y).normalize(); const id = add(p, d, up, col, { k: i }); if (prev != null) link(prev, id, i === 0 ? linkCol : null); prev = id; p = p.clone().add(d.multiplyScalar(STEP)); }
      return prev;
    }
    const helixDir = (ax, r, per) => i => { const a = i / per * Math.PI * 2; return new T.Vector3(-Math.sin(a) * r, 0.3, Math.cos(a) * r).applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, ax)); };
    let mode = tab === 'starch' ? 'amylose' : tab === 'gly' ? 'gly' : 'cel', chitin = false, cut = 0, tiles, lk, dots, hb, info, cutT = null;
    function make() {
      units = []; links = []; hpairs = [];
      if (mode === 'amylose') chain(new T.Vector3(-0.7, -4.7, 0), helixDir(Y, 1, 6), 42, 0xFBBF24);
      else if (mode === 'amylopectin' || mode === 'gly') {
        const rnd = api.rand(mode === 'gly' ? 9 : 4), every = mode === 'gly' ? 4 : 9, len = mode === 'gly' ? 6 : 12, depth = mode === 'gly' ? 3 : 2;
        const grow = (start, dir, n, lvl, from) => {
          let p = start.clone(), prev = from, d = dir.clone().normalize();
          for (let i = 0; i < n; i++) {
            const up = new T.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? X : Y).normalize(), id = add(p, d, up, lvl ? 0xFBBF24 : 0xF59E0B, {}); if (prev != null) link(prev, id, i === 0 && lvl ? 0xE879F9 : null); prev = id;
            if (lvl < depth && i > 1 && i % every === every - 1) { const bd = d.clone().applyAxisAngle(new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), 0.9 + rnd() * 0.4); units[id].br = true; grow(p.clone().add(bd.clone().multiplyScalar(STEP)), bd, len - lvl * 2, lvl + 1, id); }
            d.applyAxisAngle(new T.Vector3(0, 0, 1), (rnd() - 0.5) * 0.22); p = p.clone().add(d.clone().multiplyScalar(STEP));
          }
        };
        grow(new T.Vector3(-6, -1.5, 0), new T.Vector3(1, 0.12, 0), mode === 'gly' ? 17 : 19, 0, null);
        const c = new T.Vector3(); units.forEach(u => c.add(u.p)); c.multiplyScalar(1 / units.length); units.forEach(u => u.p.sub(c));
      } else {
        for (let r = 0; r < 4; r++) { let prev = null; for (let i = 0; i < 14; i++) { const id = add(new T.Vector3((i - 6.5) * STEP, (1.5 - r) * 1.15, 0), X, new T.Vector3(0, 0, 1), i % 2 ? 0x86EFAC : 0x22C55E, { flip: i % 2 === 1, row: r, k: i }); if (prev != null) link(prev, id); prev = id; } }
        units.forEach((u, a) => { if (u.row < 3) { const b = units.findIndex(v => v.row === u.row + 1 && v.k === u.k); if (b >= 0) hpairs.push([u.p.clone().add(new T.Vector3(0, -0.36, 0)), units[b].p.clone().add(new T.Vector3(0, 0.36, 0))]); } });
      }
    }
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), S1 = new T.Vector3(1, 1, 1), c = new T.Color(), bas = new T.Matrix4(), v = new T.Vector3(), w = new T.Vector3();
    function paint() {
      [tiles, lk, dots].forEach(o => { if (o) { api.root.remove(o); o.geometry.dispose(); } }); if (hb) { api.root.remove(hb.obj); hb = null; }
      const n = units.length;
      tiles = new T.InstancedMesh(new T.CylinderGeometry(0.37, 0.37, 0.13, 6), new T.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05 }), n);
      dots = new T.InstancedMesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshStandardMaterial({ roughness: 0.4 }), n * 2);
      lk = new T.InstancedMesh(new T.CylinderGeometry(0.05, 0.05, 1, 6), new T.MeshStandardMaterial({ roughness: 0.5 }), Math.max(1, links.length));
      [tiles, dots, lk].forEach(o => { o.frustumCulled = false; o.userData.noPick = true; api.root.add(o); });
      place();
      if (hpairs.length) hb = K.hbonds(api, hpairs, { r: 0.035, dots: 4 });
    }
    function place() {
      const n = units.length;
      units.forEach((u, i) => {
        const side = new T.Vector3().crossVectors(u.dir, u.up).normalize(); bas.makeBasis(u.dir, u.up, side); Q.setFromRotationMatrix(bas);
        v.copy(u.p).add(u.off); M4.compose(v, Q, S1); tiles.setMatrixAt(i, M4); tiles.setColorAt(i, c.setHex(u.col));
        // chấm đỏ: nguyên tử O trong vòng, lệch về một phía; gốc bị lật 180° thì chấm sang phía kia
        w.copy(side).multiplyScalar(u.flip ? -0.3 : 0.3).add(v).add(u.up.clone().multiplyScalar(0.09)); M4.makeTranslation(w.x, w.y, w.z); dots.setMatrixAt(i * 2, M4); dots.setColorAt(i * 2, c.setHex(0xEF4444));
        w.copy(side).multiplyScalar(u.flip ? 0.34 : -0.34).add(v).add(u.up.clone().multiplyScalar(0.12)); M4.compose(w, Q, chitin ? S1 : new T.Vector3(0, 0, 0)); dots.setMatrixAt(i * 2 + 1, M4); dots.setColorAt(i * 2 + 1, c.setHex(0x3B82F6));
      });
      links.forEach(([a, b, col], i) => {
        const A = v.copy(units[a].p).add(units[a].off), B = w.copy(units[b].p).add(units[b].off), d = B.clone().sub(A), len = d.length(), gone = len > STEP * 1.6;
        Q.setFromUnitVectors(Y, d.normalize()); M4.compose(A.clone().lerp(B, 0.5), Q, new T.Vector3(gone ? 0 : 1, len, gone ? 0 : 1)); lk.setMatrixAt(i, M4); lk.setColorAt(i, c.setHex(col));
      });
      [tiles, dots, lk].forEach(o => { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; });
    }
    const TXT = {
      amylose: '<b>Amylose</b>: các gốc α-glucose nối nhau bằng liên kết α-1,4 thành một mạch <b>không phân nhánh</b>, cuộn xoắn như lò xo. Số gốc glucose trên mỗi vòng xoắn trong hình (6 gốc) là minh hoạ.',
      amylopectin: '<b>Amylopectin</b>: mạch chính nối bằng liên kết α-1,4, thỉnh thoảng có <b>điểm phân nhánh</b> nối bằng liên kết α-1,6 (que màu tím hồng). Tinh bột là hỗn hợp amylose và amylopectin, chất dự trữ của thực vật.',
      gly: '<b>Glycogen</b>: cấu tạo giống amylopectin nhưng <b>phân nhánh dày hơn nhiều</b> (que màu tím hồng là liên kết α-1,6). Đây là chất dự trữ glucose của động vật, có nhiều ở gan và cơ. Khoảng cách giữa các điểm nhánh trong hình là minh hoạ.',
      cel: '<b>Cellulose</b>: các gốc β-glucose nối nhau bằng liên kết β-1,4; cứ mỗi gốc lại <b>lật ngược 180°</b> so với gốc bên cạnh (chấm đỏ đổi bên, hai sắc lục xen kẽ) nên mạch <b>duỗi thẳng</b>. Nhiều mạch nằm song song, giữ nhau bằng liên kết hydrogen (chấm xanh) thành sợi rất bền của thành tế bào thực vật.'
    };
    function reset() { clearTimeout(cutT); cut = 0; units.forEach(u => u.off.set(0, 0, 0)); }
    function show() { make(); paint(); info.set(mode === 'cel' && chitin ? '<b>Chitin</b>: khung giống cellulose (liên kết β-1,4, mạch thẳng), nhưng mỗi gốc đường mang thêm một nhóm chứa nitrogen (chấm xanh dương): gốc đường là N-acetylglucosamine. Chitin tạo bộ xương ngoài của côn trùng, tôm cua và thành tế bào nấm.' : TXT[mode]); }
    function amylase() {
      if (mode === 'cel') { api.warn('amy', 'Amylase <b>không cắt được</b> liên kết β-1,4 của cellulose: trung tâm hoạt động của nó chỉ vừa với liên kết α-1,4 của tinh bột và glycogen. Vì vậy người không tiêu hoá được cellulose.', 'Enzyme đặc hiệu'); return; }
      if (cut) { reset(); place(); return; }
      cut = 1; const dirs = units.map((u, i) => { const pair = Math.floor((u.k != null ? u.k : i) / 2); return new T.Vector3(Math.sin(pair * 2.4), Math.cos(pair * 1.7) * 0.6, Math.cos(pair * 2.4)).normalize().multiplyScalar(1.1 + (pair % 3) * 0.35); });
      K.tween(api, 1.6, e => { units.forEach((u, i) => u.off.copy(dirs[i]).multiplyScalar(e)); place(); });
      api.toast('Amylase cắt các liên kết α-1,4: mạch rời thành những đoạn ngắn');
    }
    api.section(tab === 'cel' ? '🌿 Đường đa cấu trúc' : '🥔 Đường đa dự trữ');
    api.note('<b>Điều mô hình mô tả:</b> cách các gốc glucose nối với nhau trong từng loại đường đa. Đây là sơ đồ 3D: mỗi khối lục giác là <b>một gốc glucose</b> (chấm đỏ là nguyên tử O trong vòng), mỗi que nối là một liên kết glycosidic; không phải toạ độ nguyên tử.');
    if (tab === 'starch') api.choices({ label: 'Thành phần của tinh bột', value: 'amylose', items: [{ t: 'Amylose (không nhánh)', v: 'amylose' }, { t: 'Amylopectin (có nhánh)', v: 'amylopectin' }], onPick: x => { mode = x; reset(); show(); } });
    if (tab === 'cel') api.toggle({ label: 'Đổi thành chitin (thêm nhóm chứa nitrogen)', value: false, onChange: x => { chitin = x; show(); } });
    api.button(tab === 'cel' ? '🧪 Thử thả enzyme amylase' : '🧪 Thả enzyme amylase / làm lại', amylase);
    info = api.note('');
    K.legend(api, tab === 'cel' ? [[0x22C55E, 'gốc glucose'], [0x86EFAC, 'gốc glucose lật 180°'], [0x67E8F9, 'liên kết hydrogen giữa các mạch'], [0x3B82F6, 'nhóm chứa N của chitin']] : [[0xFBBF24, 'gốc glucose'], [0xE2E8F0, 'liên kết α-1,4'], [0xE879F9, 'liên kết α-1,6 ở điểm nhánh']]);
    K.source(api, 'Amylose không nhánh, amylopectin và glycogen phân nhánh bằng liên kết α-1,6, cellulose nối β-1,4 với các gốc lật xen kẽ và liên kết hydrogen giữa các mạch, chitin, enzyme của người không cắt được liên kết β-1,4: OpenStax Biology 2e, mục 3.2. Hình là sơ đồ do Nhà Láp dựng.');
    show();
  }

  // Phóng dần từ củ khoai tây xuống tế bào, hạt tinh bột rồi tới phân tử (sơ đồ 3D, không theo tỉ lệ giữa các mức)
  function potato(api) {
    const T = api.T, G = [api.group(), api.group(), api.group(), api.group()], rnd = api.rand(21);
    api.view({ pos: [0, 2, 13], target: [0, 0, 0], min: 3, max: 40 });
    const np = o => { o.userData.noPick = true; return o; };
    // mức 1: củ khoai tây và một lát cắt
    const skin = api.mat(0xB98B52, { roughness: 0.95 }), flesh = api.mat(0xF5E6B8, { roughness: 0.8 });
    const tuber = np(api.sphere(1, skin, [-1.6, 0, 0], G[0], 40)); tuber.scale.set(3.1, 2.1, 2.2);
    for (let i = 0; i < 9; i++) { const a = rnd() * 6.3, b = (rnd() - 0.5) * 2; np(api.sphere(0.09, api.mat(0x7A5630, { roughness: 1 }), [-1.6 + Math.cos(a) * 2.9 * Math.cos(b * 0.6), Math.sin(b * 0.6) * 1.95, Math.sin(a) * 2.05 * Math.cos(b * 0.6)], G[0], 8)); }
    const slice = np(api.cyl(1.7, 1.7, 0.28, flesh, [3.9, -0.2, 0], G[0])); slice.rotation.z = Math.PI / 2 - 0.25; slice.scale.set(1, 1, 0.82);
    const rim = np(new T.Mesh(new T.TorusGeometry(1.7, 0.05, 8, 40), skin)); rim.position.copy(slice.position); rim.rotation.y = Math.PI / 2; rim.rotation.x = 0.25; rim.scale.set(0.82, 1, 1); G[0].add(rim);
    // mức 2: một tế bào của củ chứa nhiều hạt tinh bột
    const wall = api.mat(0xD9F99D, { opacity: 0.22, depthWrite: false, roughness: 0.6 }), grain = api.mat(0xFAFAF9, { roughness: 0.35 });
    np(api.box(7.4, 4.8, 3.2, wall, [0, 0, 0], G[1])); const edges = np(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(7.4, 4.8, 3.2)), new T.LineBasicMaterial({ color: 0xBEF264 }))); G[1].add(edges);
    const grains = []; [[-2.4, 1.1, 0.3, 0.95], [-0.4, 1.3, -0.5, 0.7], [1.7, 1.0, 0.4, 1.05], [-2.6, -1.0, -0.4, 0.6], [-0.9, -0.9, 0.5, 1.0], [1.0, -1.2, -0.3, 0.75], [2.7, -0.9, 0.2, 0.55], [0.4, 0.2, 0.8, 0.45], [2.9, 0.6, -0.8, 0.4]].forEach(([x, y, z, r]) => { const g = np(api.sphere(r, grain.clone(), [x, y, z], G[1], 22)); g.scale.set(1.35, 1, 0.9); g.rotation.z = (rnd() - 0.5) * 1.2; grains.push(g); });
    // mức 3: một hạt tinh bột bổ đôi, lộ các vòng sinh trưởng
    const hm = grain.clone(); hm.side = T.DoubleSide; const half = np(new T.Mesh(new T.SphereGeometry(2.3, 40, 24, 0, Math.PI), hm)); half.scale.set(1.45, 1, 1); half.rotation.y = Math.PI; G[2].add(half); G[2].rotation.y = -0.55; G[2].rotation.x = 0.12;
    const rings = []; for (let i = 0; i < 9; i++) { const r1 = 2.3 * (1 - i / 9), r0 = 2.3 * (1 - (i + 1) / 9), m = np(new T.Mesh(new T.RingGeometry(r0, r1, 56), new T.MeshBasicMaterial({ color: i % 2 ? 0xD6D3D1 : 0xFFFFFF, side: T.DoubleSide }))); m.scale.set(1.45, 1, 1); m.position.set(-0.11 * i * 1.45, 0, 0.012 + i * 0.002); G[2].add(m); rings.push(m); }
    const labs = [
      [api.label('<b>Củ khoai tây</b>: thân củ, nơi cây dự trữ tinh bột', [-1.6, 2.7, 0]), api.label('Lát cắt', [3.9, 1.9, 0])],
      [api.label('<b>Một tế bào của củ</b>', [1.2, -3.0, 0]), api.label('Hạt tinh bột', [1.7, 2.2, 0.4]), api.label('Thành tế bào', [-3.7, -2.8, 0])],
      [api.label('<b>Một hạt tinh bột</b> bổ đôi: đường kính thật khoảng 5–100 µm', [0, -3.0, 0]), api.label('Các vòng sinh trưởng', [1.9, -1.9, 0.3]), api.label('Rốn hạt', [-2.1, 0.4, 0.3])],
      []
    ];
    let lv = 0, iod = false, info;
    const TXT = [
      'Củ khoai tây là phần thân phình to để dự trữ. Chất dự trữ chính là <b>tinh bột</b>. Chọn mức phóng tiếp theo để đi vào bên trong.',
      'Tinh bột không tan trong nước lạnh nên nằm trong tế bào thành những <b>hạt tinh bột</b> rắn, màu trắng. Ở thực vật, hạt tinh bột được tạo ra trong một loại lạp thể gọi là lạp bột.',
      'Hạt tinh bột khoai tây có đường kính khoảng <b>5–100 µm</b>, hình tròn hoặc bầu dục. Bổ đôi thấy các lớp đồng tâm quanh một điểm lệch về một đầu: các <b>vòng sinh trưởng</b>, lớp bán tinh thể xen kẽ lớp vô định hình. Bật «Nhỏ dung dịch iodine» để thấy màu của phép thử ở bàn 2.\u20602.',
      'Mỗi hạt gồm vô số phân tử <b>amylose</b> và <b>amylopectin</b>. Amylose gần như không nhánh (dưới 1% liên kết là α-1,6); amylopectin có khoảng 5–6% liên kết α-1,6 ở các điểm nhánh. Bấm nút bên dưới để xem hai loại mạch này ở tab «Tinh bột».'
    ];
    const VIEW = [[0, 2, 13], [0, 1.5, 11.5], [0, 1, 9.5], [0, 1, 9.5]];
    function show() {
      G.forEach((g, k) => { g.visible = k === Math.min(lv, 2); }); labs.forEach((ls, k) => ls.forEach(l => l.show(k === lv)));
      const c = iod ? 0x312E81 : 0xFAFAF9; grains.forEach(g => g.material.color.setHex(c)); half.material.color.setHex(c); rings.forEach((m, i) => m.material.color.setHex(iod ? (i % 2 ? 0x4338CA : 0x1E1B4B) : (i % 2 ? 0xD6D3D1 : 0xFFFFFF)));
      info.set(`<b>Mức ${lv + 1}/4.</b> ${TXT[lv]}${iod && lv > 0 && lv < 3 ? '<br>Đang nhỏ dung dịch iodine: tinh bột chuyển màu <b>xanh tím</b>.' : ''}`);
      api.flyTo(api.V(...VIEW[lv]), api.V(0, 0, 0));
    }
    api.section('🔍 Từ củ khoai tây tới phân tử');
    api.note('<b>Điều mô hình mô tả:</b> tinh bột nằm ở đâu trong củ khoai tây, phóng dần qua bốn mức. Đây là sơ đồ 3D, tỉ lệ giữa các mức không theo thật.');
    api.choices({ label: 'Mức phóng', value: 0, items: [{ t: '1. Củ', v: 0 }, { t: '2. Tế bào', v: 1 }, { t: '3. Hạt tinh bột', v: 2 }, { t: '4. Phân tử', v: 3 }], onPick: v => { lv = v; show(); } });
    api.toggle({ label: 'Nhỏ dung dịch iodine', value: false, onChange: v => { iod = v; show(); } });
    info = api.note('');
    api.button('➡️ Xem mạch amylose, amylopectin', () => api.setTab('starch'), 'ghost');
    K.source(api, 'Hạt tinh bột khoai tây đường kính khoảng 5–100 µm, hình tròn hoặc bầu dục; amylose có dưới 1% và amylopectin có khoảng 5–6% liên kết α-1,6; tinh bột tích lại thành hạt không tan trong nước lạnh: Helle và cs. 2019 (Plants 8: 324, <a href="https://doi.org/10.3390/plants8090324" target="_blank" rel="noopener">doi:10.3390/plants8090324</a>). Vòng sinh trưởng gồm lớp bán tinh thể xen lớp vô định hình: Pilling và Smith 2003 (Plant Physiology, <a href="https://doi.org/10.1104/pp.102.018044" target="_blank" rel="noopener">doi:10.1104/pp.102.018044</a>; Nhà Láp mới đọc phần tóm tắt). Hạt tinh bột tạo ra trong lạp bột: de Pater và cs. 2006 (Plant Biotechnology Journal 4: 123–134, <a href="https://doi.org/10.1111/j.1467-7652.2005.00163.x" target="_blank" rel="noopener">doi:10.1111/j.1467-7652.2005.00163.x</a>; Nhà Láp mới đọc đoạn trích). Tinh bột bắt màu xanh tím với iodine: xem bàn thí nghiệm 2.2. Hình là sơ đồ do Nhà Láp dựng.');
    show();
  }

  // =====================================================================================
  // 3.2 PHOSPHOLIPID TỰ XẾP THÀNH LỚP KÉP (sơ đồ 3D: mỗi hình "đầu tròn, hai đuôi" là một phân tử)
  // =====================================================================================
  NL.m3d.register('HSM32', { title: 'Phospholipid tự xếp thành lớp kép', build(api) { bilayer(api); } });
  function bilayer(api) {
    const T = api.T, N = 252, L = 0.72, rnd = api.rand(3);
    api.view({ pos: [0, 2.5, 15], target: [0, 0, 0], min: 3, max: 45 });
    const head = new T.InstancedMesh(new T.SphereGeometry(0.17, 12, 9), new T.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.35 }), N);
    const tail = new T.InstancedMesh(new T.CylinderGeometry(0.04, 0.04, L, 6), new T.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.5 }), N * 2);
    const NC = 126, chB = new T.InstancedMesh(new T.CylinderGeometry(0.075, 0.06, 0.5, 6), new T.MeshStandardMaterial({ color: 0xC084FC, roughness: 0.45 }), NC), chH = new T.InstancedMesh(new T.SphereGeometry(0.085, 10, 8), new T.MeshStandardMaterial({ color: 0xF472B6, roughness: 0.35 }), NC);
    [head, tail, chB, chH].forEach(o => { o.frustumCulled = false; o.userData.noPick = true; api.root.add(o); });
    // chỗ đặt cholesterol: xen giữa các phospholipid của lớp kép phẳng (thứ tự rải đều hai lớp)
    const cSlots = []; for (let i = 0; i < 13; i++) for (let j = 0; j < 9; j++) for (let sdn = 0; sdn < 2; sdn++) cSlots.push({ x: (i - 6) * 0.4 + (j % 2) * 0.2, z: (j - 4) * 0.4 + 0.2, s: sdn ? -1 : 1, o: (i * 7 + j * 13 + sdn * 5) % 23 }); cSlots.sort((a, b) => a.o - b.o);
    const fib = (n, R, c) => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(R).add(c); });
    // mỗi cách xếp: mảng { p: vị trí đầu, d: hướng từ đuôi tới đầu }
    const ARR = {
      free: () => Array.from({ length: N }, () => ({ p: new T.Vector3((rnd() - 0.5) * 11, (rnd() - 0.5) * 7, (rnd() - 0.5) * 6), d: new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize() })),
      mic: () => { const out = []; [[-3.6, 1.6, 0], [3.4, 1.9, 0.5], [-0.3, -1.9, -0.4], [3.9, -2.1, 0.2]].forEach(cn => { const c = new T.Vector3(...cn); fib(N / 4, L + 0.2, c).forEach(p => out.push({ p, d: p.clone().sub(c).normalize() })); }); return out; },
      bi: () => { const out = [], nx = 14, nz = 9, sp = 0.4; for (let s = 0; s < 2; s++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push({ p: new T.Vector3((i - (nx - 1) / 2) * sp + (j % 2) * 0.2, (s ? -1 : 1) * (L + 0.22), (j - (nz - 1) / 2) * sp), d: new T.Vector3(0, s ? -1 : 1, 0) }); return out; },
      lipo: () => { const c = new T.Vector3(0, 0, 0), out = []; fib(168, 3.1, c).forEach(p => out.push({ p, d: p.clone().normalize() })); fib(84, 3.1 - 2 * L - 0.44, c).forEach(p => out.push({ p, d: p.clone().normalize().multiplyScalar(-1) })); return out; }
    };
    let cur = ARR.free(), from = cur, to = cur, k = 1, mode = 'free', temp = 37, chol = 0, half = false, info, lab = null, cInfo;
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), Yv = new T.Vector3(0, 1, 0), S1 = new T.Vector3(1, 1, 1), S0 = new T.Vector3(0, 0, 0), p = new T.Vector3(), d = new T.Vector3(), q = new T.Vector3(), sd = new T.Vector3();
    const TXT = {
      free: 'Các phân tử phospholipid vừa được thả vào nước, còn nằm lộn xộn. Chọn một cách xếp để xem chúng tự sắp lại.',
      mic: '<b>Micelle</b>: các phân tử tụ thành giọt cầu nhỏ, đầu ưa nước quay ra ngoài tiếp xúc với nước, đuôi kị nước chụm vào trong.',
      bi: '<b>Lớp kép</b>: hai lớp phân tử quay đuôi vào nhau, hai mặt đầu ưa nước tiếp xúc với nước ở hai phía. Đây là khung của mọi màng sinh chất; cả lớp kép dày khoảng 5–10 nm. Các phân tử không đứng yên mà luôn xê dịch ngang trong lớp của mình.',
      lipo: '<b>Túi lớp kép (liposome)</b>: lớp kép khép kín thành quả cầu rỗng, bên trong chứa nước. Bật «Cắt đôi» để nhìn thấy hai lớp và khoang nước ở giữa. Màng tế bào cũng là một lớp kép khép kín như vậy.'
    };
    function go(m) { if (m === mode) return; mode = m; from = cur.map(o => ({ p: o.p.clone(), d: o.d.clone() })); to = ARR[m](); k = 0; info.set(TXT[m]); if (lab) { lab.remove(); lab = null; } if (m === 'bi') lab = api.label('Hai mặt: đầu ưa nước · ở giữa: đuôi kị nước', [0, 1.7, 0]); }
    api.onFrame((dt, t) => {
      if (k < 1) k = Math.min(1, k + dt / 2.6); const cOn = mode === 'bi' && k >= 1 ? chol : 0, te = temp + 0.6 * (cOn / 50) * (30 - temp);   // cholesterol kéo mức rung về gần mức ở 30 °C (minh hoạ vai trò «đệm»)
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, amp = (mode === 'free' ? 0.12 : 0.035) * (0.4 + te / 40), sp = 1.5 + te / 12;
      for (let i = 0; i < N; i++) {
        const a = from[i], b = to[i]; p.lerpVectors(a.p, b.p, e); d.lerpVectors(a.d, b.d, e); if (d.lengthSq() < 1e-4) d.copy(b.d); d.normalize(); cur[i].p.copy(p); cur[i].d.copy(d);
        p.x += Math.sin(t * sp + i * 1.7) * amp; p.z += Math.cos(t * sp * 0.9 + i * 2.3) * amp; if (mode === 'free') p.y += Math.sin(t * sp * 0.8 + i) * amp;
        const hide = half && k >= 1 && (mode === 'lipo' || mode === 'mic') && cur[i].p.z > 0.05;
        Q.setFromUnitVectors(Yv, d); M4.compose(p, Q, hide ? S0 : S1); head.setMatrixAt(i, M4);
        sd.set(1, 0, 0).applyQuaternion(Q);
        for (let h = 0; h < 2; h++) { q.copy(p).addScaledVector(d, -(0.15 + L / 2)).addScaledVector(sd, h ? 0.07 : -0.07); M4.compose(q, Q, hide ? S0 : S1); tail.setMatrixAt(i * 2 + h, M4); }
      }
      head.instanceMatrix.needsUpdate = true; tail.instanceMatrix.needsUpdate = true;
      const nc = Math.min(NC, Math.round(N * cOn / 100));
      for (let i = 0; i < NC; i++) { const c = cSlots[i]; if (i < nc) { p.set(c.x + Math.sin(t * sp + i * 2.1) * amp, c.s * 0.5, c.z + Math.cos(t * sp * 0.9 + i * 1.3) * amp); M4.compose(p, Q.identity(), S1); chB.setMatrixAt(i, M4); p.y = c.s * 0.8; M4.compose(p, Q, S1); chH.setMatrixAt(i, M4); } else { M4.compose(p.set(0, 0, 0), Q.identity(), S0); chB.setMatrixAt(i, M4); chH.setMatrixAt(i, M4); } }
      chB.instanceMatrix.needsUpdate = true; chH.instanceMatrix.needsUpdate = true;
    });
    api.section('🫧 Phospholipid trong nước');
    api.note(`<b>Điều mô hình mô tả:</b> ${N} phân tử phospholipid tự sắp xếp trong nước. Đây là sơ đồ 3D: mỗi hình gồm một <b>đầu tròn ưa nước</b> và <b>hai đuôi kị nước</b> là một phân tử; nước ở xung quanh không vẽ. Hình dạng thật của một phân tử xem ở mô hình 3.\u20601.`);
    api.choices({ label: 'Cách xếp', value: 'free', items: [{ t: 'Rải lộn xộn', v: 'free' }, { t: 'Micelle', v: 'mic' }, { t: 'Lớp kép', v: 'bi' }, { t: 'Túi lớp kép', v: 'lipo' }], onPick: go });
    api.toggle({ label: 'Cắt đôi để nhìn bên trong (micelle, túi lớp kép)', value: false, onChange: x => { half = x; } });
    api.slider({ label: 'Nhiệt độ', min: 0, max: 60, value: 37, unit: '°C', onInput: x => { temp = x; } });
    api.slider({ label: 'Tỉ lệ cholesterol (số phân tử trên 100 phospholipid)', min: 0, max: 50, value: 0, lazy: true, onInput: x => { chol = x; if (x && mode !== 'bi') api.toast('Cholesterol chỉ được vẽ ở cách xếp «Lớp kép»'); cInfo && cInfo.set(cholTxt()); } });
    info = api.note(TXT.free);
    const cholTxt = () => (chol ? `Đang có <b>${Math.min(NC, Math.round(N * chol / 100))} phân tử cholesterol</b> (que tím, đầu hồng là nhóm –OH) nằm xen giữa các phospholipid. ` : '') + 'Ở màng tế bào động vật, <b>cholesterol</b> làm «đệm» cho độ linh động của màng: khi lạnh, màng không kém linh động đi; khi nóng, màng không linh động quá mức. Thử: chọn «Lớp kép», kéo cholesterol lên 50 rồi đổi nhiệt độ từ 0 °C lên 60 °C, các phân tử rung thay đổi ít hơn hẳn so với khi không có cholesterol. Số phân tử và biên độ rung là minh hoạ.';
    cInfo = api.note(cholTxt());
    K.legend(api, [[0x38BDF8, 'đầu ưa nước'], [0xFACC15, 'đuôi kị nước'], [0xC084FC, 'cholesterol']]);
    api.note('Nhiệt độ càng cao, các phân tử dao động và xê dịch càng mạnh (trong mô hình, biên độ rung chỉ là minh hoạ). Không cần enzyme hay năng lượng: phospholipid tự xếp như vậy vì đuôi kị nước «trốn» nước còn đầu ưa nước thì hướng về phía nước.');
    K.source(api, 'Đầu ưa nước, đuôi kị nước, micelle và lớp kép: OpenStax Biology 2e, mục 3.3; màng dày 5–10 nm, các phân tử xê dịch ngang trong màng, cholesterol nằm xen giữa các phospholipid và làm «đệm» cho độ linh động của màng ở động vật: OpenStax Biology 2e, mục 5.1. Hình là sơ đồ do Nhà Láp dựng.');
  }
})();
