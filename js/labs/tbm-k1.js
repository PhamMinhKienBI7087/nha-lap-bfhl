// Phòng mô hình Lab Tế bào học · Khu 1 «Các cấp độ tổ chức sống»
//   TBM11 · 1.1 Thu phóng các cấp độ tổ chức sống
//   TBM12 · 1.2 Đặc điểm chung của các cấp độ tổ chức sống: hệ mở, tự điều chỉnh
// Gói này chỉ nạp khi học sinh mở một trong hai mô hình (js/labs/manifest.js). Hình do Nhà Láp tự dựng bằng mã; nguồn của từng con số ghi ngay tại chỗ dùng
// và ghi đầy đủ trong sổ nguồn của Project («Nguồn tham khảo Nhà Láp – Phòng mô hình Lab Tế bào học – Khu 1»).
(function () {
  'use strict';
  const M = NL.mhKit, K = M.K;
  const D2R = Math.PI / 180;
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };   // 0 → 1 mượt khi x đi từ a tới b

  // =====================================================================================================
  // TRÁI ĐẤT (cấp sinh quyển). Đơn vị dựng: 1 = 1.000 km.
  // Bán kính trung bình theo thể tích 6.371 km (NASA, Earth Fact Sheet). Đường bờ: Natural Earth 1:110 triệu (tệp dữ liệu hsd-earth.js).
  // Màu đất liền tô đều một màu, KHÔNG thể hiện thảm thực vật; Nam Cực và Greenland tô trắng vì phủ băng.
  // =====================================================================================================
  const EARTH_R = 6.371, SITE = { lon: 105.5, lat: 20.5 };   // chỗ cắm mốc: miền Bắc Việt Nam (vị trí minh hoạ cho «một cánh rừng»)
  const LAND = 0x5E8F4E, LAND_RGB = M.hex3(LAND);
  // (kinh độ, vĩ độ) → điểm trên mặt cầu của THREE.SphereGeometry phủ tranh equirectangular
  function ll2xyz(T, lon, lat, r) { const phi = (lon + 180) * D2R, th = (90 - lat) * D2R; return new T.Vector3(-Math.cos(phi) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(phi) * Math.sin(th) * r); }
  function earthRings() {
    const E = K.data.earth, q = E.q;
    return E.rings.map(s => { const hole = s[0] === 'h', a = (hole ? s.slice(1) : s).split(',').map(Number), pts = []; let x = a[0], y = a[1]; pts.push([x / q, y / q]); for (let i = 2; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; pts.push([x / q, y / q]); } return { hole, pts }; });
  }
  const inRing = (pts, lo, la) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > la) !== (b[1] > la) && lo < (b[0] - a[0]) * (la - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  function earthTexture(api) {
    const rings = earthRings(), W = 2048, H = 1024;
    return M.canvasTex(api, W, H, (x, w, h) => {
      const X = lo => (lo + 180) / 360 * w, Y = la => (90 - la) / 180 * h;
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1C4E86'); g.addColorStop(0.5, '#2368A6'); g.addColorStop(1, '#1C4E86'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const path = r => { x.beginPath(); r.pts.forEach((p, i) => (i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1])))); x.closePath(); };
      const ice = r => inRing(r.pts, -40, 72) || r.pts.every(p => p[1] < -60);   // Greenland, Nam Cực
      x.lineJoin = 'round';
      rings.filter(r => !r.hole).forEach(r => { path(r); const c = ice(r) ? '#EEF3F6' : '#5E8F4E'; x.fillStyle = c; x.fill(); x.strokeStyle = c; x.lineWidth = 1.2; x.stroke(); });
      rings.filter(r => r.hole).forEach(r => { path(r); x.fillStyle = '#2368A6'; x.fill(); });
      x.fillStyle = '#EEF3F6'; x.fillRect(0, Y(-85.5), w, h - Y(-85.5));   // dữ liệu dừng ở 85,6° Nam; phần còn lại tới cực Nam là băng của lục địa Nam Cực
    });
  }
  function buildEarth(api, g) {
    const T = api.T;
    const ball = api.mesh(new T.SphereGeometry(EARTH_R, 96, 64), new T.MeshStandardMaterial({ map: earthTexture(api), roughness: 0.85, metalness: 0, transparent: true }), null, g);
    ball.userData.noPick = true;
    // quầng khí quyển mỏng (vẽ cho dễ nhìn, không theo tỉ lệ)
    const air = api.mesh(new T.SphereGeometry(EARTH_R * 1.018, 64, 48), new T.MeshBasicMaterial({ color: 0x8CC8FF, transparent: true, opacity: 0.16, side: T.BackSide, depthWrite: false }), null, g); air.userData.noPick = true;
    const p = ll2xyz(T, SITE.lon, SITE.lat, EARTH_R), pin = api.group(g); pin.position.copy(p); pin.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p.clone().normalize());
    const ring = api.mesh(new T.TorusGeometry(0.16, 0.022, 8, 40), new T.MeshBasicMaterial({ color: 0xFFE066, transparent: true }), null, pin); ring.rotation.x = Math.PI / 2; ring.position.y = 0.01; ring.userData.noPick = true;
    const labels = [api.label('Khu rừng ta sẽ phóng vào', pin, { off: [0, 0.75, 0], color: '#F59E0B' }), api.label('Đại dương', [0, 0, 0], { parent: (() => { const o = api.group(g); o.position.copy(ll2xyz(T, 88, -8, EARTH_R)); return o; })(), cls: 'plain' }), api.label('Đất liền', [0, 0, 0], { parent: (() => { const o = api.group(g); o.position.copy(ll2xyz(T, 100, 42, EARTH_R)); return o; })(), cls: 'plain' })];
    // vòng đánh dấu giữ nguyên cỡ trên màn hình khi phóng vào, rồi mờ hẳn khi đã vào gần
    let zk = 1; ring.material.userData.dim = 1;
    return { labels, place(dz) { const V = Math.pow(10, Math.log10(2.05e7) - dz * (Math.log10(2.05e7) - Math.log10(950))); zk = V / 2.05e7; const d = 1 - sstep(0.12, 0.3, dz); if (Math.abs(d - ring.material.userData.dim) < 0.02) return false; ring.material.userData.dim = d; return true; }, tick(dt, t) { ring.scale.setScalar(zk * (1 + 0.18 * Math.sin(t * 3))); } };
  }
  // Hướng quả cầu để mặt đất ở chỗ cắm mốc nằm ngang (pháp tuyến hướng lên trên), trùng với mặt đất của khu rừng sẽ hiện ra ở đó.
  // Ở cấp sinh quyển cả sân khấu được nghiêng gần 80° (elev) nên chỗ cắm mốc vẫn quay về phía người xem và hướng bắc vẫn ở phía trên.
  function earthRot(T) { const p = ll2xyz(T, SITE.lon, SITE.lat, 1), a = Math.atan2(p.x, p.z); return [SITE.lat * D2R - Math.PI / 2, -a, 0]; }

  // =====================================================================================================
  // KHU RỪNG (dùng cho ba cấp: hệ sinh thái, quần xã, quần thể; và làm sa bàn cho mô hình 1.2). Đơn vị dựng: 1 = 1 m.
  // Khu rừng là cảnh MINH HOẠ do Nhà Láp dựng: địa hình, chiều cao cây, số cây, số hươu không phải số đo của một khu rừng có thật.
  // Cách hươu sao phân bố: con đực đi lẻ phần lớn năm, con cái và con non đi thành nhóm 2–3 con (Animal Diversity Web, trang Cervus nippon, dẫn Nowak 1991).
  // =====================================================================================================
  const FOREST = { R: 4400, near: 190, clear: [-40, 20, 78], deer: [-40, 20] };
  function forestGround() {
    const n1 = M.noise3(11), n2 = M.noise3(23);
    const sx = z => 175 + 80 * Math.sin(z / 190) + 34 * Math.sin(z / 67 + 1.3);            // đường đi của con suối (chạy dọc trục z)
    const hRaw = (x, z) => 34 * M.fbm(n1, x / 520, 0.3, z / 520, 3) + 5 * M.fbm(n2, x / 110, 1.7, z / 110, 2);
    const hc = hRaw(FOREST.clear[0], FOREST.clear[1]);
    const h = (x, z) => {
      let y = hRaw(x, z); const d = Math.abs(x - sx(z)); y -= 9 * Math.exp(-(d / 34) * (d / 34));
      const dc = Math.hypot(x - FOREST.clear[0], z - FOREST.clear[1]), k = Math.max(0, Math.min(1, 1 - (dc - 45) / 90)); const s = k * k * (3 - 2 * k);
      return y * (1 - s) + hc * s;
    };
    return { h, sx, dClear: (x, z) => Math.hypot(x - FOREST.clear[0], z - FOREST.clear[1]), dStream: (x, z) => Math.abs(x - sx(z)) };
  }
  // lưới mặt đất mau ở giữa (ô khoảng 7 m), thưa dần ra xa (tới 4,4 km) để cảnh kéo dài tới chân trời mà không tốn nhiều tam giác
  function warpGrid(T, R, seg) {
    const geo = new T.PlaneGeometry(2, 2, seg, seg); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, w = u => R * (0.125 * u + 0.875 * u * u * u * u * u);
    for (let i = 0; i < p.count; i++) { p.setX(i, w(p.getX(i))); p.setZ(i, w(p.getZ(i))); }
    return geo;
  }
  function buildForest(api, g, o = {}) {
    const T = api.T, G = forestGround(), R = FOREST.R, rnd = api.rand(7), F = { G, g };
    const flat = (c, x) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.9, metalness: 0, flatShading: true, transparent: true }, x || {}));
    // ----- mặt đất -----
    const geo = warpGrid(T, R, 100), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, G.h(p.getX(i), p.getZ(i)));
    const cGrass = M.hex3(0x86BA5A), cFloor = M.hex3(0x4E7639), cSoil = M.hex3(0x8C6D48), nC = M.noise3(5);
    M.paint(api, geo, (x, y, z) => {
      const ds = G.dStream(x, z), dc = G.dClear(x, z), rr = Math.hypot(x, z);
      let c = M.mix3(cFloor, cGrass, 1 - sstep(70, 110, dc));
      c = M.mix3(c, cSoil, (1 - sstep(8, 20, ds)) * 0.85);
      const v = 0.93 + 0.14 * nC(x / 35, 0, z / 35); c = [c[0] * v, c[1] * v, c[2] * v];
      const e = sstep(R * 0.45, R * 0.8, rr); c = M.mix3(c, LAND_RGB, e); return [c[0], c[1], c[2], 1 - sstep(R * 0.6, R * 0.95, rr)];   // rìa cảnh trong suốt dần để hoà vào mặt đất của Trái Đất
    });
    geo.computeVertexNormals();
    const ground = api.mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, transparent: true }), null, g); ground.userData.noPick = true; F.ground = ground;
    // ----- tán rừng nhìn từ xa: một tấm lồi lõm phủ lên rừng; quanh bãi trống và dọc suối thì nhường chỗ cho từng cây dựng riêng -----
    { const cg = warpGrid(T, R, 72), q = cg.attributes.position, nA = M.noise3(41), nB = M.noise3(43), gA = M.hex3(0x3F7D3A), gB = M.hex3(0x5A9A48), gC = M.hex3(0x2F6B35);
      const mask = (x, z) => sstep(150, 178, G.dClear(x, z)) * sstep(20, 40, G.dStream(x, z)) * (1 - sstep(R * 0.5, R * 0.82, Math.hypot(x, z)));
      for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), m = mask(x, z), cell = 6 + Math.hypot(x, z) / 60; q.setY(i, G.h(x, z) + (m < 0.02 ? -4 : m * (19 + 7 * nA(x / cell, 3.1, z / cell) + 4 * nB(x / 37, 0.7, z / 37)))); }
      M.paint(api, cg, (x, y, z) => { const t = nA(x / 23, 9.2, z / 23) * 0.5 + 0.5, c = M.mix3(M.mix3(gC, gA, Math.min(1, t * 2)), gB, Math.max(0, t * 2 - 1)); const rr = Math.hypot(x, z), c2 = M.mix3(c, LAND_RGB, sstep(R * 0.45, R * 0.8, rr)); return [c2[0], c2[1], c2[2], 1 - sstep(R * 0.6, R * 0.95, rr)]; });
      cg.computeVertexNormals();
      F.blanket = api.mesh(cg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, flatShading: true, transparent: true }), null, g); F.blanket.userData.noPick = true; }
    // ----- suối -----
    { const pos = [], idx = []; let k = 0; for (let z = -R * 0.8; z <= R * 0.8; z += 16, k++) { const x = G.sx(z), w = 5.2 + 1.6 * Math.sin(z / 40), y = G.h(x, z) + 0.45; pos.push(x - w, y, z, x + w, y, z); if (k) { const a = (k - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setIndex(idx); sg.computeVertexNormals();
      F.water = api.mesh(sg, new T.MeshStandardMaterial({ color: 0x4FA8E0, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.94 }), null, g); F.water.userData.noPick = true; }
    // ----- từng cây dựng riêng: vành rừng quanh bãi trống và hai bờ suối -----
    const spots = [];
    for (let i = 0; i < 9000 && spots.length < 500; i++) { const a = rnd() * Math.PI * 2, rr = 84 + Math.pow(rnd(), 0.8) * 112, x = FOREST.clear[0] + Math.cos(a) * rr, z = FOREST.clear[1] + Math.sin(a) * rr; if (G.dStream(x, z) < 9) continue; spots.push([x, z]); }
    for (let i = 0; i < 9000 && spots.length < 720; i++) { const z = -620 + rnd() * 1240, side = rnd() < 0.5 ? -1 : 1, x = G.sx(z) + side * (9 + rnd() * 34); if (G.dClear(x, z) < 84) continue; spots.push([x, z]); }
    // tán cây: khối đa diện bóp méo nhẹ. Cây quanh bãi trống (gần người xem) dùng khối 80 mặt, cây dọc suối ở xa dùng khối 32 mặt.
    const mkCan = c => { const q = c.attributes.position, n = M.noise3(3); for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), d = 1 + 0.22 * n(x * 1.7 + 5, y * 1.7, z * 1.7); q.setXYZ(i, x * d, y * d * 0.78 + 0.1, z * d); } c.computeVertexNormals(); return c; };
    const canGeo = mkCan(new T.IcosahedronGeometry(1, 1)), canLo = mkCan(new T.OctahedronGeometry(1, 1));
    const greens = [0x3F7D3A, 0x4C8F42, 0x2F6B35, 0x5A9A48, 0x487F2E].map(c => new T.Color(c));
    const isNear = spots.map(([x, z]) => G.dClear(x, z) < 215), nNear = isNear.filter(Boolean).length, canM = flat(0xFFFFFF);
    const can = new T.InstancedMesh(canGeo, canM, Math.max(1, nNear)), canF = new T.InstancedMesh(canLo, canM, Math.max(1, spots.length - nNear)), trunk = new T.InstancedMesh(new T.CylinderGeometry(0.32, 0.5, 1, 5, 1, true), flat(0x6B4A2E), spots.length), m4 = new T.Matrix4(), q4 = new T.Quaternion(), s3 = new T.Vector3(), p3 = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    let kN = 0, kF = 0;
    spots.forEach(([x, z], i) => {
      const H = 17 + rnd() * 13, cr = 5 + rnd() * 3.6, y = G.h(x, z);
      trunk.setMatrixAt(i, m4.compose(p3.set(x, y + H * 0.35, z), q4.identity(), s3.set(0.8 + H / 40, H * 0.7, 0.8 + H / 40)));
      const c = isNear[i] ? can : canF, k = isNear[i] ? kN++ : kF++;
      c.setMatrixAt(k, m4.compose(p3.set(x, y + H * 0.78, z), q4.setFromAxisAngle(up, rnd() * 6.28), s3.set(cr, cr * (0.85 + rnd() * 0.4), cr))); c.setColorAt(k, greens[(rnd() * greens.length) | 0]);
    });
    [can, canF, trunk].forEach(m => { m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; m.userData.noPick = true; g.add(m); }); can.instanceColor.needsUpdate = true; if (canF.instanceColor) canF.instanceColor.needsUpdate = true;
    F.canopy = can; F.trunks = trunk;
    // ----- cỏ và bụi thấp ở bãi trống, đá bên suối -----
    { const N = 2600, gr = new T.InstancedMesh(new T.ConeGeometry(0.06, 0.42, 3, 1, true), flat(0x9BCB68, { side: T.DoubleSide }), N); let k = 0;
      for (let i = 0; i < 9000 && k < N; i++) { const a = rnd() * 6.283, rr = Math.pow(rnd(), 0.7) * 82, x = FOREST.clear[0] + Math.cos(a) * rr, z = FOREST.clear[1] + Math.sin(a) * rr; gr.setMatrixAt(k++, m4.compose(p3.set(x, G.h(x, z) + 0.16, z), q4.setFromAxisAngle(up, rnd() * 6.28), s3.set(1 + rnd(), 0.6 + rnd() * 0.9, 1 + rnd()))); }
      gr.count = k; gr.instanceMatrix.needsUpdate = true; gr.frustumCulled = false; gr.userData.noPick = true; g.add(gr); F.grass = gr;
      const bs = new T.InstancedMesh(canGeo, flat(0x6FA64A), 70); for (let i = 0; i < 70; i++) { const a = rnd() * 6.283, rr = 30 + rnd() * 52, x = FOREST.clear[0] + Math.cos(a) * rr, z = FOREST.clear[1] + Math.sin(a) * rr, r = 0.5 + rnd() * 0.8; bs.setMatrixAt(i, m4.compose(p3.set(x, G.h(x, z) + r * 0.5, z), q4.setFromAxisAngle(up, rnd() * 6.28), s3.set(r * 1.3, r, r * 1.3))); }
      bs.instanceMatrix.needsUpdate = true; bs.frustumCulled = false; bs.userData.noPick = true; g.add(bs); F.bush = bs; }
    F.rocks = api.group(g);
    for (let i = 0; i < 18; i++) { const z = -420 + i * 50 + rnd() * 30, side = rnd() < 0.5 ? -1 : 1, x = G.sx(z) + side * (6.5 + rnd() * 5), r = 1.4 + rnd() * 2.4; const b = M.blob(api, r, flat(0x8E9299), [x, G.h(x, z) + r * 0.35, z], F.rocks, { detail: 1, k: 0.3, seed: 40 + i, scale: [1, 0.7, 1.1] }); b.userData.noPick = true; }
    // ----- thân gỗ mục có nấm (sinh vật phân giải), đặt gần con hươu sẽ phóng vào -----
    { const lx = FOREST.deer[0] + 3.6, lz = FOREST.deer[1] - 2.4, ly = G.h(lx, lz), lg = api.group(g, [lx, ly + 0.2, lz]); lg.rotation.y = 0.5; F.log = lg;
      const bark = api.mesh(new T.CylinderGeometry(0.21, 0.25, 2.6, 9), flat(0x5B4128), null, lg); bark.rotation.z = Math.PI / 2; bark.userData.noPick = true;
      const capM = flat(0xC98A4B), stemM = flat(0xEADFC8);
      [[-0.8, 0.12], [-0.55, -0.1], [-0.1, 0.13], [0.35, -0.08], [0.7, 0.1], [0.95, -0.04]].forEach(([x, z], i) => { const s = 0.7 + (i % 3) * 0.22, st = api.mesh(new T.CylinderGeometry(0.016 * s, 0.022 * s, 0.11 * s, 6), stemM, [x, 0.22 + 0.055 * s, z], lg), cp = api.mesh(new T.SphereGeometry(0.065 * s, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), capM, [x, 0.22 + 0.1 * s, z], lg); st.userData.noPick = cp.userData.noPick = true; });
    }
    // ----- chim (bay lượn trên tán cây) -----
    F.birds = api.group(g); F.birdList = [];
    const wingGeo = (() => { const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.25, 0, 0, -0.25, 1.1, 0.18, -0.1, 0, 0, 0.25, 0, 0, -0.25, -1.1, 0.18, -0.1], 3)); bg.computeVertexNormals(); return bg; })();
    for (let i = 0; i < 7; i++) { const b = api.mesh(wingGeo, new T.MeshStandardMaterial({ color: 0xF4F1E8, side: T.DoubleSide, roughness: 0.8, transparent: true }), null, F.birds); b.userData.noPick = true; F.birdList.push({ m: b, r: 60 + rnd() * 120, a: rnd() * 6.28, y: 46 + rnd() * 18, w: (rnd() < 0.5 ? -1 : 1) * (0.08 + rnd() * 0.06), cx: -30 + rnd() * 80, cz: rnd() * 80 - 20, ph: rnd() * 6 }); }
    // ----- nắng: mặt trời và các tia sáng (tia vẽ minh hoạ) -----
    F.sun = api.group(g);
    { const sm = api.mesh(new T.SphereGeometry(26, 20, 14), new T.MeshBasicMaterial({ color: 0xFFE38A, transparent: true }), [-330, 410, -250], F.sun); sm.userData.noPick = true;
      const rayM = new T.MeshBasicMaterial({ color: 0xFFE38A, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });
      for (let i = 0; i < 5; i++) { const tx = -100 + i * 34, tz = -10 + i * 16, a = new T.Vector3(-330, 410, -250), b = new T.Vector3(tx, G.h(tx, tz) + 2, tz), len = a.distanceTo(b), ray = api.mesh(new T.CylinderGeometry(4, 15, len, 8, 1, true), rayM, null, F.sun); ray.renderOrder = 6; ray.position.copy(a).add(b).multiplyScalar(0.5); ray.quaternion.setFromUnitVectors(up, a.clone().sub(b).normalize()); ray.userData.noPick = true; } }
    F.at = (x, z, dy) => [x, G.h(x, z) + (dy || 0), z];
    // chuyển động dùng chung cho mọi mô hình có khu rừng này: chim lượn vòng, vỗ cánh
    F.tick = (dt, t) => { F.birdList.forEach(b => { b.a += b.w * dt * 1.6; b.m.position.set(b.cx + Math.cos(b.a) * b.r, b.y + 3 * Math.sin(t * 0.7 + b.ph), b.cz + Math.sin(b.a) * b.r); b.m.rotation.y = -b.a - (b.w > 0 ? Math.PI / 2 : -Math.PI / 2); b.m.scale.y = 1 + 2.2 * Math.sin(t * 9 + b.ph); }); };
    return F;
  }

  // =====================================================================================================
  // HƯƠU SAO, Cervus nippon (cấp cơ thể và cấp hệ cơ quan). Đơn vị dựng: 1 = 1 m.
  // Số đo dùng để dựng nằm trong khoảng nguồn nêu (Animal Diversity Web, trang Cervus nippon, dẫn Feldhamer 1980 và Nowak 1991):
  //   đầu và thân dài 0,95–1,8 m; vai cao 0,64–1,09 m; đuôi 7,5–13 cm; gạc (chỉ con đực) dài 30–66 cm, 2–5 nhánh;
  //   lông nâu hạt dẻ đến nâu đỏ, đốm trắng xếp thành hàng trên lưng và sườn, mảng mông trắng.
  // Hình dáng là mô hình do Nhà Láp dựng, không đo từ một con hươu cụ thể. Mạch máu, tim, phổi bên trong là SƠ ĐỒ giản lược của thú nói chung.
  // =====================================================================================================
  const DEER = { heart: [0.27, 0.6, 0.012], coat: 0xA9622E, belly: 0xDDBE93, dark: 0x5C3619, white: 0xF6F0E2, hoof: 0x2B2420, antler: 0xCBB38A };
  function deerCoat(api) {
    return M.canvasTex(api, 256, 512, (x, w, h) => {
      const hx = c => '#' + c.toString(16).padStart(6, '0');
      x.fillStyle = hx(DEER.coat); x.fillRect(0, 0, w, h);
      // bụng sáng màu (quanh u = 0,75), sống lưng sẫm (u = 0,25)
      let g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0.52, 'rgba(221,190,147,0)'); g.addColorStop(0.68, 'rgba(221,190,147,.95)'); g.addColorStop(0.82, 'rgba(221,190,147,.95)'); g.addColorStop(0.98, 'rgba(221,190,147,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0.215, 'rgba(92,54,25,0)'); g.addColorStop(0.25, 'rgba(92,54,25,.9)'); g.addColorStop(0.285, 'rgba(92,54,25,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      // đốm trắng: bốn hàng mỗi bên sườn
      const rnd = api.rand(19); x.fillStyle = hx(DEER.white);
      [0.055, 0.1, 0.145, 0.19].forEach((du, r) => [-1, 1].forEach(sd => { for (let v = 0.13 + (r % 2) * 0.03; v < 0.9; v += 0.062) { x.beginPath(); x.ellipse((0.25 + sd * du) * w + (rnd() - 0.5) * 4, v * h + (rnd() - 0.5) * 7, 4.6 + rnd() * 1.6, 6.5 + rnd() * 2.5, 0, 0, 6.3); x.fill(); } }));
    });
  }
  // o: { stag (có gạc), k (tỉ lệ so với con đực trưởng thành), inner (dựng thêm tim phổi mạch máu), mats, lod }
  function makeDeer(api, parent, o = {}) {
    const T = api.T, g = api.group(parent), k = o.k || 1, body = api.group(g), D = { g, body, mats: {} };
    const std = (c, x) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.82, metalness: 0, transparent: true }, x || {}));
    // o.mats: bộ vật liệu dùng chung (các con trong quần thể); o.lod: hệ số số mặt (0,5 cho các con đứng xa)
    const [coat, fur, belly, dark, white, bone] = o.mats || [std(DEER.coat), std(0xFFFFFF, { map: deerCoat(api) }), std(DEER.belly), std(DEER.hoof), std(DEER.white), std(DEER.antler, { roughness: 0.6 })];
    D.skin = [coat, fur, belly, dark, white, bone];
    const lo = o.lod || 1;
    const vt = (pts, r, m, par, op = {}) => M.vtube(api, pts, r, m, par, lo < 1 ? Object.assign({}, op, { rs: Math.max(5, Math.round((op.rs || 10) * lo)), seg: Math.max(4, Math.round((op.seg || 12) * lo)) }) : op);
    const el = (rx, ry, rz, m, p, par, sg) => M.ellipsoid(api, rx, ry, rz, m, p, par, Math.max(6, Math.round((sg || 24) * lo)), lo < 1 ? 6 : 0);
    const np = m => { m.userData.noPick = true; return m; };
    // thân (ống dẹt hai bên), cổ, mõm
    np(vt([[-0.7, 0.74, 0], [-0.58, 0.73, 0], [-0.4, 0.71, 0], [-0.1, 0.69, 0], [0.2, 0.68, 0], [0.4, 0.7, 0], [0.5, 0.76, 0]], [0.06, 0.135, 0.15, 0.15, 0.16, 0.14, 0.1], fur, body, { rs: 20, seg: 40, flat: 1.28, bulge: 0.5 }));
    np(vt([[0.43, 0.77, 0], [0.55, 0.95, 0], [0.64, 1.11, 0], [0.7, 1.23, 0]], [0.135, 0.108, 0.09, 0.08], coat, body, { rs: 14, seg: 18, flat: 1.15 }));
    const head = api.group(body, [0.755, 1.29, 0]); head.rotation.z = -0.38;
    np(el(0.115, 0.082, 0.07, coat, [0, 0, 0], head, 18));
    np(vt([[0.05, -0.005, 0], [0.16, -0.012, 0], [0.245, -0.02, 0]], [0.068, 0.05, 0.034], coat, head, { rs: 12, seg: 10, flat: 0.9 }));
    np(el(0.026, 0.022, 0.028, dark, [0.262, -0.018, 0], head, 10));
    [-1, 1].forEach(s => {
      np(el(0.014, 0.014, 0.008, dark, [0.055, 0.03, s * 0.064], head, 8));
      const ear = np(el(0.034, 0.095, 0.014, coat, [-0.08, 0.105, s * 0.085], head, 10)); ear.rotation.set(s * 0.6, 0, 0.5);
      np(el(0.02, 0.07, 0.007, belly, [-0.077, 0.105, s * 0.094], head, 8)).rotation.set(s * 0.6, 0, 0.5);
      // chân trước, chân sau, móng
      np(vt([[0.33, 0.62, s * 0.105], [0.34, 0.47, s * 0.108], [0.355, 0.27, s * 0.105], [0.345, 0.07, s * 0.105], [0.36, 0.03, s * 0.105]], [0.078, 0.055, 0.034, 0.025, 0.03], coat, body, { rs: 10, seg: 20 }));
      np(vt([[-0.5, 0.67, s * 0.1], [-0.42, 0.5, s * 0.118], [-0.565, 0.33, s * 0.115], [-0.525, 0.08, s * 0.115], [-0.505, 0.03, s * 0.115]], [0.115, 0.078, 0.04, 0.026, 0.03], coat, body, { rs: 10, seg: 20 }));
      [[0.372, 0.105], [-0.492, 0.115]].forEach(([x, z]) => np(api.mesh(new T.CylinderGeometry(0.024, 0.036, 0.05, 8), dark, [x, 0.025, s * z], body)));
      if (o.stag) {   // gạc: thân gạc và ba nhánh (mỗi gạc 4 đầu nhọn)
        const a = (pts, r) => np(vt(pts.map(p => [p[0], p[1], s * p[2]]), r, bone, head, { rs: 7, seg: 14, bulge: 1.5 }));
        a([[-0.03, 0.07, 0.045], [-0.1, 0.22, 0.11], [-0.24, 0.36, 0.17], [-0.36, 0.47, 0.15]], [0.02, 0.017, 0.013, 0.004]);
        a([[-0.035, 0.1, 0.055], [0.04, 0.2, 0.08], [0.09, 0.27, 0.075]], [0.013, 0.01, 0.003]);
        a([[-0.17, 0.29, 0.14], [-0.12, 0.4, 0.19], [-0.1, 0.47, 0.19]], [0.012, 0.009, 0.003]);
        a([[-0.3, 0.42, 0.16], [-0.38, 0.45, 0.09], [-0.43, 0.5, 0.06]], [0.01, 0.008, 0.003]);
      }
    });
    np(el(0.03, 0.115, 0.118, white, [-0.715, 0.7, 0], body, 14));     // mảng mông trắng
    np(el(0.03, 0.06, 0.032, coat, [-0.752, 0.73, 0], body, 10));      // đuôi ngắn
    // ----- tim, phổi, mạch máu (sơ đồ): chỉ dựng cho con hươu dùng ở cấp cơ thể và hệ cơ quan -----
    if (o.inner) {
      const inn = api.group(g); D.inner = inn;
      const red = new T.MeshStandardMaterial({ color: 0xE5483F, roughness: 0.5, transparent: true }), blue = new T.MeshStandardMaterial({ color: 0x4A6FE0, roughness: 0.5, transparent: true }), lungM = new T.MeshStandardMaterial({ color: 0xF3A6B0, roughness: 0.7, transparent: true, opacity: 0.55, depthWrite: false });
      D.innerMats = [red, blue, lungM];
      const H = DEER.heart, tb = (pts, r, m) => np(vt(pts, r, m, inn, { rs: 8, seg: Math.max(10, pts.length * 7), bulge: 0.2 }));
      // động mạch chủ: rời tim, vòng lên rồi chạy dọc dưới cột sống ra phía sau, chia nhánh xuống hai chân sau
      tb([[H[0] + 0.01, H[1] + 0.04, 0], [0.27, 0.72, 0], [0.2, 0.79, 0], [-0.1, 0.79, 0], [-0.44, 0.785, 0]], [0.022, 0.022, 0.02, 0.016, 0.012], red);
      D.artery = tb([[0.26, 0.75, 0.03], [0.44, 0.84, 0.035], [0.56, 1.0, 0.04], [0.66, 1.18, 0.04], [0.75, 1.28, 0.04]], [0.011, 0.01, 0.009, 0.008, 0.006], red);
      tb([[0.26, 0.75, -0.03], [0.44, 0.84, -0.035], [0.56, 1.0, -0.04], [0.66, 1.18, -0.04], [0.75, 1.28, -0.04]], [0.011, 0.01, 0.009, 0.008, 0.006], red);
      [-1, 1].forEach(s => {
        tb([[-0.44, 0.785, 0], [-0.5, 0.67, s * 0.09], [-0.43, 0.5, s * 0.105], [-0.555, 0.33, s * 0.105], [-0.52, 0.1, s * 0.105]], [0.011, 0.01, 0.008, 0.006, 0.004], red);
        tb([[0.27, 0.74, s * 0.02], [0.33, 0.62, s * 0.09], [0.345, 0.45, s * 0.095], [0.35, 0.27, s * 0.095], [0.345, 0.1, s * 0.095]], [0.009, 0.008, 0.007, 0.005, 0.004], red);
        // tĩnh mạch đi cạnh động mạch, đưa máu về tim
        tb([[-0.5, 0.1, s * 0.125], [-0.54, 0.33, s * 0.125], [-0.41, 0.5, s * 0.128], [-0.48, 0.66, s * 0.11], [-0.42, 0.74, s * 0.02]], [0.004, 0.006, 0.008, 0.01, 0.012], blue);
        tb([[0.365, 0.1, s * 0.115], [0.37, 0.27, s * 0.115], [0.36, 0.45, s * 0.118], [0.345, 0.6, s * 0.1], [0.3, 0.66, s * 0.03]], [0.004, 0.005, 0.007, 0.009, 0.01], blue);
        tb([[0.75, 1.255, s * 0.055], [0.66, 1.15, s * 0.062], [0.565, 0.975, s * 0.062], [0.45, 0.815, s * 0.05], [0.31, 0.68, s * 0.02]], [0.006, 0.008, 0.01, 0.012, 0.013], blue);
        // phổi và mạch phổi
        np(el(0.15, 0.1, 0.05, lungM, [0.17, 0.745, s * 0.075], inn, 16));
        tb([[H[0] - 0.005, H[1] + 0.035, s * 0.012], [0.22, 0.69, s * 0.045], [0.18, 0.73, s * 0.07]], [0.011, 0.009, 0.006], blue);
        tb([[0.12, 0.72, s * 0.07], [0.19, 0.67, s * 0.04], [H[0] - 0.02, H[1] + 0.025, s * 0.02]], [0.006, 0.008, 0.01], red);
      });
      D.vein = tb([[-0.42, 0.74, 0], [-0.1, 0.735, 0.012], [0.14, 0.7, 0.014], [H[0] - 0.015, H[1] + 0.03, 0.01]], [0.013, 0.018, 0.022, 0.024], blue);
      inn.visible = false;
    }
    g.scale.setScalar(k);
    return D;
  }

  // =====================================================================================================
  // TIM (cấp cơ quan). Đơn vị dựng: 1 = 1 cm. Nhìn từ phía trước ngực: bên trái của con vật nằm bên phải màn hình.
  // Hình dáng là tim của thú nói chung (bốn buồng; động mạch chủ, động mạch phổi, tĩnh mạch chủ, tĩnh mạch phổi, mạch vành).
  // KÍCH THƯỚC LÀ MINH HOẠ (tim vẽ cao khoảng 10 cm): chưa có số đo tim của riêng hươu sao. Nhịp đập trong hình cũng là minh hoạ.
  // Cơ quan = nhiều loại mô cùng làm một chức năng; tim là ví dụ của OpenStax Biology 2e, mục 1.2.
  // =====================================================================================================
  const HEART_PROF = [[0, -5.2], [0.55, -5.12], [1.25, -4.7], [2.05, -3.85], [2.8, -2.6], [3.3, -1.1], [3.5, 0.2], [3.4, 1.0], [3.0, 1.6], [2.2, 1.95], [0, 2.05]];
  const heartR = y => { const P = HEART_PROF; for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const a = P[i - 1], b = P[i], t = (y - a[1]) / (b[1] - a[1] || 1); return a[0] + (b[0] - a[0]) * t; } return 0; };
  // điểm trên mặt khối tâm thất: phi = góc quanh trục dọc (0 = phía trước, về phía người xem), y = cao độ
  const heartPt = (phi, y, lift) => { const r = heartR(y) + (lift || 0), sk = y < -0.5 ? 0.17 * (-y - 0.5) : 0; return [Math.sin(phi) * r + sk, y, Math.cos(phi) * r * 0.84]; };
  function buildHeart(api, g) {
    const T = api.T, np = m => { m.userData.noPick = true; return m; };
    const std = (c, x) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.42, metalness: 0.02, transparent: true }, x || {}));
    const myo = std(0xB04A40), atr = std(0x96403E), art = std(0xDB4A3F), vein = std(0x4A6FE0), fat = std(0xE9CB83, { roughness: 0.7 });
    const beat = api.group(g);
    // khối hai tâm thất: mặt tròn xoay, hơi dẹt trước sau, mỏm lệch về bên trái con vật
    const vg = new T.LatheGeometry(HEART_PROF.map(p => new T.Vector2(p[0], p[1])), 56), vp = vg.attributes.position, n = M.noise3(9);
    for (let i = 0; i < vp.count; i++) { const x = vp.getX(i), y = vp.getY(i), z = vp.getZ(i), sk = y < -0.5 ? 0.17 * (-y - 0.5) : 0, b = 1 + 0.025 * n(x * 0.6, y * 0.6, z * 0.6); vp.setXYZ(i, x * b + sk, y, z * 0.84 * b); }
    vg.computeVertexNormals(); np(api.mesh(vg, myo, null, beat));
    // chỗ sẽ phóng vào: một đỉnh có thật của lưới thành tâm thất trái (để khối mô nằm đúng trên mặt thành tim)
    const want = heartPt(0.45, -1.6, 0); let wall = want, best = 1e9;
    for (let i = 0; i < vp.count; i++) { const d = Math.hypot(vp.getX(i) - want[0], vp.getY(i) - want[1], vp.getZ(i) - want[2]); if (d < best) { best = d; wall = [vp.getX(i), vp.getY(i), vp.getZ(i)]; } }
    // rãnh giữa hai tâm thất và rãnh vành có mỡ, mạch vành chạy trong rãnh
    const path = (f, n2) => Array.from({ length: n2 }, (_, i) => f(i / (n2 - 1)));
    const groove = path(t => heartPt(0.35 - 0.75 * t, 1.55 - 6.2 * t, 0.03), 12);
    np(M.vtube(api, groove, 0.2, fat, beat, { rs: 8, seg: 40, flat: 0.45 }));
    np(M.vtube(api, path(t => heartPt(0.35 - 0.75 * t - 0.03, 1.55 - 6.2 * t, 0.13), 12), [0.12, 0.11, 0.1, 0.09, 0.085, 0.08, 0.07, 0.06, 0.05, 0.045, 0.04, 0.03], art, beat, { rs: 8, seg: 40 }));
    np(M.vtube(api, path(t => heartPt(0.35 - 0.75 * t + 0.1, 1.5 - 6.0 * t, 0.12), 12), [0.1, 0.1, 0.09, 0.085, 0.08, 0.07, 0.06, 0.055, 0.05, 0.04, 0.035, 0.03], vein, beat, { rs: 8, seg: 40 }));
    [[0.22, 0.5, 1.1], [0.45, -0.1, -1.0], [0.62, 0.55, 0.9]].forEach(([t0, len, dir]) => { const a0 = 0.35 - 0.75 * t0, y0 = 1.55 - 6.2 * t0; np(M.vtube(api, path(t => heartPt(a0 + dir * (0.12 + 0.5 * t), y0 - 1.5 * t * (0.6 + len), 0.1), 6), [0.07, 0.06, 0.05, 0.04, 0.03, 0.02], art, beat, { rs: 6, seg: 16 })); });
    np(M.vtube(api, path(t => { const a = -1.9 + 3.9 * t; return [Math.sin(a) * 3.15 + 0.05, 1.72 + 0.12 * Math.sin(a * 2), Math.cos(a) * 3.15 * 0.84]; }, 16), 0.27, fat, g, { rs: 8, seg: 60, flat: 0.6 }));
    // tâm nhĩ và tiểu nhĩ
    np(M.blob(api, 1.85, atr, [-1.75, 2.75, -0.1], g, { seed: 4, k: 0.12, scale: [1, 0.85, 1] }));
    np(M.blob(api, 1.75, atr, [1.55, 2.85, -1.0], g, { seed: 6, k: 0.12, scale: [1.05, 0.8, 1] }));
    np(M.blob(api, 0.95, atr, [-2.35, 2.45, 1.55], g, { seed: 8, k: 0.2, scale: [1.1, 0.75, 0.8] }));
    np(M.blob(api, 0.85, atr, [2.55, 2.35, 0.95], g, { seed: 12, k: 0.2, scale: [1.0, 0.7, 0.8] }));
    // mạch máu lớn
    const aorta = np(M.vtube(api, [[0.25, 1.7, 0.15], [0.3, 3.6, 0.1], [0.6, 5.3, -0.3], [1.6, 6.0, -1.2], [2.5, 5.3, -2.0], [2.75, 3.2, -2.5], [2.7, 0.5, -2.75], [2.6, -2.2, -2.9]], [1.12, 1.05, 1.0, 0.98, 0.95, 0.9, 0.86, 0.82], art, g, { rs: 18, seg: 60, bulge: 0.15 }));
    np(M.vtube(api, [[1.0, 5.75, -0.75], [1.15, 7.0, -0.9], [1.1, 8.1, -0.95]], [0.5, 0.46, 0.42], art, g, { rs: 12, seg: 14, bulge: 0.15 }));
    const pulm = np(M.vtube(api, [[-0.75, 1.75, 1.6], [-0.45, 3.1, 1.75], [0.45, 4.15, 1.15], [1.1, 4.35, 0.3]], [0.98, 0.93, 0.88, 0.8], vein, g, { rs: 16, seg: 30, bulge: 0.15 }));
    np(M.vtube(api, [[1.0, 4.35, 0.4], [2.3, 4.45, -0.5], [3.9, 4.35, -1.0]], [0.68, 0.6, 0.55], vein, g, { rs: 12, seg: 16, bulge: 0.15 }));
    np(M.vtube(api, [[0.9, 4.3, 0.3], [-0.6, 4.55, -1.3], [-2.6, 4.45, -1.75], [-3.9, 4.35, -1.7]], [0.66, 0.6, 0.56, 0.52], vein, g, { rs: 12, seg: 18, bulge: 0.15 }));
    const cava = np(M.vtube(api, [[-2.35, 8.0, -0.2], [-2.3, 5.6, -0.1], [-2.1, 3.7, 0.0]], [0.85, 0.85, 0.9], vein, g, { rs: 14, seg: 18, bulge: 0.15 }));
    np(M.vtube(api, [[-1.9, -4.8, -2.4], [-2.2, -1.5, -2.0], [-2.25, 1.6, -1.1], [-2.0, 2.5, -0.6]], [0.9, 0.9, 0.92, 0.95], vein, g, { rs: 14, seg: 24, bulge: 0.15 }));
    [[3.6, 3.3, -1.2], [3.5, 2.5, -1.9], [-0.4, 3.2, -2.9], [0.8, 2.4, -3.1]].forEach(p => np(M.vtube(api, [[1.7, 2.8, -1.4], [(p[0] + 1.7) / 2, (p[1] + 2.8) / 2, (p[2] - 1.4) / 2], p], [0.42, 0.4, 0.36], art, g, { rs: 10, seg: 10, bulge: 0.15 })));
    const L = (t, p, off, o) => api.label(t, p, Object.assign({ parent: g, off, lead: true }, o || {}));
    const labels = [L('Tâm thất trái', heartPt(1.15, -1.4, 0), [2.3, -0.4, 0]), L('Tâm thất phải', heartPt(-0.8, -0.8, 0), [-2.3, -0.5, 0]), L('Tâm nhĩ phải', [-2.6, 2.9, 0.9], [-2.0, 0.5, 0]), L('Tâm nhĩ trái', [2.7, 2.8, 0.3], [2.1, 0.45, 0]),
      L('Động mạch chủ', [1.9, 5.9, -1.4], [2.2, 0.7, 0], { color: '#E5483F' }), L('Động mạch phổi', [-0.5, 3.0, 2.0], [-2.7, 1.7, 0], { color: '#4A6FE0' }), L('Tĩnh mạch chủ', [-2.35, 6.2, -0.1], [-2.2, 0.2, 0], { color: '#4A6FE0' }),
      L('Mạch vành: nuôi chính cơ tim', heartPt(-0.15, -2.6, 0.1), [3.1, -0.75, 0], { color: '#E5483F' }), L('Mỏm tim', [0.85, -5.2, 0], [2.0, -0.1, 0])];
    return { labels, beat, wall, tick(dt, t, dz) { if (dz > 0.25) { beat.scale.set(1, 1, 1); return; }   // phóng vào thành tim thì tim đứng yên để chỗ đang xem không trôi đi
      const ph = (t * 1.1) % 1, s = ph < 0.3 ? 1 - 0.05 * Math.sin(ph / 0.3 * Math.PI) : 1; beat.scale.set(s, 1 - (1 - s) * 0.6, s); } };
  }

  // =====================================================================================================
  // MÔ CƠ TIM (cấp mô) và TẾ BÀO CƠ TIM (cấp tế bào). Đơn vị dựng: 1 = 1 µm.
  // Nguồn của hình dạng: sợi cơ tim phân nhánh, nối đầu với đầu bằng đĩa nối, có vân, thường một nhân ở giữa, nhiều ti thể
  //   (OpenStax Anatomy & Physiology 2e, mục 10.7); tế bào cơ tim NGƯỜI dài khoảng 50–250 µm, đường kính dưới 25 µm, nhân ở giữa,
  //   thường một nhân (Histology Guide, tiêu bản MH 054, Brelje và Sorenson, Đại học Minnesota).
  // Trong hình: tế bào dài khoảng 100 µm, rộng khoảng 20 µm (nằm trong khoảng trên; chưa có số đo riêng của hươu).
  // Màu vẽ theo tiêu bản nhuộm H&E (bào tương hồng, nhân tím) để dễ so với ảnh hiển vi. Vân vẽ cách nhau 2 µm (minh hoạ cho độ dài một đơn vị co cơ).
  // Số tế bào, số mao mạch, chỗ phân nhánh trong hình là minh hoạ.
  // =====================================================================================================
  const CELL = { len: 100, r: 9.5, rows: 21 };
  function striaTex(api, base, band, line) {
    return M.canvasTex(api, 8, 64, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = band; x.fillRect(0, 14, w, 36); x.fillStyle = line; x.fillRect(0, 0, w, 3); x.fillRect(0, 30, w, 3); }, { repeat: [1, 1] });
  }
  function buildTissue(api, g) {
    const T = api.T, rnd = api.rand(31);
    const cellM = new T.MeshStandardMaterial({ color: 0xFFFFFF, map: striaTex(api, '#F4A9B8', '#E98CA1', '#C8607A'), roughness: 0.6, transparent: true, opacity: 0.8 });
    const discM = new T.MeshStandardMaterial({ color: 0x8E3553, roughness: 0.6, transparent: true }), nucM = new T.MeshStandardMaterial({ color: 0x6A4C9C, roughness: 0.5, transparent: true });
    // Nhân nằm giữa tế bào nên bị bào tương che. Hình vẽ mô thường cho thấy nhân «nhìn xuyên qua» màng: lượt vẽ thứ hai này chỉ tô nhân ở những chỗ nó bị che,
    // và chỉ dùng cho lớp tế bào phía trước (nhân của lớp sau vẫn khuất như thật).
    const nucX = new T.MeshStandardMaterial({ color: 0x6A4C9C, roughness: 0.5, transparent: true, opacity: 0.6, depthWrite: false, depthFunc: T.GreaterDepth });
    const capM = new T.MeshStandardMaterial({ color: 0xF27C72, roughness: 0.45, transparent: true, opacity: 0.55, depthWrite: false }), rbcM = new T.MeshStandardMaterial({ color: 0xC92F2F, roughness: 0.5, transparent: true });
    const wav = (x, ph) => 2.4 * Math.sin(x / 58 + ph);
    // Gần 200 tế bào, mỗi tế bào có thân, nhân, đĩa nối: dựng vào hai nhóm tạm (lớp sau, lớp trước) rồi gộp theo vật liệu, để chỉ còn vài lượt vẽ.
    const tmp = [new T.Group(), new T.Group()], nucs = [], forks = [];
    const addCell = (x0, x1, y, z, ph, lay) => {
      const n = 6, pts = [], rad = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; pts.push([x, y + wav(x, ph), z]); rad.push(CELL.r * (i === 0 || i === n ? 0.9 : 1)); }
      M.vtube(api, pts, rad, cellM, tmp[lay], { rs: lay ? 8 : 10, seg: lay ? 6 : 8, bulge: 0.08, vrep: (x1 - x0) / 2 });
      const xm = (x0 + x1) / 2 + (rnd() - 0.5) * 8, at = [xm, y + wav(xm, ph), z]; M.ellipsoid(api, 7.5, 3.1, 3.1, nucM, at, tmp[lay], lay ? 6 : 8, lay ? 4 : 5);
      if (lay === 0) { M.ellipsoid(api, 7.5, 3.1, 3.1, nucX, at, tmp[0], 8, 5); nucs.push(at); }
    };
    const disc = (x, y, z, ph, lay) => { const d = api.mesh(new T.CylinderGeometry(CELL.r * 1.03, CELL.r * 1.03, 1.1, lay ? 8 : 10), discM, [x, y + wav(x, ph), z], tmp[lay]); d.rotation.z = Math.PI / 2; };
    for (let lay = 0; lay < 2; lay++) for (let j = -7; j <= 7; j++) {
      const y = j * CELL.rows, z = -lay * 21 - (j & 1) * 3, ph = j * 1.7 + lay; let x = -330 - rnd() * 90;
      if (lay === 0 && j === 0) x = -250;   // hàng giữa: chừa đúng chỗ cho tế bào sẽ phóng vào (từ −50 tới +50)
      while (x < 300) {
        const len = lay === 0 && j === 0 ? 100 : 82 + rnd() * 46, x1 = x + len, focus = lay === 0 && j === 0 && Math.abs(x + 50) < 1;
        if (!focus) addCell(x + 0.6, x1 - 0.6, y, z, ph, lay);
        disc(x1, y, z, ph, lay);
        // nhánh nối sang hàng bên cạnh
        if (!focus && rnd() < 0.42 && j < 7) {
          const bx = x + len * (0.3 + rnd() * 0.4), y0 = y + wav(bx, ph), y1 = (j + 1) * CELL.rows + wav(bx + 26, (j + 1) * 1.7 + lay), z1 = -lay * 21 - ((j + 1) & 1) * 3;
          M.vtube(api, [[bx, y0 + 4, z], [bx + 12, (y0 + y1) / 2, (z + z1) / 2], [bx + 26, y1 - 4, z1]], [6.2, 5.6, 6.2], cellM, tmp[lay], { rs: 8, seg: 6, vrep: 8, bulge: 0.05 });
          if (lay === 0) forks.push([bx + 12, (y0 + y1) / 2, (z + z1) / 2 + 6]);
        }
        x = x1;
      }
    }
    // thứ tự vẽ: lớp sau trước, lớp trước sau; trong mỗi lớp vẽ nhân và đĩa nối rồi mới tới thân tế bào; cả khối mô vẽ trước tế bào chi tiết nằm giữa (thứ tự âm)
    const ord = base => m => base + (m === cellM ? 1 : m === nucX ? 2 : 0);
    const cells = api.group(g); M.bake(api, tmp[1], cells, { order: ord(-20) }); M.bake(api, tmp[0], cells, { order: ord(-16) });
    // mao mạch chạy giữa các sợi cơ, có hồng cầu bên trong
    const caps = api.group(g), capT = new T.Group(), reds = [], capAt = [];
    [[-1.5, 6.5, 0.3], [2.5, 6.5, 1.1], [-4.5, 5.5, 2.0], [5.5, 6.5, 2.6]].forEach(([jr, zz, ph]) => {
      const y = jr * CELL.rows, pts = []; for (let x = -330; x <= 330; x += 55) pts.push([x, y + wav(x, ph) * 1.6, zz + 6]);
      M.vtube(api, pts, 3.4, capM, capT, { rs: 8, seg: 36 }); capAt.push([y, ph, zz + 6]);
      for (let x = -310; x < 320; x += 26 + rnd() * 18) reds.push({ x, y0: y, ph, z: zz + 6, tilt: (rnd() - 0.5) * 0.5 });
    });
    const rbc = new T.InstancedMesh(new T.CylinderGeometry(2.7, 2.7, 1.5, 8), rbcM, reds.length), m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), p3 = new T.Vector3(), s3 = new T.Vector3(1, 1, 1);
    const putReds = () => { reds.forEach((r, i) => { e4.set(0, 0, Math.PI / 2 + r.tilt); rbc.setMatrixAt(i, m4.compose(p3.set(r.x, r.y0 + wav(r.x, r.ph) * 1.6, r.z), q4.setFromEuler(e4), s3)); }); rbc.instanceMatrix.needsUpdate = true; };
    putReds(); rbc.frustumCulled = false; rbc.userData.noPick = true; rbc.renderOrder = -12; caps.add(rbc);
    M.bake(api, capT, caps, { order: () => -11 });
    // nhãn chỉ vào đúng một vật có thật trong hình: nhân và chỗ phân nhánh gần vị trí mong muốn nhất
    const near = (list, x, y) => list.reduce((b, q) => (Math.hypot(q[0] - x, q[1] - y) < Math.hypot(b[0] - x, b[1] - y) ? q : b), list[0]);
    const nu = near(nucs, 95, -CELL.rows), fk = near(forks, -45, -2.5 * CELL.rows), cp = capAt[1], cx = 60;
    const L = (t, p, off, o) => api.label(t, p, Object.assign({ parent: g, off, lead: true }, o || {}));
    const labels = [L('Tế bào cơ tim (có vân)', [-120, 2 * CELL.rows + wav(-120, 2 * 1.7), 9.5], [-0.6, 1.1, 0]), L('Nhân của một tế bào', [nu[0], nu[1], nu[2] + 9], [1.0, -1.0, 0], { color: '#6A4C9C' }), L('Đĩa nối giữa hai tế bào', [-50, 0, 11], [-1.6, -1.2, 0], { color: '#8E3553' }),
      L('Chỗ phân nhánh', fk, [-1.0, -1.0, 0]), L('Mao mạch có hồng cầu', [cx, cp[0] + wav(cx, cp[1]) * 1.6, cp[2] + 3.4], [1.5, 1.0, 0], { color: '#C92F2F' })];
    // khi phóng vào một tế bào (dz tới 1) thì các tế bào xung quanh mờ bớt để tế bào đang xem nổi lên
    let dimKey = -1; const mats = [cellM, discM, nucM, nucX, capM, rbcM];
    return { labels, place(dz) { const d = 1 - 0.72 * sstep(0.3, 0.85, dz), k = Math.round(d * 40); if (k === dimKey) return false; dimKey = k; mats.forEach(m => { m.userData.dim = d; }); return true; },
      tick(dt) { reds.forEach(r => { r.x += dt * 26; if (r.x > 325) r.x = -325; }); putReds(); } };
  }
  function buildCell(api, g) {
    const T = api.T, rnd = api.rand(77), np = m => { m.userData.noPick = true; return m; }, Rc = CELL.r, half = CELL.len / 2;
    const memM = new T.MeshStandardMaterial({ color: 0xF6B5C2, roughness: 0.5, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide });
    const fibM = new T.MeshStandardMaterial({ color: 0xFFFFFF, map: striaTex(api, '#F2A3B4', '#DC6F8A', '#A9405F'), roughness: 0.55, transparent: true });
    const nucM = new T.MeshStandardMaterial({ color: 0x6A4C9C, roughness: 0.45, transparent: true }), mitoM = new T.MeshStandardMaterial({ color: 0xE9A23B, roughness: 0.5, transparent: true }), discM = new T.MeshStandardMaterial({ color: 0x8E3553, roughness: 0.6, transparent: true });
    np(M.vtube(api, [[-half, 0, 0], [-half * 0.5, 0, 0], [0, 0, 0], [half * 0.5, 0, 0], [half, 0, 0]], [Rc * 0.92, Rc, Rc, Rc, Rc * 0.92], memM, g, { rs: 24, seg: 30, bulge: 0.05 }));
    // tơ cơ: các bó sợi chạy dọc tế bào, có vân; chừa phần giữa cho nhân
    const fib = api.group(g), slots = [];
    [[2.6, 6, 0.3], [5.4, 11, 0], [7.9, 16, 0.2]].forEach(([rr, n, a0]) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; slots.push([Math.cos(a) * rr, Math.sin(a) * rr, rr]); } });
    const WIN = 15;   // «cửa sổ»: ở mặt trước, các bó tơ cơ và ti thể che nhân được bỏ bớt một đoạn để nhìn thấy nhân
    slots.forEach(([y, z, rr]) => {
      const inner = rr < 3, open = inner || (z > 0.5 && Math.abs(y) < 6.2), segs = open ? [[-half + 1.5, -(inner ? 11 : WIN)], [inner ? 11 : WIN, half - 1.5]] : [[-half + 1.5, half - 1.5]];   // bó ở sát trục dừng lại hai bên nhân
      segs.forEach(([a, b]) => np(M.vtube(api, [[a, y, z], [(a + b) / 2, y, z], [b, y, z]], 1.02, fibM, fib, { rs: 8, seg: 4, bulge: 0.1, vrep: (b - a) / 2 })));
    });
    // nhân và hạch nhân
    const nuc = np(M.ellipsoid(api, 8.2, 3.3, 3.3, nucM, [0, 0, 0], g, 20)); np(M.ellipsoid(api, 1.1, 1.1, 1.1, new T.MeshStandardMaterial({ color: 0x3E2A66, transparent: true }), [2.2, 0.6, 2.7], g, 10));
    // ti thể: xếp thành hàng dọc giữa các bó tơ cơ
    const lanes = []; [[4.05, 9, 0.18], [6.7, 14, 0.12], [9.0, 12, 0.3]].forEach(([rr, n, a0]) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; lanes.push([Math.cos(a) * rr, Math.sin(a) * rr]); } });
    const per = 34, mito = new T.InstancedMesh((() => { const c = new T.IcosahedronGeometry(1, 0); c.scale(0.46, 0.95, 0.46); c.computeVertexNormals(); return c; })(), mitoM, lanes.length * per), m4 = new T.Matrix4(), q4 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2), p3 = new T.Vector3(), s3 = new T.Vector3(); let k = 0;
    // ti thể sẽ phóng vào: nằm ở hàng sát mặt trước (z lớn nhất) cho dễ thấy; bỏ các ti thể vẽ gộp ở đúng chỗ đó để nhường cho hình chi tiết
    const L0 = lanes.reduce((b, l, i) => (l[1] > lanes[b][1] ? i : b), 0), X0 = 24;
    lanes.forEach(([y, z], li) => { for (let i = 0; i < per; i++) { const x = -half + 3 + (i + 0.2 + rnd() * 0.5) * (CELL.len - 6) / per, cut = (li === L0 && Math.abs(x - X0) < 1.9) || (z > 0.5 && Math.abs(y) < 6.4 && Math.abs(x) < WIN - 0.5); mito.setMatrixAt(k++, m4.compose(p3.set(x, y, z), q4, cut ? s3.set(0, 0, 0) : s3.set(1, 0.85 + rnd() * 0.5, 1))); } });
    mito.instanceMatrix.needsUpdate = true; mito.frustumCulled = false; mito.userData.noPick = true; g.add(mito);
    // đĩa nối ở hai đầu: dạng bậc thang
    [-1, 1].forEach(s => [[0, Rc * 0.5, 0.96], [1.6, -Rc * 0.45, 0.8]].forEach(([dx, dy, kr]) => { const d = np(api.mesh(new T.CylinderGeometry(Rc * kr, Rc * kr, 0.9, 18, 1, false, 0, Math.PI), discM, [s * (half - dx), 0, 0], g)); d.rotation.set(dy > 0 ? 0 : Math.PI, 0, Math.PI / 2); }));
    const L = (t, p, off, o) => api.label(t, p, Object.assign({ parent: g, off, lead: true }, o || {}));
    const labels = [L('Màng tế bào', [-30, Rc, 0], [-0.9, 1.5, 0]), L('Nhân: một nhân, nằm giữa tế bào', [0, 0.5, 3.3], [0.2, 2.2, 0], { color: '#6A4C9C' }), L('Tơ cơ (có vân)', [30, 7.6, 2.5], [1.2, 1.5, 0], { color: '#C8607A' }), L('Ti thể: rất nhiều, xếp thành hàng', [-22, -6.2, 6.6], [1.2, -1.7, 0], { color: '#D98A1F' }), L('Đĩa nối với tế bào bên cạnh', [half, -2, 0], [-1.3, -1.7, 0], { color: '#8E3553' })];
    let dimKey = -1; const mats = [memM, fibM, nucM, mitoM, discM];
    return { labels, mitoAt: [X0, lanes[L0][0], lanes[L0][1]], place(dz) { const d = 1 - 0.75 * sstep(0.3, 0.85, dz), k = Math.round(d * 40); if (k === dimKey) return false; dimKey = k; mats.forEach(m => { m.userData.dim = d; }); return true; } };
  }

  // =====================================================================================================
  // TI THỂ (cấp bào quan). Đơn vị dựng: 1 = 0,1 µm. Ti thể bổ đôi để thấy bên trong.
  // Nguồn: ti thể có hai lớp màng, màng trong gấp nếp thành mào, chất nền ở trong cùng; chuỗi truyền electron và ATP synthase nằm ở màng trong;
  //   H⁺ được bơm ra khoang giữa hai màng rồi chảy về chất nền qua ATP synthase (OpenStax Biology 2e, mục 7.4, tóm tắt chương 4);
  //   cỡ của ti thể: khoảng 1 µm (OpenStax Biology 2e, hình 4.6). Trong hình: dài 1,8 µm, rộng 0,8 µm; số mào, độ dày màng, số hạt ATP synthase là minh hoạ.
  // =====================================================================================================
  const MITO = { L: 18, R: 4 };
  function buildMito(api, g) {
    const T = api.T, np = m => { m.userData.noPick = true; return m; }, L = MITO.L, R = MITO.R, hl = L / 2 - R;
    const mat = (c, x) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, transparent: true, side: T.DoubleSide }, x || {}));
    const outM = mat(0xE08A2B), inM = mat(0xF3C04F), matrixM = mat(0xFBE6A8, { opacity: 0.32, depthWrite: false }), crM = mat(0xF3C04F), synM = mat(0x5B9BF0), dnaM = mat(0x2F6FD0), riboM = mat(0x9A6B3A);
    // vỏ hình viên nang bổ dọc: chỉ giữ nửa sau (phía xa người xem)
    const capsule = r => { const pr = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI / 2; pr.push(new T.Vector2(Math.cos(a) * r, -hl + Math.sin(a) * r)); } for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; pr.push(new T.Vector2(Math.cos(a) * r, hl + Math.sin(a) * r)); } return pr; };
    const shell = (r, m) => { const s = np(api.mesh(new T.LatheGeometry(capsule(r), 40, Math.PI / 2, Math.PI), m, null, g)); s.rotation.z = Math.PI / 2; return s; };
    shell(R, outM); shell(R - 0.42, inM);
    // mép cắt của hai lớp màng (cho thấy rõ là hai màng, giữa chúng là khoang giữa hai màng)
    const rim = (r, m, w) => { const pts = []; for (let i = 0; i <= 48; i++) { const t = i / 48; let x, y; if (t < 0.25) { const a = Math.PI / 2 + t / 0.25 * Math.PI; x = -hl + Math.cos(a) * r; y = Math.sin(a) * r; } else if (t < 0.5) { x = -hl + (t - 0.25) / 0.25 * 2 * hl; y = -r; } else if (t < 0.75) { const a = -Math.PI / 2 + (t - 0.5) / 0.25 * Math.PI; x = hl + Math.cos(a) * r; y = Math.sin(a) * r; } else { x = hl - (t - 0.75) / 0.25 * 2 * hl; y = r; } pts.push([x, y, 0]); } np(M.vtube(api, pts, w, m, g, { rs: 6, seg: 96, capA: false, capB: false })); };
    rim(R, outM, 0.09); rim(R - 0.42, inM, 0.09);
    // chất nền
    np(api.mesh(new T.CapsuleGeometry(R - 0.5, 2 * hl, 6, 20), matrixM, null, g)).rotation.z = Math.PI / 2;
    // mào: vách mỏng mọc từ màng trong, xen kẽ từ trên xuống và từ dưới lên; mỗi mào là một túi dẹt (hai lớp màng sát nhau)
    const cristae = [], xs = []; for (let x = -hl - 1.2; x <= hl + 1.2; x += 1.75) xs.push(x);
    xs.forEach((x, i) => {
      const up = i % 2 === 0, edge = Math.abs(x) > hl ? Math.sqrt(Math.max(0.2, (R - 0.45) * (R - 0.45) - (Math.abs(x) - hl) * (Math.abs(x) - hl))) : R - 0.45, depth = edge * (1.25 + 0.3 * Math.sin(i * 2.1)), y0 = up ? edge : -edge, y1 = up ? edge - depth : -edge + depth;
      const geo = new T.BoxGeometry(0.34, Math.abs(y1 - y0), edge * 1.55, 1, 6, 8), p = geo.attributes.position;
      for (let v = 0; v < p.count; v++) { const zz = p.getZ(v), yy = p.getY(v) + (y0 + y1) / 2, lim = Math.sqrt(Math.max(0.01, edge * edge - Math.min(edge * edge - 0.01, yy * yy))); p.setZ(v, Math.max(-lim, Math.min(0, zz - edge * 0.775)) ); p.setX(v, p.getX(v) + 0.12 * Math.sin(yy * 1.3 + i)); }
      geo.computeVertexNormals(); np(api.mesh(geo, crM, [x, (y0 + y1) / 2, 0], g)); cristae.push({ x, y0, y1, edge, up });
    });
    // hạt ATP synthase trên mào (đầu tròn quay vào chất nền): ở hai mặt và dọc mép tự do của mào.
    // Hạt sẽ phóng vào nằm ở mép trên của một mào mọc từ dưới lên, nên đầu F₁ của nó hướng lên trên, vào chất nền.
    const knobs = [], cr = cristae.filter(c => !c.up).reduce((b, c) => (Math.abs(c.x - 1) < Math.abs(b.x - 1) ? c : b)), ZS = -0.45;
    cristae.forEach((c, i) => {
      for (let y = Math.min(c.y0, c.y1) + 0.5; y < Math.max(c.y0, c.y1) - 0.35; y += 0.55) [-1, 1].forEach(s => knobs.push([c.x + s * 0.28, y, -0.35 - ((i * 7 + Math.round(y * 10)) % 5) * 0.32]));
      const tip = c.y1 + (c.up ? -0.11 : 0.11); for (let z = -0.2; z > -c.edge * 1.3; z -= 0.3) { if (c === cr && Math.abs(z - ZS) < 0.2) continue; knobs.push([c.x, tip, z]); }
    });
    const kn = new T.InstancedMesh(new T.SphereGeometry(0.06, 6, 4), synM, knobs.length), m4 = new T.Matrix4(); knobs.forEach((k, i) => kn.setMatrixAt(i, m4.makeTranslation(k[0], k[1], k[2]))); kn.instanceMatrix.needsUpdate = true; kn.frustumCulled = false; kn.userData.noPick = true; g.add(kn);
    // DNA vòng và ribosome của ti thể trong chất nền
    [[-5.2, 0.4, -1.1, 0.5], [4.4, -0.6, -1.6, -0.4]].forEach(([x, y, z, r]) => { const d = np(api.mesh(new T.TorusGeometry(0.55, 0.045, 6, 28), dnaM, [x, y, z], g)); d.rotation.set(0.5, r, 0.3); });
    const rb = new T.InstancedMesh(new T.SphereGeometry(0.075, 6, 5), riboM, 70), rnd = api.rand(3); let q = 0;
    for (let i = 0; i < 400 && q < 70; i++) { const x = (rnd() * 2 - 1) * (hl + 1.5), y = (rnd() * 2 - 1) * 2.6, z = -0.4 - rnd() * 2.2; if (cristae.some(c => Math.abs(x - c.x) < 0.5)) continue; rb.setMatrixAt(q++, m4.makeTranslation(x, y, z)); }
    rb.count = q; rb.instanceMatrix.needsUpdate = true; rb.frustumCulled = false; rb.userData.noPick = true; g.add(rb);
    const Lb = (t, p, off, o) => api.label(t, p, Object.assign({ parent: g, off, lead: true }, o || {}));
    const labels = [Lb('Màng ngoài', [-hl - 0.5, R, 0], [-1.3, 0.9, 0], { color: '#E08A2B' }), Lb('Màng trong', [hl - 1.5, -R + 0.42, 0], [1.4, -1.0, 0], { color: '#D9A21F' }), Lb('Mào (nếp gấp của màng trong)', [cristae[2].x, cristae[2].y1 + 0.6, 0], [-0.6, 2.4, 0]), Lb('Chất nền', [2.7, 0.3, -1.2], [2.6, 1.9, 0]), Lb('Khoang giữa hai màng', [-2.0, -R + 0.21, 0], [-1.2, -1.6, 0]), Lb('DNA vòng của ti thể', [-5.2, 0.4, -1.1], [-1.6, -2.0, 0], { color: '#2F6FD0' }), Lb('Hạt ATP synthase trên mào', [cr.x, cr.y1 + 0.11, ZS], [1.2, 2.3, 0], { color: '#5B9BF0' })];
    // tâm của phức hệ ATP synthase (cách giữa màng khoảng 7 nm về phía chất nền) khi đặt lên mép mào
    return { labels, synAt: [cr.x, cr.y1 + 0.05, ZS] };
  }

  // =====================================================================================================
  // ATP SYNTHASE (cấp đại phân tử; đơn vị dựng 1 = 1 nm), PHÂN TỬ ATP (cấp phân tử; 1 = 0,1 nm), NGUYÊN TỬ PHOSPHORUS (cấp nguyên tử; 1 = 0,1 nm).
  // ATP synthase: toạ độ nguyên tử Cα của PDB 5ARA (ATP synthase của ti thể tim bò, ảnh hiển vi điện tử lạnh 7,4 Å; Zhou và cs. 2015, eLife, doi:10.7554/eLife.10180),
  //   dữ liệu đã dùng ở mô hình Hóa sinh 6.4 (tệp hsd-atps.js). Chiều cao 21 nm là số TÍNH từ toạ độ. Phần quay, tốc độ quay trong hình là minh hoạ.
  // ATP: cấu trúc ChEBI 15422, hình 3D dựng bằng RDKit (tệp hsd-mol.js). Vị trí phân tử ATP cạnh đầu F₁ là minh hoạ.
  // Nguyên tử: lớp vỏ electron vẽ thành đám mây chấm, hạt nhân vẽ TO hơn thật rất nhiều để nhìn thấy được.
  // =====================================================================================================
  const SYN_KIND = [[/ALPHA/, 0x60A5FA, 0], [/BETA/, 0xF87171, 0], [/GAMMA/, 0xFACC15, 1], [/DELTA/, 0xFB923C, 1], [/EPSILON/, 0xF472B6, 1], [/SUBUNIT C1/, 0x34D399, 1], [/SUBUNIT O/, 0xA78BFA, 0], [/SUBUNIT B1/, 0x94A3B8, 0], [/SUBUNIT D/, 0x64748B, 0], [/FACTOR 6/, 0xCBD5E1, 0]];
  function buildSynthase(api, g) {
    const T = api.T, A = K.data.atps, mt = A.meta, s = 0.01, rotor = api.group(g), stator = api.group(g);
    A.chains.forEach(ch => {
      const k = ch.id === 'W' ? [0, 0x22D3EE, 0] : (SYN_KIND.find(q => q[0].test(ch.name)) || [0, 0xE2E8F0, 0]);
      const t = K.tubeTrace(api, ch.ca, { s, r: 0.2, br: ch.br, parent: k[2] ? rotor : stator, sub: 1.5, rad: 5, color: () => k[1], caps: false });
      t.g.traverse(o => { o.userData.noPick = true; });
    });
    const y0 = mt.cring_y[0] * 0.1, y1 = mt.cring_y[1] * 0.1;
    const mem = api.mesh(new T.BoxGeometry(46, (y1 - y0) * 0.72, 46), new T.MeshStandardMaterial({ color: 0xF3C04F, roughness: 0.9, transparent: true, opacity: 0.26, depthWrite: false }), [0, (y0 + y1) / 2, 0], g); mem.userData.noPick = true;
    const Lb = (t, p, off, o) => api.label(t, p, Object.assign({ parent: g, off, lead: true }, o || {}));
    const labels = [Lb('Đầu F₁: nơi ADP và Pᵢ ghép thành ATP', [4.5, mt.f1_y[1] * 0.1 - 3.5, 0], [2.2, 0.9, 0], { color: '#F87171' }), Lb('Màng trong ti thể', [-14, (y0 + y1) / 2, 6], [-0.4, 1.1, 0], { color: '#D9A21F' }), Lb('Vòng c nằm trong màng, quay cùng trục giữa', [2.2, (y0 + y1) / 2, 2], [2.6, -1.5, 0], { color: '#34D399' }), Lb('Phía chất nền', [-13, 7.5, 0], null, { cls: 'plain' }), Lb('Phía trong mào (thông với khoang giữa hai màng)', [3, y0 - 2.2, 0], null, { cls: 'plain' })];
    return { labels, height: mt.height / 10, tick(dt) { rotor.rotation.y += dt * 0.5; } };
  }
  // chỉ số của nguyên tử phosphorus ngoài cùng (nhóm phosphate thứ ba) trong phân tử ATP: P chỉ nối với một O bắc cầu sang P khác và không nối với mạch carbon
  function gammaP(m) {
    const G = K.graph(m), isP = i => m.e[i] === 'P';
    return m.e.split('').map((e, i) => i).filter(isP).find(i => { const os = G.nb[i].filter(j => m.e[j] === 'O'), bridge = os.filter(o => G.nb[o].some(x => x !== i && isP(x))).length, toC = os.some(o => G.nb[o].some(x => m.e[x] === 'C')); return bridge === 1 && !toC; });
  }
  function buildATP(api, g) {
    const m = K.data.mol.atp, mol = K.molecule(api, m, { parent: g, k: 1 }), T = api.T, ip = gammaP(m), ps = m.e.split('').map((e, i) => i).filter(i => m.e[i] === 'P');
    mol.g.traverse(o => { o.userData.noPick = true; });
    const c = new T.Vector3(); mol.pos.forEach(p => c.add(p)); c.multiplyScalar(1 / mol.pos.length);
    const ring = m.e.split('').map((e, i) => i).filter(i => m.e[i] === 'N'), cn = new T.Vector3(); ring.forEach(i => cn.add(mol.pos[i])); cn.multiplyScalar(1 / ring.length);
    const cp = new T.Vector3(); ps.forEach(i => cp.add(mol.pos[i])); cp.multiplyScalar(1 / ps.length);
    const Lb = (t, v, o) => api.label(t, [v.x, v.y, v.z], Object.assign({ parent: g }, o || {}));
    // đường ribose: tìm nguyên tử oxygen nằm trong vòng (oxygen duy nhất nối với đúng hai carbon), lấy tâm của nó và hai carbon ấy làm chỗ đặt nhãn
    const G = K.graph(m), o4 = m.e.split('').findIndex((e, i) => e === 'O' && G.nb[i].length === 2 && G.nb[i].every(j => m.e[j] === 'C')), cr = new T.Vector3();
    if (o4 >= 0) { [o4].concat(G.nb[o4]).forEach(i => cr.add(mol.pos[i])); cr.multiplyScalar(1 / 3); }
    const labels = [Lb('Adenine', cn.clone().add(new T.Vector3(0, 2.4, 0)), { color: '#3050F8' }), Lb('Ba nhóm phosphate', cp.clone().add(new T.Vector3(0, 2.6, 0)), { color: '#F59E0B' }), Lb('Nguyên tử phosphorus ta sẽ phóng vào', mol.pos[ip].clone().add(new T.Vector3(0, -2.2, 0)), { color: '#F59E0B' })];
    if (o4 >= 0) labels.push(Lb('Đường ribose', cr.clone().add(new T.Vector3(-0.6, -2.6, 0)), { color: '#0F9D76' }));
    return { labels, center: [c.x, c.y, c.z], pAt: [mol.pos[ip].x, mol.pos[ip].y, mol.pos[ip].z], n: m.e.length, f: m.f };
  }
  function buildAtom(api, g) {
    const T = api.T, R = 1.8, N = 1500, rnd = api.rand(15), pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const r = R * Math.pow(rnd(), 0.55), u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u); pos[i * 3] = r * q * Math.cos(a); pos[i * 3 + 1] = r * u; pos[i * 3 + 2] = r * q * Math.sin(a); }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    const cloud = new T.Points(pg, new T.PointsMaterial({ color: 0xFFD27A, size: 0.05, transparent: true, opacity: 0.85, depthWrite: false })); cloud.userData.noPick = true; g.add(cloud);
    const shell = api.mesh(new T.SphereGeometry(R, 40, 28), new T.MeshStandardMaterial({ color: 0xFF9F2E, roughness: 0.6, transparent: true, opacity: 0.1, depthWrite: false }), null, g); shell.userData.noPick = true;
    const nuc = api.mesh(new T.SphereGeometry(0.07, 16, 12), new T.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true }), null, g); nuc.userData.noPick = true;
    const labels = [api.label('Hạt nhân (vẽ to hơn thật rất nhiều)', [0, 0.25, 0], { parent: g }), api.label('Các electron quanh hạt nhân (vẽ thành đám mây)', [1.0, -1.2, 0.4], { parent: g, color: '#F59E0B' })];
    return { labels, tick(dt) { cloud.rotation.y += dt * 0.25; cloud.rotation.x += dt * 0.11; } };
  }

  // =====================================================================================================
  // TBM11 · 1.1 THU PHÓNG CÁC CẤP ĐỘ TỔ CHỨC SỐNG
  // Mười ba cấp theo đúng thứ tự của OpenStax Biology 2e, mục 1.2: sinh quyển, hệ sinh thái, quần xã, quần thể, cơ thể, hệ cơ quan, cơ quan, mô,
  // tế bào, bào quan, đại phân tử, phân tử, nguyên tử. Lời định nghĩa từng cấp viết lại theo mục 1.2 đó. Khái niệm «đặc tính nổi trội»: Lobo 2008, Nature Education 1(1):141.
  // Thước tỉ lệ trên màn hình được TÍNH từ kích thước dựng hình của từng cảnh, nên luôn khớp với hình; kích thước dựng của từng cảnh ghi ở đầu mỗi phần phía trên.
  // =====================================================================================================
  const LV = [
    { n: 'Sinh quyển', ic: '🌍', def: 'Tập hợp mọi hệ sinh thái, tức là mọi vùng có sự sống trên Trái Đất: đất liền, nước và một phần khí quyển.', here: 'Trái Đất, đường kính khoảng 12.\u2060742 km.', add: 'Mọi hệ sinh thái của Trái Đất hợp lại.' },
    { n: 'Hệ sinh thái', ic: '🏞️', def: 'Toàn bộ sinh vật của một khu vực cùng với các thành phần không sống ở đó, ví dụ nước mưa hay nitrogen trong đất.', here: 'Một khu rừng: cây, thú, chim, nấm cùng với ánh sáng, không khí, nước suối, đất và đá.', add: 'Sinh vật gắn với môi trường không sống: ánh sáng, nước, không khí, đất.' },
    { n: 'Quần xã', ic: '🌳', def: 'Tập hợp các quần thể thuộc nhiều loài cùng sống trong một khu vực.', here: 'Mọi sinh vật của khu rừng: cây gỗ, cỏ, hươu sao, chim, nấm.', add: 'Nhiều loài cùng sống và tác động lẫn nhau: hươu ăn cỏ và lá cây, nấm mọc trên gỗ mục.' },
    { n: 'Quần thể', ic: '🦌', def: 'Tất cả các cá thể cùng loài sống trong một khu vực.', here: 'Những con hươu sao của khu rừng này. Hươu đực đi lẻ; hươu cái và hươu con đi thành nhóm 2–3 con.', add: 'Nhiều cá thể cùng loài cùng sống trong một khu vực.' },
    { n: 'Cơ thể', ic: '🦌', def: 'Một cá thể sống riêng lẻ.', here: '', add: 'Các hệ cơ quan hợp thành một cá thể sống trọn vẹn.' },
    { n: 'Hệ cơ quan', ic: '🩸', def: 'Nhiều cơ quan liên quan với nhau về chức năng.', here: 'Hệ tuần hoàn: tim và các mạch máu. Động mạch (đỏ) đưa máu từ tim đi, tĩnh mạch (xanh) đưa máu về tim.', add: 'Nhiều cơ quan phối hợp: tim bơm, mạch máu dẫn máu tới mọi nơi trong cơ thể rồi đưa máu trở về.' },
    { n: 'Cơ quan', ic: '🫀', def: 'Nhiều loại mô cùng thực hiện một chức năng chung.', here: 'Quả tim: bốn buồng, co bóp để bơm máu.', add: 'Nhiều loại mô khác nhau hợp lại cùng làm một việc: bơm máu.' },
    { n: 'Mô', ic: '🧵', def: 'Một nhóm tế bào giống nhau cùng thực hiện một chức năng.', here: 'Mô cơ tim: các tế bào cơ tim phân nhánh, nối đầu với đầu bằng đĩa nối; giữa các sợi cơ có mao mạch.', add: 'Nhiều tế bào phối hợp: tế bào cơ tim nối điện với nhau qua đĩa nối nên cả khối co cùng lúc.' },
    { n: 'Tế bào', ic: '🧫', star: 1, def: 'Đơn vị cơ bản nhỏ nhất về cấu trúc và chức năng của sinh vật. Mọi sinh vật đều cấu tạo từ tế bào.', here: 'Một tế bào cơ tim: dài khoảng 100 µm, có một nhân nằm giữa, các bó tơ cơ có vân và rất nhiều ti thể.', add: 'Sự sống. Các phần nhỏ hơn tế bào, khi tách riêng, đều không sống.' },
    { n: 'Bào quan', ic: '🔋', def: 'Cấu trúc nhỏ nằm trong tế bào, do nhiều đại phân tử hợp thành và có màng bao bọc.', here: 'Một ti thể (đã bổ đôi): nơi tạo ra phần lớn ATP cho tế bào.', add: 'Màng tạo ra khoang riêng: nhờ hai lớp màng, ti thể dồn được H⁺ vào khoang giữa hai màng để ATP synthase hoạt động.' },
    { n: 'Đại phân tử', ic: '⚙️', def: 'Phân tử lớn, thường do nhiều đơn vị nhỏ nối lại mà thành.', here: '', add: 'Hàng nghìn amino acid nối thành chuỗi; nhiều chuỗi lắp thành một cỗ máy có phần quay được.' },
    { n: 'Phân tử', ic: '🧪', def: 'Ít nhất hai nguyên tử nối với nhau bằng liên kết hoá học.', here: '', add: 'Các nguyên tử nối với nhau bằng liên kết hoá học.' },
    { n: 'Nguyên tử', ic: '⚛️', def: 'Đơn vị nhỏ nhất của vật chất còn giữ tính chất của một nguyên tố; gồm hạt nhân và các electron bao quanh.', here: 'Một nguyên tử phosphorus của phân tử ATP. Nguyên tử có cỡ khoảng 0,1 nm.', add: 'Đây là cấp nhỏ nhất trong mô hình.' }
  ];
  function tbm11(api) {
    if (!K.ready(api, ['earth', 'atps', 'mol'])) return;
    const T = api.T, D = 12, DEER_AT = FOREST.deer;
    api.view({ pos: [0, 2.0, 11.832], target: [0, 0, 0] });
    api.homeView(true);
    let F = null, deer = null, heart = null, cell = null, mito = null, syn = null, atp = null;
    const lab = (t, target, o) => api.label(t, target, o || {});
    // ----- con hươu đứng ở đâu trong rừng: dùng cho cả cảnh rừng và cảnh hươu -----
    const G0 = forestGround(), deerY = G0.h(DEER_AT[0], DEER_AT[1]);
    const levels = [
      { unit: 1e6, size: 2 * EARTH_R * 1e6, view: 2.05e7, ctr: [0, 0, 0], at: (() => { const p = ll2xyz(T, SITE.lon, SITE.lat, EARTH_R); return [p.x, p.y, p.z]; })(), rot: earthRot(T), elev: 1.32, yaw: 0, fout: [2200, 6500], build: buildEarth },
      { unit: 1, size: 3000, view: 950, ctr: [45, 6, 25], at: [5, 4, 22], elev: 0.55, yaw: -0.55, fin: [0.02, 0.1], fout: [2500, 7000], labelSpan: 0.28,
        build(a, g) {
          F = buildForest(a, g);
          // các con hươu khác của quần thể: nhóm hươu cái và hươu con, hươu đực đi lẻ
          const herd = [[-62, 34, 0.9, 0, 0.4], [-65.5, 36.5, 0.86, 0, 1.3], [-63.5, 38, 0.5, 0, 0.9], [-21, 3, 0.9, 0, 2.6], [-23, 5.5, 0.52, 0, 2.1], [-47, -8, 0.88, 0, 4.4], [-44.5, -10.5, 0.9, 0, 3.7], [-3, 46, 1, 1, 5.2]];
          // tám con này chỉ cao vài chục điểm ảnh trên màn hình: dựng bản ít mặt, dùng chung một bộ vật liệu, rồi gộp lại để chỉ còn vài lượt vẽ
          { const tmp = new T.Group(); let mats = null; herd.forEach(([x, z, k, stag, ry]) => { const d = makeDeer(a, tmp, { k, stag: !!stag, lod: 0.42, mats }); mats = d.skin; d.g.position.set(x, G0.h(x, z), z); d.g.rotation.y = ry; }); M.bake(a, tmp, g); }
          // vòng sáng đánh dấu từng con hươu (chỉ hiện ở cấp quần thể)
          const ringM = new T.MeshBasicMaterial({ color: 0xFFE066, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }); ringM.userData.dim = 0;
          F.rings = herd.concat([[DEER_AT[0], DEER_AT[1]]]).map(([x, z]) => { const r = a.mesh(new T.RingGeometry(2.3, 2.95, 32), ringM, [x, G0.h(x, z) + 0.25, z], g); r.rotation.x = -Math.PI / 2; r.userData.noPick = true; r.renderOrder = 5; return r; });   // vẽ sau mặt đất (vòng không ghi độ sâu nên nếu vẽ trước sẽ bị mặt đất tô đè)
          F.ringM = ringM; F.dim = -1;
          const P = (x, z, dy) => { const o = new T.Object3D(); o.position.set(x, G0.h(x, z) + (dy || 0), z); g.add(o); return o; };
          const am = '#F59E0B';
          return {
            labels: [lab('Ánh sáng mặt trời', P(-150, -30, 90), { color: am }), lab('Không khí', P(170, 120, 75), { color: am }), lab('Nước suối', P(G0.sx(60), 60, 3), { color: am }), lab('Đất, đá', P(G0.sx(-60) + 9, -60, 2), { color: am }), lab('Các sinh vật: cây, thú, chim, nấm', P(-95, 95, 34))],
            tick(dt, t) { F.tick(dt, t); },
            // dz = 0 hệ sinh thái, 1 quần xã, 2 quần thể, 3 cơ thể
            place(dz) {
              const sunK = Math.max(0, 1 - Math.abs(dz) / 0.6), popK = Math.max(0, 1 - Math.abs(dz - 2) / 0.55), key = Math.round(sunK * 20) * 100 + Math.round(popK * 20);
              if (key === F.dim) return false; F.dim = key;
              F.sun.traverse(o => { if (o.material) o.material.userData.dim = sunK; });
              ringM.userData.dim = popK;
              const tk = 1 - 0.72 * popK; F.canopy.material.userData.dim = tk; F.trunks.material.userData.dim = tk;
              return true;
            }
          };
        } },
      { unit: 1, size: 3000, view: 300, ctr: [5, 4, 22], at: [DEER_AT[0] + 2, deerY + 1, DEER_AT[1] + 6], elev: 0.5, yaw: -0.5, fin: [0.02, 0.1], fout: [2500, 7000], labelSpan: 0.28,
        build(a, g) { const P = (x, z, dy) => { const o = new T.Object3D(); o.position.set(x, G0.h(x, z) + (dy || 0), z); F.g.add(o); return o; };
          return { labels: [lab('Quần thể cây gỗ', P(70, -45, 30)), lab('Quần thể cỏ', P(-20, 50, 2)), lab('Quần thể hươu sao', P(-62, 36, 4)), lab('Quần thể chim', P(-30, 0, 60)), lab('Nấm trên gỗ mục', P(DEER_AT[0] + 3.6, DEER_AT[1] - 2.4, 1.5))] }; } },
      { unit: 1, size: 3000, view: 72, ctr: [DEER_AT[0] + 2, deerY + 1, DEER_AT[1] + 6], at: [DEER_AT[0], deerY + 0.85, DEER_AT[1]], elev: 0.42, yaw: -0.4, fin: [0.02, 0.1], fout: [2500, 7000], labelSpan: 0.28,
        build(a, g) { const P = (x, z, dy) => { const o = new T.Object3D(); o.position.set(x, G0.h(x, z) + (dy || 0), z); F.g.add(o); return o; };
          return { labels: [lab('Hươu đực đi lẻ', P(DEER_AT[0], DEER_AT[1], 4.2)), lab('Nhóm hươu cái và hươu con', P(-64, 36, 3.8)), lab('Hươu cái và hươu con', P(-22, 4, 3.6)), lab('Hai hươu cái', P(-46, -9, 3.6)), lab('Một hươu đực khác', P(-3, 46, 4))] }; } },
      { unit: 1, size: 1.8, view: 2.9, ctr: [0.12, 0.9, 0], at: [0.12, 0.9, 0], rot: [0, Math.PI, 0], elev: 0.08, yaw: -0.5, fin: [0.0011, 0.0022], fout: [7, 16], labelSpan: 0.3,
        build(a, g) {
          deer = makeDeer(a, g, { stag: true, inner: true });
          deer.innerMats.forEach(m => { m.userData.dim = 0; }); deer.dim = -1;
          const o = (x, y, z) => { const q = new T.Object3D(); q.position.set(x, y, z); g.add(q); return q; };
          return {
            labels: [lab('Gạc: chỉ hươu đực mới có', o(0.62, 1.72, 0.1)), lab('Đốm trắng xếp thành hàng', o(-0.1, 0.93, -0.16)), lab('Mảng mông trắng', o(-0.78, 0.72, 0)), lab('Đuôi ngắn', o(-0.8, 0.84, 0))],
            // dz = 0 cơ thể, 1 hệ cơ quan, 2 cơ quan
            place(dz) {
              const out = 1 - sstep(1.15, 1.55, dz), skin = (1 - 0.8 * sstep(0.25, 0.8, dz)) * out, inn = sstep(0.3, 0.7, dz) * out, key = Math.round(skin * 50) * 100 + Math.round(inn * 50);   // tới cấp cơ quan thì thân và mạch máu sơ đồ ẩn hẳn, chỉ còn quả tim
              if (key === deer.dim) return false; deer.dim = key;
              deer.skin.forEach(m => { m.userData.dim = skin; }); deer.innerMats.forEach(m => { m.userData.dim = inn; }); deer.inner.visible = inn > 0.01;
              return true;
            }
          };
        } },
      { unit: 1, size: 1.8, view: 2.3, ctr: [0.12, 0.9, 0], at: DEER.heart, rot: [0, Math.PI, 0], elev: 0.06, yaw: -0.25, fin: [0.0011, 0.0022], fout: [7, 16], labelSpan: 0.3,
        build(a, g) { const o = (x, y, z) => { const q = new T.Object3D(); q.position.set(x, y, z); deer.g.add(q); return q; };
          return { labels: [lab('Tim', o(DEER.heart[0], DEER.heart[1] - 0.09, -0.02)), lab('Động mạch: máu từ tim đi', o(-0.1, 0.8, 0), { color: '#E5483F' }), lab('Tĩnh mạch: máu về tim', o(0.565, 0.975, -0.07), { color: '#4A6FE0' }), lab('Phổi', o(0.13, 0.8, -0.08), { color: '#E77A8A' })] }; } },
      { unit: 0.01, size: 0.13, view: 0.2, ctr: [0, 1.1, 0], at: [0, 0, 0], rot: [0, -0.45, 0], elev: 0.05, yaw: 0.45, fin: [0.02, 0.045], fout: [60, 200], labelSpan: 0.3,
        build(a, g, l) { heart = buildHeart(a, g); l.at.set(heart.wall[0], heart.wall[1], heart.wall[2]); return heart; } },
      { unit: 1e-6, size: 660e-6, view: 330e-6, ctr: [0, 0, 0], at: [0, 0, 0], elev: 0.06, yaw: 0, fin: [0.02, 0.1], fout: [9, 40], labelSpan: 0.3, build: buildTissue },
      { unit: 1e-6, size: 100e-6, view: 98e-6, ctr: [0, 0, 0], at: [0, 0, 0], elev: 0.16, yaw: 0.12, fin: [0.05, 0.16], fout: [14, 50], labelSpan: 0.3,
        build(a, g, l) { cell = buildCell(a, g); l.at.set(cell.mitoAt[0], cell.mitoAt[1], cell.mitoAt[2]); return cell; } },
      { unit: 1e-7, size: 1.8e-6, view: 2.5e-6, ctr: [0, 0, 0], at: [0, 0, 0], elev: 0.12, yaw: 0.15, fin: [0.012, 0.03], fout: [12, 45], labelSpan: 0.3,
        build(a, g, l) { mito = buildMito(a, g); l.at.set(mito.synAt[0], mito.synAt[1], mito.synAt[2]); return mito; } },
      { unit: 1e-9, size: 21e-9, view: 40e-9, ctr: [0, 0.2, 0], at: [8.2, 9.2, 3.4], elev: 0.1, yaw: 0.3, fin: [0.03, 0.09], fout: [2.6, 7], labelSpan: 0.3,
        build(a, g) { syn = buildSynthase(a, g); return syn; } },
      { unit: 1e-10, size: 1.5e-9, view: 2.3e-9, ctr: [0, 0, 0], at: [0, 0, 0], elev: 0.15, yaw: 0.2, fin: [0.03, 0.08], fout: [6, 14], labelSpan: 0.3,
        build(a, g, l) { atp = buildATP(a, g); l.ctr.set(atp.center[0], atp.center[1], atp.center[2]); l.at.set(atp.pAt[0], atp.pAt[1], atp.pAt[2]); return atp; } },
      { unit: 1e-10, size: 3.6e-10, view: 0.8e-9, ctr: [0, 0, 0], at: [0, 0, 0], elev: 0.15, yaw: 0.2, fin: [0.1, 0.22], fout: [5, 20], labelSpan: 0.35, build: buildAtom }
    ];
    // ----- lớp chữ nổi trên khung 3D: tên cấp đang xem và thước tỉ lệ -----
    const small = (api.el.clientHeight || 600) < 500;
    // tên cấp đang xem, hai bên là nút lùi ra (−) và vào sâu (+): luôn nằm trên khung hình nên điện thoại không phải mở bảng bên mới bấm được
    const pill = api.overlay('<button data-d="-1" aria-label="Lùi ra một cấp" title="Lùi ra một cấp">−</button><span></span><button data-d="1" aria-label="Vào sâu một cấp" title="Vào sâu một cấp">+</button>', 'hs-ov');
    Object.assign(pill.style, { left: '14px', top: small ? '54px' : '66px', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(15,23,42,.86)', color: '#F8FAFC', borderRadius: '999px', padding: '4px', fontWeight: '800', fontSize: small ? '14px' : '16px', pointerEvents: 'none', maxWidth: '78%' });
    const pillT = pill.querySelector('span'), pillB = [...pill.querySelectorAll('button')]; pillT.style.whiteSpace = 'nowrap';
    pillB.forEach(b => { const w = small ? '34px' : '36px'; Object.assign(b.style, { pointerEvents: 'auto', width: w, height: w, flex: '0 0 auto', borderRadius: '50%', border: '0', padding: '0', background: '#38BDF8', color: '#0F172A', fontWeight: '900', fontSize: '22px', lineHeight: '1', cursor: 'pointer', fontFamily: 'inherit' }); b.onclick = e => { e.stopPropagation(); NL.audio.play('pop'); step(+b.dataset.d); }; });
    const bar = api.overlay('<div style="display:flex;align-items:flex-end;gap:8px"><i style="display:block;height:9px;border:2px solid #F8FAFC;border-top:0;box-sizing:border-box;width:100px"></i><b></b></div>', 'hs-ov'); Object.assign(bar.style, { left: '14px', bottom: small ? '62px' : '74px', background: 'rgba(15,23,42,.86)', color: '#F8FAFC', borderRadius: '10px', padding: '5px 10px 6px', fontWeight: '800', fontSize: '14px', pointerEvents: 'none' });
    const barI = bar.querySelector('i'), barB = bar.querySelector('b');
    api.keepOut(pill); api.keepOut(bar, true);   // nhãn không được đè lên ô tên cấp (đẩy xuống) và thước tỉ lệ (đẩy lên)
    // ----- bảng bên phải -----
    api.section('🔭 Thu phóng các cấp độ tổ chức sống');
    let zs = null, cur = -1, sl = null;
    sl = api.slider({ label: 'Cấp', min: 1, max: 13, step: 0.01, value: 2, unit: '', lazy: true, onInput(v) { if (zs) zs.go(v - 1, true); } });
    sl.el.querySelector('.m3d-num').style.display = 'none';
    const slName = sl.el.querySelector('.m3d-row span'), slB = sl.el.querySelector('.m3d-row b');
    const step = d => { if (!zs) return; const t = Math.max(0, Math.min(12, Math.round(zs.target + d * 0.999 - (d > 0 ? 0.499 : -0.499)))); zs.go(Math.abs(t - zs.target) < 0.02 ? Math.max(0, Math.min(12, t + d)) : t); };
    const row = api.note('<div style="display:flex;gap:8px"><button class="btn small pop" data-d="-1" style="flex:1">◀ Lùi ra</button><button class="btn small pop" data-d="1" style="flex:1">Vào sâu ▶</button></div>');
    row.el.style.background = 'none'; row.el.style.padding = '0'; row.el.style.boxShadow = 'none';
    row.el.querySelectorAll('button').forEach(b => { b.onclick = () => { NL.audio.play('pop'); step(+b.dataset.d); }; });
    const info = api.note('');
    api.toggle({ label: 'Hiện tên các bộ phận', value: true, onChange: v => { if (zs) { zs.labelsOn = v; zs.redraw(); } } });
    api.note('<b>Vật thật:</b> một khu rừng có hươu sao. Em phóng từ cả Trái Đất xuống tới một nguyên tử trong tim con hươu, qua <b>13 cấp</b>: kéo thanh ở trên, bấm nút − và +, cuộn chuột, hoặc chụm hai ngón tay.');
    api.note('<b>Đặc tính nổi trội:</b> mỗi lần các phần ghép lại thành một cấp lớn hơn thì xuất hiện những đặc tính mà từng phần riêng lẻ không có. Ví dụ rõ nhất: các đại phân tử tách riêng thì không sống, còn tế bào do chúng tạo nên thì sống.');
    api.note('⚠️ Khu rừng, số cây, số hươu, kích thước quả tim, nhịp đập, số mào của ti thể và tốc độ quay của ATP synthase là hình <b>minh hoạ</b>. Mạch máu trong thân hươu là sơ đồ giản lược. Màu của mô và tế bào vẽ theo tiêu bản nhuộm. Thước tỉ lệ được tính từ kích thước dựng hình nên luôn khớp với hình.');
    K.source(api, 'Thứ tự và định nghĩa 13 cấp: OpenStax Biology 2e, mục 1.2. Đặc tính nổi trội: Lobo 2008, Nature Education 1(1):141. Trái Đất: NASA, Earth Fact Sheet (bán kính trung bình 6.371 km); đường bờ: Natural Earth 1:110 triệu. Hươu sao: Animal Diversity Web, trang <i>Cervus nippon</i> (đầu và thân 0,95–1,8 m; vai cao 0,64–1,09 m; đực đi lẻ, cái và con non đi nhóm 2–3 con). Mô và tế bào cơ tim: OpenStax Anatomy & Physiology 2e, mục 10.7; Histology Guide, tiêu bản MH 054 (tế bào cơ tim người dài 50–250 µm, đường kính dưới 25 µm). Ti thể, ATP synthase: OpenStax Biology 2e, mục 7.4 và hình 4.6; ' + K.pdb('5ARA') + '. ATP: ' + K.chebi('CHEBI:15422') + '.');
    K.legend(api, [[0xE5483F, 'động mạch'], [0x4A6FE0, 'tĩnh mạch'], [0xF4A9B8, 'tế bào cơ tim'], [0x6A4C9C, 'nhân'], [0xE9A23B, 'ti thể']]);
    // chiều dài thân và chiều cao vai của con hươu trong mô hình: đo ngay trên hình đã dựng
    LV[4].here = 'Một con hươu sao đực (<i>Cervus nippon</i>). Trong mô hình: từ mũi tới mông dài khoảng 1,8 m, vai cao khoảng 0,9 m (nằm trong khoảng số đo của loài).';
    LV[10].here = 'Enzyme ATP synthase ở màng trong ti thể: một cỗ máy gồm ' + K.data.atps.chains.length + ' chuỗi polypeptide (mỗi chuỗi là một đại phân tử protein), cao khoảng ' + Math.round(K.data.atps.meta.height / 10) + ' nm.';
    LV[11].here = 'Phân tử ATP (' + K.data.mol.atp.f.replace(/(\d+)/g, '<sub>$1</sub>') + '): ' + K.data.mol.atp.e.length + ' nguyên tử của 5 nguyên tố.';
    const show = i => {
      const c = LV[i];
      pillT.innerHTML = `${c.ic} Cấp ${i + 1}/13 · ${c.n}${c.star ? ' ★' : ''}`; pillB[0].style.opacity = i === 0 ? '.35' : '1'; pillB[1].style.opacity = i === 12 ? '.35' : '1';
      slName.textContent = 'Cấp ' + (i + 1) + '/13: ' + c.n; slB.style.display = 'none';
      info.set(M.th(`<b style="font-size:17px">${c.ic} ${c.n}</b>${c.star ? '<div style="margin:5px 0;padding:5px 9px;border-radius:10px;background:#FEF3C7;color:#7C2D12;font-weight:800">★ Cấp cơ bản của sự sống: tế bào là đơn vị nhỏ nhất còn sống.</div>' : ''}<div style="margin-top:4px"><b>Là gì:</b> ${c.def}</div><div style="margin-top:4px"><b>Trong mô hình:</b> ${c.here}</div><div style="margin-top:4px"><b>So với cấp nhỏ hơn, có thêm:</b> ${c.add}</div>`));
    };
    zs = M.zoomStack(api, { levels, dist: D, start: 1, wheel: 2.4, onChange(z, V, i, changed) {
      if (changed || cur !== i) { cur = i; show(i); }
      if (Math.abs(sl.value - (z + 1)) > 0.006) sl.set(+(z + 1).toFixed(2), true);
      const px = Math.max(70, Math.min(170, (api.el.clientWidth || 900) * 0.15)), mpp = zs ? zs.mpp : V / 500, len = M.niceLen(px * mpp);
      barI.style.width = (len / mpp).toFixed(1) + 'px'; barB.textContent = M.lenText(len);
    } });
    zs.redraw();
    M.dbg = { zs, api };   // cho bộ kiểm tự động đọc và đặt mức phóng
    api.data(() => ({ title: 'Mười ba cấp độ tổ chức của thế giới sống', sub: 'Kích thước là kích thước của vật trong mô hình; cột cuối cho biết con số lấy từ đâu.', table: { head: ['Cấp', 'Tên cấp', 'Trong mô hình', 'Cỡ của vật', 'Con số lấy từ đâu'], rows: [
      [1, 'Sinh quyển', 'Trái Đất', '12.\u2060742 km', 'NASA, Earth Fact Sheet (2 × bán kính trung bình 6.\u2060371 km)'], [2, 'Hệ sinh thái', 'Khu rừng', 'vài km', 'minh hoạ'], [3, 'Quần xã', 'Mọi sinh vật của khu rừng', 'vài trăm m', 'minh hoạ'], [4, 'Quần thể', 'Hươu sao của khu rừng', 'gần 100 m', 'minh hoạ'],
      [5, 'Cơ thể', 'Một con hươu sao đực', 'dài khoảng 1,8 m', 'đo trên mô hình; khoảng của loài 0,95–1,8 m (Animal Diversity Web)'], [6, 'Hệ cơ quan', 'Hệ tuần hoàn', 'khoảng 1,8 m', 'như trên'], [7, 'Cơ quan', 'Tim', 'khoảng 10 cm', 'minh hoạ (chưa có số đo tim hươu sao)'],
      [8, 'Mô', 'Mô cơ tim', 'vài trăm µm', 'minh hoạ'], [9, 'Tế bào', 'Tế bào cơ tim', '100 µm × 20 µm', 'trong khoảng 50–250 µm và dưới 25 µm của tế bào cơ tim người (Histology Guide)'], [10, 'Bào quan', 'Ti thể', 'dài 1,8 µm', 'cỡ 1 µm (OpenStax Biology 2e, hình 4.\u20606)'],
      [11, 'Đại phân tử', 'ATP synthase', 'cao ' + Math.round(K.data.atps.meta.height / 10) + ' nm', 'tính từ toạ độ PDB 5ARA'], [12, 'Phân tử', 'ATP', 'khoảng 1,2 nm', 'tính từ toạ độ (hai tâm nguyên tử xa nhau nhất)'], [13, 'Nguyên tử', 'Phosphorus', 'cỡ 0,1 nm', 'OpenStax Biology 2e, hình 4.\u20606']] } }));
  }
  M.register('TBM11', { title: 'Thu phóng các cấp độ tổ chức sống', hint: 'Chụm 2 ngón hoặc cuộn chuột để phóng qua 13 cấp · kéo để xoay', build(api) { tbm11(api); } });

  // =====================================================================================================
  // TBM12 · 1.2 ĐẶC ĐIỂM CHUNG CỦA CÁC CẤP ĐỘ TỔ CHỨC SỐNG: HỆ MỞ, TỰ ĐIỀU CHỈNH
  // Vật thật: đúng con hươu sao và khu rừng của mô hình 1.1.
  // NGUỒN (đọc ngày 01/01/2027; sổ nguồn đầy đủ ở Project):
  //   - Sinh vật là hệ mở, trao đổi năng lượng và vật chất với môi trường, toả nhiệt ra môi trường: OpenStax Biology 2e, mục 6.3.
  //   - Ở NGƯỜI: chỉ chịu được vài phút không có oxygen, vài ngày không có nước, vài tuần không có chất dinh dưỡng; trời nóng thì đổ mồ hôi,
  //     trời lạnh thì run và đốt thêm nhiên liệu; cân bằng nội môi chủ yếu nhờ vòng điều hoà ngược âm tính gồm kích thích, bộ phận cảm nhận,
  //     trung khu điều khiển, bộ phận đáp ứng: OpenStax Anatomy & Physiology, tổng kết chương 1 (mục 1.4 và 1.5).
  //   - Điểm chuẩn, co mạch giữ nhiệt, giãn mạch thải nhiệt, run, đổ mồ hôi, vùng dưới đồi điều khiển: OpenStax Biology, mục 33.3 «Homeostasis».
  //   - Người đổ mồ hôi, chó thở gấp khi nóng: OpenStax Biology 2e, mục 1.2.
  //   - SỐ ĐO THÂN NHIỆT là của HƯƠU ĐỎ (Cervus elaphus, cùng chi với hươu sao), không phải hươu sao: 15 hươu cái trưởng thành sống ngoài trời quanh năm
  //     ở Vienna (Áo), nhiệt độ trong dạ cỏ trung bình ngày đi từ khoảng 39,1 °C (mùa xuân) xuống 38,6 °C (mùa đông), cả năm chỉ lệch khoảng 0,5 °C
  //     (Turbill, Ruf, Mang và Arnold 2011, J Exp Biol 214:963–970, doi:10.1242/jeb.052282; đã đọc toàn văn). Bài báo ghi nhiệt độ dạ cỏ thường nhỉnh hơn thân nhiệt một chút.
  //     Nghiên cứu đó KHÔNG đo thân nhiệt ở từng mức nhiệt độ môi trường: khoảng nhiệt độ trên thanh kéo, các ngưỡng bắt đầu run và bắt đầu bay hơi mạnh,
  //     mức co giãn mạch trong hình đều là MINH HOẠ.
  //   - Tốc độ cạn của ba thanh «O₂», «nước», «năng lượng dự trữ» khi chặn dòng vào là minh hoạ; chỉ thứ tự nhanh chậm (O₂ nhanh nhất, rồi nước, rồi thức ăn) theo số liệu ở người nêu trên.
  // =====================================================================================================
  const TB12 = { S: 2.6, mouth: [0.99, 1.14, 0], nose: [1.01, 1.2, 0], lo: 38.6, hi: 39.1 };
  // Một luồng vật chất hoặc năng lượng: ống mảnh, đầu mũi tên, các hạt chạy dọc theo ống. k: 1 = đang chảy, 0 = bị chặn hoặc đã dừng (ống chuyển màu xám, hạt biến mất)
  function flowLine(api, parent, pts, color, o = {}) {
    const T = api.T, curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2])), false, 'centripetal'), g = api.group(parent), n = o.n || 5, r = o.r || 0.014;
    const mk = (op) => new T.MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.35, transparent: true, opacity: op });
    const tm = mk(0.55), cm = mk(1), bm = mk(1);
    const tube = new T.Mesh(new T.TubeGeometry(curve, 36, r, 6, false), tm); tube.userData.noPick = true; g.add(tube);
    const cone = new T.Mesh(new T.ConeGeometry(r * 3.4, r * 8.5, 10), cm); cone.position.copy(curve.getPoint(1)); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), curve.getTangent(1).normalize()); cone.userData.noPick = true; g.add(cone);
    const beads = new T.InstancedMesh(new T.SphereGeometry(r * 2.3, 8, 6), bm, n), m4 = new T.Matrix4(); beads.userData.noPick = true; beads.frustumCulled = false; g.add(beads);
    const base = new T.Color(color), grey = new T.Color(0x94A3B8);
    const st = { g, curve, k: -1, ph: o.ph || 0,
      set(k) { k = Math.max(0, Math.min(1, k)); if (Math.abs(k - st.k) < 0.02) return; st.k = k; [tm, cm, bm].forEach(m => { m.color.copy(grey).lerp(base, k); m.emissive.copy(m.color); }); beads.visible = k > 0.04; bm.opacity = Math.min(1, k * 1.6); },
      tick(dt) { if (st.k <= 0.04) return; st.ph = (st.ph + Math.max(0, dt) * (o.speed || 0.35) * st.k) % 1; for (let i = 0; i < n; i++) { const p = curve.getPoint((st.ph + i / n) % 1); beads.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)); } beads.instanceMatrix.needsUpdate = true; } };
    st.set(1); st.tick(0.0001); return st;
  }
  const bar12 = (name, v, color, note) => `<div style="margin:5px 0 2px;display:flex;justify-content:space-between;gap:8px;font-weight:800"><span>${name}</span><span style="opacity:.75;font-weight:700">${note || ''}</span></div><div style="height:10px;border-radius:6px;background:#E2E8F0;overflow:hidden"><i style="display:block;height:100%;width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%;background:${color};border-radius:6px"></i></div>`;

  function tbm12(api, tab) {
    const T = api.T, S = TB12.S, at = FOREST.deer, G0 = forestGround(), y0 = G0.h(at[0], at[1]);
    api.view({ pos: [-3.4, 2.4, 12.4], target: [0, 0.15, 0], min: 5.5, max: 26 }); api.homeView(true);
    // cả khu rừng (dựng theo mét) phóng lên S lần, đặt sao cho con hươu đứng giữa khung hình; hươu quay đầu sang trái
    const world = api.group(); world.scale.setScalar(S); world.position.set(-at[0] * S + 1.0, -y0 * S - 2.2, -at[1] * S);
    const F = buildForest(api, world);
    const dg = api.group(world, [at[0], y0, at[1]]); dg.rotation.y = Math.PI;
    const deer = makeDeer(api, dg, { stag: true, inner: tab === 'homeo' });
    const Mo = TB12.mouth, No = TB12.nose, clamp = v => Math.max(0, Math.min(1, v));
    const lb = (t, p, off, c) => api.label(t, p, { parent: dg, off, lead: true, color: c });
    api.keepOut(api.el.querySelector('.m3d-tabs'));   // nhãn không đè lên hàng tab
    const heatLines = n => [-0.45, -0.1, 0.25].slice(0, n).map((x, i) => flowLine(api, dg, [[x, 0.9, 0], [x + 0.05, 1.18, 0.04], [x - 0.05, 1.46, -0.04], [x + 0.02, 1.8, 0]], 0xF97316, { n: 3, speed: 0.3, r: 0.012, ph: i * 0.3 }));

    if (tab === 'open') {
      // ---------- HỆ MỞ ----------
      const pool = api.mesh(new T.CircleGeometry(0.36, 28), new T.MeshStandardMaterial({ color: 0x3B9BE8, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }), [1.42, 0.035, -0.5], dg); pool.rotation.x = -Math.PI / 2; pool.userData.noPick = true;
      const fl = {
        food: flowLine(api, dg, [[1.8, 0.1, 0.3], [1.62, 0.6, 0.24], [1.22, 1.0, 0.08], Mo], 0x43A047, { n: 5 }),
        water: flowLine(api, dg, [[1.42, 0.07, -0.5], [1.36, 0.55, -0.36], [1.13, 0.98, -0.12], Mo], 0x2E86DE, { n: 5, ph: 0.1 }),
        o2: flowLine(api, dg, [[1.78, 1.72, 0.14], [1.52, 1.56, 0.1], [1.22, 1.34, 0.04], No], 0x38BDF8, { n: 5, speed: 0.5 }),
        co2: flowLine(api, dg, [No, [1.3, 1.24, -0.12], [1.65, 1.3, -0.3], [1.98, 1.4, -0.45]], 0x8896A5, { n: 5, speed: 0.5, ph: 0.08 }),
        waste: flowLine(api, dg, [[-0.76, 0.62, 0], [-0.93, 0.46, 0.03], [-1.02, 0.22, 0.06], [-1.05, 0.06, 0.07]], 0x8D5A2B, { n: 3, speed: 0.22 }),
        heat: heatLines(3)
      };
      lb('Thức ăn: cỏ, lá cây', [1.8, 0.1, 0.3], [-1.3, -0.8, 0], '#2E7D32'); lb('Nước', [1.42, 0.05, -0.5], [1.5, -0.45, 0], '#1565C0'); lb('O₂', [1.78, 1.72, 0.14], [-0.7, 0.6, 0], '#0284C7');
      lb('CO₂', [1.98, 1.4, -0.45], [-1.2, -0.1, 0], '#64748B'); lb('Nhiệt', [-0.08, 1.8, 0], [0.5, 0.9, 0], '#EA580C'); lb('Phân và nước tiểu', [-1.05, 0.06, 0.07], [1.7, -0.75, 0], '#8D5A2B');
      const KEYS = ['o2', 'water', 'food'], NAME = { o2: 'O₂', water: 'nước', food: 'thức ăn' }, T_EMPTY = { o2: 5, water: 10, food: 16 };
      const lv = { o2: 1, water: 1, food: 1 }, blocked = { o2: false, water: false, food: false }; let dead = null, grey = 0, acc = 9;
      const skin0 = deer.skin.map(m => m.color.clone()), greyC = new T.Color(0x9AA0A6);
      api.section('🔁 Cơ thể là một hệ mở');
      api.note('Con hươu <b>lấy vào</b> thức ăn, nước, O₂ và <b>trả ra</b> CO₂, nhiệt, phân và nước tiểu. Một hệ luôn trao đổi vật chất và năng lượng với môi trường như vậy gọi là <b>hệ mở</b>. Mọi cơ thể sống đều là hệ mở.');
      const tg = {};
      tg.food = api.toggle({ label: 'Chặn thức ăn', value: false, onChange: v => { blocked.food = v; } });
      tg.water = api.toggle({ label: 'Chặn nước', value: false, onChange: v => { blocked.water = v; } });
      tg.o2 = api.toggle({ label: 'Chặn O₂', value: false, onChange: v => { blocked.o2 = v; } });
      const bars = api.note(''), msg = api.note('');
      api.button('↺ Mở lại tất cả', () => { KEYS.forEach(k => { blocked[k] = false; lv[k] = 1; tg[k].set(false, true); }); dead = null; acc = 9; });
      api.note('Ở <b>người</b>: không có oxygen chỉ chịu được vài phút, không có nước vài ngày, không có chất dinh dưỡng vài tuần. Vì vậy trong hình thanh O₂ cạn nhanh nhất, rồi tới nước, rồi tới năng lượng dự trữ.');
      api.note('⚠️ Ba thanh và tốc độ cạn của chúng là hình <b>minh hoạ</b> (chỉ thứ tự nhanh chậm là theo số liệu ở người); vũng nước, đường đi của các luồng cũng là minh hoạ.');
      K.source(api, 'Sinh vật là hệ mở: OpenStax Biology 2e, mục 6.3. Thời gian chịu được khi thiếu oxygen, nước, chất dinh dưỡng (ở người): OpenStax Anatomy & Physiology, tổng kết chương 1. Con hươu và khu rừng: xem nguồn của mô hình 1.1.');
      const draw = () => {
        bars.set(`<b>Bên trong cơ thể</b> <span style="opacity:.7">(so với lúc bình thường)</span>` + bar12('O₂ trong máu', lv.o2, '#38BDF8', blocked.o2 ? 'đang bị chặn' : '') + bar12('Nước trong cơ thể', lv.water, '#2E86DE', blocked.water ? 'đang bị chặn' : '') + bar12('Năng lượng dự trữ', lv.food, '#43A047', blocked.food ? 'đang bị chặn' : ''));
        const bl = KEYS.filter(k => blocked[k]);
        msg.set(dead ? `⛔ <b>${dead === 'o2' ? 'O₂ trong máu' : dead === 'water' ? 'Nước trong cơ thể' : 'Năng lượng dự trữ'} đã cạn</b>: các hoạt động sống dừng lại, không còn dòng nào đi ra. Một cơ thể bị cắt khỏi dòng vật chất và năng lượng từ môi trường thì không tồn tại được. Em bấm «Mở lại tất cả» để xem lại.`
          : bl.length ? `Đang chặn <b>${bl.map(k => NAME[k]).join(', ')}</b>: phần dự trữ trong cơ thể giảm dần, các dòng đi ra cũng yếu dần.`
            : '✅ Đủ cả ba dòng vào: cơ thể hoạt động bình thường, ba dòng ra đều đặn.');
      };
      api.onFrame((dt, t) => {
        F.tick(dt, t);
        if (!dead) KEYS.forEach(k => { lv[k] = clamp(lv[k] + (blocked[k] ? -dt / T_EMPTY[k] : dt / 2.5)); if (lv[k] <= 0 && !dead) { dead = k; acc = 9; api.toast('Các hoạt động sống dừng lại'); } });
        const vit = dead ? 0 : Math.min(lv.o2, lv.water, lv.food), out = dead ? 0 : 0.25 + 0.75 * vit;
        KEYS.forEach(k => fl[k].set(dead || blocked[k] ? 0 : 1));
        fl.co2.set(out); fl.waste.set(out); fl.heat.forEach(h => h.set(out));
        [fl.food, fl.water, fl.o2, fl.co2, fl.waste].concat(fl.heat).forEach(f => f.tick(dt));
        // cơ thể ngả xám khi các hoạt động sống đã dừng
        const gT = dead ? 1 : 0; if (Math.abs(gT - grey) > 0.001) { grey += Math.sign(gT - grey) * Math.min(Math.abs(gT - grey), dt * 1.2); deer.skin.forEach((m, i) => { m.color.copy(skin0[i]).lerp(greyC, grey * 0.8); }); }
        acc += dt; if (acc > 0.12) { acc = 0; draw(); }
      });
      api.data(() => ({ title: 'Cơ thể là một hệ mở: các dòng vào và dòng ra', sub: 'Thời gian chịu được là số liệu ở NGƯỜI (OpenStax Anatomy & Physiology, tổng kết chương 1); chưa có số đo riêng của hươu sao.', table: { head: ['Dòng', 'Hướng', 'Vai trò', 'Ở người, thiếu thì chịu được'], rows: [
        ['O₂', 'vào', 'Dùng trong các phản ứng tạo ATP', 'vài phút'], ['Nước', 'vào', 'Môi trường của các phản ứng, vận chuyển các chất', 'vài ngày'], ['Thức ăn', 'vào', 'Cung cấp chất dinh dưỡng và năng lượng', 'vài tuần'],
        ['CO₂', 'ra', 'Khí thải của hô hấp tế bào', ''], ['Nhiệt', 'ra', 'Năng lượng toả ra môi trường', ''], ['Phân và nước tiểu', 'ra', 'Chất thải', '']] } }));
      return;
    }

    // ---------- TỰ ĐIỀU CHỈNH: giữ thân nhiệt ----------
    deer.inner.visible = true; deer.skin.forEach(m => { m.opacity = 0.62; m.depthWrite = false; });
    const heat = heatLines(3);
    const shL = lb('Run cơ: sinh thêm nhiệt', [-0.32, 0.62, 0.16], [1.9, -1.0, 0], '#7C3AED'), evL = lb('Bay hơi nước: mang nhiệt đi', [0.86, 1.32, 0], [-1.6, 1.0, 0], '#0284C7'), vsL = lb('', [0.35, 0.3, 0.1], [-2.0, -0.9, 0], '#DC2626');
    lb('Nhiệt toả ra môi trường', [-0.08, 1.8, 0], [0.9, 0.8, 0], '#EA580C');
    // hơi nước (khi nóng) và tuyết (khi rét): các đám hạt nhỏ
    const fx = api.group(world, [at[0], y0, at[1]]); fx.rotation.y = Math.PI;   // nhóm riêng, không rung theo thân hươu
    const mkPts = (n, color, size) => { const g = new T.BufferGeometry(), a = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(a, 3)); const p = new T.Points(g, new T.PointsMaterial({ color, size, transparent: true, opacity: 0.85, depthWrite: false })); p.userData.noPick = true; p.frustumCulled = false; fx.add(p); return { p, a, n }; };
    const rnd = api.rand(5), vap = mkPts(70, 0xFFFFFF, 0.085), snow = mkPts(260, 0xFFFFFF, 0.07);
    const vs = Array.from({ length: vap.n }, () => ({ x: 0, y: 0, z: 0, t: rnd() })), sn = Array.from({ length: snow.n }, () => ({ x: -3 + rnd() * 6, y: rnd() * 3.2, z: -2.5 + rnd() * 5, v: 0.35 + rnd() * 0.3, ph: rnd() * 6 }));
    const vapSrc = () => (rnd() < 0.45 ? [0.98 + rnd() * 0.05, 1.16, (rnd() - 0.5) * 0.05] : [-0.55 + rnd() * 1.0, 0.86 + rnd() * 0.05, (rnd() - 0.5) * 0.22]);
    const pill = api.overlay('', 'hs-ov'), small = (api.el.clientHeight || 600) < 500;
    Object.assign(pill.style, { left: '14px', bottom: small ? '62px' : '74px', background: 'rgba(15,23,42,.86)', color: '#F8FAFC', borderRadius: '14px', padding: small ? '4px 10px' : '6px 12px', fontWeight: '800', fontSize: small ? '13px' : '15px', pointerEvents: 'none', maxWidth: '70%', lineHeight: '1.35' });
    api.keepOut(pill, true);
    let Ta = 20, fK = 0.6, sK = 0, eK = 0;
    // mức đáp ứng theo nhiệt độ môi trường (MINH HOẠ): f máu tới da, s run cơ, e bay hơi nước; cùng một công thức cho hình và cho bảng số liệu
    const RESP = { f: x => Math.max(0.15, clamp(x / 30)), s: x => clamp((8 - x) / 18), e: x => clamp((x - 22) / 8) }, fWord = v => (v < 0.4 ? 'ít: co mạch' : v < 0.8 ? 'vừa' : 'nhiều: giãn mạch');
    api.section('🌡 Tự điều chỉnh: giữ thân nhiệt');
    const sl = api.slider({ label: 'Nhiệt độ môi trường', min: -10, max: 30, step: 1, value: 20, unit: '°C', lazy: true, onInput: v => { Ta = v; upd(); } });
    const deg = v => String(v).replace('-', '−');   // dấu trừ đúng kiểu chữ
    const resp = api.note(''), loop = api.note('');
    api.note('Thân nhiệt của thú được giữ quanh một <b>mức chuẩn</b> nhờ vòng <b>điều hoà ngược</b>: lệch khỏi mức chuẩn về phía nào thì cơ thể đáp ứng theo chiều ngược lại. Đó là khả năng <b>tự điều chỉnh</b> của hệ sống.');
    api.note('Số đo thật: ở <b>hươu đỏ</b> (<i>Cervus elaphus</i>, cùng chi với hươu sao) sống ngoài trời quanh năm, nhiệt độ trong dạ cỏ trung bình ngày chỉ đi từ khoảng 39,1 °C (mùa xuân) xuống 38,6 °C (mùa đông), cả năm lệch khoảng 0,5 °C (Turbill và cs. 2011).');
    api.note('⚠️ Khoảng nhiệt độ trên thanh kéo, các ngưỡng bắt đầu run và bắt đầu bay hơi mạnh, mức co giãn mạch là hình <b>minh hoạ</b>. Mạch máu trong thân hươu là sơ đồ giản lược. Cách làm mát bằng bay hơi nước khác nhau tuỳ loài: người đổ mồ hôi, chó thở gấp.');
    K.source(api, 'Điểm chuẩn, điều hoà ngược, co mạch, giãn mạch, run, vùng dưới đồi: OpenStax Biology, mục 33.3; OpenStax Anatomy & Physiology, tổng kết chương 1. Người đổ mồ hôi, chó thở gấp: OpenStax Biology 2e, mục 1.2. Thân nhiệt hươu đỏ: Turbill, Ruf, Mang và Arnold 2011, J Exp Biol 214:963–970, doi:10.1242/jeb.052282.');
    K.legend(api, [[0xE5483F, 'động mạch'], [0x4A6FE0, 'tĩnh mạch'], [0xF97316, 'nhiệt toả ra']]);
    const word = (v, a, b, c) => (v < 0.34 ? a : v < 0.67 ? b : c);
    function upd() {
      fK = RESP.f(Ta); sK = RESP.s(Ta); eK = RESP.e(Ta);
      const cold = Ta < 8, hot = Ta > 22;
      pill.innerHTML = `🌡 Môi trường: <b>${deg(Ta)} °C</b><br>🦌 Thân nhiệt: vẫn khoảng <b>39 °C</b>`;
      resp.set('<b>Cơ thể đang đáp ứng</b>' + bar12('Máu tới da và chân', fK, '#E5483F', fWord(fK)) + bar12('Run cơ sinh nhiệt', sK, '#7C3AED', sK <= 0 ? 'không' : word(sK, 'nhẹ', 'vừa', 'mạnh')) + bar12('Bay hơi nước', eK, '#38BDF8', eK <= 0 ? 'ít' : word(eK, 'tăng', 'nhiều', 'rất nhiều')));
      const step = (t, on) => `<div style="padding:3px 8px;margin:3px 0;border-radius:8px;${on ? 'background:#FEF3C7;font-weight:800' : 'background:#F1F5F9'}">${t}</div>`;
      loop.set('<b>Vòng điều hoà</b>' + step(cold ? '① Trời lạnh: cơ thể mất nhiệt nhanh hơn' : hot ? '① Trời nóng: cơ thể khó thải nhiệt hơn' : '① Nhiệt độ dễ chịu: mất nhiệt vừa phải', true)
        + step('② Bộ phận cảm nhận nhiệt báo tin về não', cold || hot) + step('③ Trung khu điều hoà ở vùng dưới đồi ra lệnh', cold || hot)
        + step(cold ? '④ Mạch máu dưới da co lại, cơ run' : hot ? '④ Mạch máu dưới da giãn ra, tăng bay hơi nước' : '④ Chỉ cần chỉnh nhẹ lượng máu tới da', true) + step('⑤ Thân nhiệt giữ quanh mức chuẩn', true));
      vsL.set(fK < 0.4 ? 'Mạch máu dưới da co lại: giữ nhiệt' : fK >= 0.8 ? 'Mạch máu dưới da giãn ra: thải nhiệt' : 'Máu tới da ở mức vừa'); shL.show(sK > 0.05); evL.show(eK > 0.05);
      deer.innerMats[0].opacity = 0.3 + 0.7 * fK; deer.innerMats[1].opacity = 0.3 + 0.7 * fK;
      heat.forEach((h, i) => h.set(i === 0 ? 0.25 + 0.75 * fK : i === 1 ? clamp((fK - 0.3) * 1.6) : clamp((fK - 0.6) * 2.5)));
      vap.p.visible = eK > 0.02; snow.p.visible = Ta <= 0;
    }
    upd();
    const base = dg.position.clone();
    api.onFrame((dt, t) => {
      F.tick(dt, t);
      heat.forEach(h => h.tick(dt));
      // run cơ: cả thân rung rất nhẹ và nhanh
      dg.position.set(base.x + 0.012 * sK * Math.sin(t * 61), base.y, base.z + 0.009 * sK * Math.sin(t * 47 + 1));
      if (vap.p.visible) { vs.forEach((q, i) => { q.t += dt * (0.35 + 0.5 * eK); if (q.t >= 1 || (!q.x && !q.y)) { const s0 = vapSrc(); q.x = s0[0]; q.y = s0[1]; q.z = s0[2]; q.t = q.t >= 1 ? 0 : q.t; } const on = i < vap.n * (0.25 + 0.75 * eK); vap.a[i * 3] = q.x + 0.05 * Math.sin(q.t * 9 + i); vap.a[i * 3 + 1] = on ? q.y + q.t * 0.7 : -9; vap.a[i * 3 + 2] = q.z + 0.05 * Math.cos(q.t * 7 + i); }); vap.p.geometry.attributes.position.needsUpdate = true; vap.p.material.opacity = 0.35 + 0.5 * eK; }
      if (snow.p.visible) { sn.forEach((q, i) => { q.y -= q.v * dt; if (q.y < 0) q.y = 3.2; snow.a[i * 3] = q.x + 0.08 * Math.sin(t * 0.9 + q.ph); snow.a[i * 3 + 1] = q.y; snow.a[i * 3 + 2] = q.z; }); snow.p.geometry.attributes.position.needsUpdate = true; }
    });
    api.data(() => {
      const xs = [-10, -5, 0, 5, 10, 15, 20, 25, 30], f = RESP.f, s = RESP.s, e = RESP.e;
      return { title: 'Nhiệt độ môi trường đổi nhiều, thân nhiệt gần như không đổi', sub: 'Hai đường thân nhiệt là mức thấp nhất và cao nhất đo được quanh năm ở hươu đỏ sống ngoài trời (nhiệt độ trong dạ cỏ, Turbill và cs. 2011); nghiên cứu đó không đo ở từng mức nhiệt độ trên thanh kéo. Ba cột đáp ứng là minh hoạ.',
        chart: { type: 'line', title: 'Thân nhiệt theo nhiệt độ môi trường', xMin: -10, xMax: 30, yMin: -10, yMax: 50, xLabel: 'Nhiệt độ môi trường (°C)', yLabel: '°C',
          series: [{ name: 'Môi trường', color: '#0EA5E9', points: [[-10, -10], [30, 30]] }, { name: 'Thân nhiệt cao nhất 39,1', color: '#EF4444', points: [[-10, TB12.hi], [30, TB12.hi]] }, { name: 'Thân nhiệt thấp nhất 38,6', color: '#F97316', points: [[-10, TB12.lo], [30, TB12.lo]] }, { name: 'Đang đặt', color: '#7C3AED', points: [[Ta, Ta]] }] },
        table: { head: ['Nhiệt độ môi trường (°C)', 'Thân nhiệt hươu đỏ (°C)', 'Máu tới da', 'Run cơ', 'Bay hơi nước'], rows: xs.map(x => [deg(x), '38,6–39,1', fWord(f(x)), s(x) <= 0 ? 'không' : word(s(x), 'nhẹ', 'vừa', 'mạnh'), e(x) <= 0 ? 'ít' : word(e(x), 'tăng', 'nhiều', 'rất nhiều')]) } };
    });
  }
  M.register('TBM12', { title: 'Đặc điểm chung của các cấp độ tổ chức sống: hệ mở, tự điều chỉnh', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng to', tabs: [{ t: 'Hệ mở', v: 'open' }, { t: 'Tự điều chỉnh', v: 'homeo' }], build(api, tab) { tbm12(api, tab); } });

  // =====================================================================================================
  // «ẢNH THẬT», «THỬ TÀI» và 10 CÂU ÔN TẬP của các mô hình Khu 1 (Phòng mô hình Lab Tế bào học).
  // ẢNH: lấy từ Wikimedia Commons, giấy phép mở, nhúng bằng link (không lưu trên máy chủ của Nhà Láp). Tên tệp, tác giả, giấy phép đọc ngày 01/01/2027:
  //   - «The Earth seen from Apollo 17.jpg»: đọc trang mô tả của tệp (NASA / phi hành đoàn Apollo 17; phạm vi công cộng vì do NASA tạo ra; chụp 07/12/1972, cách Trái Đất khoảng 29.400 km).
  //   - «Sikahjort.jpg»: đọc bản sao trang mô tả của tệp (Malene Thyssen; CC BY-SA 3.0; hươu sao ở Skandinavisk Dyrepark, Đan Mạch, 10/9/2005). Đã xem ảnh lúc 18:42 ngày 01/01/2027: hai con hươu không có gạc đang gặm cỏ, lông có đốm trắng, thấy mảng mông trắng.
  //     Ảnh Trái Đất cũng đã xem: mặt có châu Phi, bán đảo Ả Rập, châu Nam Cực, đúng như mô tả.
  //   - «Mitochondria, mammalian lung - TEM (2).jpg» và «Carbon atoms in graphene.jpg»: đã đọc và đã dùng ở Lab Hóa sinh (đọc ngày 26/12/2026).
  //   CÒN THIẾU (chưa tìm được ảnh có giấy phép mở đọc được trang mô tả): khu rừng (hệ sinh thái, quần xã), nhóm hươu sao (quần thể), quả tim, tiêu bản mô cơ tim, tế bào cơ tim.
  //   Mô hình 1.2 chưa có ảnh thật: còn thiếu ảnh nhiệt (hồng ngoại) của thú có giấy phép mở.
  //   Nguồn câu ôn tập của mô hình 1.2: xem phần đầu của mã mô hình 1.2 (OpenStax Biology 2e mục 6.3 và 1.2; OpenStax Biology mục 33.3; OpenStax Anatomy & Physiology, tổng kết chương 1; Turbill và cs. 2011).
  // CÂU ÔN TẬP: q câu hỏi; o bốn phương án; a vị trí đáp án đúng (0 = A); e lời giải thích; h gợi ý khi chọn sai. Chỉ hỏi điều mô hình cho thấy.
  //   Nguồn của nội dung: OpenStax Biology 2e, mục 1.2 (thứ tự và định nghĩa các cấp; tế bào là đơn vị nhỏ nhất của sự sống) và mục 4.2 (tế bào động vật, thực vật cỡ 10–100 µm);
  //   Lobo 2008, Nature Education 1(1):141 (đặc tính nổi trội).
  // =====================================================================================================
  const PD = 'Phạm vi công cộng', CC0 = ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.vi'], SA3 = ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/deed.vi'];
  const P = (f, t, by, lic, n, x) => Object.assign({ f, t, by, lic: Array.isArray(lic) ? lic[0] : lic, lu: Array.isArray(lic) ? lic[1] : '', n }, x || {});

  NL.PHOTOS = Object.assign(NL.PHOTOS || {}, {
    TBM11: [
      P('The Earth seen from Apollo 17.jpg', 'Trái Đất chụp từ tàu Apollo 17 ngày 7/12/1972, khi tàu cách Trái Đất khoảng 29.\u2060400 km: thấy châu Phi, bán đảo Ả Rập và châu Nam Cực (theo mô tả của trang ảnh)', 'NASA / phi hành đoàn Apollo 17', PD,
        'Mô hình đang ở cấp 1, sinh quyển. Sinh quyển là lớp mỏng có sự sống phủ quanh quả cầu này: đất liền, nước và một phần khí quyển. Ảnh chụp mặt có châu Phi, còn quả cầu trong mô hình quay về phía Đông Nam Á.', { sl: ['Cấp', 1] }),
      P('Sikahjort.jpg', 'Hai con hươu sao (<i>Cervus nippon</i>) đang gặm cỏ ở vườn thú Skandinavisk Dyrepark, Đan Mạch, tháng 9/2005', 'Malene Thyssen', SA3,
        'Mô hình đang ở cấp 5, cơ thể. Hai con hươu trong ảnh không có gạc (chỉ hươu đực mới có gạc). Em so bộ lông có đốm trắng và mảng mông trắng của chúng với con hươu đực của mô hình.', { sl: ['Cấp', 5] }),
      P('Mitochondria, mammalian lung - TEM (2).jpg', 'Ti thể trong mô phổi động vật có vú dưới kính hiển vi điện tử truyền qua (thước 200 nm)', 'Louisa Howard', PD,
        'Mô hình đang ở cấp 10, bào quan. Em tìm trong ảnh: hai lớp màng bao ngoài và các nếp gấp bên trong (mào). Các mào là màng trong gấp lại; enzyme ATP synthase nằm trên màng này.', { sl: ['Cấp', 10] }),
      P('Carbon atoms in graphene.jpg', 'Graphene dưới kính hiển vi lực nguyên tử: các nguyên tử carbon xếp thành mạng ô sáu cạnh (thước 0,5 nm; theo mô tả của người chụp)', 'AFM real', CC0,
        'Mô hình đang ở cấp 13, nguyên tử. Ảnh này chụp nguyên tử carbon, không phải nguyên tử phosphorus của mô hình, nhưng cho thấy nguyên tử là vật có thật và đo được: thước trong ảnh chỉ dài nửa nanômét.', { sl: ['Cấp', 13] })
    ]
  });

  NL.CHALLENGE = Object.assign(NL.CHALLENGE || {}, {
    TBM11: {
      spots: { tab: 'main', items: [['Ánh sáng mặt trời', 'Nguồn năng lượng từ ngoài chiếu vào khu rừng'], ['Không khí', 'Thành phần vô sinh ở thể khí'], ['Nước suối', 'Thành phần vô sinh ở thể lỏng'], ['Đất, đá', 'Thành phần vô sinh ở thể rắn'], ['Các sinh vật', 'Phần hữu sinh của hệ sinh thái, tức quần xã']] },
      steps: { t: 'Xếp 13 cấp độ tổ chức của thế giới sống từ NHỎ tới LỚN', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ cấp nhỏ nhất.',
        items: ['Nguyên tử', 'Phân tử', 'Đại phân tử', 'Bào quan', 'Tế bào', 'Mô', 'Cơ quan', 'Hệ cơ quan', 'Cơ thể', 'Quần thể', 'Quần xã', 'Hệ sinh thái', 'Sinh quyển'],
        done: 'Trong 13 cấp này, tế bào là cấp nhỏ nhất còn sống. Em kéo thanh của mô hình để đi lại cả chặng đường.' }
    },
    TBM12: {
      spots: { tab: 'open', items: [['Thức ăn', 'Dòng vào cung cấp chất dinh dưỡng và năng lượng'], ['=Nước', 'Dòng vào ở thể lỏng'], ['=O₂', 'Chất khí cơ thể lấy vào'], ['=CO₂', 'Chất khí cơ thể thải ra'], ['=Nhiệt', 'Năng lượng toả ra môi trường'], ['Phân và nước tiểu', 'Chất thải đi ra khỏi cơ thể']] },
      steps: { t: 'Trời trở lạnh: xếp các bước của vòng điều hoà thân nhiệt theo thứ tự', items: ['Nhiệt độ môi trường giảm, cơ thể mất nhiệt nhanh hơn', 'Bộ phận cảm nhận nhiệt báo tin về não', 'Trung khu điều hoà ở vùng dưới đồi ra lệnh', 'Mạch máu dưới da co lại, cơ run để sinh thêm nhiệt', 'Thân nhiệt được giữ quanh mức chuẩn'],
        done: 'Đó là một vòng điều hoà ngược: lệch về phía nào thì cơ thể đáp ứng theo chiều ngược lại. Em xem lại ở tab «Tự điều chỉnh».' }
    }
  });

  NL.QUIZ = Object.assign(NL.QUIZ || {}, {
    TBM11: [
      { q: 'Cấp độ tổ chức nào là cấp nhỏ nhất vẫn được coi là sống?', o: ['Nguyên tử', 'Đại phân tử', 'Bào quan', 'Tế bào'], a: 3,
        e: 'Tế bào là đơn vị cấu trúc và chức năng nhỏ nhất của cơ thể sống. Nguyên tử, phân tử, đại phân tử và bào quan khi tách riêng thì không thực hiện được đầy đủ các hoạt động sống.', h: 'Em kéo thanh của mô hình và tìm cấp có dấu ★.' },
      { q: 'Trong 13 cấp của mô hình, cấp nào đứng ngay trên cấp tế bào?', o: ['Bào quan', 'Mô', 'Cơ quan', 'Cơ thể'], a: 1,
        e: 'Nhiều tế bào giống nhau cùng thực hiện một chức năng hợp thành mô. Trong mô hình, các tế bào cơ tim nối đầu với nhau thành mô cơ tim. Bào quan là cấp đứng ngay dưới tế bào.', h: 'Em đứng ở cấp tế bào rồi bấm nút − một lần.' },
      { q: 'Thứ tự nào sau đây đi đúng từ cấp nhỏ tới cấp lớn?', o: ['Tế bào → mô → cơ quan → hệ cơ quan', 'Mô → tế bào → cơ quan → hệ cơ quan', 'Tế bào → cơ quan → mô → hệ cơ quan', 'Cơ quan → mô → tế bào → hệ cơ quan'], a: 0,
        e: 'Các tế bào hợp thành mô, nhiều loại mô hợp thành cơ quan, các cơ quan cùng làm một việc hợp thành hệ cơ quan. Trong mô hình: tế bào cơ tim → mô cơ tim → tim → hệ tuần hoàn.', h: 'Em bấm nút − bốn lần, bắt đầu từ cấp tế bào, và đọc tên từng cấp.' },
      { q: 'Quần thể hươu sao trong mô hình gồm những gì?', o: ['Mọi sinh vật sống trong khu rừng này', 'Một con hươu sao đực đang đi lẻ', 'Các con hươu sao sống trong khu rừng', 'Hươu sao cùng đất, nước và không khí'], a: 2,
        e: 'Quần thể là tập hợp các cá thể cùng loài sống trong một khu vực. Một con hươu là một cơ thể. Mọi sinh vật của khu rừng là quần xã. Quần xã cùng với đất, nước, không khí, ánh sáng là hệ sinh thái.', h: 'Ở cấp quần thể, em đếm các vòng sáng màu vàng: mỗi vòng đánh dấu con gì?' },
      { q: 'Hệ sinh thái khác quần xã ở điểm nào?', o: ['Hệ sinh thái chỉ gồm một loài sinh vật', 'Hệ sinh thái có thêm môi trường vô sinh', 'Hệ sinh thái không có các loài thực vật', 'Hệ sinh thái luôn nhỏ hơn một quần xã'], a: 1,
        e: 'Quần xã là mọi quần thể sinh vật cùng sống trong một khu vực. Hệ sinh thái gồm quần xã đó cùng với môi trường vô sinh của nó: ánh sáng, không khí, nước, đất đá.', h: 'Em so các nhãn ở cấp quần xã với các nhãn ở cấp hệ sinh thái: cấp nào có thêm ánh sáng, nước, đất đá?' },
      { q: 'Cấp độ tổ chức nào lớn nhất trong mô hình?', o: ['Hệ sinh thái', 'Quần xã', 'Quần thể', 'Sinh quyển'], a: 3,
        e: 'Sinh quyển là tập hợp mọi hệ sinh thái trên Trái Đất, tức mọi vùng có sự sống: đất liền, nước và một phần khí quyển. Vì vậy mô hình bắt đầu từ cả quả cầu Trái Đất.', h: 'Em bấm nút − cho tới khi không lùi ra được nữa.' },
      { q: 'Bào quan nào được phóng to ở cấp bào quan của mô hình?', o: ['Ti thể', 'Lục lạp', 'Nhân', 'Ribosome'], a: 0,
        e: 'Tế bào cơ tim có rất nhiều ti thể xếp thành hàng giữa các tơ cơ. Ti thể là nơi tạo ra phần lớn ATP cho tế bào. Mô hình phóng vào một ti thể, rồi tới enzyme ATP synthase nằm trên màng trong của nó.', h: 'Em kéo thanh tới cấp 10 và đọc tên bào quan.' },
      { q: '«Đặc tính nổi trội» của một cấp tổ chức là gì?', o: ['Đặc tính mà từng phần riêng lẻ của nó đã có', 'Đặc tính chỉ có ở cấp lớn nhất là sinh quyển', 'Đặc tính chỉ xuất hiện khi các phần hợp lại', 'Đặc tính giống hệt nhau ở mọi cấp tổ chức'], a: 2,
        e: 'Khi các phần nhỏ ghép lại và tương tác với nhau thành một cấp lớn hơn thì xuất hiện những đặc tính mà từng phần riêng lẻ không có. Ví dụ: các đại phân tử tách riêng thì không sống, còn tế bào do chúng tạo nên thì sống.', h: 'Em đọc dòng «So với cấp nhỏ hơn, có thêm» ở bảng bên phải của vài cấp.' },
      { q: 'Enzyme ATP synthase trong mô hình thuộc cấp độ tổ chức nào?', o: ['Nguyên tử', 'Đại phân tử', 'Bào quan', 'Tế bào'], a: 1,
        e: 'ATP synthase là một cỗ máy gồm nhiều chuỗi polypeptide; mỗi chuỗi là một đại phân tử protein do rất nhiều amino acid nối lại. Nó lớn hơn hẳn một phân tử nhỏ như ATP nhưng chỉ là một phần của bào quan ti thể.', h: 'Em kéo thanh tới cấp 11 và đọc tên cấp.' },
      { q: 'Thước tỉ lệ của mô hình dùng đơn vị nào khi em đứng ở cấp tế bào?', o: ['Kilômét (km)', 'Mét (m)', 'Nanômét (nm)', 'Micrômét (µm)'], a: 3,
        e: 'Tế bào cơ tim trong mô hình dài khoảng 100 µm (1 µm bằng một phần triệu mét). Tế bào động vật và thực vật thường chỉ cỡ 10–100 µm nên phải dùng kính hiển vi mới thấy. Xuống tới phân tử và nguyên tử thì thước đổi sang nanômét.', h: 'Em đứng ở cấp tế bào và đọc thước tỉ lệ ở góc dưới bên trái.' }
    ],
    TBM12: [
      { q: 'Vì sao cơ thể con hươu được gọi là một hệ mở?', o: ['Vì nó luôn trao đổi chất và năng lượng với môi trường', 'Vì nó chỉ sống được ở nơi trống trải và thoáng đãng', 'Vì nó không có lớp da bao bọc kín toàn bộ cơ thể', 'Vì nó có thể di chuyển tự do từ nơi này sang nơi khác'], a: 0,
        e: 'Hệ mở là hệ luôn trao đổi vật chất và năng lượng với môi trường. Con hươu lấy vào thức ăn, nước, O₂ và trả ra CO₂, nhiệt, chất thải. Mọi cơ thể sống đều là hệ mở.', h: 'Em xem các luồng đi vào và đi ra khỏi con hươu ở tab «Hệ mở».' },
      { q: 'Trong mô hình, ba dòng nào đi VÀO cơ thể con hươu?', o: ['CO₂, nhiệt, nước tiểu', 'Thức ăn, nước, O₂', 'Thức ăn, CO₂, nhiệt', 'Nước, O₂, nước tiểu'], a: 1,
        e: 'Con hươu lấy từ môi trường thức ăn (cỏ, lá cây), nước và khí O₂. CO₂, nhiệt, phân và nước tiểu là các dòng đi ra.', h: 'Ở tab «Hệ mở», em nhìn hướng mũi tên của từng luồng: luồng nào chĩa vào miệng và mũi?' },
      { q: 'Trong mô hình, dòng nào sau đây đi RA khỏi cơ thể con hươu?', o: ['O₂', 'Thức ăn', 'Nước uống', 'CO₂'], a: 3,
        e: 'Cơ thể trả ra môi trường khí CO₂ (khí thải của hô hấp tế bào), nhiệt, phân và nước tiểu. O₂, thức ăn và nước uống là các dòng đi vào.', h: 'Ở tab «Hệ mở», em tìm luồng màu xám đi từ mũi con hươu ra ngoài.' },
      { q: 'Ở người, thiếu thứ nào sau đây thì chịu được thời gian ngắn nhất?', o: ['Thức ăn', 'Nước', 'Oxygen', 'Ánh sáng'], a: 2,
        e: 'Người chỉ chịu được vài phút không có oxygen, vài ngày không có nước, vài tuần không có chất dinh dưỡng. Vì vậy trong mô hình, thanh «O₂ trong máu» cạn nhanh nhất khi bị chặn.', h: 'Em lần lượt chặn từng dòng vào và so xem thanh nào cạn nhanh nhất.' },
      { q: 'Điều gì xảy ra trong mô hình khi một dòng vào bị chặn đủ lâu?', o: ['Cơ thể tự tạo ra chất đang thiếu để bù lại', 'Các dòng ra mạnh lên để bù cho dòng vào', 'Phần dự trữ cạn, các hoạt động sống dừng lại', 'Cơ thể chuyển thành hệ kín và vẫn sống tiếp'], a: 2,
        e: 'Khi một dòng vào bị chặn, phần dự trữ của nó trong cơ thể giảm dần; khi cạn thì các hoạt động sống dừng lại và không còn dòng nào đi ra. Một cơ thể bị cắt khỏi môi trường thì không tồn tại được.', h: 'Em bật «Chặn O₂», chờ thanh «O₂ trong máu» cạn rồi đọc thông báo.' },
      { q: 'Khi nhiệt độ môi trường đổi từ −10 °C lên 30 °C, thân nhiệt của con hươu thay đổi thế nào?', o: ['Tăng thêm khoảng 40 °C', 'Giảm đi khoảng 40 °C', 'Gần như không đổi', 'Tăng rồi giảm liên tục'], a: 2,
        e: 'Thân nhiệt của thú được giữ quanh một mức chuẩn dù môi trường thay đổi. Ở hươu đỏ sống ngoài trời quanh năm, nhiệt độ trong dạ cỏ trung bình ngày chỉ lệch khoảng 0,5 °C giữa mùa xuân và mùa đông (khoảng 39,1 °C và 38,6 °C).', h: 'Ở tab «Tự điều chỉnh», em kéo thanh nhiệt độ rồi mở 📊 Số liệu để xem đồ thị.' },
      { q: 'Khi trời lạnh, mạch máu dưới da của con hươu thay đổi thế nào?', o: ['Giãn ra để thải bớt nhiệt', 'Co lại để giữ nhiệt', 'Giữ nguyên như lúc ấm', 'Ngừng hẳn việc dẫn máu'], a: 1,
        e: 'Mạch máu dưới da co lại thì ít máu ấm chảy sát mặt da hơn, nên cơ thể mất ít nhiệt ra môi trường. Khi trời nóng thì ngược lại: mạch giãn ra để thải nhiệt.', h: 'Em kéo thanh nhiệt độ xuống −10 °C và đọc thanh «Máu tới da và chân».' },
      { q: 'Khi trời lạnh, run cơ giúp cơ thể bằng cách nào?', o: ['Sinh thêm nhiệt', 'Thải bớt nhiệt', 'Giảm nhịp thở', 'Làm khô bộ lông'], a: 0,
        e: 'Khi run, các cơ co rút liên tục và đốt thêm nhiên liệu, nhờ đó sinh thêm nhiệt để bù cho phần nhiệt mất ra môi trường.', h: 'Em kéo thanh nhiệt độ xuống dưới 8 °C và đọc nhãn mới hiện trên thân con hươu.' },
      { q: 'Khi trời nóng, bay hơi nước giúp cơ thể bằng cách nào?', o: ['Giữ nhiệt lại trong cơ thể', 'Sinh thêm nhiệt cho cơ thể', 'Làm mạch máu dưới da co lại', 'Mang bớt nhiệt ra khỏi cơ thể'], a: 3,
        e: 'Nước bay hơi lấy nhiệt của cơ thể mang đi, nên cơ thể mát hơn. Cách làm mát bằng bay hơi nước khác nhau tuỳ loài: người đổ mồ hôi, chó thở gấp.', h: 'Em kéo thanh nhiệt độ lên 30 °C và đọc nhãn mới hiện ở đầu con hươu.' },
      { q: 'Trong vòng điều hoà thân nhiệt, bộ phận nào của não ra lệnh cho cơ thể đáp ứng?', o: ['Tiểu não', 'Vùng dưới đồi', 'Hành não', 'Vỏ não thị giác'], a: 1,
        e: 'Trung khu điều hoà thân nhiệt nằm ở vùng dưới đồi. Nó nhận tin từ các bộ phận cảm nhận nhiệt rồi ra lệnh cho mạch máu, cơ và các bộ phận khác đáp ứng, giữ thân nhiệt quanh mức chuẩn. Đó là điều hoà ngược.', h: 'Ở tab «Tự điều chỉnh», em đọc bước ③ của «Vòng điều hoà».' }
    ]
  });
})();
