// Phòng mô hình Lab Hóa sinh: 5.1 Amino acid và liên kết peptide (cấu trúc ChEBI, hình 3D dựng bằng RDKit).
(function () {
  const K = NL.hsKit;
  const A3 = v => [v.x, v.y, v.z];
  const sub = f => f.replace(/(\d+)/g, '<sub>$1</sub>');
  // tên, kí hiệu một chữ, nhóm theo hình 3.23 của OpenStax Biology 2e (mục 3.4)
  const AA = {
    Gly: ['Glycine', 'G', 0], Ala: ['Alanine', 'A', 0], Val: ['Valine', 'V', 0], Leu: ['Leucine', 'L', 0], Met: ['Methionine', 'M', 0], Ile: ['Isoleucine', 'I', 0], Pro: ['Proline', 'P', 0],
    Ser: ['Serine', 'S', 1], Thr: ['Threonine', 'T', 1], Cys: ['Cysteine', 'C', 1], Asn: ['Asparagine', 'N', 1], Gln: ['Glutamine', 'Q', 1],
    Lys: ['Lysine', 'K', 2], Arg: ['Arginine', 'R', 2], His: ['Histidine', 'H', 2], Asp: ['Aspartic acid', 'D', 3], Glu: ['Glutamic acid', 'E', 3],
    Phe: ['Phenylalanine', 'F', 4], Tyr: ['Tyrosine', 'Y', 4], Trp: ['Tryptophan', 'W', 4]
  };
  const GROUP = [['Không phân cực, mạch thẳng hoặc nhánh', 0x94A3B8], ['Phân cực, không tích điện', 0x34D399], ['Tích điện dương', 0x60A5FA], ['Tích điện âm', 0xF87171], ['Có vòng thơm', 0xA78BFA]];
  const SRC = api => K.source(api, 'Cấu trúc từng amino acid: cơ sở dữ liệu ChEBI (giấy phép CC BY 4.0; mã ChEBI ghi ở dòng thông tin); hình dạng 3D dựng bằng RDKit, đã kiểm lại công thức và cấu hình không gian (dạng L) với ChEBI. Dipeptide và đoạn 5 amino acid dựng bằng RDKit từ trình tự. Năm nhóm amino acid, liên kết peptide tạo ra khi tách một phân tử nước, đầu N và đầu C: OpenStax Biology 2e, mục 3.4.');

  NL.m3d.register('HSM51', {
    title: 'Amino acid và liên kết peptide',
    tabs: [{ t: '20 amino acid', v: 'aa' }, { t: 'Liên kết peptide', v: 'pep' }, { t: 'Chuỗi 5 amino acid', v: 'chain' }],
    build(api, tab) { if (!K.ready(api, ['mol'])) return; ({ aa: twenty, pep: peptide, chain: five })[tab](api); }
  });

  function twenty(api) {
    const M = K.data.mol, st = K.stage(api), keys = Object.keys(AA);
    api.view({ pos: [0, 2, 12], target: [0, 0, 0], min: 2.5, max: 40 });
    let key = 'Ala', fill = false, grp = -1, info, pick;
    function draw() {
      const m = M[key], a = m.aa, [n, ca, c] = a.bb, side = new Set(a.side), mol = st.show(m, { k: 1.25, fill });
      mol.paint((i, el) => (i === ca ? 0xE879F9 : side.has(i) && el === 'C' ? 0x22C55E : null));
      const up = new THREE.Vector3(0, 0.9, 0);
      st.label('Nhóm amino –NH₂', A3(mol.pos[n].clone().add(up)), { color: '#93C5FD' }); st.label('Nhóm carboxyl –COOH', A3(mol.pos[c].clone().add(up)), { color: '#FCA5A5' }); st.label('Carbon α', A3(mol.pos[ca].clone().sub(up)), { color: '#F0ABFC' });
      const sh = a.side.filter(i => m.e[i] !== 'H'); if (sh.length) { const cs = new THREE.Vector3(); sh.forEach(i => cs.add(mol.pos[i])); st.label('<b>Nhóm R</b>', A3(cs.multiplyScalar(1 / sh.length).sub(up)), { color: '#86EFAC' }); }
      const A = AA[key], f = a.fl, extra = [];
      if (key === 'Gly') extra.push('nhóm R chỉ là một nguyên tử H');
      if (f.ringn) extra.push('nhóm R nối vòng với chính nguyên tử N của nhóm amino');
      if (f.arom) extra.push('nhóm R có vòng thơm'); if (f.s) extra.push('nhóm R có lưu huỳnh (S)'); if (f.oh && !f.cooh && !['Asp', 'Glu'].includes(key) && ['Ser', 'Thr', 'Tyr'].includes(key)) extra.push('nhóm R có nhóm –OH');
      if (f.cooh) extra.push('nhóm R có thêm một nhóm –COOH'); if (f.amide) extra.push('nhóm R có nhóm amide –CONH₂'); if (f.n && !f.amide && !f.ringn && key !== 'Trp') extra.push('nhóm R có nitrogen mang tính base');
      info.set(`<b>${A[0]}</b> (${key}, kí hiệu ${A[1]}), công thức ${sub(m.f)}, ${K.chebi(m.id)}. Nhóm: <b>${GROUP[A[2]][0].toLowerCase()}</b>. Nhóm R có ${f.nheavy} nguyên tử không phải hydrogen${extra.length ? '; ' + extra.join('; ') : ''}.`);
    }
    api.section('🔤 Hai mươi amino acid');
    api.note('<b>Vật thật:</b> 20 loại amino acid cấu tạo nên protein. Phân tử nào cũng có một <b>carbon α</b> (tím hồng) nối với nhóm amino, nhóm carboxyl, một nguyên tử H và một <b>nhóm R</b> (carbon màu lục). Chỉ nhóm R là khác nhau.');
    api.choices({ label: 'Lọc theo nhóm R', value: -1, items: [{ t: 'Tất cả', v: -1 }].concat(GROUP.map((g, k) => ({ t: g[0], v: k }))), onPick: v => { grp = v; pick.el.querySelectorAll('button').forEach((b, k) => { b.style.display = (grp < 0 || AA[keys[k]][2] === grp) ? '' : 'none'; }); const first = keys.find(k => grp < 0 || AA[k][2] === grp); if (grp >= 0 && AA[key][2] !== grp) pick.set(first); } });
    pick = api.choices({ label: 'Chọn amino acid', value: key, items: keys.map(k => ({ t: k, v: k })), onPick: v => { key = v; draw(); } });
    api.choices({ label: 'Kiểu vẽ', value: 0, items: [{ t: 'Cầu – que', v: 0 }, { t: 'Đặc', v: 1 }], onPick: v => { fill = !!v; draw(); } });
    info = api.note('');
    K.legend(api, [[0xE879F9, 'carbon α'], [0x22C55E, 'C của nhóm R'], [0x3A3A3A, 'C khác'], [0x3050F8, 'N'], [0xFF2A2A, 'O'], [0xFFE030, 'S'], [0xF2F2F2, 'H']]);
    SRC(api);
    draw();
  }

  function peptide(api) {
    const M = K.data.mol;
    api.view({ pos: [0, 2, 16], target: [0, 0, 0], min: 3, max: 45 });
    const gA = api.group(null, [-4, 0, 0]), gB = api.group(null, [4, 0, 0]), gM = api.group(), gW = api.group(null, [0, 2.6, 0]);
    K.molecule(api, M.Gly, { k: 1.0, parent: gA }); K.molecule(api, M.Ala, { k: 1.0, parent: gB });
    const mp = K.molecule(api, M.pep2, { k: 1.0, parent: gM }), pb = M.pep2.pb[0]; mp.paint(i => (pb.includes(i) ? 0xE879F9 : null));
    K.molecule(api, M.water, { k: 1.1, parent: gW });
    const lA = api.label('Glycine', [0, -2.2, 0], { parent: gA }), lB = api.label('Alanine', [0, -2.4, 0], { parent: gB }), lW = api.label('H₂O', [0, 0.7, 0], { parent: gW, color: '#7DD3FC' });
    const lP = api.label('<b>Liên kết peptide</b> C–N', A3(mp.pos[pb[0]].clone().lerp(mp.pos[pb[1]], 0.5).add(new THREE.Vector3(0, 1.2, 0))), { parent: gM, color: '#F0ABFC' });
    let joined = false, busy = false, info;
    const A1 = new THREE.Vector3(-2.5, 0, 0), B1 = new THREE.Vector3(2.5, 0, 0);
    const show = () => { gA.visible = gB.visible = !joined; gM.visible = gW.visible = joined; lA.show(!joined); lB.show(!joined); lW.show(joined); lP.show(joined); info.set(joined ? '<b>Dipeptide glycine – alanine + nước.</b> Nhóm –COOH của glycine và nhóm –NH₂ của alanine đã phản ứng: tách ra một phân tử H₂O, nguyên tử C nối thẳng với nguyên tử N (hai nguyên tử màu tím hồng). Đó là <b>liên kết peptide</b>. Phân tử mới vẫn còn một nhóm –NH₂ tự do ở một đầu (đầu N) và một nhóm –COOH tự do ở đầu kia (đầu C), nên có thể nối tiếp amino acid thứ ba.' : '<b>Glycine và alanine</b> đứng riêng. Em <b>kéo một phân tử lại gần phân tử kia</b> (hoặc bấm «Ghép») để tạo liên kết peptide.'); };
    function run(to) {
      if (busy || joined === to) return; busy = true;
      if (to) { const a0 = gA.position.clone(), b0 = gB.position.clone(); K.tween(api, 0.8, e => { gA.position.lerpVectors(a0, A1, e); gB.position.lerpVectors(b0, B1, e); }, () => { joined = true; show(); api.beep(784, 0.15, 'sine', 0.1); K.tween(api, 1.1, e => { gW.position.y = 1.4 + 2 * e; }, () => { busy = false; }); }); }
      else K.tween(api, 1.0, e => { gW.position.y = 3.4 - 2 * e; }, () => { joined = false; show(); K.tween(api, 0.9, e => { gA.position.set(-2.5 - 1.5 * e, 0, 0); gB.position.set(2.5 + 1.5 * e, 0, 0); }, () => { busy = false; }); });
    }
    // kéo thả: thả một amino acid ở gần amino acid kia thì hai phân tử ghép lại
    [gA, gB].forEach(g => api.draggable(g, { tapSelect: false, move(p) { if (busy || joined) return; g.position.set(Math.max(-7.5, Math.min(7.5, p.x)), Math.max(-3, Math.min(3.6, p.y)), 0); }, end() { if (busy || joined) return; if (gA.position.distanceTo(gB.position) < 5.6) run(true); else api.toast('Kéo lại gần hơn nữa: hai phân tử phải chạm vào nhau mới phản ứng được'); } }));
    api.section('🔗 Liên kết peptide');
    api.note('<b>Điều mô hình mô tả:</b> hai amino acid ghép thành một dipeptide. Hình trước và sau phản ứng là cấu trúc của từng chất; đoạn chuyển động ở giữa chỉ minh hoạ. Trong tế bào, phản ứng này diễn ra ở ribosome.');
    api.button('🔗 Ghép (tách ra 1 H₂O)', () => run(true));
    api.button('✂️ Cắt (thuỷ phân, thêm vào 1 H₂O)', () => run(false), 'ghost');
    info = api.note('');
    SRC(api);
    show();
  }

  function five(api) {
    const m = K.data.mol.pep5, T = api.T, seq = 'VHLTP', NAME = { V: 'Val', H: 'His', L: 'Leu', T: 'Thr', P: 'Pro' }, RC = [0x60A5FA, 0xFBBF24, 0x34D399, 0xF472B6, 0xA78BFA];
    api.view({ pos: [0, 2, 16], target: [0, 0, 0], min: 3, max: 45 });
    const g = K.graph(m), ds = m.ca.map(c => g.dist([c])), res = m.e.split('').map((_, i) => { let b = 0; ds.forEach((d, k) => { if (d[i] < ds[b][i]) b = k; }); return b; });
    const pbSet = new Set(m.pb.flat());
    let mode = 'res', fill = false, mol = null, labs = [];
    function draw() {
      if (mol) { api.root.remove(mol.g); mol.g.traverse(o => o.geometry && o.geometry.dispose()); } labs.forEach(l => l.remove()); labs = [];
      mol = K.molecule(api, m, { k: 0.8, fill, seg: 14, color: (i, el) => (mode === 'res' ? (el === 'C' ? RC[res[i]] : null) : (pbSet.has(i) ? 0xE879F9 : null)) });
      m.ca.forEach((c, k) => labs.push(api.label(`${k + 1}. ${NAME[seq[k]]}`, A3(mol.pos[c].clone().add(new T.Vector3(0, 1.1, 0))), { color: '#' + RC[k].toString(16) })));
      labs.push(api.label('<b>Đầu N</b>', A3(mol.pos[m.ca[0]].clone().add(new T.Vector3(-1.6, -0.9, 0)))), api.label('<b>Đầu C</b>', A3(mol.pos[m.ca[4]].clone().add(new T.Vector3(1.6, -0.9, 0)))));
    }
    api.section('⛓️ Một đoạn chuỗi polypeptide');
    api.note(`<b>Vật thật:</b> năm amino acid đầu tiên của chuỗi β hemoglobin người: <b>Val – His – Leu – Thr – Pro</b> (trình tự đọc từ tệp PDB 4HHB), nối với nhau bằng <b>${m.pb.length} liên kết peptide</b>. Công thức của đoạn này: ${sub(m.f)}. Hình dạng 3D do máy tính dựng, không phải hình dạng trong phân tử hemoglobin.`);
    api.choices({ label: 'Tô màu', value: 'res', items: [{ t: 'Theo từng amino acid', v: 'res' }, { t: 'Làm nổi liên kết peptide', v: 'pb' }], onPick: v => { mode = v; draw(); } });
    api.choices({ label: 'Kiểu vẽ', value: 0, items: [{ t: 'Cầu – que', v: 0 }, { t: 'Đặc', v: 1 }], onPick: v => { fill = !!v; draw(); } });
    api.note('Chuỗi có chiều: một đầu còn nhóm –NH₂ tự do (<b>đầu N</b>), đầu kia còn nhóm –COOH tự do (<b>đầu C</b>). Trình tự luôn đọc từ đầu N đến đầu C. Mạch khung lặp lại N – Cα – C; các nhóm R chĩa ra hai bên. Muốn xem cả 146 amino acid của chuỗi này cuộn gập ra sao, mở mô hình 5.\u20602.');
    SRC(api);
    draw();
  }
})();
