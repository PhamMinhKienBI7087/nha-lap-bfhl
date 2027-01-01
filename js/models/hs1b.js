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
    Fe: ['Sắt (iron)', null, 'blood', 'Nguyên tố vi lượng: nằm ở giữa nhóm heme của <b>hemoglobin</b> trong hồng cầu, nơi gắn oxygen để máu chở đi (xem mô hình 5.\u20602).'],
    I: ['Iodine', null, 'thy', 'Nguyên tố vi lượng: <b>tuyến giáp</b> dùng iodine để tạo hormone tuyến giáp.']
  };
  NL.m3d.register('HSM11', {
    title: 'Vai trò các nguyên tố đa lượng, vi lượng',
    tabs: [{ t: 'Nguyên tố trong cơ thể', v: 'body' }, { t: 'Khi thiếu hụt', v: 'def' }],
    build(api, tab) { tab === 'def' ? deficiency(api) : elements(api); }
  });
  // Hình người dạng tượng thuỷ tinh, bộ xương giản lược, tim và mạch máu chính, tuyến giáp (sơ đồ). X: vị trí theo chiều ngang.
  function mannequin(api, X) {
    const T = api.T;
    const skin = api.mat(0x7DD3FC, { opacity: 0.2, depthWrite: false, roughness: 0.6 }), G = { body: api.group(), bone: api.group(), blood: api.group(), thy: api.group() };
    const cap = (r, a, b, mat, parent) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), g = api.group(parent); const c = api.lineBetween(A, B, r, mat, g); c.geometry.dispose(); c.geometry = new T.CylinderGeometry(r, r, A.distanceTo(B), 16); api.sphere(r, mat, a, g, 14); api.sphere(r, mat, b, g, 14); g.traverse(o => { o.userData.noPick = true; }); return g; };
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
    const lobes = [-1, 1].map(sd => { const l = api.sphere(0.11, pur, [X + sd * 0.12, 4.5, 0.2], G.thy, 12); l.scale.set(0.8, 1.4, 0.7); l.userData.noPick = true; l.userData.sd = sd; return l; });
    return { skin, G, red, lobes, X };
  }
  function elements(api) {
    const T = api.T;
    api.view({ pos: [0, 2.6, 15], target: [0, 2.3, 0], min: 3, max: 45 });
    const { skin, G } = mannequin(api, -2.2);   // người đứng lệch trái, cột số liệu bên phải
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
    api.note('Ở thực vật, nguyên tố magnesium (Mg) nằm ở giữa phân tử diệp lục: diệp lục a có công thức C₅₅H₇₂MgN₄O₅ (theo ChEBI, CHEBI:18230). Thiếu một nguyên tố thì cơ thể ra sao: xem tab «Khi thiếu hụt».');
    K.source(api, 'Tỉ lệ O 65%, C 18%, H 10%, N 3% khối lượng cơ thể người: OpenStax Biology 2e, mục 2.1. Khoáng chất chiếm khoảng 4% khối lượng cơ thể, calcium và phosphorus ở xương, sắt trong hemoglobin, iodine cho hormone tuyến giáp: OpenStax Anatomy and Physiology 2e, mục 24.7. Công thức diệp lục a: ChEBI ' + K.chebi('CHEBI:18230') + '.');
    pick('O');
  }

  // Tab «Khi thiếu hụt»: người (thiếu iodine, thiếu sắt) và cây lúa (thiếu magnesium)
  function deficiency(api) {
    const T = api.T, rnd = api.rand(31);
    api.view({ pos: [0, 2.6, 15.5], target: [0, 2.2, 0], min: 3, max: 45 });
    const H = mannequin(api, -2.9), { skin, G, red, lobes } = H;
    G.bone.visible = false; skin.opacity = 0.3;
    // cây lúa (sơ đồ): một khóm nhiều nhánh, lá dài cong; phiến lá đổi màu được, gân lá luôn xanh
    const rice = api.group(null, [2.7, -0.9, 0]), blade = new T.MeshStandardMaterial({ color: 0x3F9B3A, roughness: 0.7, side: T.DoubleSide }), vein = api.mat(0x1E6B2B, { roughness: 0.6 }), stemM = api.mat(0x74B84A, { roughness: 0.7 });
    const np = o => { o.userData.noPick = true; return o; };
    function leaf(pts, side, w0) {
      const n = pts.length, pos = new Float32Array(n * 6), idx = [];
      pts.forEach((p, i) => { const u = i / (n - 1), w = w0 * Math.sin(Math.PI * Math.pow(u, 0.55)) + 0.004; pos.set([p.x - side.x * w, p.y, p.z - side.z * w, p.x + side.x * w, p.y, p.z + side.z * w], i * 6); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); rice.add(np(new T.Mesh(geo, blade)));
      [0, -0.55, 0.55].forEach(k => np(api.tube(pts.map((p, i) => { const u = i / (n - 1), w = w0 * Math.sin(Math.PI * Math.pow(u, 0.55)) * k; return [p.x + side.x * w, p.y + 0.012, p.z + side.z * w]; }), k ? 0.007 : 0.013, vein, rice, 20)));
    }
    for (let t = 0; t < 7; t++) {
      const a = t / 7 * Math.PI * 2 + rnd() * 0.5, lean = 0.1 + rnd() * 0.1, base = new T.Vector3(Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16), top = base.clone().add(new T.Vector3(Math.cos(a) * lean * 3.2, 3.0 + rnd() * 0.9, Math.sin(a) * lean * 3.2));
      np(api.tube([A3(base), A3(base.clone().lerp(top, 0.5).add(new T.Vector3(0, 0.1, 0))), A3(top)], 0.045, stemM, rice, 12));
      for (let l = 0; l < 3; l++) {
        const p0 = base.clone().lerp(top, 0.3 + l * 0.27), ang = a + (l - 1) * 1.0 + rnd() * 0.5, out = new T.Vector3(Math.cos(ang), 0, Math.sin(ang)), side = new T.Vector3(-out.z, 0, out.x), len = 2.1 + rnd() * 0.9, pts = [];
        for (let q = 0; q <= 12; q++) { const u = q / 12; pts.push(p0.clone().add(out.clone().multiplyScalar(len * 0.8 * u)).add(new T.Vector3(0, len * (0.95 * u - 1.15 * u * u), 0))); }
        leaf(pts, side, 0.085 + rnd() * 0.02);
      }
    }
    np(api.cyl(0.9, 0.7, 0.5, api.mat(0x7C5A3A, { roughness: 0.95 }), [0, -0.3, 0], rice));
    api.label('Người (sơ đồ)', [-2.9, 6.1, 0]); api.label('Cây lúa, <i>Oryza sativa</i> (sơ đồ)', [2.7, 4.4, 0]);
    const lT = api.label('', [-1.5, 4.5, 0.3], { color: '#D8B4FE' }), lB = api.label('', [-1.1, 3.4, 0.3], { color: '#FCA5A5' }), lL = api.label('', [4.6, 1.6, 0], { color: '#FDE68A' });
    const C = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k);
    let el = 'I', lv = 0, info;
    const TXT = {
      I: ['Thiếu iodine ở người', 'Iodine là thành phần của hai hormone tuyến giáp. Khi thiếu iodine kéo dài, tuyến giáp không tạo đủ hormone; tuyến yên tiết nhiều hormone kích thích tuyến giáp hơn, làm tuyến giáp <b>to dần ra thành bướu cổ</b>. Thiếu iodine còn gây chậm lớn, chậm phát triển; trẻ sinh ra từ người mẹ thiếu iodine khi mang thai có thể bị suy giảm trí tuệ. Ở những nơi dùng muối ăn có iodine, tình trạng thiếu iodine do ăn uống hiếm gặp.'],
      Fe: ['Thiếu sắt ở người', 'Sắt nằm ở giữa nhóm heme của hemoglobin trong hồng cầu; mỗi nguyên tử sắt gắn một phân tử oxygen. Thiếu sắt thì không tạo đủ heme, máu chở được ít oxygen hơn: đó là <b>thiếu máu do thiếu sắt</b>, dạng thiếu máu thường gặp nhất. Người bệnh mệt mỏi, uể oải, dễ hụt hơi.'],
      Mg: ['Thiếu magnesium ở cây lúa', 'Magnesium là nguyên tử trung tâm của diệp lục. Ở lá lúa thiếu magnesium, phần thịt lá giữa các gân <b>ngả vàng, vàng cam</b> trong khi gân lá vẫn xanh (vàng lá giữa gân), lá yếu và rũ xuống.']
    };
    function show() {
      if (!info) return;   // thanh trượt gọi sớm, trước khi ô thông tin được tạo
      const k = lv / 100, kI = el === 'I' ? k : 0, kF = el === 'Fe' ? k : 0, kM = el === 'Mg' ? k : 0;
      lobes.forEach(l => { const g = 1 + 1.7 * kI; l.scale.set(0.8 * g, 1.4 * (1 + 0.9 * kI), 0.7 * (1 + 2.2 * kI)); l.position.x = H.X + l.userData.sd * 0.12 * (1 + 0.9 * kI); l.position.z = 0.2 + 0.12 * kI; });
      red.color.copy(C(0xEF4444, 0xF7C9C9, kF)); skin.color.copy(C(0x7DD3FC, 0xE2E8F0, kF * 0.8));
      blade.color.copy(C(0x3F9B3A, 0xF2C230, Math.pow(kM, 0.7)));
      G.thy.visible = el === 'I'; G.blood.visible = el === 'Fe';
      lT.show(el === 'I'); lT.set(kI > 0.45 ? '<b>Bướu cổ</b>: tuyến giáp to ra' : 'Tuyến giáp');
      lB.show(el === 'Fe'); lB.set(kF > 0.45 ? '<b>Thiếu máu</b>: máu chở ít oxygen hơn' : 'Tim và mạch máu');
      lL.show(el === 'Mg'); lL.set(kM > 0.45 ? '<b>Vàng lá giữa gân</b>: gân lá vẫn xanh' : 'Lá lúa xanh');
      info.set(`<b>${TXT[el][0]}</b> · mức thiếu hụt đang chọn: <b>${lv}%</b>${lv === 0 ? ' (đủ chất)' : ''}<br>${TXT[el][1]}`);
    }
    api.section('⚠️ Khi cơ thể thiếu một nguyên tố');
    api.note('<b>Điều mô hình mô tả:</b> biểu hiện khi người thiếu iodine, thiếu sắt và khi cây lúa thiếu magnesium. Hình người và cây lúa là sơ đồ; mức to của bướu và mức đổi màu trong hình chỉ minh hoạ, không phải số đo.');
    api.choices({ label: 'Thiếu nguyên tố nào?', value: 'I', items: [{ t: 'Iodine (I)', v: 'I' }, { t: 'Sắt (Fe)', v: 'Fe' }, { t: 'Magnesium (Mg)', v: 'Mg' }], onPick: v => { el = v; show(); } });
    api.slider({ label: 'Thanh «thiếu hụt»', min: 0, max: 100, value: 0, unit: '%', onInput: v => { lv = v; show(); } });
    info = api.note('');
    api.note('Iodine và sắt là nguyên tố vi lượng của người; magnesium là nguyên tố đa lượng của cây. Dù cần nhiều hay ít, thiếu nguyên tố nào thì bộ phận dùng nguyên tố đó hoạt động kém đi.');
    K.source(api, 'Thiếu iodine, hormone kích thích tuyến giáp và bướu cổ, các rối loạn khác do thiếu iodine: OpenStax Anatomy and Physiology, mục 17.4. Sắt trong heme, thiếu máu do thiếu sắt và biểu hiện: OpenStax Anatomy and Physiology, mục 18.3. Lá lúa thiếu magnesium vàng ở phần thịt lá giữa các gân, magnesium là nguyên tử trung tâm của diệp lục: Tanoi và Kobayashi 2015 (Plants 4: 756–772, <a href="https://doi.org/10.3390/plants4040756" target="_blank" rel="noopener">doi:10.3390/plants4040756</a>); hình 31.4 của OpenStax Biology 2e (mục 31.1) có ảnh lá vàng do thiếu magnesium ở cây khác. Magnesium là nguyên tố đa lượng của cây: OpenStax Biology 2e, mục 31.1.');
    show();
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
  // «Kính lúp» mức phân tử: một vòng tròn đặt trong cảnh, bên trong vẽ các phân tử nước theo sơ đồ (O đỏ, H trắng)
  function lens(api, c, R, title) {
    const T = api.T, g = api.group(null, c);
    const disc = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshBasicMaterial({ color: 0x0B1B33, transparent: true, opacity: 0.92 })); disc.userData.noPick = true; g.add(disc);
    const ring = new T.Mesh(new T.TorusGeometry(R, 0.045, 8, 64), new T.MeshBasicMaterial({ color: 0xFDE047 })); ring.userData.noPick = true; g.add(ring);
    api.label('🔍 ' + title, [c[0], c[1] + R + 0.32, c[2]], { cls: 'tiny' });
    return g;
  }
  // một phân tử nước dạng sơ đồ trong mặt phẳng kính lúp; a: hướng của đường phân giác góc H–O–H
  function w2d(api, g, x, y, a, s = 1) {
    const grp = api.group(g, [x, y, 0.06]), o = api.sphere(0.15 * s, 0xEF4444, [0, 0, 0], grp, 12); o.userData.noPick = true;
    [-1, 1].forEach(sd => { const b = a + sd * 0.912, h = api.sphere(0.085 * s, 0xF8FAFC, [Math.cos(b) * 0.2 * s, Math.sin(b) * 0.2 * s, 0.02], grp, 8); h.userData.noPick = true; });   // 0,912 rad = nửa góc 104,5°
    return grp;
  }
  const zoomBtns = (api, pos, target) => { api.button('🔍 Soi tới mức phân tử', () => api.flyTo(api.V(...pos), api.V(...target))); api.button('↩️ Nhìn toàn cảnh', () => api.homeView(), 'ghost'); };
  const W14 = api => K.source(api, 'Sức căng bề mặt và lực liên kết giữa các phân tử nước, hiện tượng mao dẫn, nhiệt bay hơi 586 cal cho mỗi gam nước, nước đá nhẹ hơn nước lỏng nên nổi và che cho sinh vật bên dưới: OpenStax Biology 2e, mục 2.2. Thành ống thuỷ tinh mang điện hút các phân tử nước mạnh hơn lực hút giữa các phân tử nước với nhau: OpenStax Biology 2e, mục 2.2. Các cảnh và các hình «kính lúp» mức phân tử là sơ đồ do Nhà Láp dựng, không theo tỉ lệ.');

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
    zoomBtns(api, [0, 0.4, 6.4], [0, -0.5, 2.2]);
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
    // kính lúp: chỗ nước tiếp xúc với thành ống nhỏ
    const LC = [-4.3, 1.9, 0.4], L = lens(api, LC, 1.3, 'Sát thành ống thuỷ tinh');
    const wallM = new T.Mesh(new T.PlaneGeometry(0.34, 2.3), new T.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.75 })); wallM.position.set(-0.95, 0, 0.03); wallM.userData.noPick = true; L.add(wallM);
    const WP = [[-0.5, 0.75, Math.PI], [-0.5, 0.0, Math.PI], [-0.5, -0.75, Math.PI], [0.15, 0.4, 2.2], [0.15, -0.4, 4.0], [0.8, 0.0, 3.0]].map(([x, y, a]) => { w2d(api, L, x, y, a); return new T.Vector3(x, y, 0.06); });
    K.hbonds(api, [[WP[0], WP[3]], [WP[1], WP[3]], [WP[1], WP[4]], [WP[2], WP[4]], [WP[3], WP[5]], [WP[4], WP[5]]], { parent: L, r: 0.028, dots: 3 });
    K.hbonds(api, WP.slice(0, 3).map(p => [new T.Vector3(-0.78, p.y, 0.06), p]), { parent: L, r: 0.03, dots: 2, color: 0xFDE047 });
    api.label('thành ống', [LC[0] - 0.95, LC[1] - 1.05, LC[2] + 0.1], { cls: 'tiny' }); api.label('lực bám dính', [LC[0] - 0.55, LC[1] + 1.05, LC[2] + 0.1], { cls: 'tiny', color: '#FDE047' }); api.label('lực liên kết', [LC[0] + 0.55, LC[1] - 0.85, LC[2] + 0.1], { cls: 'tiny', color: '#67E8F9' });
    api.note('<b>Ở mức phân tử:</b> thành thuỷ tinh mang điện hút các phân tử nước nằm sát nó (chấm vàng: lực bám dính). Các phân tử này lại kéo những phân tử phía sau bằng liên kết hydrogen (chấm xanh: lực liên kết), nên cả cột nước được kéo lên.');
    zoomBtns(api, [LC[0] + 0.6, LC[1], 5.2], LC);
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
    // kính lúp: mặt một giọt mồ hôi, một phân tử đang thoát ra
    const LC = [-4.4, 2.25, 0.4], L = lens(api, LC, 1.3, 'Mặt một giọt mồ hôi');
    const liq = new T.Mesh(new T.PlaneGeometry(2.5, 1.05), new T.MeshBasicMaterial({ color: 0x0EA5E9, transparent: true, opacity: 0.28 })); liq.position.set(0, -0.72, 0.02); liq.userData.noPick = true; L.add(liq);
    const BP = [[-0.75, -0.45, 1.6], [0, -0.35, 1.3], [0.75, -0.45, 1.9], [-0.4, -1.0, 4.4], [0.4, -1.0, 5.0]].map(([x, y, a]) => { w2d(api, L, x, y, a); return new T.Vector3(x, y, 0.06); });
    K.hbonds(api, [[BP[0], BP[1]], [BP[1], BP[2]], [BP[0], BP[3]], [BP[1], BP[3]], [BP[1], BP[4]], [BP[2], BP[4]]], { parent: L, r: 0.028, dots: 3 });
    const fly = w2d(api, L, 0, 0.1, 1.57), fp = new T.Vector3(0, 0.1, 0.06), hbF = K.hbonds(api, [[fp, BP[1]]], { parent: L, r: 0.028, dots: 3, color: 0xFDE047 });
    api.onFrame((dt, t) => { const u = (t * 0.35) % 1, y = 0.1 + Math.max(0, u - 0.35) * 1.6; fly.position.y = y; fly.position.x = Math.sin(t * 7) * 0.03 * (u < 0.35 ? 1 : 0); fly.visible = y < 1.05; fp.set(fly.position.x, y, 0.06); hbF.set(u < 0.35 ? [[fp, BP[1]]] : []); });
    api.label('nước lỏng', [LC[0] + 0.75, LC[1] - 1.12, LC[2] + 0.1], { cls: 'tiny' }); api.label('phân tử thoát ra', [LC[0] + 0.7, LC[1] + 0.75, LC[2] + 0.1], { cls: 'tiny', color: '#FDE047' });
    api.note('<b>Ở mức phân tử:</b> phân tử nước ở mặt giọt mồ hôi đang bị các phân tử bên dưới giữ lại bằng liên kết hydrogen (chấm vàng). Khi nhận đủ nhiệt từ da, liên kết đứt và phân tử bay vào không khí, mang theo phần nhiệt đó.');
    zoomBtns(api, [LC[0] + 0.6, LC[1], 5.2], LC);
    W14(api);
  }

  function floating(api) {
    const T = api.T;
    api.view({ pos: [0, 3.4, 17.5], target: [0, 2.0, 0], min: 3, max: 45 });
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
    api.note('Vì sao nước đá nhẹ hơn: khi đóng băng, mỗi phân tử nước nối với bốn phân tử bên cạnh thành một mạng lưới có nhiều khoảng trống (xem mô hình 1.\u20603, tab «Nước đá, nước lỏng, hơi nước»), nên cùng một thể tích chứa ít phân tử hơn nước lỏng.');
    // hai kính lúp cùng cỡ: trong nước đá (mạng lục giác, thưa) và trong nước lỏng (sát nhau hơn)
    const LI = [-3.1, 3.75, 0.5], LW = [3.1, 3.75, 0.5], R0 = 1.25, gI = lens(api, LI, R0, 'Trong nước đá'), gW = lens(api, LW, R0, 'Trong nước lỏng');
    const hex = [], hp = []; for (let q = 0; q < 6; q++) { const a = q * Math.PI / 3 + Math.PI / 6, x = Math.cos(a) * 0.62, y = Math.sin(a) * 0.62; hex.push(new T.Vector3(x, y, 0.06)); w2d(api, gI, x, y, a + (q % 2 ? Math.PI : 0), 0.9); }
    for (let q = 0; q < 6; q++) hp.push([hex[q], hex[(q + 1) % 6]]);
    [0, 2, 4].forEach(q => { const a = q * Math.PI / 3 + Math.PI / 6, p = new T.Vector3(Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0.06); w2d(api, gI, p.x, p.y, a, 0.9); hp.push([hex[q], p]); });
    K.hbonds(api, hp, { parent: gI, r: 0.026, dots: 3 });
    const rw = api.rand(5), wl = []; [[-0.75, 0.55], [-0.2, 0.8], [0.4, 0.7], [0.85, 0.3], [-0.9, -0.05], [-0.35, 0.2], [0.2, 0.15], [0.7, -0.3], [-0.6, -0.6], [-0.05, -0.45], [0.35, -0.85], [-0.25, -0.98], [0.95, -0.02]].forEach(([x, y]) => wl.push([w2d(api, gW, x, y, rw() * 6.3, 0.9), x, y, rw() * 6.3]));
    api.onFrame((dt, t) => wl.forEach(([g, x, y, f]) => { g.position.x = x + Math.sin(t * 2.2 + f) * 0.05; g.position.y = y + Math.cos(t * 1.9 + f * 1.7) * 0.05; g.rotation.z = Math.sin(t * 1.3 + f) * 0.6; }));
    api.note('<b>Ở mức phân tử</b> (hai vòng kính lúp cùng cỡ): trong nước đá, các phân tử đứng cố định thành vòng sáu cạnh, ở giữa để trống; trong nước lỏng, chúng xê dịch và nằm sát nhau hơn. Hình vẽ 9 và 13 phân tử chỉ để minh hoạ «thưa» và «dày», không theo tỉ lệ thật.');
    api.button('🔍 Soi tới mức phân tử', () => api.flyTo(api.V(0, 3.75, 8.6), api.V(0, 3.75, 0.5))); api.button('↩️ Nhìn toàn cảnh', () => api.homeView(), 'ghost');
    W14(api);
  }

  // =====================================================================================
  // 4.2 DNA TRONG XÁC ĐỊNH HUYẾT THỐNG VÀ TRUY TÌM TỘI PHẠM
  // =====================================================================================
  NL.m3d.register('HSM42', {
    title: 'DNA trong xác định huyết thống và truy tìm tội phạm',
    tabs: [{ t: 'Đoạn lặp ngắn (STR)', v: 'str' }, { t: 'Bàn giám định', v: 'lab' }, { t: 'Tìm cha', v: 'kin' }, { t: 'Truy tìm nghi phạm', v: 'crime' }],
    build(api, tab) { tab === 'str' ? strView(api) : tab === 'lab' ? bench(api) : profile(api, tab); }
  });
  const STR_SRC = api => K.source(api, 'Mỗi người có hai allele ở mỗi vị trí STR (một nhận từ cha, một nhận từ mẹ), các allele khác nhau về số lần lặp, hồ sơ DNA gồm nhiều vị trí: trang «DNA profile» của Viện Tiêu chuẩn và Công nghệ Hoa Kỳ (NIST) và OpenStax Biology 2e. Các bước tách chiết, định lượng, PCR, điện di mao quản, so hồ sơ và 13 vị trí lõi của cơ sở dữ liệu CODIS: trang «DNA Evidence Basics: Analyzing» của Viện Tư pháp Quốc gia Hoa Kỳ (NIJ). Các con số allele trong bài tập ở đây là số liệu do Nhà Láp đặt ra để luyện tập, không phải của người thật.');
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

  // Bàn phòng giám định (sơ đồ thiết bị): mẫu → tách chiết, định lượng → PCR → điện di mao quản → hồ sơ DNA
  function bench(api) {
    const T = api.T, np = o => { o.userData.noPick = true; return o; };
    api.view({ pos: [0, 3.2, 14], target: [0, 0.1, 0], min: 3, max: 40 });
    np(api.box(13.6, 0.3, 4.4, api.mat(0xE2E8F0, { roughness: 0.8 }), [0, -1.3, 0])); np(api.box(13.6, 2.2, 0.2, api.mat(0x334155, { roughness: 0.9 }), [0, -0.1, -2.2]));
    const X = [-5, -2, 1.3, 4.6], glow = [], hi = c => api.mat(c, { roughness: 0.45, emissive: 0xFDE047, emissiveIntensity: 0 });
    // ① que tăm bông trong ống đựng mẫu
    let m = hi(0xF8FAFC); glow.push([m]); np(api.cyl(0.3, 0.3, 1.3, api.mat(0xBAE6FD, { opacity: 0.35, depthWrite: false }), [X[0], -0.5, 0])); const st = np(api.cyl(0.035, 0.035, 2.0, api.mat(0xD6B98C), [X[0] + 0.1, 0.25, 0])); st.rotation.z = -0.12; const tip = np(api.sphere(0.13, m, [X[0] + 0.0, -0.72, 0], null, 12)); tip.scale.set(1, 1.7, 1);
    // ② ống li tâm nhỏ chứa dịch DNA
    m = hi(0x7DD3FC); glow.push([m]); [-0.45, 0, 0.45].forEach(dx => { np(api.cyl(0.16, 0.07, 0.75, api.mat(0xE0F2FE, { opacity: 0.4, depthWrite: false }), [X[1] + dx, -0.75, 0.3])); np(api.cyl(0.13, 0.06, 0.35, m, [X[1] + dx, -0.93, 0.3])); }); np(api.box(1.7, 0.14, 0.7, api.mat(0x64748B), [X[1], -1.08, 0.3]));
    // ③ máy luân nhiệt (PCR): khối máy, nắp mở, hàng ống nhỏ
    m = hi(0x475569); glow.push([m]); np(api.box(2.1, 0.9, 1.7, m, [X[2], -0.7, 0])); const lid = np(api.box(2.1, 0.12, 1.7, api.mat(0x1E293B), [X[2], 0.35, -0.75])); lid.rotation.x = -1.05; for (let i = 0; i < 8; i++) np(api.cyl(0.07, 0.04, 0.22, api.mat(0xFDE68A), [X[2] - 0.7 + i * 0.2, -0.18, 0.1]));
    // ④ máy điện di mao quản: thân máy, cửa sổ, ống mao quản uốn vòng
    m = hi(0xF1F5F9); glow.push([m]); np(api.box(2.5, 1.9, 1.8, m, [X[3], -0.2, 0])); np(api.box(1.5, 0.9, 0.06, api.mat(0x0EA5E9, { opacity: 0.55, depthWrite: false }), [X[3], 0.0, 0.92])); const cap = np(new T.Mesh(new T.TorusGeometry(0.33, 0.018, 8, 40), api.mat(0xFDE047, { emissive: 0xFDE047, emissiveIntensity: 0.4 }))); cap.position.set(X[3], 0.0, 0.97); api.root.add(cap);
    const L = ['① Mẫu', '② Tách chiết, định lượng', '③ PCR', '④ Điện di mao quản'].map((t, k) => api.label(t, [X[k], k === 3 ? 1.2 : k === 2 ? 0.75 : 0.9 + (k === 0 ? 0.6 : -0.9), 0.4]));
    const drop = np(api.sphere(0.13, api.mat(0x4ADE80, { emissive: 0x4ADE80, emissiveIntensity: 0.6 }), [X[0], 1.6, 0.4], null, 12)); drop.visible = false;
    const ov = api.overlay('', 'hs-ov'); Object.assign(ov.style, { position: 'absolute', left: '14px', bottom: '100px', background: 'rgba(15,23,42,.9)', borderRadius: '12px', padding: '6px 10px', color: '#E2E8F0', fontSize: '11.5px', fontWeight: '700', zIndex: 2, lineHeight: '1.25', display: 'none' });
    const prof = () => '⑤ Hồ sơ DNA của mẫu (số liệu luyện tập): 5 vị trí STR<br><div style="display:flex;gap:4px">' + CRIME.scene.map((a, i) => `<div style="text-align:center">${peaks(a, '#4ADE80', 84, 62)}<div style="font-weight:600;opacity:.8">VT ${i + 1}: ${a.join(', ')}</div></div>`).join('') + '</div>';
    const TXT = [
      '<b>① Mẫu.</b> Mẫu sinh học có tế bào chứa DNA, ví dụ máu, tế bào da. Hình vẽ một que tăm bông dùng để thu mẫu, đặt trong ống đựng.',
      '<b>② Tách chiết và định lượng.</b> DNA được tách ra khỏi tế bào của mẫu, rồi được đo xem thu được bao nhiêu.',
      '<b>③ PCR.</b> Phản ứng chuỗi polymerase sao chép riêng các vùng STR cần xét, mỗi vùng thành <b>hàng triệu bản</b>. Nhiều vị trí STR được nhân lên cùng lúc.',
      '<b>④ Điện di mao quản.</b> Các đoạn DNA vừa nhân bản chạy qua một ống mao quản rất nhỏ và <b>tách nhau theo chiều dài</b>. Máy nhận ra từng đoạn nhờ chất phát huỳnh quang, rồi đếm số lần lặp của từng allele.',
      '<b>⑤ Hồ sơ DNA.</b> Kiểu gene của tất cả các vị trí STR ghép lại thành hồ sơ DNA của mẫu. Hồ sơ này được so với hồ sơ của người đối chứng: không trùng thì loại trừ; trùng thì giám định viên tính xác suất trùng ngẫu nhiên rồi mới kết luận.'
    ];
    let step = 0, info, pick, auto = null;
    function show() {
      glow.forEach((ms, k) => ms.forEach(q => { q.emissiveIntensity = k === Math.min(step, 3) ? 0.45 : 0; }));
      drop.visible = true; drop.position.set(X[Math.min(step, 3)], step === 3 ? 1.75 : 1.35, 0.4);
      ov.style.display = step >= 3 ? 'block' : 'none'; if (step >= 3) ov.innerHTML = step === 4 ? prof() : 'Máy đang ghi các đỉnh: đoạn ngắn (ít lần lặp) tới trước<br>' + peaks(CRIME.scene[0], '#4ADE80', 230, 70);
      info.set(`<b>Bước ${step + 1}/5.</b> ${TXT[step]}`);
    }
    api.onFrame((dt, t) => { drop.position.y += Math.sin(t * 4) * 0.002; cap.rotation.z = step === 3 ? t * 2 : 0; });
    api.section('🔬 Bàn giám định DNA');
    api.note('<b>Điều mô hình mô tả:</b> các bước lập hồ sơ DNA từ một mẫu sinh học. Thiết bị vẽ theo sơ đồ, không theo một mẫu máy cụ thể.');
    pick = api.choices({ label: 'Bước', value: 0, items: ['① Mẫu', '② Tách chiết', '③ PCR', '④ Điện di', '⑤ Hồ sơ'].map((t, v) => ({ t, v })), onPick: v => { step = v; show(); } });
    api.button('▶️ Chạy cả quy trình', () => { clearInterval(auto); step = 0; pick.set(0); show(); auto = setInterval(() => { if (!ov.isConnected || step >= 4) { clearInterval(auto); return; } step++; pick.set(step); show(); }, 2600); });
    info = api.note('');
    api.note('Từ hồ sơ DNA, hai tab kế bên cho em tự làm hai việc của giám định viên: tìm cha và so mẫu hiện trường với nghi phạm.');
    STR_SRC(api);
    show();
  }

  const LOCI = ['Vị trí 1', 'Vị trí 2', 'Vị trí 3', 'Vị trí 4', 'Vị trí 5'];
  const KIN = { mother: [[8, 11], [14, 16], [9, 9], [21, 24], [12, 15]], child: [[8, 13], [16, 17], [9, 12], [21, 22], [10, 15]], men: [[[13, 13], [15, 17], [10, 12], [22, 23], [10, 10]], [[9, 13], [17, 18], [11, 12], [20, 24], [10, 14]], [[10, 12], [16, 17], [12, 13], [22, 25], [11, 13]]] };
  const CRIME = { scene: [[9, 12], [15, 15], [10, 13], [20, 22], [11, 14]], sus: [[[9, 12], [15, 16], [10, 13], [20, 22], [11, 14]], [[9, 12], [15, 15], [10, 13], [20, 22], [11, 14]], [[8, 12], [15, 15], [10, 11], [21, 22], [11, 14]]] };
  // con có thể là con của mẹ m và người cha f ở một vị trí hay không
  const fits = (c, m, f) => (m.includes(c[0]) && f.includes(c[1])) || (m.includes(c[1]) && f.includes(c[0]));
  function profile(api, tab) {
    const kin = tab === 'kin', small = window.innerHeight <= 480, PD = small ? 'padding:0 7px' : 'padding:2px 8px';   // màn hình thấp (điện thoại nằm ngang): bảng gọn hơn để chừa chỗ cho hình
    api.view({ pos: [0, 1.0, 16], target: [0, 0.4, 0], min: 3, max: 40 });
    let locus = 0, g = null, info;
    const cols = kin ? [['Mẹ', KIN.mother], ['Con', KIN.child], ['Ông A', KIN.men[0]], ['Ông B', KIN.men[1]], ['Ông C', KIN.men[2]]] : [['Mẫu ở hiện trường', CRIME.scene], ['Nghi phạm 1', CRIME.sus[0]], ['Nghi phạm 2', CRIME.sus[1]], ['Nghi phạm 3', CRIME.sus[2]]];
    const ov = api.overlay('', 'hs-ov'); Object.assign(ov.style, { position: 'absolute', left: '14px', top: small ? '102px' : '108px', background: 'rgba(15,23,42,.9)', borderRadius: '12px', padding: small ? '4px 8px' : '8px 10px', color: '#E2E8F0', fontSize: small ? '11px' : '12.5px', lineHeight: small ? '1.25' : '', fontWeight: '700', zIndex: 2, maxWidth: '62%' });
    function table() {
      ov.innerHTML = `<table style="border-collapse:collapse"><tr><th style="${PD};text-align:left">Hồ sơ DNA</th>${cols.map(c => `<th style="${PD}">${c[0]}</th>`).join('')}${kin ? '<th style="${PD};color:#FDBA74">Allele từ cha</th>' : ''}</tr>` + LOCI.map((L, i) => `<tr data-i="${i}" style="cursor:pointer;background:${i === locus ? 'rgba(56,189,248,.25)' : 'transparent'}"><td style="${PD}">${L}</td>${cols.map(c => `<td style="${PD};text-align:center">${c[1][i].join(', ')}</td>`).join('')}${kin ? `<td style="${PD};text-align:center;color:#FDBA74">${asg[i] ? asg[i].f : '?'}</td>` : ''}</tr>`).join('') + '</table><div style="font-weight:600;opacity:.85;margin-top:3px">' + (kin ? 'Chạm vào một dòng, rồi kéo từng allele của con về phía «Mẹ» hoặc «Cha».' : 'Chạm vào một dòng để xem hai allele của vị trí đó ở mẫu hiện trường.') + '</div>';
      ov.querySelectorAll('tr[data-i]').forEach(tr => { tr.onclick = () => { locus = +tr.dataset.i; table(); draw(); }; });
    }
    const asg = {};   // (bài «Tìm cha») vị trí → { m: allele đến từ mẹ, f: allele đến từ cha }
    function row(n, col, text, y) {
      const r = api.group(g, [0, y, 0]), U = 0.3, x0 = -(n * U) / 2;
      api.box(0.9, 0.34, 0.3, 0x94A3B8, [x0 - 0.5, 0, 0], r); api.box(0.9, 0.34, 0.3, 0x94A3B8, [x0 + n * U + 0.5, 0, 0], r);
      for (let i = 0; i < n; i++) api.box(U - 0.05, 0.46, 0.36, api.mat(col, { roughness: 0.4 }), [x0 + (i + 0.5) * U, 0, 0], r);
      const sp = api.textSprite(text, { size: 44, h: 0.38, color: '#E2E8F0', parent: r }); sp.position.set(0, 0.52, 0);
      api.hitbox(n * U + 2.2, 0.98, 0.9, [0, 0.14, 0], r);   // vùng chạm vô hình cao hơn dãy khối, cho dễ kéo bằng ngón tay
      return r;
    }
    function draw() {
      if (g) { g.visible = false; api.root.remove(g); g.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.map && o.material.map.dispose(); }); }   // ẩn trước khi gỡ: vật kéo cũ không còn bắt được con trỏ
      const a = (kin ? KIN.child : CRIME.scene)[locus];
      if (!kin) { g = strBlocks(api, a[0], a[1], -2.2); return; }
      g = api.group(); const mo = KIN.mother[locus], done = asg[locus];
      [[-4.3, 'MẸ: ' + mo.join(', '), 0x38BDF8], [4.3, 'CHA: ' + (done ? 'phải có ' + done.f : '?'), 0xFB923C]].forEach(([x, t, c]) => { const z = api.box(3.3, 2.6, 0.1, api.mat(c, { opacity: 0.16, depthWrite: false }), [x, -2.25, -0.3], g); z.userData.noPick = true; const sp = api.textSprite(t, { size: 46, h: 0.46, color: '#F8FAFC', parent: g }); sp.position.set(x, -0.66, 0); });
      a.forEach((n, k) => {
        const mine = done && (k === done.mk ? 'm' : 'f'), r = row(n, mine === 'm' ? 0x38BDF8 : mine === 'f' ? 0xFB923C : 0xCBD5E1, 'Allele ' + n + (mine ? (mine === 'm' ? ' · từ mẹ' : ' · từ cha') : ''), -1.75 - k * 1.05);
        r.position.x = mine === 'm' ? -4.3 : mine === 'f' ? 4.3 : 0;
        if (!done) api.draggable(r, { tapSelect: false, move(p) { r.position.x = Math.max(-5.3, Math.min(5.3, p.x)); }, end() { drop(k, r.position.x, r); } });
      });
    }
    function drop(k, x, r) {
      const a = KIN.child[locus], mo = KIN.mother[locus], n = a[k], other = a[1 - k];
      if (Math.abs(x) < 2) { r.position.x = 0; return; }
      const toM = x < 0, mAllele = toM ? n : other, fAllele = toM ? other : n;
      if (!mo.includes(mAllele)) { r.position.x = 0; api.beep(220, 0.15, 'square', 0.05); info.set(toM ? `❌ Mẹ mang ${mo.join(' và ')}, không có allele <b>${n}</b>: allele này không thể đến từ mẹ. Em kéo lại nhé.` : `❌ Nếu allele ${n} đến từ cha thì allele <b>${other}</b> phải đến từ mẹ, nhưng mẹ chỉ mang ${mo.join(' và ')}. Em kéo lại nhé.`); return; }
      asg[locus] = { mk: toM ? k : 1 - k, m: mAllele, f: fAllele }; api.beep(784, 0.15, 'sine', 0.1);
      const left = LOCI.map((_, i) => i).filter(i => !asg[i]);
      info.set(`✅ Ở ${LOCI[locus].toLowerCase()}: allele <b>${mAllele}</b> đến từ mẹ, vậy allele <b>${fAllele}</b> phải đến từ cha. ${left.length ? 'Còn ' + left.length + ' vị trí chưa xét: chạm vào dòng khác trong bảng.' : 'Em đã xét đủ 5 vị trí: người cha phải mang lần lượt các allele ' + LOCI.map((_, i) => asg[i].f).join(', ') + '. So với ba người đàn ông rồi chọn câu trả lời.'}`);
      table(); draw();
    }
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
    api.note(kin ? '<b>Bài tập:</b> bảng bên trái ghi hồ sơ DNA ở 5 vị trí STR của mẹ, con và ba người đàn ông. Ở mỗi vị trí, con nhận <b>một allele từ mẹ và một allele từ cha</b>. Cách làm: chạm vào từng dòng của bảng, rồi <b>kéo mỗi allele của con</b> (hai dãy khối bên dưới) về phía «Mẹ» hoặc phía «Cha»; cột «Allele từ cha» sẽ cho biết người cha phải mang allele nào. Ai có thể là cha?' : '<b>Bài tập:</b> bảng bên trái ghi hồ sơ DNA ở 5 vị trí STR của mẫu thu tại hiện trường và của ba nghi phạm. Mẫu hiện trường là của ai?');
    (kin ? ['Ông A', 'Ông B', 'Ông C'] : ['Nghi phạm 1', 'Nghi phạm 2', 'Nghi phạm 3']).forEach((t, k) => api.button(t, () => answer(k), k ? 'ghost' : ''));
    info = api.note('Chọn một người rồi xem giải thích.');
    api.note('⚠️ Số liệu trong bảng do Nhà Láp đặt ra để luyện tập. Hồ sơ DNA thật dùng nhiều vị trí hơn: trang của NIJ ghi 13 vị trí lõi trong cơ sở dữ liệu CODIS của Hoa Kỳ, hồ sơ mẫu trên trang của NIST có 24 chỉ thị.');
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
