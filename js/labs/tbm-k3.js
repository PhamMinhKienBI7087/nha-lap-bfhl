// Phòng mô hình Lab Tế bào học · Khu 3 «Trao đổi chất và chuyển hoá năng lượng ở tế bào»
//   TBM31 · 3.1 Vận chuyển thụ động và chủ động qua màng
//   TBM32 · 3.2 Nhập bào và xuất bào
//   TBM33 · 3.3 Chuỗi truyền electron trên màng thylakoid (pha sáng quang hợp)
//   TBM34 · 3.4 Chuỗi truyền electron và tổng hợp ATP ở màng trong ti thể
// Gói này chỉ nạp khi học sinh mở một trong các mô hình trên (js/labs/manifest.js). Hình do Nhà Láp tự dựng bằng mã; protein vẽ theo toạ độ thật lấy từ RCSB PDB.
// Nguồn của từng con số ghi ngay tại chỗ dùng và ghi đầy đủ trong sổ nguồn của Project («Nguồn tham khảo Nhà Láp – Phòng mô hình Lab Tế bào học – Khu 3»).
// LƯU Ý KHI VIẾT CHỮ: web tự đổi «chữ số.chữ số» thành dấu phẩy thập phân (js/vn.js). Số hàng nghìn và mã tham chiếu (mục 5.2, mô hình 2.4) phải chèn \u2060 sau dấu chấm.
(function () {
  'use strict';
  const M = NL.mhKit, K = M.K;
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };   // 0 → 1 mượt khi x đi từ a tới b
  const clamp = (x, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const vn = (v, d) => M.vn(v, d);   // số viết kiểu Việt: dấu phẩy thập phân
  const small = api => (api.el.clientHeight || 600) < 500;
  // đăng kí mô hình của Khu 3: nhãn không được đè lên thanh tiêu đề và hàng tab
  const reg = (id, def) => { const b = def.build; def.build = function (api, tab) { ['.m3d-title', '.m3d-tabs'].forEach(q => { const e = api.el.querySelector(q); if (e) api.keepOut(e); }); return b.call(def, api, tab); }; M.register(id, def); };
  // ô chữ nổi trên khung 3D (đồng hồ, trạng thái): nằm góc dưới bên trái, nhãn tự tránh
  // giữ một ô nổi khỏi đè lên hàng tab (side 'top') hoặc hàng nút phía dưới (side 'bottom') khi các hàng đó xuống dòng, ví dụ lúc mở «Ảnh thật» làm khung mô hình hẹp lại
  function dock(api, el, side, base) {
    let pos = base, k = 0; el.style[side] = base + 'px';
    api.onFrame(() => { if ((k++ % 15) !== 0) return; const r1 = el.getBoundingClientRect(); if (!r1.height) return; let want = base;
      if (side === 'top') { let b = 0; ['.m3d-tabs', '.m3d-title'].forEach(q => { const x = api.el.querySelector(q), r = x && x.getBoundingClientRect(); if (r && r.height > 0) b = Math.max(b, r.bottom); }); want = Math.max(base, pos + (b + 6 - r1.top)); }
      else { const x = api.el.querySelector('.m3d-tools'), r = x && x.getBoundingClientRect(); if (r && r.height > 0) want = Math.max(base, pos + (r1.bottom - (r.top - 6))); }
      if (Math.abs(want - pos) > 1) { pos = want; el.style[side] = Math.round(pos) + 'px'; } });
  }
  function pillBox(api, o = {}) {
    const el = api.overlay('', 'hs-ov');
    Object.assign(el.style, { left: '14px', bottom: small(api) ? '62px' : '74px', background: 'rgba(15,23,42,.86)', color: '#F8FAFC', borderRadius: '12px', padding: '7px 12px', fontWeight: '800', fontSize: small(api) ? '13px' : '15px', lineHeight: '1.35', pointerEvents: 'none', maxWidth: '62%' }, o.style || {});
    api.keepOut(el, true); if (!(o.style && (o.style.bottom || o.style.top))) dock(api, el, 'bottom', small(api) ? 62 : 74);
    return { el, set(h) { if (el._h !== h) { el._h = h; el.innerHTML = h; } } };
  }
  // thanh ngang nhỏ trong bảng bên: tên, giá trị, độ dài theo tỉ lệ k (0–1)
  const barRow = (name, val, k, color) => `<div style="margin:5px 0 2px;display:flex;justify-content:space-between;gap:8px"><span>${name}</span><b>${val}</b></div><div style="height:9px;border-radius:6px;background:#E2E8F0;overflow:hidden"><i style="display:block;height:100%;width:${(clamp(k) * 100).toFixed(1)}%;background:${color};border-radius:6px"></i></div>`;
  // danh sách các bước, bước đang diễn ra được tô nổi
  const stepList = (title, steps, cur, bg, fg) => `<b>${title}</b>` + steps.map((s, i) => `<div style="margin-top:4px;padding:3px 7px;border-radius:8px;${i === cur ? `background:${bg || '#DCFCE7'};font-weight:800;color:${fg || '#14532D'}` : 'color:#475569'}">${i + 1}. ${s}</div>`).join('');

  // ---------- mảng màng: lớp kép phospholipid đứng yên, 1 đơn vị dựng = 1 nm ----------
  // holes: [{ x, z, r }] hoặc block: [hàm (x, z) → true] là chỗ protein chiếm trong màng (không đặt lipid). Đầu ưa nước là khối cầu nhỏ, hai đuôi là hai que.
  const MEM = { HY: 2.1, DX: 0.87 };
  function slab(api, parent, o) {
    const T = api.T, W = o.W, D = o.D, HY = MEM.HY, DX = MEM.DX, DZ = DX * 0.866, nx = Math.floor(W / DX), nz = Math.floor(D / DZ), holes = o.holes || [], block = o.block || [], g = api.group(parent), rnd = api.rand(o.seed || 17);
    const cyl = (len, r) => { const c = new T.CylinderGeometry(r, r, len, 4, 1, true); c.translate(0, -len / 2, 0); return c; };
    const tailG = (() => { const a = cyl(1.7, 0.075); a.translate(-0.15, -0.3, 0); const b1 = cyl(0.9, 0.075); b1.translate(0.15, -0.3, 0); const b2 = cyl(0.85, 0.075); b2.rotateZ(Math.PI / 6); b2.translate(0.15, -1.2, 0); return M.mergeGeos(api, [a, b1, b2]); })();
    const headG = new T.OctahedronGeometry(0.37, 1), d = new T.Object3D(), out = { g, W, D, HY, leaf: [] };
    [1, -1].forEach(side => {
      const sites = [];
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = -W / 2 + (i + 0.5 + (j % 2 ? 0.25 : -0.25)) * DX, z = -D / 2 + (j + 0.5) * DZ; if (!holes.some(h => (x - h.x) ** 2 + (z - h.z) ** 2 < h.r * h.r) && !block.some(f => f(x, z))) sites.push([x, z]); }
      const heads = new T.InstancedMesh(headG, api.mat(side > 0 ? 0x3B82F6 : 0x60A5FA, { roughness: 0.45 }), sites.length), tails = new T.InstancedMesh(tailG, api.mat(0xFDE9A8, { roughness: 0.7 }), sites.length);
      sites.forEach((s, k) => { d.position.set(s[0], side * HY, s[1]); d.rotation.set(side > 0 ? 0 : Math.PI, rnd() * 6.283, 0); d.scale.setScalar(1); d.updateMatrix(); heads.setMatrixAt(k, d.matrix); tails.setMatrixAt(k, d.matrix); });
      [heads, tails].forEach(m => { m.instanceMatrix.needsUpdate = true; m.userData.noPick = true; m.frustumCulled = false; g.add(m); });
      out.leaf.push({ heads, tails, n: sites.length });
    });
    return out;
  }
  // vùng protein chiếm trong màng, nhìn từ trên xuống: trả về hàm blocked(x, z) theo toạ độ của khung. Lấy mọi Cα có |y| < yMax, nới thêm pad, rồi bít các hốc kín bên trong (để lipid không lọt vào giữa protein).
  function footprint(chains, o = {}) {
    const ox = o.x || 0, oz = o.z || 0, pad = o.pad == null ? 0.6 : o.pad, yMax = o.yMax || 2.7, c = 0.3, R = o.R || 6, n = Math.ceil(2 * R / c), g = new Uint8Array(n * n), pr = Math.ceil(pad / c);
    chains.forEach(ch => { for (let i = 0; i < ch.ca.length / 3; i++) { if (Math.abs(ch.ca[i * 3 + 1] * 0.01) > yMax) continue; const gx = Math.floor((ch.ca[i * 3] * 0.01 + R) / c), gz = Math.floor((ch.ca[i * 3 + 2] * 0.01 + R) / c);
      for (let a = -pr; a <= pr; a++) for (let b = -pr; b <= pr; b++) { if (a * a + b * b > pr * pr) continue; const X = gx + a, Z = gz + b; if (X >= 0 && Z >= 0 && X < n && Z < n) g[Z * n + X] = 1; } } });
    const out = new Uint8Array(n * n), st = []; for (let i = 0; i < n; i++) st.push(i, (n - 1) * n + i, i * n, i * n + n - 1);
    while (st.length) { const k = st.pop(); if (out[k] || g[k]) continue; out[k] = 1; const X = k % n, Z = (k - X) / n; if (X > 0) st.push(k - 1); if (X < n - 1) st.push(k + 1); if (Z > 0) st.push(k - n); if (Z < n - 1) st.push(k + n); }
    return (x, z) => { const X = Math.floor((x - ox + R) / c), Z = Math.floor((z - oz + R) / c); return X >= 0 && Z >= 0 && X < n && Z < n && !out[Z * n + X]; };
  }
  // vùng protein chiếm trong không gian (lưới 3 chiều, nới thêm pad): trả về hàm inside(x, y, z). Dùng để hạt tự do không đi xuyên qua protein.
  function occupancy(chains, o = {}) {
    const pad = o.pad == null ? 0.55 : o.pad, c = 0.45, lo = o.lo || [-7, -12, -7], hi = o.hi || [7, 6, 7], n = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / c)), g = new Uint8Array(n[0] * n[1] * n[2]), pr = Math.ceil(pad / c);
    chains.forEach(ch => { for (let i = 0; i < ch.ca.length / 3; i++) { const q = [0, 1, 2].map(k => Math.floor((ch.ca[i * 3 + k] * 0.01 - lo[k]) / c));
      for (let a = -pr; a <= pr; a++) for (let b = -pr; b <= pr; b++) for (let d = -pr; d <= pr; d++) { if (a * a + b * b + d * d > pr * pr) continue; const X = q[0] + a, Y = q[1] + b, Z = q[2] + d; if (X >= 0 && Y >= 0 && Z >= 0 && X < n[0] && Y < n[1] && Z < n[2]) g[(Y * n[2] + Z) * n[0] + X] = 1; } } });
    return (x, y, z) => { const X = Math.floor((x - lo[0]) / c), Y = Math.floor((y - lo[1]) / c), Z = Math.floor((z - lo[2]) / c); return X >= 0 && Y >= 0 && Z >= 0 && X < n[0] && Y < n[1] && Z < n[2] && !!g[(Y * n[2] + Z) * n[0] + X]; };
  }
  // vẽ các chuỗi protein theo toạ độ Cα thật (số nguyên 0,1 Å → nm), mỗi chuỗi một màu; range: chỉ vẽ các gốc từ a tới b (đếm theo thứ tự trong chuỗi)
  function trace(api, parent, chain, color, o = {}) {
    const ca = o.range ? chain.ca.slice(o.range[0] * 3, o.range[1] * 3) : chain.ca;
    const t = K.tubeTrace(api, ca, { s: 0.01, r: o.r || 0.15, parent, sub: o.sub || 1.4, rad: o.rad || 5, color: () => color, caps: true });
    t.g.traverse(x => { x.userData.noPick = true; }); return t;
  }
  // đám hạt nhỏ (phân tử, ion) vẽ bằng một lưới lặp: pos là mảng Vector3, gọi sync() sau khi đổi vị trí
  function cloud(api, parent, n, geo, material) {
    const T = api.T, im = new T.InstancedMesh(geo, material, Math.max(1, n)), d = new T.Object3D(), pos = Array.from({ length: n }, () => new T.Vector3()), sc = new Float32Array(n).fill(1);
    im.count = n; im.userData.noPick = true; im.frustumCulled = false; (parent || api.root).add(im);
    const sync = () => { for (let i = 0; i < n; i++) { d.position.copy(pos[i]); d.scale.setScalar(sc[i]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.instanceMatrix.needsUpdate = true; };
    return { im, pos, sc, n, sync };
  }

  // ---------- mặt tròn xoay đổi hình được (dùng cho màng đang lõm vào, vươn ra, hoà vào nhau) ----------
  // Profile P = N điểm [u, rho]: u dọc trục (trục Y của lưới), rho là khoảng cách tới trục. phi = Math.PI → nửa mặt phía z ≤ 0, mặt cắt nằm trong mặt phẳng z = 0.
  function dynLathe(api, parent, N, M, material, phi) {
    const T = api.T, PHI = phi || Math.PI * 2, pos = new Float32Array(N * (M + 1) * 3), idx = [];
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + (M + 1), d = c + 1; idx.push(a, c, b, b, c, d); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const mesh = new T.Mesh(geo, material); mesh.userData.noPick = true; mesh.frustumCulled = false; (parent || api.root).add(mesh);
    const cs = [], sn = []; for (let j = 0; j <= M; j++) { cs.push(Math.cos(PHI * j / M)); sn.push(Math.sin(PHI * j / M)); }
    return { mesh, geo, N, set(P) { let k = 0; for (let i = 0; i < N; i++) { const r = P[i][1], y = P[i][0]; for (let j = 0; j <= M; j++) { pos[k++] = r * cs[j]; pos[k++] = y; pos[k++] = -r * sn[j]; } } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); } };
  }
  // lấy lại N điểm cách đều theo chiều dài của đường gấp khúc P
  function resample(P, N) {
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const tot = L[L.length - 1] || 1, out = []; let j = 0;
    for (let i = 0; i < N; i++) { const s = tot * i / (N - 1); while (j < P.length - 2 && L[j + 1] < s) j++; const f = clamp((s - L[j]) / Math.max(1e-9, L[j + 1] - L[j])); out.push([lerp(P[j][0], P[j + 1][0], f), lerp(P[j][1], P[j + 1][1], f)]); }
    out[0] = P[0].slice(); out[N - 1] = P[P.length - 1].slice(); return out;
  }
  // làm mượt quanh điểm thứ k của đường gấp khúc (bo góc chỗ hai cung gặp nhau)
  function smoothAt(P, k, w, passes) {
    for (let q = 0; q < passes; q++) { const S = P.map(p => p.slice()); for (let i = Math.max(1, k - w); i <= Math.min(P.length - 2, k + w); i++) { S[i][0] = (P[i - 1][0] + 2 * P[i][0] + P[i + 1][0]) / 4; S[i][1] = (P[i - 1][1] + 2 * P[i][1] + P[i + 1][1]) / 4; } for (let i = 0; i < P.length; i++) P[i] = S[i]; }
    return P;
  }
  // đường song song với profile, lệch d về phía pháp tuyến (dùng cho hai mặt của màng có bề dày)
  function offsetProfile(P, d) {
    return P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let tu = b[0] - a[0], tr = b[1] - a[1]; const l = Math.hypot(tu, tr) || 1; tu /= l; tr /= l; return [p[0] - tr * d, Math.max(0, p[1] + tu * d)]; });
  }
  // dải màng ở mặt cắt (mặt phẳng z): hai dải đối xứng qua trục, nửa bề rộng hw
  function cutRibbon(api, parent, N, material) {
    const T = api.T, pos = new Float32Array(N * 4 * 3), idx = [];
    for (let s = 0; s < 2; s++) for (let i = 0; i < N - 1; i++) { const a = s * N * 2 + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const mesh = new T.Mesh(geo, material); mesh.userData.noPick = true; mesh.frustumCulled = false; (parent || api.root).add(mesh);
    return { mesh, set(P, hw, z) { let k = 0; for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)]; let tu = b[0] - a[0], tr = b[1] - a[1]; const l = Math.hypot(tu, tr) || 1; tu /= l; tr /= l;
            const nu = -tr * hw, nr = tu * hw, u = P[i][0], r = P[i][1]; pos[k++] = sg * Math.max(0, r + nr); pos[k++] = u + nu; pos[k++] = z; pos[k++] = sg * Math.max(0, r - nr); pos[k++] = u - nu; pos[k++] = z; } }
        geo.attributes.position.needsUpdate = true; } };
  }
  // mặt cắt đặc (mặt phẳng z): đa giác tạo bởi profile và ảnh đối xứng của nó qua trục; vùng đệm cấp sẵn để không tạo rác mỗi khung hình
  function cutFace(api, parent, N, material) {
    const T = api.T, pos = new Float32Array(N * 2 * 3), nor = new Float32Array(N * 2 * 3), ind = new Uint16Array(N * 2 * 3), geo = new T.BufferGeometry();
    for (let i = 0; i < N * 2; i++) nor[i * 3 + 2] = 1;   // mặt phẳng: pháp tuyến luôn hướng +z (thiếu pháp tuyến thì mặt bị đen)
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setIndex(new T.BufferAttribute(ind, 1));
    const mesh = new T.Mesh(geo, material); mesh.userData.noPick = true; mesh.frustumCulled = false; (parent || api.root).add(mesh);
    return { mesh, set(P, z) { const C = []; for (let i = 0; i < P.length; i++) C.push(new T.Vector2(P[i][1], P[i][0])); for (let i = P.length - 1; i >= 0; i--) if (P[i][1] > 1e-5) C.push(new T.Vector2(-P[i][1], P[i][0]));
        const tri = T.ShapeUtils.triangulateShape(C, []); for (let i = 0; i < C.length; i++) { pos[i * 3] = C[i].x; pos[i * 3 + 1] = C[i].y; pos[i * 3 + 2] = z; }
        let k = 0; for (const f of tri) { ind[k++] = f[0]; ind[k++] = f[1]; ind[k++] = f[2]; }
        geo.attributes.position.needsUpdate = true; geo.index.needsUpdate = true; geo.setDrawRange(0, k); } };
  }
  // thước tỉ lệ tự cập nhật theo mức phóng (unit = số mét ứng với 1 đơn vị dựng); nằm góc trên bên trái, dưới hàng tab
  const niceLen3 = m => { const e = Math.floor(Math.log10(m)), b = m / Math.pow(10, e), k = b >= 5 ? 5 : b >= 2 ? 2 : 1; return k * Math.pow(10, e); };
  const lenText3 = m => { const U = [[1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']]; let u = U[U.length - 1]; for (const x of U) if (m >= x[0] * 0.9999) { u = x; break; } const v = m / u[0], d = v >= 1 ? 0 : 1; return vn(+v.toFixed(d), d) + ' ' + u[1]; };
  function liveBar(api, unit) {
    const bar = api.overlay('<div style="display:flex;align-items:flex-end;gap:8px"><i style="display:block;height:9px;border:2px solid #F8FAFC;border-top:0;box-sizing:border-box;width:100px"></i><b></b></div>', 'hs-ov');
    Object.assign(bar.style, { left: '14px', top: small(api) ? '54px' : '66px', background: 'rgba(15,23,42,.86)', color: '#F8FAFC', borderRadius: '10px', padding: '5px 10px 6px', fontWeight: '800', fontSize: '14px', pointerEvents: 'none' });
    const bi = bar.querySelector('i'), bb = bar.querySelector('b'); api.keepOut(bar); dock(api, bar, 'top', small(api) ? 54 : 66); let last = 0, fr = 0, card = null;
    api.onFrame(() => { if (fr++ % 8 === 0) { card = card || api.el.querySelector('.m3d-info'); bar.style.visibility = card && !card.classList.contains('hidden') ? 'hidden' : ''; }   // thẻ chú thích mở ra đúng chỗ của thước: tạm ẩn thước
      const cv = api.renderer.domElement, d = api.camera.position.distanceTo(api.controls.target), mpp = 2 * d * Math.tan((api.camera.fov || 45) * Math.PI / 360) / Math.max(1, cv.clientHeight || 600) / (api.camera.zoom || 1) * unit;
      if (Math.abs(mpp - last) < last * 0.02) return; last = mpp; const px = Math.max(60, Math.min(160, (api.el.clientWidth || 900) * 0.14)), len = niceLen3(px * mpp); bi.style.width = (len / mpp).toFixed(1) + 'px'; bb.textContent = lenText3(len); });
    return bar;
  }

  // ====================================================================================================
  // TBM31 · 3.1 Vận chuyển thụ động và chủ động qua màng. 1 đơn vị dựng = 1 nm (tab «Thẩm thấu»: hình minh hoạ, không theo tỉ lệ).
  // Nguồn:
  //   OpenStax Biology 2e, mục 5.2 (đọc 01/01/2027): O₂, CO₂ và các phân tử nhỏ không phân cực đi thẳng qua lớp kép; ion và phân tử phân cực cần protein; protein kênh (hàng chục triệu phân tử mỗi giây),
  //     aquaporin cho nước qua rất nhanh; protein mang gắn chất rồi đổi hình dạng, có bão hoà (một nghìn tới một triệu phân tử mỗi giây); GLUT vận chuyển glucose và các đường hexose khác; thẩm thấu;
  //     nhược trương, đẳng trương, ưu trương (hồng cầu phồng và có thể vỡ / giữ nguyên / co lại; tế bào thực vật trương nước / co nguyên sinh).
  //   OpenStax Biology 2e, mục 5.3 (đọc lại 01/01/2027): sáu bước của bơm Na⁺/K⁺, 3 Na⁺ ra : 2 K⁺ vào, bơm sinh điện; hồng cầu dùng phần lớn năng lượng để giữ chênh lệch Na⁺, K⁺.
  //   Morth và cs. 2007, Nature 450:1043–1049 (theo PubMed, đọc tóm tắt): bơm đổi ba Na⁺ lấy hai K⁺ trong mỗi vòng thuỷ phân ATP; cấu trúc bơm thận lợn giữ hai ion Rb⁺ (thế chỗ K⁺) trong phần xuyên màng.
  //   Aquaporin: PDB-101 «Molecule of the Month: Aquaporin» (Goodsell 2014): bốn chuỗi giống nhau, mỗi chuỗi một kênh riêng, nước đi thành một hàng, kênh xoay phân tử nước nên proton không truyền qua được;
  //     Agre và cs. 2002, J Physiol 542:3–16 (toàn văn, đọc qua bản tóm tắt tự động): mỗi tiểu phần AQP1 cho qua khoảng 2 × 10⁹ phân tử nước mỗi giây; nước vẫn khuếch tán qua mọi màng nhưng chậm; màng có aquaporin cho nước qua nhiều hơn 10–100 lần.
  //     Sui và cs. 2001, Nature 414:872–878 (tóm tắt): AQP1 có lỗ hẹp chọn lọc nước. Deng và cs. 2014, Nature 510:121–125 (tóm tắt): GLUT1 là protein mang một chất (uniporter), luân phiên mở hai phía.
  //   Toạ độ Cα: RCSB PDB 1J4N (aquaporin-1 bò, bộ bốn), 4PYP (GLUT1 người, mở vào trong), 3B8E (bơm Na⁺/K⁺ thận lợn) → js/models/data/hsd-mtr.js.
  //   Nồng độ Na⁺, K⁺ trong và ngoài tế bào; tỉ lệ ATP tế bào dùng cho bơm: Wikipedia tiếng Anh, bài «Sodium–potassium pump» (đọc 01/01/2027).
  // Hình minh hoạ: số hạt, cỡ hạt (vẽ to hơn thật), tốc độ chuyển động và xác suất qua màng; cách GLUT1 «lật» (chỉ có toạ độ của một trạng thái); đường đi của ion trong bơm, chỗ gắn Na⁺ thứ ba,
  //   hình phễu chỉ phía đang mở, hình phân tử ATP; hình hai tế bào ở tab «Thẩm thấu».
  // ====================================================================================================
  const C31 = { gas: 0xEF4444, water: 0x38BDF8, glc: 0xF59E0B, ion: 0xA3E635, na: 0xFACC15, k: 0xA855F7 };
  const gauss = rnd => { let s = 0; for (let i = 0; i < 4; i++) s += rnd(); return (s - 2) * 1.73; };   // gần phân bố chuẩn, độ lệch chuẩn 1

  function tbm31diff(api) {
    if (!K.ready(api, ['mtr'])) return;
    const T = api.T, D3 = K.data.mtr, W = 30, D = 11, HY = MEM.HY, YT = 7.2, EDGE = HY + 0.75, sm = small(api), rnd = api.rand(7), tx = (a, b) => sm ? b : a;
    api.view({ pos: [1.5, 4.2, 34], target: [0, -0.3, 0], min: 8, max: 130 }); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    const AX = -8.6, GX = 8.8, fpA = footprint(D3.aqp.chains, { x: AX }), fpG = footprint(D3.glut.chains, { x: GX, pad: 0.75 });
    const win = (x, z) => z > -0.4 && (Math.abs(x - AX) < 4.2 || Math.abs(x - GX) < 3.1);   // cửa sổ: bỏ lớp lipid phía trước hai protein để nhìn thấy chúng
    slab(api, null, { W, D, block: [fpA, fpG, win] }); liveBar(api, 1e-9);
    // kênh nước aquaporin-1: bộ bốn, mỗi chuỗi có một lỗ riêng (lỗ vẽ thẳng đứng qua tâm mỗi chuỗi)
    const gA = api.group(null, [AX, 0, 0]), AC = [0x0EA5E9, 0x14B8A6, 0x38BDF8, 0x2DD4BF]; D3.aqp.chains.forEach((c, i) => trace(api, gA, c, AC[i]));
    const pores = D3.aqp.chains.map(c => { let x = 0, z = 0; const n = c.ca.length / 3; for (let i = 0; i < n; i++) { x += c.ca[i * 3]; z += c.ca[i * 3 + 2]; } return [AX + x / n * 0.01, z / n * 0.01]; });
    // protein mang glucose GLUT1: hai nửa, lật quanh chỗ gắn đường (cách lật là hình minh hoạ)
    const gc = D3.glut.chains[0], SPLIT = 198, piv = D3.glut.sugar.map(v => v * 0.01), gG = api.group(null, [GX, 0, 0]);
    const cen = (a, b) => { let x = 0, z = 0; for (let i = a; i < b; i++) { x += gc.ca[i * 3]; z += gc.ca[i * 3 + 2]; } return [x / (b - a) * 0.01, z / (b - a) * 0.01]; };
    const cN = cen(0, SPLIT), cC = cen(SPLIT, gc.n), dv = new T.Vector3(cN[0] - cC[0], 0, cN[1] - cC[1]).normalize(), rock = new T.Vector3(0, 1, 0).cross(dv).normalize();
    const half = (a, b, col) => { const h = api.group(gG, piv), inner = api.group(h, piv.map(v => -v)); trace(api, inner, gc, col, { range: [a, b] }); return h; };
    const hN = half(0, SPLIT, 0xF59E0B), hC = half(SPLIT, gc.n, 0xFB923C), PHI = 0.27, SITE = new T.Vector3(GX + piv[0], piv[1], piv[2]);
    let q = 0, qTo = 0;   // 0 = mở vào trong (như cấu trúc 4PYP), 1 = mở ra ngoài
    const setRock = () => { hN.quaternion.setFromAxisAngle(rock, PHI * q); hC.quaternion.setFromAxisAngle(rock, -PHI * q); };
    // ----- các hạt -----
    const SP = { gas: { n: 'O₂, CO₂', r: 0.2, c: C31.gas }, water: { n: 'Nước', r: 0.17, c: C31.water }, glc: { n: 'Glucose', r: 0.34, c: C31.glc }, ion: { n: 'Ion Na⁺', r: 0.22, c: C31.ion } };
    let atpOn = true, kind = 'gas', nOut = 40, nIn = 6, cl = null, st = [], cIn = 0, cOut = 0, viaCh = 0, viaBi = 0, ready = false, busy = null, idle = 0, hist = [], clockT = 0, lastSec = -1;
    function build() {
      if (cl) { cl.im.parent.remove(cl.im); cl.im.geometry.dispose(); cl.im.material.dispose(); }
      const s = SP[kind], n = nOut + nIn; cl = cloud(api, null, n, new T.SphereGeometry(s.r, 10, 8), api.mat(s.c, { roughness: 0.4, emissive: s.c, emissiveIntensity: 0.25 })); st = [];
      for (let i = 0; i < n; i++) { const side = i < nOut ? 1 : -1; cl.pos[i].set((rnd() - 0.5) * (W - 1), side * (EDGE + rnd() * (YT - EDGE)), (rnd() - 0.5) * (D - 1)); st.push({ side, tr: null, cool: 0 }); }
      cl.sync(); cIn = cOut = viaCh = viaBi = 0; busy = null; q = qTo = 0; idle = 0; hist = []; setRock(); upd();
    }
    const count = side => st.reduce((a, s) => a + (!s.tr && s.side === side ? 1 : 0), 0);
    // một hạt chạm mặt màng từ phía side: có qua được không?
    function tryCross(i, side) {
      if (st[i].cool > 0) return false;
      const p = cl.pos[i], inProt = fpA(p.x, p.z) || fpG(p.x, p.z) || win(p.x, p.z);
      if (kind === 'gas') { if (!inProt && rnd() < 0.15) { st[i].tr = { t: 0, T: 1.1, x: p.x, z: p.z, from: side }; return true; } return false; }
      if (kind === 'water') {
        for (const po of pores) if (Math.hypot(p.x - po[0], p.z - po[1]) < 1.15) { st[i].tr = { t: 0, T: 0.5, x: po[0], z: po[1], from: side, ch: true }; return true; }
        if (!inProt && rnd() < 0.012) { st[i].tr = { t: 0, T: 1.8, x: p.x, z: p.z, from: side }; return true; }   // nước vẫn qua được lớp kép, nhưng hiếm
        return false; }
      if (kind === 'glc') { const open = side > 0 ? q > 0.97 : q < 0.03; if (!busy && open && Math.hypot(p.x - GX, p.z) < 2.0) { busy = { i, from: side, t: 0, ph: 0, p0: p.clone() }; st[i].tr = { carrier: true }; return true; } return false; }
      return false;
    }
    const stat = { set() {} }, clock = pillBox(api);
    function upd() {
      if (!ready) return;
      const o = count(1), n = count(-1), net = cIn - cOut, recent = hist.filter(t => t > clockT - 10).length;
      stat.set(`<div style="font-size:15px;line-height:1.5">Đã vào tế bào: <b>${cIn}</b> · đã ra: <b>${cOut}</b><br>Dòng thuần: <b>${net === 0 ? 'bằng 0' : (net > 0 ? 'vào ' : 'ra ') + Math.abs(net)}</b><br>Qua màng trong 10 giây vừa rồi: <b>${recent}</b>${kind === 'water' ? `<br>Qua kênh: <b>${viaCh}</b> · qua lớp kép: <b>${viaBi}</b>` : ''}${atpOn ? '' : '<br><b>Tế bào đang không có ATP:</b> phân tử vẫn qua màng như cũ, vì vận chuyển thụ động không dùng năng lượng của tế bào.'}</div>` + barRow('Đang ở bên ngoài', o, o / 60, '#0EA5E9') + barRow('Đang ở bên trong', n, n / 60, '#F59E0B'));
      clock.set(`${SP[kind].n} · ngoài ${o} · trong ${n}`);
    }
    const crossed = (toSide, tr) => { if (toSide < 0) cIn++; else cOut++; if (kind === 'water') { if (tr && tr.ch) viaCh++; else viaBi++; } hist.push(clockT); if (hist.length > 400) hist = hist.slice(-200); };
    const INFO = {
      gas: '<b>O₂, CO₂</b> là phân tử nhỏ, không phân cực, tan được trong lipid nên <b>đi thẳng qua lớp kép phospholipid</b>, không cần protein nào. Các vitamin tan trong dầu (A, D, E, K) cũng qua màng theo cách này.',
      water: '<b>Nước</b> là phân tử phân cực nên chỉ khuếch tán qua lớp kép rất chậm. Phần lớn nước đi qua <b>kênh nước aquaporin</b>: bốn chuỗi protein giống nhau, mỗi chuỗi có một lỗ riêng, nước nối nhau đi qua thành một hàng. Mỗi lỗ của aquaporin-1 cho qua khoảng 2 tỉ phân tử nước mỗi giây, còn ion H⁺ thì không qua được.',
      glc: '<b>Glucose</b> là phân tử phân cực nên không qua được lõi kị nước của lớp kép. Nó gắn vào <b>protein mang GLUT1</b>; protein đổi hình dạng, mở sang phía bên kia rồi nhả glucose ra. Số protein mang trên màng có hạn: khi glucose quá nhiều, protein nào cũng đang bận nên tốc độ không tăng thêm nữa. Đó là sự <b>bão hoà</b>. Em thử 10 rồi 60 phân tử bên ngoài và so dòng «10 giây vừa rồi».',
      ion: '<b>Ion Na⁺</b> mang điện nên không qua được lõi kị nước của lớp kép. Kênh nước và GLUT1 đều đặc hiệu với chất của mình nên cũng không cho Na⁺ qua. Ion cần protein kênh hoặc bơm riêng của nó (xem tab «Bơm Na⁺/K⁺»).' };
    api.section('🚪 Ba lối qua màng không tốn năng lượng');
    api.choices({ label: 'Thả chất nào?', items: [{ t: 'O₂, CO₂', v: 'gas' }, { t: 'Nước', v: 'water' }, { t: 'Glucose', v: 'glc' }, { t: 'Ion Na⁺', v: 'ion' }], value: 'gas', onPick: v => { kind = v; build(); info.set(INFO[v]); } });
    api.slider({ label: 'Số phân tử bên ngoài', min: 0, max: 60, step: 1, value: nOut, lazy: true, onInput: v => { nOut = v; if (ready) build(); } });
    api.slider({ label: 'Số phân tử bên trong', min: 0, max: 60, step: 1, value: nIn, lazy: true, onInput: v => { nIn = v; if (ready) build(); } });
    api.toggle({ label: 'Tế bào có ATP', value: true, onChange: v => { atpOn = v; upd(); } });
    api.button('↺ Thả lại từ đầu', () => build());
    const statN = api.note(''); stat.set = h => statN.set(h);
    const info = api.note(INFO.gas);
    api.note('<b>Điểm chung:</b> cả ba lối đều là <b>vận chuyển thụ động</b>. Chất đi từ nơi nồng độ cao sang nơi nồng độ thấp, tế bào không tốn năng lượng. Khi hai bên bằng nhau, phân tử vẫn qua lại nhưng dòng thuần bằng 0. Em đặt hai thanh trượt bằng nhau để kiểm, rồi thử tắt «Tế bào có ATP».');
    api.note('⚠️ Hình <b>minh hoạ</b>: số hạt, cỡ hạt (vẽ to hơn thật), tốc độ chuyển động và xác suất qua màng không theo số đo. Cách GLUT1 «lật» là hình vẽ (cấu trúc đo được chỉ có trạng thái mở vào trong). Hai protein và lớp kép vẽ cùng một tỉ lệ; hình dạng protein theo toạ độ thật. Lớp lipid phía trước hai protein được bỏ đi để nhìn thấy chúng.');
    K.source(api, 'Khuếch tán, protein kênh, protein mang, bão hoà, GLUT: OpenStax Biology 2e, mục 5.2. Aquaporin bốn chuỗi, mỗi chuỗi một kênh, nước đi một hàng: PDB-101 Molecule of the Month «Aquaporin» (Goodsell 2014), doi:10.2210/rcsb_pdb/mom_2014_5. Khoảng 2 × 10⁹ phân tử nước mỗi giây cho mỗi tiểu phần; nước khuếch tán chậm qua mọi màng: Agre và cs. 2002, J Physiol 542:3–16, doi:10.1113/jphysiol.2002.020818. Cấu trúc aquaporin-1: Sui và cs. 2001, Nature 414:872–878, doi:10.1038/414872a (PDB 1J4N). GLUT1: Deng và cs. 2014, Nature 510:121–125, doi:10.1038/nature13306 (PDB 4PYP). Toạ độ: RCSB PDB (CC0).');
    K.legend(api, [[C31.gas, 'O₂, CO₂'], [C31.water, 'nước'], [C31.glc, 'glucose'], [C31.ion, 'ion Na⁺'], [0x0EA5E9, 'aquaporin-1'], [0xF59E0B, 'GLUT1'], [0x3B82F6, 'đầu phospholipid']]);
    const lb = (t, p, off, c) => api.label(t, p, { parent: api.root, off, lead: true, color: c });
    lb('Bên ngoài tế bào', [-W / 2 + 2.5, YT - 1.2, 0], [0, 0.6, 0], '#0369A1'); lb('Tế bào chất', [-W / 2 + 2.5, -YT + 1.2, 0], [0, -0.6, 0], '#0369A1');
    lb(tx('Kênh nước aquaporin-1: bốn chuỗi, bốn lỗ', 'Kênh nước'), [AX, HY + 1.1, 0], [-1.5, 5.2, 0], '#0E7490'); lb(tx('Protein mang glucose GLUT1', 'Protein mang GLUT1'), [GX, HY + 0.9, 0], [2.5, 5.0, 0], '#B45309');
    lb(tx('Lớp kép phospholipid', 'Lớp kép'), [0, 0, D / 2], [0, -5.4, 0], '#1D4ED8');
    ready = true; build();
    api.onFrame(dtRaw => {
      const dt = Math.min(0.05, dtRaw), sg = 2.3 * Math.sqrt(dt); let ch = false; clockT += dt;
      for (let i = 0; i < st.length; i++) { const s = st[i], p = cl.pos[i];
        if (s.tr) { if (s.tr.carrier) continue; const tr = s.tr; tr.t += dt / tr.T; const u = Math.min(1, tr.t), k = Math.min(1, u * 4); p.x = lerp(p.x, tr.x, k); p.z = lerp(p.z, tr.z, k); p.y = lerp(tr.from * EDGE, -tr.from * EDGE, u);
          if (u >= 1) { s.side = -tr.from; s.tr = null; s.cool = 1.2; crossed(s.side, tr); ch = true; } continue; }
        if (s.cool > 0) s.cool -= dt;
        p.x = clamp(p.x + gauss(rnd) * sg, -W / 2 + 0.3, W / 2 - 0.3); p.y += gauss(rnd) * sg; p.z = clamp(p.z + gauss(rnd) * sg, -D / 2 + 0.3, D / 2 - 0.3);
        const ay = p.y * s.side;
        if (ay > YT) p.y = s.side * (2 * YT - ay);
        else if (ay < EDGE) { if (tryCross(i, s.side)) ch = true; else p.y = s.side * Math.min(YT, 2 * EDGE - ay); }
      }
      // protein mang: gắn → lật → nhả; khi rỗng thì tự lật lại sau một lúc
      if (busy) { const b = busy, p = cl.pos[b.i]; b.t += dt;
        if (b.ph === 0) { p.lerpVectors(b.p0, SITE, sstep(0, 0.35, b.t)); if (b.t >= 0.35) { b.ph = 1; b.t = 0; qTo = b.from > 0 ? 0 : 1; } }
        else if (b.ph === 1) { p.copy(SITE); if (Math.abs(q - qTo) < 0.02) { b.ph = 2; b.t = 0; } }
        else { const to = new T.Vector3(SITE.x, -b.from * (EDGE + 0.9), SITE.z); p.lerpVectors(SITE, to, sstep(0, 0.35, b.t)); if (b.t >= 0.35) { st[b.i].side = -b.from; st[b.i].tr = null; st[b.i].cool = 3; crossed(-b.from, null); busy = null; idle = 0; ch = true; } }
      } else if (kind === 'glc') { idle += dt; if (idle > 0.8 && Math.abs(q - qTo) < 0.02) { qTo = qTo > 0.5 ? 0 : 1; idle = 0; } }
      if (Math.abs(q - qTo) > 0.001) { q += Math.sign(qTo - q) * Math.min(Math.abs(qTo - q), dt / 0.4); setRock(); }
      cl.sync(); const sec = Math.floor(clockT); if (ch || sec !== lastSec) { lastSec = sec; upd(); }
    });
    api.data(() => ({ title: 'Ba lối vận chuyển thụ động qua màng', sub: 'Theo OpenStax Biology 2e, mục 5.\u20602; số riêng của aquaporin-1 theo Agre và cs. 2002 (J Physiol 542:3–16).', table: { head: ['Lối đi', 'Chất đi qua', 'Cần protein?', 'Tốc độ của một protein', 'Tốn năng lượng?'], rows: [['Khuếch tán qua lớp kép', 'phân tử nhỏ, không phân cực: O₂, CO₂, vitamin tan trong dầu', 'không', 'không có protein tham gia', 'không'], ['Protein kênh', 'ion, nước (mỗi kênh đặc hiệu cho một chất)', 'có', 'hàng chục triệu phân tử mỗi giây (OpenStax, nói chung cho protein kênh); aquaporin-1: khoảng 2 tỉ phân tử nước mỗi giây cho mỗi lỗ (Agre và cs. 2002)', 'không'], ['Protein mang (ví dụ GLUT)', 'glucose và các đường hexose khác', 'có; số protein có hạn nên có bão hoà', 'một nghìn tới một triệu phân tử mỗi giây (OpenStax)', 'không']] } }));
  }

  function tbm31pump(api) {
    if (!K.ready(api, ['mtr'])) return;
    const T = api.T, D3 = K.data.mtr, W = 24, D = 11, HY = MEM.HY, YT = 6.8, YB = 12.2, EDGE = HY + 0.75, sm = small(api), rnd = api.rand(11), tx = (a, b) => sm ? b : a, nk = D3.nka;
    api.view({ pos: [4.5, 0.5, 42], target: [1.0, -2.8, 0], min: 8, max: 150 }); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    slab(api, null, { W, D, block: [footprint(nk.chains), (x, z) => z > -0.6 && x > -3.4 && x < 3.4] }); liveBar(api, 1e-9);   // bỏ lớp lipid phía trước bơm để nhìn thấy phần xuyên màng
    const occ = occupancy(nk.chains), gP = api.group();
    trace(api, gP, nk.chains[0], 0x38BDF8, { sub: 1.25 }); if (nk.chains[1]) trace(api, gP, nk.chains[1], 0x6366F1); if (nk.chains[2]) trace(api, gP, nk.chains[2], 0xF472B6);
    const K1 = new T.Vector3(...nk.k[0].map(v => v * 0.01)), K2 = new T.Vector3(...nk.k[1].map(v => v * 0.01)), SITE = [K1, K2, new T.Vector3((K1.x + K2.x) / 2 + 0.25, (K1.y + K2.y) / 2 - 0.42, (K1.z + K2.z) / 2 + 0.3)], PS = new T.Vector3(...nk.p.map(v => v * 0.01));
    const INm = new T.Vector3(-2.4, -3.3, 1.0), OUTm = new T.Vector3(-0.5, 3.4, 0.3);   // cửa phía tế bào chất, cửa phía ngoài (hình minh hoạ)
    // phễu sáng chỉ phía đang mở (hình minh hoạ)
    const coneM = () => api.mat(0xFFFFFF, { opacity: 0, depthWrite: false, emissive: 0xFFFFFF, emissiveIntensity: 0.35, side: T.DoubleSide });
    const cUp = api.mesh(new T.ConeGeometry(1.5, 2.6, 24, 1, true), coneM(), [K1.x, K1.y + 1.5, K1.z], gP), cDn = api.mesh(new T.ConeGeometry(1.5, 2.6, 24, 1, true), coneM(), [K1.x, K1.y - 1.5, K1.z], gP);
    cUp.rotation.x = Math.PI; [cUp, cDn].forEach(m => { m.userData.noPick = true; m.renderOrder = 5; });
    // nhóm phosphate và ATP (hình minh hoạ: quả cầu xanh là phần adenosine, ba quả cầu đỏ là ba nhóm phosphate)
    const pM = api.mat(0xEF4444, { emissive: 0xB91C1C, emissiveIntensity: 0.6 }), phos = api.mesh(new T.SphereGeometry(0.32, 14, 10), pM, [PS.x, PS.y, PS.z], gP); phos.visible = false;
    const atp = api.group(gP); { const aM = api.mat(0x22C55E, { roughness: 0.4 }); api.mesh(new T.SphereGeometry(0.42, 14, 10), aM, [0, 0, 0], atp); for (let i = 0; i < 3; i++) api.mesh(new T.SphereGeometry(0.27, 12, 9), pM, [0.6 + i * 0.5, 0, 0], atp); } atp.visible = false;
    const ATP0 = new T.Vector3(8.5, -9.0, 3.5), ATP1 = PS.clone().add(new T.Vector3(-1.6, 0, 0.9));
    // ----- ion: Na⁺ và K⁺, lúc đầu hai bên bằng nhau -----
    const NA = 48, KK = 44, ions = [];
    const naC = cloud(api, null, NA, new T.SphereGeometry(0.27, 12, 9), api.mat(C31.na, { roughness: 0.35, emissive: C31.na, emissiveIntensity: 0.22 })), kC = cloud(api, null, KK, new T.SphereGeometry(0.34, 12, 9), api.mat(C31.k, { roughness: 0.35, emissive: C31.k, emissiveIntensity: 0.22 }));
    const place = (p, side) => { do p.set((rnd() - 0.5) * (W - 1), side > 0 ? EDGE + rnd() * (YT - EDGE) : -(EDGE + rnd() * (YB - EDGE)), (rnd() - 0.5) * (D - 1)); while (occ(p.x, p.y, p.z)); };
    const P = o => (o.t === 'na' ? naC : kC).pos[o.i], cnt = (t, side) => ions.reduce((a, o) => a + (o.t === t && o.side === side ? 1 : 0), 0);
    const pick = (t, side, n, near) => ions.filter(o => o.t === t && o.side === side && !o.hold).sort((a, b) => P(a).distanceTo(near) - P(b).distanceTo(near)).slice(0, n);
    const STEPS = ['Bơm mở về phía tế bào chất, ái lực với Na⁺ cao: 3 Na⁺ gắn vào.', 'Bơm thuỷ phân ATP; nhóm phosphate gắn vào bơm.', 'Bơm đổi hình dạng, mở ra ngoài; ái lực với Na⁺ giảm: nhả 3 Na⁺ ra ngoài.', 'Ái lực với K⁺ tăng: 2 K⁺ gắn vào; nhóm phosphate rời ra.', 'Mất phosphate, bơm quay lại mở về phía tế bào chất.', 'Nhả 2 K⁺ vào tế bào chất; vòng mới bắt đầu.'];
    let cyc = 0, u = 0, run = false, loop = false, hasATP = true, act = null, ready = false, wait = '';
    const clock = pillBox(api), list = { set() {} }, stat = { set() {} };
    function upd() {
      if (!ready) return; const st = Math.min(5, Math.floor(u));
      list.set(stepList('Sáu bước của một vòng bơm', STEPS, run ? st : -1, '#FEF3C7', '#78350F'));
      const ni = cnt('na', -1), no = cnt('na', 1), ki = cnt('k', -1), ko = cnt('k', 1);
      stat.set(`<div style="font-size:15px;line-height:1.5">Số vòng: <b>${cyc}</b> · ATP đã dùng: <b>${cyc}</b><br>Na⁺ đã đưa ra: <b>${cyc * 3}</b> · K⁺ đã đưa vào: <b>${cyc * 2}</b><br>Điện tích dương xuất ròng: <b>${cyc}</b></div>` + barRow('Na⁺ bên trong', ni, ni / NA, '#EAB308') + barRow('Na⁺ bên ngoài', no, no / NA, '#EAB308') + barRow('K⁺ bên trong', ki, ki / KK, '#A855F7') + barRow('K⁺ bên ngoài', ko, ko / KK, '#A855F7'));
      clock.set(wait || (run ? `Vòng ${cyc + 1} · bước ${st + 1}/6` : cyc ? `Đã bơm ${cyc} vòng: ${cyc * 3} Na⁺ ra, ${cyc * 2} K⁺ vào` : 'Hai bên màng đang bằng nhau'));
    }
    function reset() {
      ions.length = 0; for (let i = 0; i < NA; i++) { const s = i < NA / 2 ? -1 : 1; place(naC.pos[i], s); ions.push({ t: 'na', i, side: s, hold: false }); } for (let i = 0; i < KK; i++) { const s = i < KK / 2 ? -1 : 1; place(kC.pos[i], s); ions.push({ t: 'k', i, side: s, hold: false }); }
      cyc = 0; u = 0; run = loop; act = null; wait = ''; phos.visible = false; atp.visible = false; lP.show(false); naC.sync(); kC.sync(); upd();
    }
    const lb = (t, p, off, c) => api.label(t, p, { parent: api.root, off, lead: true, color: c });
    const lSite = lb('Chỗ gắn ion: đang mở vào trong', [K1.x, K1.y, K1.z], [-7.0, 2.8, 0], '#A16207');
    lb('Bên ngoài tế bào', [-W / 2 + 2.5, YT - 1.0, 0], [0, 0.6, 0], '#0369A1'); lb('Tế bào chất', [-W / 2 + 2.5, -YB + 1.2, 0], [0, -0.6, 0], '#0369A1');
    lb(tx('Bơm Na⁺/K⁺: phần xuyên màng', 'Bơm Na⁺/K⁺'), [2.3, 0.3, 1.2], [7.5, 3.4, 0], '#0369A1'); lb(tx('Miền trong tế bào chất: nơi gắn ATP', 'Miền gắn ATP'), [3.6, -6.2, 1.8], [6.4, -2.4, 0], '#0369A1');
    const lP = lb('Nhóm phosphate', [PS.x, PS.y, PS.z], [7.0, 1.2, 0], '#B91C1C'); lP.show(false);
    api.section('⚡ Bơm Na⁺/K⁺: vận chuyển chủ động');
    api.button('▶ Chạy một vòng bơm (6 bước)', () => { if (!run) { run = true; wait = ''; upd(); } });
    api.toggle({ label: 'Chạy liên tục', value: false, onChange: v => { loop = v; if (v && !run) { run = true; wait = ''; } upd(); } });
    api.toggle({ label: 'Có ATP', value: true, onChange: v => { hasATP = v; if (v) wait = ''; upd(); } });
    api.button('↺ Làm lại: hai bên bằng nhau', () => reset());
    const statN = api.note(''); stat.set = h => statN.set(h); const listN = api.note(''); list.set = h => listN.set(h);
    api.note('<b>Khác vận chuyển thụ động ở đâu?</b> Bơm đưa Na⁺ ra nơi đã nhiều Na⁺ và đưa K⁺ vào nơi đã nhiều K⁺, tức là <b>ngược chiều nồng độ</b>, nên phải tiêu tốn năng lượng: mỗi vòng thuỷ phân <b>một ATP</b>, đưa <b>3 Na⁺ ra</b> và <b>2 K⁺ vào</b>. Ra 3 điện tích dương, vào 2, nên mỗi vòng bên trong tế bào âm thêm một chút. Em tắt «Có ATP» để thấy bơm dừng.');
    api.note('<b>Trong tế bào thật:</b> Na⁺ khoảng 5–15 mM ở trong và 135–145 mM ở ngoài; K⁺ khoảng 100–140 mM ở trong và 3,5–5 mM ở ngoài. Giữ mức chênh lệch này rất tốn kém: một tế bào thường dùng khoảng 30% ATP của nó cho bơm, tế bào thần kinh tới 70%; hồng cầu dùng phần lớn năng lượng của nó cho việc này.');
    api.note('⚠️ Hình <b>minh hoạ</b>: số ion, cỡ ion (vẽ to hơn thật) và tốc độ; đường đi của ion trong bơm; chỗ gắn Na⁺ thứ ba; phễu sáng chỉ phía đang mở; hình phân tử ATP. Hình dạng bơm theo toạ độ thật của <b>một</b> trạng thái (đang giữ 2 ion thế chỗ K⁺), nên mô hình không vẽ được bơm đổi hình dạng. Lớp lipid phía trước bơm được bỏ đi để nhìn thấy phần xuyên màng. <b>Số tính từ toạ độ:</b> bơm cao khoảng ' + vn(D3.meta.nka.height / 10, 1) + ' nm; chỗ gắn phosphate cách chỗ gắn ion khoảng ' + vn(D3.meta.nka.siteToP / 10, 1) + ' nm.');
    K.source(api, 'Sáu bước của bơm, tỉ lệ 3 Na⁺ : 2 K⁺, bơm sinh điện, hồng cầu: OpenStax Biology 2e, mục 5.3. Mỗi vòng thuỷ phân ATP đổi 3 Na⁺ lấy 2 K⁺; cấu trúc bơm thận lợn: Morth và cs. 2007, Nature 450:1043–1049, doi:10.1038/nature06419 (PDB 3B8E; toạ độ từ RCSB PDB, CC0). Nồng độ ion, tỉ lệ ATP dùng cho bơm: Wikipedia tiếng Anh, bài «Sodium–potassium pump».');
    K.legend(api, [[C31.na, 'Na⁺'], [C31.k, 'K⁺'], [0xEF4444, 'nhóm phosphate'], [0x22C55E, 'ATP (phần adenosine)'], [0x38BDF8, 'bơm: tiểu phần alpha'], [0x6366F1, 'tiểu phần beta (một đoạn)'], [0xF472B6, 'tiểu phần gamma']]);
    ready = true; reset();
    // vị trí dọc đường gấp khúc pts khi f đi từ 0 tới 1
    const along = (pts, f) => { const n = pts.length - 1, x = clamp(f) * n, i = Math.min(n - 1, Math.floor(x)); return pts[i].clone().lerp(pts[i + 1], sstep(0, 1, x - i)); };
    api.onFrame(dtRaw => {
      const dt = Math.min(0.05, dtRaw), sg = 1.9 * Math.sqrt(dt);
      for (const o of ions) { if (o.hold) continue; const p = P(o), lim = o.side > 0 ? YT : YB, ox = p.x, oy = p.y, oz = p.z;
        p.x = clamp(p.x + gauss(rnd) * sg, -W / 2 + 0.3, W / 2 - 0.3); p.y += gauss(rnd) * sg; p.z = clamp(p.z + gauss(rnd) * sg, -D / 2 + 0.3, D / 2 - 0.3);
        const ay = p.y * o.side; if (ay > lim) p.y = o.side * (2 * lim - ay); else if (ay < EDGE) p.y = o.side * Math.min(lim, 2 * EDGE - ay);
        if (occ(p.x, p.y, p.z)) p.set(ox, oy, oz); }
      if (run) {
        const st = Math.floor(u), f = u - st;
        if (!act || act.st !== st) {   // vào một bước mới: chọn ion tham gia
          if (st === 0) { const g = pick('na', -1, 3, INm); if (g.length < 3 || pick('k', 1, 2, OUTm).length < 2) { run = false; wait = g.length < 3 ? 'Bên trong không còn đủ 3 Na⁺ để gắn vào bơm' : 'Bên ngoài không còn đủ 2 K⁺ để gắn vào bơm'; upd(); naC.sync(); kC.sync(); return; } g.forEach(o => { o.hold = true; o.p0 = P(o).clone(); }); act = { st, g }; }
          else if (st === 3) { const g = pick('k', 1, 2, OUTm); g.forEach(o => { o.hold = true; o.p0 = P(o).clone(); }); act = { st, g }; }
          else act = { st, g: act ? act.g : [] };
          upd();
        }
        if (st === 1 && !hasATP) { if (!wait) { wait = 'Không có ATP: bơm dừng ở bước 2'; upd(); } naC.sync(); kC.sync(); return; }
        u += dt / 1.7;
        const a = act;
        if (st === 0) a.g.forEach((o, j) => P(o).copy(along([o.p0, INm, SITE[j]], f * 1.15)));
        if (st === 1) { atp.visible = f < 0.8; atp.children[3].visible = f < 0.5; atp.position.copy(f < 0.5 ? ATP0.clone().lerp(ATP1, sstep(0, 0.42, f)) : ATP1.clone().lerp(ATP0, sstep(0.55, 0.95, f))); if (f >= 0.5 && !phos.visible) { phos.visible = true; lP.show(true); NL.audio.play('ting'); } }
        if (st === 2) a.g.forEach((o, j) => { const end = new T.Vector3(OUTm.x + (j - 1) * 1.7, EDGE + 1.6 + j * 0.5, OUTm.z + 1.4); P(o).copy(along([SITE[j], OUTm, end], sstep(0.25, 1, f))); });
        if (st === 3) { a.g.forEach((o, j) => P(o).copy(along([o.p0, OUTm, SITE[j]], f * 1.2))); if (f > 0.7 && phos.visible) { phos.visible = false; lP.show(false); } }
        if (st === 5) a.g.forEach((o, j) => { const end = new T.Vector3(INm.x - 1.2 - j * 1.3, -EDGE - 2.0 - j * 0.6, INm.z + 1.6); P(o).copy(along([SITE[j], INm, end], f * 1.1)); });
        // phía đang mở: bước 1–2 và 6 mở vào trong; bước 3–4 mở ra ngoài; bước 5 đang quay lại
        const outOpen = st === 2 ? sstep(0, 0.3, f) : st === 3 ? 1 : st === 4 ? 1 - sstep(0.2, 0.8, f) : 0; cUp.material.opacity = 0.22 * outOpen; cDn.material.opacity = 0.22 * (1 - outOpen);
        lSite.set(outOpen > 0.5 ? 'Chỗ gắn ion: đang mở ra ngoài' : 'Chỗ gắn ion: đang mở vào trong');
        if (Math.floor(u) !== st) {   // kết thúc một bước
          if (st === 2) a.g.forEach(o => { o.side = 1; o.hold = false; });
          if (st === 5) { a.g.forEach(o => { o.side = -1; o.hold = false; }); cyc++; u = 0; act = null; NL.audio.play('pop'); if (!loop) run = false; }
          upd();
        }
      } else { cDn.material.opacity = 0.18; cUp.material.opacity = 0; }
      naC.sync(); kC.sync();
    });
    api.data(() => ({ title: 'Bơm Na⁺/K⁺ và nồng độ ion', sub: 'Sáu bước theo OpenStax Biology 2e, mục 5.\u20603. Nồng độ theo Wikipedia tiếng Anh, bài «Sodium–potassium pump».', table: { head: ['Ion', 'Trong tế bào', 'Ngoài tế bào', 'Bơm đưa đi đâu', 'Mỗi vòng (1 ATP)'], rows: [['Na⁺', '5–15 mM', '135–145 mM', 'từ trong ra ngoài (ngược chiều nồng độ)', '3 ion'], ['K⁺', '100–140 mM', '3,5–5 mM', 'từ ngoài vào trong (ngược chiều nồng độ)', '2 ion']] } }));
  }

  function tbm31osmo(api) {
    const T = api.T, sm = small(api), rnd = api.rand(23), tx = (a, b) => sm ? b : a;
    api.view({ pos: [0, 2.2, 27.5], target: [0, 0.1, 0], min: 9, max: 100 }); api.homeView(true);
    const dotG = new T.SphereGeometry(0.13, 8, 6), watM = api.mat(0x7DD3FC, { emissive: 0x38BDF8, emissiveIntensity: 0.55 });
    // ----- hồng cầu (trái), đặt nghiêng để thấy mặt lõm: đĩa lõm hai mặt ↔ phồng thành hình cầu ↔ co nhỏ lại, nhăn -----
    const RX = -7.3, gR = api.group(null, [RX, 0.1, 0]); gR.rotation.set(1.0, 0, 0.1);
    const rg = new T.SphereGeometry(1, 64, 40), rp = rg.attributes.position, U = new Float32Array(rp.array), rbc = api.mesh(rg, api.mat(0xC81E1E, { roughness: 0.42 }), [0, 0, 0], gR); rbc.userData.noPick = true;
    const bico = (x, y, z) => { const r = Math.min(1, Math.hypot(x, z)), h = 1.25 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.1 + 1.15 * r * r); return [x * 3.9, Math.sign(y) * h * (0.35 + 0.65 * Math.min(1, Math.abs(y) * 3)), z * 3.9]; };
    const bump = (x, y, z) => { const a = Math.sin(6.5 * x + 1.3) * Math.sin(6.5 * y + 0.4) * Math.sin(6.5 * z + 2.1); return a * a; };
    function shapeR(a) {   // a: -1 nhược trương, 0 đẳng trương, +1 ưu trương. Hình cầu bán kính 2,85 có diện tích bề mặt xấp xỉ diện tích của đĩa (màng không giãn thêm).
      for (let i = 0; i < rp.count; i++) { const x = U[i * 3], y = U[i * 3 + 1], z = U[i * 3 + 2], b = bico(x, y, z); let px, py, pz;
        if (a <= 0) { const k = -a, R = 2.85; px = lerp(b[0], x * R, k); py = lerp(b[1], y * R, k); pz = lerp(b[2], z * R, k); }
        else { const s = 1 - 0.2 * a, sp = 0.55 * a * bump(x, y, z); px = b[0] * s + x * sp; py = b[1] * (1 - 0.12 * a) + y * sp; pz = b[2] * s + z * sp; }
        rp.setXYZ(i, px, py, pz); } rp.needsUpdate = true; rg.computeVertexNormals(); }
    const NWR = 64, watR = cloud(api, gR, NWR, dotG, watM), wdR = []; for (let i = 0; i < NWR; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.283, s = Math.sqrt(1 - u * u); wdR.push({ d: [s * Math.cos(a), u, s * Math.sin(a)], ph: rnd() }); }
    // ----- tế bào thực vật (phải), cắt đôi: thành tế bào cứng; chất nguyên sinh (có màng sinh chất bao ngoài) và không bào co giãn -----
    const PX = 7.0, gPl = api.group(null, [PX, 0, 0]), gP = api.group(gPl), gV = api.group(gPl);
    const sePt = (a, b, n, t) => { const c = Math.cos(t), s = Math.sin(t); return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
    const seShape = (a, b, n) => { const sh = new T.Shape(); for (let i = 0; i <= 80; i++) { const q = sePt(a, b, n, i / 80 * 6.2832); if (i) sh.lineTo(q[0], q[1]); else sh.moveTo(q[0], q[1]); } return sh; };
    const ring = (a, b, a2, b2, n) => { const sh = seShape(a, b, n); sh.holes.push(new T.Path(seShape(a2, b2, n).getPoints())); return sh; };
    const flat = (shape, color, z, parent) => { const m = new T.Mesh(new T.ShapeGeometry(shape, 1), new T.MeshBasicMaterial({ color, side: T.DoubleSide })); m.position.z = z; m.userData.noPick = true; parent.add(m); return m; };
    const halfSE = (ax, ay, az, n) => { const g = new T.SphereGeometry(1, 40, 28, Math.PI, Math.PI), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = 1 / Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n) + Math.pow(Math.abs(z), n), 1 / n); p.setXYZ(i, x * s * ax, y * s * ay, z * s * az); } g.computeVertexNormals(); return g; };
    api.mesh(halfSE(5.2, 3.9, 3.4, 6), api.mat(0x65A30D, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.75 }), [0, 0, 0], gPl).userData.noPick = true;
    flat(ring(5.2, 3.9, 4.95, 3.65, 6), 0x3F6212, 0, gPl);
    api.mesh(halfSE(4.93, 3.63, 3.13, 5.5), api.mat(0xD9F99D, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.7 }), [0, 0, 0], gP).userData.noPick = true;
    flat(seShape(4.93, 3.63, 5.5), 0xECFCCB, 0.02, gP); flat(ring(4.93, 3.63, 4.8, 3.5, 5.5), 0xCA8A04, 0.04, gP);
    flat(seShape(3.9, 2.7, 4), 0x7DD3FC, 0.06, gV); flat(ring(3.9, 2.7, 3.8, 2.6, 4), 0x0284C7, 0.08, gV);
    const chl = []; for (let i = 0; i < 18; i++) { const q = sePt(4.42, 3.2, 5, i / 18 * 6.2832), nuc = i === 9, m = api.mesh(new T.SphereGeometry(nuc ? 0.46 : 0.36, 14, 10), api.mat(nuc ? 0x7C3AED : 0x15803D, { roughness: 0.5 }), [0, 0, 0], gPl); m.scale.set(1, nuc ? 1 : 0.62, 0.5); m.userData.noPick = true; chl.push([m, q[0], q[1]]); }
    const NWP = 44, watP = cloud(api, gPl, NWP, dotG, watM), mAnchor = new T.Object3D(); gPl.add(mAnchor);
    // ----- chất tan ở dung dịch ngoài (chấm cam) -----
    const NS = 150, sol = cloud(api, null, NS, new T.SphereGeometry(0.16, 8, 6), api.mat(0xFB923C, { roughness: 0.5 })), sp = [];
    for (let i = 0; i < NS; i++) { let p; do { p = [(rnd() - 0.5) * 33, (rnd() - 0.5) * 14.5, -1 - rnd() * 7]; } while (Math.hypot(p[0] - RX, p[1]) < 4.7 || (Math.abs(p[0] - PX) < 5.7 && Math.abs(p[1]) < 4.4)); sp.push(p); }
    let a = 0, aTo = 0, ready = false, tm = 0;
    const T3 = { '-1': ['Nhược trương', 'Dung dịch ngoài có nồng độ chất tan <b>thấp hơn</b> trong tế bào. Nước đi <b>vào</b> tế bào.', 'Hồng cầu phồng lên, có thể vỡ', 'Trương nước: màng ép sát thành tế bào'], '0': ['Đẳng trương', 'Nồng độ chất tan hai bên <b>bằng nhau</b>. Nước vào bằng nước ra, không có dòng thuần.', 'Hồng cầu giữ nguyên hình đĩa lõm', 'Nước vào bằng nước ra'], '1': ['Ưu trương', 'Dung dịch ngoài có nồng độ chất tan <b>cao hơn</b> trong tế bào. Nước đi <b>ra</b> khỏi tế bào.', 'Hồng cầu co lại, nhăn nheo', 'Co nguyên sinh: màng tách khỏi thành tế bào'] };
    const lR = api.label('', [RX, 3.9, 0], { parent: api.root, off: [0, 1.3, 0], color: '#B91C1C' }), lPl = api.label('', [0, 4.1, 0], { parent: gPl, off: [0, 1.5, 0], color: '#3F6212' });
    api.label('Hồng cầu người', [RX, -3.9, 0], { parent: api.root, off: [0, -1.3, 0], color: '#7F1D1D' }); api.label(tx('Tế bào thực vật (cắt đôi)', 'Tế bào thực vật'), [0, -4.1, 0], { parent: gPl, off: [0, -1.5, 0], color: '#365314' });
    api.label('Thành tế bào', [-5.08, 1.6, 0.1], { parent: gPl, off: [-2.3, 1.3, 0], lead: true, color: '#3F6212' }); api.label('Màng sinh chất', mAnchor, { off: [-2.6, -1.5, 0], lead: true, color: '#A16207' }); api.label('Không bào', [0.6, -0.3, 0.2], { parent: gPl, off: [0, 0, 0], color: '#0369A1' });
    api.section('💧 Thẩm thấu: nước đi qua màng');
    const info = { set() {} };
    api.choices({ label: 'Đặt tế bào vào dung dịch', items: [{ t: 'Nhược trương', v: -1 }, { t: 'Đẳng trương', v: 0 }, { t: 'Ưu trương', v: 1 }], value: 0, onPick: v => { aTo = v; upd(); } });
    const infoN = api.note(''); info.set = h => infoN.set(h);
    api.note('<b>Thẩm thấu</b> là sự khuếch tán của nước qua màng bán thấm: màng cho nước qua nhưng cản chất tan. Nước đi từ nơi có <b>ít chất tan</b> sang nơi có <b>nhiều chất tan</b>.');
    api.note('<b>Vì sao hai tế bào phản ứng khác nhau?</b> Hồng cầu không có thành tế bào nên trong dung dịch nhược trương nó phồng tới mức có thể vỡ. Tế bào thực vật có thành tế bào cứng bao ngoài: nước vào làm tế bào trương lên, ép vào thành nhưng không vỡ. Khi mất nước, màng sinh chất tách khỏi thành (co nguyên sinh) và cây héo.');
    api.note('⚠️ Hình <b>minh hoạ</b>: hình dạng và kích thước hai tế bào (hai tế bào không vẽ cùng tỉ lệ), mức phồng và mức co, số chấm nước và chấm chất tan, tốc độ. Chấm <b>xanh nhạt</b> là nước đang qua màng; chấm <b>cam</b> là chất tan ở dung dịch ngoài (chất tan trong tế bào không vẽ).');
    K.source(api, 'OpenStax Biology 2e, mục 5.2: thẩm thấu; dung dịch nhược trương, đẳng trương, ưu trương; hồng cầu phồng và có thể vỡ hoặc co lại; tế bào thực vật trương nước nhờ thành tế bào, co nguyên sinh khi mất nước.');
    K.legend(api, [[0xC81E1E, 'hồng cầu'], [0x65A30D, 'thành tế bào'], [0xCA8A04, 'màng sinh chất'], [0xECFCCB, 'tế bào chất'], [0x7DD3FC, 'không bào'], [0x15803D, 'lục lạp'], [0x7DD3FC, 'nước đang qua màng'], [0xFB923C, 'chất tan ở ngoài']]);
    function upd() { if (!ready) return; const t = T3[String(aTo)]; info.set(`<div style="font-size:15px"><b>${t[0]}</b></div>${t[1]}`); lR.set(t[2]); lPl.set(t[3]); }
    ready = true; upd(); shapeR(0);
    api.onFrame(dtRaw => {
      const dt = Math.min(0.05, dtRaw); tm += dt;
      if (Math.abs(a - aTo) > 0.001) { a += Math.sign(aTo - a) * Math.min(Math.abs(aTo - a), dt / 1.6); shapeR(a); }
      // tế bào thực vật: chất nguyên sinh và không bào trương ra hoặc co lại
      const ps = a <= 0 ? lerp(0.93, 0.985, -a) : lerp(0.93, 0.66, a), vs = a <= 0 ? lerp(0.92, 1.0, -a) : lerp(0.92, 0.6, a); gP.scale.setScalar(ps); gV.scale.setScalar(vs);
      chl.forEach(c => c[0].position.set(c[1] * ps, c[2] * ps, 0.16)); mAnchor.position.set(-4.87 * ps, -3.63 * ps * 0.45, 0.1);
      // nước: nhược trương → đi vào; ưu trương → đi ra; đẳng trương → nửa vào, nửa ra
      const rR = a <= 0 ? lerp(3.0, 2.85, -a) : lerp(3.0, 2.5, a), flatK = a <= 0 ? 1 + a : 1;
      for (let i = 0; i < NWR; i++) { const w = wdR[i], inw = aTo < 0 ? true : aTo > 0 ? false : i % 2 === 0, f = (w.ph + tm * 0.45) % 1, rr = inw ? lerp(1.9, 0.75, f) : lerp(0.75, 1.9, f); watR.pos[i].set(w.d[0] * rR * rr * 1.2, w.d[1] * rR * rr * (1 - 0.55 * flatK), w.d[2] * rR * rr * 1.2); watR.sc[i] = 0.6 + 0.8 * Math.sin(Math.PI * f); }
      watR.sync();
      for (let i = 0; i < NWP; i++) { const inw = aTo < 0 ? true : aTo > 0 ? false : i % 2 === 0, f = ((i * 0.618) % 1 + tm * 0.45) % 1, rr = inw ? lerp(1.2, 0.86, f) : lerp(0.86, 1.2, f), q = sePt(4.93 * ps * rr, 3.63 * ps * rr, 5.5, (i + 0.5) / NWP * 6.2832); watP.pos[i].set(q[0], q[1], 0.22); watP.sc[i] = 0.7 + 0.9 * Math.sin(Math.PI * f); }
      watP.sync();
      // chất tan ở ngoài: ít (nhược trương) → vừa → nhiều (ưu trương)
      const nVis = a <= 0 ? lerp(75, 22, -a) : lerp(75, 150, a); for (let i = 0; i < NS; i++) { sol.sc[i] = i < nVis ? 1 : 0.001; sol.pos[i].set(sp[i][0] + Math.sin(tm * 0.7 + i) * 0.15, sp[i][1] + Math.cos(tm * 0.6 + i * 1.7) * 0.15, sp[i][2]); } sol.sync();
    });
    api.data(() => ({ title: 'Tế bào trong ba loại dung dịch', sub: 'Theo OpenStax Biology 2e, mục 5.\u20602.', table: { head: ['Dung dịch ngoài', 'Chất tan so với trong tế bào', 'Nước đi', 'Hồng cầu', 'Tế bào thực vật'], rows: [['Nhược trương', 'thấp hơn', 'vào tế bào', 'phồng lên, có thể vỡ', 'trương nước, thành tế bào giữ cho không vỡ'], ['Đẳng trương', 'bằng nhau', 'vào bằng ra', 'giữ nguyên', 'không đổi kích thước'], ['Ưu trương', 'cao hơn', 'ra khỏi tế bào', 'co lại, nhăn nheo', 'co nguyên sinh, cây héo']] } }));
  }

  reg('TBM31', { title: 'Vận chuyển thụ động và chủ động qua màng', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng', tabs: [{ t: 'Khuếch tán', v: 'diff' }, { t: 'Bơm Na⁺/K⁺', v: 'pump' }, { t: 'Thẩm thấu', v: 'osmo' }],
    build(api, tab) { if (tab === 'pump') tbm31pump(api); else if (tab === 'osmo') tbm31osmo(api); else tbm31diff(api); } });

  // ====================================================================================================
  // TBM32 · 3.2 Nhập bào và xuất bào
  // Tab «Thực bào»: 1 đơn vị dựng = 1 µm. Tab «Nhờ thụ thể», «Ẩm bào», «Xuất bào»: 1 đơn vị dựng = 1 nm.
  // Nguồn:
  //   Thực bào: Uribe-Querol & Rosales 2020, Front Immunol 11:1066, doi:10.3389/fimmu.2020.01066 (theo PubMed, ĐỌC TOÀN VĂN): hạt lớn hơn 0,5 µm; thụ thể nhận ra hạt; sợi actin (Arp2/3) đẩy màng nhô ra
  //     bọc quanh hạt; mép màng hoà nhau ở đầu xa → phagosome; actin rời đi ngay trước khi khép; phagosome muộn pH 5,5–6,0 (bơm proton V-ATPase); hoà với lysosome → phagolysosome, pH thấp tới 4,5,
  //     enzyme thuỷ phân và gốc oxi hoạt động; số phận sau cùng còn cần nghiên cứu. Bài KHÔNG nhắc clathrin.
  //   OpenStax Biology 2e, mục 5.4 (đọc 01/01/2027): nhập bào, thực bào (sách tả có áo clathrin và túi cuối cùng hoà lại với màng sinh chất), ẩm bào (Warren Lewis 1929; túi nhỏ hơn nhiều, không cần hoà với lysosome),
  //     nhập bào nhờ thụ thể (LDL; tăng cholesterol máu gia đình; virus cúm, độc tố bạch hầu, độc tố tả lợi dụng), xuất bào (túi hoà với màng sinh chất, đẩy chất ra ngoài; chất dẫn truyền thần kinh, protein chất nền ngoại bào).
  //   OpenStax Anatomy & Physiology, mục 18.4: bạch cầu trung tính rộng 10–12 µm, nhân 2–5 thuỳ, hạt chứa lysozyme, chất oxi hoá (hydrogen peroxide), defensin. E. coli dài khoảng 2,0 µm, rộng 0,25–1,0 µm (Wikipedia tiếng Anh).
  //   Thực bào ở trùng giày (thí nghiệm 2.4 của Lab): Allen & Fok 1983, J Cell Biol 97:566–570, doi:10.1083/jcb.97.2.566 (đọc toàn văn): pH 7,0 → 3,0 trong 5 phút, từ 8 phút tăng trở lại.
  //   Clathrin: PDB-101 Molecule of the Month «Clathrin» (Johnson & Goodsell 2007): triskelion ba chân; lồng 36 triskelion; tạo một túi chưa tới một phút; áo tháo ra ngay, clathrin dùng lại; clathrin không gắn thẳng vào màng
  //     mà qua protein nối; đại thực bào đưa vào lượng màng bằng cả màng của nó sau mỗi 30–60 phút. Toạ độ lồng: RCSB PDB 3IYV (Fotin và cs. 2004, Nature 432:573–579). Túi có áo clathrin thường 40–100 nm,
  //     phagosome 0,5–5 µm: bài của PDBe «Blowing bubbles on the intracellular highway» (2022).
  //   LDL: PDB-101 Molecule of the Month «Apolipoprotein B-100 and LDL Receptor» (Iwasa 2025): LDL khoảng 20 nm khi được nhập bào; ApoB100 quấn quanh hạt như cái đai; trong endosome acid thụ thể nhả LDL rồi quay lại màng.
  //     Toạ độ ApoB100 gắn hai thụ thể LDL: RCSB PDB 9BDT (Reimund và cs. 2025, Nature). Màng dày 5–10 nm: OpenStax Biology 2e, mục 5.1.
  // Số tính từ toạ độ (Nhà Láp): lồng clathrin cao 72,8 nm, rộng 71,8 nm, 36 đỉnh, 54 cạnh dài khoảng 18,1 nm (12 ngũ giác, 8 lục giác); dải ApoB100 nằm trên mặt cầu bán kính 10,5 nm.
  // Hình minh hoạ: hình dạng chân giả và đường đi của túi; thời gian; vị trí nhân và các hạt; cỡ túi ẩm bào và túi tiết; cách lồng clathrin ráp dần; chỗ thụ thể cắm vào màng; protein nối không vẽ.
  // ====================================================================================================
  function tbm32phago(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(5);
    const R = 5.5, RB = 0.3, LB = 2.0, HB = LB / 2 - RB, G = 0.07, WP = 0.42, D0 = R + HB + RB + G, DIN = 2.85, N = 150, DUR = 26;
    api.view({ pos: [1.4, 1.0, 25], target: [1.4, 0, 0], min: 6, max: 80 }); api.homeView(true);
    const root = api.group(), cell = api.group(root), org = api.group(root);
    liveBar(api, 1e-6);
    // ----- đường bao của que vi khuẩn (nới ra d) trong hệ trục của chén thực bào: t = 0 ở cực trong, t = 1 ở cực ngoài; trả về [u, rho, tiếp tuyến u, tiếp tuyến rho] -----
    const outline = (d, t, uc) => { const a = RB + d, q = Math.PI * a / 2, s = clamp(t) * (2 * q + 2 * HB);
      if (s < q) { const th = s / a; return [uc - HB - a * Math.cos(th), a * Math.sin(th), Math.sin(th), Math.cos(th)]; }
      if (s < q + 2 * HB) return [uc - HB + (s - q), a, 1, 0];
      const th = (s - q - 2 * HB) / a; return [uc + HB + a * Math.sin(th), a * Math.cos(th), Math.cos(th), -Math.sin(th)]; };
    const inR = p => p[0] * p[0] + p[1] * p[1] < R * R;
    const arc = (P, th0) => { const n = 46; for (let i = 0; i <= n; i++) { const th = lerp(th0, Math.PI, i / n); P.push([R * Math.cos(th), R * Math.sin(th)]); } };
    function profile(uc, al, closed) {
      const P = []; let J = -1;
      if (!closed) {
        const n1 = 44; for (let i = 0; i <= n1; i++) { const o = outline(G, al * i / n1, uc); P.push([o[0], o[1]]); }
        const oi = outline(G, al, uc), oo = outline(G + WP, al, uc);
        if (!inR(oo)) {   // chân giả đã nhô khỏi mặt tế bào: mép tròn, rồi thành ngoài của chân giả
          const cx = (oi[0] + oo[0]) / 2, cy = (oi[1] + oo[1]) / 2, rr = Math.hypot(oo[0] - oi[0], oo[1] - oi[1]) / 2, a0 = Math.atan2(oi[1] - cy, oi[0] - cx), am = a0 + Math.PI / 2, sg = Math.cos(am) * oi[2] + Math.sin(am) * oi[3] < 0 ? -1 : 1;
          for (let i = 1; i < 9; i++) { const a = a0 + sg * Math.PI * i / 9; P.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
          let last = oo; for (let i = 0; i <= 70; i++) { const o = outline(G + WP, al * (1 - i / 70), uc); if (inR(o)) break; P.push([o[0], o[1]]); last = o; }
          J = P.length - 1; arc(P, Math.atan2(last[1], last[0]));
        } else {          // chân giả chưa nhô: thành trong của chén gặp thẳng mặt tế bào
          while (P.length > 2 && !inR(P[P.length - 1])) P.pop();
          J = P.length - 1; arc(P, Math.atan2(P[J][1], P[J][0]));
        }
      } else {
        const top = outline(G + WP, 1, uc);
        if (top[0] > R) { let last = top; for (let i = 0; i <= 80; i++) { const o = outline(G + WP, 1 - i / 80, uc); if (inR(o)) break; P.push([o[0], Math.max(0, o[1])]); last = o; } J = P.length - 1; arc(P, Math.atan2(last[1], last[0])); }
        else arc(P, 0);
      }
      if (J > 0) smoothAt(P, J, 5, 4);
      P[0][1] = 0; P[P.length - 1][1] = 0;
      return resample(P, N);
    }
    // ----- màng tế bào: nửa mặt tròn xoay (phần sau mặt cắt), mặt cắt tế bào chất, dải màng ở mặt cắt -----
    const shell = dynLathe(api, cell, N, 36, api.mat(0xF4C6B4, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.7 }), Math.PI);
    const face = cutFace(api, cell, N, api.mat(0xFCE9DD, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.95, emissive: 0xFCE9DD, emissiveIntensity: 0.3 }));
    const edge = cutRibbon(api, cell, N, new T.MeshBasicMaterial({ color: 0xC2410C, side: T.DoubleSide }));
    // ----- bên trong (nằm ngay trên mặt cắt): nhân chia ba thuỳ ở giữa tế bào và các hạt; vị trí là hình minh hoạ -----
    const nucM = api.mat(0x6D4BC3, { roughness: 0.5 }), LOBE = [[-0.95, 0.95, -0.3, 1.12], [1.0, 0.15, -0.3, 1.08], [-0.45, -1.15, -0.3, 1.12]];
    LOBE.forEach((l, i) => { M.blob(api, l[3], nucM, [l[0], l[1], l[2]], org, { detail: 3, k: 0.1, seed: 40 + i }).userData.noPick = true; });
    [[0, 1], [1, 2], [2, 0]].forEach(e => { const a = LOBE[e[0]], b = LOBE[e[1]]; M.vtube(api, [[a[0], a[1], 0.2], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.3], [b[0], b[1], 0.2]], 0.2, nucM, org, { rs: 6 }).userData.noPick = true; });
    const GR = []; { let guard = 0; while (GR.length < 130 && guard++ < 9000) { const x = (rnd() * 2 - 1) * R, y = (rnd() * 2 - 1) * R, r = 0.11 + rnd() * 0.09; if (x * x + y * y > (R - 0.45) * (R - 0.45)) continue; if (LOBE.some(l => Math.hypot(x - l[0], y - l[1]) < l[3] + r + 0.12)) continue; if (GR.some(g => Math.hypot(x - g[0], y - g[1]) < g[3] + r + 0.05)) continue; GR.push([x, y, 0.03, r]); } }
    const grIM = [0xB794F4, 0xF0A3CB].map((col, ci) => { const list = GR.filter((g, i) => i % 2 === ci), im = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), api.mat(col, { roughness: 0.45 }), list.length); im.userData.noPick = true; im.frustumCulled = false; org.add(im); return { im, list }; });
    const setGran = (seg) => { const d = new T.Object3D(); grIM.forEach(o => { o.list.forEach((g, i) => { let hide = false; if (seg) { const ax = seg[2] - seg[0], ay = seg[3] - seg[1], t = clamp(((g[0] - seg[0]) * ax + (g[1] - seg[1]) * ay) / (ax * ax + ay * ay || 1)); hide = Math.hypot(g[0] - seg[0] - ax * t, g[1] - seg[1] - ay * t) < seg[4] + g[3]; } d.position.set(g[0], g[1], g[2]); d.scale.setScalar(hide ? 0.0001 : g[3]); d.updateMatrix(); o.im.setMatrixAt(i, d.matrix); }); o.im.instanceMatrix.needsUpdate = true; }); };
    // ----- vi khuẩn E. coli (que 2,0 × 0,6 µm) -----
    const bact = api.group(root), bM = api.mat(0x10B981, { roughness: 0.45 }), bMesh = api.mesh(new T.CapsuleGeometry(RB, 2 * HB, 8, 18), bM, [0, 0, 0], bact);
    const frag = []; for (let i = 0; i < 9; i++) { const m = api.mesh(new T.SphereGeometry(0.075 + rnd() * 0.04, 8, 6), api.mat(0x34D399), [(rnd() - 0.5) * 0.42, (rnd() - 0.5) * 1.5, (rnd() - 0.5) * 0.42], bact); m.visible = false; m.userData.noPick = true; frag.push(m); }
    api.hitbox(2.4, 3.2, 2.4, [0, 0, 0], bact, bMesh);
    // ----- phagosome (túi đã khép), thụ thể, sợi actin, ion H⁺, hạt tới hoà vào túi -----
    const phM = api.mat(0xF4C6B4, { opacity: 0, depthWrite: false, roughness: 0.5 }), phago = api.mesh(new T.CapsuleGeometry(RB + G, 2 * HB, 10, 24), phM, [0, 0, 0], cell); phago.visible = false; phago.userData.noPick = true; phago.renderOrder = 6;
    { // vành màng của túi ở mặt cắt (cùng màu với dải màng tế bào)
      const stad = (r, cw) => { const q = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; q.push(new T.Vector2(r * Math.cos(a), HB + r * Math.sin(a))); } for (let i = 0; i <= 24; i++) { const a = Math.PI + Math.PI * i / 24; q.push(new T.Vector2(r * Math.cos(a), -HB + r * Math.sin(a))); } return cw ? q.reverse() : q; };
      const sh = new T.Shape(stad(RB + G + 0.045)); sh.holes.push(new T.Path(stad(RB + G - 0.045, true))); const m = new T.Mesh(new T.ShapeGeometry(sh, 1), new T.MeshBasicMaterial({ color: 0xC2410C, side: T.DoubleSide, transparent: true })); m.position.z = 0.02; m.userData.noPick = true; phago.add(m); phago.userData.rim = m; }
    const NRC = 24, rec = new T.InstancedMesh(new T.SphereGeometry(0.05, 8, 6), new T.MeshBasicMaterial({ color: 0xDB2777 }), NRC * 2); rec.userData.noPick = true; rec.frustumCulled = false; cell.add(rec);
    const NAC = 26, act = new T.InstancedMesh(new T.CylinderGeometry(0.028, 0.028, 0.3, 5), new T.MeshBasicMaterial({ color: 0xEA580C }), NAC * 2); act.userData.noPick = true; act.frustumCulled = false; cell.add(act);
    const NH = 12, hp = new T.InstancedMesh(new T.SphereGeometry(0.05, 8, 6), new T.MeshBasicMaterial({ color: 0xFACC15 }), NH); hp.userData.noPick = true; hp.frustumCulled = false; cell.add(hp);
    const hSeed = Array.from({ length: NH }, () => [rnd() * 6.283, rnd() * 2 - 1, rnd()]);
    const lys = []; for (let i = 0; i < 7; i++) { const m = api.mesh(new T.SphereGeometry(0.2, 12, 9), api.mat(0xE879F9, { roughness: 0.45, emissive: 0x86198F, emissiveIntensity: 0.35 }), [0, 0, -9], root); m.visible = false; m.userData.noPick = true; lys.push({ m, a: i / 7 * 6.283 + 0.4, d: 1.5 + (i % 3) * 0.35 }); }
    const rimA = new T.Object3D(); root.add(rimA);
    // ----- trạng thái -----
    let psi = 0.35, u = 0, started = false, playing = false, approach = null, dirty = true, lastStage = -1, ready = false, slT = 0, follow = true, camOn = false, flyT = 0;
    const bpos = new T.Vector3(R + 3.4, 1.3, 0), B0 = bpos.clone();
    const aOf = x => x < 0.1 ? lerp(0.04, 0.12, x / 0.1) : x < 0.5 ? lerp(0.12, 0.93, sstep(0.1, 0.5, x)) : x < 0.58 ? lerp(0.93, 1, sstep(0.5, 0.58, x)) : 1;
    const depOf = x => x < 0.1 ? 0 : x < 0.5 ? sstep(0.1, 0.5, x) : x < 0.58 ? lerp(1.0, 1.15, (x - 0.5) / 0.08) : x < 0.72 ? lerp(1.15, DIN, sstep(0.58, 0.72, x)) : DIN;
    const stageOf = x => x < 0.1 ? 0 : x < 0.5 ? 1 : x < 0.72 ? 2 : x < 0.86 ? 3 : 4;
    const STEPS = ['Nhận ra: thụ thể trên màng bạch cầu gắn vào vi khuẩn.', 'Vươn chân giả: sợi actin đẩy màng nhô ra, ôm dần lấy vi khuẩn.', 'Khép kín: hai mép màng hoà vào nhau. Vi khuẩn nằm gọn trong một túi màng gọi là phagosome, túi đi vào trong.', 'Acid hoá: bơm proton trên màng túi đưa H⁺ vào, pH trong túi còn 5,5–6,0.', 'Hoà với lysosome: túi thành phagolysosome, pH thấp tới 4,5; enzyme và chất oxi hoá phân giải vi khuẩn.'];
    const d3 = new T.Object3D(), clock = pillBox(api), list = { set() {} }, stat = { set() {} };
    const lb = (t, p, off, c) => api.label(t, p, { parent: root, off, lead: true, color: c });
    lb(tx('Bạch cầu trung tính (rộng khoảng 11 µm)', 'Bạch cầu trung tính'), [R * Math.cos(2.2), R * Math.sin(2.2), 0], [-1.0, 1.5, 0], '#9A3412');
    lb(tx('Nhân chia thuỳ', 'Nhân'), [LOBE[0][0] - 0.4, LOBE[0][1] + 0.5, 0.9], [-5.2, 1.2, 0], '#5B21B6');
    const g0 = GR.reduce((b, g) => Math.hypot(g[0] + 2.6, g[1] + 3.6) < Math.hypot(b[0] + 2.6, b[1] + 3.6) ? g : b, GR[0]); lb(tx('Hạt: chứa lysozyme, chất oxi hoá, defensin', 'Hạt'), [g0[0], g0[1], 0.2], [-3.4, -2.0, 0], '#86198F');
    const lBact = api.label(tx('Vi khuẩn E. coli (dài 2 µm)', 'Vi khuẩn'), bact, { off: [1.1, 1.6, 0], lead: true, color: '#047857' });
    const lPs = api.label(tx('Chân giả: sợi actin đẩy màng vươn ra', 'Chân giả'), rimA, { off: [1.6, 1.5, 0], lead: true, color: '#C2410C' }); lPs.show(false);
    const lPh = api.label('Phagosome', phago, { off: [1.8, -1.9, 0], lead: true, color: '#BE185D' }); lPh.show(false);
    const setBact = () => { bact.position.copy(bpos); bact.rotation.z = Math.atan2(bpos.y, bpos.x) - Math.PI / 2; };
    function apply() {
      const al = aOf(u), dep = depOf(u), uc = D0 - dep, closed = u >= 0.58, st = stageOf(u);
      cell.rotation.z = psi - Math.PI / 2;
      const P = started ? profile(uc, al, closed) : (() => { const q = []; arc(q, 0); return resample(q, N); })();
      shell.set(P); face.set(P, 0); edge.set(P, 0.045, 0.02);
      if (started) { bpos.set(uc * Math.cos(psi), uc * Math.sin(psi), 0); bact.position.copy(bpos); bact.rotation.z = psi - Math.PI / 2; }
      // phagosome: hiện dần khi khép; đổi màu khi acid hoá; phồng nhẹ khi hoà với lysosome
      const pv = clamp((u - 0.575) / 0.03); phago.visible = started && pv > 0; phago.position.set(0, uc, 0);
      const acid = clamp((u - 0.72) / 0.14), fus = clamp((u - 0.86) / 0.1); phM.opacity = 0.42 * pv; phago.userData.rim.material.opacity = pv; phM.color.setHex(0xF4C6B4).lerp(new T.Color(0xFB923C), acid).lerp(new T.Color(0xE11D48), fus * 0.8); phago.scale.setScalar(1 + 0.16 * fus);
      // thụ thể bám lên vi khuẩn lần lượt theo chiều màng vươn
      for (let k = 0; k < NRC; k++) { const t = (k + 0.5) / NRC, on = started && t <= al && u < 0.9, o = outline(G * 0.5, t, uc); for (let s = 0; s < 2; s++) { d3.position.set((s ? -1 : 1) * o[1], o[0], 0.03); d3.rotation.set(0, 0, 0); d3.scale.setScalar(on ? 1 : 0.0001); d3.updateMatrix(); rec.setMatrixAt(k * 2 + s, d3.matrix); } }
      rec.instanceMatrix.needsUpdate = true;
      // sợi actin trong chân giả: có khi màng đang vươn, rời đi ngay trước khi khép
      const aOn = started && u > 0.1 && u < 0.56 ? clamp((u - 0.1) / 0.05) * clamp((0.56 - u) / 0.05) : 0;
      for (let k = 0; k < NAC; k++) { const t = al - 0.02 - k * 0.028, o = outline(G + WP * (0.3 + 0.4 * ((k * 7) % 5) / 4), Math.max(0, t), uc), on = aOn > 0 && t > 0.02 && o[0] * o[0] + o[1] * o[1] > (R - 0.5) * (R - 0.5); for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; d3.position.set(sg * o[1], o[0], 0.03); d3.rotation.set(0, 0, -sg * Math.atan2(o[3], o[2]) + (s ? Math.PI : 0) + ((k % 3) - 1) * 0.5); d3.scale.setScalar(on ? aOn : 0.0001); d3.updateMatrix(); act.setMatrixAt(k * 2 + s, d3.matrix); } }
      act.instanceMatrix.needsUpdate = true;
      // đầu mép chân giả (chỗ gắn nhãn)
      { const o = outline(G + WP / 2, al, uc), c = Math.cos(psi - Math.PI / 2), s = Math.sin(psi - Math.PI / 2); rimA.position.set(o[1] * c - o[0] * s, o[1] * s + o[0] * c, 0); lPs.show(started && u > 0.16 && u < 0.56); }
      // hạt (lysosome) tới hoà vào túi; vi khuẩn bị phân giải
      const pc = new T.Vector3((D0 - DIN) * Math.cos(psi), (D0 - DIN) * Math.sin(psi), 0);
      lys.forEach((l, i) => { const f = clamp((u - 0.86 - i * 0.008) / 0.07), from = new T.Vector3(pc.x + Math.cos(l.a) * l.d, pc.y + Math.sin(l.a) * l.d, 0.1), to = new T.Vector3(pc.x + Math.cos(l.a) * 0.42, pc.y + Math.sin(l.a) * 0.42, 0.1); l.m.visible = started && u > 0.6 && f < 1; l.m.position.lerpVectors(from, to, sstep(0, 1, f)); l.m.scale.setScalar(clamp((u - 0.6) / 0.1) * (1 - 0.7 * f)); });
      setGran(started ? [(uc - HB - 0.2) * Math.cos(psi), (uc - HB - 0.2) * Math.sin(psi), (uc + HB + 0.2) * Math.cos(psi), (uc + HB + 0.2) * Math.sin(psi), RB + G + 0.3 + (u > 0.6 ? 0.25 : 0)] : null);
      const dg = clamp((u - 0.9) / 0.1); bM.opacity = 1 - 0.82 * dg; frag.forEach((m, i) => { m.visible = dg > i / 12; });
      lBact.show(u < 0.9); lPh.show(started && u >= 0.6); lPh.set(u >= 0.86 ? tx('Phagolysosome: pH thấp tới 4,5', 'Phagolysosome') : u >= 0.72 ? tx('Phagosome đang acid hoá: pH 5,5–6,0', 'Phagosome') : 'Phagosome');
      if (st !== lastStage || !ready) { lastStage = st; list.set(stepList('Năm bước của thực bào', STEPS, started ? st : -1, '#FCE7F3', '#831843')); }
      stat.set(!started ? 'Vi khuẩn còn ở ngoài. <b>Kéo vi khuẩn chạm vào màng</b> bạch cầu, hoặc bấm nút «▶».' : u < 0.58 ? `Màng đã bọc được <b>${Math.round(al * 100)}%</b> vi khuẩn.` : u < 0.72 ? 'Túi đã khép kín và đang đi vào trong.' : u < 0.86 ? 'Độ pH trong túi: <b>5,5–6,0</b> (bơm proton đang đưa H⁺ vào).' : 'Độ pH trong túi: <b>thấp tới 4,5</b>. Enzyme (protease, lysozyme, lipase) và chất oxi hoá đang phân giải vi khuẩn.');
      clock.set(!started ? 'Chưa bắt đầu' : `Bước ${st + 1}/5 · ${['Nhận ra', 'Vươn chân giả', 'Khép kín thành phagosome', 'Acid hoá', 'Hoà với lysosome'][st]}`);
    }
    const camTo = () => { const c = new T.Vector3((R + 0.5) * Math.cos(psi), (R + 0.5) * Math.sin(psi), 0); api.flyTo(c.clone().add(new T.Vector3(0, 0.6, 8.6)), c, 0.9); flyT = 0; camOn = true; };
    function begin(ang) { psi = ang; started = true; u = 0.001; playing = true; approach = null; dirty = true; NL.audio.play('pop'); if (follow) camTo(); }
    function reset() { started = false; playing = false; approach = null; u = 0; lastStage = -1; bpos.copy(B0); setBact(); bM.opacity = 1; frag.forEach(m => { m.visible = false; }); if (sl) sl.set(0, true); dirty = true; api.homeView(); camOn = false; }
    api.draggable(bact, { tapSelect: false, normal: new T.Vector3(0, 0, 1), anchor: new T.Vector3(0, 0, 0), move(p) { if (started || approach) return; const d = Math.hypot(p.x, p.y); if (d <= D0 + 0.12) begin(Math.atan2(p.y, p.x)); else { const k = Math.min(1, 12.5 / d); bpos.set(p.x * k, p.y * k, 0); setBact(); } } });
    api.section('🦠 Thực bào: tế bào «ăn» vi khuẩn');
    api.button('▶ Cho vi khuẩn chạm màng rồi chạy', () => { if (u >= 1) reset(); if (!started) { if (!approach) approach = { t: 0, from: bpos.clone() }; } else playing = true; });
    const sl = api.slider({ label: 'Tua tới', min: 0, max: 100, step: 1, value: 0, unit: '%', lazy: true, onInput: v => { if (!started) { psi = Math.atan2(bpos.y, bpos.x); started = true; approach = null; if (follow) camTo(); } playing = false; u = clamp(v / 100, 0.001, 1); dirty = true; } });
    api.toggle({ label: 'Máy quay bám theo vi khuẩn', value: true, onChange: v => { follow = v; if (v && started) camTo(); } });
    api.button('↺ Làm lại từ đầu', () => reset());
    const statN = api.note(''); stat.set = h => { if (statN._h !== h) { statN._h = h; statN.set(h); } }; const listN = api.note(''); list.set = h => listN.set(h);
    api.note('<b>Thực bào</b> là cách tế bào nuốt những hạt lớn hơn 0,5 µm như vi khuẩn, mảnh tế bào chết. Bạch cầu trung tính là loại bạch cầu nhiều nhất trong máu (50–70%) và chuyên làm việc này. Nhập bào là vận chuyển <b>chủ động</b>: tế bào phải tốn năng lượng.');
    api.note('<b>Hai nguồn nói khác nhau.</b> Sách OpenStax Biology 2e (mục 5.\u20604) viết rằng phần màng bọc lấy hạt được phủ protein clathrin ở mặt trong, và sau khi tiêu hoá xong, túi hoà trở lại với màng sinh chất để thải bã. Bài tổng quan chuyên ngành của Uribe-Querol & Rosales (2020) thì mô tả chân giả do sợi actin đẩy ra, không nhắc tới clathrin, và cho biết bước cuối cùng còn đang được nghiên cứu. Mô hình này vẽ theo bài tổng quan.');
    api.note('<b>Liên hệ:</b> ở thí nghiệm 2.\u20604 «Thực bào ở trùng giày», em đã thấy không bào tiêu hoá đổi màu. Ở đó người ta đo được pH trong không bào giảm từ 7,0 xuống 3,0 trong 5 phút rồi tăng trở lại từ phút thứ 8.');
    api.note('⚠️ Hình <b>minh hoạ</b>: hình dạng chân giả, đường đi của túi, thời gian, vị trí nhân và các hạt, số thụ thể (chấm hồng) và số sợi actin (vạch cam). <b>Đúng tỉ lệ:</b> bạch cầu rộng 11 µm, vi khuẩn dài 2 µm, rộng 0,6 µm. Tế bào được cắt đôi để nhìn vào trong.');
    K.source(api, 'Các bước thực bào, độ pH, enzyme: Uribe-Querol & Rosales 2020, Front Immunol 11:1066, doi:10.3389/fimmu.2020.01066. Bạch cầu trung tính (10–12 µm, 50–70% số bạch cầu, nhân 2–5 thuỳ, hạt chứa lysozyme, chất oxi hoá, defensin): OpenStax Anatomy & Physiology, mục 18.4. Nhập bào là vận chuyển chủ động; thực bào theo sách: OpenStax Biology 2e, mục 5.4. E. coli dài khoảng 2,0 µm, rộng 0,25–1,0 µm: Wikipedia tiếng Anh. Trùng giày: Allen & Fok 1983, J Cell Biol 97:566–570, doi:10.1083/jcb.97.2.566.');
    K.legend(api, [[0xF4C6B4, 'màng bạch cầu'], [0x6D4BC3, 'nhân'], [0xC4A5E8, 'hạt'], [0x10B981, 'vi khuẩn'], [0xDB2777, 'thụ thể đã bám'], [0xEA580C, 'sợi actin'], [0xFACC15, 'ion H⁺'], [0xE879F9, 'lysosome']]);
    ready = false; setBact(); setGran(null); apply(); ready = true;
    api.onFrame((dtRaw, time) => {
      const dt = Math.min(0.05, dtRaw);
      if (approach) { approach.t += dt / 0.9; const a = Math.atan2(approach.from.y, approach.from.x), d = lerp(approach.from.length(), D0 + 0.1, sstep(0, 1, approach.t)); bpos.set(d * Math.cos(a), d * Math.sin(a), 0); setBact(); if (approach.t >= 1) begin(a); }
      if (started && playing) { const before = u; u = Math.min(1, u + dt / DUR); dirty = true; if (before < 0.58 && u >= 0.58) NL.audio.play('ting'); if (u >= 1) { playing = false; NL.audio.play('success'); } slT += dt; if (slT > 0.2 || u >= 1) { slT = 0; sl.set(Math.round(u * 100), true); } }
      if (dirty) { dirty = false; apply(); }
      // máy quay bám theo: sau khi bay lại gần xong thì tịnh tiến theo vi khuẩn (học sinh vẫn xoay và phóng được)
      if (started && follow && camOn) { flyT += dt; if (flyT > 1.0) { const ucf = u < 0.58 ? R + 0.5 : D0 - depOf(u), tg = new T.Vector3(ucf * Math.cos(psi), ucf * Math.sin(psi), 0), sh = tg.sub(api.controls.target).multiplyScalar(1 - Math.exp(-dt * 4)); api.controls.target.add(sh); api.camera.position.add(sh); } }
      // ion H⁺ đi vào túi khi túi đang acid hoá
      const hOn = started && u >= 0.72 && u < 0.97, uc = D0 - depOf(u);
      for (let k = 0; k < NH; k++) { const s = hSeed[k], f = (s[2] + time * 0.5) % 1, rr = lerp(0.95, 0.12, f), yy = s[1] * (HB + 0.2); d3.position.set(Math.cos(s[0]) * rr, uc + yy, Math.abs(Math.sin(s[0])) * rr * 0.6 + 0.05); d3.rotation.set(0, 0, 0); d3.scale.setScalar(hOn ? 1 : 0.0001); d3.updateMatrix(); hp.setMatrixAt(k, d3.matrix); }
      hp.instanceMatrix.needsUpdate = true;
    });
    api.data(() => ({ title: 'Thực bào: các bước và số đo', sub: 'Các bước theo Uribe-Querol & Rosales 2020 (Front Immunol 11:1066). Số đo ở trùng giày theo Allen & Fok 1983 (J Cell Biol 97:566–570).', table: { head: ['Bước', 'Điều xảy ra', 'Số đo'], rows: [['1. Nhận ra', 'Thụ thể trên màng gắn vào hạt', 'hạt được thực bào lớn hơn 0,5 µm'], ['2. Vươn chân giả', 'Sợi actin trùng hợp, đẩy màng bọc quanh hạt', 'bạch cầu trung tính rộng 10–12 µm; E. coli dài khoảng 2 µm'], ['3. Khép kín', 'Mép màng hoà nhau, túi tách khỏi màng: phagosome', 'phagosome rộng 0,5–5 µm (bài của PDBe)'], ['4. Acid hoá', 'Bơm proton trên màng túi đưa H⁺ vào', 'pH 5,5–6,0'], ['5. Hoà với lysosome', 'Thành phagolysosome; enzyme và chất oxi hoá phân giải hạt', 'pH thấp tới 4,5'], ['Ở trùng giày (thí nghiệm 2.\u20604)', 'Không bào tiêu hoá acid hoá rồi trung hoà dần', 'pH từ 7,0 xuống 3,0 trong 5 phút; từ phút thứ 8 tăng trở lại']] } }));
  }

  // ---------- mảng màng ở cỡ nanomet (1 đơn vị = 1 nm): màng có bề dày, lõm thành túi hoặc nhận túi hoà vào ----------
  const P32 = { RP: 100, HT: 2.5, N: 130, OUT: 0x60A5FA, INN: 0x93C5FD, TAIL: 0xFDE9A8, HEAD: 0x2563EB };
  const thou = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.\u2060');   // 53093 → «53.093» (có kí tự nối để không bị đổi thành dấu phẩy)
  // profile mặt giữa của màng: quả cầu bán kính rv có tâm ở sâu d dưới mặt màng (d = −rv: màng phẳng); khi d > 0 quả cầu nối lên màng bằng một cổ bán kính rn
  function pitProfile(rv, d, rn) {
    const P = [], J = [], RPm = P32.RP;
    if (d <= -rv + 0.05) return resample([[0, 0], [0, RPm * 0.5], [0, RPm]], P32.N);
    const un = -d + Math.sqrt(Math.max(0, rv * rv - rn * rn)), neck = d > 0 && un < -0.5 && rn < rv - 0.01;
    const thEnd = neck ? Math.PI - Math.asin(clamp(rn / rv)) : Math.acos(clamp(-d / rv, -1, 1));
    for (let i = 0; i <= 56; i++) { const th = thEnd * i / 56; P.push([-d - rv * Math.cos(th), rv * Math.sin(th)]); }
    J.push(P.length - 1);
    if (neck) { for (let i = 1; i <= 10; i++) P.push([lerp(un, 0, i / 10), rn]); J.push(P.length - 1); }
    const r0 = P[P.length - 1][1]; for (let i = 1; i <= 30; i++) P.push([0, lerp(r0, RPm, i / 30)]);
    J.forEach(j => smoothAt(P, j, 5, 4)); P[0][1] = 0;
    return resample(P, P32.N);
  }
  // mảng màng cắt đôi: hai mặt (lá ngoài, lá trong), dải đuôi và hai vạch đầu ở mặt cắt
  function patch32(api, parent) {
    const T = api.T, HT = P32.HT, N = P32.N, g = api.group(parent);
    const so = dynLathe(api, g, N, 40, api.mat(P32.OUT, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.6 }), Math.PI), si = dynLathe(api, g, N, 40, api.mat(P32.INN, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.6 }), Math.PI);
    const rt = cutRibbon(api, g, N, new T.MeshBasicMaterial({ color: P32.TAIL, side: T.DoubleSide })), rh1 = cutRibbon(api, g, N, new T.MeshBasicMaterial({ color: P32.HEAD, side: T.DoubleSide })), rh2 = cutRibbon(api, g, N, new T.MeshBasicMaterial({ color: P32.HEAD, side: T.DoubleSide }));
    return { g, set(P) { so.set(offsetProfile(P, -HT)); si.set(offsetProfile(P, HT)); rt.set(P, HT, 0.2); rh1.set(offsetProfile(P, -(HT - 0.45)), 0.5, 0.4); rh2.set(offsetProfile(P, HT - 0.45), 0.5, 0.4); } };
  }
  // túi màng đã tách rời, cắt đôi (nửa sau + vành ở mặt cắt)
  function vesicle32(api, parent, rv) {
    const T = api.T, HT = P32.HT, g = api.group(parent);
    const hs = (r, c) => { const m = api.mesh(new T.SphereGeometry(r, 36, 24, Math.PI, Math.PI), api.mat(c, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.6 }), [0, 0, 0], g); m.userData.noPick = true; return m; };
    hs(rv + HT, P32.INN); hs(rv - HT, P32.OUT);
    const ring = (a, b, c, z) => { const m = new T.Mesh(new T.RingGeometry(a, b, 56), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.z = z; m.userData.noPick = true; g.add(m); };
    ring(rv - HT, rv + HT, P32.TAIL, 0.2); ring(rv - HT, rv - HT + 0.95, P32.HEAD, 0.4); ring(rv + HT - 0.95, rv + HT, P32.HEAD, 0.4);
    return g;
  }
  // lồng clathrin thật (PDB 3IYV): 36 triskelion = 3 kiểu × 12 phép quay; trục đối xứng bậc 6 trùng trục của túi
  function coat32(api, parent, D) {
    const T = api.T, g = api.group(parent), items = [], cols = [0x38BDF8, 0x818CF8, 0x2DD4BF], plane = new T.Plane(new T.Vector3(0, -1, 0), -P32.HT - 0.4), ops = D.ops.map(o => new T.Matrix4().set(o[0] / 1000, o[1] / 1000, o[2] / 1000, 0, o[3] / 1000, o[4] / 1000, o[5] / 1000, 0, o[6] / 1000, o[7] / 1000, o[8] / 1000, 0, 0, 0, 0, 1));
    D.tri.forEach((legs, t) => {
      const geos = [], pts3 = [];
      legs.forEach(ca => { const pts = []; for (let i = 0; i < ca.length; i += 3) pts.push(new T.Vector3(ca[i] * 0.1, ca[i + 1] * 0.1, ca[i + 2] * 0.1)); pts3.push(pts); geos.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'centripetal'), 64, 1.15, 5, false)); const f = pts[pts.length - 1], s = new T.SphereGeometry(2.3, 8, 6); s.translate(f.x, f.y, f.z); geos.push(s); });
      const hub0 = pts3[0][0].clone().add(pts3[1][0]).add(pts3[2][0]).multiplyScalar(1 / 3), im = new T.InstancedMesh(M.mergeGeos(api, geos), api.mat(cols[t], { roughness: 0.45, side: T.DoubleSide, forceSinglePass: true }), 12); im.userData.noPick = true; im.userData.noClip = true; im.material.clippingPlanes = [plane]; im.frustumCulled = false; g.add(im);
      ops.forEach((R, j) => { let yMax = -1e9; pts3.forEach(pts => pts.forEach(p => { const y = R.elements[1] * p.x + R.elements[5] * p.y + R.elements[9] * p.z; if (y > yMax) yMax = y; })); items.push({ im, j, R, hub: hub0.clone().applyMatrix4(R), yMax: yMax + 2.4, s: 0 }); });
    });
    const m4 = new T.Matrix4(), m5 = new T.Matrix4(), v = new T.Vector3();
    // c: tâm lồng; target(it) → 0..1 (có mặt hay chưa); ex: độ bung ra khi tháo áo; dt để các triskelion hiện dần
    return { g, items, n: items.length, count: () => items.reduce((a, it) => a + (it.s > 0.5 ? 1 : 0), 0),
      set(c, target, ex, dt, half) { items.forEach(it => { const to = target(it); it.s = dt == null ? to : it.s + Math.sign(to - it.s) * Math.min(Math.abs(to - it.s), dt / 0.3); const s = Math.max(0.0001, it.s * (1 - clamp(ex / 70)) * (half && it.hub.z > 1 ? 0 : 1)); v.copy(it.hub).normalize(); if (v.y > 0.1) { v.y = 0.1; v.normalize(); } v.multiplyScalar(ex).add(it.hub).add(c);
          m4.makeTranslation(v.x, v.y, v.z); m5.makeScale(s, s, s); m4.multiply(m5); m5.makeTranslation(-it.hub.x, -it.hub.y, -it.hub.z); m4.multiply(m5); m4.multiply(it.R); it.im.setMatrixAt(it.j, m4); }); items.forEach(it => { it.im.instanceMatrix.needsUpdate = true; }); } };
  }
  // hạt LDL: lõi lipid (khối cầu, hình minh hoạ) và dải ApoB100 theo toạ độ thật (PDB 9BDT)
  function ldl32(api, parent, D) {
    const T = api.T, g = api.group(parent), tmp = new T.Group();
    const core = api.mesh(new T.SphereGeometry(9.2, 28, 20), api.mat(0xFCD34D, { roughness: 0.65 }), [0, 0, 0], g); core.userData.noPick = true;
    K.tubeTrace(api, D.apo, { s: 0.1, r: 0.62, parent: tmp, sub: 1.0, rad: 5, br: D.apoBr, color: () => 0xEA580C, caps: false }); M.bake(api, tmp, g).forEach(m => { m.userData.noPick = true; });
    return g;
  }
  // hai mảnh thụ thể LDL theo toạ độ thật (PDB 9BDT) và thân cắm xuống màng (hình minh hoạ); gốc toạ độ = tâm hạt LDL khi đã gắn
  function rec32(api, parent, D, hL) {
    const T = api.T, g = api.group(parent), col = 0xDB2777;
    D.rec.forEach(r => { const tmp = new T.Group(); K.tubeTrace(api, r.ca, { s: 0.1, r: 0.6, parent: tmp, sub: 1.2, rad: 5, br: r.br, color: () => col, caps: false }); M.bake(api, tmp, g).forEach(m => { m.userData.noPick = true; });
      const lo = r.low.map(v => v * 0.1), len = lo[1] + hL + P32.HT, c = api.mesh(new T.CylinderGeometry(0.55, 0.55, len, 8), api.mat(col, { roughness: 0.5 }), [lo[0], lo[1] - len / 2, lo[2]], g); c.userData.noPick = true; });
    return g;
  }
  const HL32 = P32.HT + 13.0;   // tâm hạt LDL đã gắn nằm cao hơn mặt giữa của màng chừng này (điểm thấp nhất của thụ thể chạm lá ngoài)

  function tbm32rme(api) {
    if (!K.ready(api, ['endo'])) return;
    const T = api.T, D = K.data.endo, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(9), RV = 17, DC = 44, HT = P32.HT, DUR = 24, RPm = P32.RP;
    api.view({ pos: [0, 24, 215], target: [0, -22, 0], min: 40, max: 900 }); api.homeView(true); api.camera.far = 6000; api.camera.updateProjectionMatrix();
    liveBar(api, 1e-9);
    const root = api.group(), pat = patch32(api, root), ves = vesicle32(api, root, RV); ves.visible = false;
    const coat = coat32(api, root, D.clath), ldl = ldl32(api, root, D.ldl), rec = rec32(api, root, D.ldl, HL32);
    // vài hạt LDL khác trôi trong dịch ngoài (bản sao, dùng chung lưới)
    const extra = [[-64, 26, -26], [58, 30, -40], [-14, 33, -56]].map((p, i) => { const c = ldl.clone(); c.position.set(p[0], p[1], p[2]); c.rotation.set(i, i * 2.1, i * 0.7); root.add(c); return { g: c, p, ph: i * 2 }; });
    let s = 0, run = false, broken = false, half = true, nIn = 0, ready = false, lastSt = -1, lastN = -1;
    const START = new T.Vector3(30, 30, 0), clock = pillBox(api), list = { set() {} }, stat = { set() {} }, cc = new T.Vector3();
    const STEPS = ['Hạt LDL gắn vào thụ thể LDL trên màng.', 'Áo clathrin ráp dần ở mặt trong của màng; màng lõm xuống thành hố.', 'Hố thắt cổ rồi đứt khỏi màng: thành một túi có áo clathrin, bên trong có hạt LDL.', 'Áo clathrin tháo ra để dùng lại; túi đi tiếp vào trong tế bào.'];
    const lb = (t, p, off, c) => api.label(t, p, { parent: root, off, lead: true, color: c });
    lb('Bên ngoài tế bào', [-70, 24, 0], [0, 4, 0], '#0369A1'); lb('Tế bào chất', [-70, -62, 0], [0, -4, 0], '#0369A1');
    lb(tx('Màng sinh chất (vẽ dày 5 nm)', 'Màng sinh chất'), [52, 0, 0], [4, 14, 0], '#1D4ED8');
    const lL = api.label(tx('Hạt LDL: dải ApoB100 quấn quanh lõi lipid', 'Hạt LDL'), ldl, { off: [46, 14, 0], lead: true, color: '#C2410C' });
    const lR = api.label(tx('Thụ thể LDL', 'Thụ thể LDL'), rec, { off: [-32, 2, 0], lead: true, color: '#BE185D' });
    const cA = new T.Object3D(); root.add(cA); const lC = api.label(tx('Áo clathrin: lồng 36 triskelion', 'Áo clathrin'), cA, { off: [34, -16, 0], lead: true, color: '#0369A1' }); lC.show(false);
    const dOf = x => x < 0.14 ? -RV : x < 0.62 ? lerp(-RV, DC, sstep(0.14, 0.62, x)) : DC, rnOf = (x, d) => x >= 0.7 ? 0 : x >= 0.62 ? lerp(4.6, 0, sstep(0.62, 0.7, x)) : lerp(RV * 0.985, 4.6, sstep(0.5, DC * 0.8, d));
    const stOf = x => x < 0.14 ? 0 : x < 0.62 ? 1 : x < 0.8 ? 2 : 3;
    function apply(dt) {
      const d = dOf(s), cut = s >= 0.7, drop = cut ? lerp(0, 18, sstep(0.7, 1, s)) : 0, ex = s > 0.8 ? lerp(0, 70, sstep(0.8, 0.93, s)) : 0, st = stOf(s);
      if (broken) { pat.set(pitProfile(RV, -RV, RV)); ves.visible = false; coat.set(cc.set(0, 400, 0), () => 0, 0, null, half); rec.visible = false; lR.show(false); lC.show(false);
        const f = s < 0.5 ? sstep(0, 0.5, s) : 1 - sstep(0.5, 1, s); ldl.position.lerpVectors(START, new T.Vector3(6, HL32 + 3, 0), f); ldl.visible = true; lL.show(true); lL.off.set(22, 9, 0); }
      else {
        pat.set(cut ? pitProfile(RV, -RV, RV) : pitProfile(RV, d, rnOf(s, d)));
        const cy = -d - drop; ves.visible = cut; ves.position.set(0, cy, 0);
        cc.set(0, cy, 0); coat.set(cc, it => (s > 0.14 && it.hub.y - d < -HT - 1.4) || cut ? 1 : 0, ex, dt, half); cA.position.set(24, cy - 24, 0); lC.show(coat.count() > 3 && ex < 40);
        const dock = new T.Vector3(0, cy - RV + HL32, 0); rec.visible = true; rec.position.copy(dock); lR.show(s < 0.55);
        if (s < 0.14) ldl.position.lerpVectors(START, dock, sstep(0, 0.14, s)); else ldl.position.copy(dock); ldl.visible = true; lL.show(true); { const fo = sstep(0, 0.14, s); lL.off.set(lerp(22, 46, fo), lerp(9, 14, fo), 0); }
      }
      if (st !== lastSt || !ready) { lastSt = st; list.set(stepList('Bốn bước nhập bào nhờ thụ thể', STEPS, run || s > 0 ? (broken ? -1 : st) : -1, '#E0F2FE', '#0C4A6E')); }
      const n = coat.count(); if (n !== lastN || !ready || broken) { lastN = n; stat.set(broken ? '<b>Thụ thể LDL bị hỏng.</b> Hạt LDL chạm màng nhưng không có gì giữ nó lại nên không được đưa vào tế bào. LDL tích lại trong máu: đó là bệnh tăng cholesterol máu gia đình.' : `Số triskelion đã ráp vào áo: <b>${n}/36</b><br>Hạt LDL đã vào tế bào: <b>${nIn}</b>`); }
      clock.set(broken ? 'Thụ thể hỏng: LDL không vào được tế bào' : !run && s === 0 ? 'Chưa bắt đầu' : `Bước ${st + 1}/4 · ${['LDL gắn thụ thể', 'Ráp áo clathrin, màng lõm', 'Thắt cổ, tách túi', 'Tháo áo'][st]}`);
    }
    api.section('🎯 Nhập bào nhờ thụ thể: chỉ lấy đúng chất cần');
    api.button('▶ Chạy', () => { if (s >= 1) s = 0; run = true; });
    const sl = api.slider({ label: 'Tua tới', min: 0, max: 100, step: 1, value: 0, unit: '%', lazy: true, onInput: v => { run = false; s = v / 100; apply(null); } });
    api.toggle({ label: 'Cắt đôi áo clathrin để nhìn vào trong', value: true, onChange: v => { half = v; apply(null); } });
    api.toggle({ label: 'Thụ thể LDL bị hỏng', value: false, onChange: v => { broken = v; s = 0; run = false; sl.set(0, true); lastSt = -1; apply(null); } });
    const statN = api.note(''); stat.set = h => statN.set(h); const listN = api.note(''); list.set = h => listN.set(h);
    api.note('<b>Chọn lọc.</b> Thụ thể trên màng chỉ gắn đúng một loại chất, nên tế bào gom được chất đó dù nó rất loãng ở dịch ngoài. LDL (thường gọi là «cholesterol xấu») được lấy khỏi máu theo cách này. Virus cúm, độc tố bạch hầu và độc tố tả cũng bám nhờ vào các thụ thể như vậy để lọt vào tế bào.');
    api.note('<b>Sau đó:</b> trong endosome có môi trường acid, thụ thể nhả hạt LDL ra rồi quay lại màng để dùng tiếp; hạt LDL đi tới lysosome. Tạo một túi có áo clathrin mất chưa tới một phút.');
    api.note('<b>Số tính từ toạ độ thật:</b> lồng clathrin cao ' + vn(D.clath.meta.len, 1) + ' nm, rộng ' + vn(D.clath.meta.wid, 1) + ' nm, có 36 đỉnh và 54 cạnh dài khoảng ' + vn(D.clath.meta.edge, 1) + ' nm (12 mặt ngũ giác, 8 mặt lục giác). Dải ApoB100 nằm trên một mặt cầu bán kính ' + vn(D.ldl.meta.beltR, 1) + ' nm, khớp với cỡ hạt LDL khoảng 20 nm. Theo PDB-101, lồng 36 triskelion thuộc loại lồng nhỏ. Điểm trong cùng của lồng cách tâm ' + vn(D.clath.meta.cavity, 1) + ' nm (tính từ toạ độ), nên mô hình vẽ túi màng chỉ chứa một hạt LDL; túi có áo clathrin trong tế bào thường rộng 40–100 nm.');
    api.note('⚠️ Hình <b>minh hoạ</b>: thời gian; thứ tự ráp của các triskelion; chỗ thụ thể cắm vào màng (thân thụ thể) và lõi lipid của hạt LDL; cỡ túi màng. Không vẽ các protein nối giữa clathrin và màng, cũng không vẽ protein cắt cổ túi. <b>Theo toạ độ thật:</b> lồng clathrin (PDB 3IYV, bò), dải ApoB100 và hai mảnh thụ thể LDL (PDB 9BDT, người).');
    K.source(api, 'Nhập bào nhờ thụ thể, LDL, tăng cholesterol máu gia đình, mầm bệnh lợi dụng: OpenStax Biology 2e, mục 5.4. Triskelion, lồng 36 triskelion, tạo túi chưa tới một phút, áo tháo ra dùng lại, clathrin không gắn thẳng vào màng: PDB-101 Molecule of the Month «Clathrin» (Johnson & Goodsell 2007), doi:10.2210/rcsb_pdb/mom_2007_4. LDL khoảng 20 nm, ApoB100 như cái đai, thụ thể nhả LDL trong endosome acid rồi quay lại màng: PDB-101 Molecule of the Month «Apolipoprotein B-100 and LDL Receptor» (Iwasa 2025), doi:10.2210/rcsb_pdb/mom_2025_4. Túi có áo clathrin 40–100 nm: PDBe, «Blowing bubbles on the intracellular highway» (2022). Toạ độ: RCSB PDB 3IYV (Fotin và cs. 2004, Nature 432:573–579, doi:10.1038/nature03079) và 9BDT (Reimund và cs. 2025, Nature, doi:10.1038/s41586-024-08223-0); CC0.');
    K.legend(api, [[P32.OUT, 'màng: lá ngoài'], [P32.INN, 'màng: lá trong'], [0xFCD34D, 'lõi lipid của LDL'], [0xEA580C, 'ApoB100'], [0xDB2777, 'thụ thể LDL'], [0x0EA5E9, 'clathrin (ba màu: ba kiểu vị trí)']]);
    ready = false; apply(null); ready = true;
    api.onFrame((dtRaw, time) => {
      const dt = Math.min(0.05, dtRaw);
      extra.forEach(e => { e.g.position.set(e.p[0] + Math.sin(time * 0.3 + e.ph) * 5, e.p[1] + Math.cos(time * 0.23 + e.ph) * 4, e.p[2]); e.g.rotation.y += dt * 0.12; });
      if (run) { const b = s; s = Math.min(1, s + dt / (broken ? 9 : DUR)); if (!broken && b < 0.7 && s >= 0.7) NL.audio.play('ting'); if (s >= 1) { run = false; if (!broken) { nIn++; lastN = -1; NL.audio.play('success'); } } sl.set(Math.round(s * 100), true); apply(dt); }
      else if (!broken && coat.items.some(it => it.s > 0 && it.s < 1)) apply(dt);
    });
    api.data(() => ({ title: 'Nhập bào nhờ thụ thể: kích thước thật', sub: 'Số «tính từ toạ độ» do Nhà Láp tính từ tệp cấu trúc của RCSB PDB (3IYV, 9BDT).', table: { head: ['Vật', 'Kích thước', 'Nguồn'], rows: [['Hạt LDL', 'khoảng 20 nm khi được nhập bào', 'PDB-101 (2025)'], ['Dải ApoB100 của hạt LDL', 'nằm trên mặt cầu bán kính ' + vn(D.ldl.meta.beltR, 1) + ' nm', 'tính từ toạ độ 9BDT'], ['Lồng clathrin 36 triskelion', 'cao ' + vn(D.clath.meta.len, 1) + ' nm, rộng ' + vn(D.clath.meta.wid, 1) + ' nm; cạnh ' + vn(D.clath.meta.edge, 1) + ' nm', 'tính từ toạ độ 3IYV'], ['Túi có áo clathrin trong tế bào', '40–100 nm', 'PDBe (2022)'], ['Thời gian tạo một túi có áo', 'chưa tới một phút', 'PDB-101 (2007)'], ['Màng sinh chất', 'dày 5–10 nm', 'OpenStax Biology 2e, mục 5.\u20601']] } }));
  }

  function tbm32pino(api, mode) {
    const T = api.T, exo = mode === 'exo', sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(exo ? 15 : 13), RV = exo ? 22 : 30, DC = RV + (exo ? 14 : 12), HT = P32.HT, DUR = exo ? 11 : 13, RPm = P32.RP;
    api.view({ pos: [0, 20, 195], target: [0, -20, 0], min: 40, max: 900 }); api.homeView(true); api.camera.far = 6000; api.camera.updateProjectionMatrix();
    liveBar(api, 1e-9);
    const root = api.group(), pat = patch32(api, root), ves = vesicle32(api, root, RV); ves.visible = false;
    // dịch ngoài: các phân tử hoà tan (chấm); NC chấm ở gần chỗ màng sẽ lõm (ẩm bào) hoặc nằm sẵn trong túi tiết (xuất bào)
    const NF = exo ? 26 : 84, NC = exo ? 12 : 8, dots = cloud(api, root, NF + NC, new T.SphereGeometry(1.7, 8, 6), api.mat(exo ? 0xF472B6 : 0x34D399, { roughness: 0.5, emissive: exo ? 0x9D174D : 0x065F46, emissiveIntensity: 0.3 })), base = [], loc = [], outp = [];
    for (let i = 0; i < NF; i++) { let p; do { p = [(rnd() * 2 - 1) * (RPm - 10), 6 + rnd() * 58, -rnd() * 56]; } while (!exo && Math.hypot(p[0], p[2]) < RV + 6 && p[1] < 30); base.push(p); }
    for (let i = 0; i < NC; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * (RV - HT - 4), y = (rnd() * 2 - 1) * (RV - HT - 4) * 0.8; loc.push([Math.cos(a) * r * 0.8, y, -Math.abs(Math.sin(a)) * r * 0.8]); outp.push([(rnd() * 2 - 1) * 58, 10 + rnd() * 48, -rnd() * 40]); if (!exo) base.push([loc[i][0] * 0.7, 5 + (loc[i][1] + RV) * 0.55, loc[i][2] * 0.7]); }
    let s = 0, run = false, kind = exo ? 'exo' : 'endo', nEx = 0, nEn = 0, ready = false, lastSt = -1;
    const clock = pillBox(api), list = { set() {} }, stat = { set() {} };
    const STEPS = exo ? ['Túi tiết mang chất cần thải hoặc cần tiết đi tới sát màng sinh chất.', 'Màng túi hoà vào màng sinh chất, mở một lỗ thông ra ngoài.', 'Chất trong túi được đẩy ra ngoài; màng túi dàn ra, thành một phần của màng sinh chất.'] : ['Màng sinh chất lõm vào, bọc lấy một giọt dịch ngoại bào.', 'Miệng hố thắt lại.', 'Túi tách khỏi màng, mang theo giọt dịch cùng các phân tử hoà tan trong đó.'];
    const lb = (t, p, off, c) => api.label(t, p, { parent: root, off, lead: true, color: c });
    lb('Bên ngoài tế bào', [-62, 22, 0], [0, 4, 0], '#0369A1'); lb('Tế bào chất', [-62, -56, 0], [0, -4, 0], '#0369A1'); lb(tx('Màng sinh chất (vẽ dày 5 nm)', 'Màng sinh chất'), [46, 0, 0], [2, 13, 0], '#1D4ED8');
    const vA = new T.Object3D(); root.add(vA); const lV = api.label(exo ? 'Túi tiết' : tx('Túi ẩm bào', 'Túi ẩm bào'), vA, { off: [34, -12, 0], lead: true, color: '#1D4ED8' }); lV.show(false);
    lb(exo ? tx('Chất được tiết ra', 'Chất tiết') : tx('Phân tử hoà tan trong dịch ngoại bào', 'Phân tử hoà tan'), (base.find(b => b[1] < 30 && b[1] > 14 && b[0] > 24 && b[0] < 50) || base[3]), [10, 12, 0], exo ? '#BE185D' : '#047857');
    // nhập bào (ẩm bào): d đi từ −RV tới DC rồi thắt cổ; xuất bào: chạy ngược lại
    const budD = x => x < 0.66 ? lerp(-RV, DC, sstep(0.02, 0.66, x)) : DC, budRn = (x, d) => x >= 0.78 ? 0 : x >= 0.66 ? lerp(5, 0, sstep(0.66, 0.78, x)) : lerp(RV * 0.985, 5, sstep(0.5, DC * 0.8, d));
    function apply() {
      const bud = kind === 'endo', x = bud ? s : 1 - clamp((s - 0.3) / 0.7), free = bud ? s >= 0.78 : s < 0.3 + 0.7 * 0.22;   // x: tiến độ «kiểu nhập bào» (xuất bào chạy ngược từ 1 về 0)
      const d = budD(x), rn = budRn(x, d), travel = bud ? lerp(0, 16, sstep(0.78, 1, s)) : lerp(22, 0, sstep(0, 0.3, s)), cy = -(free ? DC + travel : d);
      pat.set(free ? pitProfile(RV, -RV, RV) : pitProfile(RV, d, rn)); ves.visible = free; ves.position.set(0, cy, 0); vA.position.set(0, cy, 0); lV.show(free || d > RV * 0.6); lV.set(bud ? (exo ? 'Túi nhập bào' : 'Túi ẩm bào') : 'Túi tiết');
      // các chấm: chấm «được chọn» đi theo túi; các chấm khác đứng yên (rung nhẹ ở onFrame)
      for (let i = 0; i < NC; i++) { const p = dots.pos[NF + i], L = loc[i];
        if (bud && exo) { const o = outp[i]; p.set(o[0], o[1], o[2]); }   // ở tab «Xuất bào», túi nhập bào chỉ minh hoạ việc lấy bớt màng: các chất đã tiết vẫn ở ngoài
        else if (bud) { const f = sstep(0.05, 0.66, s), b = base[NF + i]; p.set(lerp(b[0], L[0], f), lerp(b[1], cy + L[1], f), lerp(b[2], L[2], f)); }
        else { const f = sstep(0.5, 0.95, s), o = outp[i]; p.set(lerp(L[0], o[0], f), lerp(cy + L[1], o[1], f), lerp(L[2], o[2], f)); } }
      const st = bud ? (s < 0.66 ? 0 : s < 0.78 ? 1 : 2) : (s < 0.3 ? 0 : s < 0.55 ? 1 : 2);
      const ST = bud && exo ? ['Màng sinh chất lõm vào.', 'Miệng hố thắt lại.', 'Túi tách khỏi màng, mang theo một mảnh màng.'] : STEPS;
      if (st !== lastSt || !ready) { lastSt = st; list.set(stepList(bud ? (exo ? 'Nhập bào: lấy bớt màng' : 'Ba bước của ẩm bào') : 'Ba bước của xuất bào', ST, run || s > 0 ? st : -1, '#DCFCE7', '#14532D')); }
      const A0 = Math.PI * P32.RP * P32.RP, Av = 4 * Math.PI * RV * RV, net = nEx - nEn;
      stat.set(exo ? `<div style="font-size:15px;line-height:1.5">Túi đã hoà vào màng: <b>${nEx}</b> · túi đã tách khỏi màng: <b>${nEn}</b></div>Diện tích mảng màng này: <b>${thou(A0)} nm²</b>${net === 0 ? '' : ' ' + (net > 0 ? '+ ' : '− ') + Math.abs(net) + ' × ' + thou(Av) + ' nm² = <b>' + thou(A0 + net * Av) + ' nm²</b>'}` + barRow('So với lúc đầu', (net >= 0 ? '+' : '−') + vn(Math.abs(net * Av / A0 * 100), 1) + '%', 0.5 + net * Av / A0 / 2, net >= 0 ? '#0EA5E9' : '#F59E0B') : `Số túi ẩm bào đã tạo: <b>${nEn}</b><br>Mỗi túi mang theo <b>${NC}</b> phân tử hoà tan và một giọt dịch. Túi không chọn chất: trong giọt dịch có gì thì lấy nấy.`);
      clock.set(!run && s === 0 ? 'Chưa bắt đầu' : !run && s >= 1 ? `${bud ? (exo ? 'Nhập bào' : 'Ẩm bào') : 'Xuất bào'}: xong` : `${bud ? (exo ? 'Nhập bào' : 'Ẩm bào') : 'Xuất bào'} · bước ${st + 1}/3`);
    }
    const go = k => { if (run) return; kind = k; s = 0; lastSt = -1; run = true; apply(); };
    if (exo) {
      api.section('📤 Xuất bào: túi hoà vào màng, đẩy chất ra ngoài');
      api.button('▶ Xuất bào một túi (màng thêm một mảnh)', () => go('exo'));
      api.button('▶ Nhập bào một túi (màng bớt một mảnh)', () => go('endo'));
    } else { api.section('💧 Ẩm bào: tế bào «uống» giọt dịch'); api.button('▶ Chạy', () => go('endo')); }
    const statN = api.note(''); stat.set = h => statN.set(h); const listN = api.note(''); list.set = h => listN.set(h);
    if (exo) {
      api.note('<b>Xuất bào</b> ngược với nhập bào: túi màng trong tế bào hoà vào màng sinh chất rồi mở ra ngoài. Tế bào dùng cách này để thải chất, tiết protein của chất nền ngoại bào, và để tế bào thần kinh nhả chất dẫn truyền thần kinh vào khe synapse.');
      api.note('<b>Đếm màng.</b> Mỗi túi hoà vào thì màng sinh chất thêm một mảnh; mỗi túi nhập bào tách ra thì màng bớt một mảnh. Một đại thực bào đưa vào trong lượng màng bằng cả màng của nó sau mỗi 30–60 phút. Em bấm «Nhập bào» vài lần rồi nghĩ xem: nếu không có túi nào trả màng lại thì điều gì xảy ra?');
      api.note('⚠️ Hình <b>minh hoạ</b>: cỡ túi (vẽ 44 nm), số phân tử trong túi, thời gian. Phần màng thêm vào dàn ra ngoài khung nhìn nên mảng màng vẽ ra không to lên; con số diện tích mới là thứ thay đổi. Màng vẽ dày 5 nm (màng thật dày 5–10 nm).');
      K.source(api, 'Xuất bào; các ví dụ; màng túi thành một phần của màng sinh chất: OpenStax Biology 2e, mục 5.4. Đại thực bào đưa vào lượng màng bằng 100% màng của nó sau mỗi 30–60 phút: PDB-101 Molecule of the Month «Clathrin» (Johnson & Goodsell 2007), doi:10.2210/rcsb_pdb/mom_2007_4. Màng dày 5–10 nm: OpenStax Biology 2e, mục 5.1. Diện tích: Nhà Láp tính (mảng tròn bán kính 100 nm; mặt cầu bán kính 22 nm).');
    } else {
      api.note('<b>Ẩm bào</b> nghĩa là «tế bào uống». Màng lõm vào, bọc lấy một giọt dịch ngoại bào cùng mọi phân tử hoà tan trong đó, kể cả nước mà tế bào cần. Túi ẩm bào nhỏ hơn túi thực bào rất nhiều và không cần hoà với lysosome. Warren Lewis mô tả hiện tượng này năm 1929.');
      api.note('<b>So với tab «Nhờ thụ thể»:</b> ẩm bào không chọn chất. Nhập bào nhờ thụ thể thì chỉ gom đúng chất mà thụ thể gắn được.');
      api.note('⚠️ Hình <b>minh hoạ</b>: cỡ túi (vẽ 60 nm; sách chỉ nói túi ẩm bào nhỏ hơn nhiều so với túi thực bào), số phân tử, thời gian. Màng vẽ dày 5 nm (màng thật dày 5–10 nm).');
      K.source(api, 'Ẩm bào (Warren Lewis 1929; lấy các phân tử kể cả nước từ dịch ngoại bào; túi nhỏ hơn nhiều so với túi thực bào, không cần hoà với lysosome): OpenStax Biology 2e, mục 5.4. Màng dày 5–10 nm: OpenStax Biology 2e, mục 5.1.');
    }
    K.legend(api, [[P32.OUT, 'màng: lá ngoài'], [P32.INN, 'màng: lá trong'], [P32.TAIL, 'đuôi kị nước (mặt cắt)'], [exo ? 0xF472B6 : 0x34D399, exo ? 'chất được tiết' : 'phân tử hoà tan']]);
    ready = false; if (exo) { kind = 'exo'; } apply(); ready = true;
    api.onFrame((dtRaw, time) => {
      const dt = Math.min(0.05, dtRaw);
      for (let i = 0; i < NF; i++) { const b = base[i]; dots.pos[i].set(b[0] + Math.sin(time * 0.8 + i) * 1.6, b[1] + Math.cos(time * 0.7 + i * 1.3) * 1.6, b[2]); }
      if (run) { s = Math.min(1, s + dt / DUR); if (s >= 1) { run = false; if (kind === 'exo') nEx++; else nEn++; NL.audio.play('pop'); } apply(); }
      dots.sync();
    });
    api.data(() => exo ? ({ title: 'Xuất bào và nhập bào: sổ cân đối màng', sub: 'Diện tích do Nhà Láp tính từ kích thước vẽ trong mô hình (hình minh hoạ).', table: { head: ['Đại lượng', 'Giá trị'], rows: [['Mảng màng trong khung (tròn, bán kính 100 nm)', thou(Math.PI * 100 * 100) + ' nm²'], ['Màng của một túi (cầu, bán kính 22 nm)', thou(4 * Math.PI * 22 * 22) + ' nm²'], ['Túi đã hoà vào màng', String(nEx)], ['Túi đã tách khỏi màng', String(nEn)], ['Đại thực bào đưa vào trong lượng màng bằng cả màng của nó', 'sau mỗi 30–60 phút (PDB-101)']] } }) : ({ title: 'Ba kiểu nhập bào', sub: 'Theo OpenStax Biology 2e, mục 5.\u20604 (bảng 5.\u20602).', table: { head: ['Kiểu', 'Lấy vào cái gì', 'Chọn lọc?', 'Cỡ túi'], rows: [['Thực bào', 'hạt lớn: vi khuẩn, mảnh tế bào, cả tế bào', 'nhận ra hạt bằng thụ thể', '0,5–5 µm (bài của PDBe)'], ['Ẩm bào', 'giọt dịch ngoại bào và các phân tử hoà tan', 'không', 'nhỏ hơn túi thực bào rất nhiều'], ['Nhờ thụ thể', 'một loại chất gắn được vào thụ thể, ví dụ LDL', 'có', 'túi có áo clathrin thường 40–100 nm (bài của PDBe)']] } }));
  }

  reg('TBM32', { title: 'Nhập bào và xuất bào', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng', tabs: [{ t: 'Thực bào', v: 'phago' }, { t: 'Nhờ thụ thể', v: 'rme' }, { t: 'Ẩm bào', v: 'pino' }, { t: 'Xuất bào', v: 'exo' }],
    build(api, tab) { if (tab === 'rme') tbm32rme(api); else if (tab === 'pino') tbm32pino(api, 'pino'); else if (tab === 'exo') tbm32pino(api, 'exo'); else tbm32phago(api); } });

  // =====================================================================================================
  // TBM33 · 3.3 «Chuỗi truyền electron trên màng thylakoid (pha sáng quang hợp)»
  // NGUỒN NỘI DUNG (đọc ngày 01/01/2027; chi tiết trong sổ nguồn Khu 3):
  //   OpenStax Biology 2e, mục 8.1 và 8.2: lá, lục lạp, thylakoid, granum, chất nền, xoang; P680, P700; anten 300–400 diệp lục; thứ tự quang hệ II → plastoquinone → phức hệ cytochrome → plastocyanin → quang hệ I → NADPH;
  //     2 H₂O cho 1 O₂; H⁺ tích trong xoang, ra qua ATP synthase về chất nền (hoá thẩm); khoảng 10% O₂ được ti thể của lá dùng.
  //   Cooper 2000, The Cell 2nd ed., mục «Photosynthesis» (NCBI Bookshelf NBK9861): ferredoxin ở phía chất nền, NADP reductase; quang hệ I không bơm H⁺; 4 H⁺ cho 1 ATP; chênh hơn 3 đơn vị pH; dòng electron vòng.
  //   Hahn và cs. 2018, Science 360:eaat4318, doi:10.1126/science.aat4318 (toàn văn PMC7116070): ATP synthase lục lạp rau chân vịt, vòng c 14 tiểu phần, trung bình 4,67 H⁺ cho 1 ATP; H⁺ vào từ xoang, ra ở chất nền; enzyme nằm ở phiến chất nền và màng đầu grana.
  //   PDB-101 Molecule of the Month «Photosystem II» (Goodsell 2004, doi:10.2210/rcsb_pdb/mom_2004_11) và «Photosystem I» (Goodsell 2001, doi:10.2210/rcsb_pdb/mom_2001_10): đường đi của electron trong hai quang hệ; cụm Mn giữ 2 H₂O, lấy 4 electron, tạo O₂ và 4 H⁺.
  //   Rhea (CC BY 4.0): RHEA:30247, RHEA:22148, RHEA:30407, RHEA:20125, RHEA:57720 (hệ số của năm phản ứng).
  //   Toạ độ (RCSB PDB, CC0): 3JCU quang hệ II–LHCII rau chân vịt (Wei và cs. 2016); 6RQF cytochrome b6f rau chân vịt (Malone và cs. 2019); 5L8R quang hệ I–LHCI đậu Hà Lan (Mazor và cs. 2017); 6FKF ATP synthase rau chân vịt (Hahn và cs. 2018);
  //     1AG6 plastocyanin, 1A70 ferredoxin, 1FNB enzyme khử ferredoxin–NADP⁺ (đều của rau chân vịt). Các bài báo gốc của những cấu trúc này CHƯA đọc, trừ Hahn 2018 (toàn văn) và Malone 2019 (tóm tắt theo PubMed, PMID 31723268:
  //     phức hệ b6f nối dòng electron giữa hai quang hệ, tạo chênh lệch H⁺; electron trong phức hệ đi theo chu trình Q, rẽ hai ngả tới plastocyanin và tới plastoquinone ở vị trí thứ hai; cấu trúc rau chân vịt là dimer, 3,6 Å).
  // HÌNH MINH HOẠ (không theo số đo): tốc độ, số hạt, đường đi của plastoquinone, plastocyanin, ferredoxin; lúc nhả từng H⁺; chiều quay của rotor; chỗ đứng của FNR; bốn phức hệ xếp trên một dải màng (trong lục lạp chúng nằm xa nhau hơn).
  // =====================================================================================================
  const C33 = { rc: 0xFB923C, ia: 0x2DD4BF, lhc: 0xA3E635, oec: 0xF472B6, sm: 0x94A3B8, chl: 0x16A34A, b6: 0xA78BFA, f: 0xF87171, isp: 0xFBBF24, core: 0x60A5FA, ridge: 0xF59E0B, pc: 0x3B82F6, fd: 0xB45309, fnr: 0xEAB308,
    c: 0x0EA5E9, ge: 0x38BDF8, al: 0xF97316, be: 0xFDBA74, a: 0xE879F9, bb: 0x94A3B8, d: 0xCBD5E1, e: 0x67E8F9, h: 0xFB7185, pq: 0xFDE68A, pqh: 0xF59E0B, ph: 0xFDE047 };
  // ống dẫn theo các đoạn toạ độ thô (Å, số nguyên; mỗi điểm là tâm của vài Cα): gộp mọi đoạn của một nhóm chuỗi thành một lưới, một lượt vẽ
  function segMesh(api, parent, segs, color, r, o = {}) {
    const T = api.T, geos = [];
    segs.forEach(a => { const pts = []; for (let i = 0; i < a.length; i += 3) pts.push(new T.Vector3(a[i] * 0.1, a[i + 1] * 0.1, a[i + 2] * 0.1)); if (pts.length < 2) return;
      geos.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'centripetal'), Math.max(2, Math.round((pts.length - 1) * (o.sub || 1.4))), r, o.rad || 5, false)); });
    if (!geos.length) return null;
    const m = api.mesh(M.mergeGeos(api, geos), api.mat(color, Object.assign({ roughness: 0.6 }, o.mat || {})), [0, 0, 0], parent); m.userData.noPick = !o.pick; return m;
  }
  const P33 = (T, a, i = 0) => new T.Vector3(a[i] * 0.1, a[i + 1] * 0.1, a[i + 2] * 0.1);

  function tbm33chain(api) {
    if (!K.ready(api, ['thy'])) return;
    const T = api.T, D = K.data.thy, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(33), root = api.root;
    // bố trí: mỗi phức hệ xoay quanh trục vuông góc với màng sao cho chiếm ít bề ngang nhất mà trung tâm phản ứng quay về phía người xem (bề ngang tính từ toạ độ: 14,2 · 7,6 · 12,9 · 12,4 nm); các phức hệ cách nhau 5 nm
    const X2 = -23.9, XB = -8.0, X1 = 7.2, XA = 23.7, HY = MEM.HY, ZB = 14.5, ZF = 14.5, ZC = 0, XL = -34, XR = 34.2;
    const PL = { ps2: [X2, -Math.PI / 2], b6f: [XB, -Math.PI / 2], ps1: [X1, -2 * Math.PI / 3], atp: [XA, 0] };
    const W = (a, k, i = 0) => { const p = P33(T, a, i), q = PL[k], c = Math.cos(q[1]), sn = Math.sin(q[1]), x = p.x * c + p.z * sn, z = -p.x * sn + p.z * c; p.x = x + q[0]; p.z = z; return p; };
    const VALL = [[0, sm ? 14.5 : 12.5, sm ? 65 : 70], [0, sm ? 5.8 : 3.6, 0]];
    api.view({ pos: VALL[0], target: VALL[1], min: 10, max: 260 }); api.homeView(true); liveBar(api, 1e-9);
    const glow = (color, r, seg) => { const m = api.mesh(new T.SphereGeometry(r, seg || 14, seg ? Math.max(6, seg - 4) : 10), api.mat(color, { emissive: color, emissiveIntensity: 0.9, roughness: 0.4 }), [0, 0, 0], root); m.material.depthTest = false; m.material.depthWrite = false; m.renderOrder = 30; m.userData.noPick = true; m.visible = false; return m; };
    // ---------- màng thylakoid: từng phân tử lipid. Nửa phía trước (z > ZC) cắt bớt để nhìn vào trong, bật lại được bằng công tắc. Lipid không nằm trong vùng protein chiếm chỗ. ----------
    const memb = api.group(root), membF = api.group(root); membF.visible = false; {
      const GC = 0.5, gx = Math.ceil((XR - XL) / GC), gz = Math.ceil((ZB + ZF) / GC), occ = new Uint8Array(gx * gz), out = new Uint8Array(gx * gz), st = [];
      Object.keys(PL).forEach(k => Object.keys(D[k].g).forEach(g => D[k].g[g].forEach(a => { for (let i = 0; i < a.length; i += 3) { if (Math.abs(a[i + 1]) > 26) continue; const p = W(a, k, i), cx = Math.floor((p.x - XL) / GC), cz = Math.floor((p.z + ZB) / GC);
        for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) { if (u * u + v * v > 5) continue; const X = cx + u, Z = cz + v; if (X >= 0 && Z >= 0 && X < gx && Z < gz) occ[Z * gx + X] = 1; } } })));
      for (let i = 0; i < gx; i++) st.push(i, (gz - 1) * gx + i); for (let j = 0; j < gz; j++) st.push(j * gx, j * gx + gx - 1);
      while (st.length) { const c = st.pop(); if (out[c] || occ[c]) continue; out[c] = 1; const X = c % gx, Z = (c - X) / gx; if (X > 0) st.push(c - 1); if (X < gx - 1) st.push(c + 1); if (Z > 0) st.push(c - gx); if (Z < gz - 1) st.push(c + gx); }
      const free = (x, z) => { if (x < XL || x > XR || z < -ZB || z > ZF) return false; return !!out[Math.min(gz - 1, Math.floor((z + ZB) / GC)) * gx + Math.min(gx - 1, Math.floor((x - XL) / GC))]; };
      const DX = MEM.DX, DZ = DX * 0.866, back = [], front = [];
      for (let j = 0; -ZB + (j + 0.5) * DZ < ZF; j++) for (let i = 0; XL + (i + 0.75) * DX < XR; i++) { const x = XL + (i + 0.5 + (j % 2 ? 0.25 : -0.25)) * DX, z = -ZB + (j + 0.5) * DZ; if (!free(x, z)) continue;
        const isB = z <= ZC, rim = !free(x - DX, z) || !free(x + DX, z) || !free(x, z - DZ) || !free(x, z + DZ) || (isB && z + DZ > ZC); (isB ? back : front).push([x, z, rim]); }
      const cyl = (len, r) => { const c = new T.CylinderGeometry(r, r, len, 4, 1, true); c.translate(0, -len / 2, 0); return c; };
      const tailG = (() => { const a1 = cyl(1.7, 0.085); a1.translate(-0.15, -0.3, 0); const b1 = cyl(0.9, 0.085); b1.translate(0.15, -0.3, 0); const b2 = cyl(0.85, 0.085); b2.rotateZ(Math.PI / 6); b2.translate(0.15, -1.2, 0); return M.mergeGeos(api, [a1, b1, b2]); })();
      const headG = new T.IcosahedronGeometry(0.4, 0), o3 = new T.Object3D();
      const lay = (sites, parent) => [1, -1].forEach(sd => { const nT = sites.filter(q => q[2]).length, heads = new T.InstancedMesh(headG, api.mat(sd > 0 ? 0x3B82F6 : 0x60A5FA, { roughness: 0.45 }), Math.max(1, sites.length)), tails = new T.InstancedMesh(tailG, api.mat(0xFDE9A8, { roughness: 0.7 }), Math.max(1, nT)); let kt = 0;
        sites.forEach((q, k) => { o3.position.set(q[0], sd * HY, q[1]); o3.rotation.set(sd > 0 ? 0 : Math.PI, rnd() * 6.283, 0); o3.updateMatrix(); heads.setMatrixAt(k, o3.matrix); if (q[2]) tails.setMatrixAt(kt++, o3.matrix); });
        heads.count = sites.length; tails.count = nT; [heads, tails].forEach(m => { m.instanceMatrix.needsUpdate = true; m.userData.noPick = true; m.frustumCulled = false; parent.add(m); }); });
      lay(back, memb); lay(front, membF);
    }
    // ---------- bốn phức hệ và ba protein tan, theo toạ độ thật ----------
    const grp = k => { const g = api.group(root, [PL[k][0], 0, 0]); g.rotation.y = PL[k][1]; return g; };
    const gPS2 = grp('ps2'), gB6 = grp('b6f'), gPS1 = grp('ps1'), gATP = grp('atp'), RB = 0.34;
    const PK = { pick: true };
    ['lhc', 'ia', 'sm', 'oec', 'rc'].forEach(k => segMesh(api, gPS2, D.ps2.g[k], C33[k], RB, PK));
    [['b6', C33.b6], ['sm', C33.sm], ['isp', C33.isp], ['f', C33.f]].forEach(q => segMesh(api, gB6, D.b6f.g[q[0]], q[1], RB, PK));
    [['lhc', C33.lhc], ['sm', C33.sm], ['core', C33.core], ['ridge', C33.ridge]].forEach(q => segMesh(api, gPS1, D.ps1.g[q[0]], q[1], RB, PK));
    const gRot = api.group(gATP); segMesh(api, gRot, D.atp.g.c, C33.c, RB, PK); segMesh(api, gRot, D.atp.g.ge, C33.ge, RB, PK);
    ['al', 'be', 'a', 'bb', 'd'].forEach(k => segMesh(api, gATP, D.atp.g[k], C33[k], RB, PK));
    // chạm vào một protein thì hiện thẻ chú thích; vật nằm ở nửa trái thì thẻ dời sang phải để không che chính vật đó (tự trả về chỗ cũ khi thẻ đóng)
    const cardAt = right => () => { const c = api.el.querySelector('.m3d-info'), sd = api.el.querySelector('.m3d-side'); if (!c) return; c.style.left = ''; c.style.maxHeight = sm ? 'calc(100% - 162px)' : '';
      if (right) { const r0 = api.el.getBoundingClientRect(), edge = sd && !api.el.classList.contains('side-off') ? sd.getBoundingClientRect().left - r0.left : r0.width; c.style.left = Math.max(12, edge - c.offsetWidth - 12) + 'px'; }
      if (!right && !sm) return; const mo = new MutationObserver(() => { if (c.classList.contains('hidden')) { c.style.left = ''; c.style.maxHeight = ''; mo.disconnect(); } }); mo.observe(c, { attributes: true, attributeFilter: ['class'] }); };
    const onL = cardAt(true), onR = cardAt(false);
    api.part(gPS2, { name: 'Quang hệ II (PSII)', sci: 'Rau chân vịt · cấu trúc PDB 3JCU', focus: false, onSelect: onL, rows: [['Diệp lục', D.ps2.meta.nChl + ' phân tử'], ['Cỡ', vn((D.ps2.meta.ext[1] - D.ps2.meta.ext[0]) / 10, 0) + ' × ' + vn((D.ps2.meta.ext[5] - D.ps2.meta.ext[4]) / 10, 1) + ' nm (số tính)']], text: 'Dùng ánh sáng tách nước: cụm mangan phía xoang lấy 4 electron của 2 H₂O, nhả 1 O₂ và 4 H⁺. Electron rời cặp diệp lục P680, sang plastoquinone. Phức hệ gồm hai nửa giống nhau, kèm anten LHCII.' });
    api.part(gB6, { name: 'Phức hệ cytochrome b6f', sci: 'Rau chân vịt · cấu trúc PDB 6RQF', focus: false, onSelect: onL, rows: [['H⁺ vào xoang', '4 cho mỗi plastoquinone']], text: 'Nhận electron của plastoquinone, chuyển cho plastocyanin và đưa H⁺ vào xoang. Chấm đỏ là nhóm heme, chấm vàng cam là cụm sắt–lưu huỳnh (theo toạ độ thật). Phức hệ gồm hai nửa giống nhau.' });
    api.part(gPS1, { name: 'Quang hệ I (PSI)', sci: 'Đậu Hà Lan · cấu trúc PDB 5L8R', focus: false, onSelect: onR, rows: [['Diệp lục', D.ps1.meta.nChl + ' phân tử']], text: 'Dùng ánh sáng đẩy electron từ cặp diệp lục P700 qua ba cụm sắt–lưu huỳnh (chấm vàng cam) sang ferredoxin ở phía chất nền. Plastocyanin bù electron cho P700. Quang hệ I không bơm H⁺; đi kèm là anten LHCI.' });
    api.part(gATP, { name: 'ATP synthase', sci: 'Rau chân vịt · cấu trúc PDB 6FKF', focus: false, onSelect: onR, rows: [['Vòng c', '14 tiểu phần'], ['Cao', vn((D.atp.meta.ext[3] - D.atp.meta.ext[2]) / 10, 1) + ' nm (số tính)']], text: 'H⁺ chảy từ xoang về chất nền làm vòng c quay, kéo trục giữa quay theo; phần đầu phía chất nền gắn phosphate vào ADP thành ATP. Cần trung bình 4,67 H⁺ cho 1 ATP (Hahn 2018); Cooper (2000) ghi 4.' });
    // diệp lục: mỗi chấm xanh là một nguyên tử Mg ở tâm một phân tử diệp lục
    const chlW = [], chlOf = { ps2: [], ps1: [] };
    [['ps2', D.ps2.chla.concat(D.ps2.chlb)], ['ps1', D.ps1.chl], ['b6f', D.b6f.chl]].forEach(q => { for (let i = 0; i < q[1].length; i += 3) { if (chlOf[q[0]]) chlOf[q[0]].push(chlW.length); chlW.push(W(q[1], q[0], i)); } });
    const chl = cloud(api, root, chlW.length, new T.IcosahedronGeometry(0.42, 1), api.mat(C33.chl, { emissive: 0x15803D, emissiveIntensity: 0.55, roughness: 0.5 })); chlW.forEach((p, i) => chl.pos[i].copy(p)); chl.sync();
    const chlFlash = new Map();
    // các điểm trên đường đi của electron (toạ độ thật, đã xoay và cộng vị trí đặt phức hệ); quang hệ II có hai nửa giống nhau, mô hình cho chạy nửa quay về phía người xem
    const S2 = {}; ['oec', 'p680', 'pheo', 'qa', 'qb'].forEach(k => { S2[k] = W(D.ps2.pts[k][0], 'ps2'); });
    const SB = { bl: W(D.b6f.pts.bl, 'b6f'), fes: W(D.b6f.pts.fes, 'b6f'), f: W(D.b6f.pts.f, 'b6f') };
    const S1 = { lumY: D.ps1.pts.lumY * 0.1, strY: D.ps1.pts.strY * 0.1 }; ['p700', 'a1', 'fx', 'fa', 'fb'].forEach(k => { S1[k] = W(D.ps1.pts[k], 'ps1'); });
    // cofactor kim loại: cụm Mn tách nước, heme, cụm Fe-S
    const dot = (p, color, r) => { const m = api.mesh(new T.SphereGeometry(r, 12, 9), api.mat(color, { emissive: color, emissiveIntensity: 0.35, roughness: 0.45 }), [p.x, p.y, p.z], root); m.userData.noPick = true; return m; };
    [0, 1].forEach(i => dot(W(D.ps2.pts.oec[i], 'ps2'), 0xC026D3, 0.62));
    for (let i = 0; i < D.b6f.hemes.length; i += 3) dot(W(D.b6f.hemes, 'b6f', i), 0xDC2626, 0.5);
    for (let i = 0; i < D.b6f.fes.length; i += 3) dot(W(D.b6f.fes, 'b6f', i), 0xF59E0B, 0.5);
    [S1.fx, S1.fa, S1.fb].forEach(p => dot(p, 0xF59E0B, 0.5));
    // plastocyanin ×2 (trong xoang), ferredoxin ×2 và FNR (phía chất nền)
    const carrier = (d, color, mColor) => { const g = api.group(root); segMesh(api, g, d.c, color, 0.3, { sub: 1.2, pick: true }); const m = api.mesh(new T.SphereGeometry(0.5, 12, 9), api.mat(mColor, { emissive: mColor, emissiveIntensity: 0.4 }), [d.m[0] * 0.1, d.m[1] * 0.1, d.m[2] * 0.1], g); m.userData.noPick = true;
      const e = api.mesh(new T.SphereGeometry(0.46, 12, 9), api.mat(C33.e, { emissive: C33.e, emissiveIntensity: 0.9 }), [d.m[0] * 0.1, d.m[1] * 0.1, d.m[2] * 0.1], g); e.material.depthTest = false; e.renderOrder = 28; e.userData.noPick = true; e.visible = false; return { g, e, red: false, st: '', site: new T.Vector3(d.m[0] * 0.1, d.m[1] * 0.1, d.m[2] * 0.1) }; };
    const I_PC = { name: 'Plastocyanin', sci: 'Rau chân vịt · cấu trúc PDB 1AG6', focus: false, onSelect: onL, rows: [['Cỡ', D.pc.meta.nRes + ' amino acid']], text: 'Protein nhỏ có một nguyên tử đồng (chấm vàng cam), chở từng electron trong xoang từ cytochrome b6f tới quang hệ I. Chấm xanh lơ sáng lên khi nó đang mang electron.' };
    const I_FD = { name: 'Ferredoxin', sci: 'Rau chân vịt · cấu trúc PDB 1A70', focus: false, onSelect: onR, rows: [['Cỡ', D.fd.meta.nRes + ' amino acid']], text: 'Protein nhỏ có cụm sắt–lưu huỳnh (chấm vàng cam), nhận electron của quang hệ I ở phía chất nền rồi mang tới enzyme FNR.' };
    const pcB = [new T.Vector3(SB.f.x + 2.6, -6.2, SB.f.z + 1.2), new T.Vector3(SB.f.x + 5.2, -8.8, SB.f.z - 2.5)], pcP = [new T.Vector3(X1 - 2.0, -7.2, 3.5), new T.Vector3(X1 - 4.6, -9.4, -1.0)], pcDock = new T.Vector3(S1.p700.x, S1.lumY - 1.9, S1.p700.z), pcMid = (XB + X1) / 2;
    const fdDock = new T.Vector3(S1.fb.x, S1.strY + 1.7, S1.fb.z), fdWait = new T.Vector3(X1 + 5.0, S1.strY + 4.0, 3.5), fnrPos = new T.Vector3(X1 + 8.9, 5.2, 4.5), fdAtF = new T.Vector3(fnrPos.x - 1.2, fnrPos.y + 3.4, fnrPos.z);
    const PC = [0, 1].map(i => { const c = carrier(D.pc, C33.pc, 0xF59E0B); c.g.position.copy(pcB[i]); c.st = 'atB'; c.slot = i; api.part(c.g, I_PC); return c; });
    const FD = [0, 1].map(i => { const c = carrier(D.fd, C33.fd, 0xF59E0B); c.g.position.copy(i ? fdWait : fdDock); c.st = i ? 'wait' : 'dock'; api.part(c.g, I_FD); return c; });
    const gFNR = api.group(root, [fnrPos.x, fnrPos.y, fnrPos.z]); segMesh(api, gFNR, D.fnr.c, C33.fnr, 0.3, { sub: 1.2, pick: true }); api.part(gFNR, { name: 'Enzyme FNR', sci: 'Rau chân vịt · cấu trúc PDB 1FNB', focus: false, onSelect: onR, rows: [['Cỡ', D.fnr.meta.nRes + ' amino acid']], text: 'Enzyme khử ferredoxin–NADP⁺: dùng 2 electron của 2 ferredoxin để biến NADP⁺ thành NADPH. Chấm vàng là nhóm FAD. Chỗ đứng trên mặt màng là hình minh hoạ.' }); api.mesh(new T.SphereGeometry(0.55, 12, 9), api.mat(0xFACC15, { emissive: 0xEAB308, emissiveIntensity: 0.5 }), [D.fnr.m[0] * 0.1, D.fnr.m[1] * 0.1, D.fnr.m[2] * 0.1], gFNR).userData.noPick = true;
    // plastoquinone: bốn phân tử trong màng; Q rỗng màu nhạt, QH₂ (đang mang 2 electron và 2 H⁺) màu đậm
    const pqHome = i => new T.Vector3(X2 + 8.5 + (i % 2) * 2.2, 0, -1.2 - Math.floor(i / 2) * 2.2), pqQo = new T.Vector3(SB.bl.x - 1.6, -0.5, SB.bl.z + 1.6);
    const I_PQ = { name: 'Plastoquinone', focus: false, onSelect: onL, text: 'Phân tử nhỏ tan trong màng. Nhận 2 electron và 2 H⁺ ở quang hệ II (khi đó tô màu đậm) rồi mang tới cytochrome b6f. Hình cầu là hình minh hoạ, không theo toạ độ.' };
    const PQ = [0, 1, 2, 3].map(i => { const m = api.mesh(new T.SphereGeometry(0.62, 14, 10), api.mat(C33.pq, { emissive: 0x92400E, emissiveIntensity: 0.15, roughness: 0.5 }), [0, 0, 0], root); m.position.copy(pqHome(i)); m.material.depthTest = false; m.renderOrder = 12; api.part(m, I_PQ); return { m, st: 'idle', i }; });
    // hạt đánh dấu: photon, năng lượng đang chuyền trong anten, electron
    const MK = { 2: { ph: glow(C33.ph, 0.5), ex: glow(0xFEF08A, 0.55) }, 1: { ph: glow(C33.ph, 0.5), ex: glow(0xFEF08A, 0.55) } }, el = [glow(C33.e, 0.5), glow(C33.e, 0.5), glow(C33.e, 0.5), glow(C33.e, 0.42), glow(C33.e, 0.5)]; MK[2].ph.scale.set(0.55, 2.4, 0.55); MK[1].ph.scale.set(0.55, 2.4, 0.55);
    // H⁺ trong xoang thylakoid
    const NH = 96, hDot = cloud(api, root, NH, new T.SphereGeometry(0.42, 10, 8), api.mat(C33.h, { emissive: 0xE11D48, emissiveIntensity: 0.85 })), hSlot = [], hFly = new Array(NH).fill(null);
    for (let i = 0; i < NH; i++) { hSlot.push(new T.Vector3(XL + 4 + rnd() * (XR - XL - 8), -3.6 - rnd() * 6.2, -6 + rnd() * 14)); hDot.sc[i] = 0.0001; hDot.pos[i].copy(hSlot[i]); }
    const o2 = api.group(root); [-0.38, 0.38].forEach(dx => { api.mesh(new T.SphereGeometry(0.52, 12, 9), api.mat(0xEF4444, { emissive: 0xB91C1C, emissiveIntensity: 0.3 }), [dx, 0, 0], o2).userData.noPick = true; }); o2.visible = false;
    const atpFlash = glow(0xFDE047, 1.0); const nuc = []; for (let i = 0; i < D.atp.nuc.length; i += 3) nuc.push(W(D.atp.nuc, 'atp', i));
    // ---------- nhãn ----------
    const LB = [], lb = (t, p, off, color, tag) => { const l = Array.isArray(p) ? api.label(t, p, { parent: root, off, lead: true, color }) : api.label(t, p, { off, lead: true, color }); LB.push({ l, tag: tag || '', base: l.off.clone() }); return l; };
    const showFor = v => LB.forEach(q => { q.l.show(v === 'all' || q.tag.indexOf(v) >= 0); q.l.off.copy(q.base).multiplyScalar(v === 'all' ? 1 : 0.5); });
    // chỗ đặt nhãn: bảng riêng cho màn hình nhỏ (ít chỗ theo chiều dọc, nhãn xếp thành nhiều tầng phía trên màng)
    lb(tx('Chất nền của lục lạp (stroma)', 'Chất nền'), sm ? [XL + 12, 15.3, 0] : [XL + 13.5, 13.2, 0], [0, 1.25, 0], '#0369A1'); lb('Xoang thylakoid', sm ? [XA - 3.7, -7.4, 0] : [XA - 1.5, -8.4, 0], [0, -1.15, 0], '#0369A1');
    lb(tx('Quang hệ II (PSII)', 'Quang hệ II'), [X2, 3.2, 2], sm ? [-3.1, 4.3, 0] : [0, 4.8, 0], '#C2410C', 'ps2'); if (!sm) lb('Nơi tách nước (cụm Mn)', [S2.oec.x, S2.oec.y, S2.oec.z], [1.2, -5.7, 0], '#A21CAF', 'ps2');
    lb('Cytochrome b6f', [XB, 4.0, 1], sm ? [3.5, 4.8, 0] : [1.5, 5.2, 0], '#6D28D9', 'b6f'); lb('Plastocyanin', PC[0].g, sm ? [-5.3, -3.4, 0] : [-4.0, -5.0, 0], '#1D4ED8', 'b6f');
    lb('Quang hệ I (PSI)', [X1 - 1.5, 5.2, 1], sm ? [-1.7, 8.0, 0] : [-4.7, 7.0, 0], '#1D4ED8', 'ps1'); lb('Ferredoxin', FD[0].g, sm ? [4.2, 10.0, 0] : [4.2, 5.4, 0], '#92400E', 'ps1');
    lb('Enzyme FNR', gFNR, sm ? [-2.6, 16.1, 0] : [0.9, 12.3, 0], '#A16207', 'ps1'); lb('ATP synthase', [XA + 0.6, 18.6, 1.4], sm ? [2.7, 2.9, 0] : [0.7, 2.7, 0], '#C2410C', 'atp'); lb('Plastoquinone', PQ[1].m, sm ? [-3.3, 11.5, 0] : [1.3, -5.6, 0], '#B45309', 'ps2 b6f');
    if (!sm) lb('Màng thylakoid', [(X1 + 6.5 + XA - 5) / 2, -0.4, ZC], [-2.7, -12.2, 0], '#1E3A8A');
    K.legend(api, [[C33.lhc, 'protein anten'], [C33.chl, 'diệp lục (chấm)'], [C33.rc, 'trung tâm phản ứng'], [C33.e, 'electron'], [C33.h, 'H⁺']]);
    // ---------- trạng thái ----------
    const clock = pillBox(api), stat = { set() {} }, list = { set() {} };
    let light = false, ps2Busy = false, ps1Busy = false, sOEC = 0, qb = 0, qbWait = false, lum = 0, p700 = true, fbHold = false, fnr = 0, eQ = 0, b6Busy = false, b6Wait = [], pcGive = false, b6Giving = false, synOn = false;
    let nPh2 = 0, nPh1 = 0, nH2O = 0, nO2 = 0, nNADPH = 0, nATP = 0, nPass = 0, rotTarget = 0, tL2 = 0.3, tL1 = 0, tSyn = 0, cur = -1, wasted = 0, o2T = -1, atpT = -1, nucI = 0;
    const jobs = [], timers = [];
    const move = (obj, pts, dur, done) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); obj.visible = true; obj.position.copy(pts[0]); jobs.push({ obj, pts, L, dur, t: 0, done }); };
    const after = (t, fn) => timers.push({ t, fn });
    const say = (i, t) => { cur = i; clock.set(t); refresh(); };
    const STEPS = ['Anten bắt photon rồi chuyền năng lượng tới trung tâm phản ứng của quang hệ II (P680).', 'P680 mất một electron; electron lấy từ nước bù vào. Cứ 2 H₂O cho 4 electron, 4 H⁺ và 1 O₂.', 'Plastoquinone nhận 2 electron cùng 2 H⁺ của chất nền rồi đi trong màng tới phức hệ cytochrome b6f.', 'Cytochrome b6f chuyển electron cho plastocyanin và đưa H⁺ vào xoang thylakoid.', 'Plastocyanin mang electron trong xoang tới quang hệ I (P700).', 'Quang hệ I bắt photon thứ hai, đẩy electron sang ferredoxin ở phía chất nền.', 'Enzyme FNR dùng 2 electron của ferredoxin để biến NADP⁺ thành NADPH.', 'H⁺ từ xoang chảy qua ATP synthase về chất nền, làm rotor quay và tạo ATP.'];
    let lastStat = '';
    function refresh() {
      const h = `Photon đã dùng: quang hệ II <b>${nPh2}</b> · quang hệ I <b>${nPh1}</b>${wasted ? ` (bỏ phí ${wasted})` : ''}<br>Nước đã tách: <b>${nH2O}</b> phân tử · O₂: <b>${nO2}</b>` + barRow('H⁺ đang tích trong xoang', String(lum), lum / 30, '#FB7185') + `<div style="margin-top:6px">NADPH: <b>${nNADPH}</b> · ATP: <b>${nATP}</b> · H⁺ đã qua ATP synthase: <b>${nPass}</b></div>`;
      if (h !== lastStat) { lastStat = h; stat.set(h); }
      list.set(stepList('Tám chặng của pha sáng', STEPS, cur, '#FEF9C3', '#713F12'));
    }
    // H⁺: thêm vào xoang (bay từ nơi sinh ra tới một chỗ trống), hoặc rút ra qua ATP synthase
    function addH(n, from) { for (let k = 0; k < n; k++) { lum++; const i = hDot.sc.findIndex((s, j) => s < 0.01 && !hFly[j]); if (i >= 0) { hFly[i] = { a: from.clone().add(new T.Vector3((rnd() - 0.5) * 1.2, -0.6, (rnd() - 0.5) * 1.2)), b: hSlot[i], t: -k * 0.12, out: false }; } } refresh(); }
    function passH() { if (lum <= 0) return; lum--; nPass++; rotTarget += Math.PI * 2 / 14; let i = -1; for (let j = NH - 1; j >= 0; j--) if (hDot.sc[j] > 0.5 && !hFly[j]) { i = j; break; }
      if (i >= 0) hFly[i] = { a: hDot.pos[i].clone(), b: new T.Vector3(XA + 3.5, -2.6, 0.4), c: new T.Vector3(XA + 3.7, 4.6, 0.4), t: 0, out: true };
      if (nPass * 3 >= 14 * (nATP + 1)) { nATP++; atpT = 0; atpFlash.position.copy(nuc[nucI++ % 3]); atpFlash.visible = true; NL.audio.play('pop'); say(7, `ATP synthase: thêm 1 ATP (đã có ${nATP})`); } else refresh(); }
    // ----- quang hệ II -----
    function hop(idxs, start, target) { const path = [start]; let c = start; for (let k = 0; k < 6; k++) { const dc = chlW[c].distanceTo(target); if (dc < 1.7) break; let best = -1, bd = dc - 0.25; idxs.forEach(j => { if (j === c) return; const d = chlW[j].distanceTo(chlW[c]); if (d > 2.4) return; const dt = chlW[j].distanceTo(target) + rnd() * 0.5; if (dt < bd) { bd = dt; best = j; } }); if (best < 0) break; path.push(best); c = best; } return path; }
    function absorb(which, idxs, target, then) {
      const pool = which === 2 ? idxs.filter(j => Math.hypot(chlW[j].x - S2.p680.x, chlW[j].z - S2.p680.z) < 9) : idxs, i0 = pool[Math.floor(rnd() * pool.length)], p0 = chlW[i0], path = hop(pool, i0, target);
      const mk = MK[which]; move(mk.ph, [new T.Vector3(p0.x - 5, 27, p0.z + 3), p0], 0.28, () => { mk.ph.visible = false; NL.audio.play('click'); const pts = path.map(j => chlW[j]).concat([target]); path.forEach((j, k) => after(k * 0.11, () => chlFlash.set(j, 0))); move(mk.ex, pts, 0.11 * pts.length + 0.05, () => { mk.ex.visible = false; then(); }); });
    }
    function shoot2(manual) {
      if (ps2Busy) { if (manual) clock.set('Quang hệ II đang bận với photon trước'); return false; }
      if (qbWait) { if (manual) clock.set('Quang hệ II đang chờ một plastoquinone rỗng quay về'); return false; }
      ps2Busy = true; nPh2++; say(0, 'Quang hệ II: anten bắt photon, chuyền năng lượng tới P680');
      absorb(2, chlOf.ps2, S2.p680, () => {
        say(1, 'P680 mất electron; nước bù electron, nhả 1 H⁺ vào xoang'); move(el[0], [S2.p680, S2.pheo, S2.qa, S2.qb], 0.85, () => { el[0].visible = false; qb++; ps2Busy = false; if (qb >= 2) leavePQ(); else say(2, 'Plastoquinone ở quang hệ II đã nhận 1 trong 2 electron'); });
        move(el[3], [S2.oec, S2.p680], 0.45, () => { el[3].visible = false; }); sOEC++; addH(1, S2.oec);
        if (sOEC >= 4) { sOEC = 0; nH2O += 2; nO2++; o2.position.copy(S2.oec); o2.visible = true; o2.scale.setScalar(1); o2T = 0; after(0.5, () => say(1, `Đã rút đủ 4 electron từ 2 H₂O: nhả 1 O₂ (đã có ${nO2})`)); NL.audio.play('ting'); }
      }); return true;
    }
    function leavePQ() { const q = PQ.find(x => x.st === 'idle'); if (!q) { qbWait = true; return; } qbWait = false; qb = 0; q.st = 'go'; q.m.material.color.setHex(C33.pqh); say(2, 'Plastoquinone đã đủ 2 electron và 2 H⁺: rời quang hệ II, đi tới cytochrome b6f');
      move(q.m, [new T.Vector3(S2.qb.x + 0.8, 0.5, S2.qb.z + 0.6), new T.Vector3(X2 + 7.4, 0, 2.0), new T.Vector3(XB - 5.2, 0, 2.4), pqQo], 1.7, () => { b6Wait.push(q); pumpB6(); }); }
    // ----- cytochrome b6f -----
    function pumpB6() { if (b6Busy || !b6Wait.length) return; const q = b6Wait.shift(); b6Busy = true; addH(4, new T.Vector3(SB.bl.x + 0.5, -2.8, SB.bl.z)); eQ += 2; say(3, 'Cytochrome b6f: plastoquinone trả 2 electron, 4 H⁺ vào xoang');
      q.m.material.color.setHex(C33.pq); q.st = 'back'; move(q.m, [pqQo, new T.Vector3(XB - 5.0, 0, 0.5), pqHome(q.i)], 1.5, () => { q.st = 'idle'; if (qbWait && qb >= 2) leavePQ(); }); giveB6(); }
    function giveB6() { if (b6Giving) return; if (eQ <= 0) { if (b6Busy) { b6Busy = false; pumpB6(); } return; } const c = PC.find(x => x.st === 'atB'); if (!c) return;
      b6Giving = true; c.st = 'load'; move(el[1], [pqQo, SB.fes, SB.f, c.g.position.clone().add(c.site)], 0.55, () => { el[1].visible = false; b6Giving = false; eQ--; c.red = true; c.e.visible = true; c.st = 'toP'; say(4, 'Plastocyanin nhận electron, bơi trong xoang tới quang hệ I');
        move(c.g, [c.g.position.clone(), new T.Vector3(pcMid, -8.4 - c.slot * 1.2, 3 - c.slot * 3), pcP[c.slot]], 1.25, () => { c.st = 'atP'; feedP700(); }); after(0.25, giveB6); }); }
    // ----- quang hệ I -----
    function feedP700() { if (p700 || pcGive) return; const c = PC.find(x => x.st === 'atP'); if (!c) return; pcGive = true; c.st = 'give';
      move(c.g, [c.g.position.clone(), pcDock], 0.3, () => { c.e.visible = false; c.red = false; move(el[4], [pcDock.clone().add(c.site), S1.p700], 0.3, () => { el[4].visible = false; p700 = true; pcGive = false; c.st = 'toB';
        move(c.g, [pcDock.clone(), new T.Vector3(pcMid, -10.4 - c.slot, 0 + c.slot * 3), pcB[c.slot]], 1.25, () => { c.st = 'atB'; if (eQ > 0) giveB6(); }); }); }); }
    function shoot1(manual) {
      if (ps1Busy) { if (manual) clock.set('Quang hệ I đang bận với photon trước'); return false; }
      if (fbHold) { if (manual) clock.set('Quang hệ I đang chờ một ferredoxin rỗng'); return false; }
      if (!p700) { if (manual) { nPh1++; wasted++; absorb(1, chlOf.ps1, S1.p700, () => say(5, 'Quang hệ I chưa có electron mới từ plastocyanin: photon này bỏ phí')); } return false; }
      ps1Busy = true; nPh1++; say(5, 'Quang hệ I: anten bắt photon, chuyền năng lượng tới P700');
      absorb(1, chlOf.ps1, S1.p700, () => { p700 = false; move(el[2], [S1.p700, S1.a1, S1.fx, S1.fa, S1.fb], 0.8, () => { fbHold = true; ps1Busy = false; toFd(); feedP700(); }); }); return true;
    }
    function toFd() { if (!fbHold) return; const c = FD.find(x => x.st === 'dock'); if (!c) return; c.st = 'load';
      move(el[2], [S1.fb, fdDock.clone().add(c.site)], 0.25, () => { el[2].visible = false; fbHold = false; c.red = true; c.e.visible = true; c.st = 'toF'; say(5, 'Ferredoxin nhận electron ở phía chất nền, mang tới FNR');
        const w = FD.find(x => x.st === 'wait'); if (w) { w.st = 'in'; move(w.g, [w.g.position.clone(), fdDock], 0.55, () => { w.st = 'dock'; toFd(); }); }
        move(c.g, [fdDock.clone(), new T.Vector3((fdDock.x + fdAtF.x) / 2, fdAtF.y + 2.6, 2.8), fdAtF], 1.05, () => { c.e.visible = false; c.red = false; fnr++;
          if (fnr >= 2) { fnr = 0; nNADPH++; NL.audio.play('success'); say(6, `FNR: 2 electron + NADP⁺ + H⁺ → NADPH (đã có ${nNADPH})`); } else say(6, 'FNR đã nhận 1 trong 2 electron cần cho 1 NADPH');
          c.st = 'ret'; move(c.g, [fdAtF.clone(), new T.Vector3(X1 + 6, S1.strY + 7.8, 4.5), fdWait], 0.95, () => { c.st = 'wait'; if (!FD.some(x => x.st === 'dock' || x.st === 'in')) { c.st = 'in'; move(c.g, [fdWait.clone(), fdDock], 0.55, () => { c.st = 'dock'; toFd(); }); } }); }); }); }
    // ---------- bảng điều khiển ----------
    api.section('☀️ Pha sáng: từ ánh sáng tới ATP và NADPH');
    api.button('☀ Bắn 1 photon vào quang hệ II', () => shoot2(true)); api.button('☀ Bắn 1 photon vào quang hệ I', () => shoot1(true));
    const tgLight = api.toggle({ label: 'Chiếu sáng liên tục', value: false, onChange: v => { light = v; if (!v) say(cur, 'Tắt sáng: không còn photon, chuỗi truyền electron dừng'); else clock.set('Đang chiếu sáng'); } });
    api.toggle({ label: 'Hiện cả nửa màng phía trước', value: false, onChange: v => { membF.visible = v; } });
    const VIEW = { all: VALL, ps2: [[S2.p680.x + 1.5, 4.5, 30], [S2.p680.x + 1.5, -1.6, 0]], b6f: [[XB + 1.2, 2, 25], [XB + 1.2, -2.4, 0]], ps1: [[X1 + 0.8, 7.5, 30], [X1 + 0.8, 1.6, 0]], atp: [[XA + 1, 12, 40], [XA + 1, 7.5, 0]] };
    api.choices({ label: 'Nhìn gần', items: [{ t: 'Toàn cảnh', v: 'all' }, { t: 'Quang hệ II', v: 'ps2' }, { t: 'Cytochrome b6f', v: 'b6f' }, { t: 'Quang hệ I', v: 'ps1' }, { t: 'ATP synthase', v: 'atp' }], value: 'all', onPick: v => { const q = VIEW[v]; api.flyTo(new T.Vector3(q[0][0], q[0][1], q[0][2]), new T.Vector3(q[1][0], q[1][1], q[1][2]), 0.8); showFor(v); } });
    api.button('↺ Làm lại từ đầu', () => reset());
    const statN = api.note(''); stat.set = h => statN.set(h); const listN = api.note(''); list.set = h => { if (listN._h !== h) { listN._h = h; listN.set(h); } };
    api.note('<b>Cách dùng:</b> em bắn 2 photon vào quang hệ II để tạo một plastoquinone mang đủ electron, rồi bắn photon vào quang hệ I. Quang hệ I chỉ chạy tiếp được khi plastocyanin mang electron mới tới: thiếu quang hệ II thì cả chuỗi tắc. Sau đó em bật «Chiếu sáng liên tục» và theo dõi các con số.');
    api.note('<b>Vì sao cần hai quang hệ?</b> Thêm electron vào ferredoxin khó hơn thêm vào plastocyanin, nên electron không tự đi theo chiều đó. Mỗi quang hệ dùng năng lượng của một photon để nâng electron lên một bậc. H⁺ thì tích trong xoang (tách nước và cytochrome b6f đưa vào), chênh với chất nền hơn 3 đơn vị pH, rồi chảy về qua ATP synthase.<br><b>Mô hình chỉ vẽ dòng electron không vòng.</b> Theo giáo trình The Cell của Cooper (2000), lục lạp còn có dòng electron vòng: electron từ quang hệ I quay về phức hệ cytochrome, tạo ATP mà không tạo NADPH.');
    api.note('<b>Vì sao cytochrome b6f đưa 4 H⁺ vào xoang cho mỗi plastoquinone?</b> Phương trình trong cơ sở dữ liệu Rhea ghi: 1 plastoquinol + 2 H⁺ phía chất nền → 1 plastoquinone + 4 H⁺ phía xoang, kèm 2 electron cho 2 plastocyanin. Hai H⁺ do plastoquinol mang tới, hai H⁺ còn lại phức hệ lấy từ chất nền. Giáo trình The Cell của Cooper (2000) ghi 2 đến 4 H⁺ cho mỗi cặp electron ở phức hệ này. Theo Malone và cộng sự (2019), electron trong phức hệ đi theo «chu trình Q»: plastoquinol bị oxi hoá ở một vị trí, electron của nó rẽ hai ngả, một ngả tới plastocyanin, ngả kia quay lại khử một plastoquinone ở vị trí thứ hai. Mô hình đếm 4 H⁺ cho mỗi plastoquinone theo phương trình tổng và chỉ vẽ ngả tới plastocyanin.');
    api.note('<b>Hai nguồn nói khác nhau</b> về số H⁺ cần cho 1 ATP. Giáo trình The Cell của Cooper (2000) ghi 4 H⁺. Hahn và cộng sự (2018) xác định cấu trúc ATP synthase lục lạp rau chân vịt, thấy vòng c có 14 tiểu phần: một vòng quay cần 14 H⁺ và tạo 3 ATP, tức trung bình 4,67 H⁺ cho 1 ATP. Mô hình đếm theo con số 14 H⁺ cho 3 ATP.');
    api.note('<b>Số tính từ toạ độ thật</b> (Nhà Láp tính): quang hệ II cùng anten LHCII dài ' + vn((D.ps2.meta.ext[1] - D.ps2.meta.ext[0]) / 10, 0) + ' nm, rộng ' + vn((D.ps2.meta.ext[5] - D.ps2.meta.ext[4]) / 10, 1) + ' nm, mô hình cấu trúc có ' + D.ps2.meta.nChl + ' phân tử diệp lục; quang hệ I cùng anten LHCI có ' + D.ps1.meta.nChl + ' phân tử diệp lục; ATP synthase cao ' + vn((D.atp.meta.ext[3] - D.atp.meta.ext[2]) / 10, 1) + ' nm, vòng c rộng ' + vn(D.atp.meta.ringR * 2 / 10, 1) + ' nm.');
    api.note('⚠️ Hình <b>minh hoạ</b>: tốc độ; số hạt; đường đi của plastoquinone, plastocyanin, ferredoxin; đường electron bên trong cytochrome b6f; lúc nhả từng H⁺; chiều quay của rotor; chỗ đứng của FNR. Quang hệ II có hai nửa giống nhau, mô hình chỉ cho chạy một nửa. Trong lục lạp, quang hệ II tập trung ở các chồng grana còn ATP synthase ở phần màng tiếp xúc với chất nền; mô hình xếp chúng trên một dải màng cho dễ theo dõi, và xoay từng phức hệ trong mặt phẳng màng cho gọn. Nửa màng phía trước được cắt bớt để em nhìn vào trong; bật công tắc «Hiện cả nửa màng phía trước» để thấy màng đầy đủ. <b>Theo toạ độ thật:</b> hình dạng bảy protein và vị trí từng phân tử diệp lục, heme, cụm sắt–lưu huỳnh, cụm mangan. Cấu trúc lấy từ Ngân hàng dữ liệu protein (PDB): quang hệ II của rau chân vịt (mã 3JCU), cytochrome b6f của rau chân vịt (6RQF), quang hệ I của đậu Hà Lan (5L8R), ATP synthase của rau chân vịt (6FKF), plastocyanin (1AG6), ferredoxin (1A70) và enzyme FNR (1FNB) của rau chân vịt. Em chạm vào từng protein để xem thẻ chú thích.');
    K.source(api, 'Thứ tự chuỗi, P680, P700, tách nước, hoá thẩm: OpenStax Biology 2e, mục 8.1 và 8.2. Ferredoxin, NADP reductase, 4 H⁺ cho 1 ATP, chênh lệch pH: Cooper 2000, The Cell 2nd ed. (NCBI Bookshelf NBK9861). Vòng c 14 tiểu phần, 4,67 H⁺ cho 1 ATP, vị trí ATP synthase: Hahn và cs. 2018, Science 360:eaat4318, doi:10.1126/science.aat4318. Cụm Mn và đường electron trong quang hệ: PDB-101 Molecule of the Month «Photosystem II» (doi:10.2210/rcsb_pdb/mom_2004_11), «Photosystem I» (doi:10.2210/rcsb_pdb/mom_2001_10). Chu trình Q ở cytochrome b6f: Malone và cs. 2019, Nature 575:535–539, doi:10.1038/s41586-019-1746-6 (đọc tóm tắt theo PubMed). Hệ số phản ứng: Rhea RHEA:30247, 22148, 30407, 20125. Toạ độ: RCSB PDB 3JCU, 6RQF, 5L8R, 6FKF, 1AG6, 1A70, 1FNB (CC0).');
    function reset() {
      jobs.length = 0; timers.length = 0; if (light) tgLight.set(false); light = false;
      ps2Busy = ps1Busy = false; sOEC = 0; qb = 0; qbWait = false; lum = 0; p700 = true; fbHold = false; fnr = 0; eQ = 0; b6Busy = false; b6Wait.length = 0; pcGive = false; b6Giving = false; synOn = false;
      nPh2 = nPh1 = nH2O = nO2 = nNADPH = nATP = nPass = 0; wasted = 0; rotTarget = 0; gRot.rotation.y = 0; tL2 = 0.3; tL1 = 0; tSyn = 0;
      PQ.forEach(q => { q.st = 'idle'; q.m.position.copy(pqHome(q.i)); q.m.material.color.setHex(C33.pq); });
      PC.forEach((c, i) => { c.st = 'atB'; c.red = false; c.e.visible = false; c.g.position.copy(pcB[i]); });
      FD.forEach((c, i) => { c.st = i ? 'wait' : 'dock'; c.red = false; c.e.visible = false; c.g.position.copy(i ? fdWait : fdDock); });
      [MK[1].ph, MK[1].ex, MK[2].ph, MK[2].ex, atpFlash].concat(el).forEach(m => { m.visible = false; }); o2.visible = false; o2T = -1; atpT = -1;
      for (let i = 0; i < NH; i++) { hDot.sc[i] = 0.0001; hDot.pos[i].copy(hSlot[i]); hFly[i] = null; } hDot.sync(); chlFlash.clear(); chl.sc.fill(1); chl.sync();
      say(-1, 'Chưa có photon nào');
    }
    say(-1, 'Chưa có photon nào');
    // ---------- vòng lặp ----------
    const v1 = new T.Vector3();
    api.onFrame((dtRaw) => {
      const dt = Math.min(0.05, dtRaw);
      for (let i = timers.length - 1; i >= 0; i--) { const q = timers[i]; q.t -= dt; if (q.t <= 0) { timers.splice(i, 1); q.fn(); } }
      for (let i = jobs.length - 1; i >= 0; i--) { const j = jobs[i]; j.t += dt; const u = clamp(j.t / j.dur), s = u * j.L[j.L.length - 1]; let k = 1; while (k < j.L.length - 1 && j.L[k] < s) k++; const a = j.L[k - 1], b = j.L[k], f = b > a ? (s - a) / (b - a) : 1; j.obj.position.lerpVectors(j.pts[k - 1], j.pts[k], f); if (u >= 1) { jobs.splice(i, 1); if (j.done) j.done(); } }
      if (light) { tL2 += dt; tL1 += dt; if (tL2 > 0.75) { if (shoot2(false)) tL2 = 0; else tL2 = 0.5; } if (tL1 > 0.75) { if (p700 && shoot1(false)) tL1 = 0; else tL1 = 0.45; } }
      // ATP synthase: H⁺ chỉ chảy khi trong xoang đã tích được một ít
      if (!synOn && lum >= 5) synOn = true; if (synOn && lum <= 1) synOn = false; tSyn += dt; if (synOn && tSyn > 0.24) { tSyn = 0; passH(); }
      gRot.rotation.y += (rotTarget - gRot.rotation.y) * Math.min(1, dt * 7);
      // chấm H⁺
      let dirty = false; for (let i = 0; i < NH; i++) { const f = hFly[i]; if (!f) continue; dirty = true; f.t += dt; if (f.t < 0) continue;
        if (!f.out) { const u = clamp(f.t / 0.55); hDot.pos[i].lerpVectors(f.a, f.b, sstep(0, 1, u)); hDot.sc[i] = 0.3 + 0.7 * u; if (u >= 1) hFly[i] = null; }
        else { const u = clamp(f.t / 0.9); if (u < 0.55) hDot.pos[i].lerpVectors(f.a, f.b, sstep(0, 0.55, u)); else hDot.pos[i].lerpVectors(f.b, f.c, sstep(0.55, 1, u)); hDot.sc[i] = u > 0.85 ? Math.max(0.0001, (1 - u) / 0.15) : 1; if (u >= 1) { hDot.sc[i] = 0.0001; hDot.pos[i].copy(hSlot[i]); hFly[i] = null; } } }
      if (dirty) hDot.sync();
      // diệp lục vừa nhận năng lượng thì loé lên
      if (chlFlash.size) { chlFlash.forEach((t, j) => { t += dt; if (t > 0.3) { chl.sc[j] = 1; chlFlash.delete(j); } else { chl.sc[j] = 1 + 1.1 * Math.sin(Math.PI * t / 0.3); chlFlash.set(j, t); } }); chl.sync(); }
      if (o2T >= 0) { o2T += dt; o2.position.y -= dt * 2.2; o2.position.x -= dt * 1.5; o2.rotation.z += dt * 2; if (o2T > 2.2) { o2.scale.setScalar(Math.max(0.001, 1 - (o2T - 2.2) / 0.5)); if (o2T > 2.7) { o2.visible = false; o2T = -1; } } }
      if (atpT >= 0) { atpT += dt; atpFlash.scale.setScalar(0.4 + 1.2 * Math.sin(Math.PI * clamp(atpT / 0.5))); if (atpT > 0.5) { atpFlash.visible = false; atpT = -1; } }
    });
    api.data(() => ({ title: 'Pha sáng: sổ đếm cho mỗi phân tử O₂', sub: 'Hệ số lấy từ các phương trình trong cơ sở dữ liệu Rhea; cột «Mô hình đang đếm» là số của lần chạy này.', table: { head: ['Đại lượng', 'Cho mỗi O₂ (2 H₂O)', 'Nguồn', 'Mô hình đang đếm'], rows: [
      ['Electron đi qua chuỗi', '4', 'Rhea 30247', String(nPh2)], ['Photon', '8 (4 ở quang hệ II, 4 ở quang hệ I)', 'Rhea 30247, 30407', `${nPh2} + ${nPh1}`],
      ['H⁺ đưa vào xoang', '12 (4 do tách nước, 8 qua cytochrome b6f)', 'PDB-101; Rhea 22148', String(nPass + lum)], ['NADPH', '2', 'Rhea 20125', String(nNADPH)],
      ['ATP', '12 × 3 ÷ 14 ≈ 2,57 (Hahn 2018) hoặc 12 ÷ 4 = 3 (Cooper 2000)', 'Nhà Láp tính', String(nATP)], ['O₂', '1', 'Rhea 30247', String(nO2)]] } }));
  }

  // ---------- tab «Trong lục lạp»: đoạn màng ở tab kia nằm ở đâu. Đơn vị của cảnh: 1 = 1 µm. ----------
  function tbm33where(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(7), root = api.root;
    // lục lạp vẽ kĩ: thấu kính tròn 5,8 × 5,8 × 2,2 µm (SỐ TÍNH như ở mô hình 2.3: 4,6 pL lục lạp của một tế bào thịt lá lúa mạch chia cho 121 lục lạp; độ dẹt do Nhà Láp chọn), cắt bỏ nửa phía trước
    const AX = 3.1, AY = 1.18, AZ = 3.1, S = 2.9 / AX, gC = api.group(root); gC.scale.setScalar(S);
    // tế bào thịt lá bao quanh: que hai đầu tròn, thể tích 31,3 pL (lúa mạch, Winter và cs. 1993); lục lạp vẽ kĩ nằm sát màng ở đáy tế bào
    const R = 13, HC = (31300 - 4 / 3 * Math.PI * R ** 3) / (Math.PI * R * R), RC = R - 1.45, CX = -2.65, gCell = api.group(root, [CX, RC, 0]); gCell.visible = false;
    const VW = { chl: [[0.3, 2.2, sm ? 7.3 : 8.2], [0, sm ? 0 : -0.15, -0.55]], cell: [[CX, RC + 14, sm ? 96 : 104], [CX, RC - 1.5, 0]] };
    api.view({ pos: VW.chl[0], target: VW.chl[1], min: 1.2, max: 300 }); api.homeView(true); liveBar(api, 1e-6);
    // vỏ lục lạp: hai lớp màng
    const shell = (k, color) => { const m = api.mesh(new T.SphereGeometry(1, 56, 36, Math.PI, Math.PI), api.mat(color, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.7 }), [0, 0, 0], gC); m.scale.set(AX * k, AY * k, AZ * k); return m; };
    api.part(shell(1, 0x4D7C0F), { name: 'Màng ngoài của lục lạp', focus: false, text: 'Lục lạp được bao bằng hai lớp màng: màng ngoài và màng trong. Ở mặt cắt, em thấy khe hẹp giữa hai lớp màng này.' });
    { const inner = shell(0.955, 0xFFFFFF), g = inner.geometry, pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new T.Color();
      for (let i = 0; i < pos.count; i++) { const d = Math.min(1, Math.abs(pos.getZ(i))), b = 1 - 0.5 * Math.pow(d, 1.3); c.setHex(0x84CC16).multiplyScalar(b); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      g.setAttribute('color', new T.BufferAttribute(col, 3)); inner.material.vertexColors = true; inner.material.needsUpdate = true;
      api.part(inner, { name: 'Màng trong và chất nền (stroma)', focus: false, text: 'Mặt em vừa chạm là mặt trong của màng trong. Khoảng chứa dịch bao quanh các grana là chất nền (stroma): nơi chu trình Calvin dùng ATP và NADPH để tạo đường từ CO₂.' }); }
    { const sh = new T.Shape(); sh.absellipse(0, 0, AX, AY, 0, Math.PI * 2, false, 0); const ho = new T.Path(); ho.absellipse(0, 0, AX * 0.955, AY * 0.955, 0, Math.PI * 2, true, 0); sh.holes.push(ho);
      api.mesh(new T.ShapeGeometry(sh, 64), api.mat(0xECFCCB, { side: T.DoubleSide, roughness: 0.85 }), [0, 0, 0.002], gC).userData.noPick = true; }
    const rim = (k, color, r) => { const pts = []; for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a) * AX * k, Math.sin(a) * AY * k, 0)); } const m = api.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 192, r, 8, true), api.mat(color, { roughness: 0.6 }), [0, 0, 0], gC); m.userData.noPick = true; };
    rim(1, 0x365314, 0.032); rim(0.955, 0x3F6212, 0.026);
    // các chồng grana (mỗi đĩa là một thylakoid) và các phiến màng nối giữa chúng
    const grana = [], NG = sm ? 19 : 26, disc = new T.CylinderGeometry(1, 1, 1, 28), mDisc = api.mat(0x15803D, { roughness: 0.55 }), mTop = api.mat(0x22C55E, { roughness: 0.5 });
    let tries = 0; while (grana.length < NG && tries++ < 9000) { const x = (rnd() * 2 - 1) * (AX - 0.5), z = -rnd() * (AZ - 0.45) - 0.05, lim = Math.sqrt(Math.max(0, 1 - (x / (AX * 0.9)) ** 2 - (z / (AZ * 0.9)) ** 2)) * AY * 0.9; const r = 0.2 + rnd() * 0.1, n = 6 + Math.floor(rnd() * 8), h = n * 0.062;
      if (lim < h / 2 + 0.12) continue; if (grana.some(g => Math.hypot(g.x - x, g.z - z) < g.r + r + 0.15)) continue; const y0 = (rnd() * 2 - 1) * (lim - h / 2 - 0.08); grana.push({ x, z, r, n, y0: y0 - h / 2 }); }
    const nD = grana.reduce((a, g) => a + g.n, 0), discs = cloud(api, gC, nD, disc, mDisc); let di = 0; const o3 = new T.Object3D();
    grana.forEach(g => { for (let k = 0; k < g.n; k++) { o3.position.set(g.x, g.y0 + k * 0.062 + 0.023, g.z); o3.scale.set(g.r, 0.046, g.r); o3.updateMatrix(); discs.im.setMatrixAt(di++, o3.matrix); } }); discs.im.instanceMatrix.needsUpdate = true; discs.im.userData.noPick = false;
    api.part(discs.im, { name: 'Granum (số nhiều: grana)', focus: false, rows: [['Cấu tạo', 'nhiều thylakoid hình đĩa xếp chồng']], text: 'Mỗi đĩa là một thylakoid: một túi dẹt, màng của túi bao lấy xoang thylakoid. Diệp lục và các protein của chuỗi truyền electron nằm trong màng này, nên pha sáng diễn ra ở đây.' });
    const lam = []; grana.forEach((a, i) => grana.forEach((b, j) => { if (j <= i) return; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d > 1.2) return; const lo = Math.max(a.y0, b.y0), hi = Math.min(a.y0 + a.n * 0.062, b.y0 + b.n * 0.062); if (hi - lo < 0.1) return; const nL = Math.min(3, Math.floor((hi - lo) / 0.14)); for (let k = 0; k < nL; k++) lam.push({ a, b, d, y: lo + (k + 0.5) * (hi - lo) / nL }); }));
    const lams = cloud(api, gC, Math.max(1, lam.length), new T.BoxGeometry(1, 1, 1), api.mat(0x4ADE80, { roughness: 0.6 })); lam.forEach((l, i) => { o3.position.set((l.a.x + l.b.x) / 2, l.y, (l.a.z + l.b.z) / 2); o3.rotation.set(0, -Math.atan2(l.b.z - l.a.z, l.b.x - l.a.x), 0); o3.scale.set(Math.max(0.05, l.d - l.a.r * 0.6 - l.b.r * 0.6), 0.03, 0.17); o3.updateMatrix(); lams.im.setMatrixAt(i, o3.matrix); }); o3.rotation.set(0, 0, 0); lams.im.instanceMatrix.needsUpdate = true; if (!lam.length) lams.im.visible = false; lams.im.userData.noPick = false;
    api.part(lams.im, { name: 'Phiến màng nối các grana', focus: false, text: 'Các phiến màng thylakoid không xếp chồng, nối grana này với grana khác và tiếp xúc trực tiếp với chất nền. ATP synthase nằm ở phần màng này và ở mặt đầu của chồng grana (Hahn và cộng sự, 2018).' });
    // chồng grana gần người xem nhất: đánh dấu đĩa trên cùng
    const g0 = grana.slice().sort((a, b) => (b.z - Math.abs(b.x) * 0.25) - (a.z - Math.abs(a.x) * 0.25))[0], yTop = g0.y0 + g0.n * 0.062;
    const ring = api.mesh(new T.TorusGeometry(g0.r * 1.06, 0.022, 10, 48), api.mat(0xFACC15, { emissive: 0xEAB308, emissiveIntensity: 0.9 }), [g0.x, yTop - 0.012, g0.z], gC); ring.rotation.x = Math.PI / 2; ring.material.depthTest = false; ring.renderOrder = 20; ring.userData.noPick = true;
    api.mesh(new T.CylinderGeometry(g0.r, g0.r, 0.012, 28), mTop, [g0.x, yTop, g0.z], gC).userData.noPick = true;
    // ---------- tế bào thịt lá ----------
    const capsule = (r, h, color, op) => { const m = api.mesh(new T.CapsuleGeometry(r, h, 12, 44), api.mat(color, { opacity: op, side: T.DoubleSide, forceSinglePass: true, roughness: 0.7 }), [0, 0, 0], gCell); m.rotation.z = Math.PI / 2; m.material.depthWrite = false; return m; };
    const RV = 11.6, HV = (23000 - 4 / 3 * Math.PI * RV ** 3) / (Math.PI * RV * RV);
    api.part(capsule(RV, HV, 0x7DD3FC, 0.2), { name: 'Không bào trung tâm', focus: false, rows: [['Phần thể tích tế bào', '73% (lúa mạch)']], text: 'Không bào lớn ép tế bào chất thành một lớp mỏng sát màng. Lục lạp nằm trong lớp mỏng đó. Em xem kĩ tế bào này ở mô hình 2.\u20603.' });
    api.part(capsule(R + 0.5, HC, 0xA3D977, 0.2), { name: 'Thành tế bào', focus: false, text: 'Lớp ngoài cùng của tế bào thực vật, nằm ngoài màng sinh chất. Bề dày vẽ ở đây là hình minh hoạ.' });
    const spots = [], nrm = (p, n) => spots.push({ p, n });
    for (let k = 0; k < 8; k++) for (let j = 0; j < 11; j++) { const th = -Math.PI / 2 + (j + (k % 2 ? 0.5 : 0)) * Math.PI * 2 / 11, n = new T.Vector3(0, Math.sin(th), Math.cos(th)); nrm(new T.Vector3((k - 3.5) * 5.3, 0, 0).addScaledVector(n, RC), n); }
    [1, -1].forEach(sd => [[17, 9], [47, 6], [76, 2]].forEach((q, qi) => { const al = q[0] * Math.PI / 180; for (let j = 0; j < q[1]; j++) { const th = (j + (qi % 2 ? 0.5 : 0) + (sd > 0 ? 0 : 0.25)) * Math.PI * 2 / q[1], n = new T.Vector3(sd * Math.sin(al), Math.cos(al) * Math.sin(th), Math.cos(al) * Math.cos(th)); nrm(new T.Vector3(sd * HC / 2, 0, 0).addScaledVector(n, RC), n); } }));
    const nucN = new T.Vector3(0, Math.sin(0.75), Math.cos(0.75)), nucP = new T.Vector3(-13.25, 0, 0).addScaledVector(nucN, R - 3.5); let iNuc = 0, dN = 1e9, iMe = 0, dM = 1e9;
    spots.forEach((q, i) => { const a = q.p.distanceTo(nucP); if (a < dN) { dN = a; iNuc = i; } const b = q.p.distanceTo(new T.Vector3(-CX, -RC, 0)); if (b < dM) { dM = b; iMe = i; } });
    const lensAt = spots.filter((q, i) => i !== iNuc && i !== iMe), lens = new T.InstancedMesh(new T.SphereGeometry(1, 18, 12), api.mat(0x22A04B, { roughness: 0.6 }), lensAt.length), up = new T.Vector3(0, 1, 0);
    lensAt.forEach((q, i) => { o3.position.copy(q.p); o3.quaternion.setFromUnitVectors(up, q.n); o3.scale.set(2.9, 1.1, 2.9); o3.updateMatrix(); lens.setMatrixAt(i, o3.matrix); }); o3.quaternion.identity(); o3.scale.setScalar(1); lens.instanceMatrix.needsUpdate = true; lens.frustumCulled = false; gCell.add(lens);
    api.part(lens, { name: 'Lục lạp', focus: false, rows: [['Số lượng vẽ', (lensAt.length + 1) + ' cái'], ['Cỡ mỗi cái', '5,8 × 2,2 µm (số tính)']], text: 'Một tế bào thịt lá cây Arabidopsis có khoảng 121 lục lạp (Pyke & Leech, 1994). Lục lạp nằm trong lớp tế bào chất mỏng, sát màng sinh chất.' });
    api.part(api.mesh(new T.SphereGeometry(2.95, 24, 16), api.mat(0x8B5CF6, { roughness: 0.5 }), [nucP.x, nucP.y, nucP.z], gCell), { name: 'Nhân', focus: false, rows: [['Đường kính', '5,9 µm (số tính)']], text: 'Đường kính tính từ thể tích nhân của tế bào thịt lá lúa mạch (107 fL; Winter và cộng sự, 1993).' });
    const mark = api.mesh(new T.TorusGeometry(4.6, 0.32, 10, 56), api.mat(0xFACC15, { emissive: 0xEAB308, emissiveIntensity: 0.9 }), [0, 0, 0], root); mark.material.depthTest = false; mark.renderOrder = 20; mark.userData.noPick = true; mark.visible = false;
    api.onFrame((dt, time) => { ring.scale.setScalar(1 + 0.06 * Math.sin(time * 3)); if (mark.visible) mark.scale.setScalar(1 + 0.08 * Math.sin(time * 3)); });
    // ---------- nhãn: hai bộ, theo mức nhìn ----------
    const LC = [], LT = [], lb = (t, p, off, color, parent, set) => { const l = api.label(t, p, { parent, off, lead: true, color }); set.push(l); return l; };
    lb(tx('Màng thylakoid: nơi có chuỗi truyền electron (tab bên cạnh)', 'Màng thylakoid'), [g0.x, yTop, g0.z], [sm ? 0.5 : 0.1, 1.75, 0.3], '#A16207', gC, LC);
    lb(tx('Granum: một chồng thylakoid', 'Granum'), [g0.x + g0.r, g0.y0 + g0.n * 0.031, g0.z], [1.15, -0.95, 0.3], '#166534', gC, LC);
    lb('Màng ngoài', [-AX * 0.93, AY * 0.37, 0], [-0.15, 0.95, 0], '#365314', gC, LC); lb('Màng trong', [AX * 0.87, AY * 0.44, 0], [0.15, 0.85, 0], '#4D7C0F', gC, LC);
    lb(tx('Chất nền (stroma): nơi chu trình Calvin dùng ATP và NADPH', 'Chất nền (stroma)'), [-AX * 0.5, -AY * 0.5, -0.3], [0.6, -1.05, 0.3], '#0369A1', gC, LC);
    if (lam.length && !sm) { const l = lam.slice().sort((p, q) => (q.a.z + q.b.z) - (p.a.z + p.b.z))[0]; lb('Phiến màng nối các grana', [(l.a.x + l.b.x) / 2, l.y, (l.a.z + l.b.z) / 2], [1.0, 1.35, 0.3], '#15803D', gC, LC); }
    lb(tx('Lục lạp em vừa xem (đã cắt mở)', 'Lục lạp vừa xem'), [0, -1.0, 0], [6, -9.5, 0], '#A16207', root, LT);
    lb('Thành tế bào', [-14, R + 0.5, 0], [-6, 8, 0], '#3F6212', gCell, LT); lb('Không bào trung tâm', [8, 2, RV], [6, 15, 0], '#0369A1', gCell, LT);
    lb('Nhân', [nucP.x, nucP.y, nucP.z], [-12, -3, 0], '#6D28D9', gCell, LT); { const q = lensAt.slice().sort((a, b) => (b.p.z + b.p.y * 0.6 - Math.abs(b.p.x - 12) * 0.5) - (a.p.z + a.p.y * 0.6 - Math.abs(a.p.x - 12) * 0.5))[0]; lb(tx('Lục lạp: ' + (lensAt.length + 1) + ' cái', 'Lục lạp'), [q.p.x, q.p.y, q.p.z], [14, 12, 0], '#166534', gCell, LT); }
    const level = v => { const cell = v === 2; gCell.visible = cell; mark.visible = cell; LC.forEach(l => l.show(!cell)); LT.forEach(l => l.show(cell));
      const q = cell ? VW.cell : v === 1 ? [[(g0.x + 0.25) * S, (yTop + 0.55) * S, (g0.z + 1.9) * S], [g0.x * S, (g0.y0 + g0.n * 0.031) * S, g0.z * S]] : VW.chl; api.flyTo(new T.Vector3(q[0][0], q[0][1], q[0][2]), new T.Vector3(q[1][0], q[1][1], q[1][2]), 0.9); };
    LT.forEach(l => l.show(false));
    api.section('🍃 Pha sáng diễn ra ở đâu?');
    api.choices({ label: 'Nhìn ở mức nào?', items: [{ t: 'Tế bào thịt lá', v: 2 }, { t: 'Lục lạp', v: 0 }, { t: 'Một granum', v: 1 }], value: 0, onPick: level });
    api.note('<b>Từ ngoài vào trong:</b><br>lá → lớp thịt lá → <b>tế bào thịt lá</b> → <b>lục lạp</b> → granum → <b>màng thylakoid</b>.<br>Vòng vàng đang nhấp nháy đánh dấu một thylakoid. Đoạn màng em xem ở tab «Chuỗi electron» là một mẩu rất nhỏ của lớp màng đó.');
    api.note('<b>Lục lạp</b> có hai lớp màng bao ngoài. Bên trong là các <b>thylakoid</b>: những túi dẹt hình đĩa, màng của túi bao lấy <b>xoang thylakoid</b>. Nhiều thylakoid xếp chồng lên nhau thành <b>granum</b>. Phần dịch bao quanh các grana là <b>chất nền</b> (stroma). Diệp lục và các protein của chuỗi truyền electron nằm ngay trong màng thylakoid.');
    api.note('<b>Ra xa hơn.</b> Em bấm «Tế bào thịt lá»: lục lạp vừa xem chỉ là một trong khoảng 121 lục lạp nằm sát màng của tế bào, quanh một không bào lớn. Tế bào này thuộc lớp thịt lá, nơi quang hợp diễn ra. Khí khổng phần lớn nằm ở mặt dưới lá, mỗi khí khổng có hai tế bào bảo vệ.');
    api.note('<b>Hai giai đoạn, hai nơi.</b> Pha sáng diễn ra ở màng thylakoid: dùng ánh sáng và nước, tạo ATP, NADPH và nhả O₂. Chu trình Calvin diễn ra ở chất nền: dùng ATP và NADPH để tạo đường từ CO₂, rồi trả ADP, phosphate và NADP⁺ về cho pha sáng.');
    api.note('<b>Các phức hệ không rải đều.</b> Quang hệ II tập trung ở các chồng grana, còn ATP synthase nằm ở các phiến màng tiếp xúc với chất nền và ở mặt đầu của chồng grana (Hahn và cộng sự, 2018).');
    api.note('<b>Số đo và số tính.</b> Tế bào thịt lá vẽ theo số đo ở lá lúa mạch: thể tích 31,3 pL, không bào trung tâm chiếm 73% (Winter và cộng sự, 1993). Số lục lạp là số đếm ở cây Arabidopsis: khoảng 121 cái mỗi tế bào thịt lá (Pyke & Leech, 1994). Cỡ một lục lạp (5,8 × 2,2 µm) là <b>số tính</b>: thể tích lục lạp của tế bào lúa mạch (4,6 pL) chia cho 121. Thước tỉ lệ dựa trên các số này.');
    api.note('⚠️ Hình <b>minh hoạ</b>: hình thấu kính và độ dẹt của lục lạp; số grana, số thylakoid trong mỗi granum, vị trí các phiến nối; hình dạng tế bào (que hai đầu tròn có cùng thể tích với số đo), cách xếp các lục lạp, vị trí nhân, bề dày thành tế bào. Lục lạp được cắt bỏ nửa phía trước để nhìn vào trong.');
    K.source(api, 'Cấu tạo lá và lục lạp, hai giai đoạn của quang hợp: OpenStax Biology 2e, mục 8.1. Vị trí quang hệ II và ATP synthase: Hahn và cs. 2018, Science 360:eaat4318, doi:10.1126/science.aat4318. Thể tích tế bào thịt lá lúa mạch và các khoang: Winter, Robinson & Heldt 1993, Planta 191:180–190, doi:10.1007/BF00199748 (chỉ đọc tóm tắt). Số lục lạp trong tế bào thịt lá Arabidopsis (121 ở kiểu dại): Pyke & Leech 1994, Plant Physiol 104:201–207, doi:10.1104/pp.104.1.201 (chỉ đọc tóm tắt).');
    api.data(() => ({ title: 'Hai giai đoạn của quang hợp', sub: 'Theo OpenStax Biology 2e, mục 8.\u20601.', table: { head: ['', 'Pha sáng', 'Chu trình Calvin'], rows: [['Nơi diễn ra', 'màng thylakoid', 'chất nền (stroma)'], ['Dùng', 'ánh sáng, H₂O, ADP, phosphate, NADP⁺', 'CO₂, ATP, NADPH'], ['Tạo ra', 'O₂, ATP, NADPH', 'đường (G3P); trả lại ADP, phosphate, NADP⁺']] } }));
  }

  reg('TBM33', { title: 'Chuỗi truyền electron trên màng thylakoid', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng', tabs: [{ t: 'Chuỗi electron', v: 'chain' }, { t: 'Trong lục lạp', v: 'where' }],
    build(api, tab) { if (tab === 'where') tbm33where(api); else tbm33chain(api); } });

  // =====================================================================================================
  // «ẢNH THẬT», «THỬ TÀI» và 10 CÂU ÔN TẬP của các mô hình Khu 3 (Phòng mô hình Lab Tế bào học).
  // ẢNH: lấy từ Wikimedia Commons, giấy phép mở, nhúng bằng link (không lưu trên máy chủ của Nhà Láp).
  //   - «Neutrophil with anthrax copy.jpg»: tác giả Volker Brinkmann; nguồn: ảnh bìa PLoS Pathogens 1(3), tháng 11/2005; giấy phép CC BY 2.5 (trang mô tả ghi «All PLoS content released under CC-BY license»);
  //     mô tả của trang ảnh: bạch cầu trung tính đang nuốt vi khuẩn than (Bacillus anthracis), kính hiển vi điện tử quét Leo 1550, thước 5 µm. Đọc trang mô tả qua bản sao (link từ kết quả tìm kiếm) lúc 21:51 ngày 01/01/2027.
  //     Đã xem bằng mắt lúc 22:03 ngày 01/01/2027 (tải qua đúng đường link mà web dùng): một tế bào màu vàng, bề mặt nhiều nếp, trên nền xanh sẫm; bên trái là các que màu cam nối thành chuỗi; ở góc trên bên trái có một lớp màng mỏng
  //     của tế bào trùm lên đầu các que; vạch trắng (thước) ở góc dưới bên trái. Trang mô tả KHÔNG ghi ảnh được tô màu; câu «màu do tô thêm» trong lời chú là suy ra từ việc kính hiển vi điện tử quét không ghi màu.
  //   - «SEM blood cells.jpg»: Bruce Wetzel và Harry Schaefer (National Cancer Institute), tháng 2/1982; phạm vi công cộng; đã đọc trang mô tả và đã xem bằng mắt khi dùng cho mô hình 2.1 (19:22 ngày 01/01/2027).
  //   - «Plagiomnium affine laminazellen.jpeg»: Kristian Peters (Fabelfroh), 01/11/2006; GFDL 1.2 trở lên và CC BY-SA 3.0; đã đọc trang mô tả và đã xem bằng mắt khi dùng cho mô hình 2.3 (20:05 và 20:14 ngày 01/01/2027). Dùng lại cho mô hình 3.3.
  //   CÒN THIẾU (chưa mở được trang mô tả của tệp nên chưa dùng): ảnh tế bào thực vật co nguyên sinh (trong hạng mục «Plasmolysis» của Commons có vài ảnh vảy hành tím và lá lẻ bạn), ảnh hồng cầu phồng và hồng cầu teo,
  //   ảnh hiển vi điện tử của hố có áo clathrin, ảnh túi tiết đang xuất bào, ảnh hiển vi điện tử lát cắt lục lạp (chồng grana).
  // CÂU ÔN TẬP: q câu hỏi; o bốn phương án; a vị trí đáp án đúng (0 = A); e lời giải thích; h gợi ý khi chọn sai. Chỉ hỏi điều mô hình cho thấy; nguồn của nội dung ghi ở đầu mã từng mô hình.
  // =====================================================================================================
  const PD3 = 'Phạm vi công cộng', SA3K = ['CC BY-SA 3.\u20600', 'https://creativecommons.org/licenses/by-sa/3.0/deed.vi'], BY25 = ['CC BY 2.\u20605', 'https://creativecommons.org/licenses/by/2.5/'];
  const P3 = (f, t, by, lic, n, x) => Object.assign({ f, t, by, lic: Array.isArray(lic) ? lic[0] : lic, lu: Array.isArray(lic) ? lic[1] : '', n }, x || {});

  NL.PHOTOS = Object.assign(NL.PHOTOS || {}, {
    TBM31: [
      P3('SEM blood cells.jpg', 'Máu người bình thường dưới kính hiển vi điện tử quét: hồng cầu, vài bạch cầu và nhiều tiểu cầu nhỏ (theo mô tả của trang ảnh)', 'Bruce Wetzel và Harry Schaefer, National Cancer Institute', PD3,
        'Mô hình đang để dung dịch đẳng trương. Trong ảnh, hồng cầu bình thường là những đĩa tròn lõm ở giữa, giống hình hồng cầu của mô hình lúc này. Ảnh không có hồng cầu bị phồng hay bị teo: em bấm «Nhược trương» rồi «Ưu trương» ở mô hình để xem hai trạng thái đó.', { tab: 'osmo', pick: ['Đẳng trương'] })
    ],
    TBM32: [
      P3('Neutrophil with anthrax copy.jpg', 'Bạch cầu trung tính (màu vàng) đang nuốt trực khuẩn than <i>Bacillus anthracis</i> (các que màu cam), chụp bằng kính hiển vi điện tử quét; vạch trắng ở góc dưới bên trái là thước 5 µm', 'Volker Brinkmann (ảnh bìa tạp chí PLoS Pathogens, tháng 11/2005)', BY25,
        'Mô hình đang dừng ở bước «Vươn chân giả». Ở góc trên bên trái của ảnh, một lớp màng mỏng của bạch cầu đang trùm lên đầu các que vi khuẩn: thực bào đang diễn ra ở đó. Vi khuẩn trong ảnh là trực khuẩn than, các que nối thành chuỗi dài, khác loài với mô hình. Màu vàng và cam là màu tô thêm: kính hiển vi điện tử quét không ghi được màu.', { tab: 'phago', sl: ['Tua tới', 45] })
    ],
    TBM33: [
      P3('Plagiomnium affine laminazellen.jpeg', 'Tế bào phiến lá của rêu <i>Plagiomnium affine</i> dưới kính hiển vi quang học: mỗi hạt tròn màu xanh lục là một lục lạp', 'Kristian Peters', SA3K,
        'Mô hình đang ở tab «Trong lục lạp». Trong ảnh, mỗi ô nhiều cạnh là một tế bào, mỗi hạt tròn xanh lục bên trong là một lục lạp. Mô hình phóng to một hạt như thế rồi cắt mở ra. Màu xanh của hạt là màu của diệp lục nằm trong màng thylakoid.', { tab: 'where' })
    ]
  });

  NL.CHALLENGE = Object.assign(NL.CHALLENGE || {}, {
    TBM31: {
      spots: { tab: 'diff', items: [['Kênh nước', 'Nơi phần lớn phân tử nước đi qua màng'], ['Protein mang', 'Protein đổi hình dạng để đưa glucose qua màng'], ['Lớp kép', 'Nơi O₂ và CO₂ khuếch tán thẳng qua, không cần protein'], ['Tế bào chất', 'Phía bên trong của màng sinh chất'], ['Bên ngoài tế bào', 'Phía có dịch ngoại bào']] },
      steps: { t: 'Xếp sáu bước của một vòng bơm Na⁺/K⁺ theo thứ tự', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ lúc bơm đang mở về phía tế bào chất.', items: ['3 Na⁺ trong tế bào chất gắn vào bơm', 'ATP bị thuỷ phân, nhóm phosphate gắn vào bơm', 'Bơm mở ra ngoài, nhả 3 Na⁺', '2 K⁺ ở ngoài gắn vào, nhóm phosphate rời ra', 'Bơm quay lại mở về phía tế bào chất', 'Nhả 2 K⁺ vào tế bào chất'],
        done: 'Mỗi vòng tốn 1 ATP, đưa 3 Na⁺ ra ngoài và 2 K⁺ vào trong, đều ngược chiều nồng độ. Em xem lại ở tab «Bơm Na⁺/K⁺».' }
    },
    TBM32: {
      spots: { tab: 'phago', items: [['Bạch cầu trung tính', 'Tế bào làm nhiệm vụ nuốt vi khuẩn'], ['Nhân', 'Bào quan chia thành nhiều thuỳ'], ['Hạt', 'Nơi chứa sẵn lysozyme và các chất diệt khuẩn'], ['Vi khuẩn', 'Vật sắp bị nuốt, dài khoảng 2 µm']] },
      steps: { t: 'Xếp năm bước của thực bào theo thứ tự', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ bước đầu tiên.', items: ['Thụ thể trên màng bạch cầu gắn vào vi khuẩn', 'Sợi actin đẩy màng vươn ra thành chân giả', 'Hai mép màng khép kín, tạo thành phagosome', 'Bơm proton đưa H⁺ vào, túi bị acid hoá', 'Túi hoà với lysosome, vi khuẩn bị phân giải'],
        done: 'Từ lúc nhận ra tới lúc phân giải, vi khuẩn luôn nằm ngoài tế bào chất: lúc đầu ở ngoài màng, sau đó ở trong một túi màng. Em xem lại ở tab «Thực bào».' }
    },
    TBM33: {
      spots: { tab: 'chain', items: [['Quang hệ II', 'Phức hệ tách nước và nhả O₂'], ['Plastoquinone', 'Phân tử nhỏ chở electron đi trong màng'], ['Cytochrome b6f', 'Phức hệ đưa H⁺ từ chất nền vào xoang'], ['Plastocyanin', 'Protein nhỏ chở electron trong xoang thylakoid'], ['Quang hệ I ', 'Phức hệ đẩy electron sang ferredoxin'],
        ['Ferredoxin', 'Protein nhỏ nhận electron ở phía chất nền'], ['Enzyme FNR', 'Enzyme biến NADP⁺ thành NADPH'], ['ATP synthase', 'Nơi H⁺ chảy về chất nền và ATP được tạo ra'], ['Xoang thylakoid', 'Khoang tích tụ H⁺'], ['Chất nền', 'Phía có ATP và NADPH được tạo ra']] },
      steps: { t: 'Xếp sáu chặng trên đường đi của electron theo thứ tự', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ lúc ánh sáng chiếu tới.', items: ['Anten của quang hệ II bắt photon', 'Nước bị tách, electron bù cho P680', 'Plastoquinone chở electron tới cytochrome b6f', 'Plastocyanin chở electron tới quang hệ I', 'Quang hệ I bắt photon, đẩy electron sang ferredoxin', 'Enzyme FNR biến NADP⁺ thành NADPH'],
        done: 'Trên đường electron đi, H⁺ được đưa vào xoang thylakoid. H⁺ chảy về chất nền qua ATP synthase thì tạo ra ATP. Em xem lại ở tab «Chuỗi electron».' }
    }
  });

  NL.QUIZ = Object.assign(NL.QUIZ || {}, {
    TBM31: [
      { q: 'Vì sao O₂ và CO₂ đi thẳng qua lớp kép phospholipid mà không cần protein?', o: ['Vì chúng là ion mang điện tích', 'Vì chúng được ATP đẩy qua màng', 'Vì chúng nhỏ và không phân cực', 'Vì chúng gắn được vào GLUT1'], a: 2,
        e: 'O₂ và CO₂ là phân tử nhỏ, không phân cực nên tan được trong lõi kị nước của lớp kép và khuếch tán thẳng qua. Cách này không cần protein và không tốn năng lượng.', h: 'Lõi của lớp kép phospholipid kị nước. Chất nào dễ tan trong đó?' },
      { q: 'Phần lớn phân tử nước đi qua màng sinh chất bằng lối nào?', o: ['Qua bơm Na⁺/K⁺', 'Qua kênh nước aquaporin', 'Qua protein mang GLUT1', 'Qua lõi kị nước của lớp kép'], a: 1,
        e: 'Nước là phân tử phân cực nên chỉ khuếch tán qua lớp kép rất chậm. Phần lớn nước đi qua kênh aquaporin: mỗi lỗ của aquaporin-1 cho qua khoảng 2 tỉ phân tử nước mỗi giây.', h: 'Em chọn «Nước» ở tab «Khuếch tán» rồi xem nước qua màng ở đâu nhiều nhất.' },
      { q: 'Protein mang GLUT1 đưa glucose qua màng bằng cách nào?', o: ['Mở một lỗ thông suốt cho glucose chảy qua', 'Dùng ATP đẩy glucose ngược chiều nồng độ', 'Bọc glucose vào một túi màng rồi đưa vào', 'Gắn glucose, đổi hình dạng rồi nhả ở bên kia'], a: 3,
        e: 'Glucose gắn vào GLUT1; protein đổi hình dạng, mở sang phía bên kia màng rồi nhả glucose ra. Glucose vẫn đi từ nơi nồng độ cao sang nơi nồng độ thấp nên tế bào không tốn năng lượng.', h: 'GLUT1 là protein mang, không phải protein kênh.' },
      { q: 'Khi glucose bên ngoài tế bào đã rất nhiều, vì sao thêm glucose nữa thì tốc độ glucose qua màng không tăng?', o: ['Vì mọi protein mang đều đang bận', 'Vì tế bào đã dùng hết ATP', 'Vì glucose làm lớp kép dày lên', 'Vì kênh nước bị glucose bịt kín'], a: 0,
        e: 'Số protein mang trên màng có hạn. Khi protein nào cũng đang chở glucose thì thêm glucose cũng không qua nhanh hơn được. Hiện tượng này gọi là sự bão hoà.', h: 'Số protein mang GLUT1 trên màng có hạn.' },
      { q: 'Mỗi vòng hoạt động, bơm Na⁺/K⁺ thuỷ phân 1 ATP và vận chuyển những ion nào?', o: ['2 Na⁺ ra ngoài, 3 K⁺ vào trong', '3 Na⁺ vào trong, 2 K⁺ ra ngoài', '3 Na⁺ ra ngoài, 2 K⁺ vào trong', '3 Na⁺ ra ngoài, 3 K⁺ vào trong'], a: 2,
        e: 'Mỗi vòng bơm dùng 1 ATP, đưa 3 Na⁺ ra ngoài và 2 K⁺ vào trong. Ra 3 điện tích dương mà vào chỉ 2, nên mỗi vòng bên trong tế bào âm thêm một chút.', h: 'Em bấm «Chạy một vòng bơm» rồi đếm số ion mỗi loại.' },
      { q: 'Vì sao bơm Na⁺/K⁺ phải dùng ATP còn kênh nước aquaporin thì không?', o: ['Vì ion Na⁺ nặng hơn phân tử nước', 'Vì bơm đưa ion đi ngược chiều nồng độ', 'Vì bơm nằm ở mặt ngoài của màng', 'Vì kênh nước chỉ mở khi có ánh sáng'], a: 1,
        e: 'Bơm đưa Na⁺ ra nơi đã nhiều Na⁺ và đưa K⁺ vào nơi đã nhiều K⁺, tức là ngược chiều nồng độ, nên phải tốn năng lượng từ ATP. Nước qua aquaporin đi theo chiều nồng độ nên không tốn năng lượng.', h: 'So chiều đi của ion với mức chênh lệch nồng độ hai bên màng.' },
      { q: 'Khi tế bào hết ATP, bơm Na⁺/K⁺ và sự khuếch tán của O₂ qua màng thay đổi thế nào?', o: ['Cả hai đều dừng lại', 'Cả hai đều nhanh lên', 'Bơm vẫn chạy, O₂ ngừng khuếch tán', 'Bơm dừng, O₂ vẫn khuếch tán'], a: 3,
        e: 'Bơm Na⁺/K⁺ là vận chuyển chủ động nên không có ATP thì dừng. Khuếch tán của O₂ là vận chuyển thụ động, không dùng ATP, nên vẫn diễn ra.', h: 'Lối nào tốn năng lượng, lối nào không?' },
      { q: 'Đặt hồng cầu người vào dung dịch nhược trương thì hồng cầu thay đổi thế nào?', o: ['Phồng lên và có thể vỡ', 'Co lại và nhăn nheo', 'Giữ nguyên hình đĩa lõm', 'Màng tách khỏi thành tế bào'], a: 0,
        e: 'Dung dịch nhược trương có nồng độ chất tan thấp hơn trong tế bào nên nước đi vào hồng cầu. Hồng cầu không có thành tế bào nên phồng lên và có thể vỡ.', h: 'Nước đi từ nơi ít chất tan sang nơi nhiều chất tan.' },
      { q: 'Vì sao tế bào thực vật đặt trong dung dịch nhược trương không vỡ như hồng cầu?', o: ['Vì nước không vào được tế bào thực vật', 'Vì thành tế bào cứng bao ngoài giữ lại', 'Vì tế bào thực vật không có màng sinh chất', 'Vì không bào đẩy hết nước ra ngoài'], a: 1,
        e: 'Nước vẫn đi vào tế bào thực vật và làm tế bào trương lên. Màng sinh chất ép vào thành tế bào cứng ở bên ngoài, thành tế bào giữ cho tế bào không vỡ.', h: 'Tế bào thực vật có một lớp bao ngoài mà hồng cầu không có.' },
      { q: 'Trong dung dịch ưu trương, màng sinh chất của tế bào thực vật tách khỏi thành tế bào. Hiện tượng đó gọi là gì?', o: ['Trương nước', 'Thực bào', 'Co nguyên sinh', 'Phản co nguyên sinh'], a: 2,
        e: 'Dung dịch ưu trương có nồng độ chất tan cao hơn trong tế bào nên nước đi ra. Phần bên trong co lại, màng sinh chất tách khỏi thành tế bào: đó là co nguyên sinh. Cây bị như vậy thì héo.', h: 'Em bấm «Ưu trương» ở tab «Thẩm thấu» và đọc nhãn phía trên tế bào thực vật.' }
    ],
    TBM32: [
      { q: 'Thực bào là cách tế bào đưa vào trong những vật nào?', o: ['Các ion như Na⁺ và K⁺', 'Các phân tử O₂ và CO₂', 'Hạt lớn như vi khuẩn, mảnh tế bào', 'Các phân tử nhỏ tan trong dịch ngoại bào'], a: 2,
        e: 'Thực bào là cách tế bào nuốt những hạt lớn hơn 0,5 µm như vi khuẩn hay mảnh tế bào chết. Ion và khí qua màng bằng những lối khác (xem mô hình 3.\u20601); các phân tử nhỏ tan trong dịch ngoại bào vào tế bào bằng ẩm bào.', h: 'Chữ «thực» nghĩa là ăn: tế bào «ăn» cái gì?' },
      { q: 'Trong thực bào, cấu trúc nào đẩy màng bạch cầu nhô ra thành chân giả ôm lấy vi khuẩn?', o: ['Sợi actin', 'Ribosome', 'Lysosome', 'Nhân tế bào'], a: 0,
        e: 'Sợi actin trùng hợp ở ngay dưới màng, đẩy màng nhô ra thành chân giả bọc quanh vi khuẩn (theo bài tổng quan của Uribe-Querol & Rosales, 2020).', h: 'Em tua tới bước «Vươn chân giả» và đọc nhãn.' },
      { q: 'Sau khi hai mép chân giả khép kín, túi màng chứa vi khuẩn ở trong tế bào có tên là gì?', o: ['Lysosome', 'Phagosome', 'Ribosome', 'Peroxisome'], a: 1,
        e: 'Hai mép màng hoà vào nhau, vi khuẩn nằm gọn trong một túi màng gọi là phagosome. Sau đó phagosome mới hoà với lysosome.', h: 'Tên túi bắt đầu bằng «phago», nghĩa là ăn.' },
      { q: 'Sau khi phagosome hoà với lysosome, môi trường bên trong túi có độ pH thế nào?', o: ['Kiềm mạnh, pH khoảng 10', 'Trung tính, pH đúng bằng 7', 'Kiềm nhẹ, pH khoảng 8', 'Acid, pH thấp tới 4,5'], a: 3,
        e: 'Bơm proton đưa H⁺ vào túi làm pH giảm còn 5,5–6,0. Khi túi hoà với lysosome thành phagolysosome, pH thấp tới 4,5. Môi trường acid cùng enzyme và chất oxi hoá phân giải vi khuẩn.', h: 'Bơm proton đưa ion H⁺ vào trong túi.' },
      { q: 'Nhập bào nhờ thụ thể khác ẩm bào ở điểm nào?', o: ['Không cần tới màng sinh chất', 'Đưa chất từ trong tế bào ra ngoài', 'Chỉ lấy chất gắn được vào thụ thể', 'Chỉ xảy ra ở tế bào thực vật'], a: 2,
        e: 'Ẩm bào lấy cả giọt dịch ngoại bào, trong đó có gì thì lấy nấy. Nhập bào nhờ thụ thể chỉ gom đúng chất mà thụ thể trên màng gắn được, ví dụ hạt LDL.', h: 'So tab «Ẩm bào» với tab «Nhờ thụ thể».' },
      { q: 'Trong nhập bào nhờ thụ thể, lớp áo bọc quanh túi ở phía tế bào chất được ráp từ chất nào?', o: ['Actin', 'Hemoglobin', 'Cellulose', 'Clathrin'], a: 3,
        e: 'Các phân tử protein clathrin ba chân (triskelion) ráp lại thành một lớp áo dạng lồng ở mặt trong của màng. Lồng trong mô hình gồm 36 triskelion.', h: 'Em xem nhãn ở tab «Nhờ thụ thể» khi màng lõm xuống.' },
      { q: 'Khi thụ thể LDL trên màng tế bào bị hỏng, các hạt LDL trong máu sẽ ra sao?', o: ['Vẫn vào tế bào như bình thường', 'Không vào được tế bào, tích lại trong máu', 'Tự khuếch tán thẳng qua lớp kép phospholipid', 'Được tế bào đẩy ra bằng xuất bào'], a: 1,
        e: 'Không có thụ thể giữ lại thì hạt LDL không được đưa vào tế bào và tích lại trong máu. Đó là nguyên nhân của bệnh tăng cholesterol máu gia đình.', h: 'Em bật công tắc «Thụ thể LDL bị hỏng» rồi bấm «Chạy».' },
      { q: 'Sau khi túi có áo clathrin tách khỏi màng sinh chất, lớp áo clathrin sẽ ra sao?', o: ['Tháo khỏi túi và được dùng lại', 'Theo túi hoà vào màng nhân', 'Được tiết ra ngoài tế bào', 'Biến thành màng của túi'], a: 0,
        e: 'Sau khi túi tách khỏi màng, áo clathrin tháo ra; các triskelion được dùng lại để ráp áo cho túi khác. Túi không còn áo đi tiếp vào trong tế bào.', h: 'Em tua tới bước 4 ở tab «Nhờ thụ thể».' },
      { q: 'Trong xuất bào, sau khi chất trong túi được đẩy ra ngoài thì màng của túi sẽ ra sao?', o: ['Bị đẩy ra ngoài theo chất tiết', 'Tan hết vào tế bào chất', 'Quay về bọc lấy nhân tế bào', 'Thành một phần của màng sinh chất'], a: 3,
        e: 'Màng túi hoà vào màng sinh chất rồi dàn ra, trở thành một phần của màng sinh chất. Vì vậy mỗi túi xuất bào làm màng sinh chất thêm một mảnh.', h: 'Em xem dòng «Diện tích mảng màng này» ở tab «Xuất bào».' },
      { q: 'Nếu một tế bào nhập bào liên tục mà không có túi nào xuất bào trả màng lại, diện tích màng sinh chất thay đổi thế nào?', o: ['Tăng dần', 'Giảm dần', 'Không thay đổi', 'Tăng rồi giảm'], a: 1,
        e: 'Mỗi túi nhập bào tách ra mang theo một mảnh màng, nên màng sinh chất bớt dần. Tế bào giữ được diện tích màng là nhờ xuất bào trả màng lại.', h: 'Em bấm «Nhập bào một túi» vài lần và xem con số diện tích.' }
    ],
    TBM33: [
      { q: 'Pha sáng của quang hợp diễn ra ở đâu trong lục lạp?', o: ['Ở màng ngoài của lục lạp', 'Ở chất nền (stroma)', 'Ở màng thylakoid', 'Ở khoảng giữa hai màng bao'], a: 2,
        e: 'Diệp lục và các protein của chuỗi truyền electron nằm trong màng thylakoid, nên pha sáng diễn ra ở đó. Chất nền là nơi diễn ra chu trình Calvin.', h: 'Em mở tab «Trong lục lạp» và tìm vòng vàng nhấp nháy.' },
      { q: 'Trong pha sáng, electron đi qua ba phức hệ lớn trên màng thylakoid theo thứ tự nào?', o: ['Quang hệ II → cytochrome b6f → quang hệ I', 'Quang hệ I → cytochrome b6f → quang hệ II', 'Cytochrome b6f → quang hệ II → quang hệ I', 'Quang hệ II → quang hệ I → cytochrome b6f'], a: 0,
        e: 'Electron rời quang hệ II, được plastoquinone chở tới cytochrome b6f, rồi được plastocyanin chở tới quang hệ I. Tên gọi I và II không phải là thứ tự electron đi qua.', h: 'Em bắn photon vào quang hệ II và theo hạt electron.' },
      { q: 'Ở quang hệ II, electron bù cho diệp lục P680 được lấy từ chất nào?', o: ['CO₂', 'H₂O', 'NADPH', 'Glucose'], a: 1,
        e: 'Khi P680 mất electron, cụm mangan ở phía xoang lấy electron từ nước để bù vào. Nước bị tách thành O₂ và H⁺.', h: 'Em tìm nhãn «Nơi tách nước» ở quang hệ II.' },
      { q: 'Tách 2 phân tử H₂O ở quang hệ II thì thu được những gì?', o: ['2 O₂, 2 H⁺ và 2 electron', '1 CO₂, 4 H⁺ và 4 electron', '1 O₂, 2 H⁺ và 2 electron', '1 O₂, 4 H⁺ và 4 electron'], a: 3,
        e: 'Cụm mangan giữ 2 phân tử nước, lấy đi 4 electron, tạo ra 1 phân tử O₂ và 4 H⁺. Vì vậy cần 4 photon ở quang hệ II mới có 1 O₂.', h: 'Em bắn 4 photon vào quang hệ II rồi xem dòng «Nước đã tách».' },
      { q: 'Phân tử nào chở electron đi trong màng từ quang hệ II tới cytochrome b6f?', o: ['Plastocyanin', 'Ferredoxin', 'Plastoquinone', 'NADPH'], a: 2,
        e: 'Plastoquinone là phân tử nhỏ tan trong màng. Nó nhận 2 electron ở quang hệ II cùng 2 H⁺ của chất nền rồi đi trong màng tới cytochrome b6f.', h: 'Phân tử này đi ngay trong lớp màng, không ra xoang hay chất nền.' },
      { q: 'Protein nào chở electron trong xoang thylakoid từ cytochrome b6f tới quang hệ I?', o: ['Plastocyanin', 'Plastoquinone', 'Ferredoxin', 'ATP synthase'], a: 0,
        e: 'Plastocyanin là protein nhỏ có đồng, bơi trong xoang thylakoid. Nó nhận electron ở cytochrome b6f và trao cho P700 của quang hệ I.', h: 'Em tìm protein nhỏ màu xanh lam ở phía dưới màng.' },
      { q: 'Trong pha sáng, ion H⁺ tích lại nhiều ở đâu?', o: ['Ở chất nền của lục lạp', 'Trong xoang thylakoid', 'Ở bên ngoài lục lạp', 'Trong nhân tế bào'], a: 1,
        e: 'Nước bị tách ở phía xoang và cytochrome b6f đưa H⁺ từ chất nền vào xoang, nên H⁺ tích lại trong xoang thylakoid. Độ pH trong xoang thấp hơn ở chất nền hơn 3 đơn vị.', h: 'Em xem các chấm đỏ hồng hiện ra ở phía nào của màng.' },
      { q: 'Enzyme FNR dùng electron do ferredoxin mang tới để tạo ra chất nào?', o: ['ATP', 'O₂', 'Glucose', 'NADPH'], a: 3,
        e: 'FNR nhận 2 electron từ hai phân tử ferredoxin và biến NADP⁺ thành NADPH ở phía chất nền. NADPH sau đó được dùng trong chu trình Calvin.', h: 'Cần 2 electron cho mỗi phân tử chất này.' },
      { q: 'ATP synthase của lục lạp lấy năng lượng trực tiếp từ đâu để tạo ATP?', o: ['Từ photon chiếu thẳng vào enzyme', 'Từ dòng H⁺ chảy từ xoang về chất nền', 'Từ electron chạy qua enzyme', 'Từ nhiệt toả ra ở quang hệ I'], a: 1,
        e: 'H⁺ tích trong xoang chảy về chất nền qua ATP synthase, làm rotor quay và enzyme gắn phosphate vào ADP thành ATP. Ánh sáng chỉ gián tiếp tạo ra mức chênh lệch H⁺ đó.', h: 'Em nhìn gần ATP synthase khi các chấm H⁺ đi qua.' },
      { q: 'Trong dòng electron không vòng, vì sao quang hệ I ngừng chạy khi quang hệ II ngừng hoạt động?', o: ['Vì quang hệ I không có diệp lục', 'Vì quang hệ I cần O₂ để hoạt động', 'Vì không còn electron mới bù cho P700', 'Vì quang hệ I nằm ngoài màng thylakoid'], a: 2,
        e: 'Mỗi lần quang hệ I đẩy một electron sang ferredoxin, P700 cần một electron mới do plastocyanin mang tới. Electron đó bắt nguồn từ nước ở quang hệ II, nên quang hệ II ngừng thì cả chuỗi tắc. Lục lạp còn có dòng electron vòng quanh quang hệ I, chỉ tạo ATP; mô hình không vẽ dòng đó.', h: 'Em chỉ bắn photon vào quang hệ I vài lần và đọc dòng thông báo.' }
    ]
  });
})();
