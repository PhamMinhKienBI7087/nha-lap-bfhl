// Bộ dựng hình dùng chung cho các phòng mô hình mới của tầng 4′ (Lab Tế bào học trở đi).
// Tệp này chỉ được nạp cùng gói mô hình đầu tiên mà học sinh mở (xem js/labs/manifest.js), không nạp cùng trang chính.
// Dựa trên NL.hsKit (js/models/hs0-kit.js, đã nạp sẵn): nạp dữ liệu toạ độ, canh khung nhìn, ô nguồn, chú giải màu.
(function () {
  'use strict';
  const K = NL.hsKit;

  // ---------- đăng kí mô hình: bọc build() bằng K.fit để mô hình nằm giữa phần màn hình còn trống ----------
  function register(id, def) {
    if (def && def.build && !def.build.hsFit) { const b0 = def.build; def.build = function (api, tab) { K.fit(api); return b0.call(def, api, tab); }; def.build.hsFit = true; }
    NL.m3d.register(id, def);
  }

  // ---------- số và đơn vị ----------
  const vn = (v, d) => K.vn(v, d);
  // độ dài tính bằng mét → chữ có đơn vị dễ đọc (km, m, cm, mm, µm, nm)
  function lenText(m) {
    const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
    let u = U[U.length - 1]; for (const x of U) if (m >= x[0] * 0.9999) { u = x; break; }
    const v = m / u[0], d = v >= 100 ? 0 : v >= 10 ? 0 : v >= 1 ? (Math.abs(v - Math.round(v)) < 1e-6 ? 0 : 1) : 2;
    return th(vn(+v.toFixed(d), d).replace(/,0+$/, '')) + ' ' + u[1];
  }
  // Số có dấu chấm ngăn hàng nghìn (12.742): chèn kí tự nối vô hình sau dấu chấm, vì trang có bộ đổi «số.số» thành dấu phẩy thập phân (js/vn.js)
  function th(x) { return String(x).replace(/(\d)[.,](\d{3})(?!\d)/g, '$1.\u2060$2'); }
  // độ dài «tròn» (1, 2, 5 × 10ⁿ) lớn nhất không vượt quá m
  function niceLen(m) { const e = Math.floor(Math.log10(m)), b = m / Math.pow(10, e), k = b >= 5 ? 5 : b >= 2 ? 2 : 1; return k * Math.pow(10, e); }

  // ---------- nhiễu mượt (giá trị tại nút lưới, nội suy bậc ba): dùng cho địa hình, tán cây, bề mặt hữu cơ ----------
  function noise3(seed) {
    const h = (x, y, z) => { let n = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 974711) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const sm = t => t * t * (3 - 2 * t), lp = (a, b, t) => a + (b - a) * t;
    return (x, y, z) => {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = sm(x - xi), v = sm(y - yi), w = sm(z - zi);
      return lp(lp(lp(h(xi, yi, zi), h(xi + 1, yi, zi), u), lp(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
        lp(lp(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), lp(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w) * 2 - 1;
    };
  }
  const fbm = (n, x, y, z, oct) => { let s = 0, a = 1, f = 1, t = 0; for (let i = 0; i < (oct || 3); i++) { s += a * n(x * f, y * f, z * f); t += a; a *= 0.5; f *= 2; } return s / t; };

  // ---------- hình học ----------
  const V3 = (api, p) => (p && p.isVector3 ? p : new api.T.Vector3(p[0], p[1], p[2]));
  // Ống có bán kính đổi dọc đường đi (thân cây, chân, mạch máu, gạc). rad: mảng bán kính tại các điểm; o: { rs, seg, capA, capB, flat (tỉ lệ dẹt theo pháp tuyến) }
  function vtube(api, pts, rad, material, parent, o = {}) {
    const T = api.T, P = pts.map(p => V3(api, p)), curve = new T.CatmullRomCurve3(P, false, 'centripetal');
    const seg = o.seg || Math.max(8, (P.length - 1) * 6), rs = o.rs || 10, fr = curve.computeFrenetFrames(seg, false);
    const R = Array.isArray(rad) ? rad : P.map(() => rad);
    const rOf = t => { const x = t * (R.length - 1), i = Math.min(R.length - 2, Math.floor(x)), f = x - i; return R[i] * (1 - f) + R[i + 1] * f; };
    const pos = [], uv = [], idx = [], fl = o.flat || 1;
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, t = curve.getUtoTmapping(u), C = curve.getPoint(t), N = fr.normals[i], B = fr.binormals[i], r = rOf(t);
      for (let j = 0; j <= rs; j++) {
        const a = j / rs * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r * fl;
        pos.push(C.x + c * N.x + s * B.x, C.y + c * N.y + s * B.y, C.z + c * N.z + s * B.z); uv.push(j / rs, u * (o.vrep || 1));
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rs; j++) { const a = i * (rs + 1) + j, b = a + rs + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }   // mặt ngoài quay ra ngoài
    const cap = (end, flip) => {   // nắp: quạt tam giác từ tâm
      const i = end ? seg : 0, C = curve.getPoint(end ? 1 : 0), Tn = fr.tangents[i], bulge = (end ? 1 : -1) * rOf(end ? 1 : 0) * (o.bulge == null ? 0.6 : o.bulge), c0 = pos.length / 3;
      pos.push(C.x + Tn.x * bulge, C.y + Tn.y * bulge, C.z + Tn.z * bulge); uv.push(0.5, end ? 1 : 0);
      for (let j = 0; j < rs; j++) { const a = i * (rs + 1) + j; if (flip) idx.push(c0, a + 1, a); else idx.push(c0, a, a + 1); }
    };
    if (o.capA !== false) cap(0, true); if (o.capB !== false) cap(1, false);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, material && material.isMaterial ? material : api.mat(material)); (parent || api.root).add(m); return m;
  }
  // Khối cầu bóp méo bằng nhiễu (tán cây, tảng đá, khối mô): r bán kính, k độ gồ ghề (0–0,5), f tần số nhiễu
  function blob(api, r, material, pos, parent, o = {}) {
    const T = api.T, g = new T.IcosahedronGeometry(1, o.detail == null ? 3 : o.detail), p = g.attributes.position, n = noise3(o.seed || 1), k = o.k == null ? 0.18 : o.k, f = o.f || 1.6, sc = o.scale || [1, 1, 1];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 1 + k * fbm(n, x * f + 7, y * f + 3, z * f + 11, 3); p.setXYZ(i, x * d * r * sc[0], y * d * r * sc[1], z * d * r * sc[2]); }
    g.computeVertexNormals();
    const m = new T.Mesh(g, material && material.isMaterial ? material : api.mat(material)); if (pos) m.position.set(pos[0], pos[1], pos[2]); (parent || api.root).add(m); return m;
  }
  function ellipsoid(api, rx, ry, rz, material, pos, parent, seg, hseg) {
    const T = api.T, m = new T.Mesh(new T.SphereGeometry(1, seg || 24, hseg || Math.max(10, ((seg || 24) * 0.66) | 0)), material && material.isMaterial ? material : api.mat(material));
    m.scale.set(rx, ry, rz); if (pos) m.position.set(pos[0], pos[1], pos[2]); (parent || api.root).add(m); return m;
  }
  // tô màu từng đỉnh của một hình (dùng cho địa hình, bộ lông): fn(x, y, z) → [r, g, b] trong khoảng 0–1
  // fn trả về 4 số thì số thứ tư là độ đục của đỉnh (vật liệu phải đặt transparent: true)
  function paint(api, geo, fn) {
    const p = geo.attributes.position, n = fn(p.getX(0), p.getY(0), p.getZ(0), 0).length, c = new Float32Array(p.count * n);
    for (let i = 0; i < p.count; i++) { const q = fn(p.getX(i), p.getY(i), p.getZ(i), i); for (let k = 0; k < n; k++) c[i * n + k] = q[k]; }
    geo.setAttribute('color', new api.T.BufferAttribute(c, n)); return geo;
  }
  // Gộp nhiều khối hình thành một (cùng một vật liệu) để giảm số lượt vẽ. Giữ position, normal, uv (nếu khối nào cũng có) và color (nếu khối nào cũng có, cùng số thành phần).
  function mergeGeos(api, geos) {
    const T = api.T; let nV = 0, nI = 0;
    const hasUV = geos.every(g => g.attributes.uv), cn = geos[0].attributes.color ? geos[0].attributes.color.itemSize : 0, hasCol = cn > 0 && geos.every(g => g.attributes.color && g.attributes.color.itemSize === cn);
    geos.forEach(g => { if (!g.attributes.normal) g.computeVertexNormals(); nV += g.attributes.position.count; nI += g.index ? g.index.count : g.attributes.position.count; });
    const pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), uv = hasUV ? new Float32Array(nV * 2) : null, col = hasCol ? new Float32Array(nV * cn) : null, idx = nV > 65535 ? new Uint32Array(nI) : new Uint16Array(nI);
    let vo = 0, io = 0;
    geos.forEach(g => {
      const n = g.attributes.position.count;
      pos.set(g.attributes.position.array.subarray(0, n * 3), vo * 3); nor.set(g.attributes.normal.array.subarray(0, n * 3), vo * 3);
      if (uv) uv.set(g.attributes.uv.array.subarray(0, n * 2), vo * 2);
      if (col) col.set(g.attributes.color.array.subarray(0, n * cn), vo * cn);
      if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io++] = a[i] + vo; } else for (let i = 0; i < n; i++) idx[io++] = vo + i;
      vo += n;
    });
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    if (uv) out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    if (col) out.setAttribute('color', new T.BufferAttribute(col, cn));
    out.setIndex(new T.BufferAttribute(idx, 1));
    return out;
  }
  // Cảnh có hàng trăm vật đứng yên (mô, đàn, bụi cây): dựng các vật vào một nhóm tạm KHÔNG gắn vào cảnh rồi gọi bake().
  // Mọi vật dùng chung một vật liệu được gộp thành một lưới đặt vào parent, nhờ vậy điện thoại chỉ phải vẽ vài lượt thay vì vài trăm lượt.
  // o.order(material) → thứ tự vẽ (renderOrder) của lưới gộp. Lưới InstancedMesh trong nhóm tạm được giữ nguyên, chỉ chuyển sang parent.
  function bake(api, src, parent, o = {}) {
    const T = api.T, by = new Map(), m4 = new T.Matrix4(), out = [], keep = [];
    src.updateMatrixWorld(true); const inv = new T.Matrix4().copy(src.matrixWorld).invert();
    src.traverse(m => {
      if (m.isInstancedMesh) { keep.push(m); return; }
      if (!m.isMesh) return;
      const g = m.geometry.clone(); g.applyMatrix4(m4.multiplyMatrices(inv, m.matrixWorld));
      if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(g);
    });
    src.traverse(m => { if (m.isMesh && !m.isInstancedMesh) m.geometry.dispose(); });
    by.forEach((geos, mat) => {
      const g = mergeGeos(api, geos); geos.forEach(x => x.dispose());
      const m = new T.Mesh(g, mat); m.userData.noPick = true; if (o.order) m.renderOrder = o.order(mat) || 0; (parent || api.root).add(m); out.push(m);
    });
    keep.forEach(m => { m.applyMatrix4(m4.multiplyMatrices(inv, m.parent.matrixWorld)); (parent || api.root).add(m); if (o.order) m.renderOrder = o.order(m.material) || 0; out.push(m); });
    return out;
  }
  const hex3 = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // tranh vẽ bằng canvas làm chất liệu bề mặt
  function canvasTex(api, w, h, draw, o = {}) {
    const T = api.T, c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); } t.anisotropy = 4; return t;
  }

  // ---------- làm mờ cả một nhóm vật (dùng khi chuyển giữa các cấp phóng) ----------
  // Mỗi vật liệu nhớ độ đục gốc (op0); độ đục hiện ra = op0 × dim (riêng từng vật liệu, mô hình tự đặt qua m.userData.dim) × f (chung cả nhóm).
  function fader(group) {
    let mats = null, last = -1;
    const collect = () => { mats = []; const seen = new Set(); group.traverse(o => { const a = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; a.forEach(m => { if (seen.has(m)) return; seen.add(m); if (m.userData.op0 == null) { m.userData.op0 = m.opacity == null ? 1 : m.opacity; m.userData.dw0 = m.depthWrite; } m.transparent = true; mats.push(m); }); }); };
    return {
      refresh() { mats = null; last = -1; },
      get value() { return last; },
      set(f, force) {
        f = Math.max(0, Math.min(1, f)); if (!force && Math.abs(f - last) < 0.004) return; last = f;
        if (!mats) collect();
        group.visible = f > 0.01;
        mats.forEach(m => { const d = m.userData.dim == null ? 1 : m.userData.dim, op = m.userData.op0 * d * f; m.opacity = op; m.depthWrite = f * d > 0.85 ? m.userData.dw0 : false; });
      }
    };
  }

  // ---------- thước tỉ lệ nổi trên khung 3D ----------
  function scaleBar(api) {
    const el = api.overlay('<div class="mh-bar"><i></i><b></b></div>', 'mh-barbox'), bar = el.querySelector('i'), txt = el.querySelector('b');
    return {
      el,
      // mpp: số mét ứng với một điểm ảnh ở mặt phẳng đang nhìn
      set(mpp, note) { const px = Math.max(60, Math.min(170, (api.el.clientWidth || 900) * 0.16)), len = niceLen(px * mpp), w = len / mpp; bar.style.width = w.toFixed(1) + 'px'; txt.innerHTML = lenText(len) + (note ? ' <span>' + note + '</span>' : ''); }
    };
  }

  // ---------- chồng các cấp phóng: nhiều cảnh lồng nhau, mỗi cảnh dựng theo đơn vị riêng, phóng liên tục bằng một con số ----------
  // cfg.levels[i] = { key, name, view (mét: chiều cao khung nhìn khi cấp này nằm giữa màn hình), unit (mét ứng với 1 đơn vị dựng hình),
  //                   size (mét: bề rộng của vật, dùng để tính lúc hiện và lúc mờ), build(api, g, l) → { labels?, tick?(dt, t, dz), place?(dz, f) → true nếu vừa đổi độ mờ riêng },
  //                   ctr: [x, y, z] điểm nằm giữa màn hình khi đứng ở cấp này, at: [x, y, z] chỗ của cấp kế tiếp (cùng đơn vị dựng của cấp này),
  //                   rot: [rx, ry, rz] hướng của cảnh, elev/yaw: góc nghiêng và góc xoay của cả sân khấu khi đứng ở cấp này,
  //                   fin: [a, b], fout: [a, b] ngưỡng hiện dần và mờ dần theo tỉ số size/view }
  // Cấp không có hình riêng (dùng chung cảnh với cấp trước) thì build() không dựng gì, chỉ trả về nhãn.
  function zoomStack(api, cfg) {
    const T = api.T, L = cfg.levels, N = L.length, D = cfg.dist || 12, Hvis = 2 * D * Math.tan((api.camera.fov || 45) * Math.PI / 360);
    const rig = api.group();
    const lv = L.map((c, i) => ({ c, i, g: null, f: null, built: false, out: null, labs: [], q: new T.Quaternion().setFromEuler(new T.Euler(...(c.rot || [0, 0, 0]))), at: new T.Vector3(...(c.at || [0, 0, 0])), ctr: new T.Vector3(...(c.ctr || [0, 0, 0])), P: new T.Vector3(), S: 1, r: 0 }));
    const logV = L.map(c => Math.log10(c.view));
    let z = cfg.start || 0, zT = z; const onChange = cfg.onChange || (() => {});
    const seg = zz => { const i = Math.max(0, Math.min(N - 2, Math.floor(zz))); return [i, Math.max(0, Math.min(1, zz - i))]; };
    const viewAt = zz => { const [i, t] = seg(zz); return Math.pow(10, logV[i] + (logV[i + 1] - logV[i]) * t); };
    const ease = t => t * t * (3 - 2 * t);
    const lerpK = (k, zz) => { const [i, t] = seg(zz), a = L[i][k] || 0, b = L[i + 1][k] || 0; return a + (b - a) * ease(t); };
    function ensure(l) {
      if (l.built) return; l.built = true;
      l.g = new T.Group(); rig.add(l.g); l.g.quaternion.copy(l.q);
      l.out = l.c.build(api, l.g, l) || {};
      l.labs = l.out.labels || [];
      l.f = fader(l.g);
    }
    const tmp = new T.Vector3(), tmp2 = new T.Vector3();
    function place() {
      const V = viewAt(z), k = Hvis / V, i0 = Math.max(0, Math.min(N - 1, Math.floor(z + 1e-9))), t = i0 >= N - 1 ? 0 : z - i0;
      lv.forEach(l => { l.S = l.c.unit * k; l.r = l.c.size / V; });
      // cấp đang đứng: điểm ngắm đi từ tâm của nó tới chỗ của cấp kế tiếp. Quãng còn lại co theo chính bề rộng khung nhìn (không theo con số trên thanh),
      // nhờ vậy chỗ sắp phóng vào trôi dần về giữa màn hình như khi phóng một tấm ảnh, và điểm ngắm không chui vào trong lòng vật.
      const a = lv[i0], V0 = L[i0].view, V1 = i0 < N - 1 ? L[i0 + 1].view : V0, w = V0 === V1 ? 1 : Math.max(0, Math.min(1, (V - V1) / (V0 - V1)));
      tmp.copy(a.at).lerp(a.ctr, w);
      a.P.copy(tmp).applyQuaternion(a.q).multiplyScalar(-a.S);
      // các cấp nhỏ hơn: tâm của mỗi cấp nằm đúng chỗ đã đánh dấu trong cấp lớn hơn nó
      for (let i = i0 + 1; i < N; i++) { const p = lv[i - 1], c = lv[i]; tmp2.copy(p.at).applyQuaternion(p.q).multiplyScalar(p.S).add(p.P); c.P.copy(c.ctr).applyQuaternion(c.q).multiplyScalar(-c.S).add(tmp2); }
      // các cấp lớn hơn: chỗ đánh dấu của nó trùng với tâm của cấp nhỏ hơn
      for (let i = i0 - 1; i >= 0; i--) { const c = lv[i + 1], p = lv[i]; tmp2.copy(c.ctr).applyQuaternion(c.q).multiplyScalar(c.S).add(c.P); p.P.copy(p.at).applyQuaternion(p.q).multiplyScalar(-p.S).add(tmp2); }
      rig.rotation.set(lerpK('elev', z), lerpK('yaw', z), 0);
      lv.forEach(l => {
        const fin = l.c.fin || [0.02, 0.09], fout = l.c.fout || [5, 22];
        let f = Math.min(1, Math.max(0, (l.r - fin[0]) / (fin[1] - fin[0]))) * Math.min(1, Math.max(0, (fout[1] - l.r) / (fout[1] - fout[0])));
        if (l.i === 0 && l.r < fin[1]) f = 1;       // cấp lớn nhất không mờ đi khi lùi ra xa
        if (l.i === N - 1 && l.r > fout[0]) f = 1;   // cấp nhỏ nhất không mờ đi khi vào sát
        if (f > 0.01 && !l.built) ensure(l);
        if (!l.built) return;
        const near = Math.abs(z - l.i) < (l.c.labelSpan || 0.3) && f > 0.6 && st.labelsOn;
        l.labs.forEach(x => x.show(near));
        if (f <= 0.01) { l.f.set(0); return; }
        l.g.scale.setScalar(l.S); l.g.position.copy(l.P);
        const changed = l.out.place ? l.out.place(z - l.i, f) : false;
        l.f.set(f, !!changed);
      });
      return V;
    }
    const st = {
      rig, levels: lv, N, labelsOn: true,
      get z() { return z; }, get target() { return zT; }, get view() { return viewAt(z); },
      // số mét ứng với một điểm ảnh ở mặt phẳng đi qua tâm cảnh
      get mpp() { return viewAt(z) / ((api.el.querySelector('.m3d-cv') || {}).clientHeight || 500); },
      go(v, instant) { if (locked()) return; zT = Math.max(0, Math.min(N - 1, v)); if (instant) { z = zT; lastZ = null; } },
      redraw() { lastZ = null; }
    };
    let lastZ = null, lastI = -1;
    const locked = () => api.el.classList.contains('gaming');   // đang chơi «chạm đúng nhãn»: giữ nguyên mức phóng để các nhãn «?» không biến mất
    api.onFrame((dt, time) => {
      // cuộn chuột hoặc chụm hai ngón: đổi khoảng cách máy quay thành bước phóng rồi trả máy quay về khoảng cách cũ
      const cam = api.camera, tgt = api.controls.target, d = cam.position.distanceTo(tgt);
      if (Math.abs(d - D) > 1e-4) { if (!locked()) { const dv = Math.log(D / d) / Math.log(cfg.wheel || 2.4); zT = z = Math.max(0, Math.min(N - 1, z + dv)); } cam.position.sub(tgt).multiplyScalar(D / d).add(tgt); }
      if (Math.abs(zT - z) > 1e-4) { const gap = Math.abs(zT - z), sp = Math.max(0.55, gap * 1.6); z += Math.sign(zT - z) * Math.min(gap, sp * dt); }
      if (z !== lastZ) { lastZ = z; const V = place(); const i = Math.round(z); onChange(z, V, i, i !== lastI); lastI = i; }
      lv.forEach(l => { if (l.built && l.g.visible && l.out.tick) l.out.tick(dt, time, z - l.i); });
    });
    api.controls.minDistance = D * 0.5; api.controls.maxDistance = D * 2; api.controls.enablePan = false;
    place();
    return st;
  }

  // ---------- bộ điều khiển dùng chung cho mô hình phóng nhiều cấp ----------
  // Dựng ô tên cấp có nút − và + (nằm trên khung 3D), thước tỉ lệ, thanh kéo, hai nút «Lùi ra / Vào sâu», ô thông tin của cấp đang xem, rồi gọi zoomStack.
  // cfg: { levels (như zoomStack), names: [{ ic, n, html }], word ('Cấp'), start, dist, wheel, onShow(i), onChange(z, V, i) }
  function zoomUI(api, cfg) {
    const N = cfg.levels.length, word = cfg.word || 'Cấp', small = (api.el.clientHeight || 600) < 500;
    const pill = api.overlay('<button data-d="-1" aria-label="Lùi ra" title="Lùi ra">−</button><span></span><button data-d="1" aria-label="Vào sâu" title="Vào sâu">+</button>', 'hs-ov');
    Object.assign(pill.style, { left: '14px', top: small ? '54px' : '66px', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(15,23,42,.86)', color: '#F8FAFC', borderRadius: '999px', padding: '4px', fontWeight: '800', fontSize: small ? '14px' : '16px', pointerEvents: 'none', maxWidth: '78%' });
    const pillT = pill.querySelector('span'), pillB = [...pill.querySelectorAll('button')]; pillT.style.whiteSpace = 'nowrap';
    let zs = null, cur = -1;
    const step = d => { if (!zs) return; const t = Math.max(0, Math.min(N - 1, Math.round(zs.target + d * 0.999 - (d > 0 ? 0.499 : -0.499)))); zs.go(Math.abs(t - zs.target) < 0.02 ? Math.max(0, Math.min(N - 1, t + d)) : t); };
    pillB.forEach(b => { const w = small ? '34px' : '36px'; Object.assign(b.style, { pointerEvents: 'auto', width: w, height: w, flex: '0 0 auto', borderRadius: '50%', border: '0', padding: '0', background: '#38BDF8', color: '#0F172A', fontWeight: '900', fontSize: '22px', lineHeight: '1', cursor: 'pointer', fontFamily: 'inherit' }); b.onclick = e => { e.stopPropagation(); NL.audio.play('pop'); step(+b.dataset.d); }; });
    const bar = api.overlay('<div style="display:flex;align-items:flex-end;gap:8px"><i style="display:block;height:9px;border:2px solid #F8FAFC;border-top:0;box-sizing:border-box;width:100px"></i><b></b></div>', 'hs-ov');
    Object.assign(bar.style, { left: '14px', bottom: small ? '62px' : '74px', background: 'rgba(15,23,42,.86)', color: '#F8FAFC', borderRadius: '10px', padding: '5px 10px 6px', fontWeight: '800', fontSize: '14px', pointerEvents: 'none' });
    const barI = bar.querySelector('i'), barB = bar.querySelector('b');
    api.keepOut(pill); api.keepOut(bar, true);
    const sl = api.slider({ label: word, min: 1, max: N, step: 0.01, value: (cfg.start || 0) + 1, unit: '', lazy: true, onInput(v) { if (zs) zs.go(v - 1, true); } });
    sl.el.querySelector('.m3d-num').style.display = 'none';
    const slName = sl.el.querySelector('.m3d-row span'); sl.el.querySelector('.m3d-row b').style.display = 'none';
    const row = api.note('<div style="display:flex;gap:8px"><button class="btn small pop" data-d="-1" style="flex:1">◀ Lùi ra</button><button class="btn small pop" data-d="1" style="flex:1">Vào sâu ▶</button></div>');
    row.el.style.background = 'none'; row.el.style.padding = '0'; row.el.style.boxShadow = 'none';
    row.el.querySelectorAll('button').forEach(b => { b.onclick = () => { NL.audio.play('pop'); step(+b.dataset.d); }; });
    const info = api.note('');
    const show = i => {
      const c = cfg.names[i];
      pillT.innerHTML = `${c.ic} ${word} ${i + 1}/${N} · ${c.n}`; pillB[0].style.opacity = i === 0 ? '.35' : '1'; pillB[1].style.opacity = i === N - 1 ? '.35' : '1';
      slName.textContent = `${word} ${i + 1}/${N}: ${c.n}`; info.set(th(c.html || '')); if (cfg.onShow) cfg.onShow(i);
    };
    zs = zoomStack(api, { levels: cfg.levels, dist: cfg.dist, start: cfg.start || 0, wheel: cfg.wheel || 2.4, onChange(z, V, i, changed) {
      if (changed || cur !== i) { cur = i; show(i); }
      if (Math.abs(sl.value - (z + 1)) > 0.006) sl.set(+(z + 1).toFixed(2), true);
      const px = Math.max(70, Math.min(170, (api.el.clientWidth || 900) * 0.15)), mpp = zs ? zs.mpp : V / 500, len = niceLen(px * mpp);
      barI.style.width = (len / mpp).toFixed(1) + 'px'; barB.textContent = lenText(len);
      if (cfg.onChange) cfg.onChange(z, V, i);
    } });
    zs.redraw();
    NL.mhKit.dbg = { zs, api };   // cho bộ kiểm tự động đọc và đặt mức phóng
    return { zs, pill, bar, sl, info, step, show };
  }

  NL.mhKit = { register, vn, th, lenText, niceLen, noise3, fbm, vtube, blob, ellipsoid, paint, mergeGeos, bake, hex3, mix3, canvasTex, fader, scaleBar, zoomStack, zoomUI, K };
})();
