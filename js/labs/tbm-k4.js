// Phòng mô hình Lab Tế bào học · Khu 4 «Thông tin tế bào, chu kì tế bào và phân bào»
//   TBM41 · 4.1 Thông tin giữa các tế bào
//   TBM42 · 4.2 Chu kì tế bào, điểm kiểm soát và ung thư
//   TBM43 · 4.3 Nguyên phân
//   TBM44 · 4.4 Giảm phân
// Gói này chỉ nạp khi học sinh mở một trong các mô hình trên (js/labs/manifest.js). Hình do Nhà Láp tự dựng bằng mã; protein vẽ theo toạ độ thật lấy từ RCSB PDB.
// Nguồn của từng con số ghi ngay tại chỗ dùng và ghi đầy đủ trong sổ nguồn của Project («Nguồn tham khảo Nhà Láp – Phòng mô hình Lab Tế bào học – Khu 4»).
// LƯU Ý KHI VIẾT CHỮ: web tự đổi «chữ số.chữ số» thành dấu phẩy thập phân (js/vn.js). Số hàng nghìn và mã tham chiếu (mục 5.2, mô hình 2.4) phải chèn \u2060 sau dấu chấm.
(function () {
  'use strict';
  const M = NL.mhKit, K = M.K;
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };   // 0 → 1 mượt khi x đi từ a tới b
  const clamp = (x, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const vn = (v, d) => M.vn(v, d);   // số viết kiểu Việt: dấu phẩy thập phân
  const small = api => (api.el.clientHeight || 600) < 500;
  // đăng kí mô hình của Khu 4: nhãn không được đè lên thanh tiêu đề, hàng tab và hàng nút ở mép dưới
  const reg = (id, def) => { const b = def.build; def.build = function (api, tab) { ['.m3d-title', '.m3d-tabs'].forEach(q => { const e = api.el.querySelector(q); if (e) api.keepOut(e); }); const tl = api.el.querySelector('.m3d-tools'); if (tl) api.keepOut(tl, true); /* nhãn tránh cả hàng nút ở mép dưới (đẩy lên) */ return b.call(def, api, tab); }; M.register(id, def); };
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
    const t0 = performance.now();
    // khi dòng thông báo đổi (học sinh đã bắt đầu thao tác) thì tắt bong bóng hướng dẫn của khung, để hai ô không đè nhau
    return { el, set(h) { if (el._h !== h) { if (el._h && performance.now() - t0 > 1200) { const hn = document.querySelector('#m3d .m3d-hint'); if (hn) hn.classList.add('gone'); } el._h = h; el.innerHTML = h; } } };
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

  // ---------- hệ chuyển động nhỏ dùng chung cho các mô hình Khu 4 ----------
  // move(obj, [Vector3…], số giây, xong): đưa vật đi dọc đường gấp khúc với tốc độ đều; after(số giây, hàm): hẹn giờ; tick(dt): gọi mỗi khung hình
  function runner() {
    const jobs = [], timers = [];
    return {
      move(obj, pts, dur, done) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); obj.visible = true; obj.position.copy(pts[0]); jobs.push({ obj, pts, L, dur, t: 0, done }); },
      after(t, fn) { timers.push({ t, fn }); },
      tick(dt) {
        for (let i = timers.length - 1; i >= 0; i--) { const q = timers[i]; q.t -= dt; if (q.t <= 0) { timers.splice(i, 1); q.fn(); } }
        for (let i = jobs.length - 1; i >= 0; i--) { const j = jobs[i]; j.t += dt; const u = clamp(j.t / j.dur), s = u * j.L[j.L.length - 1]; let k = 1; while (k < j.L.length - 1 && j.L[k] < s) k++; const a = j.L[k - 1], b = j.L[k], f = b > a ? (s - a) / (b - a) : 1; j.obj.position.lerpVectors(j.pts[k - 1], j.pts[k], f); if (u >= 1) { jobs.splice(i, 1); if (j.done) j.done(); } }
      },
      clear() { jobs.length = 0; timers.length = 0; }, busy() { return jobs.length + timers.length > 0; }
    };
  }
  // ống đi qua các điểm (Vector3), chia theo từng đoạn [đầu, cuối): trả về MỘT hình đã gộp (để đổi hình theo từng khung khi protein chuyển dạng)
  function tubeGeo(api, P, segs, r, o = {}) {
    const T = api.T, geos = [];
    segs.forEach(s => { const pts = P.slice(s[0], s[1]); if (pts.length < 2) return; geos.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'centripetal'), Math.max(2, Math.round((pts.length - 1) * (o.sub || 1.4))), r, o.rad || 5, false)); });
    return geos.length ? M.mergeGeos(api, geos) : null;
  }
  // danh sách điểm [[x, y, z]…] tính bằng Å (số nguyên) → Vector3 tính bằng nm
  const V4 = (T, a) => a.map(p => new T.Vector3(p[0] * 0.1, p[1] * 0.1, p[2] * 0.1));
  // chạm vào một vật thì hiện thẻ chú thích; vật nằm ở nửa trái thì thẻ dời sang phải để không che chính vật đó (tự trả về chỗ cũ khi thẻ đóng)
  const cardAt = (api, right) => () => { const sm = small(api), c = api.el.querySelector('.m3d-info'), sd = api.el.querySelector('.m3d-side'); if (!c) return; c.style.left = ''; c.style.maxHeight = sm ? 'calc(100% - 162px)' : '';
    if (right) { const r0 = api.el.getBoundingClientRect(), edge = sd && !api.el.classList.contains('side-off') ? sd.getBoundingClientRect().left - r0.left : r0.width; c.style.left = Math.max(12, edge - c.offsetWidth - 12) + 'px'; }
    if (!right && !sm) return; const mo = new MutationObserver(() => { if (c.classList.contains('hidden')) { c.style.left = ''; c.style.maxHeight = ''; mo.disconnect(); } }); mo.observe(c, { attributes: true, attributeFilter: ['class'] }); };
  // ---------- màng sinh chất dựng bằng từng phân tử lipid, chia nửa sau (z ≤ ZC) và nửa trước; chừa chỗ cho protein ----------
  // o: { XL, XR, ZB, ZF, ZC, keep: [[x, z, r]…] (vòng tròn để trống), lanes: [[x0, x1, z0, z1]…] (dải để trống), plugs: [[x, z, r]…] (vòng tròn lúc đầu có lipid, về sau nhường chỗ cho protein), seed }
  // Đuôi lipid chỉ vẽ ở hàng ngoài cùng và quanh chỗ trống (phía trong không ai nhìn thấy). Trả về { back, front, plugs: [{ show(v) }] }.
  function membrane4(api, root, o) {
    const T = api.T, HY = MEM.HY, DX = MEM.DX, DZ = DX * 0.866, rnd = api.rand(o.seed || 41), back = api.group(root), front = api.group(root);
    const inC = (x, z, c) => (x - c[0]) * (x - c[0]) + (z - c[1]) * (z - c[1]) < c[2] * c[2], keep = o.keep || [], lanes = o.lanes || [], plugs = o.plugs || [];
    const inBox = (x, z) => x >= o.XL && x <= o.XR && z >= -o.ZB && z <= o.ZF;
    const free = (x, z) => inBox(x, z) && !keep.some(c => inC(x, z, c)) && !lanes.some(l => x > l[0] && x < l[1] && z > l[2] && z < l[3]);
    const plugOf = (x, z) => plugs.findIndex(c => inC(x, z, c));
    const B = [], F = [], PB = plugs.map(() => []), PF = plugs.map(() => []);
    for (let j = 0; -o.ZB + (j + 0.5) * DZ < o.ZF; j++) for (let i = 0; o.XL + (i + 0.75) * DX < o.XR; i++) {
      const x = o.XL + (i + 0.5 + (j % 2 ? 0.25 : -0.25)) * DX, z = -o.ZB + (j + 0.5) * DZ; if (!free(x, z)) continue;
      const isB = z <= o.ZC, k = plugOf(x, z);
      const edge = q => !free(q[0], q[1]) || plugOf(q[0], q[1]) >= 0, rim = k >= 0 || [[x - DX, z], [x + DX, z], [x, z - DZ], [x, z + DZ]].some(edge) || (isB && z + DZ > o.ZC) || (!isB && z - DZ <= o.ZC);
      (k >= 0 ? (isB ? PB[k] : PF[k]) : (isB ? B : F)).push([x, z, rim]);
    }
    const cyl = (len, r) => { const c = new T.CylinderGeometry(r, r, len, 4, 1, true); c.translate(0, -len / 2, 0); return c; };
    const tailG = (() => { const a1 = cyl(1.7, 0.085); a1.translate(-0.15, -0.3, 0); const b1 = cyl(0.9, 0.085); b1.translate(0.15, -0.3, 0); const b2 = cyl(0.85, 0.085); b2.rotateZ(Math.PI / 6); b2.translate(0.15, -1.2, 0); return M.mergeGeos(api, [a1, b1, b2]); })();
    const headG = new T.IcosahedronGeometry(0.4, 0), o3 = new T.Object3D(), mH = [api.mat(0x3B82F6, { roughness: 0.45 }), api.mat(0x60A5FA, { roughness: 0.45 })], mT = api.mat(0xFDE9A8, { roughness: 0.7 });
    const lay = (sites, parent) => { const g = api.group(parent); if (!sites.length) return g;
      [1, -1].forEach((sd, si) => { const nT = sites.filter(q => q[2]).length, heads = new T.InstancedMesh(headG, mH[si], sites.length), tails = new T.InstancedMesh(tailG, mT, Math.max(1, nT)); let kt = 0;
        sites.forEach((q, k) => { o3.position.set(q[0], sd * HY, q[1]); o3.rotation.set(sd > 0 ? 0 : Math.PI, rnd() * 6.283, 0); o3.updateMatrix(); heads.setMatrixAt(k, o3.matrix); if (q[2]) tails.setMatrixAt(kt++, o3.matrix); });
        tails.count = nT; [heads, tails].forEach(m => { m.instanceMatrix.needsUpdate = true; m.userData.noPick = true; m.frustumCulled = false; g.add(m); }); });
      return g; };
    lay(B, back); lay(F, front);
    const P = plugs.map((c, k) => { const gb = lay(PB[k], back), gf = lay(PF[k], front); return { show(v) { gb.visible = gf.visible = v; } }; });
    return { back, front, plugs: P, n: B.length + F.length };
  }

  // =====================================================================================================
  // TBM41 · 4.1 Thông tin giữa các tế bào
  // Vật thật: tế bào β của tuyến tuỵ tiết insulin vào máu, một tế bào cơ xương ở xa nhận tín hiệu (tab «Tín hiệu tới đích»); thụ thể insulin trên màng tế bào cơ và chuỗi truyền tin bên trong (tab «Ở tế bào đích»).
  // Nguồn đã đọc (chi tiết ở sổ nguồn Khu 4):
  //   · Ba giai đoạn tiếp nhận – truyền tin – đáp ứng; bốn kiểu truyền tin (nội tiết, cận tiết, qua synapse, nối trực tiếp qua cầu nối khe); thụ thể đặc hiệu: OpenStax Biology for AP Courses 2e, mục 9.1.
  //   · Khuếch đại (một thụ thể gắn enzyme hoạt hoá được nhiều bản của thành phần kế tiếp), kinase gắn phosphate vào tyrosine, phosphatase gỡ phosphate: OpenStax Biology 2e, mục 9.2.
  //   · Tế bào β tiết insulin khi đường máu tăng, ngừng khi đường máu hạ; đích chính là tế bào cơ xương và tế bào mỡ; túi chứa protein vận chuyển glucose ra màng; kháng insulin ở đái tháo đường type 2: OpenStax Anatomy & Physiology 2e, mục 17.9.
  //   · Thụ thể insulin là cặp đôi bền sẵn; chưa có insulin: hình chữ V úp ngược, hai chân cách nhau khoảng 120 Å; có insulin: hình chữ T, còn khoảng 40 Å; hai vùng kinase gắn phosphate cho nhau: Uchikawa và cs. 2019, eLife 8:e48630 (đọc toàn văn phần mở đầu và kết quả về hình dạng).
  //   · Ở nồng độ sinh lí một insulin hoạt hoá một thụ thể; chuỗi IRS → PI3K → PIP3 → AKT; ở tế bào cơ: túi GLUT4 ra màng, tổng hợp glycogen; ở gan vận chuyển glucose qua màng không do insulin điều khiển; tế bào cơ kháng insulin bị yếu ở các bước truyền tin gần thụ thể:
  //     Petersen & Shulman 2018, Physiol Rev 98:2133–2223 (đọc mục II và chú thích hình 2, hình 8; các mục IV–VIII chưa đọc).
  //   · GLUT4 là protein vận chuyển glucose chính ở cơ xương và mô mỡ: Yuan và cs. 2022, Nat Commun 13:2671 (đọc tóm tắt). Synapse: LibreTexts General Biology (Boundless) 35.6.
  //   · Toạ độ: RCSB PDB 4ZXB, 6PXV, 2MFR, 1IRK, 1IR3, 7WSM (CC0), xem js/models/data/hsd-insr.js. Hai số 10,9 nm và 4,6 nm là số Nhà Láp đo trên toạ độ (tâm 12 gốc cuối của mỗi chân).
  // HÌNH MINH HOẠ (không theo số đo): đường chuyển giữa hai hình của thụ thể (nội suy); chỗ đứng của đoạn xuyên màng và hai vùng kinase; hình khối của IRS, PI3K, AKT, enzyme tổng hợp glycogen; số phân tử ở mỗi bước (1 → 3 → 9), số túi (2);
  //   cỡ túi, cách túi hoà vào màng; hạt glycogen; tốc độ; toàn bộ tab «Tín hiệu tới đích» (sơ đồ, không theo tỉ lệ).
  // =====================================================================================================
  const C41 = { ra: 0x60A5FA, rb: 0x2DD4BF, ins: 0xE879F9, ka: 0x93C5FD, kb: 0x5EEAD4, p: 0xF59E0B, irs: 0xFDBA74, pi3k: 0xA78BFA, pip3: 0xF97316, akt: 0xFDA4AF, aktOn: 0xE11D48, glut: 0x22D3EE, ves: 0xBFDBFE, glu: 0xFACC15, gly: 0xEAB308, gs: 0x94A3B8, gsOn: 0x84CC16, atp: 0xFDE047, link: 0xCBD5E1 };

  function tbm41mem(api) {
    if (!K.ready(api, ['insr'])) return;
    const T = api.T, D = K.data.insr, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(41), root = api.root, R = runner();
    const HY = MEM.HY, X0 = -9, XL = -25, XRt = 24, ZB = 7, ZF = 6, ZC = -0.8, RB = 0.34, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    const VALL = [[-0.5, 0.8, sm ? 82 : 72], [-0.5, -2.2, 0]];
    api.view({ pos: VALL[0], target: VALL[1], min: 8, max: 220 }); api.homeView(true); liveBar(api, 1e-9);
    const onL = cardAt(api, true), onR = cardAt(api, false);
    // ---------- màng sinh chất ----------
    const GX = [11, 19.5];   // chỗ hai GLUT4 sẽ nằm trên màng sau khi túi hoà vào
    const mem = membrane4(api, root, { XL, XR: XRt, ZB, ZF, ZC, lanes: [[X0 - 6.7, X0 + 6.7, -0.78, 0.78]], plugs: GX.map(x => [x, 0, 2.75]), seed: 41 });
    mem.front.visible = false;
    // ---------- thụ thể insulin: phần ngoài màng, 16 khung hình giữa hai cấu trúc thật ----------
    const A0 = V4(T, D.rec.a0), A1 = V4(T, D.rec.a1), B0 = V4(T, D.rec.b0), B1 = V4(T, D.rec.b1), NK = 16;
    const mix = (P0, P1, t) => P0.map((p, i) => { const q = P1[i], r0 = Math.hypot(p.x, p.z), r1 = Math.hypot(q.x, q.z), a0 = Math.atan2(p.z, p.x); let da = Math.atan2(q.z, q.x) - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; const r = lerp(r0, r1, t), a = a0 + da * t; return V(Math.cos(a) * r, lerp(p.y, q.y, t), Math.sin(a) * r); });
    const gRec = api.group(root); gRec.position.set(X0, 0, 0);
    const mA = api.mat(C41.ra, { roughness: 0.6 }), mB = api.mat(C41.rb, { roughness: 0.6 }), F = [];
    const cenOf = (P, a, b) => { const c = V(0, 0, 0); for (let i = a; i < b; i++) c.add(P[i]); return c.multiplyScalar(1 / (b - a)); };
    for (let f = 0; f < NK; f++) { const t = f / (NK - 1), PA = mix(A0, A1, t), PB = mix(B0, B1, t), ma = api.mesh(tubeGeo(api, PA, D.rec.seg, RB), mA, [0, 0, 0], gRec), mb = api.mesh(tubeGeo(api, PB, D.rec.seg, RB), mB, [0, 0, 0], gRec);
      ma.visible = mb.visible = f === 0; F.push({ ma, mb, head: cenOf(PA, 0, 37), legA: cenOf(PA, 197, 200), legB: cenOf(PB, 197, 200), top: Math.max.apply(null, PA.map(p => p.y)) }); }
    // ---------- đoạn xuyên màng (PDB 2MFR) và hai vùng kinase (1IRK chưa hoạt hoá → 1IR3 đã gắn phosphate) ----------
    const TMP = V4(T, D.tm.p), tmG = tubeGeo(api, TMP, [[0, TMP.length]], 0.36), tmA = api.group(root), tmB = api.group(root);
    api.mesh(tmG, api.mat(0x3B82F6, { roughness: 0.55 }), [0, 0, 0], tmA); api.mesh(tmG, api.mat(0x14B8A6, { roughness: 0.55 }), [0, 0, 0], tmB); tmB.rotation.y = Math.PI;
    const K0 = V4(T, D.kin.p0), K1 = V4(T, D.kin.p1), NKK = 6, kinA = api.group(root), kinB = api.group(root), KF = [], mKA = api.mat(C41.ka, { roughness: 0.6 }), mKB = api.mat(C41.kb, { roughness: 0.6 });
    for (let f = 0; f < NKK; f++) { const t = f / (NKK - 1), P = K0.map((p, i) => p.clone().lerp(K1[i], t)), g = tubeGeo(api, P, D.kin.seg, RB), a = api.mesh(g, mKA, [0, 0, 0], kinA), b = api.mesh(g, mKB, [0, 0, 0], kinB); a.visible = b.visible = f === 0; KF.push([a, b]); }
    kinB.rotation.y = Math.PI;
    const KY = -6.2, TMX = [5.43, 0.55], KX = [5.43, 2.45];
    // nhóm phosphate trên ba tyrosine của mỗi vùng kinase (vị trí nguyên tử P trong 1IR3)
    const pDot = (parent, p, r) => { const m = np(api.mesh(new T.SphereGeometry(r || 0.42, 12, 9), api.mat(C41.p, { emissive: C41.p, emissiveIntensity: 0.55, roughness: 0.4 }), [p.x, p.y, p.z], parent)); m.visible = false; m.renderOrder = 15; return m; };
    const PTR = D.kin.ptr.map(q => V(q[1][0] * 0.1, q[1][1] * 0.1, q[1][2] * 0.1)), pA = PTR.map(p => pDot(kinA, p)), pB = PTR.map(p => pDot(kinB, p)), ATPS = V(D.kin.atp[0] * 0.1, D.kin.atp[1] * 0.1, D.kin.atp[2] * 0.1);
    // dây nối (phần chưa có cấu trúc): chân thụ thể ↔ đoạn xuyên màng ↔ vùng kinase
    const stickG = new T.CylinderGeometry(0.13, 0.13, 1, 6, 1, true), mLink = api.mat(C41.link, { roughness: 0.7 }), up = V(0, 1, 0);
    const mkStick = () => np(api.mesh(stickG, mLink, [0, 0, 0], root)), setStick = (m, a, b) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.01, L), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); };
    const L1 = [mkStick(), mkStick()], L2 = [mkStick(), mkStick()];
    // ---------- insulin (bốn phân tử của cấu trúc 6PXV; lúc đầu chỉ dùng một) ----------
    const mIns = api.mat(C41.ins, { roughness: 0.5, emissive: C41.ins, emissiveIntensity: 0.12 });
    const insMesh = segs => { const g = api.group(gRec), geos = []; segs.forEach(s => { const P = V4(T, s); if (P.length > 1) geos.push(new T.TubeGeometry(new T.CatmullRomCurve3(P, false, 'centripetal'), Math.max(2, (P.length - 1) * 2), 0.3, 6, false)); }); api.mesh(M.mergeGeos(api, geos), mIns, [0, 0, 0], g); return g; };
    const ins = insMesh(D.ins.s1[0]), insX = [insMesh(D.ins.s1[1]), insMesh(D.ins.s2[0]), insMesh(D.ins.s2[1])]; insX.forEach(g => { g.visible = false; }); ins.visible = false;
    const insC = V(D.ins.c.D[0] * 0.1, D.ins.c.D[1] * 0.1, D.ins.c.D[2] * 0.1);   // tâm insulin khi đã gắn (hệ của thụ thể)
    // ---------- trạng thái hình dạng của thụ thể: u = 0 (chưa có insulin) → 1 (đã gắn insulin) ----------
    let recU = 0, recGoal = 0, curF = 0, kinU = 0, kinGoal = 0, curK = 0, insOn = false, insFree = V(0, 0, 0);
    const lerpV = (a, b, t) => a.clone().lerp(b, t);
    function pose() {
      const f = Math.round(clamp(recU) * (NK - 1)); if (f !== curF) { F[curF].ma.visible = F[curF].mb.visible = false; F[f].ma.visible = F[f].mb.visible = true; curF = f; }
      const k = Math.round(clamp(kinU) * (NKK - 1)); if (k !== curK) { KF[curK].forEach(m => { m.visible = false; }); KF[k].forEach(m => { m.visible = true; }); curK = k; }
      const e = sstep(0, 1, recU), tmx = lerp(TMX[0], TMX[1], e), kx = lerp(KX[0], KX[1], e);
      tmA.position.set(X0 - tmx, 0, 0); tmB.position.set(X0 + tmx, 0, 0); kinA.position.set(X0 - kx, KY, 0); kinB.position.set(X0 + kx, KY, 0);
      const fr = F[curF], la = fr.legA.clone().add(gRec.position), lb = fr.legB.clone().add(gRec.position);
      setStick(L1[0], la, V(X0 - tmx, 3.05, 0)); setStick(L1[1], lb, V(X0 + tmx, 3.05, 0)); setStick(L2[0], V(X0 - tmx, -3.3, 0), V(X0 - kx, KY + 2.5, 0)); setStick(L2[1], V(X0 + tmx, -3.3, 0), V(X0 + kx, KY + 2.5, 0));
      if (insOn) ins.position.copy(fr.head).sub(F[NK - 1].head); else ins.position.copy(insFree);
      insX.forEach(g => { g.visible = show4 && recU > 0.999 && insOn; });
    }
    let show4 = false;
    api.part(gRec, { name: 'Thụ thể insulin (phần ngoài màng)', sci: 'Người · cấu trúc PDB 4ZXB (chưa có insulin) và 6PXV (đã gắn insulin)', focus: false, onSelect: onL, rows: [['Hai chân cách nhau', vn(D.rec.meta.legApo / 10, 1) + ' nm → ' + vn(D.rec.meta.legAct / 10, 1) + ' nm (số đo trên toạ độ)'], ['Cấu tạo', 'hai nửa giống nhau, nối bằng cầu disulfide']],
      text: 'Thụ thể là một cặp đôi có sẵn trên màng. Chưa có insulin, nó có hình chữ V úp ngược, hai chân dang xa. Insulin gắn vào phần đầu thì thụ thể đổi sang hình chữ T và hai chân khép lại (Uchikawa và cộng sự, 2019). Bài báo ghi hai khoảng cách này là khoảng 12 nm và 4 nm; Nhà Láp đo trên toạ độ được 10,9 nm và 4,6 nm. Đường chuyển giữa hai hình là hình minh hoạ.' });
    [tmA, tmB].forEach(g => api.part(g, { name: 'Đoạn xuyên màng của thụ thể', sci: 'Người · cấu trúc PDB 2MFR', focus: false, onSelect: onL, text: 'Mỗi nửa thụ thể xuyên qua màng một lần bằng một đoạn xoắn. Khi hai chân phía ngoài khép lại, hai đoạn xoắn này và hai vùng kinase phía trong cũng được kéo lại gần nhau. Chỗ đứng của hai đoạn xoắn trong hình là minh hoạ: cấu trúc 6PXV chưa dựng được phần này.' }));
    [kinA, kinB].forEach(g => api.part(g, { name: 'Vùng kinase của thụ thể', sci: 'Người · cấu trúc PDB 1IRK (chưa hoạt hoá) và 1IR3 (đã gắn phosphate)', focus: false, onSelect: onL, rows: [['Tyrosine gắn phosphate', 'gốc 1158, 1162, 1163 (đọc trong tệp 1IR3)']],
      text: 'Kinase là enzyme lấy nhóm phosphate của ATP gắn vào protein khác. Khi ở gần nhau, mỗi vùng kinase gắn phosphate vào ba tyrosine của vùng kia; một vòng che vị trí hoạt động bật ra và enzyme bắt đầu làm việc. Sau đó nó gắn phosphate cho protein truyền tin kế tiếp.' }));
    api.part(ins, { name: 'Insulin', sci: 'Người · cấu trúc PDB 6PXV', focus: false, onSelect: onR, rows: [['Cấu tạo', 'hai chuỗi ngắn nối bằng cầu disulfide'], ['Nơi tạo ra', 'tế bào β của đảo tuỵ']], text: 'Hormone dạng protein, tan trong nước nên không tự qua được màng: nó gắn vào thụ thể ở mặt ngoài tế bào. Ở nồng độ bình thường trong máu, một insulin gắn và hoạt hoá một thụ thể (Petersen & Shulman, 2018); cấu trúc 6PXV chụp lúc thụ thể gắn đủ 4 insulin.' });
    // ---------- các phân tử truyền tin trong tế bào chất (hình khối minh hoạ) ----------
    const blob = (color, r, info) => { const g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position, s = rnd() * 9; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.11 * Math.sin(x * 2.3 / r + s) * Math.cos(y * 2.1 / r + s * 1.7) + 0.07 * Math.sin(z * 3.1 / r + s); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals();
      const m = api.mesh(g, api.mat(color, { roughness: 0.55 }), [0, 0, 0], root); if (info) api.part(m, info); return m; };
    const I_IRS = { name: 'Protein truyền tin IRS', sci: 'Hình khối minh hoạ', focus: false, onSelect: onL, text: 'IRS là protein «bến đỗ»: nó bám vào thụ thể đã gắn phosphate và được vùng kinase gắn phosphate. Một thụ thể lần lượt hoạt hoá được nhiều IRS: đây là bước khuếch đại đầu tiên. Số 3 trong mô hình là số minh hoạ.' };
    const I_PI3K = { name: 'Enzyme PI3K', sci: 'Hình khối minh hoạ', focus: false, onSelect: onL, text: 'PI3K bám vào IRS đã gắn phosphate rồi gắn thêm phosphate cho một loại lipid ở lớp trong của màng, tạo thành lipid tín hiệu PIP3. Mỗi PI3K tạo được nhiều PIP3: bước khuếch đại thứ hai.' };
    const I_AKT = { name: 'Kinase AKT', sci: 'Hình khối minh hoạ', focus: false, onSelect: onR, text: 'AKT bám vào PIP3 trên màng và được hoạt hoá (đổi sang màu đỏ đậm). AKT đã hoạt hoá rời màng, đi khắp tế bào chất: nó gỡ phanh cho các túi chứa GLUT4 và cho enzyme tổng hợp glycogen.' };
    const IRS = [0, 1, 2].map(i => ({ m: blob(C41.irs, 1.45, I_IRS), home: V(-2.5 + i * 3.7, -16.2, 1.2), work: V(-2.8 + i * 3.5, -5.6, 1.2), on: false }));
    const PI3 = [0, 1, 2].map(i => ({ m: blob(C41.pi3k, 1.2, I_PI3K), home: V(-1 + i * 3.7, -19.2, 1.2), work: V(-3.2 + i * 3.5, -3.35, 1.2), on: false }));
    IRS.forEach(q => { q.p = pDot(q.m, V(0.9, 1.0, 0.7), 0.36); q.m.position.copy(q.home); }); PI3.forEach(q => { q.m.position.copy(q.home); });
    const pipG = new T.SphereGeometry(0.5, 12, 9), PIP = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const m = np(api.mesh(pipG, api.mat(C41.pip3, { emissive: C41.pip3, emissiveIntensity: 0.5, roughness: 0.4 }), [-1.9 + i * 3.5 + j * 0.95, -HY, 0.25 + (j % 2) * 1.3], root)); m.visible = false; PIP.push(m); }
    const AKT = []; for (let k = 0; k < 9; k++) { const m = blob(C41.akt, 0.78, I_AKT), home = V(-4.5 + (k % 5) * 2.3 + (k > 4 ? 1.1 : 0), k > 4 ? -18.8 : -16.6, -2.6); m.position.copy(home); AKT.push({ m, home, on: false, busy: false }); }
    // ---------- túi chứa GLUT4 (PDB 7WSM) ----------
    const GP = V4(T, D.glut4.p), glG = tubeGeo(api, GP, D.glut4.seg, 0.3), I_GLUT = { name: 'GLUT4', sci: 'Người · cấu trúc PDB 7WSM', focus: false, onSelect: onL, rows: [['Kiểu vận chuyển', 'khuếch tán tăng cường, không tốn ATP']], text: 'Protein vận chuyển glucose chính của tế bào cơ xương và tế bào mỡ (Yuan và cộng sự, 2022). Khi chưa có insulin, phần lớn GLUT4 nằm trên các túi ở trong tế bào chất. Cấu trúc 7WSM chụp GLUT4 ở dạng mở vào trong, lúc đang gắn một chất ức chế.' };
    const I_VES = { name: 'Túi chứa GLUT4', sci: 'Cỡ túi là hình minh hoạ', focus: false, onSelect: onL, text: 'Túi màng nhỏ giữ GLUT4 ở trong tế bào chất. Khi có tín hiệu insulin, túi đi ra và hoà vào màng sinh chất (xuất bào, xem mô hình 3.\u20602), đưa GLUT4 lên bề mặt tế bào. Khi insulin hết, GLUT4 được thu vào túi trở lại.' };
    const VR = 4.2, VY = -12.6, VES = GX.map((x, i) => { const g = api.group(root), sph = api.mesh(new T.SphereGeometry(VR, 32, 20), api.mat(C41.ves, { opacity: 0.42, roughness: 0.5, side: T.DoubleSide, depthWrite: false }), [0, 0, 0], g), gl = api.group(root);
      api.mesh(glG, api.mat(C41.glut, { roughness: 0.55 }), [0, 0, 0], gl); api.part(sph, I_VES); api.part(gl, I_GLUT); g.position.set(x, VY, 0); gl.position.set(x, VY - VR, 0); return { g, sph, gl, x, i, st: 'in', t: 0 }; });
    // ---------- glucose và hạt glycogen ----------
    const NG = 34, glu = cloud(api, root, NG, new T.CylinderGeometry(0.36, 0.36, 0.2, 6), api.mat(C41.glu, { emissive: C41.glu, emissiveIntensity: 0.25, roughness: 0.45 })), gSt = [];
    const gSpawn = i => { glu.pos[i].set(1 + rnd() * 21.5, 3.6 + rnd() * 6.5, -3.5 + rnd() * 5); glu.sc[i] = 1; gSt[i] = { st: 'out', v: V((rnd() - 0.5) * 1.2, (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 0.8) }; };
    for (let i = 0; i < NG; i++) gSpawn(i); glu.sync();
    const GLYC = V(-18.5, -13.2, 0), NGL = 120, gly = cloud(api, root, NGL, new T.SphereGeometry(0.36, 10, 8), api.mat(C41.gly, { roughness: 0.5 })); let nGly = 10;
    for (let i = 0; i < NGL; i++) { const r = 0.46 * Math.cbrt(i + 1) * 1.02, a = i * 2.399963, b = Math.acos(1 - 2 * ((i * 0.618034) % 1)); gly.pos[i].set(GLYC.x + r * Math.sin(b) * Math.cos(a), GLYC.y + r * Math.cos(b), GLYC.z + r * Math.sin(b) * Math.sin(a)); gly.sc[i] = i < nGly ? 1 : 0.0001; } gly.sync();
    gly.im.userData.noPick = false; api.part(gly.im, { name: 'Hạt glycogen', sci: 'Hình minh hoạ', focus: false, onSelect: onR, text: 'Glycogen là chuỗi phân nhánh gồm rất nhiều phân tử glucose: dạng dự trữ glucose của tế bào cơ và tế bào gan. Khoảng ba phần tư lượng glucose mà cơ nhận nhờ insulin được dùng để tổng hợp glycogen (Petersen & Shulman, 2018). Mỗi hạt vàng ở đây là một glucose vừa được nối thêm.' });
    const GS = blob(C41.gs, 1.25, { name: 'Enzyme tổng hợp glycogen', sci: 'Hình khối minh hoạ', focus: false, onSelect: onR, text: 'Enzyme nối glucose vào chuỗi glycogen. Bình thường nó bị một kinase khác kìm lại. AKT đã hoạt hoá khoá kinase kìm hãm đó, nên enzyme này được gỡ phanh (đổi sang màu xanh) và glycogen dài thêm.' }); GS.position.set(GLYC.x + 3.3, GLYC.y + 1.7, 0.6);
    // ---------- nhãn ----------
    const LB = [], lb = (t, p, off, color, lead) => { const l = Array.isArray(p) ? api.label(t, p, { parent: root, off, lead: lead !== false, color }) : api.label(t, p, { off, lead: lead !== false, color }); LB.push(l); return l; };
    const lOut = lb('Dịch ngoài tế bào', [XL + 5.5, 9.5, 0], [0, 0, 0], '#0369A1', false), lIn = lb('Tế bào chất', [XL + 4, -8.5, 0], [0, 0, 0], '#0369A1', false);
    lb('Màng sinh chất', [XRt - 1.5, 0, ZC], tx([1.6, 3.4, 0], [0.5, 3.0, 0]), '#1D4ED8');
    const lRec = lb('Thụ thể insulin', [X0, 12.6, 0], tx([-9.5, 3.2, 0], [-8.5, 3.0, 0]), '#1D4ED8'), lIns = lb('Insulin', ins, [2.6, 2.6, 0], '#A21CAF'); lIns.show(false);
    lb('Vùng kinase', kinA, tx([-4.6, -2.6, 0], [-4.4, -2.2, 0]), '#0E7490');
    lb(tx('Protein truyền tin IRS', 'IRS'), IRS[2].m, [-1.6, -4.4, 0], '#C2410C'); lb('PI3K', PI3[2].m, [2.4, -3.4, 0], '#6D28D9'); lb('AKT', AKT[4].m, [3.4, -2.0, 0], '#BE123C');
    lb('Túi chứa GLUT4', VES[0].sph, tx([-5.2, -5.6, 0], [-5, -5.2, 0]), '#0369A1'); lb('GLUT4', VES[1].gl, [3.8, -1.4, 0], '#0E7490'); lb('Glucose', [22.2, 8.8, 0], [0, 1.6, 0], '#A16207', false);
    lb('Glycogen', [GLYC.x, GLYC.y - 2.1, 0], [0, -1.5, 0], '#A16207', false);
    K.legend(api, [[C41.ins, 'insulin'], [C41.p, 'nhóm phosphate'], [C41.pip3, 'lipid tín hiệu PIP3'], [C41.glu, 'glucose']]);
    // ---------- điều khiển và sổ đếm ----------
    const clock = pillBox(api); let mode = 'ok', stage = 0, busy = false, cur = -1, nIRS = 0, nPIP = 0, nAKT = 0, nGL4 = 0, nIn = 0, nStore = 0, gsOn = false, tIn = 0, hover = false;
    const STEPS = ['Tiếp nhận: insulin gắn vào thụ thể đặc hiệu trên màng.', 'Truyền tin: chuỗi phân tử trong tế bào chất chuyển tiếp và khuếch đại tín hiệu.', 'Đáp ứng: GLUT4 ra màng, glucose vào tế bào, glycogen được tổng hợp.'];
    let lastH = '';
    function refresh() {
      const row = (a, b) => `<div style="display:flex;justify-content:space-between;gap:8px"><span>${a}</span><b>${b}</b></div>`;
      const h = '<b>Từ 1 insulin</b> (số phân tử là số minh hoạ)' + row('Thụ thể đã hoạt hoá', stage >= 1 && recU > 0.99 ? 1 : 0) + row('IRS đã gắn phosphate', nIRS) + row('Lipid tín hiệu PIP3', nPIP) + row('AKT đã hoạt hoá', nAKT) + row('GLUT4 trên màng', nGL4) + row('Glucose đã vào tế bào', nIn) + row('Glucose đã nối vào glycogen', nStore);
      if (h !== lastH) { lastH = h; statN.set(h); } listN.set(stepList('Ba giai đoạn', STEPS, cur, '#DBEAFE', '#1E3A8A'));
    }
    const say = (i, t) => { cur = i; clock.set(t); refresh(); };
    const wait = 'Đang chạy, em chờ một chút';
    const FL = [], atpFlash = (parent, at, done) => { const m = np(api.mesh(new T.SphereGeometry(0.34, 10, 8), api.mat(C41.atp, { emissive: C41.atp, emissiveIntensity: 0.7 }), [0, 0, 0], parent)); FL.push(m); R.move(m, [at.clone().add(V(2.2, -2.6, 1.5)), at.clone()], 0.45, () => { parent.remove(m); FL.splice(FL.indexOf(m), 1); if (done) done(); }); };
    // --- giai đoạn 1: tiếp nhận ---
    function release() {
      if (busy) { clock.set(wait); return; } if (stage > 0 || hover) { clock.set(hover ? 'Insulin đang ở cạnh thụ thể; em bấm «Rút insulin» trước' : 'Đã có insulin trên thụ thể'); return; }
      busy = true; ins.visible = true; lIns.show(true); insOn = false; const dock = F[0].head.clone().sub(F[NK - 1].head), far = dock.clone().add(V(17, 12, 5));
      say(0, 'Insulin từ máu tới, tìm thụ thể trên màng tế bào');
      insFree.copy(far); const carrier = { position: insFree, visible: true };
      if (mode === 'broken') { R.move(carrier, [far, dock.clone().add(V(2.2, 1.6, 2)), dock.clone().add(V(5.5, 4.5, 3))], 2.0, () => { hover = true; busy = false; say(-1, 'Thụ thể hỏng: insulin không gắn được, tế bào không đáp ứng'); }); return; }
      R.move(carrier, [far, dock.clone().add(V(3, 3, 2)), dock], 1.8, () => { insOn = true; stage = 1; NL.audio.play('pop'); say(0, 'Tiếp nhận: insulin gắn vào thụ thể, thụ thể đổi hình'); recGoal = 1;
        R.after(2.3, () => { say(0, 'Hai chân khép lại: hai vùng kinase gắn phosphate cho nhau'); kinGoal = 1;
          [0, 1, 2].forEach(j => R.after(0.35 + j * 0.45, () => { atpFlash(kinA, PTR[j]); atpFlash(kinB, PTR[j], () => { pA[j].visible = pB[j].visible = true; NL.audio.play('click'); }); }));
          R.after(2.4, relay); }); });
    }
    // --- giai đoạn 2: truyền tin ---
    function relay() {
      const n = mode === 'resist' ? 1 : 3, nP = mode === 'resist' ? 2 : 3; stage = 2;
      say(1, mode === 'resist' ? 'Kháng insulin: khâu ngay sau thụ thể yếu, ít IRS được hoạt hoá' : 'Truyền tin: vùng kinase gắn phosphate cho từng protein IRS');
      const dockAt = V(X0, KY - 4.3, 1.2);
      for (let i = 0; i < n; i++) R.after(i * 2.2, () => { const q = IRS[i]; R.move(q.m, [q.m.position.clone(), dockAt], 0.8, () => { atpFlash(q.m, V(0.9, 1.0, 0.7), () => { q.p.visible = true; q.on = true; nIRS++; NL.audio.play('click'); refresh();
          R.move(q.m, [dockAt.clone(), V((dockAt.x + q.work.x) / 2, -9.5, 1.2), q.work], 0.9, () => { const e = PI3[i]; say(1, 'PI3K bám vào IRS, tạo lipid tín hiệu PIP3 ở lớp trong của màng');
            R.move(e.m, [e.m.position.clone(), V(e.work.x, -9, 1.2), e.work], 0.9, () => { e.on = true;
              for (let j = 0; j < nP; j++) R.after(0.3 + j * 0.4, () => { const pm = PIP[i * 3 + j]; pm.visible = true; nPIP++; refresh(); const a = AKT.find(x => !x.busy); if (!a) return; a.busy = true;
                R.move(a.m, [a.m.position.clone(), V(pm.position.x, -8, pm.position.z), V(pm.position.x, -HY - 1.25, pm.position.z)], 0.9, () => { a.on = true; a.m.material.color.setHex(C41.aktOn); nAKT++; NL.audio.play('click'); say(1, 'AKT bám vào PIP3 và được hoạt hoá'); }); }); }); }); }); }); });
      R.after((n - 1) * 2.2 + 5.6, respond);
    }
    // --- giai đoạn 3: đáp ứng ---
    function fuse(v, done) { v.st = 'go'; R.move(v.g, [v.g.position.clone(), V(v.x, -HY - VR - 0.1, 0)], 1.1, () => { v.st = 'fuse'; v.t = 0; v.done = done; NL.audio.play('pop'); }); }
    function respond() {
      stage = 3; const act = AKT.filter(a => a.on), nV = Math.min(mode === 'resist' ? 1 : VES.length, act.length);
      say(2, mode === 'resist' ? 'Đáp ứng yếu: chỉ một trong hai túi GLUT4 ra được tới màng' : 'Đáp ứng: AKT gỡ phanh, các túi GLUT4 đi ra màng');
      for (let i = 0; i < nV; i++) { const a = act[i], v = VES[i]; R.after(i * 0.7, () => R.move(a.m, [a.m.position.clone(), V(v.x - 2.4, -7.2, 1.4)], 0.8, () => fuse(v, () => { nGL4++; mem.plugs[i].show(false); refresh(); if (nGL4 === 1) say(2, 'Túi hoà vào màng: GLUT4 lên bề mặt, glucose bắt đầu vào tế bào'); }))); }
      const g = act[nV]; if (g) R.after(0.2, () => R.move(g.m, [g.m.position.clone(), V(-9, -12.5, 1.4), GS.position.clone().add(V(1.7, 1.1, 0.4))], 1.6, () => { gsOn = true; GS.material.color.setHex(C41.gsOn); }));
      R.after(nV * 0.7 + 3.4, () => { busy = false; say(2, mode === 'resist' ? 'Kháng insulin: glucose vào ít, glycogen tạo ra chậm' : 'Glucose vào tế bào qua GLUT4 và được nối vào glycogen'); });
    }
    // --- tắt tín hiệu ---
    function withdraw() {
      if (busy) { clock.set(wait); return; }
      if (hover) { busy = true; const c = { position: insFree, visible: true }; R.move(c, [insFree.clone(), insFree.clone().add(V(16, 10, 4))], 1.2, () => { ins.visible = false; lIns.show(false); hover = false; busy = false; say(-1, 'Chưa có insulin: tế bào đang nghỉ'); }); return; }
      if (stage === 0) { clock.set('Chưa có insulin nào trên thụ thể'); return; }
      busy = true; say(-1, 'Đường máu đã hạ: insulin rời thụ thể, tín hiệu tắt dần');
      insOn = false; insFree.copy(F[curF].head).sub(F[NK - 1].head); const c = { position: insFree, visible: true };
      R.move(c, [insFree.clone(), insFree.clone().add(V(16, 11, 4))], 1.3, () => { ins.visible = false; lIns.show(false); });
      R.after(0.6, () => { recGoal = 0; kinGoal = 0; pA.concat(pB).forEach((m, k) => R.after(0.5 + (k % 3) * 0.3, () => { m.visible = false; })); });
      R.after(2.0, () => { clock.set('Phosphatase gỡ phosphate: các phân tử truyền tin trở về nghỉ');
        IRS.forEach(q => { if (q.on) { q.p.visible = false; q.on = false; R.move(q.m, [q.m.position.clone(), q.home], 1.2); } }); PI3.forEach(q => { if (q.on) { q.on = false; R.move(q.m, [q.m.position.clone(), q.home], 1.2); } });
        PIP.forEach((m, k) => R.after(0.15 * k, () => { m.visible = false; })); AKT.forEach(a => { if (a.busy) { a.on = false; a.busy = false; a.m.material.color.setHex(C41.akt); R.move(a.m, [a.m.position.clone(), a.home], 1.3); } });
        gsOn = false; GS.material.color.setHex(C41.gs); nIRS = nPIP = nAKT = 0; refresh(); });
      R.after(3.4, () => { clock.set('GLUT4 được thu vào túi trở lại; glucose thôi vào tế bào'); VES.forEach(v => { if (v.st === 'out') { v.st = 'back'; v.t = 0; } }); nGL4 = 0; refresh(); });
      R.after(5.6, () => { stage = 0; busy = false; say(-1, 'Chưa có insulin: tế bào đang nghỉ. Glycogen đã tạo vẫn còn đó.'); });
    }
    function reset() {
      R.clear(); FL.forEach(m => { if (m.parent) m.parent.remove(m); }); FL.length = 0; busy = false; stage = 0; hover = false; insOn = false; ins.visible = false; lIns.show(false); recU = recGoal = 0; kinU = kinGoal = 0; pA.concat(pB).forEach(m => { m.visible = false; });
      IRS.forEach(q => { q.on = false; q.p.visible = false; q.m.position.copy(q.home); }); PI3.forEach(q => { q.on = false; q.m.position.copy(q.home); }); PIP.forEach(m => { m.visible = false; });
      AKT.forEach(a => { a.on = a.busy = false; a.m.material.color.setHex(C41.akt); a.m.position.copy(a.home); }); gsOn = false; GS.material.color.setHex(C41.gs);
      VES.forEach((v, i) => { v.st = 'in'; v.g.visible = true; v.g.scale.set(1, 1, 1); v.sph.material.opacity = 0.42; v.g.position.set(v.x, VY, 0); v.gl.position.set(v.x, VY - VR, 0); mem.plugs[i].show(true); });
      for (let i = 0; i < NG; i++) gSpawn(i); glu.sync(); nGly = 10; for (let i = 0; i < NGL; i++) gly.sc[i] = i < nGly ? 1 : 0.0001; gly.sync();
      nIRS = nPIP = nAKT = nGL4 = nIn = nStore = 0; pose(); say(-1, 'Chưa có insulin: tế bào đang nghỉ');
    }
    api.section('📡 Từ insulin tới glucose');
    api.button('💉 Thả 1 insulin tới thụ thể', release); api.button('⏏ Rút insulin (đường máu đã hạ)', withdraw);
    api.choices({ label: 'Tế bào cơ này', items: [{ t: 'Bình thường', v: 'ok' }, { t: 'Thụ thể hỏng', v: 'broken' }, { t: 'Kháng insulin', v: 'resist' }], value: 'ok', onPick: v => { mode = v; reset(); clock.set(v === 'ok' ? 'Tế bào bình thường: em thả insulin để xem' : v === 'broken' ? 'Thụ thể hỏng, không gắn được insulin: em thả insulin để xem' : 'Tế bào kháng insulin: em thả insulin rồi so với tế bào bình thường'); } });
    api.toggle({ label: 'Hiện đủ 4 insulin như cấu trúc 6PXV', value: false, onChange: v => { show4 = v; pose(); } });
    api.toggle({ label: 'Hiện cả nửa màng phía trước', value: false, onChange: v => { mem.front.visible = v; } });
    const VIEW = { all: VALL, rec: [[X0, 9.5, 36], [X0, 8.5, 0]], kin: [[X0, -5, 24], [X0, -6, 0]], rel: [[3, -4.5, 30], [3, -6, 0]], ves: [[14, -5, 36], [14, -6.5, 0]] };
    api.choices({ label: 'Nhìn gần', items: [{ t: 'Toàn cảnh', v: 'all' }, { t: 'Thụ thể', v: 'rec' }, { t: 'Vùng kinase', v: 'kin' }, { t: 'Chuỗi truyền tin', v: 'rel' }, { t: 'Túi GLUT4', v: 'ves' }], value: 'all', onPick: v => { const q = VIEW[v]; api.flyTo(V(q[0][0], q[0][1], q[0][2]), V(q[1][0], q[1][1], q[1][2]), 0.8); lOut.show(v === 'all'); lIn.show(v === 'all'); } });
    api.button('↺ Làm lại từ đầu', () => reset());
    const statN = api.note(''), listN = api.note('');
    api.note('<b>Cách dùng:</b> em bấm «Thả 1 insulin tới thụ thể» rồi theo tín hiệu qua ba giai đoạn. Khi glucose đã vào tế bào, em bấm «Rút insulin» để xem tín hiệu tắt. Sau đó đổi «Tế bào cơ này» sang «Thụ thể hỏng» hoặc «Kháng insulin» và thả insulin lần nữa.');
    api.note('<b>Vì sao cần thụ thể?</b> Insulin không đi vào tế bào. Nó chỉ là tín hiệu: tế bào nào có thụ thể khớp với nó thì nhận được tin. Tế bào không có thụ thể, hoặc thụ thể hỏng, thì insulin có nhiều đến đâu cũng không gây đáp ứng.');
    api.note('<b>Khuếch đại.</b> Một thụ thể đã hoạt hoá gắn phosphate cho nhiều IRS; mỗi IRS kéo theo một PI3K tạo ra nhiều PIP3; mỗi PIP3 hoạt hoá một AKT. Nhờ vậy một phân tử insulin ở ngoài gây được đáp ứng lớn ở trong. Mô hình dùng các số 1 → 3 → 9 để em dễ đếm; số thật trong tế bào lớn hơn nhiều và chưa có nguồn nào Nhà Láp đọc ghi con số cụ thể.');
    api.note('<b>Liên hệ đái tháo đường type 2.</b> Ở người bệnh, insulin vẫn có trong máu nhưng tế bào đáp ứng kém: gọi là kháng insulin. Ở tế bào cơ kháng insulin, insulin vẫn gắn thụ thể, nhưng các bước truyền tin ngay sau thụ thể bị yếu, nên ít GLUT4 ra màng và ít glycogen được tạo (Petersen & Shulman, 2018). «Thụ thể hỏng» là một trường hợp khác, hiếm hơn; mô hình cho cả hai để em so sánh.');
    api.note('<b>Ở tế bào gan thì khác.</b> Gan cũng có thụ thể insulin và insulin làm gan tăng tổng hợp glycogen, nhưng glucose vào tế bào gan không cần GLUT4 ra màng: việc vận chuyển glucose qua màng tế bào gan không do insulin điều khiển (Petersen & Shulman, 2018).');
    api.note('<b>Số đo trên toạ độ thật</b> (Nhà Láp đo): phần ngoài màng của thụ thể cao khoảng 13 nm khi chưa có insulin và 16 nm khi đã gắn insulin; hai chân cách nhau 10,9 nm rồi còn 4,6 nm. <b>Ba nguồn nói khác nhau</b> về số insulin trên một thụ thể: trang PDB-101 (2015) ghi insulin thường chỉ gắn một bên; Uchikawa và cộng sự (2019) chụp được thụ thể gắn tối đa 4 insulin; Petersen & Shulman (2018) ghi ở nồng độ trong máu thì một insulin hoạt hoá một thụ thể.');
    api.note('⚠️ Hình <b>minh hoạ</b>: đường chuyển giữa hai hình của thụ thể; chỗ đứng của hai đoạn xuyên màng và hai vùng kinase; các sợi nối màu xám; hình khối của IRS, PI3K, AKT, enzyme tổng hợp glycogen; số phân tử ở mỗi bước; cỡ túi và cách túi hoà vào màng; hạt glycogen; tốc độ. Chuỗi truyền tin thật còn nhiều bước nữa. <b>Theo toạ độ thật:</b> hình phần ngoài màng của thụ thể ở hai trạng thái, insulin, đoạn xuyên màng, vùng kinase ở hai trạng thái cùng ba vị trí gắn phosphate, GLUT4. Cấu trúc lấy từ Ngân hàng dữ liệu protein (RCSB PDB).');
    K.source(api, 'Ba giai đoạn, thụ thể đặc hiệu: OpenStax Biology for AP Courses 2e, mục 9.1. Khuếch đại, kinase, phosphatase: OpenStax Biology 2e, mục 9.2. Insulin, tế bào đích, túi chứa protein vận chuyển glucose, đái tháo đường type 2: OpenStax Anatomy & Physiology 2e, mục 17.9. Hình chữ V úp ngược và chữ T, khoảng 120 Å và 40 Å: Uchikawa và cs. 2019, eLife 8:e48630, doi:10.7554/eLife.48630. IRS, PI3K, PIP3, AKT, túi GLUT4, glycogen, gan, kháng insulin: Petersen & Shulman 2018, Physiol Rev 98:2133–2223, doi:10.1152/physrev.00063.2017 (đọc mục II, chú thích hình 2 và hình 8). GLUT4: Yuan và cs. 2022, Nat Commun 13:2671, doi:10.1038/s41467-022-30235-5 (đọc tóm tắt). Cấu trúc: RCSB PDB 4ZXB, 6PXV, 2MFR, 1IRK, 1IR3, 7WSM (CC0).');
    api.data(() => ({ title: 'Từ một insulin tới đáp ứng của tế bào cơ', sub: 'Cột «Mô hình đang đếm» là số của lần chạy này; số phân tử ở mỗi bước là số minh hoạ.', table: { head: ['Giai đoạn', 'Điều xảy ra', 'Nguồn', 'Mô hình đang đếm'], rows: [
      ['Tiếp nhận', 'Insulin gắn thụ thể; hai chân khép từ 10,9 nm còn 4,6 nm', 'PDB 4ZXB, 6PXV (số đo)', stage >= 1 ? '1 thụ thể' : '0'],
      ['Tiếp nhận', 'Hai vùng kinase gắn phosphate cho nhau ở 3 tyrosine mỗi bên', 'PDB 1IR3', pA.filter(m => m.visible).length + pB.filter(m => m.visible).length + ' nhóm phosphate'],
      ['Truyền tin', 'Kinase gắn phosphate cho IRS', 'Petersen & Shulman 2018', nIRS + ' IRS'], ['Truyền tin', 'PI3K tạo PIP3; PIP3 hoạt hoá AKT', 'Petersen & Shulman 2018', nPIP + ' PIP3 · ' + nAKT + ' AKT'],
      ['Đáp ứng', 'Túi GLUT4 hoà vào màng, glucose vào tế bào', 'OpenStax A&P 2e 17.\u20609', nGL4 + ' GLUT4 · ' + nIn + ' glucose'], ['Đáp ứng', 'Glucose được nối vào glycogen', 'Petersen & Shulman 2018', nStore + ' glucose']] } }));
    reset();
    // ---------- vòng lặp ----------
    api.onFrame(dtRaw => {
      const dt = Math.min(0.05, dtRaw); R.tick(dt);
      let moved = false; if (recU !== recGoal) { recU = recGoal > recU ? Math.min(recGoal, recU + dt / 2.0) : Math.max(recGoal, recU - dt / 1.6); moved = true; } if (kinU !== kinGoal) { kinU = kinGoal > kinU ? Math.min(kinGoal, kinU + dt / 1.0) : Math.max(kinGoal, kinU - dt / 1.0); moved = true; }
      if (moved || R.busy()) pose(); if (moved && recU === recGoal) refresh();
      // túi hoà vào màng (giản lược): túi dẹt dần và mờ đi, GLUT4 đi lên nằm ngang màng; khi thu về thì ngược lại
      VES.forEach(v => { if (v.st === 'in') { v.gl.position.set(v.g.position.x, v.g.position.y - VR, 0); return; } if (v.st === 'go') { v.gl.position.set(v.g.position.x, v.g.position.y - VR, 0); return; }
        if (v.st === 'fuse' || v.st === 'back') { v.t += dt / 1.1; const u0 = clamp(v.t), u = v.st === 'fuse' ? sstep(0, 1, u0) : 1 - sstep(0, 1, u0), top = -HY - 0.1, cy = lerp(top - VR, top - 0.25, u);
          v.g.visible = u < 0.98; v.g.position.set(v.x, cy, 0); v.g.scale.set(1 + 0.25 * u, Math.max(0.06, 1 - u), 1 + 0.25 * u); v.sph.material.opacity = 0.42 * (1 - u); v.gl.position.set(v.x, lerp(top - 2 * VR, 0, u), 0);
          if (v.st === 'back' && u0 > 0.6) mem.plugs[v.i].show(true);
          if (u0 >= 1) { if (v.st === 'fuse') { v.st = 'out'; if (v.done) v.done(); } else { v.st = 'ret'; v.g.visible = true; v.g.scale.set(1, 1, 1); v.sph.material.opacity = 0.42; R.move(v.g, [V(v.x, -HY - VR - 0.1, 0), V(v.x, VY, 0)], 1.0, () => { v.st = 'in'; }); } } return; }
        if (v.st === 'ret') v.gl.position.set(v.g.position.x, v.g.position.y - VR, 0); });
      // glucose: trôi ngoài tế bào; gặp GLUT4 đang ở màng thì đi qua, vào trong rồi tới hạt glycogen
      tIn += dt; const open = VES.filter(v => v.st === 'out');
      if (open.length && nGly < NGL && tIn > 0.85 / open.length) { tIn = 0; const v = open[Math.floor(rnd() * open.length)]; let best = -1, bd = 1e9; for (let i = 0; i < NG; i++) { if (gSt[i].st !== 'out') continue; const d = Math.abs(glu.pos[i].x - v.x) + Math.abs(glu.pos[i].y - 4); if (d < bd) { bd = d; best = i; } }
        if (best >= 0) { const s = gSt[best]; s.st = 'in'; s.t = 0; s.path = [glu.pos[best].clone(), V(v.x, 3.6, 0), V(v.x, -4.6, 0), V(v.x - 3, -9.6, 1), V(-4, -11, 1), GLYC.clone().add(V(1.6, 0.6, 0.5))]; } }
      for (let i = 0; i < NG; i++) { const s = gSt[i], p = glu.pos[i];
        if (s.st === 'out') { p.addScaledVector(s.v, dt); if (p.x < 0.5 || p.x > 23) s.v.x *= -1; if (p.y < 3.4 || p.y > 10.4) s.v.y *= -1; if (p.z < -4 || p.z > 2) s.v.z *= -1; p.x = clamp(p.x, 0.5, 23); p.y = clamp(p.y, 3.4, 10.4); p.z = clamp(p.z, -4, 2); if (rnd() < dt * 0.8) s.v.set((rnd() - 0.5) * 1.4, (rnd() - 0.5) * 1.4, (rnd() - 0.5) * 0.9); }
        else if (s.st === 'in') { s.t += dt / 3.2; const u = clamp(s.t) * (s.path.length - 1), k = Math.min(s.path.length - 2, Math.floor(u)); p.lerpVectors(s.path[k], s.path[k + 1], u - k); if (k >= 2 && !s.cnt) { s.cnt = true; nIn++; refresh(); }
          if (s.t >= 1) { if (gsOn && nGly < NGL) { gly.sc[nGly++] = 1; gly.sync(); nStore++; refresh(); gSpawn(i); glu.pos[i].x = 22.5; s.cnt = false; } else { s.st = 'free'; s.cnt = false; s.life = 6 + rnd() * 4; } } }
        else if (s.st === 'free') { s.life -= dt; p.x += Math.sin(s.life * 1.7 + i) * dt * 0.5; p.y += Math.cos(s.life * 1.3 + i) * dt * 0.4; if (s.life < 1) glu.sc[i] = Math.max(0.0001, s.life); if (s.life <= 0) gSpawn(i); } }
      glu.sync();
    });
  }

  // ---------- tab «Tín hiệu tới đích»: sơ đồ 3D, KHÔNG theo tỉ lệ (bốn kiểu truyền tin: OpenStax Biology for AP Courses 2e, mục 9.1) ----------
  function tbm41far(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(411), root = api.root, R = runner(), V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    const VW = { endo: [[0, 1.2, sm ? 44 : 39], [0, 0, 0]], para: [[0, 0.5, sm ? 34 : 30], [0, 0, 0]], syn: [[0, 1.5, sm ? 30 : 26], [0, 1.2, 0]], gap: [[0, 0.5, sm ? 26 : 22], [0, 0, 0]] };
    api.view({ pos: VW.endo[0], target: VW.endo[1], min: 6, max: 130 }); api.homeView(true);
    const onL = cardAt(api, true), onR = cardAt(api, false), clock = pillBox(api);
    const ball = (parent, color, r, pos, o) => api.mesh(new T.SphereGeometry(r, 30, 20), api.mat(color, Object.assign({ roughness: 0.55 }, o || {})), pos, parent);
    const dotG = r => new T.SphereGeometry(r, 10, 8), glow = (m, c, k) => { m.material.emissive.setHex(c); m.material.emissiveIntensity = k; };
    const G = { endo: api.group(root), para: api.group(root), syn: api.group(root), gap: api.group(root) };
    const lb = (k, t, p, off, color, lead) => Array.isArray(p) ? api.label(t, p, { parent: G[k], off, lead: lead !== false, color }) : api.label(t, p, { off, lead: lead !== false, color });
    let kind = 'endo', cell = 'ok', setBars = () => {};
    // ======== 1) NỘI TIẾT: tế bào β → máu → tế bào cơ ở xa ========
    const E = (() => { const g = G.endo, BASE = 10, MEAL = 20;
      const ves = api.mesh(new T.CylinderGeometry(1.5, 1.5, 35, 36, 1, true), api.mat(0xEF4444, { opacity: 0.2, side: T.DoubleSide, depthWrite: false, roughness: 0.6 }), [0, 0, 0], g); ves.rotation.z = Math.PI / 2;
      api.part(ves, { name: 'Mạch máu', sci: 'Sơ đồ, không theo tỉ lệ', focus: false, onSelect: onR, text: 'Máu mang hormone đi khắp cơ thể. Hormone bị pha loãng trong máu nên tới tế bào đích ở nồng độ thấp; bù lại, tín hiệu nội tiết tới được những tế bào ở rất xa và kéo dài hơn tín hiệu cận tiết.' });
      const rg = new T.SphereGeometry(0.52, 14, 10); rg.scale(1, 0.42, 1); const rbc = cloud(api, g, 11, rg, api.mat(0xDC2626, { roughness: 0.6 })); for (let i = 0; i < rbc.n; i++) rbc.pos[i].set(-16.5 + i * 3.1, (rnd() - 0.5) * 1.3, (rnd() - 0.5) * 1.3);
      const beta = ball(g, 0xC4B5FD, 2.6, [-12.5, 4.25, 0], { opacity: 0.92 }); np(ball(g, 0x7C3AED, 0.95, [-13.0, 5.0, -0.2]));
      api.part(beta, { name: 'Tế bào β của đảo tuỵ', sci: 'Sơ đồ', focus: false, onSelect: onL, rows: [['Tỉ lệ trong đảo tuỵ', 'khoảng 75% số tế bào']], text: 'Tế bào β tiết insulin vào máu khi glucose trong máu tăng và ngừng tiết khi glucose hạ: một vòng điều hoà ngược (OpenStax Anatomy & Physiology 2e, mục 17.\u20609). Các hạt tím trong tế bào là hạt chứa insulin.' });
      const gran = []; for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, r = 0.5 + rnd() * 1.3; gran.push(np(api.mesh(dotG(0.26), api.mat(0xE879F9, { emissive: 0xE879F9, emissiveIntensity: 0.25 }), [-12.5 + Math.cos(a) * r, 3.4 + Math.sin(a) * r * 0.75, 0.9 + rnd() * 0.8], g))); }
      const fib = api.mesh(new T.CapsuleGeometry(1.95, 9.5, 10, 28), api.mat(0xFB7185, { roughness: 0.6, emissive: 0x16A34A, emissiveIntensity: 0 }), [8.5, -4.45, 0], g); fib.rotation.z = Math.PI / 2;
      api.part(fib, { name: 'Tế bào cơ xương', sci: 'Sơ đồ', focus: false, onSelect: onL, text: 'Một trong hai loại tế bào đích chính của insulin (loại kia là tế bào mỡ). Trên màng có thụ thể insulin (các núm xanh). Khi insulin gắn vào, tế bào lấy glucose từ máu và nối glucose thành glycogen để dự trữ. Em xem chuyện xảy ra ở màng trong tab «Ở tế bào đích».' });
      for (let i = 0; i < 9; i++) { const ring = np(api.mesh(new T.TorusGeometry(1.97, 0.035, 6, 40), api.mat(0xBE123C, { roughness: 0.7 }), [4.5 + i, -4.45, 0], g)); ring.rotation.y = Math.PI / 2; }
      const slots = []; for (let i = 0; i < 7; i++) { const x = 5.2 + i * 1.1; np(api.mesh(new T.CylinderGeometry(0.1, 0.1, 0.5, 6), api.mat(0x1D4ED8), [x, -2.3, 0.5], g)); np(api.mesh(new T.ConeGeometry(0.27, 0.34, 10, 1, true), api.mat(0x3B82F6, { side: T.DoubleSide }), [x, -1.92, 0.5], g)).rotation.x = Math.PI; slots.push({ p: V(x, -1.72, 0.5), by: -1 }); }
      const other = ball(g, 0x94A3B8, 2.3, [8.5, 4.5, 0], { opacity: 0.95 }); np(ball(g, 0x475569, 0.85, [8.9, 5.1, -0.2]));
      api.part(other, { name: 'Tế bào không có thụ thể insulin', sci: 'Hình minh hoạ để so sánh', focus: false, onSelect: onL, text: 'Insulin trong máu tới được mọi tế bào, nhưng chỉ tế bào có thụ thể khớp với nó mới nhận được tín hiệu. Ở tế bào này insulin chạm vào rồi trôi đi, không có gì xảy ra.' });
      const gly = cloud(api, g, 24, dotG(0.2), api.mat(0xEAB308, { emissive: 0xEAB308, emissiveIntensity: 0.3 })); for (let i = 0; i < gly.n; i++) { gly.pos[i].set(4.6 + (i % 8) * 1.1 + rnd() * 0.3, -4.9 - Math.floor(i / 8) * 0.55 + rnd() * 0.2, 1.75); gly.sc[i] = 0.0001; } gly.sync();
      const NB = 34, glu = cloud(api, g, NB, dotG(0.22), api.mat(0xFACC15, { emissive: 0xFACC15, emissiveIntensity: 0.35 })), gs = [], NI = 26, ins = cloud(api, g, NI, dotG(0.2), api.mat(0xD946EF, { emissive: 0xD946EF, emissiveIntensity: 0.5 })), is = [];
      let Gb = BASE, taken = 0, tSec = 0, acc = 0, flip = 0, told = 0, tHigh = 0, lastH = '';
      lb('endo', 'Tế bào β (tuyến tuỵ)', beta, [-1.0, 4.0, 0], '#6D28D9'); lb('endo', 'Mạch máu', [-3, 1.5, 0], [0, 2.0, 0], '#B91C1C'); lb('endo', tx('Tế bào cơ (có thụ thể insulin)', 'Tế bào cơ'), fib, [0.5, -3.7, 0], '#BE123C'); lb('endo', tx('Tế bào không có thụ thể insulin', 'Tế bào không có thụ thể'), other, [0, 3.9, 0], '#475569');
      function refresh() { const nIb = is.filter(s => s.st !== 'off' && s.st !== 'bound').length, h = barRow('Glucose trong máu', Gb > BASE + 1 ? 'cao' : 'bình thường', Gb / (BASE + MEAL), '#FACC15') + barRow('Insulin trong máu', nIb > 5 ? 'nhiều' : nIb > 0 ? 'ít' : 'không', nIb / 16, '#D946EF') + `<div style="margin-top:6px">Glucose tế bào cơ đã lấy: <b>${taken}</b> hạt (số minh hoạ)</div>`; if (h !== lastH) { lastH = h; setBars(h); } }
      function reset() { lastH = ''; Gb = BASE; taken = 0; tSec = 0; acc = 0; told = 0; tHigh = 0; for (let i = 0; i < NB; i++) { gs[i] = { st: i < BASE ? 'blood' : 'off' }; glu.pos[i].set(-16.5 + rnd() * 33, (rnd() - 0.5) * 1.7, (rnd() - 0.5) * 1.7); glu.sc[i] = i < BASE ? 1 : 0.0001; }
        for (let i = 0; i < NI; i++) { is[i] = { st: 'off' }; ins.sc[i] = 0.0001; } slots.forEach(s => { s.by = -1; }); for (let i = 0; i < gly.n; i++) gly.sc[i] = 0.0001; gly.sync(); glow(fib, 0x16A34A, 0); refresh(); }
      function meal() { if (Gb > BASE + 2) { clock.set('Glucose trong máu đang cao, em chờ nó hạ đã'); return; } let add = MEAL; for (let i = 0; i < NB && add > 0; i++) if (gs[i].st === 'off') { gs[i].st = 'blood'; glu.pos[i].set(-16.5 + rnd() * 6, (rnd() - 0.5) * 1.7, (rnd() - 0.5) * 1.7); glu.sc[i] = 1; add--; Gb++; }
        told = 0; tHigh = 0; clock.set('Sau bữa ăn: glucose trong máu tăng, tế bào β tiết insulin vào máu'); refresh(); }
      function tick(dt) {
        for (let i = 0; i < rbc.n; i++) { rbc.pos[i].x += dt * 3.0; if (rbc.pos[i].x > 17) rbc.pos[i].x -= 34; } rbc.sync();
        // tế bào β tiết insulin khi glucose trong máu cao hơn mức nền
        tSec += dt; if (Gb > BASE && tSec > 0.42) { tSec = 0; const i = is.findIndex(s => s.st === 'off'); if (i >= 0) { const gr = gran[i % gran.length].position; is[i] = { st: 'exo', t: 0, a: gr.clone(), b: V(-12.5 + (rnd() - 0.5), 0.5 * (rnd() - 0.5), (rnd() - 0.5)), ex: 4.6 + rnd() * 7.5, to: (flip++ % 3 === 2) ? 'o' : 'm' }; ins.pos[i].copy(gr); ins.sc[i] = 1; } }
        let bound = 0;
        for (let i = 0; i < NI; i++) { const s = is[i], p = ins.pos[i]; if (s.st === 'off') continue;
          if (s.st === 'exo') { s.t += dt / 0.9; p.lerpVectors(s.a, s.b, sstep(0, 1, clamp(s.t))); if (s.t >= 1) s.st = 'flow'; }
          else if (s.st === 'flow') { p.x += dt * 4.2; p.y += (rnd() - 0.5) * dt * 0.8; p.y = clamp(p.y, -1.1, 1.1);
            if (p.x > s.ex && !s.done) { s.done = true; if (s.to === 'm') { const k = cell === 'broken' ? -1 : slots.findIndex(q => q.by < 0); if (cell === 'broken') { s.st = 'touch'; s.t = 0; s.a = p.clone(); s.b = V(p.x + 0.8, -1.55, 0.5); } else if (k >= 0) { slots[k].by = i; s.st = 'toM'; s.t = 0; s.a = p.clone(); s.b = slots[k].p.clone(); s.k = k; } }
              else { s.st = 'touch'; s.t = 0; s.a = p.clone(); s.b = V(p.x + 0.8, 2.25, 0.6); } }
            if (p.x > 17.2) { s.st = 'off'; ins.sc[i] = 0.0001; } }
          else if (s.st === 'toM') { s.t += dt / 0.8; p.lerpVectors(s.a, s.b, sstep(0, 1, clamp(s.t))); if (s.t >= 1) { s.st = 'bound'; s.life = 3.4; if (!told) { told = 1; NL.audio.play('pop'); clock.set(cell === 'resist' ? 'Kháng insulin: insulin vẫn gắn nhưng cơ lấy glucose rất chậm' : 'Insulin gắn thụ thể: tế bào cơ lấy glucose, nối thành glycogen'); } } }
          else if (s.st === 'bound') { bound++; s.life -= dt; if (s.life <= 0) { slots[s.k].by = -1; s.st = 'off'; ins.sc[i] = 0.0001; } }
          else if (s.st === 'touch') { s.t += dt / 1.5; const u = clamp(s.t), w = u < 0.5 ? sstep(0, 0.5, u) : 1 - sstep(0.5, 1, u); p.lerpVectors(s.a, s.b, w); p.x = s.a.x + u * 2.4; if (s.t >= 1) { s.st = 'flow'; p.y = clamp(p.y, -1.1, 1.1); } } }
        ins.sync(); glow(fib, 0x16A34A, Math.min(0.5, bound * (cell === 'resist' ? 0.03 : 0.09)));
        // tế bào cơ lấy glucose: nhanh chậm tuỳ số thụ thể đang có insulin và tình trạng của tế bào
        acc += dt * bound * (cell === 'resist' ? 0.1 : 0.55); if (Gb <= BASE) acc = 0; if (acc >= 1 && Gb > BASE) { acc = 0; let b = -1, bd = 1e9; for (let i = 0; i < NB; i++) { if (gs[i].st !== 'blood') continue; const d = Math.abs(glu.pos[i].x - 8); if (d < bd) { bd = d; b = i; } }
          if (b >= 0) { gs[b] = { st: 'take', t: 0, a: glu.pos[b].clone(), b: V(5 + rnd() * 7, -3.4 - rnd() * 1.5, 1.2) }; Gb--; } }
        for (let i = 0; i < NB; i++) { const s = gs[i], p = glu.pos[i]; if (s.st === 'blood') { p.x += dt * 3.4; if (p.x > 17) p.x -= 34; } else if (s.st === 'take') { s.t += dt / 1.1; p.lerpVectors(s.a, s.b, sstep(0, 1, clamp(s.t))); if (s.t >= 1) { s.st = 'off'; glu.sc[i] = 0.0001; if (taken < gly.n) { gly.sc[taken] = 1; gly.sync(); } taken++; refresh();
              if (Gb <= BASE && told < 2) { told = 2; NL.audio.play('success'); clock.set('Glucose trong máu về mức cũ: tế bào β ngừng tiết insulin'); } } } }
        glu.sync();
        if (Gb > BASE && cell !== 'ok') { tHigh += dt; if (tHigh > 9 && told < 3) { told = 3; clock.set(cell === 'broken' ? 'Thụ thể hỏng: insulin nhiều nhưng glucose trong máu không hạ' : 'Kháng insulin: glucose hạ rất chậm, tuỵ phải tiết insulin lâu hơn'); } }
        refresh();
      }
      return { reset, meal, tick };
    })();
    // ======== 2) CẬN TIẾT: tín hiệu khuếch tán tới các tế bào kề bên ========
    const P = (() => { const g = G.para, cells = [];
      const src = ball(g, 0xFDBA74, 1.5, [0, 0, 0]); api.part(src, { name: 'Tế bào phát tín hiệu', sci: 'Sơ đồ', focus: false, onSelect: onR, text: 'Tế bào nhả phân tử tín hiệu vào dịch giữa các tế bào. Tín hiệu cận tiết đi nhanh nhưng chỉ tới được các tế bào ở ngay gần, vì phân tử tín hiệu sớm bị enzyme phân giải hoặc bị tế bào bên cạnh thu lại.' });
      for (let k = 0; k < 8; k++) { const near = k % 2 === 0, a = k * Math.PI / 4 + 0.39, r = near ? 4.3 : 8.4, m = ball(g, 0x93C5FD, 1.3, [Math.cos(a) * r, Math.sin(a) * r * 0.82, 0], { emissive: 0x22C55E, emissiveIntensity: 0 }); cells.push({ m, hits: 0, on: 0, near });
        api.part(m, { name: near ? 'Tế bào kề bên' : 'Tế bào ở xa hơn', sci: 'Sơ đồ', focus: false, onSelect: onR, text: near ? 'Nằm sát tế bào phát tín hiệu nên nhận đủ phân tử tín hiệu và đáp ứng (sáng lên).' : 'Phân tử tín hiệu bị phân giải trước khi tới được đây, nên tế bào này không đáp ứng.' }); }
      const N = 54, d = cloud(api, g, N, dotG(0.17), api.mat(0xF97316, { emissive: 0xF97316, emissiveIntensity: 0.5 })), st = [];
      lb('para', 'Tế bào phát tín hiệu', src, [0, -2.6, 0], '#C2410C'); lb('para', 'Tế bào kề bên', cells[0].m, [2.6, 1.8, 0], '#1D4ED8'); lb('para', 'Tế bào ở xa hơn', cells[1].m, [2.4, 2.2, 0], '#475569');
      function reset() { for (let i = 0; i < N; i++) { st[i] = null; d.sc[i] = 0.0001; } d.sync(); cells.forEach(c => { c.hits = 0; c.on = 0; glow(c.m, 0x22C55E, 0); }); }
      function fire() { for (let i = 0; i < N; i++) { const a = rnd() * 6.283, e = (rnd() - 0.5) * 0.5; st[i] = { v: V(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e) * 0.82, Math.sin(e)).multiplyScalar(2.3 + rnd() * 0.7), life: 1.15 + rnd() * 0.55, t: -rnd() * 0.5 }; d.pos[i].set(0, 0, 0); d.sc[i] = 0.0001; }
        clock.set('Tín hiệu khuếch tán ra xung quanh, tới các tế bào kề bên'); R.after(2.6, () => clock.set('Tín hiệu đã bị phân giải: tế bào ở xa không nhận được')); }
      function tick(dt) { let any = false; for (let i = 0; i < N; i++) { const s = st[i]; if (!s) continue; any = true; s.t += dt; if (s.t < 0) continue; const p = d.pos[i]; if (s.t < dt * 1.5) p.copy(s.v).normalize().multiplyScalar(1.5); p.addScaledVector(s.v, dt); d.sc[i] = s.t > s.life - 0.3 ? Math.max(0.0001, (s.life - s.t) / 0.3) : 1;
            const c = cells.find(q => q.m.position.distanceTo(p) < 1.42); if (c) { c.hits++; if (c.hits >= 3 && !c.on) { c.on = 5; NL.audio.play('click'); } st[i] = null; d.sc[i] = 0.0001; } else if (s.t >= s.life) { st[i] = null; d.sc[i] = 0.0001; } }
        if (any) d.sync(); cells.forEach(c => { if (c.on > 0) { c.on -= dt; glow(c.m, 0x22C55E, Math.min(0.75, c.on * 0.5)); if (c.on <= 0) { c.hits = 0; glow(c.m, 0x22C55E, 0); } } }); }
      return { reset, fire, tick };
    })();
    // ======== 3) QUA SYNAPSE ========
    const S = (() => { const g = G.syn; let busy = false;
      const axon = np(api.mesh(new T.CylinderGeometry(0.75, 0.75, 7.5, 18), api.mat(0xFCD34D, { roughness: 0.6 }), [-2.5, 8.2, 0], g)); axon.rotation.z = 0.5;
      const bulb = ball(g, 0xFCD34D, 3.0, [0, 3.3, 0], { opacity: 0.55, depthWrite: false }); bulb.scale.set(1.2, 0.9, 1);
      api.part(bulb, { name: 'Đầu tận cùng sợi trục (tế bào trước synapse)', sci: 'Sơ đồ', focus: false, onSelect: onR, text: 'Khi xung thần kinh tới, kênh Ca²⁺ mở, Ca²⁺ đi vào làm các túi synapse hoà với màng và nhả chất dẫn truyền thần kinh vào khe synapse (xuất bào).' });
      const post = ball(g, 0x93C5FD, 5.2, [0, -3.1, 0], { emissive: 0x22C55E, emissiveIntensity: 0 }); post.scale.set(1.15, 0.5, 1);
      api.part(post, { name: 'Tế bào sau synapse', sci: 'Sơ đồ', focus: false, onSelect: onR, text: 'Trên màng có thụ thể là kênh ion. Chất dẫn truyền gắn vào thì kênh mở, ion đi qua làm đổi điện thế của màng: tế bào đã nhận được tín hiệu. Tín hiệu chỉ đi một chiều, từ tế bào trước sang tế bào sau synapse.' });
      const vs = []; [[-1.5, 2.1], [0, 1.75], [1.5, 2.1], [-0.8, 3.3], [0.8, 3.3], [0, 4.5]].forEach(q => vs.push({ m: np(ball(g, 0xA855F7, 0.44, [q[0], q[1], 0.4], { opacity: 0.9 })), home: V(q[0], q[1], 0.4) }));
      const ch = [-2.4, -1.2, 0, 1.2, 2.4].map(x => ({ m: np(api.mesh(new T.CylinderGeometry(0.3, 0.3, 0.55, 12), api.mat(0x1D4ED8), [x, -0.62 - x * x * 0.03, 0.4], g)), x, y: -0.62 - x * x * 0.03 }));
      const enz = [-4.1, 4.1].map(x => np(api.mesh(new T.DodecahedronGeometry(0.42), api.mat(0x64748B), [x, 0.0, 0.4], g)));
      const ca = cloud(api, g, 6, dotG(0.16), api.mat(0x22D3EE, { emissive: 0x22D3EE, emissiveIntensity: 0.5 })), caHome = [], NT = 20, nt = cloud(api, g, NT, dotG(0.15), api.mat(0xC026D3, { emissive: 0xC026D3, emissiveIntensity: 0.5 })), ts = [], na = cloud(api, g, 10, dotG(0.13), api.mat(0xF97316, { emissive: 0xF97316, emissiveIntensity: 0.5 })), nas = [];
      for (let i = 0; i < 6; i++) { const sd = i < 3 ? -1 : 1; caHome.push(V(sd * (4.4 + (i % 3) * 0.5), 2.2 + (i % 3) * 0.9, 0.4)); }
      const pulse = np(ball(g, 0xFEF08A, 0.5, [0, 0, 0], { emissive: 0xFACC15, emissiveIntensity: 1 })); pulse.visible = false;
      lb('syn', tx('Đầu tận cùng sợi trục', 'Sợi trục'), [2.6, 5.0, 0], [3.2, 1.6, 0], '#A16207'); lb('syn', 'Túi synapse', vs[5].m, [-3.6, 1.4, 0], '#7E22CE'); lb('syn', 'Khe synapse', [-3.2, 0.1, 0.4], [-3.4, 0, 0], '#0369A1'); lb('syn', tx('Thụ thể (kênh ion)', 'Thụ thể'), ch[4].m, [3.4, -1.0, 0], '#1D4ED8'); lb('syn', 'Tế bào sau synapse', [0, -4.6, 2], [0, -1.2, 0], '#1E3A8A', false);
      function reset() { R.clear(); busy = false; pulse.visible = false; vs.forEach(v => { v.m.visible = true; v.m.position.copy(v.home); }); for (let i = 0; i < 6; i++) ca.pos[i].copy(caHome[i]); ca.sync(); for (let i = 0; i < NT; i++) { ts[i] = { st: 'off' }; nt.sc[i] = 0.0001; } nt.sync(); for (let i = 0; i < na.n; i++) { nas[i] = null; na.sc[i] = 0.0001; } na.sync(); ch.forEach(c => c.m.material.color.setHex(0x1D4ED8)); glow(post, 0x22C55E, 0); }
      function fire() { if (busy) { clock.set('Đang chạy, em chờ một chút'); return; } busy = true; clock.set('Xung thần kinh tới đầu tận cùng sợi trục');
        R.move(pulse, [V(-4.4, 11.6, 0.9), V(-1.2, 5.6, 0.9), V(0, 3.6, 0.9)], 0.8, () => { pulse.visible = false; clock.set('Kênh Ca²⁺ mở: Ca²⁺ đi vào đầu tận cùng'); for (let i = 0; i < 6; i++) { const o = { position: ca.pos[i], visible: true }; R.move(o, [caHome[i].clone(), V((i < 3 ? -1 : 1) * (1.2 + (i % 3) * 0.5), 2.4 + (i % 3) * 0.5, 0.4)], 0.6); }
          R.after(0.8, () => { clock.set('Túi synapse hoà với màng: chất dẫn truyền được nhả vào khe'); [0, 1, 2].forEach(k => R.move(vs[k].m, [vs[k].home.clone(), V(vs[k].home.x, 0.82, 0.4)], 0.45, () => { vs[k].m.visible = false; NL.audio.play('pop'); for (let j = 0; j < 6; j++) { const i = k * 6 + j; if (i >= NT) break; nt.pos[i].set(vs[k].home.x + (rnd() - 0.5) * 0.9, 0.4, 0.4 + (rnd() - 0.5) * 0.6); nt.sc[i] = 1; ts[i] = { st: 'drift', v: V((rnd() - 0.5) * 1.6, -0.5 - rnd() * 0.7, 0) }; } })); });
          R.after(1.9, () => { clock.set('Chất dẫn truyền gắn thụ thể: kênh ion mở, tế bào sau synapse đáp ứng'); ch.forEach((c, k) => { const i = ts.findIndex(s => s.st === 'drift'); if (i < 0) return; ts[i] = { st: 'bind', a: nt.pos[i].clone(), b: V(c.x, c.y + 0.38, 0.4), t: 0 }; c.m.material.color.setHex(0x22C55E); for (let j = 0; j < 2; j++) nas[k * 2 + j] = { t: -j * 0.35, x: c.x, y: c.y }; }); NL.audio.play('ting'); glow(post, 0x22C55E, 0.55); });
          R.after(3.7, () => { clock.set('Tắt tín hiệu: chất dẫn truyền bị phân giải hoặc được thu hồi'); ch.forEach(c => c.m.material.color.setHex(0x1D4ED8)); for (let i = 0; i < NT; i++) { if (ts[i].st === 'off') continue; const up = i % 2 === 0, p = nt.pos[i]; ts[i] = { st: 'clear', a: p.clone(), b: up ? V(p.x * 0.6, 1.5, 0.4) : V(p.x < 0 ? -4.1 : 4.1, 0, 0.4), t: 0 }; } });
          R.after(5.2, () => { glow(post, 0x22C55E, 0); vs.forEach(v => { v.m.visible = true; v.m.position.copy(v.home); }); for (let i = 0; i < 6; i++) ca.pos[i].copy(caHome[i]); ca.sync(); busy = false; clock.set('Synapse sẵn sàng cho xung tiếp theo. Tín hiệu chỉ đi một chiều.'); }); });
      }
      function tick(dt) { ca.sync(); for (let i = 0; i < NT; i++) { const s = ts[i], p = nt.pos[i]; if (!s || s.st === 'off') continue; if (s.st === 'drift') { p.addScaledVector(s.v, dt); if (p.y < -0.25) { p.y = -0.25; s.v.y = Math.abs(s.v.y) * 0.5; } if (p.y > 0.5) { p.y = 0.5; s.v.y = -Math.abs(s.v.y); } if (Math.abs(p.x) > 3.6) s.v.x *= -1; }
          else if (s.st === 'bind') { s.t += dt / 0.4; p.lerpVectors(s.a, s.b, sstep(0, 1, clamp(s.t))); } else if (s.st === 'clear') { s.t += dt / 0.9; p.lerpVectors(s.a, s.b, sstep(0, 1, clamp(s.t))); nt.sc[i] = Math.max(0.0001, 1 - clamp(s.t)); if (s.t >= 1) { s.st = 'off'; nt.sc[i] = 0.0001; } } }
        nt.sync(); for (let i = 0; i < na.n; i++) { const s = nas[i]; if (!s) { na.sc[i] = 0.0001; continue; } s.t += dt / 1.1; const u = clamp(s.t); na.pos[i].set(s.x + Math.sin(u * 5 + i) * 0.12, lerp(s.y + 0.55, s.y - 1.7, u), 0.4); na.sc[i] = s.t < 0 ? 0.0001 : 1 - u * 0.7; if (s.t >= 1) nas[i] = null; } na.sync(); }
      return { reset, fire, tick };
    })();
    // ======== 4) NỐI TRỰC TIẾP qua cầu nối khe ========
    const J = (() => { const g = G.gap, RC = 3.7, CX = 3.45, CH = [-1.4, 0, 1.4];
      const cL = ball(g, 0xFDBA74, RC, [-CX, 0, 0], { opacity: 0.4, depthWrite: false }), cR = ball(g, 0x93C5FD, RC, [CX, 0, 0], { opacity: 0.4, depthWrite: false, emissive: 0x22C55E, emissiveIntensity: 0 });
      api.part(cL, { name: 'Tế bào phát tín hiệu', sci: 'Sơ đồ', focus: false, onSelect: onR, text: 'Tế bào này vừa được kích thích: trong tế bào chất xuất hiện nhiều ion Ca²⁺ (chấm xanh lơ).' }); api.part(cR, { name: 'Tế bào kề bên', sci: 'Sơ đồ', focus: false, onSelect: onL, text: 'Nhận ion và phân tử nhỏ đi thẳng sang qua các kênh nối, không cần thụ thể trên màng. Khi đủ tín hiệu thì tế bào đáp ứng (sáng lên).' });
      const chan = CH.map(y => { const m = api.mesh(new T.CylinderGeometry(0.3, 0.3, 1.5, 14, 1, true), api.mat(0x475569, { side: T.DoubleSide }), [0, y, 0.3], g); m.rotation.z = Math.PI / 2; api.part(m, { name: 'Kênh của cầu nối khe', sci: 'Sơ đồ', focus: false, onSelect: onR, text: 'Kênh protein nối thẳng tế bào chất của hai tế bào động vật kề nhau. Phân tử nhỏ và ion như Ca²⁺ đi qua được; protein lớn và DNA thì không. Ở thực vật, cầu sinh chất giữ vai trò tương tự.' }); return m; });
      const N = 16, ion = cloud(api, g, N, dotG(0.15), api.mat(0x22D3EE, { emissive: 0x22D3EE, emissiveIntensity: 0.6 })), st = [], big = [0, 1].map(i => ({ m: np(ball(g, 0x9333EA, 0.55, [-CX - 0.8 + i * 1.6, -1 + i * 2, 0.3])), v: V(0.9 - i * 0.5, 0.6 + i * 0.3, 0) })); let got = 0, on = 0, live = false;
      lb('gap', 'Tế bào phát tín hiệu', [-CX, RC, 0], [-1.5, 1.4, 0], '#C2410C'); lb('gap', 'Tế bào kề bên', [CX, RC, 0], [1.5, 1.4, 0], '#1D4ED8'); lb('gap', tx('Kênh nối (cầu nối khe)', 'Kênh nối'), chan[0], [0, -3.4, 0], '#334155'); lb('gap', 'Protein lớn', big[1].m, [-2.8, 1.6, 0], '#7E22CE');
      const inCell = (p, sx) => Math.hypot(p.x - sx * CX, p.y, p.z - 0.3) < RC - 0.35 && (sx < 0 ? p.x < -0.78 : p.x > 0.78);
      function reset() { live = false; got = 0; on = 0; for (let i = 0; i < N; i++) { st[i] = null; ion.sc[i] = 0.0001; } ion.sync(); glow(cR, 0x22C55E, 0); }
      function fire() { reset(); live = true; for (let i = 0; i < N; i++) { const a = rnd() * 6.283, r = rnd() * 1.6; ion.pos[i].set(-CX - 0.6 + Math.cos(a) * r, Math.sin(a) * r, 0.3); ion.sc[i] = 1; st[i] = { side: -1, v: V((rnd() - 0.5) * 3, (rnd() - 0.5) * 3, 0), pass: 0 }; } clock.set('Ca²⁺ tăng trong tế bào bên trái, khuếch tán tới các kênh nối'); }
      function tick(dt) { big.forEach(b => { const p = b.m.position; p.addScaledVector(b.v, dt); const q = p.clone(); q.z = 0.3; if (!inCell(q, -1) || Math.hypot(p.x + CX, p.y) > RC - 0.9) { b.v.multiplyScalar(-1); p.addScaledVector(b.v, dt * 2); b.v.applyAxisAngle(V(0, 0, 1), (rnd() - 0.5) * 1.6); } });
        if (!live) return; for (let i = 0; i < N; i++) { const s = st[i], p = ion.pos[i]; if (!s) continue;
          if (s.pass > 0) { s.pass -= dt / 0.5; p.x = lerp(0.85, -0.85, clamp(s.pass)); if (s.pass <= 0) { s.side = 1; got++; s.v.set(1.5 + rnd(), (rnd() - 0.5) * 2, 0); if (got === 1) clock.set('Ion đi thẳng qua kênh nối sang tế bào bên; protein lớn không qua'); if (got === 6) { on = 1; NL.audio.play('ting'); clock.set('Tế bào kề bên đã nhận đủ tín hiệu và đáp ứng'); } } continue; }
          const n = p.clone().addScaledVector(s.v, dt); if (rnd() < dt * 1.5) s.v.applyAxisAngle(V(0, 0, 1), (rnd() - 0.5) * 2.2);
          if (s.side < 0 && n.x > -0.95) { const k = CH.findIndex(y => Math.abs(n.y - y) < 0.34); if (k >= 0) { s.pass = 1; p.set(-0.85, CH[k], 0.3); continue; } }
          if (inCell(n, s.side)) p.copy(n); else { s.v.multiplyScalar(-1); s.v.applyAxisAngle(V(0, 0, 1), (rnd() - 0.5) * 1.2); } }
        ion.sync(); if (on > 0) glow(cR, 0x22C55E, 0.5); }
      return { reset, fire, tick };
    })();
    // ======== điều khiển ========
    const MSG = { endo: 'Nội tiết: hormone theo máu tới tế bào ở xa. Em bấm «Ăn một bữa».', para: 'Cận tiết: tín hiệu chỉ tới các tế bào kề bên. Em bấm «Thả tín hiệu».', syn: 'Synapse: tín hiệu qua một khe rất hẹp. Em bấm «Thả tín hiệu».', gap: 'Nối trực tiếp: ion đi thẳng qua kênh nối. Em bấm «Thả tín hiệu».' };
    let first = true;
    function show(k) { kind = k; Object.keys(G).forEach(q => { G[q].visible = q === k; }); goBtn.textContent = k === 'endo' ? '🍚 Ăn một bữa (glucose trong máu tăng)' : '▶ Thả tín hiệu'; barsN.el.style.display = k === 'endo' ? '' : 'none'; R.clear(); E.reset(); P.reset(); S.reset(); J.reset(); const q = VW[k]; api.flyTo(V(q[0][0], q[0][1], q[0][2]), V(q[1][0], q[1][1], q[1][2]), 0.7); clock.set(first ? 'Bấm «Ăn một bữa» để bắt đầu' : MSG[k]); first = false; }
    api.section('📡 Tín hiệu đi xa, đi gần');
    api.choices({ label: 'Kiểu truyền tin', items: [{ t: 'Nội tiết (đi xa theo máu)', v: 'endo' }, { t: 'Cận tiết (tế bào kề bên)', v: 'para' }, { t: 'Qua synapse', v: 'syn' }, { t: 'Nối trực tiếp', v: 'gap' }], value: 'endo', onPick: show });
    const goBtn = api.button('🍚 Ăn một bữa (glucose trong máu tăng)', () => { if (kind === 'endo') E.meal(); else if (kind === 'para') P.fire(); else if (kind === 'syn') S.fire(); else J.fire(); });
    api.choices({ label: 'Tế bào cơ (kiểu nội tiết)', items: [{ t: 'Bình thường', v: 'ok' }, { t: 'Thụ thể hỏng', v: 'broken' }, { t: 'Kháng insulin', v: 'resist' }], value: 'ok', onPick: v => { cell = v; if (kind === 'endo') { E.reset(); clock.set(v === 'ok' ? 'Tế bào cơ bình thường. Em bấm «Ăn một bữa».' : v === 'broken' ? 'Thụ thể của tế bào cơ bị hỏng. Em bấm «Ăn một bữa» rồi xem glucose.' : 'Tế bào cơ kháng insulin. Em bấm «Ăn một bữa» rồi so với lúc trước.'); } } });
    api.button('↺ Làm lại', () => show(kind));
    const barsN = api.note(''); setBars = h => barsN.set(h);
    api.note('<b>Cách dùng:</b> ở kiểu «Nội tiết», em bấm «Ăn một bữa» rồi theo các chấm tím (insulin) từ tế bào β theo máu tới tế bào cơ; nhìn hai thanh đo ở trên. Sau đó đổi «Tế bào cơ» sang «Thụ thể hỏng» hoặc «Kháng insulin» và làm lại. Ba kiểu truyền tin còn lại: chọn kiểu rồi bấm «Thả tín hiệu».');
    api.note('<b>Bốn kiểu truyền tin.</b> <b>Nội tiết:</b> hormone theo máu tới tế bào đích ở xa; chậm hơn nhưng kéo dài hơn. <b>Cận tiết:</b> phân tử tín hiệu khuếch tán tới tế bào kề bên; nhanh nhưng ngắn. <b>Synapse</b> là một kiểu cận tiết đặc biệt giữa tế bào thần kinh và tế bào đích, qua một khe rất hẹp. <b>Nối trực tiếp:</b> ion và phân tử nhỏ đi thẳng qua cầu nối khe (động vật) hoặc cầu sinh chất (thực vật). Ngoài ra còn kiểu tự tiết: tế bào đáp ứng với chính tín hiệu mình tiết ra.');
    api.note('<b>Điều hoà ngược.</b> Glucose trong máu tăng thì tế bào β tiết insulin; insulin làm tế bào cơ lấy glucose, glucose trong máu hạ; glucose hạ thì tế bào β ngừng tiết. Khi tế bào đích kháng insulin, glucose hạ chậm nên tuỵ phải tiết nhiều insulin hơn: đó là tình trạng ở giai đoạn đầu của đái tháo đường type 2.');
    api.note('⚠️ Cả tab này là <b>sơ đồ, không theo tỉ lệ</b>: ngoài đời tuyến tuỵ nằm trong ổ bụng, rất xa các bắp cơ so với kích thước một tế bào; hình dạng tế bào, số hạt, tốc độ và thời gian đều là minh hoạ. Hai thanh «Glucose trong máu», «Insulin trong máu» chỉ cho biết nhiều hay ít, không phải số đo.');
    K.source(api, 'Bốn kiểu truyền tin, cầu nối khe, thụ thể đặc hiệu: OpenStax Biology for AP Courses 2e, mục 9.1. Tế bào β chiếm khoảng 75% tế bào đảo tuỵ, điều hoà ngược giữa glucose và insulin, tế bào đích, đái tháo đường type 2: OpenStax Anatomy & Physiology 2e, mục 17.9. Các bước ở synapse, ba cách tắt tín hiệu, truyền một chiều: LibreTexts General Biology (Boundless), mục 35.6 (CC BY-SA 4.0). Tế bào cơ kháng insulin: Petersen & Shulman 2018, Physiol Rev 98:2133–2223, doi:10.1152/physrev.00063.2017.');
    api.data(() => ({ title: 'Bốn kiểu truyền tin giữa các tế bào', sub: 'Theo OpenStax Biology for AP Courses 2e, mục 9.\u20601.', table: { head: ['Kiểu', 'Tín hiệu đi bằng cách nào', 'Tới đâu', 'Nhanh hay chậm', 'Ví dụ trong mô hình'], rows: [
      ['Nội tiết', 'Hormone theo máu', 'Tế bào đích ở xa', 'Chậm hơn, kéo dài hơn', 'Insulin từ tế bào β tới tế bào cơ'], ['Cận tiết', 'Khuếch tán trong dịch giữa các tế bào', 'Tế bào kề bên', 'Nhanh, ngắn; tín hiệu sớm bị phân giải', 'Tế bào phát tín hiệu và vòng tế bào quanh nó'],
      ['Qua synapse', 'Chất dẫn truyền thần kinh qua khe synapse', 'Một tế bào đích ngay sát', 'Rất nhanh, một chiều', 'Đầu tận cùng sợi trục và tế bào sau synapse'], ['Nối trực tiếp', 'Ion, phân tử nhỏ qua cầu nối khe hoặc cầu sinh chất', 'Tế bào dính liền', 'Không cần thụ thể trên màng', 'Ca²⁺ qua kênh nối']] } }));
    show('endo');
    api.onFrame(dtRaw => { const dt = Math.min(0.05, dtRaw); R.tick(dt); if (kind === 'endo') E.tick(dt); else if (kind === 'para') P.tick(dt); else if (kind === 'syn') S.tick(dt); else J.tick(dt); });
  }

  reg('TBM41', { title: 'Thông tin giữa các tế bào', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng',
    tabs: [{ t: 'Tín hiệu tới đích', v: 'far' }, { t: 'Ở tế bào đích', v: 'mem' }],
    build(api, tab) { if (tab === 'mem') tbm41mem(api); else tbm41far(api); } });

  // ===================== 4.2 · CHU KÌ TẾ BÀO, ĐIỂM KIỂM SOÁT VÀ UNG THƯ (TBM42) =====================
  // Vật thật: (1) một tế bào người nuôi cấy đi hết một chu kì khoảng 24 giờ; (2) hai phân tử điều khiển: CDK2 có và không có cyclin A (PDB 1HCK, 1FIN), vùng lõi của p53 bám DNA (PDB 1TUP, chuỗi B);
  // (3) một mảnh biểu bì da người có khối u đang hình thành.
  // Nguồn đã đọc (ghi trong sổ nguồn Khu 4): OpenStax Biology 2e, mục 10.1, 10.2; OpenStax Biology for AP Courses 2e, mục 10.3, 10.4 (cùng nội dung với Biology 2e); Cooper 2000, The Cell, 2nd ed.
  // (NCBI Bookshelf NBK9876 «The Eukaryotic Cell Cycle», NBK9963 «The Development and Causes of Cancer»); OpenStax Anatomy and Physiology, mục 5.1, 5.4; PDB-101 Molecule of the Month số 31 (p53);
  // tóm tắt bài Jeffrey và cs. 1995 (doi:10.1038/376313a0) và Cho và cs. 1994 (doi:10.1126/science.8023157) theo PubMed; bản ghi RCSB PDB 1HCK, 1FIN, 1TUP.
  // Minh hoạ (có ghi rõ trong mô hình): bộ nhiễm sắc thể rút gọn 2n = 4; chiều cao các thanh cyclin và p53; thời gian sửa DNA; độ dài từng kì trong pha M (chia đều); số tế bào, số lớp và nhịp phân chia trong mảnh mô.
  const C42 = { g1: 0x14B8A6, s: 0xF59E0B, g2: 0x8B5CF6, m: 0xEF4444, mem: 0x7DD3FC, cyto: 0xE0F2FE, nuc: 0xA78BFA, mom: 0xE11D48, dad: 0x2563EB, mom2: 0xFB7185, dad2: 0x60A5FA, cen: 0xEAB308, spin: 0x64748B, hurt: 0xF97316, mut: 0x7E22CE, ok: 0x22C55E, stop: 0xEF4444 };
  const PH42 = [['G1', 'g1', '#0F766E'], ['S', 's', '#B45309'], ['G2', 'g2', '#6D28D9'], ['M', 'm', '#B91C1C']];
  const HRS42 = { os: { n: 'OpenStax Biology 2e', h: [9, 10, 4.5, 0.5] }, co: { n: 'Cooper (2000)', h: [11, 8, 4, 1] } };
  const SUB42 = ['kì đầu', 'kì giữa', 'kì sau', 'kì cuối', 'chia tế bào chất'];
  const hm42 = t => { const m = Math.round(t * 60), h = Math.floor(m / 60), mm = m % 60; return h + ' giờ' + (mm ? ' ' + (mm < 10 ? '0' : '') + mm + ' phút' : ''); };

  // ---------------- tab 1: một vòng chu kì ----------------
  function tbm42cycle(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(4207), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    api.view({ pos: [0.6, sm ? 2.1 : 1.6, sm ? 23.5 : 22.5], target: [0.6, sm ? 2.1 : 1.6, 0], min: 7, max: 90 }); api.homeView(true);   // màn hình thấp: hàng tab xuống dòng thứ hai nên cảnh lùi ra và hạ xuống
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api), TAU = Math.PI * 2, YAX = V(0, 1, 0);
    const ease = x => x * x * (3 - 2 * x);

    // ======== vòng tròn chu kì (đồng hồ chạy theo chiều kim, bắt đầu G1 ở đỉnh) ========
    const W = api.group(root, [-5.5, 0, 0]), RW = 3.3, ZB = 2.7, ZY = RW + 1.15, ang = f => Math.PI / 2 - TAU * f, ringP = (f, r, z) => V(Math.cos(ang(f)) * (r == null ? RW : r), Math.sin(ang(f)) * (r == null ? RW : r), z || 0);
    const INFO = [
      { name: 'Pha G1', sci: 'Kì trung gian · G = gap (khoảng nghỉ)', rows: [['Độ dài trong chu kì 24 giờ', 'khoảng 9 giờ (OpenStax) · 11 giờ (Cooper)'], ['Nhiễm sắc thể', 'mỗi chiếc là 1 sợi đơn, dãn xoắn']], text: 'Tế bào vừa sinh ra lớn lên, tích nguyên liệu và năng lượng để chuẩn bị nhân đôi DNA. Nhìn dưới kính gần như không thấy gì đổi, nhưng bên trong tế bào hoạt động hoá sinh rất mạnh. Gần cuối G1 có điểm kiểm soát G1.' },
      { name: 'Pha S', sci: 'Kì trung gian · S = synthesis (tổng hợp DNA)', rows: [['Độ dài trong chu kì 24 giờ', 'khoảng 10 giờ (OpenStax) · 8 giờ (Cooper)'], ['Lượng DNA trong nhân', 'tăng dần tới gấp đôi'], ['Số nhiễm sắc thể', 'không đổi']], text: 'DNA nhân đôi: mỗi nhiễm sắc thể thành 2 chromatid chị em giống hệt nhau, dính nhau ở tâm động. Trung thể cũng nhân đôi trong pha này. Cooper (2000) ghi lượng DNA là 2n ở G1 và 4n sau pha S; đó là lượng DNA đo bằng máy, không phải số nhiễm sắc thể.' },
      { name: 'Pha G2', sci: 'Kì trung gian', rows: [['Độ dài trong chu kì 24 giờ', 'khoảng 4,5 giờ (OpenStax) · 4 giờ (Cooper)'], ['Nhiễm sắc thể', 'mỗi chiếc gồm 2 chromatid chị em']], text: 'Tế bào lớn tiếp, bổ sung năng lượng và tổng hợp các protein cần cho việc phân chia nhiễm sắc thể. Cuối G2 có điểm kiểm soát G2: DNA phải nhân đôi xong và không hỏng thì tế bào mới được vào pha M.' },
      { name: 'Pha M', sci: 'Phân bào: nguyên phân và chia tế bào chất', rows: [['Độ dài trong chu kì 24 giờ', 'khoảng 0,5 giờ (OpenStax) · 1 giờ (Cooper)']], text: 'Pha ngắn nhất nhưng tế bào đổi hình dạng nhiều nhất: nhiễm sắc thể co xoắn, xếp hàng, tách đôi, rồi tế bào chất chia làm hai. Vì cung M trên vòng tròn rất ngắn, mô hình phóng to pha M thành thanh 5 đoạn ở phía trên.' }];
    const SUBINFO = [
      ['Kì đầu', 'Nhiễm sắc thể co xoắn lại, màng nhân tan thành các túi nhỏ, hai trung thể tách về hai cực và thoi phân bào hình thành. OpenStax tách thêm một «kì trước giữa» (thể động hình thành ở tâm động, vi ống từ hai cực bám vào); ở đây gộp vào kì đầu theo cách chia 4 kì quen dùng ở trường.'],
      ['Kì giữa', 'Các nhiễm sắc thể kép xếp thành một hàng trên mặt phẳng xích đạo. Hai chromatid chị em còn dính nhau nhờ protein cohesin. Điểm kiểm soát M nằm ở cuối kì này.'],
      ['Kì sau', 'Cohesin bị phân giải; hai chromatid chị em tách nhau và được kéo về hai cực. Bước này không đảo ngược được, nên tế bào phải chắc chắn mọi nhiễm sắc thể đã gắn thoi đúng trước khi bắt đầu.'],
      ['Kì cuối', 'Nhiễm sắc thể tới hai cực rồi dãn xoắn; màng nhân hình thành lại quanh mỗi bộ nhiễm sắc thể; thoi phân bào tan đi.'],
      ['Chia tế bào chất', 'Ở tế bào động vật, một vòng sợi actin nằm ngay dưới màng, tại vị trí mặt phẳng xích đạo cũ, thắt lại thành rãnh phân cắt sâu dần cho tới khi tế bào mẹ tách thành hai tế bào con.']];
    const gateMat = () => api.mat(C42.ok, { emissive: C42.ok, emissiveIntensity: 0.4, roughness: 0.4 });
    const setGate = (m, closed) => { const c = closed ? C42.stop : C42.ok; m.material.color.setHex(c); m.material.emissive.setHex(c); m.material.emissiveIntensity = closed ? 0.85 : 0.4; };
    const mkGate = (parent, f, info) => { const m = api.mesh(new T.BoxGeometry(1.2, 0.16, 0.98), gateMat(), null, parent); m.position.copy(ringP(f)); m.rotation.z = ang(f); api.part(m, Object.assign({ focus: false, onSelect: onL }, info)); return m; };
    const GI = {
      g1: { name: 'Điểm kiểm soát G1', sci: 'Gần cuối G1 · xanh: mở, đỏ: đang chặn', rows: [['Xét', 'kích thước tế bào, dự trữ, DNA có hỏng không'], ['Không đạt', 'dừng để sửa, hoặc rời chu kì vào G0']], text: 'Đây là lúc tế bào «cam kết» phân chia; yếu tố tăng trưởng từ ngoài giữ vai trò lớn. Khi DNA hỏng, protein p53 dừng chu kì và gọi enzyme sửa chữa; không sửa được thì p53 cho tế bào chết theo chương trình. p53 còn bật p21, protein khoá phức hợp Cdk–cyclin (OpenStax Biology 2e, mục 10.\u20603).' },
      g2: { name: 'Điểm kiểm soát G2', sci: 'Chỗ chuyển từ G2 sang M · xanh: mở, đỏ: đang chặn', rows: [['Xét', 'mọi nhiễm sắc thể đã nhân đôi xong, DNA không hỏng'], ['Không đạt', 'dừng để nhân đôi nốt hoặc sửa DNA']], text: 'Tế bào chỉ được vào phân bào khi toàn bộ DNA đã nhân đôi xong và không hỏng; kích thước và dự trữ protein cũng được xét lại (OpenStax Biology 2e, mục 10.\u20603).' },
      m: { name: 'Điểm kiểm soát M', sci: 'Cuối kì giữa · còn gọi là điểm kiểm soát thoi phân bào', rows: [['Xét', 'thể động của từng cặp chromatid chị em đã gắn vào sợi thoi từ hai cực đối diện'], ['Không đạt', 'chờ, chưa cho chromatid tách']], text: 'Kì sau không đảo ngược được, nên chu kì dừng ở kì giữa cho tới khi mọi nhiễm sắc thể gắn thoi đúng từ cả hai cực (OpenStax Biology 2e, mục 10.\u20603).' } };
    const SRC = {}; let src = 'os';
    Object.keys(HRS42).forEach(k => { const g = api.group(W), h = HRS42[k].h, b = [0]; h.forEach(x => b.push(b[b.length - 1] + x)); const fG1 = (b[1] - 0.07 * h[0]) / 24;
      h.forEach((x, i) => { const f0 = b[i] / 24, df = x / 24, m = api.mesh(new T.TorusGeometry(RW, 0.34, 14, Math.max(8, Math.round(df * 150)), TAU * df), api.mat(C42[PH42[i][1]], { roughness: 0.45 }), null, g); m.rotation.z = ang(f0 + df); api.part(m, Object.assign({ focus: false, onSelect: onL }, INFO[i]));
        const fm = f0 + df / 2, rr = i === 3 ? RW - 1.05 : RW - 0.95, p = ringP(fm, rr, 0.2); api.textSprite(PH42[i][0], { size: 64, h: 0.9, bg: PH42[i][2], pos: [p.x, p.y, p.z], parent: g }); });
      const gate = { g1: mkGate(g, fG1, GI.g1), g2: mkGate(g, b[3] / 24, GI.g2) };
      np(api.lineBetween(ringP(b[3] / 24, RW + 0.36), V(-ZB, ZY - 0.26, 0), 0.02, 0x94A3B8, g)); np(api.lineBetween(ringP(1, RW + 0.36), V(ZB, ZY - 0.26, 0), 0.02, 0x94A3B8, g));
      const g0p = ringP(fG1, RW + 1.45, 0), g0 = api.mesh(new T.SphereGeometry(0.34, 22, 14), api.mat(0x94A3B8, { roughness: 0.6 }), [g0p.x, g0p.y, 0], g); np(api.lineBetween(ringP(fG1, RW + 0.5), ringP(fG1, RW + 1.12), 0.025, 0x94A3B8, g));
      api.part(g0, { name: 'G0 (pha nghỉ)', sci: 'Ngoài chu kì', focus: false, onSelect: onL, text: 'Tế bào rời chu kì: vẫn sống và làm việc nhưng không chuẩn bị phân chia. Có tế bào chỉ nghỉ tạm, như nguyên bào sợi ở da, sẽ phân chia lại khi cần lành vết thương; tế bào cơ tim trưởng thành và tế bào thần kinh thì ở G0 suốt đời (OpenStax Biology 2e, mục 10.\u20602; Cooper 2000).' });
      SRC[k] = { g, h, b, gate, tG1: fG1 * 24, g0p, g0 }; g.visible = k === src; });
    const S = () => SRC[src];
    api.textSprite('Chu kì 24 giờ', { size: 56, h: 0.74, bg: '#334155', pos: [0, 0, 0.1], parent: W });
    const subM = SUBINFO.map((s, i) => { const w = 2 * ZB / 5, m = api.mesh(new T.BoxGeometry(w - 0.09, 0.46, 0.46), api.mat([0xFCA5A5, 0xF87171, 0xEF4444, 0xDC2626, 0xB91C1C][i], { roughness: 0.5 }), [-ZB + w * (i + 0.5), ZY, 0], W);
      api.part(m, { name: s[0], sci: 'Pha M phóng to · đoạn ' + (i + 1) + ' trong 5', focus: false, onSelect: onL, text: s[1] + ' (Độ dài 5 đoạn trên thanh chia đều cho dễ nhìn, không phải số đo.)' }); return m; });
    const gateM = api.mesh(new T.BoxGeometry(0.14, 0.95, 0.95), gateMat(), [-ZB + 2 * (2 * ZB / 5), ZY, 0], W); api.part(gateM, Object.assign({ focus: false, onSelect: onL }, GI.m));
    const hand = api.mesh(new T.SphereGeometry(0.3, 24, 16), api.mat(0xFFFFFF, { emissive: 0xFDE68A, emissiveIntensity: 0.7, roughness: 0.3 }), [0, RW, 0.5], W); np(api.mesh(new T.TorusGeometry(0.43, 0.05, 8, 30), api.mat(0x0F172A), null, hand));
    const handZ = np(api.mesh(new T.ConeGeometry(0.2, 0.42, 14), api.mat(0xFFFFFF, { emissive: 0xFDE68A, emissiveIntensity: 0.7 }), [-ZB, ZY + 0.55, 0], W)); handZ.rotation.z = Math.PI; handZ.visible = false;

    // ======== tế bào (cắt đôi theo mặt phẳng thẳng đứng; nội dung nằm phía trước mặt cắt) ========
    const CX = 6.0, CS = 1.15, CGW = api.group(root, [CX, 0.6, 0]), CG = api.group(CGW), R0 = 2.7, GROW = Math.pow(2, 1 / 3), RN = 1.42, NPF = 61, PX = 2.25, ZC = 0.32;
    CGW.scale.setScalar(CS);
    const shellG = api.group(CG); shellG.rotation.z = -Math.PI / 2;
    const memMat = api.mat(C42.mem, { roughness: 0.55, side: T.DoubleSide }), cytoMat = api.mat(C42.cyto, { opacity: 0.6, roughness: 0.9, depthWrite: false, side: T.DoubleSide }), edgeMat = api.mat(0x0284C7, { roughness: 0.6, side: T.DoubleSide });
    const shell = dynLathe(api, shellG, NPF, 30, memMat, Math.PI), face = cutFace(api, shellG, NPF, cytoMat), rib = cutRibbon(api, shellG, NPF, edgeMat); let shKey = '';
    function setShell(rad, d) { const key = rad.toFixed(3) + '|' + d.toFixed(3); if (key === shKey) return; shKey = key; const D = [], a = d + rad, n = 240;
      for (let i = 0; i <= n; i++) { const u = -a + 2 * a * i / n, du = Math.abs(u) - d; D.push([u, Math.sqrt(Math.max(0, rad * rad - du * du))]); }
      if (d > 0.03) smoothAt(D, n / 2, 7, 3); D[0][1] = 0; D[n][1] = 0; const P = resample(D, NPF); shell.set(P); face.set(P, 0); rib.set(P, 0.07, 0.015); }
    const mkNuc = name => { const g = api.group(CG), m1 = api.mat(C42.nuc, { opacity: 0.6, roughness: 0.6, side: T.DoubleSide }), m2 = api.mat(0xEDE9FE, { opacity: 0.55, depthWrite: false, side: T.DoubleSide }), m3 = api.mat(0x6D28D9, { roughness: 0.5 });
      const bowl = api.mesh(new T.SphereGeometry(RN, 30, 18, Math.PI, Math.PI), m1, null, g); np(api.mesh(new T.CircleGeometry(RN, 44), m2, [0, 0, 0.03], g)); np(api.mesh(new T.TorusGeometry(RN, 0.045, 8, 56), m3, [0, 0, 0.04], g));
      api.part(bowl, { name: 'Nhân tế bào', sci: name, focus: false, onSelect: onR, text: 'Nơi chứa các nhiễm sắc thể. Suốt kì trung gian (G1, S, G2) nhân có màng nhân bao quanh. Vào đầu pha M, màng nhân tan thành các túi nhỏ để thoi phân bào tới được nhiễm sắc thể; tới kì cuối, màng nhân hình thành lại quanh mỗi bộ nhiễm sắc thể.' });
      return { g, bowl, set(o, x, sc) { m1.opacity = 0.6 * o; m2.opacity = 0.55 * o; m3.opacity = o; g.visible = o > 0.03; g.position.x = x || 0; g.scale.setScalar(sc || 1); } }; };
    const nucM = mkNuc('Nhân của tế bào mẹ'), nucA = mkNuc('Nhân của tế bào con'), nucB = mkNuc('Nhân của tế bào con');
    // ---- nhiễm sắc thể: bộ rút gọn 2n = 4 (cặp dài, cặp ngắn; đỏ: từ mẹ, xanh: từ bố) ----
    const NK = 8, NPT = 10, CHD = [{ len: 1.36, cf: 0.42, col: C42.mom, ter: [-0.58, 0.5], py: 1.55, nm: 'Nhiễm sắc thể dài, nguồn gốc từ mẹ' }, { len: 1.36, cf: 0.42, col: C42.dad, ter: [0.56, -0.52], py: -1.55, nm: 'Nhiễm sắc thể dài, nguồn gốc từ bố' },
      { len: 0.9, cf: 0.36, col: C42.mom2, ter: [0.6, 0.56], py: 0.5, nm: 'Nhiễm sắc thể ngắn, nguồn gốc từ mẹ' }, { len: 0.9, cf: 0.36, col: C42.dad2, ter: [-0.55, -0.58], py: -0.48, nm: 'Nhiễm sắc thể ngắn, nguồn gốc từ bố' }];
    const CH = CHD.map((c, ci) => { const cg = api.group(CG), thr = []; let p = V((rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, ZC), dir = V(rnd() - 0.5, rnd() - 0.5, 0).normalize(); const rb = 0.42 + c.len * 0.08;
      for (let i = 0; i < NPT; i++) { thr.push(p.clone()); dir.applyAxisAngle(V(0, 0, 1), (rnd() - 0.5) * 2.6).normalize(); p = p.clone().addScaledVector(dir, c.len * 0.3); const l = Math.hypot(p.x, p.y); if (l > rb) { p.x *= rb / l * 0.82; p.y *= rb / l * 0.82; dir.negate(); } p.z = ZC - 0.1 + rnd() * 0.28; }
      const sis = [0, 1].map(k => { const g = api.group(cg), mat = api.mat(c.col, { roughness: 0.45 }), sg = k ? 1 : -1, frames = [], pts = [];
        const th = thr.map((q, i) => k ? q.clone().add(V(0.075 + Math.sin(i * 1.7) * 0.02, 0.055, -0.07)) : q.clone()), rod = []; for (let i = 0; i < NPT; i++) { const s = i / (NPT - 1), a = (s - c.cf) / Math.max(c.cf, 1 - c.cf); rod.push(V(sg * (0.06 + 0.11 * Math.abs(a)), (s - c.cf) * c.len, ZC)); }
        for (let j = 0; j < NK; j++) { const u = ease(j / (NK - 1)), P = th.map((q, i) => q.clone().lerp(rod[i], u)); pts.push(P); const m = api.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P, false, 'centripetal'), j ? 30 : 72, lerp(0.034, 0.118, j / (NK - 1)), 6, false), mat, null, g); m.visible = false; frames.push(m); }
        api.hitbox(0.85, 0.85, 0.5, [0, 0, ZC], g, cg);
        return { g, mat, frames, pts, cur: -1, nIdx: frames[0].geometry.index.count, show(u, frac) { const j = Math.round(clamp(u) * (NK - 1)); if (j !== this.cur) { if (this.cur >= 0) frames[this.cur].visible = false; frames[j].visible = true; this.cur = j; }
            if (j === 0) { const f = frac == null ? 1 : clamp(frac), per = 36, half = Math.round(f * 36) * per; frames[0].geometry.setDrawRange(this.nIdx / 2 - half, 2 * half); } }, at(i, u) { return pts[Math.round(clamp(u) * (NK - 1))][i]; } }; });
      api.part(cg, { name: c.nm, sci: 'Bộ rút gọn 2n = 4 (tế bào người thật: 2n = 46)', focus: false, onSelect: onR, rows: [['G1', '1 sợi đơn, dãn xoắn'], ['Sau pha S', '2 chromatid chị em dính ở tâm động'], ['Kì giữa', 'co xoắn mạnh nhất']], text: 'Trong phần lớn chu kì, mỗi nhiễm sắc thể là một sợi mảnh, dài, nằm trong vùng riêng của nó trong nhân. Sau pha S nó gồm 2 chromatid chị em giống hệt nhau. Tới pha M nó co xoắn lại thành dạng que thấy được dưới kính hiển vi quang học (hai chromatid dính nhau rộng khoảng 1 µm, theo OpenStax Biology 2e, mục 10.\u20601).' });
      return { c, cg, sis }; });
    // vết hỏng (cam) và đột biến (tím) trên nhiễm sắc thể
    const hurt = np(api.mesh(new T.IcosahedronGeometry(0.17, 0), api.mat(C42.hurt, { emissive: C42.hurt, emissiveIntensity: 0.9 }), null, CG)); hurt.visible = false;
    const mutM = CH.map(() => [0, 1].map(() => { const m = np(api.mesh(new T.OctahedronGeometry(0.13, 0), api.mat(C42.mut, { emissive: C42.mut, emissiveIntensity: 0.7 }), null, CG)); m.visible = false; return m; }));
    // trung thể (mỗi trung thể gồm 2 trung tử vuông góc), thoi phân bào
    const mkCen = () => { const g = api.group(CG), mt = api.mat(C42.cen, { emissive: C42.cen, emissiveIntensity: 0.35, roughness: 0.4 }), a = api.mesh(new T.CylinderGeometry(0.06, 0.06, 0.24, 10), mt, null, g), b = api.mesh(new T.CylinderGeometry(0.06, 0.06, 0.24, 10), mt, [0.13, 0.02, 0], g); b.rotation.z = Math.PI / 2; a.rotation.x = 0.5;
      api.part(g, { name: 'Trung thể', sci: 'Gồm 2 trung tử xếp vuông góc', focus: false, onSelect: onR, text: 'Trung thể nhân đôi trong pha S. Vào đầu pha M, hai trung thể đi về hai cực của tế bào và tạo ra thoi phân bào bằng vi ống. Tế bào động vật có trung tử trong trung thể; tế bào thực vật và phần lớn nấm không có trung tử (OpenStax Biology 2e, mục 10.\u20602).' }); api.hitbox(0.7, 0.7, 0.7, null, g, g); return g; };
    const cenA = mkCen(), cenB = mkCen(), spinMat = api.mat(C42.spin, { opacity: 0, roughness: 0.7 }), fibG = new T.CylinderGeometry(0.02, 0.02, 1, 5), fib = []; for (let i = 0; i < 12; i++) { const m = np(api.mesh(fibG, spinMat, null, CG)); m.visible = false; fib.push(m); }
    const stick = (m, A, B) => { const d = B.clone().sub(A), l = d.length(); if (l < 1e-4) { m.visible = false; return; } m.visible = true; m.position.copy(A).addScaledVector(d, 0.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(YAX, d.multiplyScalar(1 / l)); };
    // bóng mờ của tế bào con còn lại sau khi chia (mô hình theo tiếp một tế bào con)
    const ghost = np(api.mesh(new T.SphereGeometry(R0, 28, 18, Math.PI, Math.PI), api.mat(C42.mem, { opacity: 0, side: T.DoubleSide, depthWrite: false }), null, CGW)); ghost.visible = false; let ghostT = 9, shift = 0;
    // các mảnh khi tế bào chết theo chương trình
    const bleb = cloud(api, CG, 12, new T.SphereGeometry(0.42, 14, 10), api.mat(C42.mem, { roughness: 0.6 })); const blebDir = []; for (let i = 0; i < bleb.n; i++) { const a = rnd() * TAU, e = (rnd() - 0.5) * 1.2; blebDir.push(V(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), 0.25 + rnd() * 0.5)); bleb.sc[i] = 0.0001; } bleb.sync();

    // ======== trạng thái ========
    const DUR = [6, 7, 4.5, 14]; let offS = 0, t = 0, run = false, hold = null, dead = 0, dmg = 0, sev = 1, willFix = false, p53ok = true, gf = true, unatt = false, muts = [], ndiv = 0, said = '', saidT = 0, p53v = 0.08, hurtCh = 0, lastLed = '', lastCyc = '', fr = 0;
    const phaseOf = tt => { const b = S().b; let i = 0; while (i < 3 && tt >= b[i + 1]) i++; return { i, q: clamp((tt - b[i]) / S().h[i]) }; };
    const tM = () => S().b[3] + 0.4 * S().h[3];
    const progOf = tt => { const p = phaseOf(tt), tot = DUR[0] + DUR[1] + DUR[2] + DUR[3]; let a = 0; for (let k = 0; k < p.i; k++) a += DUR[k]; return (a + p.q * DUR[p.i]) / tot; };
    const timeOf = pr => { const tot = DUR[0] + DUR[1] + DUR[2] + DUR[3]; let a = clamp(pr) * tot, i = 0; while (i < 3 && a >= DUR[i]) { a -= DUR[i]; i++; } return Math.min(23.999, S().b[i] + clamp(a / DUR[i]) * S().h[i]); };
    const say = (h, keep) => { said = h; saidT = keep || 5; pill.set(h); };
    const baseMsg = () => { const p = phaseOf(t); if (p.i === 0) return 'G1: tế bào lớn lên, chuẩn bị nguyên liệu để nhân đôi DNA'; if (p.i === 1) return 'Pha S: DNA đang nhân đôi, mỗi nhiễm sắc thể thành 2 chromatid'; if (p.i === 2) return 'G2: tế bào lớn tiếp, chuẩn bị cho phân bào';
      const k = Math.min(4, Math.floor(p.q * 5)); return 'Pha M · ' + ['kì đầu: nhiễm sắc thể co xoắn, màng nhân tan, thoi hiện ra', 'kì giữa: nhiễm sắc thể xếp hàng ở mặt phẳng xích đạo', 'kì sau: hai chromatid chị em tách nhau về hai cực', 'kì cuối: nhiễm sắc thể dãn xoắn, màng nhân hình thành lại', 'chia tế bào chất: màng thắt lại, thành 2 tế bào con'][k]; };

    // ---- dựng hình theo thời điểm t ----
    const tmpA = V(0, 0, 0), tmpB = V(0, 0, 0);
    function pose() { const p = phaseOf(t), ip = p.i, q = p.q, inter = ip < 3, qM = inter ? 0 : q, grow = inter ? lerp(1, GROW, (S().b[ip] + q * S().h[ip]) / S().b[3]) : GROW;
      const cyt = sstep(0.66, 1, qM), rad = lerp(R0 * grow, R0, cyt), d = cyt * R0; setShell(dead ? rad * lerp(1, 0.55, clamp(dead / 2.5)) : rad, d);
      const cond = inter ? 0 : qM < 0.6 ? sstep(0, 0.17, qM) : 1 - sstep(0.6, 0.8, qM), env = inter ? 1 : qM < 0.5 ? 1 - sstep(0.1, 0.2, qM) : 0, env2 = inter ? 0 : sstep(0.62, 0.8, qM);
      const toPlate = inter ? 0 : sstep(0.12, 0.2, qM), sep = inter ? 0 : sstep(0.4, 0.6, qM), xs = lerp(0, PX - 0.5, sep), xd = lerp(PX - 0.5, R0, cyt), rep = ip === 0 ? 0 : ip === 1 ? q : 1;
      nucM.set(env * (dead ? clamp(1 - dead / 2) : 1), 0, lerp(1, 1.08, (grow - 1) / (GROW - 1))); nucA.set(env2, -xd, 0.86); nucB.set(env2, xd, 0.86);
      const relax = inter ? 0 : sstep(0.6, 0.8, qM);   // kì cuối: nhiễm sắc thể về vùng riêng trong nhân con
      CH.forEach((ch, ci) => { const c = ch.c, ter = V(c.ter[0], c.ter[1], 0), off = ci === 2 && !inter && qM < 0.62 ? offS * toPlate : 0;
        ch.sis.forEach((s, k) => { const sg = k ? 1 : -1, vis = (k === 0 || rep > 0) && !(dead > 1.2); s.g.visible = vis; if (!vis) return; s.show(cond, k === 1 && ip === 1 ? rep : 1);
          const home = ter.clone().multiplyScalar(1 - toPlate).add(V(off, c.py * toPlate, 0)), away = V(sg * (sep < 1 ? xs : xd) + off * (1 - sep), c.py * (1 - relax) + ter.y * 0.86 * relax, 0).add(V(ter.x * 0.86 * relax, 0, 0));
          s.g.position.copy(sep > 0 ? away : home); s.g.rotation.z = (ci % 2 ? -1 : 1) * 0.1 * toPlate * (1 - relax); }); });
      // trung thể: 1 cái ở G1, nhân đôi trong pha S, đi về hai cực ở kì đầu
      const cdup = ip === 0 ? 0 : ip === 1 ? sstep(0.25, 0.8, q) : 1, toPole = inter ? 0 : sstep(0.03, 0.18, qM), a0 = V(-0.22, RN + 0.42, ZC), b0 = V(0.22 * cdup - 0.22 * (1 - cdup), RN + 0.42, ZC), back = inter ? 0 : sstep(0.62, 0.86, qM), bump = toPole > 0 && toPole < 1 ? Math.sin(toPole * Math.PI) * 0.9 : 0;
      cenA.position.copy(a0).lerp(tmpA.set(-PX, 0.02, ZC), toPole); cenA.position.y += bump; cenB.position.copy(b0).lerp(tmpB.set(PX, 0.02, ZC), toPole); cenB.position.y += bump;
      if (back > 0) { cenA.position.lerp(tmpA.set(-xd - 0.15, RN * 0.86 + 0.42, ZC), back); cenB.position.lerp(tmpB.set(xd - 0.15, RN * 0.86 + 0.42, ZC), back); }
      cenB.visible = cdup > 0.02 && !(dead > 1.2); cenA.visible = !(dead > 1.2); cenB.scale.setScalar(Math.max(0.001, cdup));
      // thoi phân bào: 8 sợi tới tâm động + 4 sợi nối hai cực
      const so = inter ? 0 : sstep(0.13, 0.2, qM) * (1 - sstep(0.6, 0.72, qM)); spinMat.opacity = so * 0.9; let fi = 0;
      if (so > 0.02) { const pl = cenA.position, pr = cenB.position; CH.forEach((ch, ci) => ch.sis.forEach((s, k) => { const cen = s.g.position.clone().add(V((k ? 1 : -1) * 0.06, 0, ZC)), m = fib[fi++]; if (unatt && ci === 2 && k === 1 && qM < 0.42) { m.visible = false; return; } stick(m, k ? pr : pl, cen); }));
        [2.15, -2.15].forEach(yy => { const mid = V(0, yy, ZC); stick(fib[fi++], pl, mid); stick(fib[fi++], mid, pr); }); }
      for (; fi < 12; fi++) fib[fi].visible = false;
      // vết hỏng, đột biến
      hurt.visible = dmg > 0 && !dead; if (hurt.visible) { const s = CH[hurtCh].sis[0]; hurt.position.copy(s.g.position).add(s.at(4, cond)); hurt.position.z += 0.16; hurt.rotation.y += 0.05; }
      mutM.forEach((mm, ci) => mm.forEach((m, k) => { const on = muts.indexOf(ci) >= 0 && CH[ci].sis[k].g.visible && !dead; m.visible = on; if (on) { const s = CH[ci].sis[k]; m.position.copy(s.g.position).add(s.at(6, cond)); m.position.z += 0.15; } }));
      // con trỏ trên vòng tròn và trên thanh phóng to
      if (hold && hold.g === 'g0') hand.position.lerp(tmpA.copy(S().g0p).setZ(0.5), 0.12); else hand.position.copy(ringP(t / 24, RW, 0.5));
      handZ.visible = !inter; if (!inter) handZ.position.x = -ZB + 2 * ZB * qM; subM.forEach((m, i) => { m.material.emissive.setHex(0xFFFFFF); m.material.emissiveIntensity = !inter && Math.min(4, Math.floor(qM * 5)) === i ? 0.35 : 0; });
    }

    // ---- cổng kiểm soát ----
    function startHold(g) { hold = { g, t: 0, told: 0 }; if (g === 'g1' || g === 'g0') setGate(S().gate.g1, true); if (g === 'g2') setGate(S().gate.g2, true); if (g === 'm') setGate(gateM, true); NL.audio.play('pop'); }
    function release(msg) { const g = hold.g; hold = null; saidT = 0; Object.keys(SRC).forEach(k => { setGate(SRC[k].gate.g1, false); setGate(SRC[k].gate.g2, false); }); setGate(gateM, false); t = (g === 'g2' ? S().b[3] : g === 'm' ? tM() : S().tG1) + 0.002; if (msg) say(msg, 6); NL.audio.play('ting'); }
    function gateCheck(t0, t1) {   // trả về thời điểm được phép tới
      const s = S(), g1 = s.tG1, g2 = s.b[3], gm = tM();
      if (t0 < g1 && t1 >= g1) { if (!gf) { startHold('g0'); say('Thiếu yếu tố tăng trưởng: tế bào rời chu kì, vào G0 (nghỉ)', 999); return g1 - 0.001; }
        if (dmg && p53ok) { startHold('g1'); say('Điểm kiểm soát G1: DNA hỏng, p53 tăng, chu kì dừng lại để sửa', 999); return g1 - 0.001; }
        if (dmg && !p53ok) { willFix = true; say('p53 hỏng: DNA lỗi vẫn lọt qua điểm kiểm soát G1, sắp bị nhân đôi', 7); } }
      if (willFix && dmg && t1 >= s.b[1] + 0.5 * s.h[1]) { willFix = false; dmg = 0; if (muts.indexOf(hurtCh) < 0) muts.push(hurtCh); say('Lỗi đã được nhân đôi: thành đột biến, truyền cho cả 2 tế bào con', 8); NL.audio.play('pop'); }
      if (t0 < g2 && t1 >= g2 && dmg) { startHold('g2'); say(sev === 2 ? 'Điểm kiểm soát G2: DNA hỏng nặng, tế bào bị giữ lại ở G2' : 'Điểm kiểm soát G2: DNA còn hỏng, chưa được vào pha M', 999); return g2 - 0.0005; }
      if (t0 < gm && t1 >= gm && unatt) { startHold('m'); say('Điểm kiểm soát M: còn 1 nhiễm sắc thể chưa gắn thoi từ hai cực', 999); return gm - 0.0002; }
      return t1; }
    function wrap() { ndiv++; t = 0; willFix = false; ghost.visible = true; ghostT = 0; ghost.position.set(R0, 0, 0); shift = -R0; say('Xong một chu kì: 2 tế bào con giống nhau. Theo tiếp 1 tế bào con.', 6); NL.audio.play('success'); }
    function die() { hold = null; dead = 0.001; run = false; btnRun.textContent = '▶ Chạy chu kì'; Object.keys(SRC).forEach(k => setGate(SRC[k].gate.g1, false)); say('DNA hỏng quá nặng: p53 cho tế bào chết theo chương trình', 999); NL.audio.play('pop'); }
    function seek(tn) { if (dead) { say('Tế bào đã chết theo chương trình. Em bấm «Tế bào mới».', 999); return; } run = false; btnRun.textContent = '▶ Chạy chu kì';
      if (tn > t) { if (hold) return; tn = gateCheck(t, tn); } else if (hold) { const g = hold.g; hold = null; Object.keys(SRC).forEach(k => { setGate(SRC[k].gate.g1, false); setGate(SRC[k].gate.g2, false); }); setGate(gateM, false); saidT = 0; }
      t = clamp(tn, 0, 23.999); saidT = Math.min(saidT, hold ? 999 : 2.5); }

    // ======== bảng bên ========
    api.section('Đi quanh chu kì');
    const btnRun = api.button('▶ Chạy chu kì', b => { if (dead) { say('Tế bào đã chết theo chương trình. Em bấm «Tế bào mới».', 999); return; } run = !run; b.textContent = run ? '⏸ Tạm dừng' : '▶ Chạy chu kì'; });
    const sl = api.slider({ label: 'Tua quanh chu kì', min: 0, max: 100, step: 0.5, value: 0, unit: '%', lazy: true, onInput: v => seek(timeOf(v / 100)) });
    api.choices({ label: 'Độ dài các pha theo', items: [{ t: 'OpenStax', v: 'os' }, { t: 'Cooper', v: 'co' }], value: 'os', onPick: v => { if (v === src) return; const pr = progOf(t), held = hold; SRC[src].g.visible = false; src = v; SRC[src].g.visible = true; t = timeOf(pr); if (held) { const g = held.g; t = (g === 'g2' ? S().b[3] : g === 'm' ? tM() : S().tG1) - 0.001; setGate(g === 'g2' ? S().gate.g2 : g === 'm' ? gateM : S().gate.g1, true); } setAnc(); lastLed = ''; } });
    api.section('Thử các điểm kiểm soát');
    api.button('☢ Làm hỏng DNA (chiếu tia UV)', () => { if (dead) return; const p = phaseOf(t); if (p.i === 3) { say('Đang phân bào: em thử làm hỏng DNA ở G1, S hoặc G2', 5); return; } if (dmg) { say('DNA đang có một chỗ hỏng rồi, em xem tế bào xử lí đã', 5); return; }
      dmg = sev; hurtCh = (hurtCh + 1 + Math.floor(rnd() * 3)) % 4; while (muts.indexOf(hurtCh) >= 0 && muts.length < 4) hurtCh = (hurtCh + 1) % 4; NL.audio.play('pop');
      say(p.i === 0 && t < S().tG1 ? 'DNA vừa bị hỏng (vết cam). Em chạy tiếp tới điểm kiểm soát G1.' : p.i === 1 ? 'DNA hỏng trong pha S: nhân đôi chậm lại, sẽ bị xét ở cổng G2' : 'DNA vừa bị hỏng (vết cam): sẽ bị xét ở điểm kiểm soát G2', 7); });
    api.choices({ label: 'Mức hỏng', items: [{ t: 'Sửa được', v: 1 }, { t: 'Không sửa được', v: 2 }], value: 1, onPick: v => { sev = v; if (dmg) dmg = v; } });
    const tgP = api.toggle({ label: 'Gene p53 hoạt động', value: true, onChange: v => { p53ok = v; say(v ? 'Gene p53 hoạt động trở lại' : 'Đã làm hỏng gene p53: điểm kiểm soát G1 không còn chặn DNA hỏng', 6);
      if (!v && hold && hold.g === 'g1') { willFix = true; release('p53 hỏng: DNA lỗi vẫn lọt qua điểm kiểm soát G1, sắp bị nhân đôi'); } } });
    const tgG = api.toggle({ label: 'Có yếu tố tăng trưởng', value: true, onChange: v => { gf = v; if (v && hold && hold.g === 'g0') release('Có yếu tố tăng trưởng trở lại: tế bào quay về G1, đi tiếp'); else say(v ? 'Đã có yếu tố tăng trưởng' : 'Đã rút yếu tố tăng trưởng: tới cổng G1, tế bào sẽ vào G0', 6); } });
    api.button('✂ Gỡ một sợi thoi ở kì giữa', () => { if (dead) return; const p = phaseOf(t); if (p.i === 3 && p.q >= 0.4) { say('Chromatid đã tách rồi. Em thử lại ở chu kì sau, trước kì sau.', 5); return; } unatt = true; say(p.i === 3 ? 'Một nhiễm sắc thể vừa tuột khỏi sợi thoi từ cực bên phải' : 'Đã hẹn: tới kì giữa, một nhiễm sắc thể sẽ chỉ gắn thoi từ một cực', 6); });
    api.button('↺ Tế bào mới (làm lại)', () => reset());
    const led = api.note(''), cyc = api.note('');
    api.note(tx('<b>Cách dùng.</b> Bấm «Chạy chu kì», hoặc kéo chấm sáng trên vòng tròn, hoặc kéo thanh «Tua». Chạm vào từng pha, từng cổng, từng bộ phận của tế bào để đọc chú thích. Muốn thử điểm kiểm soát: làm hỏng DNA ở G1 rồi chạy tiếp; làm hỏng gene p53 rồi thử lại; rút yếu tố tăng trưởng; gỡ một sợi thoi.', '<b>Cách dùng.</b> Bấm «Chạy chu kì» hoặc kéo chấm sáng trên vòng tròn. Chạm vào từng pha, từng cổng để đọc chú thích. Thử làm hỏng DNA ở G1 rồi chạy tiếp.'));
    api.note('<b>Ba điểm kiểm soát.</b> Cổng G1 xét kích thước, dự trữ và DNA có hỏng không; cổng G2 xét DNA đã nhân đôi xong và không hỏng; cổng M xét mọi nhiễm sắc thể đã gắn thoi từ hai cực. Không đạt thì chu kì dừng lại cho tới khi đạt.');
    api.note('<b>Hai nguồn ghi khác nhau.</b> Độ dài các pha của tế bào người nuôi cấy (chu kì 24 giờ): OpenStax Biology 2e ghi G1 9 giờ, S 10 giờ, G2 4,5 giờ, M 0,5 giờ; Cooper (2000) ghi 11, 8, 4 và 1 giờ. Em đổi qua lại bằng nút «Độ dài các pha theo». Về nguyên phân: OpenStax chia 5 giai đoạn (có thêm kì trước giữa), ở trường quen chia 4 kì.');
    api.note('⚠️ <b>Phần minh hoạ.</b> Bộ nhiễm sắc thể vẽ rút gọn 2n = 4 (người thật 2n = 46). Vòng tròn và tế bào không cùng tỉ lệ. Thời gian sửa DNA, chiều cao các thanh cyclin và p53, độ dài từng kì trong pha M là số minh hoạ. Cách sợi thứ hai hiện dần trong pha S chỉ là cách vẽ.');
    K.legend(api, [[C42.g1, 'G1'], [C42.s, 'S'], [C42.g2, 'G2'], [C42.m, 'M'], [C42.mom, 'nhiễm sắc thể từ mẹ'], [C42.dad, 'nhiễm sắc thể từ bố'], [C42.hurt, 'DNA hỏng'], [C42.mut, 'đột biến']]);
    K.source(api, 'Các pha, ba điểm kiểm soát, cyclin, Cdk, p53, p21, Rb: OpenStax Biology 2e, mục 10.\u20602 và 10.\u20603 (đọc qua bản tóm tắt tự động của cả trang). Độ dài các pha theo Cooper, lượng DNA 2n → 4n, p53 và dừng ở G1: Cooper GM (2000), The Cell: A Molecular Approach, 2nd ed., mục «The Eukaryotic Cell Cycle» (NCBI Bookshelf NBK9876; phần đọc được là đoạn trích). Số nhiễm sắc thể của người, kích thước nhiễm sắc thể: OpenStax Biology 2e, mục 10.\u20601.');
    api.data(() => ({ title: 'Chu kì tế bào: số liệu và nguồn', sub: 'Tế bào người nuôi cấy, chu kì khoảng 24 giờ', table: { head: ['Pha', 'OpenStax Biology 2e', 'Cooper (2000)', 'Việc chính'], rows: [['G1', '9 giờ', '11 giờ', 'lớn lên, chuẩn bị nhân đôi DNA'], ['S', '10 giờ', '8 giờ', 'nhân đôi DNA, nhân đôi trung thể'], ['G2', '4,5 giờ', '4 giờ', 'lớn tiếp, chuẩn bị phân bào'], ['M', '0,5 giờ', '1 giờ', 'nguyên phân và chia tế bào chất'],
      ['Cổng G1', 'gần cuối G1', '«điểm giới hạn», phụ thuộc yếu tố tăng trưởng', 'kích thước, dự trữ, DNA không hỏng'], ['Cổng G2', 'chuyển G2 sang M', 'chặn khi DNA chưa nhân đôi xong hoặc hỏng', 'DNA nhân đôi đủ, không hỏng'], ['Cổng M', 'ở kì giữa', 'chờ mọi nhiễm sắc thể xếp đúng trên thoi', 'gắn thoi từ hai cực']] } }));

    // ======== nhãn ========
    const anc = { g1: api.group(W), g2: api.group(W), g0: api.group(W) }, setAnc = () => { anc.g1.position.copy(S().gate.g1.position); anc.g2.position.copy(S().gate.g2.position); anc.g0.position.copy(S().g0p); }; setAnc();
    api.label('Điểm kiểm soát G1', anc.g1, { off: [2.3, 0.6, 0], color: '#15803D', lead: true }); api.label('Điểm kiểm soát G2', anc.g2, { off: [-2.3, -0.5, 0], color: '#15803D', lead: true });
    api.label('Điểm kiểm soát M', gateM, { off: [2.6, 1.0, 0], color: '#15803D', lead: true }); api.label('Pha M phóng to', subM[0], { off: [-0.4, 1.0, 0], color: '#B91C1C', lead: true });
    api.label('G0 (nghỉ)', anc.g0, { off: [1.2, 0.6, 0], color: '#475569' });
    api.label('Nhân', [1.0, -1.0, 0.05], { parent: nucM.g, off: [2.2, -2.4, 0], color: '#6D28D9', lead: true }); api.label('Nhiễm sắc thể', CH[2].sis[0].g, { off: [3.6, 2.2, 0], color: '#BE123C', lead: true }); api.label('Trung thể', cenA, { off: [-2.2, 2.4, 0], color: '#A16207', lead: true });
    const lSp = api.label('Thoi phân bào', [0, 2.15, ZC], { parent: CG, off: [1.6, 2.1, 0], color: '#475569', lead: true }); lSp.show(false);

    function reset() { t = 0; run = false; hold = null; dead = 0; dmg = 0; willFix = false; unatt = false; muts = []; ndiv = 0; p53v = 0.08; shift = 0; ghost.visible = false; ghostT = 9; btnRun.textContent = '▶ Chạy chu kì'; if (!p53ok) tgP.set(true, true); p53ok = true; if (!gf) tgG.set(true, true); gf = true;
      Object.keys(SRC).forEach(k => { setGate(SRC[k].gate.g1, false); setGate(SRC[k].gate.g2, false); }); setGate(gateM, false); for (let i = 0; i < bleb.n; i++) bleb.sc[i] = 0.0001; bleb.sync(); CG.scale.setScalar(1); lastLed = ''; saidT = 0; said = ''; }

    api.draggable(hand, { normal: V(0, 0, 1), tapSelect: false, move(p) { let f = (Math.PI / 2 - Math.atan2(p.y - W.position.y, p.x - W.position.x)) / TAU; f = ((f % 1) + 1) % 1; const tn = f * 24; if (t > S().b[3] + 0.6 * S().h[3] && tn < 2 && !hold && !dead) { run = false; btnRun.textContent = '▶ Chạy chu kì'; wrap(); return; } if (Math.abs(tn - t) > 12) return; seek(tn); } });

    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++;
      if (dead) { dead += dt; const k = clamp((dead - 0.6) / 2.2); for (let i = 0; i < bleb.n; i++) { bleb.sc[i] = 0.25 + 0.75 * Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * (1 - 0.5 * k); bleb.pos[i].copy(blebDir[i]).multiplyScalar(0.6 + k * 2.6); if (k <= 0) bleb.sc[i] = 0.0001; } bleb.sync(); }
      else if (hold) { hold.t += dt; const g = hold.g;
        if (g === 'g1') { if (dmg === 1 && hold.t > 4.5) { dmg = 0; release('Đã sửa xong DNA: p53 giảm, cổng G1 mở, tế bào đi tiếp vào pha S'); } else if (dmg === 2 && hold.t > 4.5) die(); else if (!dmg) release(''); }
        else if (g === 'g2') { if (dmg === 1 && hold.t > 4.5) { dmg = 0; release('Đã sửa xong DNA: cổng G2 mở, tế bào vào pha M'); } else if (!dmg) release(''); else if (dmg === 2 && hold.t > 6 && !hold.told) { hold.told = 1; say('Tế bào bị giữ ở G2. Em bấm «Tế bào mới» hoặc đổi «Mức hỏng».', 999); } }
        else if (g === 'm') { if (hold.t > 3.2) unatt = false; if (hold.t > 4.6) release('Đã gắn đủ thoi từ hai cực: cổng M mở, chromatid bắt đầu tách'); } }
      else if (run) { const p = phaseOf(t); let sp = S().h[p.i] / DUR[p.i]; if (p.i === 1 && dmg) sp *= 0.45; const t1 = gateCheck(t, t + dt * sp); if (t1 >= 24) wrap(); else t = t1; }
      // p53: thấp lúc thường, tăng khi DNA hỏng (nếu gene còn hoạt động)
      const want = !p53ok ? 0 : dmg ? (hold && hold.g === 'g1' ? 0.95 : 0.6) : 0.08; p53v += (want - p53v) * Math.min(1, dt * 2.5);
      if (ghostT < 2) { ghostT += dt; const k = clamp(ghostT / 1.4); ghost.material.opacity = 0.55 * (1 - k); ghost.position.x = R0 + k * 1.6; shift = -R0 * (1 - sstep(0, 1, k)); if (k >= 1) { ghost.visible = false; shift = 0; } }
      CG.position.x = shift; if (dead) CG.scale.setScalar(lerp(1, 0.8, clamp(dead / 2.5))); offS += ((unatt ? -0.55 : 0) - offS) * Math.min(1, dt * 4);
      pose();
      if (saidT > 0) { saidT -= dt; } else if (!hold && !dead) { const b = baseMsg(); if (b !== said) { said = b; pill.set(b); } }
      if (!hold && !dead && fr % 3 === 0) sl.set(Math.round(progOf(t) * 200) / 2, true);
      const pI = phaseOf(t); lSp.show(pI.i === 3 && pI.q > 0.16 && pI.q < 0.66);
      if (fr % 6 === 0) { const p = phaseOf(t), ip = p.i, q = p.q, dna = ip === 0 ? 1 : ip === 1 ? 1 + q : ip === 3 && q >= 0.7 ? 1 : 2;
        const chs = ip === 0 ? '1 sợi đơn' : ip === 1 ? 'đang nhân đôi' : ip === 2 || q < 0.4 ? '2 chromatid chị em' : q < 0.6 ? 'hai chromatid chị em đang tách nhau' : '1 sợi đơn (trong mỗi nhân con)';
        const h1 = `<b>Đồng hồ chu kì: ${hm42(t)}</b> · ${hold && hold.g === 'g0' ? 'đang ở G0' : 'pha ' + PH42[ip][0] + (ip === 3 ? ' (' + SUB42[Math.min(4, Math.floor(q * 5))] + ')' : '')}<div style="color:#64748B">Số liệu: ${HRS42[src].n}</div>` + barRow('Lượng DNA của một nhân (so với lúc mới sinh)', '× ' + vn(dna, 1), dna / 2, '#6366F1') +
          `<div style="margin-top:6px">Mỗi nhiễm sắc thể: <b>${chs}</b></div><div>Đã xong: <b>${ndiv}</b> chu kì · Đột biến tế bào này mang theo: <b>${muts.length}</b></div>`;
        if (h1 !== lastLed) { lastLed = h1; led.set(h1); }
        const g0 = hold && hold.g === 'g0', cy = g0 ? [0.08, 0.04, 0.04, 0.03] : [ip === 0 ? lerp(0.15, 0.85, q) : ip === 3 ? lerp(0.85, 0.15, sstep(0.6, 1, q)) : 0.85, ip === 0 ? lerp(0.05, 0.9, sstep(0.35, 1, q)) : ip === 1 ? lerp(0.9, 0.08, sstep(0, 0.6, q)) : 0.06,
          ip === 0 ? 0.05 : ip === 1 ? lerp(0.05, 0.85, q) : ip === 2 ? 0.88 : lerp(0.88, 0.06, sstep(0, 0.45, q)), ip === 0 ? 0.04 : ip === 1 ? lerp(0.04, 0.45, q) : ip === 2 ? lerp(0.45, 0.92, q) : q < 0.4 ? 0.95 : lerp(0.95, 0.05, sstep(0.4, 0.62, q))];
        const lv = x => x > 0.66 ? 'nhiều' : x > 0.25 ? 'vừa' : 'ít', h2 = '<b>Các protein điều khiển</b> <span style="color:#64748B">(chiều cao thanh chỉ minh hoạ)</span>' + ['D', 'E', 'A', 'B'].map((n, i) => barRow('Cyclin ' + n, lv(cy[i]), Math.round(cy[i] * 25) / 25, ['#0D9488', '#D97706', '#7C3AED', '#DC2626'][i])).join('') + barRow('p53', !p53ok ? 'gene hỏng' : lv(p53v), Math.round(p53v * 25) / 25, '#F97316');
        if (h2 !== lastCyc) { lastCyc = h2; cyc.set(h2); } }
    });
    pose(); said = 'Bấm «Chạy chu kì» để bắt đầu'; saidT = 7; pill.set(said);
  }

  // ---------------- tab 2: hai phân tử điều khiển (toạ độ thật, đơn vị nm) ----------------
  function tbm42mol(api) {
    if (!K.ready(api, ['cyc'])) return;
    const T = api.T, D = K.data.cyc, sm = small(api), tx = (a, b) => sm ? b : a, root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; }, Rn = runner(), v3 = a => V(a[0] * 0.1, a[1] * 0.1, a[2] * 0.1);
    const VW = { cdk: [[0, (sm ? 1.9 : 1.5) + 0.2, sm ? 18 : 16], [0, sm ? 1.9 : 1.5, 0]], p53: [[-0.65, (sm ? 2.55 : 2.4) + 0.2, 16.5], [-0.65, sm ? 2.55 : 2.4, 0]] };
    api.view({ pos: VW.cdk[0], target: VW.cdk[1], min: 3, max: 90 }); api.homeView(true); liveBar(api, 1e-9);
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api), G = { cdk: api.group(root), p53: api.group(root) }; let kind = 'cdk';
    const ball = (parent, color, r, pos, o) => api.mesh(new T.SphereGeometry(r, 22, 16), api.mat(color, Object.assign({ roughness: 0.5 }, o || {})), pos, parent);

    // ======== 1) CDK2 không cyclin (1HCK) ↔ CDK2 gắn cyclin A (1FIN): 10 khung hình giữa hai cấu trúc thật ========
    const C = D.cdk, P0 = V4(T, C.p0), P1 = V4(T, C.p1), NK = 10, mixP = u => P0.map((p, i) => p.clone().lerp(P1[i], u));
    const gBody = api.group(G.cdk), gPst = api.group(G.cdk), gTl = api.group(G.cdk), mB = api.mat(0x94A3B8, { roughness: 0.5 }), mP = api.mat(0xF472B6, { roughness: 0.45 }), mT = api.mat(0xF97316, { roughness: 0.45 }), fr = [];
    for (let j = 0; j < NK; j++) { const P = mixP(j / (NK - 1)), b = api.mesh(tubeGeo(api, P, C.seg, 0.22), mB, null, gBody), p = api.mesh(tubeGeo(api, P, [[C.pst[0] - 1, C.pst[1] + 1]], 0.3), mP, null, gPst), t = api.mesh(tubeGeo(api, P, [[C.tl[0] - 1, C.tl[1] + 1]], 0.3), mT, null, gTl); [b, p, t].forEach(m => { m.visible = false; }); fr.push([b, p, t]); }
    api.part(gBody, { name: 'CDK2', sci: 'Kinase phụ thuộc cyclin 2 của người · ' + C.id0 + ' (không cyclin), ' + C.id1 + ' (có cyclin A)', focus: false, onSelect: onL, rows: [['Số amino acid', '298 (vẽ 294 amino acid có ở cả hai cấu trúc)'], ['Phần không đổi hình', C.core + ' amino acid, lệch ' + vn(C.rms, 2) + ' Å']],
      text: 'Cdk là enzyme gắn nhóm phosphate lên protein khác (một kinase) để đẩy chu kì tế bào đi tiếp. Lượng Cdk trong tế bào khá ổn định; nó chỉ hoạt động khi có cyclin gắn vào, nên lượng cyclin quyết định lúc nào có phức hợp hoạt động. Ống xám là mạch chính của CDK2, mỗi điểm là tâm của 3 amino acid liền nhau.' });
    api.part(gPst, { name: 'Xoắn PSTAIRE', sci: 'Amino acid 45–51 của CDK2 mang trình tự P-S-T-A-I-R-E', focus: false, onSelect: onL, rows: [['Dịch chuyển khi cyclin A gắn vào', 'tới ' + vn(C.mPst, 1) + ' Å (em tính từ toạ độ)']],
      text: 'Cyclin A bám vào một bên khe xúc tác của CDK2, ngay chỗ đoạn xoắn này. Xoắn bị đẩy vào trong, nhờ đó các amino acid ở trung tâm hoạt động xếp lại đúng chỗ (theo tóm tắt bài Jeffrey và cs. 1995 trên PubMed).' });
    api.part(gTl, { name: 'Vòng T', sci: 'Đoạn amino acid 147–164 của CDK2', focus: false, onSelect: onL, rows: [['Dịch chuyển khi cyclin A gắn vào', 'tới ' + vn(C.mTl, 1) + ' Å (em tính từ toạ độ)']],
      text: 'Khi chưa có cyclin, vòng này nằm chắn lối vào khe xúc tác nên protein đích không vào được. Cyclin A gắn vào làm vòng T dời sang chỗ khác, lối vào được mở (theo tóm tắt bài Jeffrey và cs. 1995 trên PubMed). Để hoạt động đầy đủ, phức hợp còn phải được một kinase khác gắn phosphate (OpenStax Biology 2e, mục 10.\u20603).' });
    const gCy = api.group(G.cdk), cyM = api.mat(0xFACC15, { roughness: 0.5 }); api.mesh(tubeGeo(api, V4(T, D.cyclin.p), D.cyclin.seg, 0.22), cyM, null, gCy);
    api.part(gCy, { name: 'Cyclin A', sci: 'Đoạn amino acid 173–432 của cyclin A người · ' + D.cyclin.id, focus: false, onSelect: onR, rows: [['Số amino acid trong cấu trúc', String(D.cyclin.nRes)]],
      text: 'Cyclin là protein «bật» Cdk. Lượng mỗi loại cyclin lên xuống theo từng pha: cyclin A tăng trong pha S và giảm trong nguyên phân. Qua mỗi chỗ chuyển pha, cyclin của pha trước bị phân giải, nên Cdk tắt theo (OpenStax Biology 2e, mục 10.\u20603).' });
    const atpG = api.group(G.cdk), aP = [0, 1, 2].map(() => np(ball(atpG, 0xFB923C, 0.15, null, { emissive: 0xFB923C, emissiveIntensity: 0.35 }))), aA = np(ball(atpG, 0x22C55E, 0.26)), aR = np(ball(atpG, 0xA3A3A3, 0.19));
    api.hitbox(1.3, 1.0, 1.1, null, atpG, atpG); api.part(atpG, { name: 'ATP', sci: 'Nằm trong khe xúc tác, giữa hai thuỳ của CDK2', focus: false, onSelect: onL, text: 'Nguồn nhóm phosphate. Khi kinase hoạt động, nhóm phosphate ngoài cùng của ATP (một trong ba chấm cam) được chuyển sang protein đích. Chấm xanh là phần adenine, chấm xám là đường ribose. Vị trí lấy từ toạ độ thật của ATP trong hai cấu trúc.' });
    // p21 và protein đích: hình minh hoạ (không có trong hai cấu trúc)
    const p21 = api.mesh(new T.CapsuleGeometry(0.42, 2.7, 8, 18), api.mat(0x7C3AED, { roughness: 0.5, opacity: 0.93 }), [1.55, 2.55, 1.9], G.cdk); p21.rotation.z = Math.PI / 2 - 0.25; p21.visible = false;
    api.part(p21, { name: 'p21', sci: 'Hình minh hoạ · không có trong hai cấu trúc này', focus: false, onSelect: onR, text: 'Khi DNA hỏng, lượng p53 tăng và p53 bật gene p21. Protein p21 bám vào phức hợp Cdk–cyclin và khoá nó lại, nên tế bào khó đi tiếp sang pha S (OpenStax Biology 2e, mục 10.\u20603). Hình dạng và chỗ bám vẽ ở đây chỉ là minh hoạ.' });
    const sub = api.group(G.cdk), subB = ball(sub, 0x14B8A6, 0.68, null, { opacity: 0.95 }), subP = np(ball(sub, 0xFB923C, 0.17, [0.44, 0.36, 0.4], { emissive: 0xFB923C, emissiveIntensity: 0.5 })); sub.visible = false; subP.visible = false;
    api.part(subB, { name: 'Protein đích', sci: 'Hình minh hoạ', focus: false, onSelect: onL, text: 'Cdk đã hoạt hoá gắn nhóm phosphate lên các protein khác; việc gắn phosphate làm đổi hình dạng, bật các protein đó lên để tế bào đi tiếp trong chu kì (OpenStax Biology 2e, mục 10.\u20603). Khối cầu này chỉ là hình minh hoạ cho một protein như vậy.' });
    const flyP = np(ball(G.cdk, 0xFB923C, 0.17, null, { emissive: 0xFB923C, emissiveIntensity: 0.6 })); flyP.visible = false;
    let a = 0, aGoal = 0, p21on = false, nPh = 0, busy = false, curK = -1, gone = 0;
    const SUB0 = V(-3.3, 0.3, 3.4), SUB1 = V(-1.6, 1.7, 2.2);
    function poseCdk() { const u = sstep(0.4, 1, a), j = Math.round(u * (NK - 1)); if (j !== curK) { if (curK >= 0) fr[curK].forEach(m => { m.visible = false; }); fr[j].forEach(m => { m.visible = true; }); curK = j; }
      const o = 1 - sstep(0, 0.55, a); gCy.position.set(o * 5.5, o * 1.2, 0); cyM.opacity = 1 - o * 0.55; gCy.visible = a > 0.01;
      aP.forEach((m, i) => { m.position.copy(v3(C.atp0.p[i])).lerp(v3(C.atp1.p[i]), u); }); aA.position.copy(v3(C.atp0.ade)).lerp(v3(C.atp1.ade), u); aR.position.copy(v3(C.atp0.rib)).lerp(v3(C.atp1.rib), u); aP[2].visible = gone <= 0; }
    const stCdk = () => a < 0.99 ? 0 : p21on ? 2 : 1;   // 0: chưa hoạt động · 1: hoạt động · 2: bị p21 khoá
    const msgCdk = () => ['Không có cyclin: vòng T chắn lối vào khe xúc tác, CDK2 chưa hoạt động', 'Cyclin A đã gắn: xoắn PSTAIRE và vòng T dời chỗ, CDK2 hoạt động', 'p21 bám vào phức hợp Cdk–cyclin: kinase bị khoá dù có cyclin'][stCdk()];
    function sendSub() { if (busy || kind !== 'cdk') return; if (a > 0.01 && a < 0.99) { pill.set('Em chờ cyclin A gắn xong (hoặc rời hẳn) rồi thử'); return; } busy = true; sub.visible = true; subP.visible = false; const st = stCdk();
      Rn.move(sub, [SUB0, SUB1], 1.5, () => { if (st === 1) { flyP.visible = true; gone = 1.6; Rn.move(flyP, [aP[2].position.clone(), SUB1.clone().add(V(0.44, 0.36, 0.4))], 0.6, () => { flyP.visible = false; subP.visible = true; nPh++; pill.set('Kinase hoạt động: 1 nhóm phosphate chuyển từ ATP sang protein đích'); NL.audio.play('ting'); Rn.after(0.9, leave); }); }
        else { pill.set(st === 0 ? 'Chưa có cyclin: protein đích tới nhưng không được gắn phosphate' : 'p21 đang khoá phức hợp: protein đích không được gắn phosphate'); NL.audio.play('pop'); Rn.after(1.3, leave); } }); }
    function leave() { Rn.move(sub, [SUB1, V(-4.3, 3.1, 3.4)], 1.3, () => { sub.visible = false; busy = false; pill.set(msgCdk()); }); }

    // ======== 2) vùng lõi của p53 bám DNA (1TUP, chuỗi B) ========
    const Pd = D.p53, Dn = D.dna, gP = api.group(G.p53), gD = api.group(G.p53), p53M = api.mat(0x0EA5E9, { roughness: 0.5 }), HY = 1.6;
    api.mesh(tubeGeo(api, V4(T, Pd.p), Pd.seg, 0.22), p53M, null, gP);
    const dnaMats = [api.mat(0x64748B, { roughness: 0.55, emissive: 0x22C55E, emissiveIntensity: 0 }), api.mat(0x94A3B8, { roughness: 0.55, emissive: 0x22C55E, emissiveIntensity: 0 })];
    ['e', 'f'].forEach((k, si) => { const st = Dn[k], c4 = st.c4.map(v3), inn = st.inn.map(v3); api.mesh(tubeGeo(api, c4, [[0, c4.length]], 0.17), dnaMats[si], null, gD); c4.forEach((p, i) => { api.lineBetween(p, inn[i], 0.08, K.BASE[st.seq[i]] || 0xCBD5E1, gD); }); });
    api.part(gD, { name: 'DNA', sci: 'Đoạn DNA 21 nucleotide mỗi mạch trong cấu trúc ' + Pd.id, focus: false, onSelect: onR, rows: [['Số cặp base', String(Dn.bp)], ['Bước dọc trục giữa hai cặp base', vn(Dn.rise, 2) + ' Å (em tính từ toạ độ)'], ['Dài theo trục', vn(Dn.len / 10, 1) + ' nm']],
      text: 'Đoạn DNA này mang một vị trí bám mẫu của p53, dùng để kết tinh (không phải nguyên một gene). Trong tế bào, p53 bám vào những vị trí như vậy ở gần các gene đích, ví dụ gene p21, và bật các gene đó lên. Hai ống là hai mạch đường–phosphate; mô hình cho chúng ngả xanh lá khi gene đích đang được bật. Các que màu là base: A xanh lá, T đỏ, G vàng, C xanh dương.' });
    api.part(gP, { name: 'p53 · vùng bám DNA', sci: 'Amino acid ' + Pd.first + '–' + Pd.last + ' của p53 người · ' + Pd.id + ', chuỗi ' + Pd.chain, focus: false, onSelect: onL, rows: [['Số amino acid trong cấu trúc', String(Pd.nRes)], ['p53 đầy đủ', '4 chuỗi giống nhau; đây là vùng lõi của 1 chuỗi']],
      text: 'p53 là protein ức chế khối u. Bình thường lượng p53 thấp; khi DNA hỏng, p53 tăng lên, bám vào DNA và bật các gene làm chu kì dừng lại để sửa; hỏng quá nặng thì nó khởi động chết theo chương trình. Phần lớn đột biến p53 ở ung thư nằm trong vùng lõi này và làm mất khả năng bám DNA (theo tóm tắt bài Cho và cs. 1994 trên PubMed).' });
    const zn = ball(gP, 0x8B5CF6, 0.16, [Pd.zn[0] * 0.1, Pd.zn[1] * 0.1, Pd.zn[2] * 0.1], { emissive: 0x8B5CF6, emissiveIntensity: 0.4 }); api.hitbox(0.6, 0.6, 0.6, null, zn, zn);
    api.part(zn, { name: 'Ion kẽm Zn²⁺', sci: 'Nối với Cys176, His179, Cys238, Cys242 (em tính từ toạ độ: cách 2,1–2,3 Å)', focus: false, onSelect: onL, text: 'Một nguyên tử kẽm được bốn amino acid giữ theo kiểu tứ diện, giúp giữ hai vòng lớn của vùng bám DNA với nhau (theo tóm tắt bài Cho và cs. 1994 trên PubMed).' });
    const HOTTXT = { 248: 'Mạch bên của arginine này luồn vào rãnh nhỏ của DNA, nằm giữa khung đường–phosphate của hai mạch. Đây là vị trí hay bị đột biến nhất của p53 (PDB-101, Molecule of the Month số 31).', 273: 'Mạch bên chạm thẳng vào nhóm phosphate trên khung của DNA. Là một trong các vị trí hay bị đột biến của p53 (PDB-101, Molecule of the Month số 31).',
      175: 'Không chạm DNA, nhưng nằm ở phần giữ cho vùng bám DNA đúng hình dạng. Là một trong các vị trí hay bị đột biến của p53 (PDB-101, Molecule of the Month số 31).', 245: 'Một glycine nằm trong vòng lớn gần rãnh nhỏ, không chạm DNA. Là một trong các vị trí hay bị đột biến của p53 (PDB-101, Molecule of the Month số 31).',
      249: 'Nằm cạnh Arg248, không chạm DNA. Là một trong các vị trí hay bị đột biến của p53 (PDB-101, Molecule of the Month số 31).', 282: 'Nằm trên đoạn xoắn tựa vào rãnh lớn, không chạm DNA. Là một trong các vị trí hay bị đột biến của p53 (PDB-101, Molecule of the Month số 31).' };
    const hot = {}; Pd.hot.forEach(h => { const g = api.group(gP), touch = h[4] < 4, col = touch ? 0xDC2626 : 0xF472B6, ca = v3(h[2]), tip = v3(h[3]), m = api.mat(col, { roughness: 0.45, emissive: col, emissiveIntensity: 0.15 }); api.mesh(new T.SphereGeometry(0.21, 18, 14), m, [ca.x, ca.y, ca.z], g);
      const side = api.group(g); if (ca.distanceTo(tip) > 0.05) { api.lineBetween(ca, tip, 0.085, col, side); api.mesh(new T.SphereGeometry(0.13, 14, 10), m, [tip.x, tip.y, tip.z], side); }
      api.part(g, { name: h[1] + h[0], sci: (h[1] === 'Arg' ? 'Arginine' : 'Glycine') + ' số ' + h[0] + ' của p53', focus: false, onSelect: onL, rows: [['Khoảng cách gần nhất tới DNA', vn(h[4], 1) + ' Å (em tính từ toạ độ)'], ['Chạm DNA', touch ? 'có' : 'không']], text: HOTTXT[h[0]] }); hot[h[0]] = { g, side, m, col }; });
    Pd.rd.forEach(h => { const g = api.group(gP), ca = v3(h[2]), tip = v3(h[3]); api.mesh(new T.SphereGeometry(0.19, 18, 14), api.mat(0x0D9488, { roughness: 0.45 }), [ca.x, ca.y, ca.z], g); api.lineBetween(ca, tip, 0.08, 0x0D9488, g);
      api.part(g, { name: h[1] + h[0], sci: (h[1] === 'Lys' ? 'Lysine' : 'Arginine') + ' số ' + h[0] + ' của p53', focus: false, onSelect: onL, rows: [['Khoảng cách gần nhất tới DNA', vn(h[4], 1) + ' Å (em tính từ toạ độ)']], text: 'Mạch bên chạm vào một base G ở rãnh lớn của DNA. Kiểu tiếp xúc với base như thế này giúp p53 nhận ra đúng trình tự cần bám (tóm tắt bài Cho và cs. 1994 trên PubMed ghi: các amino acid của mô-típ vòng–phiến–xoắn tiếp xúc ở rãnh lớn).' }); });
    let mutRes = 0, lift = 0, liftGoal = 0;
    const MUTMSG = { 0: 'p53 bình thường bám chắc vào DNA: gene đích được bật', 248: 'Arg248 bị thay: mất chỗ bám ở rãnh nhỏ, p53 không giữ được DNA', 273: 'Arg273 bị thay: mất chỗ bám vào khung phosphate của DNA', 175: 'Arg175 bị thay: vùng bám DNA lệch hình dạng, p53 không bám được' };
    function setMut(r) { mutRes = r; liftGoal = r ? 1 : 0; Object.keys(hot).forEach(k => { const h = hot[k], bad = +k === r; h.side.visible = !bad; h.m.color.setHex(bad ? 0x475569 : h.col); h.m.emissive.setHex(bad ? 0x000000 : h.col); }); if (kind === 'p53') pill.set(MUTMSG[r]); if (r) NL.audio.play('pop'); }
    function poseP53() { gP.position.set(lift * -0.5, lift * HY, lift * 0.7); gP.rotation.z = lift * 0.22; const on = 1 - lift; dnaMats.forEach(m => { m.emissiveIntensity = 0.22 * on; }); }

    // ======== bảng bên ========
    const hideable = { cdk: [], p53: [] }, rowOf = b => b.parentElement || b;
    api.choices({ label: 'Phân tử', items: [{ t: tx('CDK2 và cyclin A', 'CDK2 + cyclin'), v: 'cdk' }, { t: 'p53 trên DNA', v: 'p53' }], value: 'cdk', onPick: v => show(v) });
    const tgC = api.toggle({ label: 'Cyclin A gắn vào CDK2', value: false, onChange: v => { aGoal = v ? 1 : 0; NL.audio.play('pop'); } }); hideable.cdk.push(tgC.el);
    const tgI = api.toggle({ label: 'Có p21 (do p53 bật lên)', value: false, onChange: v => { p21on = v; p21.visible = v; if (!busy) pill.set(msgCdk()); } }); hideable.cdk.push(tgI.el);
    hideable.cdk.push(rowOf(api.button('▶ Đưa một protein đích tới', () => sendSub())));
    const chM = api.choices({ label: 'p53 này', items: [{ t: 'Bình thường', v: 0 }, { t: 'Hỏng Arg248', v: 248 }, { t: 'Hỏng Arg273', v: 273 }, { t: 'Hỏng Arg175', v: 175 }], value: 0, onPick: v => setMut(v) }); hideable.p53.push(chM.el);
    const led = api.note('');
    const nCdk = api.note('<b>Cách dùng.</b> Bật «Cyclin A gắn vào CDK2» và xem hai đoạn màu (xoắn PSTAIRE hồng, vòng T cam) dời chỗ. Bấm «Đưa một protein đích tới» lúc có và lúc không có cyclin. Bật thêm «Có p21» để thấy cái phanh.'); hideable.cdk.push(nCdk.el);
    const nP53 = api.note('<b>Cách dùng.</b> Chạm vào các chấm đỏ, hồng trên p53 để xem từng amino acid hay bị đột biến. Chọn «Hỏng Arg248», «Hỏng Arg273» hoặc «Hỏng Arg175» để xem p53 có còn bám được DNA không.'); hideable.p53.push(nP53.el);
    const nNum = api.note('');
    api.note('<b>Hai nguồn nói gần nhau.</b> Tỉ lệ ung thư có gene p53 đột biến: OpenStax Biology 2e (mục 10.\u20604) ghi «hơn một nửa số tế bào khối u ở người»; PDB-101 ghi «khoảng một nửa số ung thư ở người».');
    api.note('⚠️ <b>Phần minh hoạ.</b> Hình dạng protein là toạ độ thật, mỗi điểm trên ống là tâm của 3 amino acid. Chuyển động giữa hai trạng thái của CDK2 được nội suy thẳng giữa hai cấu trúc. Khối p21, protein đích, cảnh p53 đột biến rời khỏi DNA và màu xanh lá của DNA lúc gene được bật là hình minh hoạ: không có cấu trúc nào ở đây chụp những cảnh đó.');
    const lgC = K.legend(api, [[0x94A3B8, 'CDK2'], [0xFACC15, 'cyclin A'], [0xF472B6, 'xoắn PSTAIRE'], [0xF97316, 'vòng T'], [0xFB923C, 'phosphate của ATP'], [0x7C3AED, 'p21 (minh hoạ)']]); hideable.cdk.push(lgC.el);
    const lgP = K.legend(api, [[0x0EA5E9, 'p53'], [0xDC2626, 'hay đột biến, chạm DNA'], [0xF472B6, 'hay đột biến, không chạm DNA'], [0x0D9488, 'đọc base ở rãnh lớn'], [0x8B5CF6, 'Zn²⁺'], [0x22C55E, 'DNA ngả xanh lá: gene đích đang bật']]); hideable.p53.push(lgP.el);
    K.source(api, 'Toạ độ: RCSB PDB (CC0) ' + K.pdb('1HCK') + ' (Schulze-Gahmen, De Bondt & Kim 1996, doi:10.1021/jm960402a), ' + K.pdb('1FIN') + ' (Jeffrey và cs. 1995, doi:10.1038/376313a0), ' + K.pdb('1TUP') + ' (Cho và cs. 1994, doi:10.1126/science.8023157); ba bài chưa đọc toàn văn, chỉ đọc tóm tắt trên PubMed. Các amino acid hay đột biến: PDB-101, Molecule of the Month số 31 (Goodsell 2002, doi:10.2210/rcsb_pdb/mom_2002_7). Cyclin, Cdk, p53, p21: OpenStax Biology 2e, mục 10.3 và 10.4. Số đo khoảng cách, độ dịch chuyển: tính từ toạ độ.');
    api.data(() => kind === 'cdk' ? { title: 'CDK2 và cyclin A: số đo từ toạ độ', sub: 'PDB 1HCK (không cyclin) và 1FIN (có cyclin A) · các số do Nhà Láp tính từ toạ độ, không phải số của bài báo', table: { head: ['Đại lượng', 'Giá trị'], rows: [['Phần không đổi hình khi chồng hai cấu trúc', C.core + ' amino acid, lệch trung bình ' + vn(C.rms, 2) + ' Å'], ['Xoắn PSTAIRE (amino acid 45–51) dịch tới', vn(C.mPst, 1) + ' Å'], ['Vòng T (đoạn 147–164) dịch tới', vn(C.mTl, 1) + ' Å'], ['Độ phân giải 1HCK · 1FIN', '1,9 Å · 2,3 Å'], ['Cyclin A trong cấu trúc', 'amino acid 173–432 (' + D.cyclin.nRes + ' amino acid)']] } }
      : { title: 'p53 trên DNA: các amino acid hay đột biến', sub: 'PDB 1TUP, chuỗi B, độ phân giải 2,2 Å · khoảng cách do Nhà Láp tính từ toạ độ', table: { head: ['Amino acid', 'Gần DNA nhất', 'Chạm DNA', 'Ghi chú'], rows: Pd.hot.map(h => [h[1] + h[0], vn(h[4], 1) + ' Å', h[4] < 4 ? 'có' : 'không', h[0] === 248 ? 'rãnh nhỏ; hay đột biến nhất (PDB-101)' : h[0] === 273 ? 'khung phosphate' : 'giữ hình dạng vùng bám']).concat(Pd.rd.map(h => [h[1] + h[0], vn(h[4], 1) + ' Å', 'có', 'chạm base G ở rãnh lớn'])) } });

    // ======== nhãn ========
    const lb = (par, t, pos, off, color) => api.label(t, pos, { parent: par, off, color, lead: true }), caOf = r => { const h = Pd.hot.find(x => x[0] === r); return [h[2][0] * 0.1, h[2][1] * 0.1, h[2][2] * 0.1]; };
    lb(G.cdk, 'CDK2', [-1.2, -1.2, 0.5], [-1.6, -1.1, 0], '#334155'); const lCy = lb(gCy, 'Cyclin A', [3.6, 2.6, 0.4], [1.0, 1.9, 0], '#A16207'); lb(G.cdk, 'Xoắn PSTAIRE', [P0[14].x, P0[14].y, P0[14].z], [0.4, 2.3, 0], '#BE185D'); lb(G.cdk, 'Vòng T', [P0[50].x, P0[50].y, P0[50].z], [-2.0, -0.5, 0], '#C2410C'); api.label('ATP', aA, { off: [-2.1, 1.8, 0], color: '#15803D', lead: true });
    api.label('p21 (minh hoạ)', p21, { off: [1.6, 1.5, 0], color: '#6D28D9', lead: true }); api.label(tx('Protein đích (minh hoạ)', 'Protein đích'), subB, { off: [-0.4, -1.7, 0], color: '#0F766E', lead: true });
    lb(gP, tx('p53 (vùng bám DNA)', 'p53'), [0.4, 3.9, 0], [1.5, 1.2, 0], '#0369A1'); lb(gD, 'DNA', [-3.2, 0, 0], [-0.9, -1.4, 0], '#475569'); lb(gP, 'Arg248', caOf(248), [-2.1, 0.2, 0], '#B91C1C'); lb(gP, 'Arg273', caOf(273), [1.3, -2.7, 0], '#B91C1C'); api.label('Zn²⁺', zn, { off: [-1.8, 1.2, 0], color: '#6D28D9', lead: true }); if (!sm) lb(gP, 'Arg175', caOf(175), [1.9, 0.7, 0], '#BE185D');

    function show(k) { kind = k; Rn.clear(); busy = false; sub.visible = false; flyP.visible = false; gone = 0; G.cdk.visible = k === 'cdk'; G.p53.visible = k === 'p53'; Object.keys(hideable).forEach(q => hideable[q].forEach(e => { if (e) e.style.display = q === k ? '' : 'none'; }));
      api.flyTo(V(...VW[k][0]), V(...VW[k][1]), 0.8); pill.set(k === 'cdk' ? msgCdk() : MUTMSG[mutRes]); lastL = '';
      nNum.set(k === 'cdk' ? '<b>Nguồn nói gì.</b> Cyclin A bám vào một bên khe xúc tác của CDK2, làm xoắn PSTAIRE và vòng T đổi hình dạng mạnh; nhờ đó trung tâm hoạt động xếp lại và lối vào khe hết bị chắn (tóm tắt bài Jeffrey và cs. 1995, theo PubMed).<br><b>Em đo trên toạ độ:</b> xoắn PSTAIRE dịch tới ' + vn(C.mPst, 1) + ' Å, vòng T dịch tới ' + vn(C.mTl, 1) + ' Å; ' + C.core + ' amino acid còn lại gần như đứng yên.'
        : '<b>Nguồn nói gì.</b> Đột biến p53 là biến đổi di truyền gặp nhiều nhất ở ung thư người; phần lớn nằm ở vùng lõi bám DNA và làm mất khả năng bám DNA (tóm tắt bài Cho và cs. 1994, theo PubMed). Sáu vị trí hay gặp: Arg175, Gly245, Arg248, Arg249, Arg273, Arg282 (PDB-101).<br><b>Em đo trên toạ độ:</b> chỉ Arg248 (3,4 Å) và Arg273 (2,5 Å) chạm DNA; bốn vị trí còn lại cách DNA 6–13 Å.'); }
    let lastL = '';
    api.onFrame(dt => { dt = Math.min(dt, 0.05); Rn.tick(dt); if (gone > 0) gone -= dt;
      if (a !== aGoal) { const was = stCdk(); a = aGoal > a ? Math.min(aGoal, a + dt / 2.6) : Math.max(aGoal, a - dt / 2.2); if ((a === 0 || a === 1) && !busy) { pill.set(msgCdk()); if (stCdk() !== was) NL.audio.play('ting'); } }
      if (lift !== liftGoal) lift = liftGoal > lift ? Math.min(liftGoal, lift + dt / 1.4) : Math.max(liftGoal, lift - dt / 1.1);
      if (kind === 'cdk') poseCdk(); else poseP53(); lCy.show(a > 0.5);
      const u = sstep(0.4, 1, a), st = stCdk(), h = kind === 'cdk' ? `<b>CDK2: ${['chưa hoạt động', 'đang hoạt động', 'bị p21 khoá'][st]}</b>` + barRow('Xoắn PSTAIRE đã dịch', vn(C.mPst * u, 1) + ' Å', u, '#DB2777') + barRow('Vòng T đã dịch', vn(C.mTl * u, 1) + ' Å', u, '#F97316') + `<div style="margin-top:6px">Protein đích đã được gắn phosphate: <b>${nPh}</b></div>`
        : `<b>p53: ${lift > 0.5 ? 'không bám được DNA' : 'đang bám DNA'}</b><div style="margin-top:4px">Gene đích (ví dụ p21): <b>${lift > 0.5 ? 'không được bật' : 'được bật'}</b></div><div style="margin-top:4px;color:#64748B">${lift > 0.5 ? 'Không có p21 thì không có gì khoá Cdk–cyclin: tế bào mang DNA hỏng vẫn đi tiếp.' : 'p21 sinh ra sẽ khoá Cdk–cyclin, chu kì dừng để sửa DNA.'}</div>`;
      if (h !== lastL) { lastL = h; led.set(h); } });
    show('cdk');
  }

  // ---------------- tab 3: từ một tế bào tới khối u (sơ đồ 3D một mảnh biểu bì da người, không theo tỉ lệ) ----------------
  function tbm42tumor(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(4233), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    api.view({ pos: [sm ? 0.4 : -0.9, (sm ? 2.5 : 1.8) + 3.5, sm ? 25 : 23.5], target: [sm ? 0.4 : -0.9, sm ? 2.5 : 1.8, 0], min: 6, max: 80 }); api.homeView(true);
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api);
    const NX = 13, NZ = 3, DX = 1.04, HH = { b: 1.0, s: 0.8, g: 0.46, k: 0.2, t: 0.82 }, WX = NX * DX, WZ = NZ * DX, CAPT = 6, YCAP = -2.75, NCOL = NX * NZ, hOf = c => c.t === 't' ? HH.t : c.lvl === 0 ? HH.b : c.lvl <= 3 ? HH.s : c.lvl === 4 ? HH.g : HH.k;
    // ---- phần đứng yên: màng đáy (từng ô), chân bì, mao mạch ----
    const gMem = api.group(root), tiles = [], cols = [];
    for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const x = (i - (NX - 1) / 2) * DX + (k % 2 ? 0.26 : -0.26), z = (k - (NZ - 1) / 2) * DX, m = api.mesh(new T.BoxGeometry(DX, 0.11, DX), api.mat(0xBE185D, { roughness: 0.6 }), [x, -0.06, z], gMem); tiles.push(m);
      cols.push({ i, k, x, z, jx: (rnd() - 0.5) * 0.07, jz: (rnd() - 0.5) * 0.07, cells: [], down: [], memb: 1, tn: 2 + rnd() * 14 }); }
    api.part(gMem, { name: 'Màng đáy', sci: 'Ranh giới giữa biểu bì và chân bì', focus: false, onSelect: onR, text: 'Lớp mỏng mà tế bào đáy bám vào. Khối u còn nằm phía trên màng đáy thì vẫn ở nguyên chỗ. Khi tế bào u tiết enzyme phân giải chất nền ngoại bào (ví dụ collagenase) và chui qua màng đáy xuống mô bên dưới, khối u thành ác tính (Cooper 2000).' });
    const derm = api.mesh(new T.BoxGeometry(WX + 0.7, 3.5, WZ + 0.1), api.mat(0xFED7AA, { opacity: 0.32, roughness: 0.9, depthWrite: false }), [0, -1.87, 0], root);
    api.part(derm, { name: 'Chân bì', sci: 'Lớp nhú của chân bì · mô liên kết thưa', focus: false, onSelect: onR, text: 'Mô liên kết nằm dưới biểu bì, có mạch máu nhỏ, mao mạch bạch huyết, nguyên bào sợi và sợi thần kinh. Biểu bì thì không có mạch máu (OpenStax Anatomy and Physiology, mục 5.\u20601). Ở da thật, chân bì nhô lên thành các nhú; ở đây vẽ phẳng cho dễ nhìn.' });
    for (let f = 0; f < 9; f++) { const y0 = -0.7 - rnd() * 2.6, z0 = (rnd() - 0.5) * (WZ - 0.6), P = []; for (let q = 0; q <= 6; q++) P.push(V(-WX / 2 + WX * q / 6, y0 + Math.sin(q * 1.3 + f) * 0.22, z0 + Math.cos(q * 0.9 + f) * 0.2)); np(api.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 40, 0.04, 5, false), api.mat(0xFDBA74, { roughness: 0.8, opacity: 0.8 }), null, root)); }
    const ves = api.mesh(new T.CylinderGeometry(0.44, 0.44, WX + 0.7, 26, 1, true), api.mat(0xEF4444, { opacity: 0.4, side: T.DoubleSide, depthWrite: false, roughness: 0.6 }), [0, YCAP, 0], root); ves.rotation.z = Math.PI / 2;
    api.part(ves, { name: 'Mao mạch', sci: 'Mạch máu nhỏ trong chân bì', focus: false, onSelect: onR, text: 'Tế bào ung thư lọt được vào mạch máu hoặc mạch bạch huyết có thể theo dòng chảy tới cơ quan khác và lập khối u mới ở đó: đó là di căn (Cooper 2000; OpenStax Anatomy and Physiology 2e, mục 5.\u20604).' });
    const rg = new T.SphereGeometry(0.26, 12, 8); rg.scale(1, 0.45, 1); const rbc = cloud(api, root, 8, rg, api.mat(0xDC2626, { roughness: 0.6 })); for (let i = 0; i < rbc.n; i++) rbc.pos[i].set(-WX / 2 + i * WX / 8, YCAP + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3);
    // ---- các lớp của biểu bì: vùng chạm để đọc chú thích ----
    const layer = (y0, y1, info) => { const o = new T.Object3D(); root.add(o); api.part(o, Object.assign({ focus: false, onSelect: onL }, info)); api.hitbox(WX + 0.5, y1 - y0, WZ, [0, (y0 + y1) / 2, 0], root, o); return o; };
    const YS = [0, HH.b, HH.b + 3 * HH.s, HH.b + 3 * HH.s + HH.g, HH.b + 3 * HH.s + HH.g + 3 * HH.k];
    layer(YS[0], YS[1], { name: 'Lớp đáy', sci: 'Stratum basale · tế bào gốc của biểu bì', rows: [['Số lớp tế bào ở da thật', '1'], ['Việc chính', 'phân chia, sinh ra mọi tế bào sừng của biểu bì']], text: 'Tế bào đáy hình khối vuông, bám vào màng đáy và phân chia bằng nguyên phân; tế bào mới sinh đẩy tế bào cũ lên phía bề mặt (OpenStax Anatomy and Physiology, mục 5.\u20601). Ung thư biểu mô tế bào đáy, loại ung thư thường gặp nhất ở Mỹ, bắt đầu từ chính lớp này (OpenStax Anatomy and Physiology 2e, mục 5.\u20604).' });
    layer(YS[1], YS[2], { name: 'Lớp gai', sci: 'Stratum spinosum', rows: [['Số lớp tế bào ở da thật', '8–10 (mô hình vẽ 3)']], text: 'Các tế bào sừng nối chặt với nhau bằng thể liên kết (desmosome). Ung thư biểu mô tế bào vảy bắt đầu từ tế bào sừng của lớp này (OpenStax Anatomy and Physiology 2e, mục 5.\u20604).' });
    layer(YS[2], YS[3], { name: 'Lớp hạt', sci: 'Stratum granulosum', rows: [['Số lớp tế bào ở da thật', '3–5 (mô hình vẽ 1)']], text: 'Tế bào dẹt dần, tạo nhiều keratin; nhân và các bào quan tiêu đi khi tế bào chết (OpenStax Anatomy and Physiology, mục 5.\u20601).' });
    layer(YS[3], YS[4], { name: 'Lớp sừng', sci: 'Stratum corneum · tế bào chết đã sừng hoá', rows: [['Số lớp tế bào ở da thật', '15–30 (mô hình vẽ 3)'], ['Thay mới', 'cả lớp khoảng 4 tuần một lần']], text: 'Lớp ngoài cùng của da. Tế bào chết bong dần khỏi bề mặt và được thay bằng tế bào đi lên từ các lớp dưới (OpenStax Anatomy and Physiology, mục 5.\u20601).' });
    // ---- tế bào: vẽ bằng các đám hình lặp (mỗi loại một hình) ----
    const mk = (n, geo, col, o) => cloud(api, root, n, geo, api.mat(col, Object.assign({ roughness: 0.6 }, o || {}))), sg = (sx, sy, sz, r, ws, hs) => { const g = new T.SphereGeometry(r || 0.5, ws || 14, hs || 10); g.scale(sx, sy, sz); return g; };
    const cB = mk(NCOL + 4, sg(0.97, 1.0, 0.97), 0xFB7185), cS = mk(NCOL * 5, sg(1.02, 0.8, 1.02), 0xFDA4AF), cG = mk(NCOL * 3, sg(1.04, 0.46, 1.04), 0xFBCFE8), cK = mk(NCOL * 4 + 60, sg(1.06, 0.2, 1.06, 0.5, 12, 6), 0xFDE68A), cT = mk(NCOL * (CAPT + 3) + 12, sg(0.86, 0.82, 0.86), 0x7E22CE),
      cN = mk(NCOL * 8, sg(1, 1, 1, 0.17, 10, 8), 0x4C1D95), cNT = mk(NCOL * (CAPT + 3) + 12, sg(1, 1, 1, 0.23, 10, 8), 0x2E1065), cH = mk(12, new T.IcosahedronGeometry(0.15, 0), 0xF97316, { emissive: 0xF97316, emissiveIntensity: 0.9 });
    const CT = Math.floor(NX / 2) + (NZ - 1) * NX;   // cột của tế bào đáy được theo dõi: giữa, hàng trước
    const ring = np(api.mesh(new T.TorusGeometry(0.66, 0.055, 8, 36), api.mat(0xFACC15, { emissive: 0xFACC15, emissiveIntensity: 0.6 }), [cols[CT].x, 0.5, cols[CT].z + 0.02], root));
    const trk = new T.Object3D(); trk.position.set(cols[CT].x, 0.5, cols[CT].z); root.add(trk); api.part(trk, { name: 'Tế bào đáy đang theo dõi', sci: 'Một tế bào gốc của lớp đáy', focus: false, onSelect: onL, text: 'Ba công tắc ở bảng bên là ba gene của riêng tế bào này và của mọi tế bào con cháu nó. Các tế bào khác trong mảnh mô giữ nguyên gene bình thường.' }); api.hitbox(1.0, 1.0, 0.5, [0, 0, 0.55], trk, trk);
    const tumO = new T.Object3D(); root.add(tumO); api.part(tumO, { name: 'Khối u', sci: 'Dòng tế bào sinh ra từ một tế bào đã hỏng gene kiểm soát', focus: false, onSelect: onL, rows: [['Không ngừng phân chia khi đã đông', 'mất ức chế phụ thuộc mật độ'], ['Bò lên nhau, chồng nhiều lớp', 'mất ức chế tiếp xúc'], ['Không thành tế bào sừng', 'dừng biệt hoá sớm']],
      text: 'Tế bào thường ngừng tăng sinh khi đạt một mật độ nhất định và xếp thành lớp trật tự. Tế bào ung thư vẫn tiếp tục phân chia, bò lên tế bào bên cạnh và mọc lộn xộn thành nhiều lớp; chúng bám dính kém hơn và né được chết theo chương trình (Cooper 2000). Ung thư biểu mô tế bào đáy lan dọc lớp đáy rồi mọc lên thành mảng, cục (OpenStax Anatomy and Physiology 2e, mục 5.\u20604).' });
    const tumHit = api.hitbox(1, 1, 1, [0, 0, 0], root, tumO); tumHit.visible = false;
    // ---- trạng thái ----
    let p53ok = true, onc = false, inv = false, locked = false, uvMut = 0, meta = 0, metaT = 0, fr = 0, lastLed = '', said = '', full = false, toldInv = 0, toldMeta = 0, toldBig = 0, nT = 0, nDown = 0, nTaken = 0; const fly = [], circ = [];
    let quiet = 0; const say = h => { if (h !== said) { said = h; pill.set(h); quiet = 4.5; } };
    function init() { cols.forEach((c, ci) => { c.cells = [0, 1, 2, 3, 4, 5, 6, 7].map(l => ({ t: 'n', lvl: l, y: 0, hurt: 0 })); let y = 0; c.cells.forEach(q => { const h = hOf(q); q.y = y + h / 2; y += h; }); c.down = []; c.memb = 1; c.age = null; c.tn = 2 + rnd() * 14; tiles[ci].material.opacity = 1; tiles[ci].visible = true; });
      fly.length = 0; circ.length = 0; p53ok = true; onc = false; inv = false; locked = false; uvMut = 0; meta = 0; metaT = 0; full = false; toldInv = 0; toldMeta = 0; toldBig = 0; lastLed = ''; tumHit.visible = false; quiet = 0; say('Mô lành: tế bào sinh ở lớp đáy bù đúng số tế bào bong ở lớp sừng'); }
    const tStack = c => { let n = 0; while (n < c.cells.length && c.cells[n].t === 't') n++; return n; };
    const ageCap = c => { c.cells.forEach(q => { if (q.t === 'n') q.lvl = Math.max(1, q.lvl) + 1; }); shed(c); };   // tế bào thường nằm trên khối u: không còn tế bào mới thay, cứ già dần rồi bong
    function shed(c) { for (let j = c.cells.length - 1; j >= 0; j--) { const q = c.cells[j]; if (q.t === 'n' && q.lvl >= 8) { c.cells.splice(j, 1); if (fly.length < 50) fly.push({ x: c.x + c.jx, y: q.y, z: c.z + c.jz, t: 0 }); } } }
    function divideNormal(c) { const b = c.cells[0]; if (!b || b.t !== 'n' || b.lvl !== 0 || b.hurt > 0) return; c.cells.forEach((q, j) => { if (j > 0 && q.t === 'n') q.lvl++; }); c.cells.splice(1, 0, { t: 'n', lvl: 1, y: b.y, hurt: 0 }); shed(c); }
    function neighbours(ci) { const c = cols[ci], out = []; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const i = c.i + d[0], k = c.k + d[1]; if (i >= 0 && i < NX && k >= 0 && k < NZ) out.push(k * NX + i); }); return out; }
    function divideTumour(ci) { const c = cols[ci], n = tStack(c);
      if (inv && c.memb < 0.3 && c.down.length < 3 && rnd() < 0.55) { c.down.push({ y: -0.2 }); return; }
      const free = neighbours(ci).filter(q => tStack(cols[q]) === 0);
      if (free.length && (rnd() < 0.42 || n >= CAPT)) { const d = cols[free[Math.floor(rnd() * free.length)]], b = d.cells[0]; if (b && b.t === 'n' && b.lvl === 0) b.lvl = 1; d.cells.unshift({ t: 't', lvl: 0, y: 0.3, hurt: 0 }); d.tn = 1 + rnd(); d.age = 2.5; return; }
      if (n < CAPT) { c.cells.splice(n, 0, { t: 't', lvl: 0, y: c.cells[n - 1].y, hurt: 0 }); ageCap(c); c.age = 2.5; } }
    function startTumour() { const b = cols[CT].cells[0]; if (locked || !b || b.t !== 'n') return; b.t = 't'; b.hurt = 0; locked = true; cols[CT].tn = 0.8; [tgP, tgO].forEach(g => { const i = g.el.querySelector('input'); if (i) i.disabled = true; g.el.style.opacity = 0.55; }); say('Hỏng cả «phanh» lẫn «chân ga»: tế bào này phân chia không ngừng'); NL.audio.play('pop'); }

    // ======== bảng bên ========
    api.section('Gene của tế bào đáy đang theo dõi');
    const tgP = api.toggle({ label: 'Gene p53 («cái phanh») còn hoạt động', value: true, onChange: v => { if (locked) return; p53ok = v; if (!v && onc) startTumour(); else say(v ? 'Gene p53 hoạt động trở lại: tế bào này như các tế bào khác' : 'Mất gene p53: chưa thành u, nhưng DNA hỏng không còn bị chặn'); } });
    const tgO = api.toggle({ label: 'Gene tiền ung thư đã thành gene ung thư («kẹt chân ga»)', value: false, onChange: v => { if (locked) return; onc = v; if (v && !p53ok) startTumour(); else say(v ? 'Gene ung thư bật nhưng p53 còn: tế bào lỗi vẫn bị chặn lại' : 'Gene tiền ung thư trở lại bình thường'); } });
    const tgI = api.toggle({ label: 'Thêm đột biến: tiết enzyme phá màng đáy', value: false, onChange: v => { inv = v; say(!locked ? (v ? 'Chưa có khối u: đột biến này chưa gây ra điều gì thấy được' : 'Đã bỏ đột biến phá màng đáy') : v ? 'Tế bào u tiết enzyme phá màng đáy, bắt đầu lấn xuống chân bì' : 'Tế bào u thôi phá thêm màng đáy'); } });
    api.button('☀ Chiếu tia UV (làm hỏng DNA)', () => { let n = 0; const order = cols.map((c, i) => i).sort(() => rnd() - 0.5); for (const ci of order) { const b = cols[ci].cells[0]; if (n >= 6) break; if (ci === CT || !b || b.t !== 'n' || b.lvl !== 0 || b.hurt > 0) continue; b.hurt = 3.5 + rnd() * 1.5; n++; }
      const b = cols[CT].cells[0]; if (b && b.t === 'n') { if (p53ok) { b.hurt = 4; say('Tia UV làm hỏng DNA: p53 dừng các tế bào này lại để sửa'); } else { uvMut++; b.hurt = -1.2; say('Tế bào mất p53 không dừng: DNA lỗi bị nhân đôi, thành đột biến'); } } else say('Tia UV làm hỏng DNA: tế bào thường dừng lại sửa, tế bào u thì không'); NL.audio.play('pop'); });
    api.button('↺ Mô lành (làm lại)', () => { init(); [tgP, tgO].forEach(g => { const i = g.el.querySelector('input'); if (i) i.disabled = false; g.el.style.opacity = ''; }); tgP.set(true, true); tgO.set(false, true); tgI.set(false, true); });
    const led = api.note('');
    api.note(tx('<b>Cách dùng.</b> Xem mô lành một lúc: tế bào sinh ở lớp đáy, đi dần lên, dẹt lại, chết và bong đi. Rồi tắt «Gene p53», bật «gene ung thư» cho tế bào có vòng vàng và xem điều gì xảy ra. Khi khối u đã lớn, bật thêm «tiết enzyme phá màng đáy». Chạm vào từng lớp, màng đáy, mao mạch, khối u để đọc chú thích.', '<b>Cách dùng.</b> Tắt «Gene p53», bật «gene ung thư» cho tế bào có vòng vàng rồi xem khối u lớn dần. Sau đó bật thêm «tiết enzyme phá màng đáy».'));
    api.note('<b>Vì sao một đột biến chưa đủ?</b> Ung thư phát triển qua nhiều bước: một tế bào bị đột biến, sinh ra một dòng tế bào, rồi dòng đó tích thêm đột biến và được chọn lọc dần; phần lớn ung thư xuất hiện muộn trong đời (Cooper 2000). Gene tiền ung thư bị đột biến thành gene ung thư thì đẩy chu kì chạy nhanh; gene ức chế khối u như p53 là «cái phanh» (OpenStax Biology 2e, mục 10.\u20604).');
    api.note('<b>Ba loại ung thư da hay gặp</b> (OpenStax Anatomy and Physiology 2e, mục 5.\u20604): ung thư biểu mô tế bào đáy (từ lớp đáy, gặp nhiều nhất); ung thư biểu mô tế bào vảy (từ lớp gai, khoảng 2 trong 10 ca, không cắt bỏ thì có thể di căn); u hắc tố (từ tế bào sắc tố, di căn mạnh nhất). Phơi tia UV quá mức làm hỏng DNA của tế bào da; melanin chỉ che được một phần.');
    api.note('⚠️ <b>Phần minh hoạ.</b> Đây là sơ đồ, không theo tỉ lệ: số lớp ít hơn da thật, tế bào vẽ to gần bằng nhau, chân bì vẽ phẳng. Nhịp phân chia nhanh hơn thật rất nhiều. Quy tắc «hỏng cả p53 lẫn một gene tiền ung thư thì thành u» là cách rút gọn của mô hình; ở người cần nhiều đột biến hơn. Đường đi của tế bào xâm lấn và số tế bào vào máu là minh hoạ.');
    K.legend(api, [[0xFB7185, 'tế bào đáy'], [0xFDA4AF, 'lớp gai'], [0xFBCFE8, 'lớp hạt'], [0xFDE68A, 'lớp sừng'], [0x7E22CE, 'tế bào khối u'], [0xBE185D, 'màng đáy'], [0xF97316, 'DNA hỏng']]);
    K.source(api, 'Các lớp của biểu bì, số lớp, chân bì: OpenStax Anatomy and Physiology, mục 5.1. Ung thư da, tia UV: OpenStax Anatomy and Physiology 2e, mục 5.4. U lành, u ác, các bước phát triển ung thư, đặc tính của tế bào ung thư (mất ức chế phụ thuộc mật độ, mất ức chế tiếp xúc, tiết enzyme phân giải chất nền, tạo mạch): Cooper GM (2000), The Cell, 2nd ed., mục «The Development and Causes of Cancer» (NCBI Bookshelf NBK9963; phần đọc được là đoạn trích). Gene tiền ung thư, gene ung thư, gene ức chế khối u: OpenStax Biology 2e, mục 10.4. Các trang đọc qua bản tóm tắt tự động.');
    api.data(() => ({ title: 'Biểu bì da người và các bước tới ung thư', sub: 'Số lớp: OpenStax Anatomy and Physiology, mục 5.\u20601 · Các bước: Cooper (2000)', table: { head: ['Mục', 'Da thật', 'Trong mô hình'], rows: [['Lớp đáy', '1 lớp tế bào gốc', '1 lớp'], ['Lớp gai', '8–10 lớp', '3 lớp'], ['Lớp hạt', '3–5 lớp', '1 lớp'], ['Lớp sừng', '15–30 lớp tế bào chết; thay mới khoảng 4 tuần một lần', '3 lớp'],
      ['U lành', 'nằm yên tại chỗ', 'khối u còn ở trên màng đáy'], ['U ác (ung thư)', 'xâm lấn mô xung quanh, di căn', 'tế bào u vượt màng đáy, vào mao mạch'], ['Tế bào khối u đang có', '', String(nT)], ['Tế bào đã lấn xuống chân bì', '', String(nDown)], ['Tế bào đã theo máu đi', '', String(meta)]] } }));
    // ======== nhãn ========
    const LX = -WX / 2 - 0.3, LAYL = []; let layOn = true; LAYL.push(api.label(tx('Lớp sừng (tế bào chết)', 'Lớp sừng'), [LX, (YS[3] + YS[4]) / 2, 0.8], { parent: root, off: [tx(-3.0, -2.0), 0.9, 0], color: '#A16207', lead: true })); LAYL.push(api.label('Lớp hạt', [LX, (YS[2] + YS[3]) / 2, 0.8], { parent: root, off: [-2.0, 0.15, 0], color: '#BE185D', lead: true }));
    LAYL.push(api.label('Lớp gai', [LX, (YS[1] + YS[2]) / 2, 0.8], { parent: root, off: [-2.0, 0, 0], color: '#BE123C', lead: true })); LAYL.push(api.label(tx('Lớp đáy (tế bào gốc)', 'Lớp đáy'), [LX, 0.5, 0.8], { parent: root, off: [tx(-3.0, -2.0), -0.3, 0], color: '#BE123C', lead: true }));
    api.label('Màng đáy', [WX / 2 + 0.2, -0.06, 0.8], { parent: root, off: [2.0, 0.5, 0], color: '#9D174D', lead: true }); api.label('Chân bì', [WX / 2 + 0.2, -1.3, 0.8], { parent: root, off: [1.9, 0, 0], color: '#9A3412', lead: true }); api.label('Mao mạch', [WX / 2 + 0.2, YCAP, 0.3], { parent: root, off: [2.0, -0.4, 0], color: '#B91C1C', lead: true });
    api.label(tx('Tế bào đáy đang theo dõi', 'Tế bào theo dõi'), trk, { off: [0.6, -2.3, 0], color: '#854D0E', lead: true }); const lTum = api.label('Khối u', tumO, { off: [2.2, 2.6, 0], color: '#6B21A8', lead: true }); lTum.show(false);

    const STEPS = ['Một tế bào bị đột biến ở gene kiểm soát chu kì', 'Tế bào đó tăng sinh thành một dòng tế bào', 'Khối u lớn dần, chồng nhiều lớp (còn trên màng đáy)', 'Xâm lấn qua màng đáy xuống mô bên dưới', 'Di căn theo máu, bạch huyết'];
    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++; let iB = 0, iS = 0, iG = 0, iK = 0, iT = 0, iN = 0, iNT = 0, iH = 0; nT = 0; nDown = 0; nTaken = 0; let x0 = 99, x1 = -99, yTop = 0;
      const put = (cl, i, x, y, z, s) => { if (i < cl.n) { cl.pos[i].set(x, y, z); cl.sc[i] = s == null ? 1 : s; } };
      cols.forEach((c, ci) => { const ns = tStack(c), base = c.cells[0];
        // phân chia
        c.tn -= dt; if (c.tn <= 0) { if (ns > 0) { divideTumour(ci); c.tn = 1.1 + rnd() * 0.9; } else { divideNormal(c); c.tn = (ci === CT && onc ? 5 : 10) + rnd() * 8; } }
        if (ns > 0) { c.age = (c.age == null ? 2.5 : c.age) - dt; if (c.age <= 0) { c.age = 2.5 + rnd(); ageCap(c); } }
        if (base && base.t === 'n' && base.hurt !== 0) { if (base.hurt > 0) { base.hurt = Math.max(0, base.hurt - dt); c.tn = Math.max(c.tn, 1.2); } else base.hurt = Math.min(0, base.hurt + dt); }
        // màng đáy bị phân giải dưới khối u khi có đột biến tiết enzyme
        if (inv && ns >= 3 && c.memb > 0) { c.memb = Math.max(0, c.memb - dt / 2.2); tiles[ci].material.opacity = c.memb; tiles[ci].visible = c.memb > 0.02; }
        let y = 0; c.cells.forEach((q, j) => { const h = hOf(q), ty = y + h / 2; y += h; q.y += (ty - q.y) * Math.min(1, dt * 5); const X = c.x + c.jx, Z = c.z + c.jz;
          if (q.t === 't') { put(cT, iT++, X + Math.sin(j * 2.4 + ci) * 0.09, q.y, Z + Math.cos(j * 1.7 + ci) * 0.09); put(cNT, iNT++, X + Math.sin(j * 2.4 + ci) * 0.09, q.y, Z + Math.cos(j * 1.7 + ci) * 0.09 + 0.25); nT++; x0 = Math.min(x0, X); x1 = Math.max(x1, X); yTop = Math.max(yTop, q.y); }
          else if (q.lvl === 0) { put(cB, iB++, X, q.y, Z); put(cN, iN++, X, q.y - 0.05, Z + 0.33); if (q.hurt !== 0) put(cH, iH++, X + 0.12, q.y + 0.2, Z + 0.46, q.hurt < 0 ? 1.3 : 1); }
          else if (q.lvl <= 3) { put(cS, iS++, X, q.y, Z); put(cN, iN++, X, q.y, Z + 0.32, 0.92); }
          else if (q.lvl === 4) { put(cG, iG++, X, q.y, Z); put(cN, iN++, X, q.y, Z + 0.3, 0.55); }
          else put(cK, iK++, X, q.y, Z); });
        if (ns > 0) nTaken++;
        c.down.forEach((d, j) => { const ty = -0.62 - 0.84 * j; d.y += (ty - d.y) * Math.min(1, dt * 1.6); put(cT, iT++, c.x + c.jx, d.y, c.z + c.jz); put(cNT, iNT++, c.x + c.jx, d.y, c.z + c.jz + 0.25); nDown++; }); });
      // tế bào sừng bong ra
      for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.t += dt / 1.3; f.y += dt * 1.1; if (f.t >= 1) { fly.splice(i, 1); continue; } put(cK, iK++, f.x + f.t * 0.4, f.y, f.z, 1 - f.t); }
      // tế bào ung thư lọt vào mao mạch (cột hàng giữa đã lấn đủ sâu)
      if (inv) { metaT -= dt; if (metaT <= 0) { const cand = cols.filter(c => c.k === 1 && c.down.length >= 3); if (cand.length && circ.length < 5) { const c = cand[Math.floor(rnd() * cand.length)]; c.down.pop(); circ.push({ x: c.x, y: -0.62 - 0.84 * 2 }); metaT = 2.6 + rnd() * 1.5; } else metaT = 0.6; } }
      for (let i = circ.length - 1; i >= 0; i--) { const q = circ[i]; q.y += (YCAP - q.y) * Math.min(1, dt * 2.2); if (Math.abs(q.y - YCAP) < 0.15) q.x += dt * 2.4; if (q.x > WX / 2 + 0.6) { circ.splice(i, 1); meta++; continue; } put(cT, iT++, q.x, q.y, 0, 0.8); put(cNT, iNT++, q.x, q.y, 0.2, 0.8); }
      [[cB, iB], [cS, iS], [cG, iG], [cK, iK], [cT, iT], [cN, iN], [cNT, iNT], [cH, iH]].forEach(a => { for (let i = a[1]; i < a[0].n; i++) a[0].sc[i] = 0.0001; a[0].sync(); a[0].im.count = Math.max(1, Math.min(a[0].n, a[1])); });
      for (let i = 0; i < rbc.n; i++) { rbc.pos[i].x += dt * 2.4; if (rbc.pos[i].x > WX / 2 + 0.3) rbc.pos[i].x = -WX / 2 - 0.3; } rbc.sync(); cH.im.rotation.y = 0;
      ring.visible = !locked; ring.rotation.z += dt * 0.8;
      // vùng chạm và nhãn của khối u
      if (nT > 1) { tumHit.visible = true; tumHit.position.set((x0 + x1) / 2, yTop / 2 + 0.2, WZ / 2 + 0.25); tumHit.scale.set(Math.max(1, x1 - x0 + 1), Math.max(1, yTop + 0.4), 0.4); tumO.position.set((x0 + x1) / 2, yTop * 0.6, WZ / 2); } else tumHit.visible = false; lTum.show(nT > 3);
      // thông điệp theo diễn biến
      quiet -= dt;   // mỗi thông điệp đứng ít nhất 4,5 giây rồi mới tới thông điệp tự động kế tiếp
      if (locked && quiet <= 0) { if (nDown > 0 && !toldInv) { toldInv = 1; say('Xâm lấn: khối u đã vượt màng đáy, từ đây là u ác tính (ung thư)'); NL.audio.play('pop'); } else if (meta > 0 && !toldMeta) { toldMeta = 1; say('Di căn: tế bào ung thư theo máu đi tới cơ quan khác'); NL.audio.play('pop'); }
        else if (nT > 14 && !toldBig) { toldBig = 1; say('Khối u lớn dần: tế bào chồng nhiều lớp, lan dọc lớp đáy'); } else if (!full && nTaken >= NCOL && nT >= NCOL * (CAPT - 1)) { full = true; say('Khối u đã chiếm cả mảnh mô. Em bấm «Mô lành» để làm lại.'); } }
      const lay = nTaken < NCOL * 0.75; if (lay !== layOn) { layOn = lay; LAYL.forEach(l => l.show(lay)); }   // khối u đã chiếm gần hết mảnh mô thì không còn các lớp để chỉ
      if (fr % 8 === 0) { const st = meta > 0 ? 4 : nDown > 0 ? 3 : nT > 14 ? 2 : nT > 1 ? 1 : (!p53ok || onc || locked) ? 0 : -1;
        const h = `<b>${!locked ? (st < 0 ? 'Mô lành' : 'Một tế bào đã hỏng gene kiểm soát') : nDown > 0 ? 'U ác tính: đã xâm lấn' : 'Khối u còn nằm trong biểu bì'}</b><div style="margin-top:4px">Tế bào khối u: <b>${nT}</b> · cột tế bào bị chiếm: <b>${nTaken}</b>/${NCOL}</div><div>Đã lấn xuống chân bì: <b>${nDown}</b> · đã theo máu đi: <b>${meta}</b></div><div>Đột biến do tia UV ở tế bào mất p53: <b>${uvMut}</b></div><div style="margin-top:6px">` + stepList('Các bước tới ung thư (Cooper 2000)', STEPS, st, '#F3E8FF', '#581C87') + '</div>';
        if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
    init();
  }

  reg('TBM42', { title: 'Chu kì tế bào, điểm kiểm soát và ung thư', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng',
    tabs: [{ t: 'Một vòng chu kì', v: 'cycle' }, { t: 'Cdk–cyclin và p53', v: 'mol' }, { t: 'Khối u trong mô', v: 'tumor' }],
    build(api, tab) { if (tab === 'mol') tbm42mol(api); else if (tab === 'tumor') tbm42tumor(api); else tbm42cycle(api); } });

  // =====================================================================================================
  // TBM43 · 4.3 Nguyên phân
  // Vật thật: (1) một tế bào ở mô phân sinh đầu rễ hành (Allium cepa, 2n = 16) đi qua các kì của nguyên phân; (2) một tế bào động vật rút gọn 2n = 4 để học sinh tự tay xếp và tách nhiễm sắc thể;
  //   (3) chia tế bào chất ở tế bào thực vật và ở tế bào động vật, đặt cạnh nhau.
  // Nguồn đã đọc (ghi trong sổ nguồn Khu 4): OpenStax Biology 2e, mục 10.1 và 10.2 (các kì, condensin, thể động ở tâm động, cohesin, vi ống cực, «mỗi chromatid tách ra nay gọi là một nhiễm sắc thể»,
  //   vòng co thắt actin và rãnh phân cắt, túi Golgi, phragmoplast, tấm tế bào lớn từ giữa ra, thực vật không có trung tử); Cooper 2000, NBK9876 (lượng DNA 2n → 4n sau pha S, trở lại 2n sau khi chia tế bào chất);
  //   Vu và cs. 2012, doi:10.1007/s00122-011-1783-5 (Allium cepa 2n = 2x = 16; đọc tóm tắt theo PubMed); trang V-Lab @ ANDC (hành có 16 nhiễm sắc thể; mô phân sinh đỉnh rễ).
  // Minh hoạ (có ghi rõ trong mô hình): hình dạng, kích thước tế bào và nhiễm sắc thể (không theo tỉ lệ); độ dài, vị trí tâm động của từng nhiễm sắc thể; chỗ đứng của từng chiếc trên mặt phẳng xích đạo;
  //   số sợi thoi, số túi; thời gian của từng kì (chia đều); ở tab «Tự tay chia»: bộ rút gọn 2n = 4.
  // =====================================================================================================
  const C43 = { wall: 0x4D7C0F, inn: 0xF7FEE7, nuc: 0xC4B5FD, nol: 0x6D28D9, chr: 0x86467A, mom: 0xE11D48, dad: 0x2563EB, mom2: 0xFB7185, dad2: 0x60A5FA, spin: 0x64748B, kin: 0xFACC15, ves: 0xF59E0B, plate: 0xFCD34D, mem: 0x7DD3FC, cyto: 0xE0F2FE, cen: 0xEAB308, ring: 0xF97316 };
  const STG43 = ['Kì trung gian (G2)', 'Kì đầu', 'Kì giữa', 'Kì sau', 'Kì cuối', 'Chia tế bào chất'];

  // một nhiễm sắc thể kép: 2 chromatid chị em; mỗi chromatid là 2 cánh (khối trụ đầu tròn) gắn ở tâm động. Cánh quay quanh tâm động nên nhiễm sắc thể đổi dáng mà không phải dựng lại hình.
  function chromo43(api, parent, o) {
    const T = api.T, mat = api.mat(o.col, { roughness: 0.45 }), g = api.group(parent), YA = new T.Vector3(0, 1, 0);
    const sis = [0, 1].map(k => { const sg = api.group(g), arms = [0, 1].map(() => api.mesh(o.geo, mat, null, sg)); let kin = null; if (o.kinGeo) { kin = api.mesh(o.kinGeo, o.kinMat, null, sg); kin.userData.noPick = true; } return { g: sg, arms, kin, s: k ? 1 : -1 }; });
    return { g, mat, sis, o,
      // đặt chromatid k: tâm động ở p, hai cánh theo hướng a và b (vector đơn vị), độ co xoắn cond từ 0 tới 1
      put(k, p, a, b, cond) { const s = sis[k], r = lerp(0.03, o.r, cond), ls = lerp(1.55, 1, cond); s.g.position.copy(p);
        s.arms[0].quaternion.setFromUnitVectors(YA, a); s.arms[0].scale.set(r, o.len * o.cf * ls / 6, r); s.arms[1].quaternion.setFromUnitVectors(YA, b); s.arms[1].scale.set(r, o.len * (1 - o.cf) * ls / 6, r);
        if (s.kin) { s.kin.position.set(s.s * (r + 0.02), 0, 0.02); s.kin.scale.setScalar(cond > 0.6 ? 1 : 0.001); } },
      fade(x) { mat.opacity = clamp(x); g.visible = x > 0.02; } };
  }
  // bó sợi thoi: mọi sợi nằm trong MỘT hình (mỗi sợi là hai dải mảnh bắt chéo), đổi đầu mút từng khung hình
  function fibers43(api, parent, n, material) {
    const T = api.T, pos = new Float32Array(n * 8 * 3), idx = []; for (let i = 0; i < n; i++) { const a = i * 8; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a + 4, a + 5, a + 6, a + 5, a + 7, a + 6); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(idx); const m = new T.Mesh(geo, material); m.frustumCulled = false; m.userData.noPick = true; (parent || api.root).add(m);
    const d = new T.Vector3(), p1 = new T.Vector3(), p2 = new T.Vector3(), UY = new T.Vector3(0, 1, 0), UZ = new T.Vector3(0, 0, 1); let k = 0;
    const w4 = (o, A, B, p, w) => { pos[o] = A.x + p.x * w; pos[o + 1] = A.y + p.y * w; pos[o + 2] = A.z + p.z * w; pos[o + 3] = A.x - p.x * w; pos[o + 4] = A.y - p.y * w; pos[o + 5] = A.z - p.z * w; pos[o + 6] = B.x + p.x * w; pos[o + 7] = B.y + p.y * w; pos[o + 8] = B.z + p.z * w; pos[o + 9] = B.x - p.x * w; pos[o + 10] = B.y - p.y * w; pos[o + 11] = B.z - p.z * w; };
    return { mesh: m, begin() { k = 0; }, add(A, B, w) { if (k >= n) return; d.subVectors(B, A); if (d.lengthSq() < 1e-8) return; p1.crossVectors(d, Math.abs(d.y) > 0.95 * d.length() ? UZ : UY).normalize(); p2.crossVectors(d, p1).normalize(); w4(k * 24, A, B, p1, w || 0.022); w4(k * 24 + 12, A, B, p2, w || 0.022); k++; },
      end() { geo.setDrawRange(0, k * 12); geo.attributes.position.needsUpdate = true; m.visible = k > 0; } };
  }
  // tế bào thực vật hình hộp: vách (chỉ vẽ mặt trong nên nhìn từ phía nào cũng thấy bên trong), viền, tấm tế bào lớn từ giữa ra, các túi Golgi
  function plant43(api, parent, HX, HY, HZ, rnd, onCard) {
    const T = api.T, np = m => { m.userData.noPick = true; return m; }, g = api.group(parent);
    const wall = api.mesh(new T.BoxGeometry(HX * 2, HY * 2, HZ * 2), api.mat(C43.inn, { roughness: 0.9, side: T.BackSide }), null, g); wall.renderOrder = -6;
    const edge = np(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(HX * 2 + 0.16, HY * 2 + 0.16, HZ * 2 + 0.16)), new T.LineBasicMaterial({ color: C43.wall }))); g.add(edge);
    np(api.mesh(new T.BoxGeometry(HX * 2 + 0.16, HY * 2 + 0.16, HZ * 2 + 0.16), api.mat(C43.wall, { roughness: 0.8, side: T.BackSide, opacity: 0.55 }), null, g)).renderOrder = -7;   // vách vẽ trước: vật trong suốt bên trong (nhân, sợi thoi) không ghi độ sâu nên phải vẽ sau vách
    api.part(wall, { name: 'Vách tế bào', sci: 'Tế bào thực vật', focus: false, onSelect: onCard, text: 'Lớp vách cứng bằng cellulose bao ngoài màng sinh chất. Vì có vách cứng, tế bào thực vật không tạo được rãnh phân cắt: nó chia tế bào chất bằng cách xây một vách mới từ giữa ra (OpenStax Concepts of Biology, mục 6.\u20602). Mô hình chỉ vẽ mặt trong của vách để em nhìn được vào trong từ mọi phía.' });
    const plateMat = api.mat(C43.plate, { roughness: 0.7 }), plate = api.mesh(new T.BoxGeometry(0.13, HY * 2, HZ * 2), plateMat, null, g); plate.visible = false;
    api.part(plate, { name: 'Tấm tế bào', sci: 'Vách ngăn mới đang hình thành', focus: false, onSelect: onCard, rows: [['Lớn theo hướng', 'từ giữa ra ngoài, tới khi chạm vách cũ'], ['Làm từ', 'các túi Golgi hoà vào nhau']],
      text: 'Ở kì cuối, các túi Golgi chở enzyme, protein cấu trúc và glucose đi dọc vi ống tới mặt phẳng xích đạo cũ, tạo thành phragmoplast. Các túi hoà vào nhau thành tấm tế bào; tấm lớn dần từ giữa ra tới khi chạm vách. Enzyme dùng glucose xây vách mới; màng của các túi thành màng sinh chất ở hai phía của vách mới (OpenStax Biology 2e, mục 10.\u20602).' });
    const NV = 34, ves = cloud(api, g, NV, new T.SphereGeometry(0.13, 10, 8), api.mat(C43.ves, { roughness: 0.5 })), V0 = [], V1 = [];
    for (let i = 0; i < NV; i++) { const a = rnd() * Math.PI * 2, rr = Math.sqrt((i + 0.5) / NV), y = Math.sin(a) * rr * (HY - 0.25), z = Math.cos(a) * rr * (HZ - 0.25), sx = i % 2 ? 1 : -1; V1.push([0, y, z, rr]); V0.push([sx * (0.7 + rnd() * 0.9), y * 0.8 + (rnd() - 0.5) * 0.5, z * 0.8 + (rnd() - 0.5) * 0.4]); }
    const vhit = api.hitbox(2.6, HY * 1.7, 0.1, [0, 0, -HZ + 0.35], g, null); vhit.visible = false; const vesO = new T.Object3D(); g.add(vesO); vhit.userData.proxy = vesO;
    api.part(vesO, { name: 'Túi Golgi', sci: 'Phragmoplast: vùng các túi tụ lại ở giữa tế bào', focus: false, onSelect: onCard, text: 'Các túi nhỏ tách ra từ bộ máy Golgi, mang vật liệu xây vách. Chúng theo vi ống tới giữa tế bào rồi hoà vào nhau thành tấm tế bào (OpenStax Biology 2e, mục 10.\u20602). Số túi và đường đi vẽ ở đây là minh hoạ.' });
    return { g, wall, plate, ves,
      // gather 0–1: túi kéo về mặt phẳng giữa; grow 0–1: tấm tế bào lớn từ giữa ra (túi ở đâu bị tấm lan tới thì hoà vào tấm)
      set(gather, grow) { const on = gather > 0.01 && grow < 0.995; vhit.visible = on;
        for (let i = 0; i < NV; i++) { const a = V0[i], b = V1[i], t = clamp((gather - b[3] * 0.45) / 0.55), e = t * t * (3 - 2 * t); ves.pos[i].set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)); ves.sc[i] = !on ? 0.0001 : grow * 1.04 > b[3] ? 0.0001 : clamp(gather * 4); }
        ves.sync(); plate.visible = grow > 0.01; if (grow > 0.01) { plate.scale.set(1, grow, grow); plateMat.color.setHex(grow > 0.98 ? 0x8DB04A : C43.plate); } } };
  }
  // tế bào động vật: nửa vỏ cầu và mặt cắt, thắt eo được (d: nửa khoảng cách giữa hai tâm, rad: bán kính mỗi nửa)
  function animal43(api, parent, onCard) {
    const T = api.T, NPF = 61, sg = api.group(parent); sg.rotation.z = -Math.PI / 2;
    const memMat = api.mat(C43.mem, { roughness: 0.55, side: T.DoubleSide }), cytoMat = api.mat(C43.cyto, { opacity: 0.6, roughness: 0.9, depthWrite: false, side: T.DoubleSide }), edgeMat = api.mat(0x0284C7, { roughness: 0.6, side: T.DoubleSide });
    const shell = dynLathe(api, sg, NPF, 30, memMat, Math.PI), face = cutFace(api, sg, NPF, cytoMat), rib = cutRibbon(api, sg, NPF, edgeMat); let key = '';
    api.part(shell.mesh, { name: 'Màng sinh chất', sci: 'Tế bào động vật', focus: false, onSelect: onCard, text: 'Tế bào động vật không có vách cứng. Khi chia tế bào chất, một vòng sợi actin nằm ngay dưới màng, ở vị trí mặt phẳng xích đạo cũ, co lại và kéo màng lõm vào thành rãnh phân cắt; rãnh sâu dần tới khi tế bào tách làm hai (OpenStax Biology 2e, mục 10.\u20602).' });
    return { shell, set(rad, d) { const k = rad.toFixed(3) + '|' + d.toFixed(3); if (k === key) return; key = k; const D = [], a = d + rad, n = 240;
        for (let i = 0; i <= n; i++) { const u = -a + 2 * a * i / n, du = Math.abs(u) - d; D.push([u, Math.sqrt(Math.max(0, rad * rad - du * du))]); }
        if (d > 0.03) smoothAt(D, n / 2, 7, 3); D[0][1] = 0; D[n][1] = 0; const P = resample(D, NPF); shell.set(P); face.set(P, 0); rib.set(P, 0.07, 0.015); },
      // bán kính tại mặt phẳng giữa (chỗ thắt eo) ứng với rad, d
      waist(rad, d) { return Math.sqrt(Math.max(0, rad * rad - d * d)); } };
  }
  const nuc43 = (api, parent, R, onCard, name) => { const T = api.T, g = api.group(parent), m1 = api.mat(C43.nuc, { opacity: 0.34, roughness: 0.6, depthWrite: false }), m2 = api.mat(0x7C3AED, { opacity: 0.5, roughness: 0.6, side: T.BackSide, depthWrite: false });
    const a = api.mesh(new T.SphereGeometry(R, 28, 20), m1, null, g), b = api.mesh(new T.SphereGeometry(R, 28, 20), m2, null, g); b.userData.noPick = true;
    const m3 = api.mat(C43.nol, { roughness: 0.6 }), nol = api.mesh(new T.SphereGeometry(R * 0.26, 16, 12), m3, [R * 0.28, -R * 0.2, 0], g); nol.userData.noPick = true;
    api.part(a, { name: 'Nhân tế bào', sci: name, focus: false, onSelect: onCard, text: 'Trong kì trung gian, nhiễm sắc thể ở dạng sợi mảnh nằm trong nhân nên không thấy rõ từng chiếc. Vào kì đầu, màng nhân vỡ thành các túi nhỏ và nhân con tan đi; tới kì cuối, màng nhân hình thành lại quanh mỗi bộ nhiễm sắc thể (OpenStax Biology 2e, mục 10.\u20602). Khối tím sẫm trong nhân là nhân con.' });
    api.hitbox(R * 1.5, R * 1.5, 0.1, [0, 0, -R * 0.5], g, a); a.renderOrder = 2; b.renderOrder = 2;
    return { g, set(o, nolO) { m1.opacity = 0.34 * o; m2.opacity = 0.5 * o; g.visible = o > 0.03; m3.opacity = clamp(nolO == null ? o : nolO); nol.visible = m3.opacity > 0.03; } }; };

  // ---------------------------------------------------------------------------------------------------
  // tab 1: tế bào rễ hành, 2n = 16
  // ---------------------------------------------------------------------------------------------------
  function tbm43onion(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(4301), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    const HX = 4.6, HY = 3.3, HZ = 2.3, XP = 3.05, XN = 2.3, RNU = 1.95;
    const VSIDE = [[2.6, (sm ? 0 : 0.4) + 2.2, 16.6], [0, sm ? 0 : 0.4, 0]], VPOLE = [[15.5, 1.6, 6.5], [0, sm ? 0 : 0.3, 0]];
    api.view({ pos: VSIDE[0], target: VSIDE[1], min: 5, max: 70 }); api.homeView(true);
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api), YA = V(0, 1, 0), XA = V(1, 0, 0);
    const cell = plant43(api, root, HX, HY, HZ, rnd, onR);
    const nucM = nuc43(api, root, RNU, onR, 'Nhân của tế bào mẹ'), nucA = nuc43(api, root, 1.38, onR, 'Nhân của tế bào con'), nucB = nuc43(api, root, 1.38, onL, 'Nhân của tế bào con'); nucA.g.position.x = -XN; nucB.g.position.x = XN;
    // ---- 16 nhiễm sắc thể (8 cặp); một cặp tương đồng tô đỏ (từ mẹ) và xanh (từ bố) để dễ theo ----
    const armGeo = new T.CapsuleGeometry(1, 4, 5, 10); armGeo.translate(0, 3, 0);
    const rotX = (v, a) => v.clone().applyAxisAngle(XA, a), unit = () => { const v = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5); return v.lengthSq() < 1e-4 ? V(0, 1, 0) : v.normalize(); };
    const CH = []; for (let i = 0; i < 16; i++) { const pair = Math.floor(i / 2), len = 1.5 - pair * 0.06, cf = [0.5, 0.42, 0.5, 0.36, 0.46, 0.5, 0.4, 0.33][pair], col = i === 0 ? C43.mom : i === 1 ? C43.dad : C43.chr;
      const c = chromo43(api, root, { geo: armGeo, len, cf, col, r: 0.105 });
      // chỗ trên mặt phẳng xích đạo: 5 chiếc vòng trong, 11 chiếc vòng ngoài; tâm động quay vào trục thoi, hai cánh xoè ra ngoài
      const ring = i < 5 ? 0 : 1, n = ring ? 11 : 5, j = ring ? i - 5 : i, ang = (j + (ring ? 0.3 : 0)) / n * Math.PI * 2, rr = ring ? 1.62 : 0.68, slot = V(0, Math.sin(ang) * rr, Math.cos(ang) * rr * 0.86), rad = V(0, Math.sin(ang), Math.cos(ang));
      let home; do { home = V((rnd() - 0.5) * 2.7, (rnd() - 0.5) * 2.7, (rnd() - 0.5) * 2.3); } while (home.length() > 1.38);
      const spr = 0.42 + rnd() * 0.25;
      Object.assign(c, { slot, home, aPro: unit(), bPro: unit(), aMet: rotX(rad, spr), bMet: rotX(rad, -spr), rad, spr });
      api.part(c.g, { name: i === 0 ? 'Nhiễm sắc thể (tô đỏ: nguồn gốc từ mẹ)' : i === 1 ? 'Nhiễm sắc thể (tô xanh: nguồn gốc từ bố)' : 'Nhiễm sắc thể', sci: 'Hành tây Allium cepa có 2n = 16', focus: false, onSelect: onL,
        rows: [['Trước kì sau', 'nhiễm sắc thể kép: 2 chromatid chị em dính nhau ở tâm động'], ['Từ kì sau', 'mỗi chromatid tách ra được gọi là một nhiễm sắc thể (đơn)']],
        text: 'Vào kì đầu, mỗi nhiễm sắc thể co xoắn dần nhờ protein condensin và thấy được dưới kính hiển vi quang học; ở kì giữa nó co đặc nhất. Hai chromatid chị em dính nhau nhờ protein cohesin cho tới kì sau (OpenStax Biology 2e, mục 10.\u20602). Hai chiếc tô đỏ và xanh là một cặp tương đồng; 14 chiếc còn lại tô cùng một màu cho đỡ rối. Độ dài và vị trí tâm động của từng chiếc ở đây là minh hoạ.' });
      CH.push(c); }
    CH.forEach(c => c.sis.forEach(s => api.hitbox(0.55, 0.9, 0.55, [0, 0, 0], s.g, c.g)));
    // ---- thoi phân bào: không có trung tử; sợi tới thể động (16 sợi mỗi cực) và sợi cực gối nhau ở giữa ----
    const spinMat = api.mat(C43.spin, { opacity: 0, roughness: 0.7, side: T.DoubleSide, depthWrite: false }), fib = fibers43(api, root, 52, spinMat), POL = [V(-3.75, 0, 0), V(3.75, 0, 0)];
    const PF = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; PF.push(V(0, Math.sin(a) * 2.35, Math.cos(a) * 1.75)); }
    const spO = new T.Object3D(); root.add(spO); const spHit = [api.hitbox(1.6, 3.6, 0.1, [-2.3, 0, -1.5], root, spO), api.hitbox(1.6, 3.6, 0.1, [2.3, 0, -1.5], root, spO)];
    api.part(spO, { name: 'Thoi phân bào', sci: 'Bó vi ống nối hai cực của tế bào', focus: false, onSelect: onR, rows: [['Sợi tới thể động', 'bám vào thể động ở tâm động của từng chromatid, kéo chromatid về cực'], ['Sợi cực', 'không bám nhiễm sắc thể; gối lên nhau ở giữa hai cực']],
      text: 'Mỗi chromatid chị em có một thể động (cấu trúc protein ở vùng tâm động); thể động của hai chromatid chị em quay về hai cực đối diện và được vi ống của thoi bám vào. Tế bào thực vật và phần lớn nấm không có trung tử, nhưng vẫn tạo được thoi (OpenStax Biology 2e, mục 10.\u20602). Số sợi vẽ ở đây là minh hoạ.' });
    const eqM = np(api.mesh(new T.RingGeometry(2.5, 2.56, 48), api.mat(0x0EA5E9, { opacity: 0.55, side: T.DoubleSide, depthWrite: false }), null, root)); eqM.rotation.y = Math.PI / 2; eqM.scale.set(0.82, 1, 1);

    // ---- thời gian: u từ 0 tới 6 (6 giai đoạn, mỗi giai đoạn dài bằng nhau trên mô hình) ----
    let u = 0, run = false, lastLed = '', lastMsg = '', fr = 0, pairOn = true, firstMsg = true;
    const SEC = 5.5, tmp = V(0, 0, 0), a1 = V(0, 0, 0), b1 = V(0, 0, 0), P = V(0, 0, 0), mixDir = (out, p, q, t) => out.copy(p).lerp(q, t).normalize();
    const MSG = ['Kì trung gian: nhiễm sắc thể là sợi mảnh trong nhân, chưa thấy rõ', 'Kì đầu: nhiễm sắc thể co xoắn, màng nhân vỡ, thoi phân bào hiện ra', 'Kì giữa: 16 nhiễm sắc thể kép xếp trên mặt phẳng xích đạo',
      'Kì sau: chromatid chị em tách ở tâm động, đi về hai cực', 'Kì cuối: nhiễm sắc thể dãn xoắn, màng nhân trở lại, thoi tan', 'Chia tế bào chất: tấm tế bào lớn từ giữa ra, chạm vách cũ'];
    function pose() { const st = Math.min(5, Math.floor(u)), q = u >= 6 ? 1 : u - st;
      const cond = st === 0 ? 0 : st === 1 ? sstep(0.05, 0.85, q) : st < 4 ? 1 : st === 4 ? 1 - 0.8 * sstep(0.25, 0.9, q) : 0.2 * (1 - sstep(0, 0.45, q));
      const env = st === 0 ? 1 : st === 1 ? 1 - sstep(0.72, 1, q) : 0, nol = st === 0 ? 1 : st === 1 ? 1 - sstep(0.3, 0.62, q) : 0, toPlate = st < 2 ? 0 : st === 2 ? sstep(0, 0.55, q) : 1;
      const sep = st < 3 ? 0 : st === 3 ? sstep(0.03, 0.92, q) : 1, vsh = st < 3 ? 0 : st === 3 ? sstep(0.03, 0.4, q) : 1, relax = st < 4 ? 0 : st === 4 ? sstep(0.1, 0.8, q) : 1, env2 = st < 4 ? 0 : st === 4 ? sstep(0.4, 0.9, q) : 1;
      const spin = st === 1 ? sstep(0.5, 1, q) : st === 2 || st === 3 ? 1 : st === 4 ? 1 - sstep(0.1, 0.7, q) : 0, gather = st < 4 ? 0 : st === 4 ? sstep(0.45, 1, q) : 1, grow = st < 5 ? 0 : sstep(0, 0.82, q);
      nucM.set(env, nol); nucA.set(env2, st === 5 ? sstep(0.45, 0.9, q) : 0); nucB.set(env2, st === 5 ? sstep(0.45, 0.9, q) : 0); cell.set(gather, grow);
      eqM.visible = st === 2 || (st === 3 && q < 0.5); eqM.material.opacity = 0.55 * (st === 2 ? sstep(0, 0.3, q) : 1 - sstep(0, 0.5, q));
      fib.begin();
      CH.forEach((c, i) => { c.fade(cond * 7); c.mat.color.setHex(pairOn && i < 2 ? (i ? C43.dad : C43.mom) : C43.chr); if (cond < 0.03) return;
        P.copy(c.home).lerp(c.slot, toPlate);
        c.sis.forEach((s, k) => { const sg = s.s; mixDir(a1, c.aPro, c.aMet, toPlate); mixDir(b1, c.bPro, c.bMet, toPlate);
          if (vsh > 0) { tmp.copy(rotX(c.rad, c.spr * 0.7)).multiplyScalar(0.5).addScaledVector(XA, -sg * 0.87).normalize(); mixDir(a1, a1, tmp, vsh); tmp.copy(rotX(c.rad, -c.spr * 0.7)).multiplyScalar(0.5).addScaledVector(XA, -sg * 0.87).normalize(); mixDir(b1, b1, tmp, vsh); }
          if (relax > 0) { mixDir(a1, a1, k ? c.bPro : c.aPro, relax * 0.8); mixDir(b1, b1, k ? c.aPro : c.bPro, relax * 0.8); }
          tmp.set(P.x * (1 - sep) + sg * lerp(0.075 + 0.045 * cond, XP, sep), P.y * lerp(1, 0.52, sep), P.z * lerp(1, 0.52, sep));
          if (relax > 0) tmp.lerp(a1.clone().set(sg * XN + c.home.x * 0.6, c.home.y * 0.62, c.home.z * 0.62), relax);
          c.put(k, tmp, a1, b1, cond);
          if (spin > 0.02 && toPlate > 0.3 && relax < 0.5) fib.add(POL[k], tmp, 0.02); }); });
      if (spin > 0.02) PF.forEach((p, j) => { const o = 0.5 + (j % 3) * 0.12; fib.add(POL[0], tmp.set(o, p.y, p.z), 0.018); fib.add(POL[1], tmp.set(-o, p.y, p.z), 0.018); });
      fib.end(); spinMat.opacity = 0.6 * spin; spHit.forEach(h => { h.visible = spin > 0.3; });
      return { st, q, sep, grow, cond }; }
    const say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } };

    // ---- bảng bên ----
    api.section('Xem từng kì');
    const btnRun = api.button('▶ Chạy nguyên phân', b => { if (u >= 6) u = 0; run = !run; b.textContent = run ? '⏸ Tạm dừng' : '▶ Chạy nguyên phân'; });
    const sl = api.slider({ label: 'Tua', min: 0, max: 100, step: 0.5, value: 0, unit: '%', lazy: true, onInput: v => { u = v / 100 * 6; run = false; btnRun.textContent = '▶ Chạy nguyên phân'; firstMsg = false; } });
    const chS = api.choices({ label: 'Nhảy tới', items: [{ t: 'Kì trung gian', v: 0 }, { t: 'Kì đầu', v: 1 }, { t: 'Kì giữa', v: 2 }, { t: 'Kì sau', v: 3 }, { t: 'Kì cuối', v: 4 }, { t: tx('Chia tế bào chất', 'Chia TBC'), v: 5 }], value: 0, onPick: v => { u = v === 0 ? 0 : v + (v === 2 ? 0.75 : v === 3 ? 0.55 : 0.6); run = false; btnRun.textContent = '▶ Chạy nguyên phân'; firstMsg = false; } });
    api.choices({ label: 'Góc nhìn', items: [{ t: 'Nhìn ngang', v: 's' }, { t: 'Nhìn từ cực', v: 'p' }], value: 's', onPick: v => { const q = v === 'p' ? VPOLE : VSIDE; api.flyTo(V(...q[0]), V(...q[1]), 0.9); } });
    api.toggle({ label: 'Tô màu một cặp tương đồng', value: true, onChange: v => { pairOn = v; } });
    const led = api.note('');
    api.note(tx('<b>Cách dùng.</b> Bấm «Chạy nguyên phân» hoặc kéo thanh «Tua». Ở kì giữa, chọn «Nhìn từ cực» để thấy các nhiễm sắc thể xếp thành một vòng quanh trục của thoi. Chạm vào nhiễm sắc thể, thoi, nhân, vách, tấm tế bào để đọc chú thích.', '<b>Cách dùng.</b> Bấm «Chạy nguyên phân» hoặc kéo thanh «Tua». Ở kì giữa, thử «Nhìn từ cực».'));
    api.note('<b>Đếm thế nào?</b> Số nhiễm sắc thể đếm theo số tâm động. Trước kì sau, tế bào có 16 nhiễm sắc thể kép (32 chromatid). Sang kì sau, mỗi chromatid tách ra được gọi là một nhiễm sắc thể, nên trong tế bào lúc đó có 32 nhiễm sắc thể đơn, 16 chiếc đi về mỗi cực (cách gọi theo OpenStax Biology 2e, mục 10.\u20602). Lượng DNA đã gấp đôi từ pha S và chỉ trở lại mức ban đầu ở mỗi tế bào con (Cooper 2000).');
    api.note('<b>Quy ước về số kì.</b> Mô hình chia 4 kì như ở trường. OpenStax Biology 2e chia 5 giai đoạn, thêm «kì trước giữa» (màng nhân vỡ hẳn, vi ống bám vào thể động, nhiễm sắc thể được kéo về giữa); ở đây phần đó nằm ở cuối kì đầu và đầu kì giữa.');
    api.note('⚠️ <b>Phần minh hoạ.</b> Đây là hình dựng, không theo tỉ lệ. Hình dạng tế bào, độ dài và chỗ đứng của từng nhiễm sắc thể, hình dạng thoi và số sợi thoi, số túi Golgi là minh hoạ. Trên mô hình mỗi kì dài bằng nhau; nguồn đã đọc không cho độ dài từng kì ở rễ hành. Tế bào thực vật không có trung tử nên hai cực của thoi không vẽ trung thể.');
    K.legend(api, [[C43.chr, 'nhiễm sắc thể'], [C43.mom, 'một chiếc từ mẹ'], [C43.dad, 'chiếc tương đồng từ bố'], [C43.spin, 'sợi thoi'], [C43.nuc, 'nhân'], [C43.ves, 'túi Golgi'], [C43.plate, 'tấm tế bào'], [C43.wall, 'vách tế bào']]);
    K.source(api, 'Diễn biến các kì, condensin, cohesin, thể động, vi ống cực, phragmoplast, tấm tế bào lớn từ giữa ra, thực vật không có trung tử: OpenStax Biology 2e, mục 10.\u20602 (đọc qua bản tóm tắt tự động của cả trang). Vách cứng nên không tạo được rãnh phân cắt, vách mới bằng cellulose: OpenStax Concepts of Biology, mục 6.\u20602 (bản tóm tắt tự động). Lượng DNA qua chu kì: Cooper GM (2000), The Cell, 2nd ed., NCBI Bookshelf NBK9876 (đoạn trích). Hành tây 2n = 16: Vu và cs. 2012, Theor Appl Genet 124:1241–1257, doi:10.1007/s00122-011-1783-5 (theo PubMed, đọc tóm tắt); trang V-Lab @ ANDC (Đại học Delhi).');
    api.data(() => ({ title: 'Nguyên phân ở tế bào rễ hành (2n = 16)', sub: 'Số đếm theo tâm động · tên gọi theo OpenStax Biology 2e, mục 10.\u20602 · lượng DNA so với một tế bào con vừa sinh ra', table: { head: ['Giai đoạn', 'Nhiễm sắc thể trong tế bào', 'Chromatid', 'Lượng DNA', 'Điều thấy được'],
      rows: [['Kì trung gian (G2)', '16 (kép)', '32', '× 2', 'nhân còn nguyên, nhiễm sắc thể là sợi mảnh'], ['Kì đầu', '16 (kép)', '32', '× 2', 'nhiễm sắc thể co xoắn; nhân con tan; màng nhân vỡ; thoi hình thành'], ['Kì giữa', '16 (kép)', '32', '× 2', 'xếp trên mặt phẳng xích đạo, co đặc nhất'],
        ['Kì sau', '32 (đơn), 16 về mỗi cực', '0', '× 2', 'chromatid chị em tách ở tâm động'], ['Kì cuối', '32 (đơn), 16 trong mỗi nhân', '0', '× 2', 'dãn xoắn; màng nhân trở lại; thoi tan'], ['Sau khi chia tế bào chất', '16 (đơn) ở mỗi tế bào con', '0', '× 1 ở mỗi tế bào con', 'tấm tế bào thành vách ngăn; 2 tế bào con']] } }));
    // ---- nhãn ----
    api.label('Vách tế bào', [-HX, HY - 0.3, -HZ], { parent: root, off: [-1.3, 1.1, 0], color: '#3F6212', lead: true });
    const lNu = api.label('Nhân', [-1.0, 1.55, 0.6], { parent: nucM.g, off: [-2.4, 1.5, 0], color: '#6D28D9', lead: true }), lNol = api.label('Nhân con', [RNU * 0.28, -RNU * 0.2, 0.4], { parent: nucM.g, off: [2.6, -2.2, 0], color: '#581C87', lead: true });
    const lCh = api.label('Nhiễm sắc thể', CH[0].sis[0].g, { off: [tx(2.9, 2.4), 2.5, 0], color: '#6B2D5E', lead: true }), lSp = api.label('Thoi phân bào', [-2.5, -0.75, 0.4], { parent: root, off: [-1.7, -1.9, 0], color: '#334155', lead: true });
    const lEq = api.label(tx('Mặt phẳng xích đạo', 'MP xích đạo'), [0, -2.5, 0], { parent: root, off: [1.8, -1.2, 0], color: '#0369A1', lead: true }), lPl = api.label('Tấm tế bào', [0, 0.9, 0.6], { parent: root, off: [1.9, 3.0, 0], color: '#A16207', lead: true }), lVe = api.label('Túi Golgi', [0.5, -1.2, 0.8], { parent: root, off: [2.3, -2.4, 0], color: '#B45309', lead: true });
    const lN2 = api.label('Nhân của tế bào con', [0.5, -1.0, 0.7], { parent: nucB.g, off: [1.6, -2.3, 0], color: '#6D28D9', lead: true });

    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++;
      if (run) { u += dt / SEC; if (u >= 6) { u = 6; run = false; btnRun.textContent = '▶ Chạy lại từ đầu'; NL.audio.play('success'); } }
      const s = pose(), st = s.st, q = s.q;
      say(firstMsg && u === 0 ? 'Bấm «Chạy nguyên phân»' : u >= 6 ? 'Xong: 2 tế bào con, mỗi tế bào có 16 nhiễm sắc thể như tế bào mẹ' : st === 2 && q < 0.5 ? 'Đầu kì giữa: thoi bám vào thể động, kéo nhiễm sắc thể về giữa tế bào' : MSG[st]); if (run) firstMsg = false;
      lNu.show(st === 0 || (st === 1 && q < 0.7)); lNol.show(st === 0 || (st === 1 && q < 0.3)); lCh.show(s.cond > 0.5 && st < 4); lSp.show(st === 2 || st === 3 || (st === 1 && q > 0.75)); lEq.show(st === 2 && q > 0.3); lPl.show(s.grow > 0.12); lVe.show(st === 4 && q > 0.7 || (st === 5 && s.grow < 0.5)); lN2.show(st === 5 || (st === 4 && q > 0.85));
      if (fr % 3 === 0) sl.set(Math.round(u / 6 * 200) / 2, true);
      if (fr % 10 === 0 && chS.value !== st) chS.set(st, true);
      if (fr % 6 === 0) { const ana = s.sep > 0.02, done = st === 5 && s.grow > 0.99;
        const h = `<b>${u >= 6 ? 'Đã xong' : STG43[st]}</b>` + `<div style="margin-top:5px">Nhiễm sắc thể trong tế bào: <b>${done ? '16 ở mỗi tế bào con' : ana ? '32 (đơn), 16 về mỗi cực' : '16 (kép)'}</b></div><div>Chromatid: <b>${ana ? '0' : '32'}</b></div>` + barRow('Lượng DNA (so với một tế bào con vừa sinh ra)', done ? '× 1 ở mỗi tế bào con' : '× 2', done ? 0.5 : 1, '#6366F1') + '<div style="margin-top:6px">' + stepList('Sáu giai đoạn', STG43, u >= 6 ? 5 : st, '#FCE7F3', '#831843') + '</div>';
        if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
    pose();
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 2: tự tay chia một tế bào động vật rút gọn 2n = 4
  // ---------------------------------------------------------------------------------------------------
  function tbm43hand(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    const R0 = 3.7, RD = 2.95, XP = 2.45, ZC = 0.32, SLOT = [1.7, 0.58, -0.58, -1.7], VW = [[0, sm ? 0.05 : 0.45, 17], [0, sm ? 0.05 : 0.45, 0]];
    api.view({ pos: VW[0], target: VW[1], min: 5, max: 60 }); api.homeView(true);
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api), XA = V(1, 0, 0), ZA = V(0, 0, 1);
    const cell = animal43(api, root, onR); cell.set(R0, 0);
    const nucA = nuc43(api, root, 1.15, onR, 'Nhân của tế bào con'), nucB = nuc43(api, root, 1.15, onL, 'Nhân của tế bào con'); nucA.set(0); nucB.set(0);
    // mặt phẳng xích đạo: vạch đứt
    const eq = api.group(root); for (let i = 0; i < 11; i++) np(api.mesh(new T.BoxGeometry(0.05, 0.34, 0.05), api.mat(0x0EA5E9, { emissive: 0x0EA5E9, emissiveIntensity: 0.4 }), [0, -3.1 + i * 0.62, ZC], eq));
    // trung thể ở hai cực (mỗi trung thể gồm 2 trung tử vuông góc)
    const mkCen = x => { const g = api.group(root, [x, 0, ZC]), mt = api.mat(C43.cen, { emissive: C43.cen, emissiveIntensity: 0.35, roughness: 0.4 }), a = api.mesh(new T.CylinderGeometry(0.07, 0.07, 0.28, 10), mt, null, g), b = api.mesh(new T.CylinderGeometry(0.07, 0.07, 0.28, 10), mt, [0.15, 0.02, 0], g); b.rotation.z = Math.PI / 2; a.rotation.x = 0.5;
      api.part(g, { name: 'Trung thể', sci: 'Gồm 2 trung tử xếp vuông góc', focus: false, onSelect: x < 0 ? onL : onR, text: 'Trung thể nhân đôi trong pha S. Vào kì đầu, hai trung thể đi về hai cực và vi ống của thoi mọc ra giữa chúng. Tế bào động vật có trung tử trong trung thể; tế bào thực vật và phần lớn nấm không có trung tử (OpenStax Biology 2e, mục 10.\u20602).' }); api.hitbox(0.8, 0.8, 0.6, null, g, g); return g; };
    const POL = [V(-XP - 0.45, 0, ZC), V(XP + 0.45, 0, ZC)], cen = [mkCen(POL[0].x), mkCen(POL[1].x)];
    const spinMat = api.mat(C43.spin, { opacity: 0.85, roughness: 0.7, side: T.DoubleSide, depthWrite: false }), fib = fibers43(api, root, 20, spinMat);
    const armGeo = new T.CapsuleGeometry(1, 4, 5, 10); armGeo.translate(0, 3, 0); const kinGeo = new T.SphereGeometry(0.075, 12, 10), kinMat = api.mat(C43.kin, { emissive: C43.kin, emissiveIntensity: 0.5 });
    const DEF = [{ len: 1.5, cf: 0.45, col: C43.mom, nm: 'Nhiễm sắc thể dài, nguồn gốc từ mẹ', p: [-1.75, 1.55], tilt: 0.7 }, { len: 1.5, cf: 0.45, col: C43.dad, nm: 'Nhiễm sắc thể dài, nguồn gốc từ bố', p: [1.55, 1.25], tilt: -0.9 },
      { len: 0.95, cf: 0.4, col: C43.mom2, nm: 'Nhiễm sắc thể ngắn, nguồn gốc từ mẹ', p: [1.9, -1.2], tilt: 0.5 }, { len: 0.95, cf: 0.4, col: C43.dad2, nm: 'Nhiễm sắc thể ngắn, nguồn gốc từ bố', p: [-1.35, -1.55], tilt: -0.6 }];
    const CH = DEF.map((d, i) => { const c = chromo43(api, root, { geo: armGeo, kinGeo, kinMat, len: d.len, cf: d.cf, col: d.col, r: 0.115 });
      api.part(c.g, { name: d.nm, sci: 'Bộ rút gọn 2n = 4 (2 cặp tương đồng)', focus: false, onSelect: onL, rows: [['Đang là', 'nhiễm sắc thể kép: 2 chromatid chị em dính nhau ở tâm động'], ['Chấm vàng', 'thể động, nơi sợi thoi bám vào']],
        text: 'Mỗi chromatid chị em có một thể động ở vùng tâm động; hai thể động quay về hai cực đối diện. Nhờ vậy, khi cohesin bị phân giải ở kì sau, hai chromatid chị em được kéo về hai cực khác nhau và mỗi tế bào con nhận đúng một bản (OpenStax Biology 2e, mục 10.\u20602).' });
      c.sis.forEach(s => api.hitbox(0.62, d.len + 0.3, 0.5, [0, (0.5 - d.cf) * d.len, 0], s.g, c.g));
      return Object.assign(c, { d, i, pos: V(d.p[0], d.p[1], ZC), on: false, slot: -1, sx: 0, done: false, ang: d.tilt, tAng: d.tilt }); });
    // ---- trạng thái ----
    let ph = 0, tph = 0, furrow = 0, lastLed = '', lastMsg = '', auto = false, autoT = 0, told = 0, fr = 0; const used = [false, false, false, false];
    const say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } }, a1 = V(0, 0, 0), b1 = V(0, 0, 0), P = V(0, 0, 0), up = V(0, 1, 0), dn = V(0, -1, 0);
    const nOn = () => CH.filter(c => c.on).length, nDone = () => CH.filter(c => c.done).length;
    function snap(c) { let best = -1, bd = 99; SLOT.forEach((y, j) => { if (used[j]) return; const dd = Math.abs(y - c.pos.y); if (dd < bd) { bd = dd; best = j; } }); if (best < 0) return; used[best] = true; c.slot = best; c.on = true; c.tAng = 0; NL.audio.play('ting');
      if (nOn() === 4) { ph = 1; say('Kì giữa: đủ 4 chiếc ở mặt phẳng xích đạo. Kéo 1 chromatid về cực.'); NL.audio.play('success'); } else say('Sợi thoi từ hai cực đã bám vào hai thể động. Còn ' + (4 - nOn()) + ' chiếc nữa.'); }
    function arrive(c) { if (c.done) return; c.done = true; c.sx = XP; NL.audio.play('ting'); if (nDone() === 4) { ph = 3; tph = 0; say('Kì cuối: nhiễm sắc thể dãn xoắn, màng nhân hình thành quanh mỗi bộ'); } else say('Hai chromatid chị em đã về hai cực. Còn ' + (4 - nDone()) + ' chiếc nữa.'); }
    CH.forEach(c => api.draggable(c.g, { normal: ZA, anchor: V(0, 0, ZC), tapSelect: true,
      move(p) { if (auto) return;
        if (ph === 0) { if (c.on) { if (!told) { told = 1; api.toast('Chưa tách được: còn nhiễm sắc thể chưa vào mặt phẳng xích đạo'); } return; } const l = Math.hypot(p.x, p.y), m = R0 - 0.9; c.pos.set(l > m ? p.x * m / l : p.x, l > m ? p.y * m / l : p.y, ZC); }
        else if (ph === 1 || ph === 2) { if (c.done) return; ph = 2; c.sx = clamp(Math.abs(p.x), 0, XP); } },
      end() { if (auto) return; if (ph === 0 && !c.on) { if (Math.abs(c.pos.x) < 0.8) snap(c); else say('Kéo nhiễm sắc thể vào vạch đứt ở giữa tế bào (mặt phẳng xích đạo)'); } else if (ph === 2 && !c.done) { if (c.sx > XP * 0.45) arrive(c); else { c.sx = 0; say('Kéo chromatid xa hơn về phía cực rồi thả'); } } } }));
    function reset() { ph = 0; tph = 0; furrow = 0; auto = false; told = 0; used.fill(false); CH.forEach(c => { c.pos.set(c.d.p[0], c.d.p[1], ZC); c.on = false; c.slot = -1; c.sx = 0; c.done = false; c.ang = c.d.tilt; c.tAng = c.d.tilt; }); cell.set(R0, 0); nucA.set(0); nucB.set(0); lastLed = ''; say('Kéo từng nhiễm sắc thể kép vào vạch đứt ở giữa tế bào'); }
    // ---- bảng bên ----
    api.section('Em tự chia tế bào');
    api.button('▶ Xem máy làm mẫu', () => { reset(); auto = true; autoT = 0; say('Máy làm mẫu: xếp từng nhiễm sắc thể vào mặt phẳng xích đạo'); });
    api.button('↺ Làm lại từ đầu', () => reset());
    const led = api.note('');
    api.note(tx('<b>Cách làm.</b> 1) Kéo từng nhiễm sắc thể kép vào vạch đứt ở giữa tế bào: sợi thoi từ hai cực sẽ bám vào hai thể động (chấm vàng). 2) Khi đủ 4 chiếc, kéo một chromatid về phía cực: chromatid chị em của nó đi về cực bên kia. 3) Tách xong cả 4 chiếc, tế bào tự làm kì cuối và chia tế bào chất.', '<b>Cách làm.</b> 1) Kéo từng nhiễm sắc thể vào vạch đứt. 2) Đủ 4 chiếc thì kéo chromatid về cực. 3) Xem kì cuối và chia tế bào chất.'));
    api.note('<b>Vì sao phải xếp hàng trước?</b> Chỉ khi thể động của hai chromatid chị em đã gắn sợi thoi từ hai cực đối diện thì tế bào mới cho tách: đó là điểm kiểm soát M (xem mô hình 4.\u20602). Nhờ vậy mỗi tế bào con nhận đủ một bản của mỗi nhiễm sắc thể.');
    api.note('⚠️ <b>Phần minh hoạ.</b> Bộ nhiễm sắc thể rút gọn 2n = 4 (người thật 2n = 46). Ở tế bào thật, cả bộ nhiễm sắc thể cùng trải qua từng kì; ở đây em làm lần lượt từng chiếc để thấy rõ. Hình dạng, kích thước không theo tỉ lệ.');
    K.legend(api, [[C43.mom, 'từ mẹ (dài)'], [C43.dad, 'từ bố (dài)'], [C43.mom2, 'từ mẹ (ngắn)'], [C43.dad2, 'từ bố (ngắn)'], [C43.kin, 'thể động'], [C43.cen, 'trung thể'], [C43.spin, 'sợi thoi']]);
    K.source(api, 'Thể động, cohesin, kì sau, kì cuối, vòng co thắt actin và rãnh phân cắt: OpenStax Biology 2e, mục 10.\u20602 (đọc qua bản tóm tắt tự động của cả trang). Điểm kiểm soát M: OpenStax Biology 2e, mục 10.\u20603.');
    api.data(() => ({ title: 'Tế bào mẹ và hai tế bào con (2n = 4)', sub: 'Đếm trên mô hình sau khi em chia xong', table: { head: ['', 'Dài, từ mẹ', 'Dài, từ bố', 'Ngắn, từ mẹ', 'Ngắn, từ bố', 'Tổng'], rows: [['Tế bào mẹ (trước khi nhân đôi)', '1', '1', '1', '1', '4'], ['Tế bào mẹ ở kì giữa', '1 kép', '1 kép', '1 kép', '1 kép', '4 kép = 8 chromatid'], ['Tế bào con bên trái', ph >= 5 ? '1' : '…', ph >= 5 ? '1' : '…', ph >= 5 ? '1' : '…', ph >= 5 ? '1' : '…', ph >= 5 ? '4' : '…'], ['Tế bào con bên phải', ph >= 5 ? '1' : '…', ph >= 5 ? '1' : '…', ph >= 5 ? '1' : '…', ph >= 5 ? '1' : '…', ph >= 5 ? '4' : '…']] } }));
    const lEq = api.label(tx('Mặt phẳng xích đạo', 'MP xích đạo'), [0, 3.0, ZC], { parent: root, off: [1.7, 1.4, 0], color: '#0369A1', lead: true }); api.label('Trung thể', cen[0], { off: [-1.5, 1.7, 0], color: '#A16207', lead: true });
    const lDb = api.label(tx('Nhiễm sắc thể kép', 'NST kép'), CH[0].sis[0].g, { off: [-1.3, 1.9, 0], color: '#BE123C', lead: true }); const lKi = api.label('Thể động', CH[1].sis[1].g, { off: [2.2, 1.5, 0], color: '#854D0E', lead: true });
    const lFu = api.label('Rãnh phân cắt', [0, -2.2, ZC], { parent: root, off: [1.9, -1.5, 0], color: '#0369A1', lead: true }); lFu.show(false);
    const lFi = api.label('Sợi thoi', [1.5, 1.3, ZC - 0.5], { parent: root, off: [1.5, 2.3, 0], color: '#334155', lead: true }); api.label('Màng sinh chất', [-2.62, -2.62, 0], { parent: root, off: [-1.1, -0.9, 0], color: '#0369A1', lead: true });

    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++;
      // máy làm mẫu: lần lượt xếp 4 chiếc, rồi tách 4 chiếc
      if (auto) { autoT += dt; if (ph === 0) { const c = CH.find(x => !x.on); if (c) { P.set(0, SLOT[used.indexOf(false)], ZC); c.pos.lerp(P, Math.min(1, dt * 3.2)); if (c.pos.distanceTo(P) < 0.12) { c.pos.y = P.y; snap(c); } } }
        else if (ph === 1 || ph === 2) { if (autoT > 0.5) { ph = 2; const c = CH.find(x => !x.done); if (c) { c.sx = Math.min(XP, c.sx + dt * 1.9); if (c.sx >= XP) arrive(c); } } } }
      if (ph === 1 && auto) autoT = Math.min(autoT, 99);
      if (ph === 3) { tph += dt / 3; if (tph >= 1) { ph = 4; tph = 0; say('Chia tế bào chất: vòng actin co lại, màng thắt eo từ ngoài vào'); } }
      else if (ph === 4) { tph += dt / 3.4; furrow = sstep(0, 1, tph); if (tph >= 1) { ph = 5; auto = false; say('Xong: 2 tế bào con, mỗi tế bào có đủ 4 nhiễm sắc thể như tế bào mẹ'); NL.audio.play('success'); } }
      const telo = ph === 3 ? tph : ph >= 4 ? 1 : 0, dcen = furrow * RD, rad = lerp(R0, RD, furrow); cell.set(rad, dcen);
      cen[0].position.x = POL[0].x - dcen * 0.4; cen[1].position.x = POL[1].x + dcen * 0.4; cen.forEach(g => { g.visible = telo < 0.6; }); eq.visible = ph < 3;
      nucA.g.position.set(-XP + 0.35 - dcen * 0.42, 0, ZC); nucB.g.position.set(XP - 0.35 + dcen * 0.42, 0, ZC); nucA.set(sstep(0.35, 0.9, telo), 0); nucB.set(sstep(0.35, 0.9, telo), 0);
      fib.begin();
      CH.forEach(c => { c.ang += (c.tAng - c.ang) * Math.min(1, dt * 6); const cond = 1 - 0.75 * sstep(0.2, 0.9, telo), y0 = c.on ? SLOT[c.slot] : c.pos.y; if (c.on) c.pos.lerp(P.set(0, y0, ZC), Math.min(1, dt * 10));
        const k = c.sx / XP, vsh = sstep(0.05, 0.5, k);
        c.sis.forEach((s, j) => { const sg = s.s; a1.copy(up).applyAxisAngle(ZA, c.ang); b1.copy(dn).applyAxisAngle(ZA, c.ang);
          if (vsh > 0) { P.set(-sg * 0.8, 0.6, 0).normalize(); a1.lerp(P, vsh).normalize(); P.set(-sg * 0.8, -0.6, 0).normalize(); b1.lerp(P, vsh).normalize(); }
          P.set(c.pos.x + sg * (0.125 + c.sx) + sg * dcen * 0.42 * (c.done ? 1 : 0), c.pos.y * lerp(1, 0.45, k), ZC); if (telo > 0) { P.x += sg * 0.25 * telo; P.y = lerp(P.y, c.pos.y * 0.3, telo); }
          c.put(j, P, a1, b1, cond); if (c.on && telo < 0.5) fib.add(POL[j], P, 0.024); }); c.fade(1); });
      if (telo < 0.5) [[0, 2.5], [0, -2.5], [0.4, 1.2], [0.4, -1.2]].forEach(q => { fib.add(POL[0], P.set(q[0], q[1], ZC - 0.5), 0.02); fib.add(POL[1], P.set(-q[0], q[1], ZC - 0.5), 0.02); });
      fib.end(); spinMat.opacity = 0.85 * (1 - sstep(0.1, 0.5, telo)); lKi.show(ph < 3); lEq.show(ph < 3); lDb.show(ph < 3 && CH[0].sx < 0.05); lFi.show(telo < 0.3); lFu.show(ph === 4 && furrow > 0.2);
      if (fr % 6 === 0) { const st = ph === 0 ? 0 : ph <= 2 ? (nDone() ? 2 : 1) : ph === 3 ? 3 : ph === 4 ? 4 : 5, nd = nDone();
        const h = `<b>${['Đưa nhiễm sắc thể vào mặt phẳng xích đạo', 'Kì giữa: sẵn sàng tách', 'Kì sau: đang tách chromatid', 'Kì cuối', 'Chia tế bào chất', 'Đã xong'][st]}</b><div style="margin-top:5px">Đã vào mặt phẳng xích đạo: <b>${nOn()}</b>/4</div><div>Đã tách về hai cực: <b>${nd}</b>/4</div><div>Nhiễm sắc thể trong tế bào (đếm tâm động): <b>${ph >= 5 ? '4 ở mỗi tế bào con' : 4 + nd}</b></div><div>Chromatid: <b>${8 - 2 * nd}</b></div>`;
        if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
    reset(); say('Kéo nhiễm sắc thể vào vạch đứt');
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 3: chia tế bào chất ở tế bào thực vật và tế bào động vật
  // ---------------------------------------------------------------------------------------------------
  function tbm43cyto(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(4303), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    const XPL = -5.1, XAN = 5.0, HX = 3.5, HY = 2.8, HZ = 2.0, R0 = 3.0, RD = 2.4;
    api.view({ pos: [0.6, (sm ? 0.1 : 0.5) + 1.6, 21.5], target: [0.6, sm ? 0.1 : 0.5, 0], min: 6, max: 70 }); api.homeView(true);
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api);
    const gP = api.group(root, [XPL, 0, 0]), gA = api.group(root, [XAN, 0, 0]);
    const plant = plant43(api, gP, HX, HY, HZ, rnd, onL), animal = animal43(api, gA, onR); animal.set(R0, 0);
    const nP = [nuc43(api, gP, 1.05, onL, 'Nhân của tế bào con'), nuc43(api, gP, 1.05, onL, 'Nhân của tế bào con')], nA = [nuc43(api, gA, 0.95, onR, 'Nhân của tế bào con'), nuc43(api, gA, 0.95, onR, 'Nhân của tế bào con')];
    nP[0].g.position.x = -1.75; nP[1].g.position.x = 1.75; [nP, nA].forEach(a => a.forEach(n => n.set(1, 1)));
    // vòng co thắt (actin, myosin) của tế bào động vật: vòng nằm trong mặt phẳng giữa, nhỏ dần
    const ringG = new T.TorusGeometry(1, 0.055, 10, 64), ring = api.mesh(ringG, api.mat(C43.ring, { emissive: C43.ring, emissiveIntensity: 0.35, roughness: 0.5 }), [0, 0, 0], gA); ring.rotation.y = Math.PI / 2;
    api.part(ring, { name: 'Vòng co thắt', sci: 'Sợi actin (co nhờ myosin), nằm ngay dưới màng sinh chất', focus: false, onSelect: onR, rows: [['Vị trí', 'mặt phẳng xích đạo cũ'], ['Hướng thắt', 'từ ngoài vào trong']], text: 'Thường bắt đầu từ cuối kì sau. Vòng sợi actin co lại, kéo màng ở «xích đạo» của tế bào lõm vào thành rãnh phân cắt; rãnh sâu dần cho tới khi màng thắt làm hai (OpenStax Biology 2e, mục 10.\u20602).' }); api.hitbox(0.5, R0 * 2, 0.5, [0, 0, 0.3], gA, ring);
    // mũi tên chỉ hướng: thực vật từ giữa ra, động vật từ ngoài vào
    const arrow = (parent, from, to, col) => { const g = api.group(parent), d = to.clone().sub(from), l = d.length(), m = api.mat(col, { emissive: col, emissiveIntensity: 0.4 }); const sh = np(api.mesh(new T.CylinderGeometry(0.05, 0.05, l - 0.3, 8), m, null, g)), hd = np(api.mesh(new T.ConeGeometry(0.15, 0.32, 12), m, null, g));
      const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); sh.quaternion.copy(q); hd.quaternion.copy(q); sh.position.copy(from).addScaledVector(d, (l - 0.3) / 2 / l); hd.position.copy(from).addScaledVector(d, (l - 0.16) / l); return g; };
    const arP = [arrow(gP, V(0, 0.35, HZ + 0.25), V(0, 2.0, HZ + 0.25), 0xB45309), arrow(gP, V(0, -0.35, HZ + 0.25), V(0, -2.0, HZ + 0.25), 0xB45309)], arA = [arrow(gA, V(0, R0 + 1.25, 0.4), V(0, R0 - 0.35, 0.4), 0xC2410C), arrow(gA, V(0, -R0 - 1.25, 0.4), V(0, -R0 + 0.35, 0.4), 0xC2410C)];
    let f = 0, run = false, lastMsg = '', lastLed = '', fr = 0, first = true; const say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } };
    api.section('So sánh hai cách chia');
    const btn = api.button('▶ Chạy', b => { if (f >= 1) f = 0; run = !run; first = false; b.textContent = run ? '⏸ Tạm dừng' : '▶ Chạy'; });
    const sl = api.slider({ label: 'Tiến trình', min: 0, max: 100, step: 1, value: 0, unit: '%', lazy: true, onInput: v => { f = v / 100; run = false; first = false; btn.textContent = '▶ Chạy'; } });
    const led = api.note('');
    api.note('<b>Thực vật.</b> Có vách cứng nên không thắt eo được. Các túi Golgi mang vật liệu xây vách theo vi ống tới giữa tế bào, hoà vào nhau thành tấm tế bào; tấm lớn từ giữa ra ngoài cho tới khi chạm vách cũ, rồi thành vách ngăn của hai tế bào con.');
    api.note('<b>Động vật.</b> Không có vách. Một vòng sợi actin nằm ngay dưới màng, ở mặt phẳng xích đạo cũ, co lại (nhờ myosin) làm màng lõm vào thành rãnh phân cắt; rãnh sâu dần từ ngoài vào cho tới khi tế bào tách làm hai.');
    api.note('⚠️ <b>Phần minh hoạ.</b> Hai tế bào vẽ không cùng tỉ lệ và không theo kích thước thật. Số túi Golgi, độ dày của vòng co thắt và nhịp chạy là minh hoạ; hai quá trình được cho chạy cùng nhịp để dễ so sánh.');
    K.legend(api, [[C43.ves, 'túi Golgi'], [C43.plate, 'tấm tế bào'], [C43.wall, 'vách tế bào'], [C43.ring, 'vòng co thắt (actin)'], [C43.mem, 'màng sinh chất'], [C43.nuc, 'nhân']]);
    K.source(api, 'Chia tế bào chất ở tế bào động vật (vòng co thắt actin, rãnh phân cắt; myosin làm actin co) và ở tế bào thực vật (túi Golgi, phragmoplast, tấm tế bào lớn từ giữa ra): OpenStax Biology 2e, mục 10.\u20602 và chú thích hình 10.\u20609 (đọc qua bản tóm tắt tự động của cả trang). Tế bào thực vật có vách cứng bao quanh màng sinh chất nên không tạo được rãnh phân cắt: OpenStax Concepts of Biology, mục 6.\u20602 (bản tóm tắt tự động).');
    api.data(() => ({ title: 'Chia tế bào chất: thực vật và động vật', sub: 'Theo OpenStax Biology 2e, mục 10.\u20602 · hàng «Vì sao khác nhau» theo OpenStax Concepts of Biology, mục 6.\u20602', table: { head: ['', 'Tế bào thực vật', 'Tế bào động vật'], rows: [['Cấu trúc thực hiện', 'tấm tế bào (từ các túi Golgi, phragmoplast)', 'vòng co thắt bằng sợi actin, co nhờ myosin'], ['Hướng', 'từ giữa ra ngoài', 'từ ngoài vào trong'], ['Dấu hiệu nhìn thấy', 'vách ngăn mới lớn dần ở giữa tế bào', 'rãnh phân cắt sâu dần, tế bào thắt eo'], ['Vì sao khác nhau', 'có vách cứng nên không thắt được', 'không có vách, màng co lại được'], ['Kết quả', '2 tế bào con, mỗi tế bào 1 nhân', '2 tế bào con, mỗi tế bào 1 nhân']] } }));
    api.label(tx('Tế bào thực vật', 'Thực vật'), [0, HY + 0.1, 0], { parent: gP, off: [0, 1.0, 0], color: '#3F6212' }); api.label(tx('Tế bào động vật', 'Động vật'), [0, R0 + 0.1, 0], { parent: gA, off: [0, 1.5, 0], color: '#0369A1' });
    const lPl = api.label('Tấm tế bào', [0, -0.6, 0.6], { parent: gP, off: [-2.4, -3.1, 0], color: '#A16207', lead: true }), lVe = api.label('Túi Golgi', [0.7, 1.3, 0.8], { parent: gP, off: [2.3, 2.4, 0], color: '#B45309', lead: true });
    api.label('Vách tế bào', [-HX, -HY + 0.4, -HZ], { parent: gP, off: [-1.1, -1.3, 0], color: '#3F6212', lead: true });
    const lRi = api.label(tx('Vòng co thắt (actin)', 'Vòng actin'), ring, { off: [tx(2.6, 2.0), -3.4, 0], color: '#C2410C', lead: true }), lFu = api.label('Rãnh phân cắt', [0, R0, 0.3], { parent: gA, off: [-2.5, 1.2, 0], color: '#0369A1', lead: true });
    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++; if (run) { f += dt / 9; if (f >= 1) { f = 1; run = false; btn.textContent = '▶ Chạy lại'; NL.audio.play('success'); } if (fr % 3 === 0) sl.set(Math.round(f * 100), true); }
      const gather = sstep(0, 0.3, f), grow = sstep(0.22, 0.92, f), fur = sstep(0.08, 0.95, f), dcen = fur * RD, rad = lerp(R0, RD, fur);
      plant.set(gather, grow); animal.set(rad, dcen); const w = animal.waist(rad, dcen); ring.scale.set(Math.max(0.05, w + 0.03), Math.max(0.05, w + 0.03), 1); ring.visible = f > 0.02 && w > 0.12;
      nA[0].g.position.x = -1.2 - dcen * 0.52; nA[1].g.position.x = 1.2 + dcen * 0.52;
      arP.forEach(a => { a.visible = grow > 0.03 && grow < 0.97; }); arA.forEach((a, i) => { a.visible = fur > 0.03 && fur < 0.97; a.position.y = (i ? 1 : -1) * (R0 - w) * 0.8; });
      lPl.show(grow > 0.1); lVe.show(gather > 0.3 && grow < 0.55); lRi.show(ring.visible); lFu.show(fur > 0.25 && fur < 0.98);
      say(first ? 'Bấm «Chạy» để so sánh' : f >= 1 ? 'Xong: cả hai cách đều cho 2 tế bào con, mỗi tế bào 1 nhân' : f < 0.25 ? 'Trái: túi Golgi tụ về giữa. Phải: vòng actin bắt đầu co' : 'Trái: vách mới lớn từ giữa ra. Phải: màng thắt từ ngoài vào');
      if (fr % 6 === 0) { const h = '<b>Cùng một việc, hai cách làm</b>' + barRow('Thực vật: tấm tế bào đã lan ra', Math.round(grow * 100) + '%', grow, '#D97706') + barRow('Động vật: rãnh phân cắt đã sâu', Math.round(fur * 100) + '%', fur, '#0284C7'); if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
  }
  reg('TBM43', { title: 'Nguyên phân', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng',
    tabs: [{ t: 'Tế bào rễ hành', v: 'onion' }, { t: 'Tự tay chia', v: 'hand' }, { t: 'Chia tế bào chất', v: 'cyto' }],
    build(api, tab) { if (tab === 'hand') tbm43hand(api); else if (tab === 'cyto') tbm43cyto(api); else tbm43onion(api); } });

  // =====================================================================================================
  // TBM44 · 4.4 Giảm phân
  // Vật thật: một tế bào mẹ hạt phấn (tế bào mẹ tiểu bào tử) trong túi phấn đi qua hai lần phân bào của giảm phân, cho 4 tiểu bào tử đơn bội; vẽ bằng bộ rút gọn 2n = 4
  //   (một cặp dài, một cặp ngắn; đỏ, hồng: nguồn gốc từ mẹ; xanh: nguồn gốc từ bố).
  // Nguồn đã đọc (ghi trong sổ nguồn Khu 4): OpenStax Biology 2e, mục 11.1 (nhân đôi một lần, chia hai lần; tiếp hợp, phức hệ tiếp hợp, trao đổi chéo giữa chromatid không chị em, điểm bắt chéo, bộ bốn;
  //   mỗi nhiễm sắc thể cần ít nhất một điểm bắt chéo; xếp ngẫu nhiên ở kì giữa I, 2 mũ n cách; kì sau I tách cặp tương đồng, chromatid chị em vẫn dính; kì chuyển tiếp không có pha S;
  //   giảm phân II tách chromatid chị em; 4 tế bào đơn bội khác nhau; so với nguyên phân; tế bào thực vật chia tế bào chất bằng tấm tế bào), mục 13.2 (không phân li ở giảm phân I: 2 giao tử n + 1,
  //   2 giao tử n − 1; ở giảm phân II: 1 giao tử n + 1, 1 giao tử n − 1, 2 giao tử n), mục 32.1 (bao phấn non có 4 túi phấn; tế bào mẹ tiểu bào tử giảm phân cho 4 tiểu bào tử, mỗi tiểu bào tử thành một hạt phấn),
  //   mục 13.1 (gene liên kết đi cùng nhau; trao đổi đoạn ở cánh tạo kiểu tái tổ hợp Ab, aB; hai allele càng xa nhau càng dễ bị tách), mục 10.2 (nguyên phân, dùng ở tab so sánh).
  // Minh hoạ (có ghi rõ trong mô hình): bộ rút gọn 2n = 4; hình dạng, kích thước tế bào và nhiễm sắc thể; mỗi cặp vẽ đúng một điểm bắt chéo ở giữa cánh dài; cách 4 tế bào con xếp cạnh nhau;
  //   thời gian từng kì (chia đều); chromatid nào quay về cực nào ở giảm phân II; hai gene A, B và vị trí của chúng ở tab «Tự tay trao đổi chéo».
  // Suy ra từ cơ chế (không có nguyên văn ở trang đã đọc): trao đổi chéo nằm ngoài cả hai gene thì A, B vẫn đi cùng nhau; một lần trao đổi chéo cho 2 chromatid tái tổ hợp, 2 chromatid giữ nguyên.
  // =====================================================================================================
  const C44 = { LM: 0xE11D48, LP: 0x2563EB, SM: 0xFB7185, SP: 0x60A5FA, wall: 0x4D7C0F, inn: 0xF7FEE7, chi: 0xFACC15, plate: 0xA3E635 };
  const STG44 = ['Kì trung gian', 'Kì đầu I', 'Kì giữa I', 'Kì sau I', 'Kì cuối I', 'Kì đầu II', 'Kì giữa II', 'Kì sau II', 'Kì cuối II', 'Bốn tế bào con'];
  const DEF44 = [{ id: 'LM', pair: 0, mom: 1, len: 1.7, cf: 0.3, cx: 0.5, col: C44.LM, hex: '#E11D48', nm: 'Nhiễm sắc thể dài, nguồn gốc từ mẹ' }, { id: 'LP', pair: 0, mom: 0, len: 1.7, cf: 0.3, cx: 0.5, col: C44.LP, hex: '#2563EB', nm: 'Nhiễm sắc thể dài, nguồn gốc từ bố' },
    { id: 'SM', pair: 1, mom: 1, len: 1.15, cf: 0.35, cx: 0.5, col: C44.SM, hex: '#FB7185', nm: 'Nhiễm sắc thể ngắn, nguồn gốc từ mẹ' }, { id: 'SP', pair: 1, mom: 0, len: 1.15, cf: 0.35, cx: 0.5, col: C44.SP, hex: '#60A5FA', nm: 'Nhiễm sắc thể ngắn, nguồn gốc từ bố' }];
  const HOME44 = [[-1.25, 0.55, 0.5, 0.55], [0.35, 0.35, -0.3, -0.4], [-0.35, -0.55, -0.5, -0.7], [1.3, -0.15, 0.4, 0.5]];   // kì trung gian: chỗ của tâm động (x, y, z) và góc nghiêng của từng sợi
  const CARD44 = d => ({ name: d.nm, sci: 'Bộ rút gọn 2n = 4: một cặp dài, một cặp ngắn', focus: false, rows: [['Sau pha S', '2 chromatid chị em dính nhau ở tâm động'], ['Giảm phân I', 'cả nhiễm sắc thể kép đi về một cực'], ['Giảm phân II', 'hai chromatid chị em tách về hai cực']],
    text: 'Hai nhiễm sắc thể tương đồng (một có nguồn gốc từ mẹ, một từ bố) mang cùng các gene, có thể khác allele. Ở kì đầu I chúng bắt cặp; hai chromatid không chị em trao đổi đoạn cho nhau. Nửa ngoài của cánh dài đổi màu là đoạn đã trao đổi (OpenStax Biology 2e, mục 11.\u20601).' });

  // nhiễm sắc thể kép dùng cho giảm phân: mỗi chromatid có cánh ngắn và cánh dài; cánh dài gồm 2 đoạn (gần tâm động, xa tâm động). Đoạn xa tâm động đổi màu được khi có trao đổi chéo.
  function chromo44(api, parent, o) {
    const T = api.T, g = api.group(parent), YA = new T.Vector3(0, 1, 0), q = new T.Vector3();
    const sis = [0, 1].map(k => { const sg = api.group(g), mA = api.mat(o.col, { roughness: 0.45 }), mD = api.mat(o.col, { roughness: 0.45 }), sh = api.mesh(o.geo, mA, null, sg), pr = api.mesh(o.geo, mA, null, sg), di = api.mesh(o.geo, mD, null, sg), hb = api.hitbox(0.52, o.len + 0.2, 0.42, null, sg, g);
      return { g: sg, mA, mD, sh, pr, di, hb, s: k ? 1 : -1 }; });
    return { g, sis, o,
      // chromatid k: tâm động ở p; cánh ngắn theo hướng a, cánh dài theo hướng b (vector đơn vị); cond: độ co xoắn 0–1
      put(k, p, a, b, cond) { const s = sis[k], r = lerp(0.03, o.r, cond), ls = lerp(1.5, 1, cond), La = o.len * o.cf * ls, Lb = o.len * (1 - o.cf) * ls, Lp = Lb * o.cx; s.g.position.copy(p);
        s.sh.quaternion.setFromUnitVectors(YA, a); s.sh.scale.set(r, La / 6, r); s.pr.quaternion.setFromUnitVectors(YA, b); s.pr.scale.set(r, (Lp + r * 0.5) / 6, r);
        s.di.position.copy(q.copy(b).multiplyScalar(Lp)); s.di.quaternion.setFromUnitVectors(YA, b); s.di.scale.set(r, (Lb - Lp) / 6, r);
        s.hb.quaternion.setFromUnitVectors(YA, a); s.hb.position.copy(q.copy(a).multiplyScalar(-(0.5 - o.cf) * o.len * ls)); },
      tint(k, col) { sis[k].mD.color.setHex(col); }, fade(k, x) { const s = sis[k]; s.mA.opacity = clamp(x); s.mD.opacity = clamp(x); s.g.visible = x > 0.02; } };
  }
  // vách tế bào hình cầu (chỉ vẽ mặt trong nên nhìn từ phía nào cũng thấy bên trong) và một tấm tế bào lớn từ giữa ra
  function shell44(api, g, RC, info) {
    const T = api.T, wall = api.mesh(new T.SphereGeometry(RC, 48, 32), api.mat(C44.inn, { roughness: 0.9, side: T.BackSide }), null, g), rim = api.mesh(new T.SphereGeometry(RC + 0.1, 48, 32), api.mat(C44.wall, { roughness: 0.8, side: T.BackSide, opacity: 0.6 }), null, g);
    wall.renderOrder = -5; rim.renderOrder = -6; rim.userData.noPick = true; api.part(wall, info); return wall;
  }
  function plate44(api, g, RC, rotZ, info) {
    const T = api.T, m = api.mesh(new T.CylinderGeometry(RC - 0.03, RC - 0.03, 0.12, 48), api.mat(C44.plate, { roughness: 0.7, opacity: 0.62, side: T.DoubleSide, depthWrite: false }), null, g); m.rotation.z = rotZ; m.visible = false; api.part(m, info);
    return { m, set(x) { m.visible = x > 0.01; const e = Math.max(0.01, x); m.scale.set(e, 1, e); } };
  }

  // một tế bào mẹ hạt phấn 2n = 4 đi hết giảm phân; dùng ở tab 1 (cỡ thật) và tab 3 (thu nhỏ, đặt cạnh tế bào nguyên phân)
  function meio44(api, parent, cfg) {
    const T = api.T, g = api.group(parent), V = (x, y, z) => new T.Vector3(x, y, z), onA = cfg.onA, onB = cfg.onB;
    const RC = 4.1, XS = 2.0, YS2 = 1.95, ZC = 0.25, HT = 0.23, HM = 0.36, PAIR = [[-0.6, 0.5], [0.85, -0.3]], YPL = [1.35, -1.25];
    // chỗ đứng ở mặt phẳng xích đạo của giảm phân II theo số chiếc có trong nửa tế bào: [x của tâm chiếc đó, góc quay quanh trục đứng, độ lệch x và độ lệch z khi đã về cực]
    const SLOT = { 1: [[2.0, 0, 0, 0]], 2: [[1.1, 0, -0.2, 0], [3.1, 0, 0.55, 0]], 3: [[0.95, 0.87, -0.35, 0.35], [2.15, 0.87, 0, -0.35], [3.25, -0.61, 0.75, 0]] };
    shell44(api, g, RC, { name: 'Tế bào mẹ hạt phấn', sci: 'Tế bào mẹ tiểu bào tử, trong túi phấn của bao phấn', focus: false, onSelect: onB, rows: [['Bộ nhiễm sắc thể', 'lưỡng bội (2n); mô hình vẽ 2n = 4'], ['Sau giảm phân', '4 tiểu bào tử đơn bội (n)']],
      text: 'Bao phấn non có 4 túi phấn, mỗi túi chứa hàng trăm tế bào mẹ tiểu bào tử. Mỗi tế bào mẹ giảm phân cho 4 tiểu bào tử; mỗi tiểu bào tử phát triển thành một hạt phấn (OpenStax Biology 2e, mục 32.\u20601). Mô hình chỉ vẽ mặt trong của vách để em nhìn được vào trong từ mọi phía; dáng hình cầu là minh hoạ.' });
    const PTXT = 'Ở tế bào thực vật, tế bào chất được chia bằng một tấm tế bào do các túi Golgi hoà vào nhau tạo thành (OpenStax Biology 2e, mục 11.\u20601). Tấm thứ nhất chia tế bào mẹ làm hai sau giảm phân I; tấm thứ hai chia tiếp sau giảm phân II. Cách 4 tế bào con xếp cạnh nhau là minh hoạ.';
    const plate1 = plate44(api, g, RC, Math.PI / 2, { name: 'Tấm tế bào thứ nhất', sci: 'Vách ngăn mới sau giảm phân I', focus: false, onSelect: onB, text: PTXT }), plate2 = plate44(api, g, RC, 0, { name: 'Tấm tế bào thứ hai', sci: 'Vách ngăn mới sau giảm phân II', focus: false, onSelect: onB, text: PTXT });
    const nucM = nuc43(api, g, 2.3, onB, 'Nhân của tế bào mẹ (2n)'), NUC = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(p => { const n = nuc43(api, g, 1.15, p[0] < 0 ? onA : onB, 'Nhân của một tế bào con (n)'); n.g.position.set(p[0] * XS, p[1] * YS2, 0); n.set(0); return n; });
    [nucM].concat(NUC).forEach(n => n.g.traverse(o => { if (o.isMesh && !o.userData.hitbox) o.renderOrder = 2; }));
    const armGeo = new T.CapsuleGeometry(1, 4, 5, 10); armGeo.translate(0, 3, 0);
    const CH = DEF44.map((d, i) => { const c = chromo44(api, g, { geo: armGeo, len: d.len, cf: d.cf, cx: d.cx, col: d.col, r: 0.11 }); api.part(c.g, Object.assign(CARD44(d), { onSelect: onA })); return Object.assign(c, { d, i, P: V(0, 0, 0), tl: 0, yx: 0 }); });
    const chiM = [0, 1].map(() => { const m = api.mesh(new T.TorusGeometry(0.2, 0.04, 8, 24), api.mat(C44.chi, { emissive: C44.chi, emissiveIntensity: 0.6 }), null, g); m.userData.noPick = true; m.visible = false; return m; });
    const spinMat = api.mat(C43.spin, { opacity: 0, roughness: 0.7, side: T.DoubleSide, depthWrite: false }), fib = fibers43(api, g, 48, spinMat), spO = new T.Object3D(); g.add(spO);
    const spHit = api.hitbox(6.6, 6.2, 0.1, [0, 0, -1.7], g, spO); spHit.visible = false;
    api.part(spO, { name: 'Thoi phân bào', sci: 'Giảm phân có hai lần tạo thoi', focus: false, onSelect: onB, rows: [['Giảm phân I', 'cả nhiễm sắc thể kép gắn sợi thoi từ MỘT cực'], ['Giảm phân II', 'hai chromatid chị em gắn sợi thoi từ HAI cực đối diện']],
      text: 'Ở giảm phân I, vi ống từ hai cực bám vào cặp tương đồng sao cho mỗi chiếc của cặp quay về một cực; vì thế kì sau I tách hai chiếc tương đồng, còn hai chromatid chị em vẫn đi cùng nhau. Sang giảm phân II, mỗi chromatid chị em có thể động riêng, bám sợi thoi từ hai cực đối diện, nên kì sau II tách chromatid chị em (OpenStax Biology 2e, mục 11.\u20601). Số sợi vẽ ở đây là minh hoạ.' });

    // S = { ori: [±1, ±1], cross: true|false, ndj: 0|1|2 } do tab đưa vào
    const base = (c, S) => (c.d.mom ? -1 : 1) * S.ori[c.d.pair];                        // phía của chiếc này trong cặp tương đồng (−1 trái, +1 phải)
    const side = (c, S) => S.ndj === 1 && c.d.pair === 0 ? -1 : base(c, S);               // phía nó đi về ở kì sau I (lỗi không phân li I: cả cặp dài về bên trái)
    const rho = (c, S) => (c.d.pair ? 1 : -1) * side(c, S);                               // chiều quay 90° khi sang giảm phân II
    const innerK = (c, S) => base(c, S) < 0 ? 1 : 0;                                      // chromatid nằm sát chiếc tương đồng (chromatid tham gia trao đổi chéo)
    const vert = (c, k, S) => S.ndj === 2 && c.d.pair === 0 && side(c, S) === -1 ? 1 : rho(c, S) * (k ? 1 : -1);   // chromatid k đi lên (+1) hay xuống (−1) ở kì sau II
    const slot = (c, S) => { const sd = side(c, S), here = CH.filter(x => side(x, S) === sd); return SLOT[here.length][here.indexOf(c)]; };
    const vP = V(0, 0, 0), vQ = V(0, 0, 0), vR = V(0, 0, 0), vA = V(0, 1, 0), va = V(0, 0, 0), vb = V(0, 0, 0), vPole = V(0, 0, 0);

    // u: 0–10 (mỗi đơn vị một giai đoạn của STG44)
    function pose(u, S) {
      const st = Math.min(9, Math.floor(u)), q = u >= 10 ? 1 : u - st;
      const dup = st === 0 ? sstep(0.35, 0.8, q) : 1, cond = st === 0 ? 0.28 : st === 1 ? lerp(0.28, 1, sstep(0, 0.55, q)) : 1;
      const env = st === 0 ? 1 : st === 1 ? 1 - sstep(0.78, 1, q) : 0, nol = st === 0 ? 1 : st === 1 ? 1 - sstep(0.25, 0.55, q) : 0;
      const pairT = st === 0 ? 0 : st === 1 ? sstep(0.05, 0.45, q) : 1, h = lerp(HT, HM, st === 0 ? 0 : st === 1 ? sstep(0.62, 0.95, q) : 1), xoOn = S.cross && (st > 1 || (st === 1 && q >= 0.55));
      const toPl = st < 2 ? 0 : st === 2 ? sstep(0, 0.6, q) : 1, ana1 = st < 3 ? 0 : st === 3 ? sstep(0.03, 0.95, q) : 1, tq = st < 5 ? 0 : st === 5 ? q : 1, ana2 = st < 7 ? 0 : st === 7 ? sstep(0.03, 0.95, q) : 1;
      const sp1 = st === 1 ? sstep(0.85, 1, q) : st === 2 || st === 3 ? 1 : st === 4 ? 1 - sstep(0, 0.5, q) : 0, sp2 = st === 5 ? sstep(0.6, 1, q) : st === 6 || st === 7 ? 1 : st === 8 ? 1 - sstep(0, 0.5, q) : 0;
      const g1 = st < 4 ? 0 : st === 4 ? sstep(0.3, 1, q) : 1, g2 = st < 8 ? 0 : st === 8 ? sstep(0.35, 1, q) : 1, env2 = st < 8 ? 0 : st === 8 ? sstep(0.3, 0.9, q) : 1;
      const kf1 = (st === 2 && toPl > 0.6) || st === 3 || (st === 4 && sp1 > 0.02), kf2 = (st === 6 && q > 0.1) || st === 7 || (st === 8 && sp2 > 0.02);
      nucM.set(env, nol); NUC.forEach(n => n.set(env2, st >= 9 ? sstep(0, 0.5, q) : 0)); plate1.set(g1); plate2.set(g2);
      fib.begin();
      CH.forEach(c => { const d = c.d, pr = d.pair, m = base(c, S), sd = side(c, S), rh = rho(c, S), ik = innerK(c, S), sl = slot(c, S), nd = S.ndj === 1 && pr === 0, nd2 = S.ndj === 2 && pr === 0 && sd === -1, H = HOME44[c.i];
        // sang giảm phân II: cặp dài quay và vào chỗ trước, cặp ngắn theo sau (để hai chiếc không quệt vào nhau)
        const turn = pr === 0 ? sstep(0.05, 0.7, tq) : sstep(0.3, 0.95, tq), th = sl[1] * turn, ph = turn * Math.PI / 2, sph = Math.sin(ph), cph = Math.cos(ph);
        // hướng cánh ngắn: nghiêng tự do trong nhân ở kì trung gian; đứng dọc ở giảm phân I; quay 90° (và xoay trong mặt phẳng xích đạo) khi sang giảm phân II
        if (st <= 1) { const w = H[3] * (1 - pairT); vA.set(-Math.sin(w), Math.cos(w), 0); } else vA.set(-rh * sph * Math.cos(th), cph, sph * Math.sin(th));
        // tâm của nhiễm sắc thể kép (điểm giữa hai tâm động chị em)
        vP.set(H[0], H[1], H[2]); vP.lerp(vQ.set(PAIR[pr][0] + m * h, PAIR[pr][1], ZC), pairT);
        if (toPl > 0) vP.lerp(vQ.set(m * HM, YPL[pr], ZC), toPl);
        if (ana1 > 0) vP.lerp(vQ.set(sd * XS + (nd ? m * 0.32 : 0), YPL[pr] * 0.75, ZC), ana1);
        if (turn > 0) { const e = d.len * (0.5 - d.cf); vP.lerp(vQ.set(sd * sl[0] - rh * Math.cos(sl[1]) * e, 0, ZC + Math.sin(sl[1]) * e), turn); }
        c.P.copy(vP);
        // điểm bắt chéo: cánh dài của chromatid phía trong nghiêng sang chiếc tương đồng và đổi màu từ điểm bắt chéo ra đầu mút; gỡ ra khi hai chiếc tách nhau
        const tl = !xoOn ? 0 : st <= 2 ? 1 : nd ? (st <= 4 ? 1 : 1 - sstep(0, 0.4, turn)) : st === 3 ? 1 - sstep(0, 0.35, ana1) : 0;
        const Lp = d.len * (1 - d.cf) * d.cx * lerp(1.5, 1, cond), phi = Math.atan2((st === 1 ? h : HM) - 0.12, Lp) * tl, bz = -m * phi, cs = Math.cos(bz), sn = Math.sin(bz);
        c.tl = tl; c.yx = vP.y - Lp * Math.cos(phi);
        c.sis.forEach((s, k) => { const sk = k ? 1 : -1, vt = vert(c, k, S), inner = k === ik;
          c.fade(k, k === 0 ? 1 : dup); c.tint(k, xoOn && inner ? DEF44[c.i ^ 1].col : d.col);
          va.copy(vA); vb.copy(vA).multiplyScalar(-1);
          if (inner && tl > 0.001) { const bx = vb.x * cs - vb.y * sn, by = vb.x * sn + vb.y * cs; vb.x = bx; vb.y = by; }
          // hai chromatid chị em: cạnh nhau theo chiều ngang ở giảm phân I, theo chiều dọc ở giảm phân II (cùng một phép quay với hai cánh)
          vQ.set(vP.x + 0.12 * sk * cph, vP.y + 0.12 * sk * rh * sph, vP.z);
          if (ana2 > 0) { const e = sstep(0, 0.45, ana2); va.lerp(vR.set(-rh * 0.4, -vt * 0.92, 0), e).normalize(); vb.lerp(vR.set(rh * 0.4, -vt * 0.92, 0), e).normalize(); vQ.lerp(vR.set(sd * (XS + sl[2]) + (nd2 ? sk * 0.09 : 0), vt * (YS2 + 0.45), ZC + sl[3] + (nd2 ? sk * 0.12 : 0)), ana2); }
          c.put(k, vQ, va, vb, cond);
          if (kf1) fib.add(vPole.set(sd * (XS + 1.2), 0, ZC), vQ, 0.022);
          if (kf2) fib.add(vPole.set(sd * XS, vt * (YS2 + 1.1), ZC), vQ, 0.022); }); });
      chiM.forEach((mk, pr) => { const c0 = CH[pr * 2], c1 = CH[pr * 2 + 1], on = c0.tl > 0.5; mk.visible = on; if (on) mk.position.set((c0.P.x + c1.P.x) / 2, c0.yx, ZC + 0.17); });
      if (sp1 > 0.02) [0.05, 2.65, -2.55].forEach(y => { fib.add(vPole.set(-XS - 1.2, 0, ZC), vQ.set(0.5, y, ZC - 0.4), 0.018); fib.add(vPole.set(XS + 1.2, 0, ZC), vQ.set(-0.5, y, ZC - 0.4), 0.018); });
      if (sp2 > 0.02) [-1, 1].forEach(sx => [-0.9, 0.9].forEach(dx => { fib.add(vPole.set(sx * XS, YS2 + 1.1, ZC), vQ.set(sx * XS + dx, -0.35, ZC - 0.5), 0.018); fib.add(vPole.set(sx * XS, -YS2 - 1.1, ZC), vQ.set(sx * XS + dx, 0.35, ZC - 0.5), 0.018); }));
      fib.end(); spinMat.opacity = 0.85 * Math.max(sp1, sp2); spHit.visible = Math.max(sp1, sp2) > 0.3;
      return { st, q, dup, g1, g2, xoOn, sp: Math.max(sp1, sp2), env, env2 };
    }
    // 4 tế bào con (trên trái, trên phải, dưới trái, dưới phải) nhận những chromatid nào
    const cells = S => [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(p => { const it = []; CH.forEach(c => c.sis.forEach((s, k) => { if (side(c, S) === p[0] && vert(c, k, S) === p[1]) it.push({ L: c.d.pair === 0, mom: c.d.mom, rec: S.cross && k === innerK(c, S) }); })); return it; });
    return { g, pose, cells, CH, chiM, nucM, NUC, plate1, plate2, RC, XS, YS2, ZC };
  }

  // một tế bào 2n = 4 nguyên phân (đặt cạnh tế bào giảm phân ở tab «So với nguyên phân»); v: 0–5 (kì trung gian, kì đầu, kì giữa, kì sau, kì cuối, xong)
  function mito44(api, parent, cfg) {
    const T = api.T, g = api.group(parent), V = (x, y, z) => new T.Vector3(x, y, z), on = cfg.on, RC = 4.1, XN = 2.05, ZC = 0.25, YM = [2.69, -0.66, 0.85, -2.5];   // YM: tâm động của 4 chiếc khi xếp một hàng
    shell44(api, g, RC, { name: 'Tế bào mẹ đang nguyên phân', sci: 'Cùng bộ rút gọn 2n = 4 như tế bào bên cạnh', focus: false, onSelect: on, rows: [['Nhân đôi DNA', '1 lần'], ['Số lần chia', '1'], ['Kết quả', '2 tế bào con 2n, giống nhau']],
      text: 'Nguyên phân chia một lần và cho 2 nhân giống hệt nhau, số bộ nhiễm sắc thể không đổi (OpenStax Biology 2e, mục 11.\u20601). Tế bào này vẽ với vách và tấm tế bào như một tế bào thực vật để dễ so với tế bào mẹ hạt phấn bên cạnh; dáng hình cầu là minh hoạ.' });
    const plate = plate44(api, g, RC, Math.PI / 2, { name: 'Tấm tế bào', sci: 'Vách ngăn mới giữa hai tế bào con', focus: false, onSelect: on, text: 'Ở tế bào thực vật, các túi Golgi hoà vào nhau thành tấm tế bào; tấm lớn từ giữa ra tới khi chạm vách cũ (OpenStax Biology 2e, mục 10.\u20602).' });
    const nucM = nuc43(api, g, 2.3, on, 'Nhân của tế bào mẹ (2n)'), nucA = nuc43(api, g, 1.8, on, 'Nhân của một tế bào con (2n)'), nucB = nuc43(api, g, 1.8, on, 'Nhân của một tế bào con (2n)'); nucA.g.position.x = -XN; nucB.g.position.x = XN; nucA.set(0); nucB.set(0);
    [nucM, nucA, nucB].forEach(n => n.g.traverse(o => { if (o.isMesh && !o.userData.hitbox) o.renderOrder = 2; }));
    const armGeo = new T.CapsuleGeometry(1, 4, 5, 10); armGeo.translate(0, 3, 0);
    const CH = DEF44.map((d, i) => { const c = chromo44(api, g, { geo: armGeo, len: d.len, cf: d.cf, cx: d.cx, col: d.col, r: 0.11 });
      api.part(c.g, { name: d.nm, sci: 'Trong nguyên phân', focus: false, onSelect: on, rows: [['Kì giữa', 'từng nhiễm sắc thể kép xếp riêng, thành một hàng'], ['Kì sau', 'hai chromatid chị em tách về hai cực']], text: 'Trong nguyên phân, hai chiếc tương đồng không bắt cặp và không trao đổi chéo. Mỗi tế bào con nhận một chromatid của MỌI nhiễm sắc thể nên có đủ 4 chiếc như tế bào mẹ (OpenStax Biology 2e, mục 10.\u20602 và 11.\u20601).' }); return Object.assign(c, { d, i }); });
    const spinMat = api.mat(C43.spin, { opacity: 0, roughness: 0.7, side: T.DoubleSide, depthWrite: false }), fib = fibers43(api, g, 24, spinMat);
    const vP = V(0, 0, 0), vQ = V(0, 0, 0), vR = V(0, 0, 0), vA = V(0, 1, 0), va = V(0, 0, 0), vb = V(0, 0, 0), vPole = V(0, 0, 0);
    function pose(v) {
      const st = Math.min(5, Math.floor(v)), q = v >= 5 ? 1 : v - st;
      const dup = st === 0 ? sstep(0.35, 0.8, q) : 1, cond = st === 0 ? 0.28 : st === 1 ? lerp(0.28, 1, sstep(0, 0.6, q)) : 1, env = st === 0 ? 1 : st === 1 ? 1 - sstep(0.78, 1, q) : 0, nol = st === 0 ? 1 : st === 1 ? 1 - sstep(0.25, 0.55, q) : 0;
      const up = st === 0 ? 0 : st === 1 ? sstep(0.1, 0.8, q) : 1, toPl = st < 2 ? 0 : st === 2 ? sstep(0, 0.6, q) : 1, ana = st < 3 ? 0 : st === 3 ? sstep(0.03, 0.95, q) : 1, sp = st === 1 ? sstep(0.85, 1, q) : st === 2 || st === 3 ? 1 : st === 4 ? 1 - sstep(0, 0.5, q) : 0;
      const gr = st < 4 ? 0 : st === 4 ? sstep(0.3, 1, q) : 1, env2 = st < 4 ? 0 : st === 4 ? sstep(0.3, 0.9, q) : 1, kf = (st === 2 && toPl > 0.6) || st === 3 || (st === 4 && sp > 0.02);
      nucM.set(env, nol); nucA.set(env2, st >= 5 ? 1 : 0); nucB.set(env2, st >= 5 ? 1 : 0); plate.set(gr);
      fib.begin();
      CH.forEach(c => { const H = HOME44[c.i], w = H[3] * (1 - up); vA.set(-Math.sin(w), Math.cos(w), 0);
        vP.set(H[0], H[1], H[2]); if (up > 0) vP.lerp(vQ.set(H[0] * 0.85, H[1], ZC), up); if (toPl > 0) vP.lerp(vQ.set(0, YM[c.i], ZC), toPl);
        c.sis.forEach((s, k) => { const sk = k ? 1 : -1; c.fade(k, k === 0 ? 1 : dup); va.copy(vA); vb.copy(vA).multiplyScalar(-1); vQ.set(vP.x + 0.12 * sk, vP.y, vP.z);
          if (ana > 0) { const e = sstep(0, 0.45, ana); va.lerp(vR.set(-sk * 0.8, 0.6, 0), e).normalize(); vb.lerp(vR.set(-sk * 0.8, -0.6, 0), e).normalize(); vQ.lerp(vR.set(sk * (XN + 0.4), YM[c.i] * 0.5, ZC), ana); }
          c.put(k, vQ, va, vb, cond); if (kf) fib.add(vPole.set(sk * (XN + 1.15), 0, ZC), vQ, 0.022); }); });
      if (sp > 0.02) [0.1, 1.95, -1.55, 3.45, -3.4].forEach(y => { fib.add(vPole.set(-XN - 1.15, 0, ZC), vQ.set(0.45, y * 0.9, ZC - 0.4), 0.018); fib.add(vPole.set(XN + 1.15, 0, ZC), vQ.set(-0.45, y * 0.9, ZC - 0.4), 0.018); });
      fib.end(); spinMat.opacity = 0.85 * sp;
      return { st, q, dup, gr };
    }
    return { g, pose, CH, nucA, nucB };
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 1: hai lần phân bào của một tế bào mẹ hạt phấn (2n = 4)
  // ---------------------------------------------------------------------------------------------------
  function tbm44run(api) {
    const sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(4401), root = api.root;
    api.view({ pos: [0.6, (sm ? 0 : 0.4) + 1.2, 18.5], target: [0, sm ? 0 : 0.4, 0], min: 5, max: 70 }); api.homeView(true);
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api);
    const mc = meio44(api, root, { onA: onL, onB: onR }), S = { ori: [1, 1], cross: true, ndj: 0 }, CH = mc.CH, RC = mc.RC;
    let u = 0, run = false, first = true, lastLed = '', lastMsg = '', holdT = 0, fr = 0; const SEC = 4.4, seen = {};
    const say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } }, sayHold = (h, t) => { lastMsg = h; pill.set(h); holdT = t; };
    const go = v => { u = v; run = false; first = false; holdT = 0; btnRun.textContent = '▶ Chạy giảm phân'; };
    const MSG = ['Kì trung gian: DNA nhân đôi một lần, trước khi giảm phân bắt đầu', 'Kì đầu I: hai chiếc tương đồng tìm nhau và bắt cặp (tiếp hợp)', 'Kì giữa I: các cặp tương đồng xếp HAI hàng ở mặt phẳng xích đạo', 'Kì sau I: hai chiếc tương đồng tách nhau; chromatid chị em vẫn dính',
      'Kì cuối I: nhiễm sắc thể kép đã ở hai cực, tấm tế bào ngăn đôi', 'Kì đầu II: không nhân đôi DNA lần nữa; thoi mới hình thành', 'Kì giữa II: nhiễm sắc thể kép xếp MỘT hàng trong mỗi tế bào', 'Kì sau II: hai chromatid chị em tách nhau, đi về hai cực', 'Kì cuối II: màng nhân trở lại, tấm tế bào thứ hai hình thành', ''];
    const msgOf = (st, q, two) => st === 4 && two ? 'Hết giảm phân I: 2 tế bào đơn bội, nhiễm sắc thể vẫn là kép' : S.ndj === 1 && st === 2 ? 'Lỗi: cả hai chiếc của cặp dài cùng gắn sợi thoi từ một cực' : S.ndj === 1 && st === 3 ? 'Lỗi: cặp dài không tách, cả hai chiếc cùng đi về một cực' : S.ndj === 2 && st === 7 ? 'Lỗi: hai chromatid chị em của một chiếc dài không tách nhau'
      : st === 1 && S.cross && q >= 0.55 ? (q < 0.66 ? 'Trao đổi chéo: hai chromatid không chị em đổi đoạn cho nhau' : 'Cuối kì đầu I: cặp tương đồng chỉ còn dính nhau ở điểm bắt chéo')
      : st === 9 ? (S.ndj ? 'Xong: có tế bào con thừa, có tế bào con thiếu nhiễm sắc thể' : S.cross ? 'Xong: 4 tế bào con đơn bội, không tế bào nào giống tế bào nào' : 'Xong: 4 tế bào con đơn bội, giống nhau từng đôi một') : MSG[st];

    // ---- bảng bên ----
    api.section('Xem hai lần phân bào');
    const btnRun = api.button('▶ Chạy giảm phân', b => { if (u >= 10) u = 0; run = !run; first = false; holdT = 0; jp.set(-1, true); b.textContent = run ? '⏸ Tạm dừng' : '▶ Chạy giảm phân'; });
    const sl = api.slider({ label: 'Tua', min: 0, max: 100, step: 0.5, value: 0, unit: '%', lazy: true, onInput: v => { go(v / 10); jp.set(-1, true); } });
    const jp = api.choices({ label: 'Nhảy tới', items: [{ t: 'Kì đầu I', v: 1.8 }, { t: 'Kì giữa I', v: 2.8 }, { t: 'Kì sau I', v: 3.6 }, { t: 'Kì giữa II', v: 6.8 }, { t: 'Kì sau II', v: 7.6 }, { t: tx('Bốn tế bào con', 'Kết quả'), v: 10 }], value: -1, onPick: v => go(v) });
    api.section('Thử thay đổi');
    api.button('🔀 Xếp lại ở kì giữa I', () => { let o; do { o = [rnd() < 0.5 ? 1 : -1, rnd() < 0.5 ? 1 : -1]; } while (o[0] === S.ori[0] && o[1] === S.ori[1]); S.ori = o; go(2.8); jp.set(-1, true); lastLed = ''; NL.audio.play('pop'); sayHold('Đã xếp lại: mỗi cặp quay ngẫu nhiên, độc lập với cặp kia', 4); });
    api.toggle({ label: 'Có trao đổi chéo ở kì đầu I', value: true, onChange: v => { S.cross = v; lastLed = ''; } });
    api.choices({ label: 'Lỗi không phân li (ở cặp dài)', items: [{ t: 'Không có', v: 0 }, { t: 'Ở giảm phân I', v: 1 }, { t: 'Ở giảm phân II', v: 2 }], value: 0, onPick: v => { S.ndj = v; lastLed = ''; if (v) { go(v === 2 ? 6.8 : 2.8); jp.set(-1, true); } } });
    const led = api.note(''), res = api.note('');
    api.note(tx('<b>Cách dùng.</b> Bấm «Chạy giảm phân» hoặc kéo thanh «Tua». Bấm «Xếp lại ở kì giữa I» vài lần rồi xem 4 tế bào con nhận những nhiễm sắc thể nào. Tắt trao đổi chéo để so sánh. Chọn một kiểu lỗi không phân li để thấy tế bào con thừa, thiếu nhiễm sắc thể. Bấm vào từng bộ phận để đọc chú thích.', '<b>Cách dùng.</b> Bấm «Chạy giảm phân». Thử «Xếp lại ở kì giữa I» vài lần rồi xem 4 tế bào con.'));
    api.note('<b>Hai nguồn tạo ra sự khác nhau.</b> 1) Trao đổi chéo giữa hai chromatid không chị em ở kì đầu I. 2) Ở kì giữa I, mỗi cặp tương đồng quay ngẫu nhiên, độc lập với cặp khác: có 2<sup>n</sup> cách xếp, n là số nhiễm sắc thể của bộ đơn bội. Mô hình có n = 2 nên có 4 cách; ở người n = 23 nên có hơn 8 triệu cách (OpenStax Biology 2e, mục 11.\u20601).');
    api.note('<b>Không phân li</b> (OpenStax Biology 2e, mục 13.\u20602). Nếu cặp tương đồng không tách ở giảm phân I: 2 tế bào con thừa một chiếc (n + 1), 2 tế bào con thiếu một chiếc (n − 1), không tế bào nào bình thường. Nếu hai chromatid chị em không tách ở giảm phân II: 1 tế bào n + 1, 1 tế bào n − 1, 2 tế bào bình thường.');
    api.note('⚠️ <b>Phần minh hoạ.</b> Bộ nhiễm sắc thể rút gọn 2n = 4. Mỗi cặp chỉ vẽ một điểm bắt chéo ở giữa cánh dài (ở tế bào thật, số điểm và vị trí thay đổi; mỗi nhiễm sắc thể cần ít nhất một điểm để phân li đúng, nên nút tắt trao đổi chéo chỉ để so sánh). Dáng tế bào, cách 4 tế bào con xếp cạnh nhau, thời gian từng kì (chia đều) và việc chromatid nào đi về cực nào ở giảm phân II là minh hoạ. Cách xảy ra lỗi không phân li vẽ ở đây (cả cặp dài gắn về một cực; hai chromatid chị em cùng về một cực) cũng là minh hoạ: lỗi thật có thể do tiếp hợp lệch, không trọn hoặc do thoi hỏng (OpenStax Biology 2e, mục 13.\u20602). Sau kì cuối I, màng nhân có hình thành lại hay không tuỳ loài; mô hình không vẽ.');
    K.legend(api, [[C44.LM, 'dài, từ mẹ'], [C44.LP, 'dài, từ bố'], [C44.SM, 'ngắn, từ mẹ'], [C44.SP, 'ngắn, từ bố'], [C44.chi, 'điểm bắt chéo'], [C43.spin, 'sợi thoi'], [C44.plate, 'tấm tế bào']]);
    K.source(api, 'Các kì của giảm phân, tiếp hợp, trao đổi chéo, xếp ngẫu nhiên ở kì giữa I, 2 mũ n cách, kì chuyển tiếp không có pha S, kết quả 4 tế bào đơn bội khác nhau: OpenStax Biology 2e, mục 11.\u20601. Không phân li: OpenStax Biology 2e, mục 13.\u20602. Tế bào mẹ tiểu bào tử, 4 tiểu bào tử, hạt phấn: OpenStax Biology 2e, mục 32.\u20601. Các trang đọc qua bản tóm tắt tự động.');
    api.data(() => ({ title: 'Giảm phân của một tế bào 2n = 4', sub: 'Số đếm theo tâm động trong MỖI tế bào · lượng DNA so với một tế bào con cuối cùng', table: { head: ['Giai đoạn', 'Số tế bào', 'Nhiễm sắc thể mỗi tế bào', 'Chromatid mỗi tế bào', 'Bộ', 'Lượng DNA mỗi tế bào'],
      rows: [['Kì trung gian, trước pha S', '1', '4 (đơn)', '4', '2n', '× 2'], ['Sau pha S → kì giữa I', '1', '4 (kép)', '8', '2n', '× 4'], ['Kì sau I', '1', '4 (kép), 2 về mỗi cực', '8', '2n', '× 4'], ['Sau giảm phân I', '2', '2 (kép)', '4', 'n', '× 2'], ['Kì sau II', '2', '4 (đơn), 2 về mỗi cực', '4', 'n', '× 2'], ['Sau giảm phân II', '4', '2 (đơn)', '2', 'n', '× 1']] } }));
    // ---- nhãn ----
    api.label(tx('Tế bào mẹ hạt phấn', 'Tế bào mẹ'), [-RC * 0.7, RC * 0.7, 0], { parent: root, off: [-1.5, 1.2, 0], color: '#3F6212', lead: true });
    const lNu = api.label('Nhân', [1.4, 1.7, 0.5], { parent: mc.nucM.g, off: [2.6, 1.5, 0], color: '#6D28D9', lead: true }), lBi = api.label(tx('Cặp tương đồng (bộ bốn)', 'Cặp tương đồng'), CH[0].sis[0].g, { off: [-3.1, 2.1, 0], color: '#9D174D', lead: true });
    const lChi = api.label('Điểm bắt chéo', mc.chiM[0], { off: [5.2, 1.0, 0], color: '#854D0E', lead: true }), lSp = api.label('Thoi phân bào', [-2.4, 0.5, mc.ZC], { parent: root, off: [-2.6, -2.9, 0], color: '#334155', lead: true });
    const lP1 = api.label('Tấm tế bào', [0, -1.0, 0.6], { parent: root, off: [5.4, -1.6, 0], color: '#3F6212', lead: true }), lN4 = api.label(tx('Nhân của tế bào con (n)', 'Nhân (n)'), [0.7, 0.8, 0.5], { parent: mc.NUC[1].g, off: [2.3, 1.2, 0], color: '#6D28D9', lead: true });

    const icon = x => { const d = DEF44[(x.L ? 0 : 2) + (x.mom ? 0 : 1)], o = DEF44[(x.L ? 0 : 2) + (x.mom ? 1 : 0)]; return `<span style="display:inline-block;vertical-align:middle;margin:0 3px 1px 0;width:${x.L ? 30 : 20}px;height:9px;border-radius:5px;background:${x.rec ? `linear-gradient(90deg,${d.hex} 65%,${o.hex} 65%)` : d.hex}"></span>`; };
    const NMC = ['trên trái', 'trên phải', 'dưới trái', 'dưới phải'];
    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++;
      if (run) { u += dt / SEC; if (u >= 10) { u = 10; run = false; btnRun.textContent = '▶ Chạy lại từ đầu'; NL.audio.play('success'); } }
      const s = mc.pose(u, S), st = s.st, q = s.q;
      if (holdT > 0) holdT -= dt; else say(first ? 'Bấm «Chạy giảm phân» để xem' : msgOf(st, q, s.g1 >= 0.99));
      lNu.show(st === 0 || (st === 1 && q < 0.7)); lBi.show(st === 1 && q > 0.45); lChi.show(mc.chiM[0].visible && st <= 3); lSp.show(st === 2 || st === 3); lP1.show(s.g1 > 0.2 && st < 8); lN4.show(st >= 9 || (st === 8 && q > 0.85));
      if (fr % 3 === 0) sl.set(Math.round(u * 20) / 2, true);
      if (fr % 6 === 1) { const nC = st < 4 || (st === 4 && s.g1 < 0.99) ? 1 : st < 8 || (st === 8 && s.g2 < 0.99) ? 2 : 4, dbl = s.dup > 0.5, dna = nC === 1 ? (dbl ? 4 : 2) : nC === 2 ? 2 : 1;
        const perC = nC === 1 ? (dbl ? '4 (kép) · 8 chromatid' : '4 (đơn)') : nC === 2 ? (st < 7 ? '2 (kép) · 4 chromatid' : '4 (đơn), 2 về mỗi cực') : '2 (đơn)';
        const h = `<b>${STG44[st]}</b><div style="margin-top:5px">Số tế bào: <b>${nC}</b> · bộ nhiễm sắc thể: <b>${nC === 1 ? '2n' : 'n'}</b></div><div>Nhiễm sắc thể mỗi tế bào${S.ndj ? ' (khi không có lỗi)' : ''}: <b>${perC}</b></div>` + barRow('Lượng DNA mỗi tế bào (so với một tế bào con cuối cùng)', '× ' + dna, dna / 4, '#6366F1');
        const C4 = mc.cells(S); if (!S.ndj) C4.forEach(it => { const a = it.find(x => x.L), b = it.find(x => !x.L); if (a && b) seen[(a.mom ? 'mẹ' : 'bố') + ' · ' + (b.mom ? 'mẹ' : 'bố')] = 1; });
        const r = '<b>Bốn tế bào con sẽ nhận</b> <span style="color:#64748B">(theo cách xếp đang có)</span>' + C4.map((it, i) => `<div style="margin-top:4px;padding:3px 7px;border-radius:8px;background:${it.length === 2 ? '#F1F5F9' : '#FEE2E2'}"><b>${NMC[i]}</b>: ${it.map(icon).join('')} <span style="color:#475569">${it.length === 2 ? 'n = 2' : it.length > 2 ? 'n + 1 (thừa)' : 'n − 1 (thiếu)'}</span></div>`).join('')
          + `<div style="margin-top:6px;color:#475569">Tổ hợp nguồn gốc (dài · ngắn) em đã gặp: <b>${Object.keys(seen).length}/4</b>${Object.keys(seen).length ? ' (' + Object.keys(seen).join('; ') + ')' : ''}</div>`;
        if (h + r !== lastLed) { lastLed = h + r; led.set(h); res.set(r); } }
    });
    mc.pose(0, S);
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 2: học sinh tự tay tạo trao đổi chéo trên một cặp tương đồng phóng to, rồi tách thành 4 giao tử
  // ---------------------------------------------------------------------------------------------------
  function tbm44cross(api) {
    const T = api.T, sm = small(api), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z);
    api.view({ pos: [0.5, (sm ? 0.05 : 0.4) + 0.9, sm ? 15 : 14.5], target: [0, sm ? 0.05 : 0.4, 0], min: 4, max: 60 }); api.homeView(true);
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api);
    const RR = 0.3, LEN = 5.2, CF = 0.3, La = LEN * CF, Lb = LEN * (1 - CF), YC = 1.05, X0 = [-0.96, -0.33, 0.33, 0.96], XG = [-4.05, -1.35, 1.35, 4.05], DA = 0.95, DB = 2.25, BRK = { mid: 1.6, out: 2.95 }, SCG = 0.45, YG = 0.47;
    const geo = new T.CapsuleGeometry(1, 4, 6, 12); geo.translate(0, 3, 0);
    const COL = [C44.LM, C44.LM, C44.LP, C44.LP], hom = [api.group(root), api.group(root)], G = [0, 1, 2, 3].map(j => api.group(hom[j < 2 ? 0 : 1], [X0[j], YC, 0])), mats = COL.map(c => api.mat(c, { roughness: 0.45 }));
    const SH = G.map((g, j) => { const m = api.mesh(geo, mats[j], null, g); m.scale.set(RR, La / 6, RR); return m; });
    const PX = G.map((g, j) => { const m = api.mesh(geo, mats[j], null, g); m.rotation.z = Math.PI; return m; });                       // cánh dài, đoạn từ tâm động tới điểm trao đổi
    const DO = [0, 3].map(j => { const m = api.mesh(geo, mats[j], null, G[j]); m.rotation.z = Math.PI; return m; });                    // đoạn ngoài của hai chromatid phía ngoài (không tham gia)
    const DG = [1, 2].map(j => { const g = api.group(root), m = api.mesh(geo, api.mat(COL[j], { roughness: 0.45 }), null, g); m.rotation.z = Math.PI; const hb = api.hitbox(1.0, 1, 0.9, null, g, g); return { g, m, hb, j, on: false, p0: 0, t0: 0 }; });   // đoạn ngoài của hai chromatid phía trong: kéo được
    const CEN = G.map((g, j) => api.mesh(new T.SphereGeometry(0.37, 20, 14), api.mat(j < 2 ? 0x881337 : 0x1E3A8A, { roughness: 0.5 }), null, g));
    // thẻ gene: hình tròn nhỏ mang kí hiệu allele (chữ nghiêng)
    const tag = (txt, bg, parent) => { const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = 96; cv.height = 96; x.fillStyle = bg; x.beginPath(); x.arc(48, 48, 46, 0, Math.PI * 2); x.fill(); x.font = "italic 800 64px 'Baloo 2', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(txt, 46, 52);
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true })); sp.scale.set(0.62, 0.62, 1); sp.userData.noPick = true; sp.renderOrder = 4; parent.add(sp); return sp; };
    const tagA = G.map((g, j) => { const s = tag(j < 2 ? 'A' : 'a', j < 2 ? '#9A3412' : '#F97316', g); s.position.set(0, -DA, RR + 0.12); return s; });
    const tagB = G.map((g, j) => { const s = tag(j < 2 ? 'B' : 'b', j < 2 ? '#166534' : '#22C55E', j === 0 || j === 3 ? g : root); if (j === 0 || j === 3) s.position.set(0, -DB, RR + 0.12); return s; });
    const ring = api.mesh(new T.TorusGeometry(0.5, 0.07, 10, 32), api.mat(C44.chi, { emissive: C44.chi, emissiveIntensity: 0.7 }), null, root); ring.userData.noPick = true; ring.visible = false;
    const gam = XG.map(x => { const g = api.group(root, [x, 0, -0.1]), a = api.mesh(new T.SphereGeometry(1.3, 32, 20), api.mat(C44.inn, { opacity: 0, roughness: 0.9, side: T.BackSide, depthWrite: false }), null, g), b = api.mesh(new T.SphereGeometry(1.37, 32, 20), api.mat(C44.wall, { opacity: 0, roughness: 0.8, side: T.BackSide, depthWrite: false }), null, g);
      a.userData.noPick = true; b.userData.noPick = true; a.renderOrder = -5; b.renderOrder = -6; g.visible = false; return { g, a, b }; });   // vỏ giao tử: chỉ vẽ mặt trong, vẽ trước nhiễm sắc thể
    // ---- thẻ chú thích ----
    const HTXT = 'Hai nhiễm sắc thể tương đồng mang cùng các gene ở cùng vị trí, nhưng có thể mang allele khác nhau. Ở kì đầu I chúng bắt cặp sát nhau thành một bộ bốn chromatid (OpenStax Biology 2e, mục 11.\u20601). Hai gene <i>A</i>, <i>B</i> và chỗ của chúng trên cánh dài là ví dụ minh hoạ.';
    api.part(hom[0], { name: 'Nhiễm sắc thể kép có nguồn gốc từ mẹ', sci: 'Một chiếc của cặp tương đồng', focus: false, onSelect: onL, rows: [['Gồm', '2 chromatid chị em dính nhau ở tâm động'], ['Mang allele', '<i>A</i> và <i>B</i>']], text: HTXT });
    api.part(hom[1], { name: 'Nhiễm sắc thể kép có nguồn gốc từ bố', sci: 'Chiếc còn lại của cặp tương đồng', focus: false, onSelect: onR, rows: [['Gồm', '2 chromatid chị em dính nhau ở tâm động'], ['Mang allele', '<i>a</i> và <i>b</i>']], text: HTXT });
    CEN.forEach((m, j) => api.part(m, { name: 'Tâm động', sci: 'Chỗ hai chromatid chị em dính nhau', focus: false, onSelect: j < 2 ? onL : onR, text: 'Hai chromatid chị em là hai bản sao của cùng một nhiễm sắc thể, tạo ra khi DNA nhân đôi ở pha S; chúng dính nhau ở tâm động. Trong giảm phân I, hai chromatid chị em vẫn dính nhau; tới kì sau II chúng mới tách ra (OpenStax Biology 2e, mục 11.\u20601).' }));
    DG.forEach((d, i) => api.part(d.g, { name: 'Đoạn ngoài điểm trao đổi', sci: i ? 'Thuộc chromatid phía trong, nguồn gốc từ bố' : 'Thuộc chromatid phía trong, nguồn gốc từ mẹ', focus: false, onSelect: i ? onR : onL, rows: [['Kéo được', 'kéo ngang sang chromatid không chị em ở chiếc tương đồng']],
      text: 'Trao đổi chéo là sự trao đổi các đoạn tương ứng giữa hai chromatid KHÔNG chị em của cặp tương đồng; chỗ hai chromatid bắt chéo nhau thấy được dưới kính hiển vi gọi là điểm bắt chéo (OpenStax Biology 2e, mục 11.\u20601). Ở đây em làm việc đó bằng tay: kéo đoạn này sang chiếc tương đồng, đoạn tương ứng bên kia sẽ đổi chỗ với nó.' }));

    let t = 0, t2 = 0, brk = 'mid', busy = false, first = true, lastLed = '', said = '';
    const say = h => { if (h !== said) { said = h; pill.set(h); } };
    const alle = () => { const sw = t > 0.5 && brk === 'mid'; return ['AB', sw ? 'Ab' : 'AB', sw ? 'aB' : 'ab', 'ab']; }, isRec = () => t > 0.5 && brk === 'mid';
    function lay() { const Lp = BRK[brk], Ld = Lb - Lp, e2 = t2 * t2 * (3 - 2 * t2), sc = lerp(1, SCG, e2), tb = sstep(0.35, 1, t), tt = sstep(0, 0.65, t), zz = 0.14 * Math.sin(Math.PI * t);
      G.forEach((g, j) => { g.position.set(lerp(X0[j], XG[j], e2), lerp(YC, YG, e2), 0); g.scale.setScalar(sc); PX[j].scale.set(RR, (Lp + 0.15) / 6, RR); });
      DO.forEach(m => { m.position.set(0, -Lp, 0); m.scale.set(RR, Ld / 6, RR); });
      DG.forEach((d, i) => { const jo = i ? 2 : 1, jt = i ? 1 : 2, xo = G[jo].position.x, xn = G[jt].position.x, xb = lerp(xo, xn, tb), xt = lerp(xo, xn, tt), yb = G[jo].position.y - Lp * sc, yt = yb - Ld * sc, dx = xt - xb, dy = yt - yb, L = Math.hypot(dx, dy), z = i ? -zz : zz;
        d.g.position.set(xb, yb, z); d.g.rotation.z = Math.atan2(dx, -dy); d.m.scale.set(RR * sc, L / 6, RR * sc); d.hb.scale.set(1, L + 0.3, 1); d.hb.position.set(0, -L / 2, 0);
        const sB = tagB[jo]; if (DB > Lp) { const f = (DB - Lp) / Ld; sB.position.set(lerp(xb, xt, f), lerp(yb, yt, f), z + RR * sc + 0.12); } else sB.position.set(xo, G[jo].position.y - DB * sc, RR * sc + 0.12); sB.scale.set(0.62 * sc * lerp(1, 1.6, e2), 0.62 * sc * lerp(1, 1.6, e2), 1); });
      const mid = t > 0.06 && t < 0.94 && t2 === 0; ring.visible = mid; if (mid) ring.position.set(0, YC - Lp - Ld * 0.5, 0.5);
      gam.forEach(m => { m.g.visible = e2 > 0.02; m.a.material.opacity = e2; m.b.material.opacity = 0.9 * e2; });
      const ks = lerp(1, 1.6, e2); tagA.forEach(sp => sp.scale.set(0.62 * ks, 0.62 * ks, 1)); [0, 3].forEach(j => tagB[j].scale.set(0.62 * ks, 0.62 * ks, 1));   // trong giao tử nhiễm sắc thể vẽ nhỏ lại, thẻ allele giữ cỡ đọc được
    }
    const settle = to => { busy = true; const t0 = t; K.tween(api, 0.28, e => { t = lerp(t0, to, e); lay(); }, () => { t = to; busy = false; lay(); lastLed = ''; if (to === 1) { NL.audio.play('success'); say(brk === 'mid' ? 'Đã trao đổi chéo: 2 chromatid mang tổ hợp allele mới' : 'Đã đổi đoạn, nhưng A và B vẫn đi cùng nhau như cũ'); } else say('Chưa đổi đoạn. Kéo đoạn ngoài sang hẳn chiếc tương đồng'); }); };
    DG.forEach((d, i) => api.draggable(d.g, { normal: V(0, 0, 1), start(p) { d.on = !busy && t2 === 0; d.p0 = p.x; d.t0 = t; first = false; }, move(p) { if (!d.on) return; t = clamp(d.t0 + (i ? -1 : 1) * (p.x - d.p0) / 0.9); lay(); say('Hai chromatid không chị em đang bắt chéo nhau: điểm bắt chéo'); },
      end() { if (!d.on) return; d.on = false; if (Math.abs(t - d.t0) < 0.02) { t = d.t0; lay(); return; } settle(t > 0.5 ? 1 : 0); }, tapSelect: () => Math.abs(t - d.t0) < 0.02 }));

    // ---- bảng bên ----
    api.section('Tự tay trao đổi chéo');
    api.choices({ label: 'Điểm trao đổi nằm ở', items: [{ t: 'Giữa gene <i>A</i> và <i>B</i>', v: 'mid' }, { t: 'Phía ngoài gene <i>B</i>', v: 'out' }], value: 'mid', onPick: v => { if (busy) return; brk = v; t = 0; t2 = 0; lastLed = ''; first = false; lay(); say(v === 'mid' ? 'Điểm trao đổi nằm giữa hai gene. Kéo đoạn ngoài sang bên kia' : 'Điểm trao đổi nằm ngoài cả hai gene. Kéo thử rồi xem kết quả'); } });
    api.button('↔ Máy làm mẫu', () => { if (busy || t2 > 0) return; first = false; busy = true; const t0 = t, to = t > 0.5 ? 0 : 1; say('Hai chromatid không chị em đang bắt chéo nhau: điểm bắt chéo'); K.tween(api, 1.6, e => { t = lerp(t0, to, e); lay(); }, () => { busy = false; settle(to); }); });
    const btnG = api.button('▶ Tách thành 4 giao tử', b => { if (busy) return; first = false; busy = true; const a0 = t2, a1 = t2 > 0.5 ? 0 : 1; t = t > 0.5 ? 1 : 0; K.tween(api, 1.8, e => { t2 = lerp(a0, a1, e); lay(); }, () => { t2 = a1; busy = false; lay(); lastLed = ''; b.textContent = a1 ? '◀ Ghép lại thành cặp' : '▶ Tách thành 4 giao tử'; if (a1) { NL.audio.play('pop'); say(isRec() ? 'Bốn giao tử: 2 kiểu bố mẹ (AB, ab) và 2 kiểu tái tổ hợp (Ab, aB)' : 'Bốn giao tử chỉ có 2 kiểu như bố mẹ: AB và ab'); } else say('Kéo đoạn ngoài của một chromatid phía trong sang bên kia'); }); });
    api.button('↺ Làm lại từ đầu', () => { if (busy) return; t = 0; t2 = 0; lastLed = ''; btnG.textContent = '▶ Tách thành 4 giao tử'; lay(); say('Kéo đoạn ngoài của một chromatid phía trong sang bên kia'); });
    const led = api.note('');
    api.note(sm ? '<b>Cách dùng.</b> Kéo ngang đoạn ngoài của một chromatid phía trong sang chiếc tương đồng. Rồi bấm «Tách thành 4 giao tử».' : '<b>Cách dùng.</b> Đặt ngón tay (hoặc chuột) vào đoạn ngoài của một trong hai chromatid phía trong rồi kéo ngang sang chiếc tương đồng: hai đoạn sẽ bắt chéo rồi đổi chỗ cho nhau. Kéo ngược lại để trả về. Sau đó bấm «Tách thành 4 giao tử». Đổi «Điểm trao đổi» sang phía ngoài gene <i>B</i> rồi làm lại để so sánh.');
    api.note('<b>Vì sao có tổ hợp mới?</b> Các allele nằm trên cùng một nhiễm sắc thể có xu hướng đi cùng nhau. Khi hai chiếc tương đồng trao đổi đoạn ở cánh, giao tử có thể mang tổ hợp mới như <i>Ab</i>, <i>aB</i> (kiểu tái tổ hợp); hai allele càng xa nhau thì càng dễ bị tách (OpenStax Biology 2e, mục 13.\u20601).');
    api.note('⚠️ <b>Phần minh hoạ và phần suy ra.</b> Hai gene <i>A</i>, <i>B</i>, vị trí của chúng và hai vị trí điểm trao đổi là ví dụ. Ở tế bào thật, hai chromatid không tự «xoay» sang nhau: việc trao đổi đoạn do các khối protein lớn (nốt tái tổ hợp) thực hiện khi cặp tương đồng đang bắt cặp sát nhau (OpenStax Biology 2e, mục 11.\u20601). Hai ý «điểm trao đổi nằm ngoài cả hai gene thì <i>A</i>, <i>B</i> vẫn đi cùng nhau» và «một lần trao đổi chéo cho 2 chromatid mới, 2 chromatid giữ nguyên» là suy ra từ cơ chế trao đổi đoạn giữa hai chromatid không chị em; mô hình cho thấy trực tiếp.');
    K.legend(api, [[C44.LM, 'chromatid có nguồn gốc từ mẹ'], [C44.LP, 'chromatid có nguồn gốc từ bố'], [0x9A3412, 'allele A'], [0xF97316, 'allele a'], [0x166534, 'allele B'], [0x22C55E, 'allele b'], [C44.chi, 'điểm bắt chéo']]);
    K.source(api, 'Trao đổi chéo giữa hai chromatid không chị em, điểm bắt chéo, bộ bốn: OpenStax Biology 2e, mục 11.\u20601. Gene liên kết, kiểu bố mẹ và kiểu tái tổ hợp: OpenStax Biology 2e, mục 13.\u20601. Các trang đọc qua bản tóm tắt tự động.');
    api.data(() => { const a = alle(), rec = isRec(); return { title: 'Bốn chromatid của một cặp tương đồng', sub: (t > 0.5 ? 'Đã trao đổi chéo' : 'Chưa trao đổi chéo') + ' · điểm trao đổi ' + (brk === 'mid' ? 'nằm giữa gene A và gene B' : 'nằm phía ngoài gene B'),
      table: { head: ['Chromatid', 'Tâm động có nguồn gốc từ', 'Allele mang theo', 'Kiểu'], rows: a.map((x, j) => [String(j + 1), j < 2 ? 'mẹ' : 'bố', x, rec && (j === 1 || j === 2) ? 'tái tổ hợp' : 'như bố mẹ']) } }; });
    // ---- nhãn ----
    const lMo = api.label('Nhiễm sắc thể từ mẹ', SH[0], { off: [-2.5, 1.0, 0], color: '#9F1239', lead: true }), lFa = api.label('Nhiễm sắc thể từ bố', SH[3], { off: [2.5, 1.0, 0], color: '#1E40AF', lead: true });
    const lCe = api.label('Tâm động', CEN[0], { off: [-2.3, -0.15, 0], color: '#881337', lead: true }), lSi = api.label('Chromatid chị em', [(X0[2] + X0[3]) / 2, YC + La * 0.55, 0.3], { parent: root, off: [2.6, -0.5, 0], color: '#1E40AF', lead: true });
    const lNs = api.label('Chromatid không chị em', [0, YC + La * 0.8, 0.3], { parent: root, off: [0.1, 1.5, 0], color: '#475569', lead: true });
    const lGa = api.label('Gene <i>A</i>', tagA[0], { off: [-2.2, 0, 0], color: '#9A3412', lead: true }), lGb = api.label('Gene <i>B</i>', tagB[0], { off: [-2.2, -0.2, 0], color: '#166534', lead: true });
    const lDr = api.label('Đoạn kéo được', DG[1].m, { off: [2.9, -0.9, 0], color: '#854D0E', lead: true }), lX = api.label('Điểm bắt chéo', ring, { off: [3.0, 0.5, 0], color: '#854D0E', lead: true });
    const lG = gam.map((m, j) => api.label('', m.g, { off: [0, -1.8, 0], color: '#3F6212' }));
    const chip = (j, a, rec) => `<div style="margin-top:4px;padding:3px 7px;border-radius:8px;background:${rec ? '#FCE7F3' : '#F1F5F9'}"><span style="display:inline-block;vertical-align:middle;margin:0 5px 1px 0;width:34px;height:9px;border-radius:5px;background:${(j === 1 || j === 2) && t > 0.5 ? `linear-gradient(90deg,${j < 2 ? '#E11D48' : '#2563EB'} ${brk === 'mid' ? 61 : 87}%,${j < 2 ? '#2563EB' : '#E11D48'} ${brk === 'mid' ? 61 : 87}%)` : (j < 2 ? '#E11D48' : '#2563EB')}"></span>Chromatid ${j + 1}: <b><i>${a}</i></b> <span style="color:#64748B">${rec ? '· tái tổ hợp' : '· như bố mẹ'}</span></div>`;
    api.onFrame(() => { const vis = t2 < 0.05; lNs.show(vis); lGa.show(vis); lGb.show(vis); lMo.show(vis); lFa.show(vis); lCe.show(vis); lSi.show(vis); lDr.show(vis && t < 0.05); lX.show(ring.visible);
      const a = alle(), rec = isRec(); lG.forEach((l, j) => { l.show(t2 > 0.9); if (t2 > 0.9 && l.txt !== a[j]) { l.txt = a[j]; l.set(`<i>${a[j]}</i>`); } });
      if (first) say('Kéo đoạn ngoài sang bên kia');
      const key = a.join() + (t > 0.5) + brk + (t2 > 0.9); if (key !== lastLed) { lastLed = key; const nRec = rec ? 2 : 0;
        led.set(`<b>${t2 > 0.9 ? 'Bốn giao tử nhận' : 'Bốn chromatid đang mang'}</b>` + a.map((x, j) => chip(j, x, rec && (j === 1 || j === 2))).join('') + `<div style="margin-top:6px">Kiểu như bố mẹ: <b>${4 - nRec}</b> · kiểu tái tổ hợp: <b>${nRec}</b></div>` + (t > 0.5 && brk === 'out' ? '<div style="margin-top:4px;color:#475569">Đoạn đã đổi không mang gene nào trong hai gene này, nên <i>A</i> vẫn đi với <i>B</i>, <i>a</i> vẫn đi với <i>b</i>.</div>' : '')); } });
    lay();
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 3: đặt nguyên phân và giảm phân của cùng một bộ 2n = 4 cạnh nhau, so từng kì
  // ---------------------------------------------------------------------------------------------------
  function tbm44cmp(api) {
    const sm = small(api), tx = (a, b) => sm ? b : a, root = api.root, SC = 0.8, DX = 3.8;
    api.view({ pos: [0.5, (sm ? -0.15 : 0.3) + 1.0, 18.5], target: [0, sm ? -0.15 : 0.3, 0], min: 5, max: 70 }); api.homeView(true);
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api);
    const gA = api.group(root, [-DX, 0, 0]), gB = api.group(root, [DX, 0, 0]); gA.scale.setScalar(SC); gB.scale.setScalar(SC); gA.rotation.y = Math.atan2(0.5 + DX, 18.5); gB.rotation.y = Math.atan2(0.5 - DX, 18.5);   // mỗi tế bào quay mặt về phía máy quay lúc mở: tấm tế bào được nhìn đúng cạnh, không che nhân
    const mt = mito44(api, gA, { on: onL }), mc = meio44(api, gB, { onA: onR, onB: onR }), S = { ori: [1, 1], cross: true, ndj: 0 };
    let u = 0, run = false, first = true, lastK = -1, said = '', fr = 0; const SEC = 4.4;
    const say = h => { if (h !== said) { said = h; pill.set(h); } }, go = v => { u = v; run = false; first = false; btnRun.textContent = '▶ Chạy cả hai'; };
    // hàng so sánh theo giai đoạn: [tên, nguyên phân, giảm phân, nhãn dưới tế bào nguyên phân, nhãn dưới tế bào giảm phân, thông điệp]
    const CMP = [['Kì trung gian', 'DNA nhân đôi một lần: mỗi nhiễm sắc thể thành 2 chromatid chị em.', 'DNA nhân đôi một lần: mỗi nhiễm sắc thể thành 2 chromatid chị em.', 'DNA nhân đôi', 'DNA nhân đôi', 'Cả hai đều bắt đầu bằng MỘT lần nhân đôi DNA'],
      ['Kì đầu · Kì đầu I', 'Nhiễm sắc thể kép co xoắn; hai chiếc tương đồng KHÔNG bắt cặp.', 'Hai chiếc tương đồng bắt cặp (tiếp hợp) thành bộ bốn và trao đổi chéo.', 'Không bắt cặp', 'Bắt cặp, trao đổi chéo', 'Kì đầu: chỉ ở giảm phân I, hai chiếc tương đồng mới bắt cặp'],
      ['Kì giữa · Kì giữa I', '4 nhiễm sắc thể kép xếp MỘT hàng ở mặt phẳng xích đạo.', '2 cặp tương đồng xếp HAI hàng ở mặt phẳng xích đạo.', 'Xếp MỘT hàng', 'Xếp HAI hàng', 'Kì giữa: nguyên phân xếp một hàng, giảm phân I xếp hai hàng'],
      ['Kì sau · Kì sau I', 'Hai chromatid chị em tách nhau, đi về hai cực.', 'Hai chiếc tương đồng tách nhau; hai chromatid chị em vẫn dính nhau.', 'Tách chromatid chị em', 'Tách cặp tương đồng', 'Kì sau: nguyên phân tách chromatid, giảm phân I tách cặp tương đồng'],
      ['Kì cuối · Kì cuối I', '2 tế bào con, mỗi tế bào 2n = 4 (nhiễm sắc thể đơn).', '2 tế bào, mỗi tế bào n = 2, mỗi nhiễm sắc thể còn 2 chromatid.', '2 tế bào 2n', '2 tế bào n (kép)', 'Kì cuối: nguyên phân giữ 2n; giảm phân I đã giảm còn n'],
      ['Giảm phân II', 'Nguyên phân đã xong.', 'Không nhân đôi DNA lần nữa; hai chromatid chị em tách nhau như ở nguyên phân.', 'Đã xong: 2 tế bào 2n', 'Giảm phân II: tách chromatid', 'Giảm phân còn lần chia thứ hai: tách chromatid chị em'],
      ['Kết quả', '2 tế bào 2n, giống nhau và giống tế bào mẹ.', '4 tế bào n, khác nhau về di truyền.', '2 tế bào 2n, giống nhau', '4 tế bào n, khác nhau', 'Kết quả: 2 tế bào 2n giống nhau · 4 tế bào n khác nhau']];
    api.section('So từng kì');
    const btnRun = api.button('▶ Chạy cả hai', b => { if (u >= 10) u = 0; run = !run; first = false; jp.set(-1, true); b.textContent = run ? '⏸ Tạm dừng' : '▶ Chạy cả hai'; });
    const sl = api.slider({ label: 'Tua', min: 0, max: 100, step: 0.5, value: 0, unit: '%', lazy: true, onInput: v => { go(v / 10); jp.set(-1, true); } });
    const jp = api.choices({ label: 'Nhảy tới', items: [{ t: 'Kì đầu', v: 1.8 }, { t: 'Kì giữa', v: 2.8 }, { t: 'Kì sau', v: 3.6 }, { t: 'Kì cuối', v: 4.9 }, { t: tx('Giảm phân II', 'Lần II'), v: 7.5 }, { t: 'Kết quả', v: 10 }], value: -1, onPick: v => go(v) });
    const cmp = api.note('');
    api.note(tx('<b>Cách dùng.</b> Bấm «Chạy cả hai» hoặc «Nhảy tới» từng kì: hai tế bào có cùng bộ 2n = 4 chạy song song. Tế bào bên trái nguyên phân, tế bào bên phải giảm phân. Bấm «Số liệu» ở hàng nút dưới để xem cả bảng so sánh.', '<b>Cách dùng.</b> Bấm «Chạy cả hai» hoặc «Nhảy tới» từng kì để so hai tế bào.'));
    api.note('<b>Điểm khác gốc.</b> Nguyên phân: một lần chia, 2 nhân giống hệt nhau, số bộ nhiễm sắc thể không đổi. Giảm phân: hai lần chia, 4 nhân đơn bội khác nhau. Tiếp hợp, trao đổi chéo và bộ bốn chỉ có ở giảm phân I; giảm phân I là lần chia làm giảm số bộ nhiễm sắc thể, còn giảm phân II giống nguyên phân (OpenStax Biology 2e, mục 11.\u20601).');
    api.note('⚠️ <b>Phần minh hoạ.</b> Bộ rút gọn 2n = 4; dáng tế bào, chỗ đứng của từng chiếc và thời gian từng kì (chia đều, để hai bên chạy song song) là minh hoạ. Ở tế bào thật, hai quá trình dài ngắn khác nhau.');
    K.legend(api, [[C44.LM, 'dài, từ mẹ'], [C44.LP, 'dài, từ bố'], [C44.SM, 'ngắn, từ mẹ'], [C44.SP, 'ngắn, từ bố'], [C43.spin, 'sợi thoi'], [C44.plate, 'tấm tế bào']]);
    K.source(api, 'So sánh nguyên phân và giảm phân: OpenStax Biology 2e, mục 11.\u20601; các kì của nguyên phân: mục 10.\u20602. Các trang đọc qua bản tóm tắt tự động.');
    api.data(() => ({ title: 'Nguyên phân và giảm phân của cùng một bộ 2n = 4', sub: 'So từng giai đoạn', table: { head: ['Giai đoạn', 'Nguyên phân', 'Giảm phân'], rows: CMP.map(r => [r[0], r[1], r[2]]) } }));
    api.label('Nguyên phân', [-DX, mc.RC * SC, 0], { parent: root, off: [0, 0.75, 0], color: '#1D4ED8' }); api.label('Giảm phân', [DX, mc.RC * SC, 0], { parent: root, off: [0, 0.75, 0], color: '#3F6212' });
    const lA = api.label('', [-DX, -mc.RC * SC, 0], { parent: root, off: [0, -0.75, 0], color: '#1D4ED8' }), lB = api.label('', [DX, -mc.RC * SC, 0], { parent: root, off: [0, -0.75, 0], color: '#3F6212' });
    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++;
      if (run) { u += dt / SEC; if (u >= 10) { u = 10; run = false; btnRun.textContent = '▶ Chạy lại từ đầu'; NL.audio.play('success'); } }
      const s = mc.pose(u, S); mt.pose(Math.min(u, 5));
      const k = s.st <= 4 ? s.st : s.st < 9 ? 5 : 6;
      if (fr % 3 === 0) sl.set(Math.round(u * 20) / 2, true);
      say(first ? 'Bấm «Chạy cả hai» để so' : CMP[k][5]);
      if (k !== lastK) { lastK = k; lA.set(CMP[k][3]); lB.set(CMP[k][4]);
        cmp.set(`<b>${CMP[k][0]}</b><div style="margin-top:5px;padding:5px 8px;border-radius:9px;background:#DBEAFE"><b style="color:#1D4ED8">Nguyên phân</b><br>${CMP[k][1]}</div><div style="margin-top:5px;padding:5px 8px;border-radius:9px;background:#ECFCCB"><b style="color:#3F6212">Giảm phân</b><br>${CMP[k][2]}</div>`); } });
    mc.pose(0, S); mt.pose(0);
  }

  reg('TBM44', { title: 'Giảm phân', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng',
    tabs: [{ t: 'Hai lần phân bào', v: 'run' }, { t: 'Tự tay trao đổi chéo', v: 'cross' }, { t: 'So với nguyên phân', v: 'cmp' }],
    build(api, tab) { if (tab === 'cross') tbm44cross(api); else if (tab === 'cmp') tbm44cmp(api); else tbm44run(api); } });

  // =====================================================================================================
  // «ẢNH THẬT», «THỬ TÀI» và 10 CÂU ÔN TẬP của các mô hình Khu 4 (Phòng mô hình Lab Tế bào học).
  // ẢNH: lấy từ Wikimedia Commons, giấy phép mở, nhúng bằng link (không lưu trên máy chủ của Nhà Láp).
  //   - «PancreaticisletsDAPI.jpg»: tác giả Masur (Commons), 24/11/2006, nguồn «Own work»; giấy phép GFDL 1.2 trở lên và CC BY-SA 3.0. Trang mô tả ghi: đảo tuỵ tách từ tuỵ chuột cống, kính hiển vi đồng tiêu quét laser, vật kính 63x;
  //     nửa trái: nhân nhuộm xanh lam (DAPI), insulin (tế bào β) xanh lục, glucagon (tế bào α) đỏ; nửa phải: riêng kênh DAPI. Đọc trang mô tả và xem bằng mắt lúc 01:36 ngày 02/01/2027 (qua trình duyệt, từ trang hạng mục
  //     «Islets of Langerhans» của Commons là link trong kết quả tìm kiếm): khối tròn lõi xanh lục, viền đỏ, nhân xanh lam; nửa phải chỉ có các chấm xanh lam. Ảnh không có thước tỉ lệ.
  //   - «Langerhanssche Insel.jpg»: tác giả Polarlys (Commons), 08/08/2006, nguồn «Own work»; giấy phép GFDL 1.2 trở lên, CC BY-SA 3.0 và CC BY 2.5. Trang mô tả ghi: đảo Langerhans, nhuộm hematoxylin–eosin; KHÔNG ghi loài.
  //     Xem bằng mắt lúc 01:36 ngày 02/01/2027: cụm tế bào bắt màu nhạt ở giữa, quanh nó là các tế bào bắt màu tím đậm hơn; nhân là chấm tím sẫm. Ảnh không có thước tỉ lệ.
  //   CÒN THIẾU: ảnh thật cho tab «Ở tế bào đích» của mô hình 4.1 (không có ảnh chụp trực tiếp thụ thể insulin), ảnh hiển vi điện tử synapse.
  // CÂU ÔN TẬP: q câu hỏi; o bốn phương án; a vị trí đáp án đúng (0 = A); e lời giải thích; h gợi ý khi chọn sai. Chỉ hỏi điều mô hình cho thấy; nguồn của nội dung ghi ở đầu mã từng mô hình.
  // =====================================================================================================
  const SA4K = ['CC BY-SA 3.\u20600', 'https://creativecommons.org/licenses/by-sa/3.0/deed.vi'];
  const P4 = (f, t, by, lic, n, x) => Object.assign({ f, t, by, lic: Array.isArray(lic) ? lic[0] : lic, lu: Array.isArray(lic) ? lic[1] : '', n }, x || {});
  NL.PHOTOS = Object.assign(NL.PHOTOS || {}, {
    TBM41: [
      P4('PancreaticisletsDAPI.jpg', 'Một đảo tuỵ của chuột cống dưới kính hiển vi đồng tiêu: tế bào β chứa insulin nhuộm xanh lục', 'Masur', SA4K,
        'Mô hình đang ở tab «Tín hiệu tới đích». Ở nửa trái của ảnh, các tế bào xanh lục là tế bào β đang chứa insulin, các tế bào đỏ ở viền ngoài là tế bào α chứa glucagon, chấm xanh lam là nhân tế bào. Nửa phải chỉ hiện riêng các nhân. Tế bào β màu tím trong mô hình là một tế bào như các tế bào xanh lục này; khi glucose trong máu tăng, nó nhả insulin vào mạch máu chạy sát bên.', { tab: 'far' }),
      P4('Langerhanssche Insel.jpg', 'Đảo tuỵ trong một lát cắt mô tuỵ nhuộm hematoxylin–eosin, kính hiển vi quang học', 'Polarlys', SA4K,
        'Cụm tế bào bắt màu nhạt ở giữa ảnh là một đảo tuỵ; các tế bào bắt màu tím đậm hơn xung quanh là mô tuỵ bao quanh đảo. Chấm tím sẫm là nhân tế bào. Ảnh này không có màu nhuộm riêng cho insulin, nên không chỉ ra được tế bào nào là tế bào β: muốn thấy phải nhuộm bằng kháng thể như ở ảnh trước.', { tab: 'far' })
    ]
  });
  NL.CHALLENGE = Object.assign(NL.CHALLENGE || {}, {
    TBM41: {
      spots: { tab: 'mem', items: [['Thụ thể insulin', 'Protein trên màng mà insulin gắn vào'], ['Vùng kinase', 'Phần của thụ thể ở trong tế bào chất, gắn phosphate cho protein khác'], ['Màng sinh chất', 'Lớp ngăn dịch ngoài tế bào với tế bào chất'], ['IRS', 'Protein truyền tin đầu tiên được thụ thể gắn phosphate'], ['PI3K', 'Enzyme tạo lipid tín hiệu PIP3 trên màng'],
        ['AKT', 'Kinase được PIP3 hoạt hoá, gỡ phanh cho túi GLUT4'], ['Túi chứa GLUT4', 'Nơi giữ protein vận chuyển glucose khi chưa có insulin'], ['=GLUT4', 'Protein đưa glucose qua màng vào tế bào'], ['Glucose', 'Phân tử đường mà tế bào cơ lấy từ ngoài vào'], ['Glycogen', 'Dạng dự trữ do nhiều glucose nối lại']] },
      steps: { t: 'Xếp sáu việc theo thứ tự, từ tuyến tuỵ tới tế bào cơ', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ lúc glucose trong máu tăng.', items: ['Tế bào β của tuyến tuỵ tiết insulin vào máu', 'Máu đưa insulin tới tế bào cơ ở xa', 'Insulin gắn vào thụ thể, thụ thể đổi hình', 'Hai vùng kinase gắn phosphate cho nhau', 'Chuỗi truyền tin khuếch đại tín hiệu trong tế bào chất', 'Túi GLUT4 hoà vào màng, glucose vào tế bào'],
        done: 'Ba việc cuối ứng với ba giai đoạn ở tế bào đích: tiếp nhận, truyền tin, đáp ứng. Em xem lại ở tab «Ở tế bào đích».' }
    }
  });
  NL.QUIZ = Object.assign(NL.QUIZ || {}, {
    TBM41: [
      { q: 'Ba giai đoạn của quá trình truyền tin ở tế bào đích diễn ra theo thứ tự nào?', o: ['Truyền tin → tiếp nhận → đáp ứng', 'Tiếp nhận → truyền tin → đáp ứng', 'Đáp ứng → tiếp nhận → truyền tin', 'Tiếp nhận → đáp ứng → truyền tin'], a: 1,
        e: 'Phân tử tín hiệu gắn vào thụ thể (tiếp nhận); tín hiệu được chuyển qua một chuỗi phân tử trong tế bào (truyền tin); cuối cùng tế bào thay đổi hoạt động (đáp ứng).', h: 'Em mở tab «Ở tế bào đích», thả 1 insulin và đọc danh sách «Ba giai đoạn».' },
      { q: 'Insulin gắn vào đâu của tế bào cơ?', o: ['Vào DNA ở trong nhân tế bào', 'Vào GLUT4 ở trên các túi nhỏ', 'Vào thụ thể trên màng', 'Vào hạt glycogen trong tế bào chất'], a: 2,
        e: 'Insulin là hormone dạng protein, tan trong nước nên không tự qua được màng. Nó gắn vào thụ thể insulin nằm trên màng sinh chất, ở mặt quay ra ngoài tế bào.', h: 'Em thả 1 insulin và xem nó dừng lại ở đâu.' },
      { q: 'Khi insulin gắn vào, phần ngoài màng của thụ thể insulin đổi hình thế nào?', o: ['Hai chân khép lại gần nhau', 'Hai chân dang ra xa hơn', 'Thụ thể tách làm hai nửa rời', 'Thụ thể chìm vào tế bào chất'], a: 0,
        e: 'Chưa có insulin, thụ thể có hình chữ V úp ngược, hai chân cách nhau 10,9 nm (số đo trên toạ độ thật). Khi insulin gắn vào, thụ thể đổi sang hình chữ T và hai chân khép lại, còn cách nhau 4,6 nm. Nhờ vậy hai vùng kinase ở phía trong được kéo lại gần nhau.', h: 'Em nhìn hai chân của thụ thể trước và sau khi thả insulin.' },
      { q: 'Hai vùng kinase của thụ thể insulin làm gì ngay sau khi được kéo lại gần nhau?', o: ['Cắt insulin thành amino acid', 'Đưa glucose qua màng', 'Gắn nhóm phosphate cho nhau', 'Tổng hợp glycogen'], a: 2,
        e: 'Mỗi vùng kinase lấy nhóm phosphate của ATP gắn vào ba tyrosine của vùng kia. Sau bước này kinase hoạt động mạnh và gắn phosphate cho protein truyền tin IRS.', h: 'Em chọn «Nhìn gần: Vùng kinase» rồi thả insulin, để ý các chấm màu cam.' },
      { q: 'Vì sao một phân tử insulin ở ngoài tế bào gây được đáp ứng lớn ở trong tế bào?', o: ['Vì insulin tự nhân đôi nhiều lần trong tế bào chất', 'Vì insulin đi vào nhân rồi bật mọi gene của tế bào', 'Vì thụ thể biến từng insulin thành nhiều glucose', 'Vì mỗi bước hoạt hoá nhiều phân tử ở bước sau'], a: 3,
        e: 'Một thụ thể đã hoạt hoá gắn phosphate cho nhiều IRS; mỗi IRS kéo theo một PI3K tạo ra nhiều PIP3; mỗi PIP3 hoạt hoá một AKT. Tín hiệu được khuếch đại qua từng bước. Các số 1, 3, 9 trong mô hình là số minh hoạ.', h: 'Em đọc ô «Từ 1 insulin» ở bảng bên trong lúc mô hình chạy.' },
      { q: 'Ở tế bào cơ, đáp ứng với insulin gồm những việc nào?', o: ['GLUT4 ra màng, glucose vào, glycogen tăng', 'Glycogen bị phân giải, glucose rời khỏi tế bào', 'Thụ thể insulin bị phá huỷ, màng dày lên', 'Tế bào ngừng lấy glucose để dành cho não'], a: 0,
        e: 'Tín hiệu insulin làm các túi chứa GLUT4 hoà vào màng sinh chất. GLUT4 đưa glucose từ ngoài vào tế bào, và enzyme tổng hợp glycogen được gỡ phanh nên glucose được nối thành glycogen để dự trữ.', h: 'Em theo các hạt glucose màu vàng sau khi túi GLUT4 hoà vào màng.' },
      { q: 'Một tế bào không có thụ thể insulin sẽ thế nào khi insulin trong máu tăng?', o: ['Đáp ứng mạnh hơn tế bào cơ', 'Đáp ứng chậm hơn một chút', 'Không đáp ứng với insulin', 'Tự tạo thụ thể trong vài giây'], a: 2,
        e: 'Phân tử tín hiệu chỉ tác động lên tế bào có thụ thể khớp với nó. Không có thụ thể thì insulin chạm vào rồi trôi đi, trong tế bào không có gì xảy ra.', h: 'Em mở tab «Tín hiệu tới đích», bấm «Ăn một bữa» và nhìn tế bào màu xám.' },
      { q: 'Ở kiểu truyền tin nội tiết, tín hiệu tới tế bào đích bằng cách nào?', o: ['Khuếch tán sang tế bào kề bên', 'Hormone theo máu tới tế bào ở xa', 'Đi thẳng qua kênh nối hai tế bào', 'Qua khe synapse rất hẹp'], a: 1,
        e: 'Tế bào nội tiết tiết hormone vào máu; máu mang hormone tới những tế bào đích ở xa. Ba phương án còn lại là cận tiết, nối trực tiếp qua cầu nối khe và truyền tin qua synapse.', h: 'Em mở tab «Tín hiệu tới đích» và chọn lần lượt bốn kiểu truyền tin.' },
      { q: 'Ở synapse, tín hiệu được tắt bằng cách nào?', o: ['Tế bào sau synapse nuốt luôn cả đầu tận cùng sợi trục', 'Kênh Ca²⁺ đẩy chất dẫn truyền vào máu', 'Túi synapse hút ion Na⁺ trở lại', 'Enzyme phân giải hoặc thu hồi chất dẫn truyền'], a: 3,
        e: 'Sau khi gắn thụ thể, chất dẫn truyền thần kinh được dọn khỏi khe synapse: bị enzyme phân giải, được tế bào trước synapse thu hồi, hoặc khuếch tán đi. Nhờ vậy kênh ion đóng lại và synapse sẵn sàng cho xung tiếp theo.', h: 'Em chọn kiểu «Qua synapse», bấm «Thả tín hiệu» và đọc dòng chữ cuối cùng.' },
      { q: 'Ở tế bào cơ của người kháng insulin, điều gì xảy ra khi insulin gắn vào thụ thể?', o: ['Tín hiệu sau thụ thể yếu, ít GLUT4 ra màng', 'Insulin bị thụ thể đẩy ngược vào máu', 'Tế bào lấy glucose nhiều hơn hẳn lúc bình thường', 'Thụ thể lập tức biến mất khỏi màng'], a: 0,
        e: 'Ở tế bào cơ kháng insulin, insulin vẫn gắn thụ thể nhưng các bước truyền tin ngay sau thụ thể bị yếu. Vì thế ít GLUT4 ra màng, glucose vào ít và ít glycogen được tạo (Petersen & Shulman, 2018). Đây là tình trạng gặp ở đái tháo đường type 2.', h: 'Em chọn «Kháng insulin» ở mục «Tế bào cơ này» rồi thả insulin.' }
    ]
  });

  // ---------------- mô hình 4.2 «Chu kì tế bào, điểm kiểm soát và ung thư» ----------------
  // ẢNH (đọc trang mô tả và xem bằng mắt qua trình duyệt lúc khoảng 02:26–02:28 ngày 02/01/2027; link trang mô tả lấy từ kết quả tìm kiếm):
  //   - «CellShape vs M-phase.png»: tác giả UraniumMonkey (Commons), 01/09/2011, nguồn «Own work», giấy phép CC BY-SA 4.0. Trang mô tả ghi: một tế bào HeLa chuyển gene mang H2B-GFP đi từ G2 tới hết nguyên phân,
  //     ảnh DIC và GFP chụp 4 phút một lần; dải màu bên phải ghi tên các kì. Xem bằng mắt: dải ảnh dọc ba cột MERGE, DIC, GFP, mốc 0, 20, 40, 60 phút; tế bào tròn lại, phần xanh co lại thành một vạch rồi tách làm hai.
  //   - «Normal Epidermis and Dermis with Intradermal Nevus 10x.JPG»: tác giả Kilbad (Commons), 18/10/2008, nguồn «Own work», tác giả thả vào phạm vi công cộng. Trang mô tả ghi: lát cắt nhuộm hematoxylin–eosin, vật kính 10x,
  //     biểu bì và chân bì bình thường, có một nốt ruồi lành trong chân bì. Xem bằng mắt: lớp sừng dạng rổ đan ở trên cùng, biểu bì tím lượn sóng, chân bì hồng có mạch máu; các cụm tế bào nốt ruồi nằm sâu phía dưới. Không có thước tỉ lệ.
  //   CÒN THIẾU: ảnh mô học một khối ung thư da (chưa mở được trang mô tả của tệp nào nên chưa dùng).
  const SA44 = ['CC BY-SA 4.\u20600', 'https://creativecommons.org/licenses/by-sa/4.0/deed.vi'];
  Object.assign(NL.PHOTOS, {
    TBM42: [
      P4('CellShape vs M-phase.png', 'Một tế bào người (dòng HeLa) đi từ pha G2 tới hết nguyên phân, chụp 4 phút một lần', 'UraniumMonkey', SA44,
        'Mỗi hàng là một lần chụp, cách nhau 4 phút; đọc từ trên xuống. Cột bên phải (GFP): phần phát sáng xanh là nhiễm sắc thể, vì protein histone của tế bào này được gắn chất phát huỳnh quang. Em theo cột đó sẽ thấy: nhân còn tròn (G2), nhiễm sắc thể co lại, xếp thành một vạch ở giữa (kì giữa), rồi tách làm hai (kì sau). Cột DIC cho thấy cả tế bào tròn lại khi vào phân bào rồi thắt làm hai. Dải màu bên phải ảnh ghi tên kì bằng tiếng Anh, chia theo 5 giai đoạn; mép trái ghi các mốc thời gian 0, 20, 40, 60 phút.', { tab: 'cycle' }),
      P4('Normal Epidermis and Dermis with Intradermal Nevus 10x.JPG', 'Lát cắt da người nhuộm hematoxylin–eosin, vật kính 10x: biểu bì và chân bì bình thường', 'Kilbad', 'Phạm vi công cộng',
        'Dải tím lượn sóng là biểu bì: hàng tế bào sẫm màu sát đáy là lớp đáy, phía trên là lớp gai, rồi lớp hạt; lớp sừng ở trên cùng trông như rổ đan vì các tế bào chết đã tách khỏi nhau khi làm tiêu bản. Vùng hồng bên dưới là chân bì, có các mạch máu nhỏ. Ở da thật, ranh giới biểu bì và chân bì lượn sóng chứ không phẳng như trong mô hình. Các cụm tế bào nằm sâu trong chân bì ở nửa dưới ảnh là một nốt ruồi lành, không phải ung thư.', { tab: 'tumor' })
    ]
  });
  Object.assign(NL.CHALLENGE, {
    TBM42: {
      spots: { tab: 'cycle', items: [['Điểm kiểm soát G1', 'Cổng xét DNA có hỏng không trước khi tế bào nhân đôi DNA'], ['Điểm kiểm soát G2', 'Cổng chặn tế bào vào phân bào khi DNA chưa nhân đôi xong'], ['Điểm kiểm soát M', 'Cổng chờ mọi nhiễm sắc thể gắn thoi từ hai cực'], ['G0', 'Trạng thái nghỉ, nơi tế bào thần kinh trưởng thành ở lại suốt đời'],
        ['=Nhân', 'Nơi chứa các nhiễm sắc thể suốt kì trung gian'], ['Nhiễm sắc thể', 'Cấu trúc gồm 2 chromatid chị em sau pha S'], ['Trung thể', 'Bào quan nhân đôi trong pha S rồi tạo ra thoi phân bào']] },
      steps: { t: 'Xếp bảy việc theo thứ tự trong một vòng chu kì tế bào', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ lúc tế bào con vừa sinh ra.', items: ['Tế bào con lớn lên, tích nguyên liệu (pha G1)', 'Qua điểm kiểm soát G1', 'DNA nhân đôi, mỗi nhiễm sắc thể thành 2 chromatid (pha S)', 'Tế bào lớn tiếp, qua điểm kiểm soát G2', 'Nhiễm sắc thể co xoắn, xếp ở mặt phẳng xích đạo', 'Qua điểm kiểm soát M, hai chromatid chị em tách nhau', 'Tế bào chất chia đôi, thành 2 tế bào con'],
        done: 'Ba cổng nằm ở ba chỗ «không quay lại được»: trước khi nhân đôi DNA, trước khi vào phân bào, trước khi tách chromatid.' }
    }
  });
  Object.assign(NL.QUIZ, {
    TBM42: [
      { q: 'Trong kì trung gian, DNA của tế bào được nhân đôi ở pha nào?', o: ['Pha G1', 'Pha S', 'Pha G2', 'Pha G0'], a: 1,
        e: 'Pha S (chữ S lấy từ «synthesis», nghĩa là tổng hợp) là lúc DNA nhân đôi: mỗi nhiễm sắc thể thành 2 chromatid chị em dính nhau ở tâm động. G1 và G2 là hai khoảng tế bào lớn lên và chuẩn bị; G0 là trạng thái nghỉ, nằm ngoài chu kì.', h: 'Em kéo chấm sáng quanh vòng tròn và xem thanh «Lượng DNA» bắt đầu tăng ở pha nào.' },
      { q: 'So với lúc ở pha G1, lượng DNA trong nhân của tế bào ở pha G2 thay đổi thế nào?', o: ['Giảm còn một nửa', 'Không thay đổi', 'Tăng gấp đôi', 'Tăng gấp bốn'], a: 2,
        e: 'DNA nhân đôi trong pha S, nên sang G2 lượng DNA trong nhân gấp đôi lúc G1. Số nhiễm sắc thể thì không đổi: mỗi nhiễm sắc thể chỉ chuyển từ 1 sợi đơn thành 2 chromatid chị em.', h: 'Em xem thanh «Lượng DNA của một nhân» ở G1 rồi ở G2.' },
      { q: 'Điểm kiểm soát G1 cho tế bào đi tiếp vào pha S khi điều kiện nào được thoả mãn?', o: ['Tế bào đủ lớn, đủ dự trữ và DNA không bị hỏng', 'Mọi nhiễm sắc thể đã gắn với thoi phân bào từ hai cực', 'Toàn bộ DNA của tế bào đã được nhân đôi xong', 'Màng nhân đã tan hết và thoi phân bào đã hình thành'], a: 0,
        e: 'Ở gần cuối G1, tế bào xét kích thước, lượng dự trữ và DNA có hỏng không; yếu tố tăng trưởng từ ngoài cũng giữ vai trò lớn. DNA nhân đôi xong là điều cổng G2 xét; gắn thoi từ hai cực là điều cổng M xét.', h: 'Em chạm vào cổng «Điểm kiểm soát G1» trên vòng tròn để đọc chú thích.' },
      { q: 'Ở kì giữa của nguyên phân, điểm kiểm soát M kiểm tra điều gì trước khi cho các chromatid tách nhau?', o: ['Toàn bộ DNA của tế bào đã nhân đôi xong hay chưa', 'Tế bào đã nhận đủ yếu tố tăng trưởng từ ngoài hay chưa', 'Màng nhân quanh hai bộ nhiễm sắc thể đã hình thành lại hay chưa', 'Mọi nhiễm sắc thể đã gắn thoi từ hai cực hay chưa'], a: 3,
        e: 'Kì sau không đảo ngược được, nên tế bào dừng ở kì giữa cho tới khi thể động của từng cặp chromatid chị em đã gắn vào sợi thoi từ hai cực đối diện. Nhờ vậy mỗi tế bào con nhận đủ một chromatid của mỗi nhiễm sắc thể.', h: 'Em bấm «Gỡ một sợi thoi ở kì giữa» rồi chạy chu kì.' },
      { q: 'Khi thiếu yếu tố tăng trưởng, tế bào đang ở gần cuối pha G1 sẽ làm gì?', o: ['Bỏ qua pha S và đi thẳng vào pha M', 'Rời chu kì và vào trạng thái nghỉ G0', 'Nhân đôi DNA nhanh hơn để bù lại phần thiếu', 'Chết theo chương trình ngay lập tức'], a: 1,
        e: 'Không qua được điểm kiểm soát G1 vì thiếu yếu tố tăng trưởng, tế bào rời chu kì vào G0: vẫn sống và làm việc nhưng không chuẩn bị phân chia. Khi có tín hiệu trở lại, nó có thể quay về G1.', h: 'Em tắt «Có yếu tố tăng trưởng» rồi chạy chu kì tới cổng G1.' },
      { q: 'Vì sao enzyme Cdk chỉ hoạt động ở những thời điểm nhất định của chu kì tế bào?', o: ['Vì lượng Cdk trong tế bào lên xuống rất mạnh theo từng pha của chu kì', 'Vì Cdk chỉ được tạo ra khi DNA của tế bào bị hỏng', 'Vì Cdk cần cyclin gắn vào, mà lượng cyclin đổi theo pha', 'Vì Cdk bị màng nhân giữ lại cho tới khi vào pha M'], a: 2,
        e: 'Lượng Cdk khá ổn định, nhưng Cdk chỉ hoạt động khi có cyclin gắn vào. Mỗi loại cyclin tăng lên ở một pha rồi bị phân giải, nên phức hợp Cdk–cyclin chỉ có mặt đúng lúc. Ở tab «Cdk–cyclin và p53», em thấy cyclin A làm đổi hình dạng CDK2 thế nào.', h: 'Em mở tab «Cdk–cyclin và p53» và bật «Cyclin A gắn vào CDK2».' },
      { q: 'Khi DNA của tế bào bị hỏng, protein p53 bình thường làm gì?', o: ['Dừng chu kì lại để tế bào sửa DNA', 'Đẩy tế bào vào pha S nhanh hơn', 'Kéo nhiễm sắc thể về hai cực của tế bào', 'Phân giải màng nhân để bắt đầu pha M'], a: 0,
        e: 'Khi DNA hỏng, lượng p53 tăng: p53 bám vào DNA, bật các gene (như gene p21) làm chu kì dừng ở G1 để sửa chữa. Nếu hỏng quá nặng không sửa được, p53 khởi động chết theo chương trình. Vì vậy gene p53 được gọi là gene ức chế khối u.', h: 'Em bấm «Làm hỏng DNA» khi tế bào ở G1 rồi chạy tiếp.' },
      { q: 'Gene tiền ung thư và gene ức chế khối u khác nhau ở điểm nào?', o: ['Gene tiền ung thư chỉ có ở tế bào ung thư, gene ức chế khối u có ở mọi tế bào', 'Gene tiền ung thư kìm chu kì tế bào lại, gene ức chế khối u thúc đẩy chu kì', 'Gene tiền ung thư nằm trong ti thể, còn gene ức chế khối u nằm trong nhân', 'Gene tiền ung thư thúc đẩy chu kì tế bào, gene ức chế khối u kìm chu kì lại'], a: 3,
        e: 'Gene tiền ung thư là gene bình thường, mã hoá các protein thúc đẩy chu kì («chân ga»); khi đột biến thành gene ung thư, nó đẩy chu kì chạy quá mức. Gene ức chế khối u mã hoá các protein kìm chu kì («cái phanh»), ví dụ p53, Rb. Cả hai loại gene đều có ở mọi tế bào bình thường.', h: 'Em đọc ghi chú «Vì sao một đột biến chưa đủ?» ở tab «Khối u trong mô».' },
      { q: 'Đặc điểm nào cho biết một khối u đã trở thành ác tính (ung thư)?', o: ['Tế bào của nó phân chia nhanh hơn tế bào thường', 'Khối u đã lớn tới mức có thể nhìn thấy bằng mắt thường', 'Tế bào của nó xâm lấn qua màng đáy vào mô xung quanh', 'Tế bào của nó mang nhiều hơn một đột biến'], a: 2,
        e: 'U lành nằm yên tại chỗ. U ác xâm lấn mô xung quanh và có thể theo máu, bạch huyết tới nơi khác (di căn). Với khối u của biểu bì, mốc là lúc tế bào u vượt qua màng đáy xuống chân bì.', h: 'Ở tab «Khối u trong mô», em bật «tiết enzyme phá màng đáy» khi khối u đã lớn.' },
      { q: 'Trong một mảnh biểu bì da, dòng tế bào khối u khác các tế bào thường ở điểm nào?', o: ['Ngừng phân chia khi xung quanh đã đông tế bào', 'Xếp thành từng lớp trật tự rồi dẹt dần, chết và bong đi', 'Chỉ phân chia khi có tế bào bên cạnh chết đi', 'Vẫn phân chia khi đã đông và chồng lên nhau lộn xộn'], a: 3,
        e: 'Tế bào thường ngừng tăng sinh khi đã đủ đông và xếp thành lớp trật tự; ở biểu bì, chúng đi dần lên, dẹt lại rồi bong đi. Tế bào khối u mất các kiểu kìm hãm đó: vẫn phân chia, bò lên nhau thành nhiều lớp lộn xộn và không biệt hoá thành tế bào sừng.', h: 'Ở tab «Khối u trong mô», em so cột tế bào tím với các cột bên cạnh.' }
    ]
  });

  // ---------------- mô hình 4.3 «Nguyên phân» ----------------
  // ẢNH (đã mở trang mô tả của từng tệp trên Wikimedia Commons và xem ảnh bằng mắt ngày 02/01/2027; ghi trong sổ nguồn Khu 4):
  const CC0K = ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.vi'], BY2K = ['CC BY 2.\u20600', 'https://creativecommons.org/licenses/by/2.0/deed.vi'];
  Object.assign(NL.PHOTOS, {
    TBM43: [
      P4('Mitotic Stages in Apical Meristem of Allium Root Tip (23581048618).jpg', 'Lát cắt dọc đầu rễ hành dưới kính hiển vi (phóng đại 400 lần): mô phân sinh đang phân chia', 'Berkshire Community College Bioscience Image Library', CC0K,
        'Vách tế bào bắt màu xanh; nhân và nhiễm sắc thể bắt màu đỏ tím. Phần lớn tế bào đang ở kì trung gian: nhân tròn, màu đều. Em tìm tế bào có nhân lấm tấm sợi (kì đầu), tế bào có hai nhóm nhiễm sắc thể đang rời nhau về hai phía (kì sau) và những cặp tế bào nhỏ vừa tách đôi. Mô hình chỉ vẽ một tế bào; ở rễ thật, các tế bào xếp thành dãy dọc và mỗi tế bào đang ở một thời điểm khác nhau của chu kì.', { tab: 'onion' }),
      P4('Mitotic Stages in Apical Meristem of Allium Root Tip (36762516673).jpg', 'Một vùng khác của tiêu bản đầu rễ hành (phóng đại 400 lần)', 'Berkshire Community College Bioscience Image Library', CC0K,
        'Ở nửa trái của ảnh, ngang tầm giữa, có một tế bào đang ở kì sau: hai nhóm nhiễm sắc thể hình chữ V đang rời nhau về hai cực. Quanh đó có các tế bào ở kì đầu (nhiễm sắc thể đã co thành sợi thấy rõ) và rất nhiều tế bào ở kì trung gian. Em thử đếm số tế bào đang phân chia so với tổng số tế bào trong ảnh.', { tab: 'onion' }),
      P4('Mitotic LLC-PK1 cells, fluorescence microscopy (23700644352).jpg', 'Tế bào động vật nuôi cấy (dòng LLC-PK1) dưới kính hiển vi huỳnh quang: tế bào ở giữa đang nguyên phân', 'ZEISS Microscopy', BY2K,
        'Ở tế bào giữa ảnh, khối sợi xanh lá hình thoi là thoi phân bào; các vệt đỏ tập trung ở giữa thoi là nhiễm sắc thể. Các tế bào xung quanh đang ở kì trung gian: nhân đỏ còn nguyên, các sợi xanh lá toả khắp tế bào chất. Trang ảnh gốc không ghi tên chất nhuộm, nên cách gọi tên hai màu ở đây là theo hình dạng. Thanh tỉ lệ trên ảnh: 20 µm.', { tab: 'hand' })
    ]
  });
  Object.assign(NL.CHALLENGE, {
    TBM43: {
      spots: { tab: 'hand', items: [['xích đạo', 'Nơi các nhiễm sắc thể kép xếp hàng ở kì giữa'], ['Trung thể', 'Bào quan ở cực tế bào, nơi các sợi thoi mọc ra'], ['kép', 'Cấu trúc gồm 2 chromatid chị em dính nhau ở tâm động'], ['Thể động', 'Chỗ sợi thoi bám vào trên mỗi chromatid'],
        ['Sợi thoi', 'Vi ống kéo các chromatid về hai cực'], ['Màng sinh chất', 'Lớp bao ngoài tế bào động vật, thắt eo khi chia tế bào chất']] },
      steps: { t: 'Xếp sáu việc theo đúng thứ tự, từ trước tới sau nguyên phân', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ việc xảy ra trước khi tế bào vào nguyên phân.', items: ['DNA nhân đôi trong pha S: mỗi nhiễm sắc thể thành 2 chromatid chị em', 'Kì đầu: nhiễm sắc thể co xoắn, màng nhân vỡ, thoi phân bào hình thành', 'Kì giữa: nhiễm sắc thể kép xếp trên mặt phẳng xích đạo', 'Kì sau: hai chromatid chị em tách ở tâm động, đi về hai cực', 'Kì cuối: nhiễm sắc thể dãn xoắn, màng nhân hình thành lại', 'Chia tế bào chất: thành 2 tế bào con'],
        done: 'Nhân đôi một lần, chia một lần: vì thế hai tế bào con có bộ nhiễm sắc thể giống hệt tế bào mẹ.' }
    }
  });
  Object.assign(NL.QUIZ, {
    TBM43: [
      { q: 'Các kì của nguyên phân diễn ra theo thứ tự nào?', o: ['Kì đầu → kì sau → kì giữa → kì cuối', 'Kì đầu → kì giữa → kì sau → kì cuối', 'Kì giữa → kì đầu → kì sau → kì cuối', 'Kì đầu → kì giữa → kì cuối → kì sau'], a: 1,
        e: 'Nhiễm sắc thể co xoắn (kì đầu), xếp trên mặt phẳng xích đạo (kì giữa), hai chromatid chị em tách về hai cực (kì sau), rồi màng nhân hình thành lại quanh mỗi bộ nhiễm sắc thể (kì cuối).', h: 'Ở tab «Tế bào rễ hành», em bấm «Chạy nguyên phân» và đọc tên từng kì.' },
      { q: 'Ở kì giữa của nguyên phân, các nhiễm sắc thể kép nằm ở đâu trong tế bào?', o: ['Nằm rải rác trong nhân còn nguyên màng', 'Tập trung thành hai nhóm ở hai cực tế bào', 'Xếp trên mặt phẳng xích đạo của thoi', 'Bám sát vào mặt trong của màng sinh chất'], a: 2,
        e: 'Ở kì giữa, thoi phân bào đã bám vào thể động của mọi chromatid và giữ các nhiễm sắc thể kép trên một mặt phẳng nằm khoảng giữa hai cực, gọi là mặt phẳng xích đạo. Lúc này nhiễm sắc thể co đặc nhất.', h: 'Em chọn «Nhảy tới: Kì giữa» rồi thử «Nhìn từ cực».' },
      { q: 'Ở kì sau của nguyên phân, điều gì xảy ra với hai chromatid chị em của mỗi nhiễm sắc thể?', o: ['Tách nhau ở tâm động, đi về hai cực', 'Dính chặt vào nhau hơn và co xoắn thêm', 'Cùng đi về một cực của tế bào', 'Dãn xoắn ra thành sợi mảnh trong nhân'], a: 0,
        e: 'Protein cohesin giữ hai chromatid chị em bị phân giải; hai chromatid tách nhau ở tâm động và mỗi chiếc được sợi thoi kéo về một cực. Từ lúc này mỗi chromatid được gọi là một nhiễm sắc thể đơn.', h: 'Em xem kì sau ở tab «Tế bào rễ hành», hoặc tự kéo ở tab «Tự tay chia».' },
      { q: 'Sợi thoi phân bào bám vào đâu trên nhiễm sắc thể?', o: ['Vào hai đầu mút của mỗi chromatid', 'Vào bất kì chỗ nào dọc theo chromatid', 'Vào màng nhân bao quanh nhiễm sắc thể', 'Vào thể động ở vùng tâm động'], a: 3,
        e: 'Mỗi chromatid chị em có một thể động, là cấu trúc protein ở vùng tâm động. Vi ống của thoi bám vào thể động; thể động của hai chromatid chị em quay về hai cực đối diện.', h: 'Ở tab «Tự tay chia», em tìm chấm vàng trên mỗi chromatid.' },
      { q: 'Tế bào rễ hành có 2n = 16. Ở kì sau của nguyên phân, trong tế bào có bao nhiêu nhiễm sắc thể đơn?', o: ['8', '16', '32', '64'], a: 2,
        e: 'Trước kì sau có 16 nhiễm sắc thể kép, tức 32 chromatid. Khi các chromatid chị em tách nhau, mỗi chromatid được gọi là một nhiễm sắc thể đơn: trong tế bào có 32 chiếc, 16 chiếc đi về mỗi cực.', h: 'Em xem ô «Nhiễm sắc thể trong tế bào» ở bảng bên khi tới kì sau.' },
      { q: 'Tế bào rễ hành có 2n = 16. Sau nguyên phân, mỗi tế bào con có bao nhiêu nhiễm sắc thể?', o: ['8', '16', '32', '4'], a: 1,
        e: 'Mỗi cực nhận 16 nhiễm sắc thể đơn, mỗi chiếc là một bản của một nhiễm sắc thể ở tế bào mẹ. Vì vậy mỗi tế bào con có 2n = 16, giống tế bào mẹ.', h: 'Em chạy tới hết «Chia tế bào chất» và đọc bảng bên.' },
      { q: 'Tế bào thực vật chia tế bào chất bằng cách nào?', o: ['Màng sinh chất thắt eo dần từ ngoài vào', 'Vách cũ mọc dần từ ngoài vào giữa tế bào', 'Hai nhân con đẩy nhau làm tế bào tự tách', 'Tạo tấm tế bào lớn dần từ giữa ra'], a: 3,
        e: 'Các túi Golgi mang vật liệu xây vách tới giữa tế bào và hoà vào nhau thành tấm tế bào. Tấm lớn dần từ giữa ra ngoài cho tới khi chạm vách cũ, rồi thành vách ngăn giữa hai tế bào con.', h: 'Em mở tab «Chia tế bào chất» và nhìn tế bào bên trái.' },
      { q: 'Vì sao tế bào động vật thắt eo được khi chia tế bào chất, còn tế bào thực vật thì không?', o: ['Vì tế bào thực vật có vách cứng', 'Vì tế bào thực vật không có màng sinh chất', 'Vì tế bào động vật không có nhân con', 'Vì tế bào động vật nhỏ hơn rất nhiều'], a: 0,
        e: 'Tế bào thực vật có vách cứng bao ngoài màng sinh chất nên không lõm vào được; nó phải xây vách mới từ bên trong. Tế bào động vật không có vách, nên màng co lại được.', h: 'Em so hai tế bào ở tab «Chia tế bào chất».' },
      { q: 'Ở tế bào động vật, cấu trúc nào co lại tạo ra rãnh phân cắt?', o: ['Thoi phân bào nối hai cực', 'Vòng sợi actin nằm dưới màng', 'Hai trung thể ở hai cực tế bào', 'Màng nhân của hai nhân con'], a: 1,
        e: 'Một vòng sợi actin nằm ngay dưới màng sinh chất, ở vị trí mặt phẳng xích đạo cũ, co lại nhờ myosin. Nó kéo màng lõm vào thành rãnh phân cắt, sâu dần cho tới khi tế bào tách làm hai.', h: 'Ở tab «Chia tế bào chất», em chạm vào vòng màu cam.' },
      { q: 'So với tế bào mẹ, bộ nhiễm sắc thể của mỗi tế bào con sau nguyên phân như thế nào?', o: ['Chỉ còn một nửa số nhiễm sắc thể của tế bào mẹ', 'Có gấp đôi số nhiễm sắc thể của tế bào mẹ', 'Giống hệt về số lượng và từng chiếc', 'Chỉ gồm các nhiễm sắc thể có nguồn gốc từ mẹ'], a: 2,
        e: 'DNA nhân đôi một lần rồi tế bào chia một lần; mỗi tế bào con nhận một chromatid của từng nhiễm sắc thể. Vì thế hai tế bào con có bộ nhiễm sắc thể giống hệt nhau và giống tế bào mẹ.', h: 'Em chia xong ở tab «Tự tay chia» rồi bấm «Số liệu».' }
    ]
  });

  // ---------------- mô hình 4.4 «Giảm phân» ----------------
  // ẢNH (đã mở trang mô tả của từng tệp trên Wikimedia Commons và xem ảnh bằng mắt ngày 02/01/2027; ghi trong sổ nguồn Khu 4):
  Object.assign(NL.PHOTOS, {
    TBM44: [
      P4('Meiosis (261 27).jpg', 'Một tế bào mẹ hạt phấn hoa ly (chi <i>Lilium</i>) ở cuối kì đầu I', 'Doc. RNDr. Josef Reischig, CSc.', SA4K,
        'Mỗi thể màu xanh đậm là một CẶP nhiễm sắc thể tương đồng đã co ngắn (một bộ bốn chromatid), chưa phải một nhiễm sắc thể riêng lẻ. Mô hình chỉ vẽ 2 cặp cho dễ theo dõi; tế bào thật trong ảnh có nhiều cặp hơn. Theo trang ảnh gốc, giai đoạn này có tên là diakinesis, phần cuối của kì đầu I. Ảnh chụp trường sáng; thanh tỉ lệ trên ảnh: 10 µm.', { tab: 'run' }),
      P4('Meiosis (261 36)- Dividing pollen mother cells M I, A I, T I (metaphase I, anaphase I, telophase I) - Lilium plant.jpg', 'Bốn tế bào mẹ hạt phấn hoa ly ở kì giữa I, kì sau I và kì cuối I', 'Doc. RNDr. Josef Reischig, CSc.', SA4K,
        'Hai tế bào (trên trái và dưới phải) có các cặp nhiễm sắc thể xếp ở mặt phẳng xích đạo: kì giữa I. Tế bào trên phải có hai nhóm nhiễm sắc thể đang rời nhau: kì sau I. Tế bào dưới trái có hai nhóm đã về hai cực: kì cuối I. Mỗi nhóm đi về một cực gồm các nhiễm sắc thể KÉP. Ảnh chụp tương phản pha; thanh tỉ lệ: 10 µm.', { tab: 'run' }),
      P4('Meiosis (261 34).jpg', 'Hoa ly: kì giữa II (bên trái) và kì cuối II (bên phải)', 'Doc. RNDr. Josef Reischig, CSc.', SA4K,
        'Bên trái: sau lần chia thứ nhất đã có vách ngăn, tế bào mẹ thành hai tế bào nằm sát nhau; trong mỗi tế bào, nhiễm sắc thể lại xếp ở giữa (kì giữa II). Bên phải: bốn nhóm nhiễm sắc thể đã về bốn góc, mỗi tế bào hai nhóm (kì cuối II). Em so với mô hình: tấm tế bào thứ nhất, rồi hai thoi của lần chia thứ hai. Thanh tỉ lệ: 10 µm.', { tab: 'run' }),
      P4('Meiosis (261 33).jpg', 'Hoa ly: bốn tế bào con lúc giảm phân vừa xong', 'Doc. RNDr. Josef Reischig, CSc.', SA4K,
        'Bốn tế bào, mỗi tế bào một nhân, còn nằm chung trong một lớp bao mỏng (thấy mờ quanh cả bốn tế bào). Mỗi tế bào này là một tiểu bào tử đơn bội; về sau mỗi tiểu bào tử phát triển thành một hạt phấn. Ảnh chụp trường sáng; thanh tỉ lệ: 10 µm.', { tab: 'run' }),
      P4('Meiosis (263 03).jpg', 'Nhiễm sắc thể của châu chấu ở kì đầu I (giai đoạn diplotene): thấy rõ các điểm bắt chéo', 'Doc. RNDr. Josef Reischig, CSc.', SA4K,
        'Mỗi hình trong ảnh là một cặp nhiễm sắc thể tương đồng. Hai chiếc của mỗi cặp đã rời nhau gần hết nhưng còn dính ở một vài điểm, nên cả cặp có hình chữ X, hình vòng hoặc hình số 8. Những điểm còn dính đó là điểm bắt chéo: dấu vết nhìn thấy được của trao đổi chéo. Ảnh chụp tế bào trong tinh hoàn châu chấu bằng kính tương phản giao thoa; thanh tỉ lệ: 10 µm.', { tab: 'cross' })
    ]
  });
  Object.assign(NL.CHALLENGE, {
    TBM44: {
      spots: { tab: 'cross', items: [['từ mẹ', 'Chiếc nhiễm sắc thể kép có nguồn gốc từ mẹ'], ['từ bố', 'Chiếc nhiễm sắc thể kép có nguồn gốc từ bố'], ['Tâm động', 'Chỗ hai chromatid chị em dính nhau'], ['=Chromatid chị em', 'Hai bản sao của cùng một nhiễm sắc thể, dính nhau ở tâm động'],
        ['=Chromatid không chị em', 'Hai chromatid thuộc hai chiếc tương đồng khác nhau, nằm sát nhau'], ['Gene A', 'Gene nằm gần tâm động hơn trong hai gene được đánh dấu'], ['Gene B', 'Gene nằm xa tâm động hơn trong hai gene được đánh dấu'], ['Đoạn kéo được', 'Đoạn chromatid em có thể kéo sang chiếc tương đồng']] },
      steps: { t: 'Xếp tám việc theo đúng thứ tự của giảm phân', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ việc xảy ra trước khi tế bào vào giảm phân.', items: ['Kì trung gian: DNA nhân đôi một lần, mỗi nhiễm sắc thể thành 2 chromatid chị em', 'Kì đầu I: hai chiếc tương đồng bắt cặp (tiếp hợp) và trao đổi chéo', 'Kì giữa I: các cặp tương đồng xếp hai hàng ở mặt phẳng xích đạo', 'Kì sau I: hai chiếc tương đồng tách nhau, đi về hai cực',
        'Kì cuối I: thành 2 tế bào đơn bội, nhiễm sắc thể còn ở dạng kép', 'Kì giữa II: nhiễm sắc thể kép xếp một hàng trong mỗi tế bào', 'Kì sau II: hai chromatid chị em tách nhau, đi về hai cực', 'Kì cuối II: thành 4 tế bào con đơn bội'],
        done: 'Nhân đôi một lần nhưng chia hai lần: vì thế mỗi tế bào con chỉ còn một nửa số nhiễm sắc thể của tế bào mẹ.' }
    }
  });
  Object.assign(NL.QUIZ, {
    TBM44: [
      { q: 'Trong giảm phân, DNA nhân đôi mấy lần và tế bào phân chia mấy lần?', o: ['Nhân đôi 1 lần, phân chia 1 lần', 'Nhân đôi 1 lần, phân chia 2 lần', 'Nhân đôi 2 lần, phân chia 2 lần', 'Nhân đôi 2 lần, phân chia 1 lần'], a: 1,
        e: 'Trước giảm phân có một kì trung gian với pha S, ở đó DNA nhân đôi. Sau đó tế bào chia hai lần liên tiếp (giảm phân I và giảm phân II); giữa hai lần chia không có pha S nên DNA không nhân đôi lần nữa.', h: 'Ở tab «Hai lần phân bào», em xem thanh «Lượng DNA mỗi tế bào» thay đổi qua từng kì.' },
      { q: 'Ở kì đầu I của giảm phân, hai nhiễm sắc thể tương đồng làm gì với nhau?', o: ['Bắt cặp và trao đổi chéo', 'Tách nhau đi về hai cực tế bào', 'Xếp một hàng ở mặt phẳng xích đạo', 'Dãn xoắn rồi tan vào tế bào chất'], a: 0,
        e: 'Ở kì đầu I, hai chiếc tương đồng bắt cặp sát nhau (tiếp hợp) thành một bộ bốn chromatid. Hai chromatid không chị em trao đổi các đoạn tương ứng cho nhau; chỗ chúng bắt chéo nhau gọi là điểm bắt chéo.', h: 'Ở tab «Hai lần phân bào», em bấm «Nhảy tới» → «Kì đầu I» và nhìn hai chiếc cùng cỡ.' },
      { q: 'Trao đổi chéo xảy ra giữa hai chromatid nào?', o: ['Hai chromatid chị em của cùng một nhiễm sắc thể kép', 'Hai chromatid của hai cặp tương đồng khác nhau', 'Hai chromatid không chị em của cặp tương đồng', 'Hai chromatid bất kì trong tế bào'], a: 2,
        e: 'Trao đổi chéo là sự trao đổi đoạn giữa hai chromatid không chị em: mỗi chromatid thuộc một chiếc của cùng một cặp tương đồng. Hai chromatid chị em thì là hai bản sao của cùng một nhiễm sắc thể.', h: 'Ở tab «Tự tay trao đổi chéo», em xem đoạn nào kéo được và nó sang chiếc nào.' },
      { q: 'Ở kì giữa I, các nhiễm sắc thể xếp ở mặt phẳng xích đạo như thế nào?', o: ['Từng chiếc kép xếp riêng thành một hàng', 'Các chromatid đơn xếp thành bốn hàng', 'Tất cả dồn về một cực của tế bào', 'Từng cặp tương đồng xếp thành hai hàng'], a: 3,
        e: 'Ở kì giữa I, hai chiếc của mỗi cặp tương đồng đứng đối diện nhau qua mặt phẳng xích đạo, mỗi chiếc quay về một cực, nên cả tế bào có hai hàng. Ở nguyên phân và ở kì giữa II, từng nhiễm sắc thể kép xếp riêng thành một hàng.', h: 'Ở tab «So với nguyên phân», em bấm «Nhảy tới» → «Kì giữa».' },
      { q: 'Vì sao bấm «Xếp lại ở kì giữa I» nhiều lần thì 4 tế bào con nhận các tổ hợp nhiễm sắc thể khác nhau?', o: ['Vì mỗi lần bấm, DNA lại nhân đôi thêm một lần nữa', 'Vì mỗi cặp tương đồng quay ngẫu nhiên, độc lập nhau', 'Vì các nhiễm sắc thể đổi chiều dài sau mỗi lần xếp lại', 'Vì số nhiễm sắc thể của tế bào mẹ thay đổi sau mỗi lần'], a: 1,
        e: 'Ở kì giữa I, chiếc có nguồn gốc từ mẹ của mỗi cặp có thể quay về cực này hoặc cực kia, và hướng của cặp này không phụ thuộc cặp khác. Với n cặp, tế bào con có thể nhận 2 mũ n tổ hợp khác nhau: mô hình có n = 2 nên có 4 tổ hợp, ở người n = 23 nên có hơn 8 triệu tổ hợp.', h: 'Em bấm «Xếp lại ở kì giữa I» vài lần và xem ô «Bốn tế bào con sẽ nhận».' },
      { q: 'Ở kì sau I của giảm phân, cái gì tách nhau đi về hai cực?', o: ['Hai chiếc của mỗi cặp tương đồng', 'Hai chromatid chị em của mỗi nhiễm sắc thể', 'Hai nửa của mỗi tâm động', 'Hai tế bào con vừa hình thành'], a: 0,
        e: 'Ở kì sau I, hai chiếc của mỗi cặp tương đồng bị kéo về hai cực; hai chromatid chị em của mỗi chiếc vẫn dính nhau ở tâm động. Phải tới kì sau II, hai chromatid chị em mới tách nhau.', h: 'Em bấm «Nhảy tới» → «Kì sau I» rồi «Kì sau II» để so.' },
      { q: 'Sau giảm phân I, mỗi tế bào có bộ nhiễm sắc thể như thế nào (tế bào mẹ có 2n = 4)?', o: ['2n = 4, mỗi nhiễm sắc thể gồm 1 chromatid', 'n = 2, mỗi nhiễm sắc thể gồm 1 chromatid', 'n = 2, mỗi nhiễm sắc thể còn 2 chromatid', '2n = 4, mỗi nhiễm sắc thể còn 2 chromatid'], a: 2,
        e: 'Giảm phân I tách hai chiếc của mỗi cặp tương đồng nên mỗi tế bào chỉ nhận một chiếc của mỗi cặp: bộ đơn bội n = 2. Nhưng mỗi chiếc vẫn là nhiễm sắc thể kép gồm 2 chromatid chị em, vì chromatid chưa tách.', h: 'Ở tab «Hai lần phân bào», em xem ô đếm ở bảng bên khi tới «Kì cuối I».' },
      { q: 'Kết quả của giảm phân từ một tế bào mẹ 2n là gì?', o: ['2 tế bào 2n, giống hệt nhau', '4 tế bào 2n, giống hệt nhau', '4 tế bào n, khác nhau về di truyền', '2 tế bào n, khác nhau về di truyền'], a: 2,
        e: 'Hai lần phân chia liên tiếp cho 4 tế bào; vì DNA chỉ nhân đôi một lần nên mỗi tế bào là đơn bội (n). Trao đổi chéo ở kì đầu I và cách xếp ngẫu nhiên ở kì giữa I làm 4 tế bào này khác nhau về di truyền.', h: 'Em chạy hết tab «Hai lần phân bào» rồi xem 4 tế bào con.' },
      { q: 'Nếu một cặp tương đồng không phân li ở giảm phân I, bốn tế bào con sẽ như thế nào?', o: ['Cả 4 tế bào đều bình thường (n)', '2 tế bào thừa một chiếc, 2 tế bào thiếu một chiếc', '2 tế bào bình thường, 1 tế bào thừa, 1 tế bào thiếu một chiếc', 'Cả 4 tế bào đều thừa một chiếc (n + 1)'], a: 1,
        e: 'Khi cả hai chiếc của một cặp cùng đi về một cực ở giảm phân I, một tế bào nhận cả hai chiếc, tế bào kia không nhận chiếc nào của cặp đó. Sau giảm phân II có 2 tế bào con n + 1 và 2 tế bào con n − 1, không tế bào nào bình thường.', h: 'Em chọn «Lỗi không phân li» → «Ở giảm phân I» rồi chạy tới hết.' },
      { q: 'Điểm nào sau đây chỉ có ở giảm phân, không có ở nguyên phân?', o: ['Nhiễm sắc thể co xoắn ở kì đầu', 'Thoi phân bào kéo các nhiễm sắc thể về hai cực tế bào', 'DNA nhân đôi trước khi phân chia', 'Hai chiếc tương đồng bắt cặp và trao đổi chéo'], a: 3,
        e: 'Tiếp hợp, trao đổi chéo và bộ bốn chỉ có ở giảm phân I. Co xoắn nhiễm sắc thể, thoi phân bào và một lần nhân đôi DNA trước khi chia thì cả nguyên phân và giảm phân đều có.', h: 'Ở tab «So với nguyên phân», em bấm «Nhảy tới» → «Kì đầu».' }
    ]
  });
})();
