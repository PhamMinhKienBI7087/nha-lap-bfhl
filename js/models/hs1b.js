// Phòng mô hình Lab Hóa sinh – bốn mô hình dạng sơ đồ 3D: 1.1 Nguyên tố đa lượng, vi lượng; 1.4 Tính chất của nước; 4.2 DNA trong xác định huyết thống; 6.3 Chất ức chế enzyme.
(function () {
  const K = NL.hsKit;
  const A3 = v => [v.x, v.y, v.z];

  // =====================================================================================
  // 1.1 VAI TRÒ CÁC NGUYÊN TỐ ĐA LƯỢNG, VI LƯỢNG
  // =====================================================================================
  const EL = {
    O: ['Oxygen', 65, 'body', 'Chiếm khoảng <b>65%</b> khối lượng cơ thể người, nhiều nhất trong các nguyên tố: có trong nước và trong hầu hết các phân tử hữu cơ.'],
    C: ['Carbon', 18, 'body', 'Chiếm khoảng <b>18%</b> khối lượng cơ thể: bộ khung của mọi phân tử hữu cơ (đường, lipid, protein, nucleic acid).'],
    H: ['Hydrogen', 10, 'body', 'Chiếm khoảng <b>10%</b> khối lượng cơ thể: có trong nước và trong mọi phân tử hữu cơ.'],
    N: ['Nitrogen', 3, 'body', 'Chiếm khoảng <b>3%</b> khối lượng cơ thể: có trong mọi amino acid (protein) và mọi nucleotide (DNA, RNA).'],
    Ca: ['Calcium', null, 'bone', 'Nguyên tố khoáng cần với lượng lớn, tập trung ở <b>xương</b>, làm xương cứng chắc.'],
    P: ['Phosphorus', null, 'bone', 'Cùng calcium tạo chất khoáng của <b>xương</b>; ngoài ra có trong DNA, RNA, ATP và phospholipid của màng.'],
    Fe: ['Sắt (iron)', null, 'blood', 'Nguyên tố vi lượng: nằm ở giữa nhóm heme của <b>hemoglobin</b> trong hồng cầu, nơi gắn oxygen để máu chở đi (xem mô hình 5.2).'],
    I: ['Iodine', null, 'thy', 'Nguyên tố vi lượng: <b>tuyến giáp</b> dùng iodine để tạo hormone tuyến giáp.']
  };
  NL.m3d.register('HSM11', { title: 'Vai trò các nguyên tố đa lượng, vi lượng', build(api) { elements(api); } });
  function elements(api) {
    const T = api.T;
    api.view({ pos: [0, 2.6, 15], target: [0, 2.3, 0], min: 3, max: 45 });
    const skin = api.mat(0x7DD3FC, { opacity: 0.2, depthWrite: false, roughness: 0.6 }), G = { body: api.group(), bone: api.group(), blood: api.group(), thy: api.group() };
    const cap = (r, a, b, mat, parent) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), g = api.group(parent); const c = api.lineBetween(A, B, r, mat, g); c.geometry.dispose(); c.geometry = new T.CylinderGeometry(r, r, A.distanceTo(B), 16); api.sphere(r, mat, a, g, 14); api.sphere(r, mat, b, g, 14); g.traverse(o => { o.userData.noPick = true; }); return g; };
    const X = -2.2;   // người đứng lệch trái, cột số liệu bên phải
    // thân người dạng tượng thuỷ tinh
    api.sphere(0.5, skin, [X, 5.15, 0], G.body, 24).userData.noPick = true; cap(0.2, [X, 4.6, 0], [X, 4.4, 0], skin, G.body);
    const torso = api.sphere(1, skin, [X, 3.3, 0], G.body, 28); torso.scale.set(0.82, 1.15, 0.5); torso.userData.noPick = true;
    const hip = api.sphere(1, skin, [X, 2.15, 0], G.body, 24); hip.scale.set(0.72, 0.5, 0.48); hip.userData.noPick = true;
    [-1, 1].forEach(sd => { cap(0.2, [X + sd * 0.95, 4.15, 0], [X + sd * 1.25, 2.95, 0], skin, G.body); cap(0.17, [X + sd * 1.25, 2.95, 0], [X + sd * 1.35, 1.8, 0], skin, G.body); cap(0.28, [X + sd * 0.38, 1.9, 0], [X + sd * 0.42, 0.55, 0], skin, G.body); cap(0.22, [X + sd * 0.42, 0.55, 0], [X + sd * 0.45, -0.85, 0], skin, G.body); });
    // bộ xương giản lược
    const bone = api.mat(0xF8FAFC, { roughness: 0.5 });
    api.sphere(0.36, bone, [X, 5.18, 0], G.bone, 18).userData.noPick = true; cap(0.07, [X, 4.75, 0], [X, 2.2, 0], bone, G.bone);
    [3.95, 3.65, 3.35, 3.05].forEach((y, k) => { const r = new T.Mesh(new T.TorusGeometry(0.55 - k * 0.02, 0.035, 8, 28), bone); r.position.set(X, y, 0); r.rotation.x = Math.PI / 2; r.scale.set(1, 0.62, 1); r.userData.noPick = true; G.bone.add(r); });
    cap(0.06, [X - 0.75, 4.25, 0], [X + 0.75, 4.25, 0], bone, G.bone); cap(0.09, [X - 0.5, 2.15, 0], [X + 0.5, 2.15, 0], bone, G.bone);
    [-1, 1].forEach(sd => { cap(0.06, [X + sd * 0.95, 4.15, 0], [X + sd * 1.25, 2.95, 0], bone, G.bone); cap(0.05, [X + sd * 1.25, 2.95, 0], [X + sd * 1.35, 1.8, 0], bone, G.bone); cap(0.08, [X + sd * 0.38, 1.9, 0], [X + sd * 0.42, 0.55, 0], bone, G.bone); cap(0.07, [X + sd * 0.42, 0.55, 0], [X + sd * 0.45, -0.85, 0], bone, G.bone); });
    // tim và mạch máu chính
    const red = api.mat(0xEF4444, { roughness: 0.4 });
    const heart = api.sphere(0.26, red, [X + 0.12, 3.75, 0.2], G.blood, 16); heart.scale.set(1, 1.15, 0.9); heart.userData.noPick = true;
    [[[X + 0.1, 3.9, 0.2], [X + 0.05, 4.6, 0.15], [X, 5.0, 0.2]], [[X + 0.1, 3.6, 0.2], [X + 0.05, 2.3, 0.2], [X + 0.38, 1.6, 0.15], [X + 0.42, -0.6, 0.1]], [[X + 0.05, 2.3, 0.2], [X - 0.38, 1.6, 0.15], [X - 0.42, -0.6, 0.1]], [[X + 0.1, 4.05, 0.2], [X + 0.95, 4.05, 0.1], [X + 1.3, 2.0, 0.1]], [[X + 0.1, 4.05, 0.2], [X - 0.95, 4.05, 0.1], [X - 1.3, 2.0, 0.1]]].forEach(p => { api.tube(p, 0.045, red, G.blood, 40).userData.noPick = true; });
    // tuyến giáp: hai thuỳ ở trước cổ
    const pur = api.mat(0xC084FC, { roughness: 0.4, emissive: 0xC084FC, emissiveIntensity: 0.2 });
    [-1, 1].forEach(sd => { const l = api.sphere(0.11, pur, [X + sd * 0.12, 4.5, 0.2], G.thy, 12); l.scale.set(0.8, 1.4, 0.7); l.userData.noPick = true; });
    // cột số liệu: phần trăm khối lượng cơ thể
    const bars = api.group(null, [2.6, 0, 0]), BC = { O: 0xEF4444, C: 0x475569, H: 0xE2E8F0, N: 0x3B82F6 }, barM = {};
    ['O', 'C', 'H', 'N'].forEach((k, i) => { const h = EL[k][1] * 0.07, b = api.box(0.7, h, 0.7, api.mat(BC[k], { roughness: 0.5 }), [i * 1.05, h / 2 - 0.9, 0], bars); b.userData.noPick = true; barM[k] = b; api.label(`<b>${k}</b> ${EL[k][1]}%`, [2.6 + i * 1.05, h - 0.55, 0]); });
    api.label('Phần trăm khối lượng cơ thể người', [4.2, 4.4, 0]); api.label('Các nguyên tố còn lại: khoảng 4%', [4.2, -1.45, 0]);
    let info;
    function pick(k) {
      const [name, pc, where, text] = EL[k];
      G.bone.visible = where === 'bone'; G.blood.visible = where === 'blood'; G.thy.visible = where === 'thy';
      skin.color.setHex(where === 'body' ? (BC[k] === 0xE2E8F0 ? 0xF1F5F9 : BC[k]) : 0x7DD3FC); skin.opacity = where === 'body' ? 0.55 : 0.16;
      Object.keys(barM).forEach(q => { barM[q].material.emissive.setHex(q === k ? 0xFDE047 : 0x000000); barM[q].material.emissiveIntensity = q === k ? 0.35 : 0; });
      info.set(`<b>${name} (${k})</b> · ${pc ? 'nguyên tố đa lượng' : (k === 'Fe' || k === 'I' ? 'nguyên tố vi lượng' : 'nguyên tố khoáng đa lượng')}<br>${text}<br><i>Trên hình:</i> ${where === 'body' ? 'cả cơ thể sáng lên vì nguyên tố này có ở mọi nơi.' : where === 'bone' ? 'bộ xương hiện ra.' : where === 'blood' ? 'tim và các mạch máu chính hiện ra.' : 'tuyến giáp ở trước cổ hiện ra.'}`);
    }
    api.section('🧮 Nguyên tố trong cơ thể sống');
    api.note('<b>Điều mô hình mô tả:</b> những nguyên tố hoá học chính của cơ thể người và nơi chúng tập trung. Hình người, bộ xương, mạch máu là sơ đồ giản lược, không đúng chi tiết giải phẫu.');
    api.choices({ label: 'Chọn nguyên tố', value: 'O', items: Object.keys(EL).map(k => ({ t: k, v: k })), onPick: pick });
    info = api.note('');
    api.note('Bốn nguyên tố O, C, H, N cộng lại chiếm khoảng 96% khối lượng cơ thể. Các nguyên tố còn lại (khoáng chất) chiếm khoảng 4%, trong đó có nguyên tố cần lượng lớn như Ca, P và nguyên tố chỉ cần lượng rất nhỏ (vi lượng) như Fe, I, nhưng thiếu thì cơ thể không hoạt động bình thường được.');
    api.note('Ở thực vật, nguyên tố magnesium (Mg) nằm ở giữa phân tử diệp lục: diệp lục a có công thức C₅₅H₇₂MgN₄O₅ (theo ChEBI, CHEBI:18230).');
    K.source(api, 'Tỉ lệ O 65%, C 18%, H 10%, N 3% khối lượng cơ thể người: OpenStax Biology 2e, mục 2.1. Khoáng chất chiếm khoảng 4% khối lượng cơ thể, calcium và phosphorus ở xương, sắt trong hemoglobin, iodine cho hormone tuyến giáp: OpenStax Anatomy and Physiology 2e, mục 24.7. Công thức diệp lục a: ChEBI ' + K.chebi('CHEBI:18230') + '.');
    pick('O');
  }

  // =====================================================================================
  // 1.4 TÍNH CHẤT VÀ VAI TRÒ SINH HỌC CỦA NƯỚC
  // =====================================================================================
  NL.m3d.register('HSM14', {
    title: 'Tính chất và vai trò sinh học của nước',
    tabs: [{ t: 'Sức căng bề mặt', v: 'ten' }, { t: 'Mao dẫn', v: 'cap' }, { t: 'Bay hơi làm mát', v: 'cool' }, { t: 'Nước đá nổi', v: 'ice' }],
    build(api, tab) { ({ ten: tension, cap: capillary, cool: cooling, ice: floating })[tab](api); }
  });
  const WATER = (api, o) => api.mat(0x38BDF8, Object.assign({ opacity: 0.45, depthWrite: false, roughness: 0.15, metalness: 0.1 }, o));
  const W14 = api => K.source(api, 'Sức căng bề mặt và lực liên kết giữa các phân tử nước, hiện tượng mao dẫn, nhiệt bay hơi 586 cal cho mỗi gam nước, nước đá nhẹ hơn nước lỏng nên nổi và che cho sinh vật bên dưới: OpenStax Biology 2e, mục 2.2. Các cảnh là sơ đồ do Nhà Láp dựng.');

  function tension(api) {
    const T = api.T;
    api.view({ pos: [0, 3.2, 12], target: [0, 0, 0], min: 3, max: 40 });
    api.box(11, 2.4, 6, WATER(api), [0, -1.2, 0]).userData.noPick = true;
    // con gọng vó nước (bọ nước chân dài): thân nhỏ, sáu chân dài tì lên mặt nước
    const bug = api.group(null, [0, 0.42, 0]), dark = api.mat(0x3F3F46, { roughness: 0.6 });
    const body = api.sphere(0.2, dark, [0, 0, 0], bug, 16); body.scale.set(3.2, 0.8, 0.9);
    const feet = [[2.1, 1.9], [0.2, 2.6], [-2.2, 2.1]], dimples = api.group();
    feet.forEach(([x, z]) => [-1, 1].forEach(sd => { api.lineBetween([x * 0.25, 0.05, 0], [x * 0.55, 0.45, z * sd * 0.5], 0.025, dark, bug); api.lineBetween([x * 0.55, 0.45, z * sd * 0.5], [x, -0.4, z * sd], 0.022, dark, bug); const d = new T.Mesh(new T.CircleGeometry(0.33, 20), new T.MeshBasicMaterial({ color: 0x0C4A6E, transparent: true, opacity: 0.45 })); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.012, z * sd); d.userData.noPick = true; dimples.add(d); }));
    api.root.add(dimples);
    api.part(bug, { name: 'Con gọng vó nước', text: 'Côn trùng nhẹ, chân dài toả rộng, đứng và chạy được trên mặt nước mà không chìm; mỗi bàn chân chỉ làm mặt nước lõm xuống một chút.', focus: false });
    // lớp phân tử nước ở mặt thoáng: hút nhau sang ngang và xuống dưới, không có phân tử nào kéo lên trên
    const gm = api.group(null, [0, -0.25, 2.2]), pairs = [], pts = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const p = new T.Vector3((i - 4) * 0.62 + (r ? 0.31 : 0), -r * 0.5, 0); pts.push(p); api.sphere(0.17, 0xEF4444, A3(p), gm, 12).userData.noPick = true; [-1, 1].forEach(sd => { api.sphere(0.09, 0xF8FAFC, [p.x + sd * 0.13, p.y + 0.1 - r * 0.02, 0.08], gm, 8).userData.noPick = true; }); }
    pts.forEach((p, a) => pts.forEach((q, b) => { if (b > a && p.distanceTo(q) < 0.7) pairs.push([p.clone().add(gm.position), q.clone().add(gm.position)]); }));
    const hb = K.hbonds(api, pairs, { r: 0.03, dots: 3 }); let on = true;
    api.label('Mặt nước', [-4.6, 0.25, 0]); api.label('Các phân tử ở mặt thoáng chỉ bị kéo sang ngang và xuống dưới', [0, -1.45, 2.2]);
    api.onFrame((dt, t) => { bug.position.x = Math.sin(t * 0.5) * 1.6; dimples.position.x = bug.position.x; bug.position.y = 0.42 + Math.sin(t * 3) * 0.01; });
    api.section('🕸️ Sức căng bề mặt');
    api.note('<b>Điều mô hình mô tả:</b> một con gọng vó nước đứng trên mặt ao, và hàng phân tử nước ở mặt thoáng (vẽ phóng to phía trước).');
    api.note('Các phân tử nước hút nhau bằng liên kết hydrogen (lực liên kết giữa các phân tử cùng loại). Phân tử nằm ở mặt thoáng không có phân tử nước nào ở phía trên kéo nó, nên bị kéo sang ngang và xuống dưới: mặt nước căng như một tấm màng mỏng. Đó là <b>sức căng bề mặt</b>, đủ đỡ những vật nhẹ như con gọng vó.');
    api.toggle({ label: 'Liên kết hydrogen giữa các phân tử (chấm xanh)', value: true, onChange: v => { on = v; hb.set(v ? pairs : []); } });
    W14(api);
  }

  function capillary(api) {
    const T = api.T;
    api.view({ pos: [0, 2.5, 12], target: [0, 1.2, 0], min: 3, max: 40 });
    api.box(9, 1.4, 3.4, WATER(api), [0, -0.7, 0]).userData.noPick = true;
    const glass = api.mat(0xE0F2FE, { opacity: 0.22, depthWrite: false, roughness: 0.05 }), R = [0.42, 0.24, 0.12], cols = [];
    R.forEach((r, i) => {
      const x = (i - 1) * 2.4, tube = new T.Mesh(new T.CylinderGeometry(r + 0.04, r + 0.04, 5.2, 24, 1, true), glass); tube.position.set(x, 1.6, 0); tube.userData.noPick = true; api.root.add(tube);
      const col = api.cyl(r, r, 1, WATER(api, { opacity: 0.75 }), [x, 0, 0]); col.userData.noPick = true; cols.push({ col, h: 0.5 / r * 0.42, r }); api.label(['Ống to', 'Ống vừa', 'Ống nhỏ'][i], [x, -1.75, 0]);
    });
    let k = 0, run = true;
    api.onFrame(dt => { if (run) k = Math.min(1, k + dt / 3); cols.forEach(c => { const h = Math.max(0.02, c.h * k); c.col.scale.y = h; c.col.position.y = h / 2; }); });
    api.section('🧪 Mao dẫn');
    api.note('<b>Điều mô hình mô tả:</b> ba ống thuỷ tinh hở hai đầu, to nhỏ khác nhau, cắm vào chậu nước. Chiều cao cột nước trong hình là minh hoạ cho quy luật, không phải số đo.');
    api.note('Phân tử nước bám vào thành thuỷ tinh (lực bám dính) và kéo theo các phân tử nước khác nhờ liên kết hydrogen (lực liên kết): nước <b>tự dâng lên</b> trong ống nhỏ, ngược chiều trọng lực. <b>Ống càng hẹp, nước dâng càng cao.</b> Hiện tượng này góp phần đưa nước từ rễ lên lá trong các mạch gỗ rất nhỏ của cây.');
    api.button('▶️ Cắm ống lại từ đầu', () => { k = 0; run = true; });
    W14(api);
  }

  function cooling(api) {
    const T = api.T, N = 60, rnd = api.rand(8);
    api.view({ pos: [0, 3, 12], target: [0, 1, 0], min: 3, max: 40 });
    const skinM = api.mat(0xFDBA74, { roughness: 0.8 }); api.box(9, 0.8, 5, skinM, [0, -0.4, 0]).userData.noPick = true;
    for (let i = 0; i < 9; i++) { const d = api.sphere(0.32, WATER(api, { opacity: 0.7 }), [(rnd() - 0.5) * 7, 0.08, (rnd() - 0.5) * 3.6], null, 14); d.scale.y = 0.45; d.userData.noPick = true; }
    const mol = new T.InstancedMesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshBasicMaterial({ color: 0xE0F2FE }), N); mol.frustumCulled = false; mol.userData.noPick = true; api.root.add(mol);
    const ps = Array.from({ length: N }, () => ({ x: (rnd() - 0.5) * 7, z: (rnd() - 0.5) * 3.6, t: rnd(), s: 0.25 + rnd() * 0.3 })), M4 = new T.Matrix4();
    let heat = 0, info, acc = 0;
    api.onFrame(dt => {
      ps.forEach((p, i) => { p.t += dt * p.s; if (p.t > 1) { p.t = 0; p.x = (rnd() - 0.5) * 7; p.z = (rnd() - 0.5) * 3.6; heat += 1; } M4.makeTranslation(p.x + Math.sin(p.t * 9 + i) * 0.15, 0.15 + p.t * 4.2, p.z); mol.setMatrixAt(i, M4); });
      mol.instanceMatrix.needsUpdate = true; skinM.color.setHSL(0.07, 0.85, Math.min(0.72, 0.6 + heat * 0.0004)); acc += dt;
      if (acc > 0.5) { acc = 0; info.set(`Phân tử nước đã bay khỏi mặt da trong mô hình: <b>${heat}</b>. Mỗi phân tử bay đi mang theo một phần nhiệt của da.`); }
    });
    api.label('Mặt da có mồ hôi', [-3.3, 0.5, 2.2]); api.label('Hơi nước bay lên, mang nhiệt đi', [0, 4.4, 0]);
    api.section('💦 Bay hơi làm mát');
    api.note('<b>Điều mô hình mô tả:</b> những giọt mồ hôi trên mặt da và các phân tử nước rời khỏi giọt nước, bay vào không khí. Số phân tử và tốc độ bay là minh hoạ.');
    api.note('Muốn tách một phân tử nước khỏi nước lỏng phải cắt các liên kết hydrogen đang giữ nó, nên nước bay hơi cần <b>rất nhiều nhiệt</b>: khoảng <b>586 cal cho mỗi gam nước</b>. Nhiệt đó lấy từ mặt da, vì vậy đổ mồ hôi làm cơ thể mát đi. Cây thoát hơi nước qua lá cũng được làm mát theo cách này.');
    info = api.note('');
    W14(api);
  }

  function floating(api) {
    const T = api.T;
    api.view({ pos: [0, 2.5, 13], target: [0, 0, 0], min: 3, max: 40 });
    api.box(10, 4.6, 4.5, WATER(api, { opacity: 0.32 }), [0, -0.4, 0]).userData.noPick = true; api.box(10.4, 0.3, 4.9, api.mat(0x78350F, { roughness: 0.9 }), [0, -2.85, 0]).userData.noPick = true;
    const ice = api.box(9.9, 0.7, 4.4, api.mat(0xF0F9FF, { opacity: 0.85, roughness: 0.25 }), [0, 1.55, 0]); ice.userData.noPick = true;
    const fish = [[-2.5, -0.6, 0.4, 0xF97316], [1.8, -1.3, -0.6, 0xFACC15], [3.2, 0.1, 0.9, 0xFB7185]].map(([x, y, z, c]) => { const g = api.group(null, [x, y, z]), m = api.mat(c, { roughness: 0.4 }); const b = api.sphere(0.32, m, [0, 0, 0], g, 14); b.scale.set(1.7, 0.8, 0.5); const t = new T.Mesh(new T.ConeGeometry(0.26, 0.4, 4), m); t.rotation.z = -Math.PI / 2; t.position.x = -0.62; g.add(t); g.traverse(o => { o.userData.noPick = true; }); return { g, x, y }; });
    [-3.8, -1, 2.6].forEach(x => { for (let k = 0; k < 3; k++) api.tube([[x + k * 0.25, -2.7, -1], [x + k * 0.25 + 0.15, -1.9, -1], [x + k * 0.25 - 0.1, -1.2 - k * 0.2, -1]], 0.05, 0x22C55E, null, 16).userData.noPick = true; });
    let sunk = false, k = 0, info;
    const lI = api.label('Lớp nước đá nổi trên mặt', [0, 2.3, 0]);
    api.onFrame((dt, t) => {
      k += ((sunk ? 1 : 0) - k) * Math.min(1, dt * 1.2);
      ice.position.y = 1.55 - k * 3.2; ice.scale.y = 1 + k * 3.6; ice.position.y += k * 1.25; lI.pos.set(0, 2.3 - k * 1.2, 0); if ((k > 0.5) !== lI.low) { lI.low = k > 0.5; lI.set(lI.low ? 'Giả định: nước đá chìm, ao đóng băng từ đáy lên' : 'Lớp nước đá nổi trên mặt'); }
      fish.forEach((f, i) => { f.g.position.x = f.x + Math.sin(t * (0.5 + i * 0.2) + i) * 1.2 * (1 - k); f.g.position.y = f.y + k * (1.9 - f.y) * 0.75; f.g.rotation.y = Math.cos(t * (0.5 + i * 0.2) + i) > 0 ? 0 : Math.PI; });
    });
    const say = () => info.set(sunk ? '<b>Giả định trái với thực tế:</b> nếu nước đá nặng hơn nước lỏng, nó sẽ chìm xuống đáy, lớp nước phía trên lại tiếp tục đóng băng rồi chìm tiếp: ao hồ đóng băng dần từ đáy lên và sinh vật không còn chỗ sống.' : '<b>Thực tế:</b> nước đá nhẹ hơn nước lỏng nên <b>nổi</b>. Lớp băng trên mặt như tấm chăn cách nhiệt, nước bên dưới vẫn ở thể lỏng và cá, cây thuỷ sinh sống qua được mùa đông.');
    api.section('🧊 Nước đá nổi');
    api.note('<b>Điều mô hình mô tả:</b> lát cắt một ao nước vào mùa đông lạnh giá, có lớp băng, cá và cây thuỷ sinh. Hình cá, cây là sơ đồ.');
    api.toggle({ label: 'Thử giả định: «Nếu nước đá chìm»', value: false, onChange: v => { sunk = v; say(); } });
    info = api.note(''); say();
    api.note('Vì sao nước đá nhẹ hơn: khi đóng băng, mỗi phân tử nước nối với bốn phân tử bên cạnh thành một mạng lưới có nhiều khoảng trống (xem mô hình 1.3, tab «Nước đá, nước lỏng, hơi nước»), nên cùng một thể tích chứa ít phân tử hơn nước lỏng.');
    W14(api);
  }

  // =====================================================================================
  // 4.2 DNA TRONG XÁC ĐỊNH HUYẾT THỐNG VÀ TRUY TÌM TỘI PHẠM
  // =====================================================================================
  NL.m3d.register('HSM42', {
    title: 'DNA trong xác định huyết thống và truy tìm tội phạm',
    tabs: [{ t: 'Đoạn lặp ngắn (STR)', v: 'str' }, { t: 'Tìm cha', v: 'kin' }, { t: 'Truy tìm nghi phạm', v: 'crime' }],
    build(api, tab) { tab === 'str' ? strView(api) : profile(api, tab); }
  });
  const STR_SRC = api => K.source(api, 'Mỗi người có hai allele ở mỗi vị trí STR (một nhận từ cha, một nhận từ mẹ), các allele khác nhau về số lần lặp, hồ sơ DNA gồm nhiều vị trí: trang «DNA profile» của Viện Tiêu chuẩn và Công nghệ Hoa Kỳ (NIST) và OpenStax Biology 2e. Các con số allele trong bài tập ở đây là số liệu do Nhà Láp đặt ra để luyện tập, không phải của người thật.');
  // khối 3D: hai allele của một vị trí STR
  function strBlocks(api, n1, n2, y0) {
    const g = api.group(), U = 0.46;
    [[n1, 0x38BDF8, 0.75, 'Allele nhận từ mẹ'], [n2, 0xFB923C, -0.75, 'Allele nhận từ cha']].forEach(([n, col, y, name]) => {
      const x0 = -(n * U) / 2;
      api.box(1.6, 0.36, 0.36, 0x94A3B8, [x0 - 0.86, y0 + y, 0], g).userData.noPick = true; api.box(1.6, 0.36, 0.36, 0x94A3B8, [x0 + n * U + 0.86, y0 + y, 0], g).userData.noPick = true;
      for (let i = 0; i < n; i++) api.box(U - 0.06, 0.44, 0.44, api.mat(col, { roughness: 0.4 }), [x0 + (i + 0.5) * U, y0 + y, 0], g).userData.noPick = true;
      const sp = api.textSprite(`${name}: ${n} lần lặp`, { size: 44, h: 0.36, color: '#E2E8F0', parent: g }); sp.position.set(0, y0 + y + 0.55, 0);
    });
    return g;
  }
  const peaks = (alleles, col, w, h) => { const X = a => 14 + (a - 5) / 14 * (w - 28); let s = `<line x1="8" y1="${h - 14}" x2="${w - 8}" y2="${h - 14}" stroke="#94A3B8" stroke-width="1"/>`; [...new Set(alleles)].forEach(a => { const tall = alleles.filter(q => q === a).length > 1 ? h - 30 : (h - 30) * 0.6; s += `<path d="M${X(a) - 7} ${h - 14} Q${X(a)} ${h - 14 - tall * 2} ${X(a) + 7} ${h - 14}" fill="${col}" opacity=".85"/><text x="${X(a)}" y="${h - 2}" font-size="10" text-anchor="middle" fill="#E2E8F0">${a}</text>`; }); return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`; };

  function strView(api) {
    api.view({ pos: [0, 1, 13], target: [0, 0.2, 0], min: 3, max: 40 });
    let n1 = 8, n2 = 12, g = null, ov = api.overlay('', 'hs-ov'), info;
    Object.assign(ov.style, { position: 'absolute', left: '14px', bottom: '100px', background: 'rgba(15,23,42,.88)', borderRadius: '12px', padding: '6px 10px', color: '#E2E8F0', fontSize: '12px', fontWeight: '700', zIndex: 2 });
    function draw() {
      if (g) { api.root.remove(g); g.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.map && o.material.map.dispose(); }); }
      g = strBlocks(api, n1, n2, 0.4);
      ov.innerHTML = `Kết quả điện di mao quản của vị trí này (trục ngang: số lần lặp)<br>${peaks([n1, n2], '#4ADE80', 250, 86)}`;
      info.set(n1 === n2 ? `Hai allele giống nhau (${n1} và ${n1} lần lặp): người này <b>đồng hợp</b> ở vị trí đang xét, máy chỉ ghi một đỉnh cao.` : `Hai allele khác nhau (${n1} và ${n2} lần lặp): người này <b>dị hợp</b> ở vị trí đang xét, máy ghi hai đỉnh. Kiểu gene của vị trí này được ghi là <b>${Math.min(n1, n2)}, ${Math.max(n1, n2)}</b>.`);
    }
    api.section('🔁 Đoạn lặp ngắn nối tiếp (STR)');
    api.note('<b>Điều mô hình mô tả:</b> một vị trí STR trên cặp nhiễm sắc thể tương đồng của một người. Mỗi khối màu là <b>một lần lặp</b> của cùng một đoạn trình tự ngắn; hai khối xám là vùng trình tự hai bên, giống nhau ở mọi người. Đây là sơ đồ, không phải toạ độ nguyên tử.');
    api.slider({ label: 'Allele nhận từ mẹ: số lần lặp', min: 5, max: 16, value: n1, lazy: true, onInput: v => { n1 = v; draw(); } });
    api.slider({ label: 'Allele nhận từ cha: số lần lặp', min: 5, max: 16, value: n2, lazy: true, onInput: v => { n2 = v; draw(); } });
    info = api.note('');
    api.note('Ở một vị trí STR, mỗi người có thể mang số lần lặp khác nhau, nên đoạn DNA dài ngắn khác nhau. Xét cùng lúc nhiều vị trí STR sẽ được một dãy số gần như riêng cho từng người, gọi là <b>hồ sơ DNA</b>. Hai tab bên cạnh dùng hồ sơ DNA để tìm cha và tìm nghi phạm.');
    STR_SRC(api);
    draw();
  }

  const LOCI = ['Vị trí 1', 'Vị trí 2', 'Vị trí 3', 'Vị trí 4', 'Vị trí 5'];
  const KIN = { mother: [[8, 11], [14, 16], [9, 9], [21, 24], [12, 15]], child: [[8, 13], [16, 17], [9, 12], [21, 22], [10, 15]], men: [[[13, 13], [15, 17], [10, 12], [22, 23], [10, 10]], [[9, 13], [17, 18], [11, 12], [20, 24], [10, 14]], [[10, 12], [16, 17], [12, 13], [22, 25], [11, 13]]] };
  const CRIME = { scene: [[9, 12], [15, 15], [10, 13], [20, 22], [11, 14]], sus: [[[9, 12], [15, 16], [10, 13], [20, 22], [11, 14]], [[9, 12], [15, 15], [10, 13], [20, 22], [11, 14]], [[8, 12], [15, 15], [10, 11], [21, 22], [11, 14]]] };
  // con có thể là con của mẹ m và người cha f ở một vị trí hay không
  const fits = (c, m, f) => (m.includes(c[0]) && f.includes(c[1])) || (m.includes(c[1]) && f.includes(c[0]));
  function profile(api, tab) {
    const kin = tab === 'kin';
    api.view({ pos: [0, 1, 13], target: [0, 0.2, 0], min: 3, max: 40 });
    let locus = 0, g = null, info;
    const cols = kin ? [['Mẹ', KIN.mother], ['Con', KIN.child], ['Ông A', KIN.men[0]], ['Ông B', KIN.men[1]], ['Ông C', KIN.men[2]]] : [['Mẫu ở hiện trường', CRIME.scene], ['Nghi phạm 1', CRIME.sus[0]], ['Nghi phạm 2', CRIME.sus[1]], ['Nghi phạm 3', CRIME.sus[2]]];
    const ov = api.overlay('', 'hs-ov'); Object.assign(ov.style, { position: 'absolute', left: '14px', top: '108px', background: 'rgba(15,23,42,.9)', borderRadius: '12px', padding: '8px 10px', color: '#E2E8F0', fontSize: '12.5px', fontWeight: '700', zIndex: 2, maxWidth: '62%' });
    function table() {
      ov.innerHTML = `<table style="border-collapse:collapse"><tr><th style="padding:2px 8px;text-align:left">Hồ sơ DNA</th>${cols.map(c => `<th style="padding:2px 8px">${c[0]}</th>`).join('')}</tr>` + LOCI.map((L, i) => `<tr data-i="${i}" style="cursor:pointer;background:${i === locus ? 'rgba(56,189,248,.25)' : 'transparent'}"><td style="padding:2px 8px">${L}</td>${cols.map(c => `<td style="padding:2px 8px;text-align:center">${c[1][i].join(', ')}</td>`).join('')}</tr>`).join('') + '</table><div style="font-weight:600;opacity:.85;margin-top:3px">Chạm vào một dòng để xem hai allele của vị trí đó ở ' + (kin ? 'người con' : 'mẫu hiện trường') + '.</div>';
      ov.querySelectorAll('tr[data-i]').forEach(tr => { tr.onclick = () => { locus = +tr.dataset.i; table(); draw(); }; });
    }
    function draw() { if (g) { api.root.remove(g); g.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.map && o.material.map.dispose(); }); } const a = (kin ? KIN.child : CRIME.scene)[locus]; g = strBlocks(api, a[0], a[1], -2.2); }
    function answer(k) {
      if (kin) {
        const bad = LOCI.findIndex((_, i) => !fits(KIN.child[i], KIN.mother[i], KIN.men[k][i]));
        if (bad < 0) { api.beep(880, 0.2, 'sine', 0.12); info.set(`✅ <b>Đúng.</b> Ở cả 5 vị trí, người con đều có một allele trùng với mẹ và allele còn lại trùng với ông ${'ABC'[k]}. Ông ${'ABC'[k]} không bị loại trừ; xét càng nhiều vị trí thì kết luận càng chắc.`); }
        else { const c = KIN.child[bad], pat = KIN.mother[bad].includes(c[0]) && !KIN.mother[bad].includes(c[1]) ? c[1] : c[0]; locus = bad; table(); draw(); info.set(`❌ <b>Chưa đúng.</b> Xem ${LOCI[bad].toLowerCase()}: con mang ${c.join(' và ')}, mẹ mang ${KIN.mother[bad].join(' và ')}, nên allele <b>${pat}</b> của con phải đến từ cha. Ông ${'ABC'[k]} mang ${KIN.men[k][bad].join(' và ')}, không có allele ${pat}: ông ấy bị loại trừ.`); }
      } else {
        const bad = LOCI.findIndex((_, i) => CRIME.scene[i].join() !== CRIME.sus[k][i].join());
        if (bad < 0) { api.beep(880, 0.2, 'sine', 0.12); info.set(`✅ <b>Đúng.</b> Hồ sơ của nghi phạm ${k + 1} trùng với mẫu hiện trường ở cả 5 vị trí. Trong thực tế, giám định viên xét nhiều vị trí hơn nữa và tính xác suất trùng ngẫu nhiên trước khi kết luận.`); }
        else { locus = bad; table(); draw(); info.set(`❌ <b>Chưa đúng.</b> Ở ${LOCI[bad].toLowerCase()}, mẫu hiện trường là ${CRIME.scene[bad].join(', ')} còn nghi phạm ${k + 1} là ${CRIME.sus[k][bad].join(', ')}. Chỉ cần khác một vị trí là đủ để loại trừ.`); }
      }
    }
    api.section(kin ? '👨‍👩‍👧 Tìm cha của đứa trẻ' : '🔍 Mẫu hiện trường là của ai?');
    api.note(kin ? '<b>Bài tập:</b> bảng bên trái ghi hồ sơ DNA ở 5 vị trí STR của mẹ, con và ba người đàn ông. Ở mỗi vị trí, con nhận <b>một allele từ mẹ và một allele từ cha</b>. Ai có thể là cha?' : '<b>Bài tập:</b> bảng bên trái ghi hồ sơ DNA ở 5 vị trí STR của mẫu thu tại hiện trường và của ba nghi phạm. Mẫu hiện trường là của ai?');
    (kin ? ['Ông A', 'Ông B', 'Ông C'] : ['Nghi phạm 1', 'Nghi phạm 2', 'Nghi phạm 3']).forEach((t, k) => api.button(t, () => answer(k), k ? 'ghost' : ''));
    info = api.note('Chọn một người rồi xem giải thích.');
    api.note('⚠️ Số liệu trong bảng do Nhà Láp đặt ra để luyện tập. Hồ sơ DNA thật dùng nhiều vị trí hơn (bộ chuẩn của Hoa Kỳ hiện có hơn 20 vị trí).');
    STR_SRC(api);
    table(); draw();
  }

  // =====================================================================================
  // 6.3 CHẤT ỨC CHẾ VÀ ĐIỀU HOÀ HOẠT ĐỘNG ENZYME
  // =====================================================================================
  NL.m3d.register('HSM63', {
    title: 'Chất ức chế và điều hoà hoạt động enzyme',
    tabs: [{ t: 'Ức chế cạnh tranh', v: 'comp' }, { t: 'Ức chế không cạnh tranh', v: 'non' }, { t: 'Ức chế ngược', v: 'fb' }],
    build(api, tab) { tab === 'fb' ? feedback(api) : inhibit(api, tab); }
  });
  const INH_SRC = api => K.source(api, 'Chất ức chế cạnh tranh gắn vào trung tâm hoạt động, chất ức chế không cạnh tranh gắn vào vị trí khác (vị trí dị lập thể), ức chế ngược bởi sản phẩm cuối của chuỗi phản ứng: OpenStax Biology 2e, mục 6.5. Hình enzyme là sơ đồ; số lượt gắn, thời gian và đường cong tốc độ dùng tham số tự đặt để minh hoạ quy luật.');
  // enzyme dạng sơ đồ: khối tròn có hốc ở trên (trung tâm hoạt động) và hốc ở bên (vị trí dị lập thể)
  function enzyme(api, pos, allo) {
    const g = api.group(null, pos), bm = api.mat(0x60A5FA, { roughness: 0.45 }), b = api.sphere(0.8, bm, [0, 0, 0], g, 24); b.scale.set(1.15, 0.9, 0.9);
    const site = api.sphere(0.34, api.mat(0x1E3A8A, { roughness: 0.6 }), [0, 0.62, 0], g, 16); site.scale.set(1, 0.55, 1);
    let al = null; if (allo) { al = api.sphere(0.26, api.mat(0x581C87, { roughness: 0.6 }), [0.86, -0.1, 0], g, 14); al.scale.set(0.55, 1, 1); }
    g.traverse(o => { o.userData.noPick = true; });
    return { g, bm, site, al, s: null, i: null, t: 0 };
  }
  function inhibit(api, tab) {
    const T = api.T, comp = tab === 'comp', rnd = api.rand(comp ? 5 : 6);
    api.view({ pos: [0, 0.2, 16], target: [0, -1.4, 0], min: 3, max: 45 });
    const E = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) E.push(enzyme(api, [(c - 1.5) * 2.5, r ? -1.5 : 1.6, 0], !comp));
    const MAXP = 70, mk = (col, r) => { const m = new T.InstancedMesh(new T.SphereGeometry(r, 10, 8), new T.MeshStandardMaterial({ color: col, roughness: 0.35, emissive: col, emissiveIntensity: 0.15 }), MAXP); m.frustumCulled = false; m.userData.noPick = true; api.root.add(m); return m; };
    const mS = mk(0xFDE047, 0.2), mI = mk(comp ? 0xEF4444 : 0xC084FC, 0.2), mP = mk(0x4ADE80, 0.16);
    const free = n => Array.from({ length: n }, () => ({ p: new T.Vector3((rnd() - 0.5) * 11, (rnd() - 0.5) * 6.4, (rnd() - 0.5) * 3), v: new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(1.6) }));
    let nS = 15, nI = 0, S = free(nS), I = free(nI), P = [], made = [], time = 0, info, ov, acc = 0;
    const KM = 20, KI = comp ? 9.1 : 6.4, vTheory = (s, i) => (comp ? s / (KM * (1 + i / KI) + s) : s / ((KM + s) * (1 + i / KI)));
    const M4 = new T.Matrix4(), ZERO = new T.Matrix4().makeScale(0, 0, 0);
    function graph() {
      const w = 230, h = 110, X = s => 26 + s / 60 * (w - 34), Y = v => h - 18 - v * (h - 30); let d0 = '', d1 = '';
      for (let s = 0; s <= 60; s += 2) { d0 += (s ? 'L' : 'M') + X(s) + ' ' + Y(vTheory(s, 0)); d1 += (s ? 'L' : 'M') + X(s) + ' ' + Y(vTheory(s, nI)); }
      ov.innerHTML = `Tốc độ phản ứng theo lượng cơ chất<br><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><line x1="26" y1="${h - 18}" x2="${w - 6}" y2="${h - 18}" stroke="#94A3B8"/><line x1="26" y1="8" x2="26" y2="${h - 18}" stroke="#94A3B8"/><path d="${d0}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3"/><path d="${d1}" fill="none" stroke="${comp ? '#F87171' : '#C084FC'}" stroke-width="2.5"/><circle cx="${X(nS)}" cy="${Y(vTheory(nS, nI))}" r="4.5" fill="#FDE047"/><text x="${w - 8}" y="${h - 4}" font-size="10" text-anchor="end" fill="#E2E8F0">lượng cơ chất →</text><text x="30" y="14" font-size="10" fill="#E2E8F0">tốc độ</text></svg><br><span style="color:#94A3B8">- - không có chất ức chế</span> · <span style="color:${comp ? '#F87171' : '#C084FC'}">— có chất ức chế</span>`;
    }
    api.onFrame(dt => {
      time += dt;
      [S, I].forEach(arr => arr.forEach(q => { q.p.addScaledVector(q.v, dt); ['x', 'y', 'z'].forEach((a, k) => { const lim = [5.6, 3.3, 1.6][k]; if (Math.abs(q.p[a]) > lim) { q.v[a] *= -1; q.p[a] = Math.sign(q.p[a]) * lim; } }); }));
      E.forEach(e => {
        if (e.s) { e.t -= dt; if (e.t <= 0) { e.s = null; if (!e.i || comp) { P.push({ p: e.g.position.clone().add(new T.Vector3(0, 0.75, 0)), v: new T.Vector3(rnd() - 0.5, 1.6, rnd() - 0.5), t: 0 }); made.push(time); } } }
        if (comp) { if (e.i === true) { e.ti -= dt; if (e.ti <= 0) e.i = null; } if (!e.s && !e.i) { const pS = 1 - Math.exp(-0.05 * nS * dt), pI = 1 - Math.exp(-0.05 * nI * dt), r = rnd(); if (r < pS) { e.s = true; e.t = 1.0; } else if (r < pS + pI) { e.i = true; e.ti = 2.2; } } }
        else { if (e.i) { e.ti -= dt; if (e.ti <= 0) e.i = null; } else if (rnd() < 1 - Math.exp(-0.06 * nI * dt)) { e.i = true; e.ti = 2.6; } if (!e.s && rnd() < 1 - Math.exp(-0.05 * nS * dt)) { e.s = true; e.t = e.i ? 1.4 : 1.0; } }
        const off = !comp && e.i; e.bm.color.setHex(off ? 0x64748B : 0x60A5FA); e.site.scale.set(off ? 1.5 : 1, off ? 0.25 : 0.55, 1);
      });
      for (let k = 0; k < MAXP; k++) { if (k < S.length) { M4.makeTranslation(S[k].p.x, S[k].p.y, S[k].p.z); mS.setMatrixAt(k, M4); } else mS.setMatrixAt(k, ZERO); if (k < I.length) { M4.makeTranslation(I[k].p.x, I[k].p.y, I[k].p.z); mI.setMatrixAt(k, M4); } else mI.setMatrixAt(k, ZERO); }
      // hạt đang gắn trên enzyme: dùng các ô cuối của mảng
      E.forEach((e, k) => { const p = e.g.position; if (e.s) { M4.makeTranslation(p.x, p.y + 0.66, p.z); mS.setMatrixAt(MAXP - 1 - k, M4); } if (e.i) { comp ? M4.makeTranslation(p.x, p.y + 0.66, p.z) : M4.makeTranslation(p.x + 0.98, p.y - 0.1, p.z); mI.setMatrixAt(MAXP - 1 - k, M4); } });
      P = P.filter(q => (q.t += dt) < 1.6); P.forEach(q => q.p.addScaledVector(q.v, dt)); for (let k = 0; k < MAXP; k++) { if (k < P.length) { M4.makeTranslation(P[k].p.x, P[k].p.y, P[k].p.z); mP.setMatrixAt(k, M4); } else mP.setMatrixAt(k, ZERO); }
      [mS, mI, mP].forEach(m => { m.instanceMatrix.needsUpdate = true; });
      made = made.filter(t => time - t < 10); acc += dt;
      if (acc > 0.5) { acc = 0; info.set(`Trong 10 giây vừa qua, 8 enzyme tạo ra <b>${made.length} phân tử sản phẩm</b> (hạt xanh lục).`); }
    });
    const setN = () => { S = free(Math.min(nS, MAXP - 9)); I = free(Math.min(nI, MAXP - 9)); graph(); };
    ov = api.overlay('', 'hs-ov'); Object.assign(ov.style, { position: 'absolute', left: '14px', bottom: '100px', background: 'rgba(15,23,42,.9)', borderRadius: '12px', padding: '6px 10px', color: '#E2E8F0', fontSize: '11.5px', fontWeight: '700', zIndex: 2, lineHeight: '1.25' });
    api.section(comp ? '🚦 Ức chế cạnh tranh' : '🚦 Ức chế không cạnh tranh');
    api.note(comp ? '<b>Điều mô hình mô tả:</b> 8 phân tử enzyme (khối xanh, hốc sẫm ở trên là trung tâm hoạt động), cơ chất (hạt vàng) và <b>chất ức chế cạnh tranh</b> (hạt đỏ) có hình dạng giống cơ chất nên chui được vào chính trung tâm hoạt động.' : '<b>Điều mô hình mô tả:</b> 8 phân tử enzyme có thêm một hốc ở bên sườn (<b>vị trí dị lập thể</b>). <b>Chất ức chế không cạnh tranh</b> (hạt tím) gắn vào hốc này, không gắn vào trung tâm hoạt động.');
    api.slider({ label: 'Lượng cơ chất', min: 2, max: 60, value: nS, lazy: true, onInput: v => { nS = v; setN(); } });
    api.slider({ label: 'Lượng chất ức chế', min: 0, max: 30, value: nI, lazy: true, onInput: v => { nI = v; setN(); } });
    info = api.note('');
    api.note(comp ? 'Enzyme nào đang giữ hạt đỏ thì không nhận được cơ chất: tốc độ giảm. Nhưng nếu <b>tăng thật nhiều cơ chất</b>, cơ chất sẽ chiếm chỗ trước chất ức chế và tốc độ gần trở lại như cũ (hai đường cong gặp nhau ở bên phải).' : 'Khi hạt tím gắn vào, enzyme <b>đổi hình dạng</b> (khối chuyển màu xám, trung tâm hoạt động bẹt đi) và không tạo được sản phẩm, dù cơ chất vẫn có thể chạm vào. Vì hai chất không tranh cùng một chỗ, <b>tăng cơ chất cũng không khắc phục được</b>: tốc độ tối đa bị hạ thấp.');
    K.legend(api, [[0x60A5FA, 'enzyme'], [0xFDE047, 'cơ chất'], [comp ? 0xEF4444 : 0xC084FC, 'chất ức chế'], [0x4ADE80, 'sản phẩm']]);
    INH_SRC(api);
    setN();
  }

  function feedback(api) {
    const T = api.T;
    api.view({ pos: [0, 1.5, 15], target: [0, 0.2, 0], min: 3, max: 45 });
    const EX = [-4.2, 0, 4.2], E = EX.map((x, k) => enzyme(api, [x, 0, 0], k === 0)), COL = [0xFDE047, 0xFB923C, 0xF472B6, 0x4ADE80], NAME = ['A', 'B', 'C', 'D'];
    EX.forEach((x, k) => api.label(`Enzyme ${k + 1}`, [x, -1.25, 0])); ['Chất A (nguyên liệu)', 'Chất B', 'Chất C', 'Sản phẩm cuối D'].forEach((t, k) => api.label(t, [-6.3 + k * 4.2, 1.9, 0], { color: '#' + COL[k].toString(16) }));
    const MAXP = 60, mesh = COL.map(c => { const m = new T.InstancedMesh(new T.SphereGeometry(0.2, 10, 8), new T.MeshStandardMaterial({ color: c, roughness: 0.35, emissive: c, emissiveIntensity: 0.15 }), MAXP); m.frustumCulled = false; m.userData.noPick = true; api.root.add(m); return m; });
    // mỗi hạt: stage 0..3 (A, B, C, D), x chạy từ trái sang phải; tới enzyme thì dừng lại một nhịp rồi đổi thành chất kế tiếp
    let parts = [], pool = 0, inhibited = false, use = false, tA = 0, tU = 0, info, acc = 0;
    const M4 = new T.Matrix4(), ZERO = new T.Matrix4().makeScale(0, 0, 0), binder = api.sphere(0.2, api.mat(COL[3], { emissive: COL[3], emissiveIntensity: 0.3 }), [EX[0] + 0.98, -0.1, 0], null, 12); binder.userData.noPick = true;
    api.onFrame(dt => {
      tA += dt; if (tA > 0.9) { tA = 0; if (parts.filter(p => p.st === 0).length < 6) parts.push({ st: 0, x: -7.2, y: 0.66, hold: 0 }); }
      parts.forEach(p => {
        if (p.st < 3) { const ex = EX[p.st]; if (p.hold > 0) { p.hold -= dt; if (p.hold <= 0) { p.st++; p.x = ex + 0.9; } } else if (p.x < ex) { const blocked = p.st === 0 && inhibited && p.x > ex - 1.4; if (!blocked) p.x = Math.min(ex, p.x + dt * 1.8); if (p.x >= ex && !(p.st === 0 && inhibited)) p.hold = 0.7; } }
        else { p.x += dt * 1.8; if (p.x > 6.4) { p.gone = true; pool++; } }
      });
      parts = parts.filter(p => !p.gone);
      if (use) { tU += dt; if (tU > 0.55 && pool > 0) { tU = 0; pool--; } }
      if (!inhibited && pool >= 9) inhibited = true; if (inhibited && pool <= 3) inhibited = false;
      E[0].bm.color.setHex(inhibited ? 0x64748B : 0x60A5FA); E[0].site.scale.set(inhibited ? 1.5 : 1, inhibited ? 0.25 : 0.55, 1); binder.visible = inhibited;
      const cnt = [0, 0, 0, 0];
      parts.forEach(p => { M4.makeTranslation(p.x, p.hold > 0 ? 0.66 : p.y + 0.5, 0); if (cnt[p.st] < MAXP - 20) mesh[p.st].setMatrixAt(cnt[p.st]++, M4); });
      for (let k = 0; k < Math.min(pool, 20); k++) { M4.makeTranslation(6.6 + (k % 4) * 0.42, -1.6 + Math.floor(k / 4) * 0.42, 0); mesh[3].setMatrixAt(cnt[3]++, M4); }
      mesh.forEach((m, k) => { for (let q = cnt[k]; q < MAXP; q++) m.setMatrixAt(q, ZERO); m.instanceMatrix.needsUpdate = true; });
      acc += dt; if (acc > 0.4) { acc = 0; info.set(`Sản phẩm D đang tích lại: <b>${pool}</b> phân tử · Enzyme 1: <b>${inhibited ? 'đang bị ức chế (D gắn vào vị trí dị lập thể)' : 'đang hoạt động'}</b>.`); }
    });
    api.label('Kho sản phẩm D', [7.2, 0.9, 0]);
    api.section('🔁 Ức chế ngược');
    api.note('<b>Điều mô hình mô tả:</b> một chuỗi ba phản ứng nối tiếp A → B → C → D, mỗi bước do một enzyme xúc tác. Enzyme 1 có vị trí dị lập thể vừa với chính <b>sản phẩm cuối D</b>.');
    api.toggle({ label: 'Tế bào đang dùng nhiều sản phẩm D', value: false, onChange: v => { use = v; } });
    info = api.note('');
    api.note('Khi D tích lại nhiều, một phân tử D gắn vào enzyme 1 và làm nó ngừng hoạt động: cả dây chuyền dừng, tế bào không lãng phí nguyên liệu. Khi tế bào dùng bớt D (bật công tắc ở trên), D rời khỏi enzyme 1 và dây chuyền chạy lại. Sản phẩm cuối tự điều chỉnh lượng của chính nó: đó là <b>ức chế ngược</b>. Ngưỡng 9 và 3 phân tử trong mô hình là số tự đặt.');
    K.legend(api, NAME.map((n, k) => [COL[k], 'chất ' + n]).concat([[0x60A5FA, 'enzyme hoạt động'], [0x64748B, 'enzyme bị ức chế']]));
    INH_SRC(api);
  }
})();
