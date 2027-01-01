// Phòng mô hình Lab Tế bào học · Khu 2 «Cấu trúc tế bào»
//   TBM21 · 2.1 Kích thước tế bào và tỉ lệ diện tích bề mặt / thể tích (S/V)
//   TBM22 · 2.2 Tế bào nhân sơ (vi khuẩn)
//   TBM23 · 2.3 Tế bào nhân thực (động vật và thực vật) và các bào quan
//   TBM24 · 2.4 Màng sinh chất theo mô hình khảm động
// Gói này chỉ nạp khi học sinh mở một trong các mô hình trên (js/labs/manifest.js). Hình do Nhà Láp tự dựng bằng mã; nguồn của từng con số ghi ngay tại chỗ dùng
// và ghi đầy đủ trong sổ nguồn của Project («Nguồn tham khảo Nhà Láp – Phòng mô hình Lab Tế bào học – Khu 2»).
(function () {
  'use strict';
  const M = NL.mhKit, K = M.K;
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };   // 0 → 1 mượt khi x đi từ a tới b
  const clamp = (x, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, x));
  const vn = (v, d) => M.vn(v, d);   // số viết kiểu Việt: dấu phẩy thập phân
  const small = api => (api.el.clientHeight || 600) < 500;
  // đăng kí mô hình của Khu 2: nhãn không được đè lên hàng tab (tên mô hình dài thì hàng tab rơi xuống dòng thứ hai, nằm trên khung 3D)
  const reg = (id, def) => { const b = def.build; def.build = function (api, tab) { const tb = api.el.querySelector('.m3d-tabs'); if (tb) api.keepOut(tb); return b.call(def, api, tab); }; M.register(id, def); };
  // ô chữ nổi trên khung 3D (đồng hồ tua nhanh, trạng thái): nằm góc dưới bên trái, nhãn tự tránh
  function pillBox(api, o = {}) {
    const el = api.overlay('', 'hs-ov');
    Object.assign(el.style, { left: '14px', bottom: small(api) ? '62px' : '74px', background: 'rgba(15,23,42,.86)', color: '#F8FAFC', borderRadius: '12px', padding: '7px 12px', fontWeight: '800', fontSize: small(api) ? '13px' : '15px', lineHeight: '1.35', pointerEvents: 'none', maxWidth: '62%' }, o.style || {});
    api.keepOut(el, true);
    return { el, set(h) { if (el._h !== h) { el._h = h; el.innerHTML = h; } } };
  }
  // thanh ngang nhỏ trong bảng bên: tên, giá trị, độ dài theo tỉ lệ k (0–1)
  const barRow = (name, val, k, color) => `<div style="margin:5px 0 2px;display:flex;justify-content:space-between;gap:8px"><span>${name}</span><b>${val}</b></div><div style="height:9px;border-radius:6px;background:#E2E8F0;overflow:hidden"><i style="display:block;height:100%;width:${(clamp(k) * 100).toFixed(1)}%;background:${color};border-radius:6px"></i></div>`;
  // phút (số thực) → «2 phút 30 giây»
  const minText = t => { const s = Math.round(t * 60), m = Math.floor(s / 60), r = s % 60; return m + ' phút' + (r ? ' ' + r + ' giây' : ''); };

  // ====================================================================================================
  // Dùng chung: vi khuẩn hình que (trục dọc theo x), roi, lông
  // ====================================================================================================
  function rodGeo(api, L, R, cap, rad) { const g = new api.T.CapsuleGeometry(R, Math.max(0.001, L - 2 * R), cap || 10, rad || 28); g.rotateZ(Math.PI / 2); return g; }
  // điểm trên mặt que: u ∈ [−1, 1] dọc trục, a: góc quanh trục → { p, n } (toạ độ và pháp tuyến)
  function rodPoint(L, R, u, a) {
    const half = L / 2 - R, x0 = u * (L / 2), c = Math.cos(a), s = Math.sin(a);
    if (Math.abs(x0) <= half) return { p: [x0, c * R, s * R], n: [0, c, s] };
    const sg = Math.sign(x0), dx = Math.abs(x0) - half, rr = Math.sqrt(Math.max(0, R * R - dx * dx));
    return { p: [x0, c * rr, s * rr], n: [sg * dx / R, c * rr / R, s * rr / R] };
  }
  // một sợi roi: rời mặt tế bào theo pháp tuyến (đoạn móc), rồi ngả về phía dir (±1 theo trục x) và xoắn lại; các sợi chụm dần thành bó
  // o: { len, amp, pitch, r, hook, ph, dir, n } → { mesh, pts }
  function flagellum(api, parent, p0, n, material, o) {
    const len = o.len, N = o.n || 72, dir = o.dir || -1, pts = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N * len, k = sstep(0, len * 0.18, s), h = o.hook * (1 - Math.exp(-s / (o.hook * 0.8))), c = 0.3 + 0.7 * Math.exp(-s / (len * 0.25)), th = 2 * Math.PI * s / o.pitch + (o.ph || 0);
      pts.push([p0[0] + n[0] * h + dir * s * k, (p0[1] + n[1] * h) * c + o.amp * k * Math.cos(th), (p0[2] + n[2] * h) * c + o.amp * k * Math.sin(th)]);
    }
    return { mesh: M.vtube(api, pts, o.r, material, parent, { rs: 5, seg: N, capA: false }), pts };
  }
  // lông (fimbriae): nhiều sợi ngắn, mảnh, mọc khắp mặt tế bào. Trả về InstancedMesh.
  function fimbriae(api, parent, L, R, count, material, o = {}) {
    const T = api.T, geo = new T.CylinderGeometry(o.r || 0.05, o.r || 0.05, 1, 4, 1, true); geo.translate(0, 0.5, 0);
    const im = new T.InstancedMesh(geo, material, count), rnd = api.rand(o.seed || 7), m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), sc = new T.Vector3(), pp = new T.Vector3();
    for (let i = 0; i < count; i++) {
      const sp = rodPoint(L, R, rnd() * 2 - 1, rnd() * Math.PI * 2), len = (o.len || 1.6) * (0.6 + 0.8 * rnd());
      v.set(sp.n[0] + (rnd() - 0.5) * 0.5, sp.n[1] + (rnd() - 0.5) * 0.5, sp.n[2] + (rnd() - 0.5) * 0.5).normalize(); q.setFromUnitVectors(up, v);
      m4.compose(pp.set(sp.p[0], sp.p[1], sp.p[2]), q, sc.set(1, len, 1)); im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true; im.userData.noPick = true; (parent || api.root).add(im); return im;
  }

  // ====================================================================================================
  // TBM21 · 2.1 Kích thước tế bào và tỉ lệ diện tích bề mặt / thể tích (S/V)
  // Nguồn: trứng ếch Xenopus laevis 1,2 mm (Tassan, Wühr, Hatte & Kubiak, chương sách về phôi X. laevis); tế bào biểu bì vảy hành: diện tích 17.547–26.750 µm²
  //   (Khoulali và cs. 2025, doi:10.3390/ijms26072946), dài × rộng × dày là số minh hoạ; hồng cầu người 7–8 µm, đĩa lõm hai mặt, không nhân (OpenStax Anatomy & Physiology, mục 18.3);
  //   E. coli dài khoảng 2,0 µm, đường kính 0,25–1,0 µm (Wikipedia tiếng Anh, bài Escherichia coli). Khối thạch: Practical Biology, «Effect of size on uptake by diffusion».
  // ====================================================================================================
  const S21 = { egg: 1200, onion: [300, 70, 50], rbc: 7.5, coli: [2.0, 0.7] };   // µm
  // hình đĩa lõm hai mặt của hồng cầu: nửa bề dày h tại bán kính r (µm). Hình MINH HOẠ: nguồn chỉ cho đường kính và mô tả «dày ở rìa, rất mỏng ở giữa».
  function rbcShape() {
    const R = S21.rbc / 2, h = r => { const q = Math.min(1, r / R); return 0.5 * R * Math.sqrt(Math.max(0, 1 - q * q)) * (0.21 + 2.0 * q * q - 1.12 * q * q * q * q); };
    let S = 0, V = 0, hmax = 0; const n = 4000;
    for (let i = 0; i < n; i++) { const r0 = R * i / n, r1 = R * (i + 1) / n, h0 = h(r0), h1 = h(r1), rm = (r0 + r1) / 2; S += 2 * 2 * Math.PI * rm * Math.hypot(r1 - r0, h1 - h0); V += 2 * 2 * Math.PI * rm * (h0 + h1) / 2 * (r1 - r0); hmax = Math.max(hmax, h0); }
    return { R, h, S, V, hmax, h0: h(0) };
  }
  // S/V (µm⁻¹) tính từ kích thước dựng hình
  function sv21() {
    const P = rbcShape(), d = S21.egg, [a, b, c] = S21.onion, [L, w] = S21.coli;
    return { egg: 6 / d, onion: 2 * (a * b + a * c + b * c) / (a * b * c), rbc: P.S / P.V, rbcSphere: 6 / S21.rbc, coli: (Math.PI * w * L) / (Math.PI * w * w / 4 * (L - w / 3)), P };
  }
  function tbm21size(api) {
    const T = api.T, sv = sv21(), P = sv.P;
    api.view({ pos: [0, 2.0, 11.832], target: [0, 0, 0] }); api.homeView(true);
    api.camera.far = 20000; api.camera.updateProjectionMatrix();   // đứng ở cấp vi khuẩn vẫn phải thấy quả trứng khổng lồ ở phía sau
    const lab = (t, p, g, off, c) => api.label(t, p, { parent: g, off, lead: true, color: c });
    // tâm ngắm của từng cấp (đơn vị dựng của chính cấp đó) và chỗ đặt GỐC của cấp kế tiếp (đơn vị của cấp chứa nó).
    // zoomStack đặt tâm ngắm của cấp sau trùng với điểm «at» của cấp trước, nên at = chỗ đặt gốc + tâm ngắm của cấp sau (đổi đơn vị).
    const CT = [[0.6, -1.9, 0], [0, 0.4, 0], [0, 0.3, 0], [3, 0.5, 0]], ORG = [[1.0, -5.75, 6.9], [5.5, -2.5 + P.hmax / 10, 4.7], [1.2, -P.hmax + 0.35, 5.3]];
    const AT = ORG.map((o, i) => o.map((v, k) => v + CT[i + 1][k] * 0.1));
    // bóng mờ dưới chân vật, cho thấy vật đang nằm trên mặt phẳng
    const shTex = M.canvasTex(api, 128, 128, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(15,23,42,.5)'); gr.addColorStop(0.6, 'rgba(15,23,42,.18)'); gr.addColorStop(1, 'rgba(15,23,42,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const shadow = (a, g, x, y, z, rx, rz) => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.set(rx, rz, 1); m.renderOrder = 1; m.userData.noPick = true; g.add(m); return m; };
    const levels = [
      { unit: 1e-4, size: 1.2e-3, view: 2.9e-3, ctr: CT[0], at: AT[0], elev: 0.3, yaw: 0, fout: [900, 2600], labelSpan: 0.34,
        build(a, g) {
          const R = 6, tile = a.mesh(new T.CircleGeometry(320, 64), a.mat(0xD7E2EE, { roughness: 0.95 }), [0, -R, 0], g); tile.rotation.x = -Math.PI / 2; tile.userData.noPick = true;
          const geo = new T.SphereGeometry(R, 72, 54), vg = [0.95, 0.90, 0.78], an = [0.33, 0.22, 0.14];
          M.paint(a, geo, (x, y) => M.mix3(vg, an, sstep(-0.22 * R, 0.16 * R, y)));
          const egg = a.mesh(geo, a.mat(0xffffff, { vertexColors: true, roughness: 0.42, emissive: 0x2E261C }), [0, 0, 0], g); egg.rotation.set(-0.62, 0, 0.28); shadow(a, g, 0, -R + 0.02, 0.6, 5.2, 4.6);
          return { labels: [lab('Trứng ếch <i>Xenopus laevis</i>: đường kính 1,2 mm', [0, 5.6, 2.2], g, [0, 1.2, 0]), lab('Nửa cực động vật: sẫm màu', [-3.4, 3.6, 3.2], g, [-2.4, 0.6, 0]), lab('Nửa cực thực vật: trắng nhạt', [2.6, -2.6, 4.7], g, [2.8, 0.2, 0]),
            lab('Tế bào biểu bì vảy hành (dài 0,3 mm)', [1.0, -5.5, 6.9], g, [2.6, -0.9, 0], '#3F7D20')] };
        } },
      { unit: 1e-5, size: 3.0e-4, view: 5.6e-4, ctr: CT[1], at: AT[1], elev: 0.3, yaw: 0, fin: [0.03, 0.1], fout: [400, 1200], labelSpan: 0.34,
        build(a, g) {
          const [L, W, H] = [30, 7, 5], sh = new T.Shape(), hx = L / 2, hz = W / 2, k = 2.2;
          sh.moveTo(-hx, 0); sh.lineTo(-hx + k, hz); sh.lineTo(hx - k, hz); sh.lineTo(hx, 0); sh.lineTo(hx - k, -hz); sh.lineTo(-hx + k, -hz); sh.closePath();
          const mk = (s, depth, bev) => { const ge = new T.ExtrudeGeometry(sh, { depth: depth - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 4 }); ge.rotateX(-Math.PI / 2); ge.translate(0, -(depth - 2 * bev) / 2, 0); ge.scale(s, s, s); return ge; };
          const wall = a.mesh(mk(1, H, 0.3), a.mat(0xDDEFC4, { opacity: 0.4, roughness: 0.35, depthWrite: false }), [0, 0, 0], g); wall.renderOrder = 3;
          const ed = new T.LineSegments(new T.EdgesGeometry(wall.geometry, 25), new T.LineBasicMaterial({ color: 0x5E8A2E, transparent: true })); g.add(ed);
          const vac = a.mesh(mk(0.9, H, 0.3), a.mat(0xBFE3F5, { opacity: 0.3, roughness: 0.2, depthWrite: false }), [0, 0, 0], g); vac.renderOrder = 2;
          shadow(a, g, 0, -H / 2 + 0.01, 0.3, 17.5, 5.6);
          const nuc = M.ellipsoid(a, 1.55, 0.75, 1.35, a.mat(0x7C5BA6, { roughness: 0.5 }), [9.2, -1.3, 1.6], g, 28);
          M.ellipsoid(a, 0.4, 0.3, 0.4, a.mat(0x4C3575), [9.5, -1.1, 1.9], g, 14);
          return { labels: [lab('Tế bào biểu bì vảy hành: dài khoảng 300 µm', [0, 2.5, 0], g, [0, 1.3, 0], '#3F7D20'), lab('Thành tế bào', [-12.5, 2.5, 3.2], g, [-1.6, 0.9, 0]), lab('Nhân', [9.2, -0.6, 1.6], g, [1.6, 1.5, 0]), lab('Không bào trung tâm', [-3, 0, 2.9], g, [-2.4, -1.4, 0]),
            lab('Hồng cầu người (7–8 µm)', [5.5, -2.3, 4.7], g, [2.4, -0.7, 0], '#B91C1C')] };
        } },
      { unit: 1e-6, size: 7.5e-6, view: 1.55e-5, ctr: CT[2], at: AT[2], elev: 0.3, yaw: 0, fin: [0.004, 0.012], fout: [60, 200], labelSpan: 0.34,
        build(a, g) {
          const pts = [], n = 40; for (let i = 0; i <= n; i++) { const r = P.R * Math.sin(Math.PI / 2 * i / n); pts.push(new T.Vector2(r, -P.h(r))); } for (let i = n - 1; i >= 0; i--) { const r = P.R * Math.sin(Math.PI / 2 * i / n); pts.push(new T.Vector2(r, P.h(r))); }
          a.mesh(new T.LatheGeometry(pts, 64), a.mat(0xC62828, { roughness: 0.32, metalness: 0.02, side: T.DoubleSide }), [0, 0, 0], g); shadow(a, g, 0, -P.hmax + 0.005, 0.2, 4.6, 4.4);
          return { labels: [lab('Hồng cầu người: đường kính 7–8 µm', [0, P.hmax, -2.6], g, [0, 1.5, 0], '#B91C1C'), lab('Rìa dày', [-2.9, P.hmax * 0.9, 0.8], g, [-2, 0.8, 0]), lab('Giữa rất mỏng, lõm cả hai mặt', [0, P.h0, 0], g, [2.6, 1.2, 0]),
            lab('Vi khuẩn <i>E. coli</i> (dài khoảng 2 µm)', [1.2, -P.hmax + 0.75, 5.3], g, [2.4, -0.5, 0], '#4D7C0F')] };
        } },
      { unit: 1e-7, size: 2.0e-6, view: 4.8e-6, ctr: CT[3], at: [0, 0, 0], elev: 0.3, yaw: 0, fin: [0.03, 0.1], labelSpan: 0.4,
        build(a, g) {
          const L = 20, R = 3.5, rnd = a.rand(11), fm = a.mat(0xF3E3A0, { roughness: 0.6 });
          a.mesh(rodGeo(a, L, R, 12, 32), a.mat(0x9CC56B, { roughness: 0.5 }), [0, 0, 0], g); shadow(a, g, 0, -R + 0.02, 0.4, 12.5, 5);
          fimbriae(a, g, L, R, 110, a.mat(0xE3EDB8, { roughness: 0.7 }), { len: 1.5, r: 0.05, seed: 5 });
          for (let i = 0; i < 5; i++) { const sp = rodPoint(L, R, -0.75 + 1.5 * rnd(), rnd() * Math.PI * 2); flagellum(a, g, sp.p, sp.n, fm, { len: 58, amp: 1.7, pitch: 11, r: 0.12, hook: 1.5, ph: rnd() * 6.28, dir: 1 }); }
          return { labels: [lab('Vi khuẩn <i>E. coli</i>: dài khoảng 2 µm', [0, R, 0], g, [-1.2, 1.5, 0], '#4D7C0F'), lab('Roi', [26, 0.5, 0], g, [0.6, 1.5, 0]), lab('Lông', [-7.5, -R - 0.8, 1.5], g, [-2, -1.1, 0])] };
        } }
    ];
    const x = (v, d) => vn(v, d), rr = (a, b) => M.th(x(Math.round(a / b), 0));
    const card = (ic, n, rows) => `<b style="font-size:17px">${ic} ${n}</b>` + rows.map(r => `<div style="margin-top:4px"><b>${r[0]}:</b> ${r[1]}</div>`).join('');
    const names = [
      { ic: '🥚', n: 'Trứng ếch', html: card('🥚', 'Trứng ếch', [['Là gì', 'tế bào trứng của ếch châu Phi <i>Xenopus laevis</i>, một tế bào nhân thực rất lớn.'], ['Kích thước', 'hình cầu, đường kính khoảng <b>1,2 mm</b>. Mắt thường nhìn thấy được.'], ['So với vi khuẩn', `đường kính gấp khoảng ${rr(S21.egg, S21.coli[0])} lần chiều dài của một vi khuẩn <i>E. coli</i>.`], ['S/V', `khoảng ${x(sv.egg, 3)} µm²/µm³: nhỏ nhất trong bốn tế bào.`]]) },
      { ic: '🧅', n: 'Tế bào biểu bì vảy hành', html: card('🧅', 'Tế bào biểu bì vảy hành', [['Là gì', 'một tế bào thực vật của lớp biểu bì mặt trong vảy hành, có thành tế bào, không bào trung tâm lớn, nhân nằm sát mép.'], ['Kích thước', 'trong mô hình dài 300 µm, rộng 70 µm (số minh hoạ; diện tích 21.000 µm², nằm trong khoảng 17.500–26.800 µm² đo được ở ba vảy ngoài).'], ['So với hồng cầu', `dài gấp ${rr(S21.onion[0], S21.rbc)} lần đường kính hồng cầu.`], ['S/V', `khoảng ${x(sv.onion, 3)} µm²/µm³.`]]) },
      { ic: '🩸', n: 'Hồng cầu người', html: card('🩸', 'Hồng cầu người', [['Là gì', 'tế bào máu chở O₂ và CO₂. Hồng cầu trưởng thành không có nhân và không có ti thể.'], ['Kích thước', 'đĩa lõm hai mặt, đường kính trung bình khoảng <b>7–8 µm</b>; dày ở rìa, rất mỏng ở giữa.'], ['Vì sao lõm hai mặt', `hình này cho diện tích bề mặt so với thể tích lớn hơn một khối cầu cùng đường kính, nên trao đổi khí nhanh hơn. Trong mô hình: S/V khoảng ${x(sv.rbc, 1)} µm²/µm³, còn khối cầu đường kính 7,5 µm chỉ ${x(sv.rbcSphere, 1)}.`]]) },
      { ic: '🦠', n: 'Vi khuẩn E. coli', html: card('🦠', 'Vi khuẩn <i>E. coli</i>', [['Là gì', 'một tế bào nhân sơ hình que, sống trong ruột người và động vật.'], ['Kích thước', 'dài khoảng <b>2 µm</b>, đường kính 0,25–1,0 µm (mô hình vẽ 0,7 µm).'], ['S/V', `khoảng ${x(sv.coli, 1)} µm²/µm³: lớn nhất trong bốn tế bào, gấp khoảng ${rr(sv.coli, sv.egg)} lần quả trứng ếch.`], ['Ý nghĩa', 'tế bào càng nhỏ thì mỗi đơn vị thể tích càng có nhiều màng để trao đổi chất với môi trường.']]) }
    ];
    api.section('🔬 Bốn tế bào, vẽ đúng tỉ lệ');
    const ui = M.zoomUI(api, { levels, names, word: 'Tế bào', start: 0 });
    api.toggle({ label: 'Hiện tên các bộ phận', value: true, onChange: v => { ui.zs.labelsOn = v; ui.zs.redraw(); } });
    api.note('Bốn tế bào đặt trên cùng một mặt phẳng và vẽ <b>đúng tỉ lệ kích thước</b>. Em phóng từ quả trứng ếch xuống tới vi khuẩn: kéo thanh ở trên, bấm nút − và +, cuộn chuột, hoặc chụm hai ngón tay. Khi đứng cạnh vi khuẩn, em nhìn ra phía sau để thấy hồng cầu, tế bào hành và quả trứng lớn tới mức nào.');
    api.note('Tế bào nhân sơ thường có đường kính 0,1–5,0 µm, tế bào nhân thực thường 10–100 µm. Trứng ếch là một ngoại lệ rất lớn.');
    api.note('⚠️ Bề dày và hình lõm của hồng cầu, chiều dài, rộng, dày của tế bào hành, đường kính và số roi, số lông của vi khuẩn là hình <b>minh hoạ</b>. Các giá trị S/V được tính từ kích thước dựng hình nên chỉ đúng cho hình trong mô hình.');
    K.source(api, 'Trứng <i>Xenopus laevis</i> 1,2 mm, cực động vật sẫm màu, cực thực vật trắng nhạt: Tassan, Wühr, Hatte & Kubiak, «Asymmetries in Cell Division, Cell Size, and Furrowing in the Xenopus laevis Embryo». Tế bào biểu bì vảy hành: Khoulali và cs. 2025, Int. J. Mol. Sci. 26(7):2946. Hồng cầu: OpenStax Anatomy & Physiology, mục 18.3; OpenStax Biology 2e, mục 5.1. <i>E. coli</i>: Wikipedia tiếng Anh. Cỡ tế bào nhân sơ, nhân thực: OpenStax Biology 2e, mục 4.2.');
    api.data(() => ({ title: 'Bốn tế bào: kích thước và tỉ lệ S/V', sub: 'S/V tính từ kích thước dựng hình (đơn vị µm² cho mỗi µm³). Cột cuối cho biết kích thước lấy từ đâu.', table: { head: ['Tế bào', 'Loại', 'Kích thước', 'S/V (µm²/µm³)', 'Kích thước lấy từ đâu'], rows: [
      ['Trứng ếch Xenopus laevis', 'nhân thực', 'đường kính 1,2 mm', x(sv.egg, 3), 'Tassan và cs. (chương sách về phôi X. laevis)'],
      ['Tế bào biểu bì vảy hành', 'nhân thực', '300 × 70 × 50 µm', x(sv.onion, 3), 'minh hoạ; diện tích theo Khoulali và cs. 2025'],
      ['Hồng cầu người', 'nhân thực (mất nhân khi trưởng thành)', 'đường kính 7,5 µm', x(sv.rbc, 1), 'OpenStax A&P 18.3 (7–8 µm); hình lõm là minh hoạ'],
      ['Vi khuẩn E. coli', 'nhân sơ', '2,0 × 0,7 µm', x(sv.coli, 1), 'Wikipedia tiếng Anh (dài 2,0 µm; đường kính 0,25–1,0 µm)']] } }));
  }

  // ---------- phần khối thạch: dùng chung ----------
  const AGAR = 0xF0338C, AGAR_EDGE = 0x9D174D;
  // quãng đường acid ngấm vào thạch sau t phút (cm). SỐ MINH HOẠ: giả thiết khuếch tán (quãng đường tỉ lệ với căn bậc hai của thời gian),
  // hệ số chọn để khối cạnh 0,5 cm mất màu hết sau đúng 5 phút ngâm của quy trình Practical Biology (trang quy trình không cho kết quả đo).
  const K_SOAK = 0.25 / Math.sqrt(5), soakDepth = t => K_SOAK * Math.sqrt(Math.max(0, t)), soakTime = a => Math.pow(a / 2 / K_SOAK, 2);
  function tile21(api, w, d) {
    const T = api.T; api.camera.far = 2000; api.camera.updateProjectionMatrix();
    const t = api.mesh(new T.BoxGeometry(w, 0.16, d), api.mat(0xF8FAFC, { roughness: 0.35 }), [0, -0.08, 0]); t.userData.noPick = true;
    const gl = []; for (let i = -Math.floor(w / 2); i <= Math.floor(w / 2); i++) gl.push(i, 0.003, -d / 2, i, 0.003, d / 2); for (let j = -Math.floor(d / 2); j <= Math.floor(d / 2); j++) gl.push(-w / 2, 0.003, j, w / 2, 0.003, j);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(gl, 3)); api.root.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xCBD5E1 })));
  }
  const cm = (v, d) => vn(v, d == null ? (Math.abs(v - Math.round(v)) < 1e-9 ? 0 : (Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? 1 : 2)) : d);

  function tbm21cube(api) {
    const T = api.T;
    api.view({ pos: [6.4, 5.2, 9.8], target: [0, 1.3, 0], min: 4, max: 28 }); api.homeView(true);
    tile21(api, 12, 8);
    const g = api.group(), cube = api.mesh(new T.BoxGeometry(1, 1, 1), api.mat(AGAR, { opacity: 0.92, roughness: 0.3, emissive: 0x3A0620 }), [0, 0.5, 0], g);
    cube.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: AGAR_EDGE })));
    const ghost = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: 0x334155 })); g.add(ghost);   // khung của khối có cạnh bằng một nửa, đặt bên cạnh để so
    let grid = null, a = 2, ready = false;
    const lA = api.label('', [0, 0, 0], { parent: g, off: [0, -0.9, 0], lead: true }), lH = api.label('', [0, 0, 0], { parent: g, off: [-1.4, 0.8, 0], lead: true, color: '#334155' });
    api.section('🧊 Khối lập phương: cạnh, diện tích, thể tích');
    api.slider({ label: 'Cạnh của khối', min: 0.5, max: 4, step: 0.5, value: a, unit: 'cm', onInput: v => { a = v; upd(); } });
    const info = api.note(''), cmp = api.note('');
    api.note('Mỗi ô kẻ trên mặt khối là 1 cm × 1 cm. <b>S</b> là tổng diện tích sáu mặt, <b>V</b> là thể tích. Tế bào lấy chất qua bề mặt nhưng dùng chất trong cả thể tích, nên tỉ lệ <b>S/V</b> cho biết mỗi đơn vị thể tích có bao nhiêu bề mặt phục vụ.');
    api.note('Khi tế bào lớn lên, thể tích tăng nhanh hơn diện tích bề mặt, tỉ lệ S/V giảm. Đó là một lí do khiến tế bào thường nhỏ, và khi lớn tới một mức thì phân chia.');
    K.source(api, 'Công thức hình học của khối lập phương. Tế bào lớn lên thì tỉ lệ diện tích bề mặt trên thể tích giảm: OpenStax Biology 2e, mục 4.2. Khối thạch làm mô hình cho tế bào: Practical Biology, «Effect of size on uptake by diffusion».');
    const SV = x => ({ S: 6 * x * x, V: x * x * x, r: 6 / x });
    function upd() {
      if (!ready) return;
      const h = a / 2, e = 0.004, us = [], p = []; for (let u = 1; u < a - 1e-6; u += 1) us.push(u - h);
      cube.scale.setScalar(a); cube.position.set(0, h, 0);
      if (grid) { g.remove(grid); grid.geometry.dispose(); }
      for (const s of [-1, 1]) for (const u of us) { const k = s * (h + e); p.push(u, -h, k, u, h, k, -h, u, k, h, u, k, k, -h, u, k, h, u, k, u, -h, k, u, h, u, k, -h, u, k, h, -h, k, u, h, k, u); }
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); grid = new T.LineSegments(gg, new T.LineBasicMaterial({ color: 0xFCE7F3, transparent: true, opacity: 0.85 })); grid.position.set(0, h, 0); g.add(grid);
      ghost.scale.setScalar(h); ghost.position.set(-h - 0.6 - h / 2, h / 2, h / 2 + 0.0);
      lA.obj.position.set(0, 0, h); lA.set(`Cạnh a = ${cm(a)} cm`); lH.obj.position.set(-h - 0.6 - h / 2, h, h / 2); lH.set(`Khối cạnh ${cm(h)} cm (một nửa)`);
      const c = SV(a), d = SV(h);
      info.set(`<div style="font-size:15px;line-height:1.55"><b>Cạnh a = ${cm(a)} cm</b><br>S = 6 × a² = <b>${cm(c.S)} cm²</b><br>V = a³ = <b>${cm(c.V)} cm³</b><br>S/V = 6 ÷ a = <b>${cm(c.r)}</b> cm² cho mỗi cm³</div>` + barRow('Diện tích S', cm(c.S) + ' cm²', c.S / 96, '#F472B6') + barRow('Thể tích V', cm(c.V) + ' cm³', c.V / 64, '#A78BFA') + barRow('Tỉ lệ S/V', cm(c.r), c.r / 12, '#34D399'));
      cmp.set(`So với khối cạnh ${cm(h)} cm (khung đen bên cạnh): cạnh gấp <b>2</b> lần thì diện tích gấp <b>${cm(c.S / d.S)}</b> lần (${cm(d.S)} → ${cm(c.S)} cm²), thể tích gấp <b>${cm(c.V / d.V)}</b> lần (${cm(d.V)} → ${cm(c.V)} cm³), còn S/V chỉ bằng <b>một nửa</b> (${cm(d.r)} → ${cm(c.r)}).`);
    }
    ready = true; upd();
    api.data(() => { const xs = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]; return { title: 'Khối lập phương: cạnh tăng thì S/V giảm', sub: 'Số tính từ công thức S = 6a², V = a³, S/V = 6/a.', table: { head: ['Cạnh a (cm)', 'S (cm²)', 'V (cm³)', 'S/V'], rows: xs.map(v => [cm(v), cm(6 * v * v), cm(v * v * v), cm(6 / v)]) },
      chart: { type: 'line', title: 'Tỉ lệ S/V theo cạnh của khối', xMin: 0, xMax: 4, yMin: 0, yMax: 12, xLabel: 'Cạnh a (cm)', yLabel: 'S/V (cm²/cm³)', series: [{ name: 'S/V = 6 ÷ a', color: '#059669', points: xs.map(v => [v, 6 / v]) }] } }; });
  }

  function tbm21soak(api) {
    const T = api.T, SIDES = [0.5, 1, 2], X = [-2.9, -1.5, 0.9];
    api.view({ pos: [0.6, 4.6, 9.4], target: [-0.3, 0.9, 0], min: 4, max: 24 }); api.homeView(true);
    tile21(api, 12, 8);
    // khay thuỷ tinh và dung dịch acid
    const glass = api.mat(0xE0F2FE, { opacity: 0.16, roughness: 0.08, depthWrite: false }), tray = api.group(null, [-0.5, 0, 0]);
    [[0, 1.45, -1.9, 7.4, 2.9, 0.08], [0, 1.45, 1.9, 7.4, 2.9, 0.08], [-3.7, 1.45, 0, 0.08, 2.9, 3.8], [3.7, 1.45, 0, 0.08, 2.9, 3.8]].forEach(b => { const m = api.mesh(new T.BoxGeometry(b[3], b[4], b[5]), glass, [b[0], b[1], b[2]], tray); m.renderOrder = 6; m.userData.noPick = true; });
    const acid = api.mesh(new T.BoxGeometry(7.3, 2.5, 3.7), api.mat(0xBAE6FD, { opacity: 0.0, roughness: 0.05, depthWrite: false }), [0, 1.25, 0], tray); acid.renderOrder = 5; acid.userData.noPick = true;
    const clear = api.mat(0xF1F5F9, { opacity: 0.3, roughness: 0.25, depthWrite: false }), pink = api.mat(AGAR, { opacity: 0.96, roughness: 0.3, emissive: 0x3A0620 });
    const cubes = SIDES.map((s, i) => {
      const g = api.group(null, [X[i], s / 2, 0]), out = api.mesh(new T.BoxGeometry(s, s, s), clear, [0, 0, 0], g), core = api.mesh(new T.BoxGeometry(1, 1, 1), pink, [0, 0, 0], g);
      out.renderOrder = 3; core.renderOrder = 2; g.add(new T.LineSegments(new T.EdgesGeometry(out.geometry), new T.LineBasicMaterial({ color: AGAR_EDGE })));
      return { s, g, core, lab: api.label(`Khối ${cm(s)} cm`, [0, s / 2, 0], { parent: g, off: [0, 0.8, 0], lead: true }) };
    });
    const lCore = api.label('Lõi còn hồng: acid chưa ngấm tới', [0, 0, 0], { parent: cubes[2].g, off: [1.9, 1.3, 0], lead: true, color: '#BE185D' });
    const lOut = api.label('Lớp ngoài đã mất màu: acid đã ngấm', [-0.95, -0.3, 0.95], { parent: cubes[2].g, off: [-1.6, -1.2, 0], lead: true, color: '#475569' });
    const lAcid = api.label('Dung dịch HCl 0,1 M', [-3.0, 2.3, 1.4], { parent: tray, off: [-0.4, 1.0, 0], lead: true, color: '#0369A1' });
    const clock = pillBox(api);
    let t = 0, goal = 0, speed = 0, ready = false;
    api.section('🧪 Ngâm khối thạch vào acid');
    const bGo = api.button('▶ Ngâm 5 phút (tua nhanh)', () => { if (t >= 5) t = 0; goal = 5; speed = 0.5; });
    const bMore = api.button('⏩ Ngâm tiếp tới 80 phút', () => { if (t >= 80) return; goal = 80; speed = 5; });
    const sl = api.slider({ label: 'Thời gian ngâm', min: 0, max: 80, step: 0.5, value: 0, unit: 'phút', onInput: v => { t = v; goal = v; speed = 0; upd(); } });
    api.button('↺ Làm lại từ đầu', () => { t = 0; goal = 0; speed = 0; upd(); });
    const tab = api.note('');
    api.note('<b>Vật thật:</b> ba khối thạch cạnh 0,5 cm, 1 cm và 2 cm. Thạch pha với NaOH 0,01 M và chất chỉ thị phenolphthalein nên có <b>màu hồng</b>. Ngâm cả ba vào HCl 0,1 M trong 5 phút: acid ngấm tới đâu thì thạch <b>mất màu</b> tới đó.');
    api.note('Acid ngấm vào cả ba khối <b>nhanh như nhau</b>. Khối nhỏ mất màu hết trước vì tâm của nó gần bề mặt hơn, và vì mỗi cm³ thạch của nó có nhiều bề mặt hơn (S/V lớn). Tế bào cũng vậy: tế bào quá lớn thì chất từ ngoài không kịp tới trung tâm.');
    api.note('⚠️ Quãng đường acid ngấm theo thời gian là hình <b>minh hoạ</b> (giả thiết khuếch tán: quãng đường tỉ lệ với căn bậc hai của thời gian; hệ số chọn để khối 0,5 cm mất màu hết sau đúng 5 phút). Trang quy trình không cho kết quả đo, em hãy tự làm thí nghiệm để có số thật. Khi làm thật phải đeo kính bảo hộ.');
    K.source(api, 'Quy trình: Practical Biology (Nuffield Foundation và Royal Society of Biology), «Effect of size on uptake by diffusion»: khối 2 cm, 1 cm, 0,5 cm; thạch 2 g trong 100 cm³ nước, pha NaOH 0,01 M và chất chỉ thị; 20 cm³ HCl 0,1 M; ngâm 5 phút; đo thời gian đổi màu tới tâm hoặc cắt khối to để đo quãng đường acid đã ngấm.');
    function upd() {
      if (!ready) return;
      const d = soakDepth(t), on = t > 0;
      acid.material.opacity = on ? 0.2 : 0.0; lAcid.show(on);
      let rows = '';
      cubes.forEach(c => {
        const dd = Math.min(d, c.s / 2), k = c.s - 2 * dd, left = Math.pow(Math.max(0, k) / c.s, 3);
        c.core.visible = k > 1e-3; if (c.core.visible) c.core.scale.setScalar(k);
        rows += `<tr><td style="padding:4px 6px 4px 0;white-space:nowrap"><b>${cm(c.s)} cm</b><br><span style="color:#64748B;font-size:12px">S/V = ${cm(6 / c.s)}</span></td><td style="padding:4px 6px;white-space:nowrap">${vn(dd * 10, 1)} / ${vn(c.s * 5, 1)} mm</td><td style="padding:4px 0 4px 6px"><b style="color:${left > 0.001 ? '#BE185D' : '#047857'}">${left > 0.001 ? 'còn hồng ' + vn(left * 100, 0) + '%' : 'mất màu hết'}</b></td></tr>`;
      });
      lCore.show(cubes[2].core.visible && t > 0); lOut.show(t > 0.3);
      tab.set(`<table style="border-collapse:collapse;font-size:14px;width:100%"><tr style="color:#64748B;font-size:12px"><td>Khối</td><td style="padding:0 6px">Đã ngấm / tới tâm</td><td style="padding-left:6px">Thể tích thạch</td></tr>${rows}</table>`);
      clock.set(t <= 0 ? '⏱ Chưa ngâm. Ba khối còn hồng nguyên.' : `⏱ Đã ngâm <b>${minText(t)}</b>${speed ? ` · tua nhanh ×${speed * 60}` : ''}${Math.abs(t - 5) < 1e-6 ? ' · hết 5 phút của quy trình' : ''}`);
      if (Math.abs(sl.value - t) > 0.26) sl.set(Math.round(t * 2) / 2, true);
    }
    ready = true; upd();
    api.onFrame(dt => { if (!speed) return; t = Math.min(goal, t + dt * speed); if (t >= goal) { speed = 0; NL.audio.play('ting'); } upd(); });
    api.data(() => ({ title: 'Ba khối thạch ngâm trong acid', sub: 'S, V, S/V tính từ công thức. Thời gian mất màu hết là SỐ MINH HOẠ (giả thiết quãng đường ngấm tỉ lệ với căn bậc hai của thời gian; khối 0,5 cm hết màu sau 5 phút).', table: { head: ['Cạnh (cm)', 'S (cm²)', 'V (cm³)', 'S/V', 'Từ mặt tới tâm (mm)', 'Mất màu hết sau (phút, minh hoạ)', 'Còn hồng sau 5 phút (% thể tích, minh hoạ)'],
      rows: SIDES.map(s => [cm(s), cm(6 * s * s), cm(s * s * s), cm(6 / s), cm(s * 5), vn(soakTime(s), 0), vn(Math.pow(Math.max(0, s - 2 * soakDepth(5)) / s, 3) * 100, 0)]) } }));
  }

  function tbm21dice(api) {
    const T = api.T;
    api.view({ pos: [5.6, 5.0, 8.6], target: [0, 1.25, 0], min: 4, max: 24 }); api.homeView(true);
    tile21(api, 12, 8);
    const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), api.mat(AGAR, { opacity: 0.95, roughness: 0.3, emissive: 0x3A0620 }), 64); api.root.add(im);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), pv = new T.Vector3(), sv = new T.Vector3();
    let n = 1, gap = 0, gapT = 0;
    const lay = () => { const s = 2 / n, k = 1 + gap; let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let l = 0; l < n; l++) { m4.compose(pv.set(((i + 0.5) * s - 1) * k, ((j + 0.5) * s - 1) * k + 1 + gap, ((l + 0.5) * s - 1) * k), q, sv.set(s * 0.985, s * 0.985, s * 0.985)); im.setMatrixAt(c++, m4); } im.count = c; im.instanceMatrix.needsUpdate = true; };
    const lab = api.label('', [0, 2.2, 0], { parent: api.root, off: [0, 1.1, 0], lead: true });
    api.section('🔪 Cắt khối to thành nhiều khối nhỏ');
    api.choices({ label: 'Khối thạch 2 cm × 2 cm × 2 cm được cắt thành', items: [{ t: '1 khối 2 cm', v: 1 }, { t: '8 khối 1 cm', v: 2 }, { t: '64 khối 0,5 cm', v: 4 }], value: 1, onPick: v => { n = v; gap = 0; gapT = v > 1 ? 0.42 : 0; upd(); NL.audio.play('pop'); } });
    const info = api.note('');
    api.note('Cắt nhỏ <b>không</b> làm đổi tổng thể tích, nhưng mỗi nhát cắt tạo thêm mặt mới. Tổng diện tích bề mặt tăng nên S/V tăng trở lại, acid tới được mọi chỗ nhanh hơn.');
    api.note('Cơ thể lớn cũng «cắt nhỏ» theo cách này: gồm rất nhiều tế bào nhỏ thay vì một tế bào khổng lồ. Tế bào lót ruột non còn có vi nhung mao để tăng diện tích bề mặt hấp thụ.');
    api.note('⚠️ Thời gian acid ngấm tới tâm là <b>minh hoạ</b> (cùng giả thiết với tab «Ngấm»).');
    K.source(api, 'Công thức hình học. Vi nhung mao làm tăng diện tích bề mặt hấp thụ của tế bào lót ruột non: OpenStax Biology 2e, mục 4.3. Quy trình khối thạch: Practical Biology, «Effect of size on uptake by diffusion».');
    const ST = v => { const s = 2 / v, N = v * v * v; return { N, s, S: N * 6 * s * s, V: 8, r: N * 6 * s * s / 8, t: soakTime(s) }; };
    function upd() {
      const c = ST(n); lay();
      lab.set(c.N === 1 ? '1 khối cạnh 2 cm' : `${c.N} khối cạnh ${cm(c.s)} cm`);
      info.set(`<div style="font-size:15px;line-height:1.55">Số khối: <b>${c.N}</b> · cạnh mỗi khối: <b>${cm(c.s)} cm</b><br>Tổng thể tích V = <b>8 cm³</b> (không đổi)<br>Tổng diện tích S = <b>${cm(c.S)} cm²</b><br>S/V = <b>${cm(c.r)}</b> cm² cho mỗi cm³<br>Acid ngấm tới tâm sau khoảng <b>${vn(c.t, 0)} phút</b> (minh hoạ)</div>` + barRow('Tổng diện tích S', cm(c.S) + ' cm²', c.S / 96, '#F472B6') + barRow('Tổng thể tích V', '8 cm³', 1, '#A78BFA') + barRow('Tỉ lệ S/V', cm(c.r), c.r / 12, '#34D399'));
    }
    upd();
    api.onFrame(dt => { if (Math.abs(gapT - gap) > 1e-4) { gap += (gapT - gap) * Math.min(1, dt * 4); if (Math.abs(gapT - gap) < 1e-3) gap = gapT; lay(); } });
    api.data(() => ({ title: 'Cắt khối thạch 2 cm thành các khối nhỏ', sub: 'S, V, S/V tính từ công thức. Thời gian ngấm tới tâm là số minh hoạ.', table: { head: ['Số khối', 'Cạnh mỗi khối (cm)', 'Tổng S (cm²)', 'Tổng V (cm³)', 'S/V', 'Acid tới tâm sau (phút, minh hoạ)'], rows: [1, 2, 4].map(v => { const c = ST(v); return [c.N, cm(c.s), cm(c.S), 8, cm(c.r), vn(c.t, 0)]; }) } }));
  }

  reg('TBM21', { title: 'Kích thước tế bào và tỉ lệ S/V', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng', tabs: [{ t: 'Kích thước thật', v: 'size' }, { t: 'S/V', v: 'cube' }, { t: 'Ngấm', v: 'soak' }, { t: 'Cắt nhỏ', v: 'dice' }],
    build(api, tab) { if (tab === 'cube') tbm21cube(api); else if (tab === 'soak') tbm21soak(api); else if (tab === 'dice') tbm21dice(api); else tbm21size(api); } });

  // ====================================================================================================
  // TBM22 · 2.2 Tế bào nhân sơ (vi khuẩn): Escherichia coli
  // Nguồn: OpenStax Microbiology, mục 3.3 (vùng nhân, plasmid, ribosome 70S, màng, thành Gram âm và Gram dương, vỏ nhầy, lông, pilus, roi) và mục 9.1 (phân đôi, FtsZ, thời gian thế hệ);
  //   Blattner và cs. 1997, Science 277:1453 (bộ gene E. coli K-12: 4.639.221 cặp base, 4.288 gene mã hoá protein); kích thước: Wikipedia tiếng Anh (dài 2,0 µm, đường kính 0,25–1,0 µm);
  //   tế bào gan chuột để so: Weibel và cs. 1969, J Cell Biol 42:68 (thể tích 4.940 µm³, nhân đường kính 7,93 µm).
  // ====================================================================================================
  const EC = { L: 20, R: 3.5 };   // 1 đơn vị dựng = 0,1 µm
  // sợi DNA vòng cuộn rối trong một vùng hình bầu dục: đường cong kín, tổng của nhiều dao động
  function dnaLoop(api, r, seed, modes, n) {
    const T = api.T, rnd = api.rand(seed), Kn = modes || 12, c = [[], [], []], pts = [], mx = [0, 0, 0]; n = n || 260;
    for (let a = 0; a < 3; a++) for (let k = 1; k <= Kn; k++) c[a].push([(rnd() - 0.5) * 2 / Math.pow(k, 0.5), rnd() * 6.283]);
    for (let i = 0; i < n; i++) { const t = i / n * 6.283, p = [0, 0, 0]; for (let a = 0; a < 3; a++) { c[a].forEach((q, k) => { p[a] += q[0] * Math.sin((k + 1) * t + q[1]); }); mx[a] = Math.max(mx[a], Math.abs(p[a])); } pts.push(p); }
    return new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0] / mx[0] * r[0], p[1] / mx[1] * r[1], p[2] / mx[2] * r[2])), true, 'centripetal');
  }
  const inRod = (L, R, x, y, z) => { const h = L / 2 - R, dx = Math.max(0, Math.abs(x) - h); return dx * dx + y * y + z * z < R * R; };

  function tbm22cell(api) {
    const T = api.T, { L, R } = EC, rnd = api.rand(3);
    const HOME = { pos: [4, 9.5, 39], target: [3.5, 0, 0], min: 7, max: 90 };
    api.view(HOME); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    const g = api.group(), G = {};
    const shell = (dr, color, o) => { const m = api.mesh(rodGeo(api, L + 2 * dr, R + dr, 14, 40), api.mat(color, Object.assign({ side: T.DoubleSide, roughness: 0.5 }, o || {})), [0, 0, 0], g); return m; };
    // vỏ nhầy (chỉ một số vi khuẩn có)
    G.cap = api.group(g); { const m = api.mesh(rodGeo(api, L + 1.5, R + 0.75, 12, 36), api.mat(0xBFE8F2, { opacity: 0.2, roughness: 0.9, depthWrite: false, side: T.DoubleSide }), [0, 0, 0], G.cap); m.renderOrder = 8; } G.cap.visible = false;
    // ba lớp của vỏ tế bào Gram âm (vẽ dày và cách xa nhau hơn thật để nhìn thấy)
    G.env = api.group(g);
    const om = shell(0, 0xD9893B); G.env.add(om);
    const pgTex = M.canvasTex(api, 64, 64, (c, w, h) => { c.fillStyle = '#5FA363'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2F6B36'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(0, i * 16); c.lineTo(w, i * 16); c.stroke(); } c.lineWidth = 2; for (let i = 0; i < 8; i++) { const x = i * 8 + (i % 2 ? 4 : 0); c.beginPath(); c.moveTo(x, (i % 4) * 16); c.lineTo(x, (i % 4) * 16 + 16); c.stroke(); } }, { repeat: [10, 26] });
    const pg = shell(-0.24, 0xffffff, { map: pgTex }); G.env.add(pg);
    const pm = shell(-0.48, 0xF4D35E); G.env.add(pm);
    // tế bào chất: ribosome
    const nr = [6.6, 2.0, 2.0], Ri = R - 0.75, rib = new T.InstancedMesh(new T.IcosahedronGeometry(0.13, 0), api.mat(0xB5651D, { roughness: 0.6, flatShading: true }), 2600), m4 = new T.Matrix4();
    { let c = 0, guard = 0; while (c < 2600 && guard++ < 60000) { const x = (rnd() * 2 - 1) * (L / 2 - 0.75), y = (rnd() * 2 - 1) * Ri, z = (rnd() * 2 - 1) * Ri; if (!inRod(L - 1.5, Ri, x, y, z)) continue; const e = (x / nr[0]) ** 2 + (y / nr[1]) ** 2 + (z / nr[2]) ** 2; if (e < 0.8 && rnd() > 0.06) continue; m4.makeTranslation(x, y, z); rib.setMatrixAt(c++, m4); } rib.count = c; }
    rib.userData.noPick = true; G.rib = api.group(g); G.rib.add(rib);
    // vùng nhân: một phân tử DNA vòng, không có màng bao
    G.nuc = api.group(g); api.mesh(new T.TubeGeometry(dnaLoop(api, nr, 21, 13, 300), 1100, 0.085, 5, true), api.mat(0x3B82F6, { roughness: 0.4, emissive: 0x0B1E55 }), [0, 0, 0], G.nuc);
    // plasmid: vòng DNA nhỏ
    G.pla = api.group(g); const PL = [[-7.6, 1.4, -1.2], [7.8, -1.3, -0.9], [8.2, 1.5, -1.6]];
    PL.forEach((p, i) => { const m = api.mesh(new T.TorusGeometry(0.5, 0.07, 6, 28), api.mat(0xF43F8E, { roughness: 0.4, emissive: 0x4A0A2A }), p, G.pla); m.rotation.set(0.6 + i, 0.4 * i, 0.3); });
    // roi (chu mao), thể gốc, lông, pilus: không bị mặt cắt cắt mất
    G.fla = api.group(g); const fm = api.mat(0xF3E3A0, { roughness: 0.6 }), bm = api.mat(0x8B5CF6, { roughness: 0.5 }), up = new T.Vector3(0, 1, 0), FP = [];
    [[-0.78, 0.5], [-0.42, 2.5], [-0.05, 4.4], [0.3, 1.2], [0.62, 3.4], [0.86, 5.6]].forEach((q, i) => {
      const sp = rodPoint(L, R, q[0], q[1]), f = flagellum(api, G.fla, sp.p.map((v, k) => v + sp.n[k] * 0.2), sp.n, fm, { len: 62, amp: 1.8, pitch: 11.5, r: 0.13, hook: 1.6, ph: i * 1.1, dir: 1 }); f.mesh.userData.noClip = true; FP.push(sp);
      const b = api.mesh(new T.CylinderGeometry(0.34, 0.34, 0.9, 12), bm, [sp.p[0] - sp.n[0] * 0.2, sp.p[1] - sp.n[1] * 0.2, sp.p[2] - sp.n[2] * 0.2], G.fla); b.quaternion.setFromUnitVectors(up, new T.Vector3(...sp.n)); b.userData.noClip = true;
    });
    G.fim = api.group(g); fimbriae(api, G.fim, L, R, 150, api.mat(0xE3EDB8, { roughness: 0.7 }), { len: 1.5, r: 0.05, seed: 9 }).userData.noClip = true;
    { const sp = rodPoint(L, R, -0.55, 1.75), n = sp.n, pts = []; for (let i = 0; i <= 8; i++) { const s = i / 8 * 13; pts.push([sp.p[0] + n[0] * s - 0.02 * s * s, sp.p[1] + n[1] * s + 0.01 * s * s, sp.p[2] + n[2] * s]); } const pil = M.vtube(api, pts, 0.09, api.mat(0xA7F3D0, { roughness: 0.5 }), G.fim, { rs: 5 }); pil.userData.noClip = true; G.pilTip = pts[6]; }
    // tế bào gan chuột đặt cạnh để so kích thước (đúng tỉ lệ): khối cầu có cùng thể tích 4.940 µm³ → đường kính 21,1 µm; nhân đường kính 7,93 µm
    const HR = Math.cbrt(6 * 4940 / Math.PI) / 2 * 10, HX = -(HR + 18);
    G.hep = api.group(g, [HX, 0, 0]); { const a = api.mesh(new T.SphereGeometry(HR, 64, 44), api.mat(0xF2A98F, { opacity: 0.28, roughness: 0.7, depthWrite: false }), [0, 0, 0], G.hep); a.renderOrder = 9; a.userData.noClip = true; const b = api.mesh(new T.SphereGeometry(79.3 / 2, 48, 32), api.mat(0x6D4BA3, { opacity: 0.85, roughness: 0.5 }), [22, 8, 10], G.hep); b.userData.noClip = true; } G.hep.visible = false;
    // nhãn
    const lb = (t, p, off, c) => api.label(t, p, { parent: g, off, lead: true, color: c });
    const sm = small(api), tx = (a, b) => sm ? b : a;   // màn hình thấp (điện thoại nằm ngang): nhãn ngắn để không che mất hình
    const LB = {
      fla: lb(tx('Roi: mọc khắp mặt tế bào', 'Roi'), [30, 1.2, 0], [0.5, 2.2, 0]), bas: lb(tx('Thể gốc của roi: mô tơ quay', 'Thể gốc của roi'), FP[3].p, [2.4, 2.6, 0], '#6D28D9'), fim: lb(tx('Lông (fimbriae): ngắn, nhiều, để bám', 'Lông'), [-5.5, R + 0.9, 1.2], [-2.6, 2.0, 0]), pil: lb(tx('Pilus: dài hơn, ít hơn', 'Pilus'), G.pilTip, [1.4, 3.2, 0]),
      om: lb('Màng ngoài', [-8.3, -R * 0.72, 0.02], [-3.2, -1.5, 0], '#B45309'), pg: lb(tx('Thành tế bào: peptidoglycan mỏng', 'Thành tế bào'), [-5.6, -R + 0.24, 0.02], [-2.8, -2.7, 0], '#166534'), pm: lb('Màng sinh chất', [-2.6, -R + 0.48, 0.02], [-0.6, -3.1, 0], '#A16207'),
      rib: lb(tx('Ribosome 70S', 'Ribosome'), [3.6, -2.2, 0.1], [1.6, -3.2, 0], '#92400E'), nuc: lb(tx('Vùng nhân: DNA vòng, không có màng bao', 'Vùng nhân'), [1.2, 0.8, 0.5], [3.4, 4.4, 0], '#1D4ED8'), pla: lb(tx('Plasmid: vòng DNA nhỏ', 'Plasmid'), PL[1], [4.2, -2.6, 0], '#BE185D'),
      cyt: lb('Tế bào chất', [6.2, 2.3, 0.1], [4.6, 3.2, 0]), cap: lb('Vỏ nhầy', [0, R + 0.75, 0.5], [-0.5, 3.0, 0], '#0E7490'),
      hep: lb('Tế bào gan chuột: đường kính khoảng 21 µm', [HX, HR * 0.72, HR * 0.6], [0, 6, 0], '#9A3412'), hnu: lb('Nhân của tế bào gan: 7,9 µm, lớn hơn cả con vi khuẩn', [HX + 22, 8 + 38, 12], [10, 12, 0], '#5B21B6'), eco: lb('Vi khuẩn <i>E. coli</i>: dài 2 µm', [0, R, 0], [6, 12, 0], '#4D7C0F')
    };
    let cut = true, cmp = false;
    const plane = new T.Plane(new T.Vector3(0, 0, -1), 0.02);
    const vis = { cap: false, env: true, rib: true, nuc: true, pla: true, fla: true, fim: true };
    function upd() {
      Object.keys(vis).forEach(k => { G[k].visible = vis[k]; });
      api.clip(cut && !cmp ? plane : null);
      const inside = cut && !cmp;
      LB.fla.show(vis.fla && !cmp); LB.bas.show(vis.fla && !cmp); LB.fim.show(vis.fim && !cmp); LB.pil.show(vis.fim && !cmp); LB.cap.show(vis.cap && !cmp);
      LB.om.show(vis.env && inside); LB.pg.show(vis.env && inside); LB.pm.show(vis.env && inside); LB.cyt.show(inside); LB.rib.show(vis.rib && inside); LB.nuc.show(vis.nuc && inside); LB.pla.show(vis.pla && inside);
      G.hep.visible = cmp; LB.hep.show(cmp); LB.hnu.show(cmp); LB.eco.show(cmp);
    }
    api.section('🦠 Tế bào nhân sơ: vi khuẩn E. coli');
    api.toggle({ label: 'Cắt mở để nhìn bên trong', value: true, onChange: v => { cut = v; upd(); } });
    api.toggle({ label: 'Đặt cạnh tế bào gan chuột (đúng tỉ lệ)', value: false, onChange: v => { cmp = v; upd(); api.view(v ? { pos: [HX * 0.55, 60, 330], target: [HX * 0.55, 0, 0], min: 7, max: 560 } : HOME); api.homeView(false); } });
    api.checklist([{ k: 'cap', label: 'Vỏ nhầy (chỉ một số vi khuẩn có)', on: false }, { k: 'env', label: 'Màng ngoài, thành, màng sinh chất' }, { k: 'rib', label: 'Ribosome' }, { k: 'nuc', label: 'Vùng nhân (DNA vòng)' }, { k: 'pla', label: 'Plasmid' }, { k: 'fla', label: 'Roi' }, { k: 'fim', label: 'Lông và pilus' }], (k, on) => { vis[k] = on; upd(); });
    api.note('<b>Vật thật:</b> một tế bào <i>Escherichia coli</i>, vi khuẩn Gram âm hình que, dài khoảng 2 µm. Tế bào nhân sơ <b>không có nhân và không có bào quan có màng</b>: DNA nằm trần trong tế bào chất, ở vùng nhân.');
    api.note('<b>Từ ngoài vào trong:</b> roi và lông → (vỏ nhầy, nếu có) → màng ngoài → thành peptidoglycan → màng sinh chất → tế bào chất dày đặc ribosome → vùng nhân và plasmid. Tab «Thành tế bào» phóng to ba lớp vỏ theo đúng bề dày.');
    api.note('<b>Số đo:</b> bộ gene của <i>E. coli</i> K-12 là một phân tử DNA vòng dài 4.639.221 cặp base, mang 4.288 gene mã hoá protein. Plasmid là các vòng DNA nhỏ nằm ngoài nhiễm sắc thể, thường mang gene có lợi như gene kháng kháng sinh. Ribosome của vi khuẩn là loại 70S (gồm tiểu phần 30S và 50S).'.replace(/(\d)\.(\d{3})/g, '$1.\u2060$2'));
    api.note('⚠️ Hình <b>minh hoạ</b>: đường kính tế bào (vẽ 0,7 µm, trong khoảng 0,25–1,0 µm); số và chiều dài của roi, lông, pilus; số ribosome và số plasmid; kích thước plasmid; sợi DNA vẽ ngắn và to hơn thật rất nhiều; ba lớp vỏ vẽ dày và cách xa nhau hơn thật; màu sắc.');
    K.source(api, 'OpenStax Microbiology, mục 3.3: vùng nhân, nhiễm sắc thể vòng không màng bao, plasmid, ribosome 70S, thành tế bào Gram âm (peptidoglycan mỏng, khoang chu chất, màng ngoài), vỏ nhầy, lông, pilus, roi chu mao ở <i>E. coli</i>. Bộ gene: Blattner và cs. 1997, Science 277:1453–1462. Kích thước <i>E. coli</i>: Wikipedia tiếng Anh. Tế bào gan chuột: Weibel và cs. 1969, J Cell Biol 42:68–91 (thể tích 4.940 µm³ → khối cầu đường kính 21,1 µm; nhân 7,93 µm).');
    K.legend(api, [[0xD9893B, 'màng ngoài'], [0x5FA363, 'peptidoglycan'], [0xF4D35E, 'màng sinh chất'], [0xB5651D, 'ribosome'], [0x3B82F6, 'DNA vùng nhân'], [0xF43F8E, 'plasmid']]);
    upd();
    api.data(() => ({ title: 'Vi khuẩn E. coli: các thành phần', sub: 'Cột «Có ở» theo OpenStax Microbiology, mục 3.3. Con số nào không ghi nguồn là minh hoạ.', table: { head: ['Thành phần', 'Đặc điểm', 'Có ở'], rows: [
      ['Vùng nhân', 'một nhiễm sắc thể DNA vòng, không có màng bao; ở E. coli K-12 dài 4.639.221 cặp base (Blattner và cs. 1997)', 'mọi tế bào nhân sơ'], ['Plasmid', 'vòng DNA nhỏ, sợi kép, nằm ngoài nhiễm sắc thể', 'nhiều vi khuẩn'], ['Ribosome', 'loại 70S (30S + 50S), nằm trong tế bào chất', 'mọi tế bào nhân sơ'],
      ['Màng sinh chất', 'lớp kép phospholipid có protein', 'mọi tế bào nhân sơ'], ['Thành tế bào', 'peptidoglycan; ở vi khuẩn Gram âm không quá khoảng 4 nm', 'phần lớn vi khuẩn'], ['Màng ngoài', 'lớp kép lipid thứ hai, lá ngoài có lipopolysaccharide', 'vi khuẩn Gram âm'],
      ['Vỏ nhầy', 'lớp polysaccharide hoặc protein bọc ngoài thành', 'một số loài'], ['Lông (fimbriae)', 'ngắn, nhiều, giúp bám', 'một số loài'], ['Pilus', 'dài hơn, ít hơn; pilus F chuyển DNA sang tế bào khác', 'một số loài'], ['Roi', 'sợi flagellin, móc, thể gốc; E. coli có roi khắp mặt tế bào (chu mao)', 'một số loài']] } }));
  }

  // ---------- thành tế bào Gram âm và Gram dương, vẽ đúng bề dày: 1 đơn vị dựng = 2 nm ----------
  function tbm22wall(api, kind0) {
    const T = api.T, W = 34, Dp = 10, rnd = api.rand(17);
    api.view({ pos: [-14, 15, 80], target: [-4, 11, 0], min: 14, max: 160 }); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    const root = api.group(), head = new T.OctahedronGeometry(0.46, 1), dummy = new T.Object3D();
    const y = nm => nm / 2;
    // một lớp đầu phospholipid (hoặc đầu lipid A) rải đều trên mặt phẳng y
    const heads = (parent, yy, color, jitter, scale) => { const nx = Math.round(W / 1.0), nz = Math.round(Dp / 1.0), im = new T.InstancedMesh(head, api.mat(color, { roughness: 0.45 }), nx * nz); let c = 0; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { dummy.position.set(-W / 2 + (i + 0.5 + (j % 2 ? 0.25 : -0.25)) * W / nx, yy + (rnd() - 0.5) * (jitter || 0.18), -Dp / 2 + (j + 0.5) * Dp / nz); dummy.scale.setScalar(scale || 1); dummy.updateMatrix(); im.setMatrixAt(c++, dummy.matrix); } im.userData.noPick = true; parent.add(im); return im; };
    // một màng: hai lớp đầu, giữa là lớp đuôi kị nước
    const membrane = (parent, y0nm, hTop, hBot, tcol) => { heads(parent, y(y0nm) + 0.45, hBot); heads(parent, y(y0nm + 7) - 0.45, hTop); const t = api.mesh(new T.BoxGeometry(W - 0.2, y(7) - 1.7, Dp - 0.2), api.mat(tcol || 0xFDE68A, { roughness: 0.7, opacity: 0.93 }), [0, y(y0nm + 3.5), 0], parent); t.userData.noPick = true; };
    // lưới peptidoglycan: các sợi đường chạy dọc, nối ngang bằng cầu peptide; layers lớp chồng lên nhau
    const pgNet = (parent, y0nm, thickNm, layers) => {
      const ms = api.mat(0x4FA35A, { roughness: 0.5 }), ml = api.mat(0xA3D977, { roughness: 0.5 }), ns = 5, st = new T.InstancedMesh(new T.CylinderGeometry(0.3, 0.3, W, 6), ms, layers * ns), nl = Math.floor(W / 3), lk = new T.InstancedMesh(new T.CylinderGeometry(0.16, 0.16, 1, 5), ml, layers * (ns - 1) * nl + (layers - 1) * ns * nl);
      let a = 0, b = 0; const dz = Dp / ns, dy = layers > 1 ? (y(thickNm) - 0.7) / (layers - 1) : 0, qz = new T.Quaternion().setFromEuler(new T.Euler(0, 0, Math.PI / 2)), qx = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, 0)), q0 = new T.Quaternion();
      for (let l = 0; l < layers; l++) { const yy = y(y0nm) + 0.35 + l * dy, sh = (l % 2) * dz / 2;
        for (let s = 0; s < ns; s++) { const zz = -Dp / 2 + (s + 0.5) * dz + (sh ? sh - dz / 4 : -dz / 4) * 0.6; dummy.position.set(0, yy, zz); dummy.quaternion.copy(qz); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); st.setMatrixAt(a++, dummy.matrix);
          if (s < ns - 1) for (let i = 0; i < nl; i++) { dummy.position.set(-W / 2 + (i + 0.5 + (s % 2) * 0.5) * 3, yy, zz + dz / 2); dummy.quaternion.copy(qx); dummy.scale.set(1, dz, 1); dummy.updateMatrix(); lk.setMatrixAt(b++, dummy.matrix); }
          if (l < layers - 1) for (let i = 0; i < nl; i++) { dummy.position.set(-W / 2 + (i + 0.25 + ((s + l) % 2) * 0.5) * 3, yy + dy / 2, zz + (l % 2 ? -1 : 1) * dz / 8); dummy.quaternion.copy(q0); dummy.scale.set(1, dy, 1); dummy.updateMatrix(); lk.setMatrixAt(b++, dummy.matrix); } } }
      st.count = a; lk.count = b; st.userData.noPick = lk.userData.noPick = true; parent.add(st); parent.add(lk);
    };
    const chain = (parent, pts, r, color) => M.vtube(api, pts, r, api.mat(color, { roughness: 0.5 }), parent, { rs: 6 });
    const cyto = (parent) => { const m = api.mesh(new T.BoxGeometry(W, 5, Dp), api.mat(0xFFF3C4, { opacity: 0.5, roughness: 0.9, depthWrite: false }), [0, -2.5, 0], parent); m.renderOrder = 4; m.userData.noPick = true; };
    const lbl = (parent, t, p, off, c) => api.label(t, p, { parent, off, lead: true, color: c });
    // thước đứng: mỗi vạch 10 nm
    const ruler = (parent, topNm) => { const mm = api.mat(0xF8FAFC, { roughness: 0.6 }); api.mesh(new T.BoxGeometry(0.22, y(topNm), 0.22), mm, [W / 2 + 2.4, y(topNm) / 2, Dp / 2], parent); for (let n = 0; n <= topNm; n += 10) api.mesh(new T.BoxGeometry(1.4, 0.2, 0.22), mm, [W / 2 + 2.4, y(n), Dp / 2], parent); return lbl(parent, 'Thước: mỗi vạch 10 nm', [W / 2 + 2.4, y(topNm), Dp / 2], [1.5, 2.6, 0], '#0F172A'); };
    const gN = api.group(root), gP = api.group(root), LN = [], LP = [];
    // ----- Gram âm -----
    cyto(gN); membrane(gN, 0, 0xE8A33D, 0xE8A33D);
    pgNet(gN, 13, 4, 1);
    membrane(gN, 22, 0xC2410C, 0xE8A33D, 0xFBD38D);
    for (let i = 0; i < 26; i++) { const x = -W / 2 + 1 + rnd() * (W - 2), z = -Dp / 2 + 0.6 + rnd() * (Dp - 1.2), n = 7, pts = []; for (let k = 0; k <= n; k++) pts.push([x + Math.sin(k * 1.3 + i) * 0.5, y(29) + k * 0.95, z + Math.cos(k * 1.1 + i * 2) * 0.5]); chain(gN, pts, 0.2, 0xFB923C); }
    [[-9, 2.6], [6, -2.2], [12, 1.5]].forEach(p => { const m = api.mesh(new T.CylinderGeometry(0.28, 0.28, y(22 - 17) + 0.3, 6), api.mat(0x8B5CF6), [p[0], y(19.5), p[1]], gN); m.userData.noPick = true; });
    [[-3, 0.5], [10.5, -1.8]].forEach(p => { const pts = []; for (let k = 0; k <= 8; k++) pts.push(new T.Vector2(1.5 + 0.6 * Math.sin(k / 8 * Math.PI), -y(10) / 2 + k / 8 * y(10))); const m = api.mesh(new T.LatheGeometry(pts, 18), api.mat(0x38BDF8, { side: T.DoubleSide, roughness: 0.4 }), [p[0], y(25.5), p[1]], gN); m.userData.noPick = true; });
    M.blob(api, 1.9, api.mat(0x60A5FA, { roughness: 0.5 }), [-11, y(3.5), -1], gN, { detail: 2, k: 0.2, seed: 4, scale: [1, 1.5, 1] });
    LN.push(lbl(gN, 'Lipopolysaccharide (LPS): lipid A, lõi, chuỗi O', [-8, y(29) + 5.5, 1], [-8, 4.5, 0], '#9A3412'), lbl(gN, 'Màng ngoài: lớp kép lipid thứ hai', [-W / 2, y(25.5), Dp / 2], [-8, 2.6, 0], '#B45309'), lbl(gN, 'Protein kênh (porin)', [-3, y(30), 0.5], [5, 9, 0], '#0369A1'),
      lbl(gN, 'Lipoprotein nối màng ngoài với peptidoglycan', [-9, y(19.5), 2.6], [-12, 1.2, 0], '#6D28D9'), lbl(gN, 'Peptidoglycan: không quá khoảng 4 nm', [-W / 2, y(15), Dp / 2], [-8, -0.6, 0], '#166534'), lbl(gN, 'Khoang chu chất', [-W / 2 + 0.5, y(10), Dp / 2], [-8, -2.4, 0]),
      lbl(gN, 'Màng sinh chất: 5–10 nm', [-W / 2, y(3.5), Dp / 2], [-8, -3.6, 0], '#A16207'), lbl(gN, 'Tế bào chất', [-W / 2 + 4, -2.5, Dp / 2], [-7, -4.4, 0]), ruler(gN, 40));
    // ----- Gram dương -----
    cyto(gP); membrane(gP, 0, 0xE8A33D, 0xE8A33D);
    pgNet(gP, 9, 40, 9);
    for (let i = 0; i < 12; i++) { const x = -W / 2 + 1.5 + rnd() * (W - 3), z = -Dp / 2 + 0.8 + rnd() * (Dp - 1.6), y0 = i % 3 === 0 ? y(6) : y(9 + rnd() * 14), pts = [], n = 12; for (let k = 0; k <= n; k++) pts.push([x + Math.sin(k * 0.9 + i) * 0.7, y0 + k / n * (y(56) - y0), z + Math.cos(k * 0.8 + i * 2) * 0.6]); chain(gP, pts, 0.22, 0xEC4899); }
    M.blob(api, 1.9, api.mat(0x60A5FA, { roughness: 0.5 }), [8, y(3.5), 1], gP, { detail: 2, k: 0.2, seed: 6, scale: [1, 1.5, 1] });
    LP.push(lbl(gP, 'Teichoic acid: xuyên qua lớp peptidoglycan', [-7, y(55), 0], [-8, 3.5, 0], '#BE185D'), lbl(gP, 'Peptidoglycan nhiều lớp: 30–100 nm (vẽ 40 nm)', [-W / 2, y(29), Dp / 2], [-9, 1.2, 0], '#166534'), lbl(gP, 'Không có màng ngoài', [6, y(49.5), Dp / 2], [6, 5.5, 0], '#B91C1C'),
      lbl(gP, 'Màng sinh chất: 5–10 nm', [-W / 2, y(3.5), Dp / 2], [-8, -3.2, 0], '#A16207'), lbl(gP, 'Tế bào chất', [-W / 2 + 4, -2.5, Dp / 2], [-7, -4.4, 0]), ruler(gP, 50));
    let kind = kind0 || 'neg';
    const info = { neg: '<b>Gram âm</b> (ví dụ <i>E. coli</i>): lớp peptidoglycan <b>mỏng</b>, không quá khoảng 4 nm, nằm trong khoang chu chất giữa <b>hai màng</b>. Màng ngoài là một lớp kép lipid thứ hai, nối với peptidoglycan bằng lipoprotein; lá ngoài của nó chứa lipopolysaccharide (LPS) gồm lipid A, lõi polysaccharide và chuỗi O. Khi nhuộm Gram, tế bào bắt màu <b>hồng</b>.',
      pos: '<b>Gram dương</b> (ví dụ <i>Bacillus subtilis</i>): lớp peptidoglycan <b>dày</b>, gồm nhiều lớp, tổng cộng 30–100 nm, có teichoic acid cài vào. <b>Không có màng ngoài</b>. Khi nhuộm Gram, tế bào bắt màu <b>tím</b>.' };
    api.section('🧱 Thành tế bào, vẽ đúng bề dày');
    api.choices({ label: 'Kiểu thành tế bào', items: [{ t: 'Gram âm', v: 'neg' }, { t: 'Gram dương', v: 'pos' }], value: kind, onPick: v => { kind = v; upd(); } });
    const note = api.note('');
    api.note('Hai hình dùng <b>cùng một tỉ lệ</b> (thước bên phải: mỗi vạch 10 nm), nên em so được ngay: lớp peptidoglycan của vi khuẩn Gram dương dày gấp khoảng 10 lần của vi khuẩn Gram âm trong hình. Em sẽ tự nhuộm Gram ở bàn thí nghiệm của Lab Vi sinh vật học.');
    api.note('⚠️ Hình <b>minh hoạ</b>: bề rộng của khoang chu chất, chiều dài chuỗi O và teichoic acid, số lượng và hình dạng protein, cách đan của lưới peptidoglycan. Bề dày màng và peptidoglycan theo số đo trong nguồn.');
    K.source(api, 'OpenStax Microbiology, mục 3.3: thành Gram dương gồm nhiều lớp peptidoglycan dày 30–100 nm, có teichoic acid; thành Gram âm có peptidoglycan không quá khoảng 4 nm, khoang chu chất, màng ngoài nối với peptidoglycan bằng lipoprotein murein, lá ngoài có LPS (lipid A, lõi, chuỗi O). Bề dày màng 5–10 nm: OpenStax Biology 2e, mục 5.1. Màu nhuộm Gram của <i>E. coli</i> (hồng) và <i>B. subtilis</i> (tím): báo cáo thực hành nhuộm Gram lưu trong sổ nguồn của Nhà Láp.');
    K.legend(api, [[0xE8A33D, 'đầu phospholipid'], [0xC2410C, 'lipid A của LPS'], [0x4FA35A, 'sợi peptidoglycan'], [0xEC4899, 'teichoic acid'], [0x8B5CF6, 'lipoprotein'], [0x38BDF8, 'protein kênh']]);
    function upd() { gN.visible = kind === 'neg'; gP.visible = kind === 'pos'; LN.forEach(l => l.show(kind === 'neg')); LP.forEach(l => l.show(kind === 'pos')); note.set(info[kind]); }
    upd();
    api.data(() => ({ title: 'Thành tế bào Gram âm và Gram dương', sub: 'Theo OpenStax Microbiology, mục 3.3. Màu nhuộm Gram theo một báo cáo thực hành nhuộm Gram.', table: { head: ['Đặc điểm', 'Gram âm (E. coli)', 'Gram dương (Bacillus subtilis)'], rows: [['Lớp peptidoglycan', 'mỏng, không quá khoảng 4 nm', 'nhiều lớp, 30–100 nm'], ['Màng ngoài', 'có; lá ngoài chứa lipopolysaccharide', 'không có'], ['Khoang chu chất', 'có, giữa hai màng', 'không nêu'], ['Teichoic acid', 'không có', 'có, cài trong peptidoglycan'], ['Màu sau khi nhuộm Gram', 'hồng', 'tím']] } }));
  }

  // ---------- phân đôi: 1 đơn vị dựng = 0,1 µm ----------
  function tbm22fission(api) {
    const T = api.T, { R } = EC, L0 = EC.L, GEN = 20;   // GEN: thời gian thế hệ ngắn nhất của E. coli (phút), OpenStax Microbiology mục 9.1
    api.view({ pos: [0, 9, 40], target: [0, 0.5, 0], min: 12, max: 120 }); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    const g = api.group();
    // vỏ tế bào: lưới tự dựng, cập nhật theo tiến trình p (0 → 1)
    const NX = 64, NT = 28, pos = new Float32Array((NX + 1) * (NT + 1) * 3), idx = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const body = new T.Mesh(geo, api.mat(0xB5E07A, { opacity: 0.42, roughness: 0.4, depthWrite: false, side: T.DoubleSide, emissive: 0x24420E })); body.renderOrder = 6; body.userData.noPick = true; g.add(body);
    const shape = p => { const grow = sstep(0, 0.55, p), pinch = sstep(0.62, 1, p), Lt = L0 * (1 + grow), gap = sstep(0.93, 1, p) * 1.6; return { Lt, pinch, gap }; };
    const radius = (s, x) => { const ax = Math.abs(x), h = s.Lt / 2 - R, dx = Math.max(0, ax - h), rM = Math.sqrt(Math.max(0, R * R - dx * dx)), hD = Math.max(0, s.Lt / 4 - R), dd = Math.max(0, Math.abs(ax - s.Lt / 4) - hD), rD = Math.sqrt(Math.max(0, R * R - dd * dd)); return rM * (1 - s.pinch) + rD * s.pinch; };
    function setBody(s) { let k = 0; const H = NX / 2; for (let i = 0; i <= NX; i++) { const left = i < H, u = left ? -1 + i / (H - 1) : (i - H) / H, x = u * s.Lt / 2, r = radius(s, x); for (let j = 0; j <= NT; j++) { const a = j / NT * Math.PI * 2; pos[k++] = x + (left ? -s.gap : s.gap); pos[k++] = Math.cos(a) * r; pos[k++] = Math.sin(a) * r; } } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); }
    // nhiễm sắc thể: vẽ giản lược thành một vòng; bản sao mới mọc dần từ điểm khởi đầu theo hai chiều
    const tubeRing = (color, em) => { const grp = api.group(g), m = api.mesh(new T.TorusGeometry(1, 0.11, 8, 90), api.mat(color, { roughness: 0.4, emissive: em }), [0, 0, 0], grp); m.userData.noPick = true; return grp; };
    const old = tubeRing(0x2563EB, 0x0B1E55), neo = api.group(g); let neoMesh = null, neoF = -1;
    const dot = (c, r) => api.mesh(new T.SphereGeometry(r || 0.34, 14, 10), api.mat(c, { emissive: c, emissiveIntensity: 0.35 }), [0, 0, 0], g);
    const oriA = dot(0xEF4444), oriB = dot(0xEF4444), terA = dot(0x0F172A, 0.26), terB = dot(0x0F172A, 0.26);
    const zr = api.mesh(new T.TorusGeometry(1, 0.2, 8, 48), api.mat(0xF97316, { roughness: 0.4, emissive: 0x7C2D12 }), [0, 0, 0], g); zr.rotation.y = Math.PI / 2;
    // đám tế bào con của các thế hệ trước
    const crowd = new T.InstancedMesh(rodGeo(api, L0, R, 4, 10), api.mat(0x9CC56B, { roughness: 0.55 }), 255); crowd.count = 0; crowd.userData.noPick = true; g.add(crowd);
    const rnd = api.rand(12), spots = []; { let tries = 0; while (spots.length < 255 && tries++ < 20000) { const a = rnd() * 6.283, d = 50 + Math.sqrt(rnd()) * 150, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.8 - 90; if (z > -26 && Math.abs(x) < 75) continue; if (spots.some(s => (s[0] - x) ** 2 + (s[1] - z) ** 2 < 26 * 26 * 0.5)) continue; spots.push([x, z, rnd() * 3.14]); } }
    { const d = new T.Object3D(); spots.forEach((s, i) => { d.position.set(s[0], 0, s[1]); d.rotation.set(0, s[2], 0); d.updateMatrix(); crowd.setMatrixAt(i, d.matrix); }); crowd.instanceMatrix.needsUpdate = true; }
    const lb = (t, o, off, c) => api.label(t, o, { off, lead: true, color: c });
    const LB = { ori: lb('Điểm khởi đầu nhân đôi', oriA, [-2.6, 3.4, 0], '#B91C1C'), dna: lb('Nhiễm sắc thể: DNA vòng', old, [-3.5, -4.2, 0], '#1D4ED8'), neo: lb('Bản sao DNA mới', neo, [3.5, -4.2, 0], '#0E7490'), z: lb('Vòng Z (protein FtsZ)', zr, [0.5, 5.2, 0], '#C2410C'), sep: lb('Vách ngăn đang hình thành', zr, [3.4, -5, 0], '#166534') };
    const clock = pillBox(api);
    const STEPS = ['Tế bào lớn lên, tăng số lượng các thành phần.', 'DNA bắt đầu nhân đôi ở điểm khởi đầu, đi theo hai chiều tới điểm kết thúc.', 'Hai bản sao DNA về hai nửa của tế bào đang dài ra.', 'Protein FtsZ ráp thành vòng Z ở giữa tế bào, đánh dấu mặt phẳng chia.', 'Bộ máy phân chia xây vách ngăn peptidoglycan, tế bào thắt lại.', 'Hai tế bào con tách ra, mỗi tế bào có một bản sao DNA.'];
    let p = 0, gen = 0, run = false, ready = false;
    api.section('➗ Phân đôi ở vi khuẩn');
    api.button('▶ Chạy một lần phân đôi (tua nhanh)', () => { if (p >= 1) { next(); } run = true; });
    const sl = api.slider({ label: 'Tiến trình', min: 0, max: GEN, step: 0.1, value: 0, unit: 'phút', onInput: v => { p = v / GEN; run = false; upd(); } });
    api.button('⏭ Chia tiếp: thêm một thế hệ', () => { if (p < 1) p = 1; next(); run = true; });
    api.button('↺ Làm lại từ đầu', () => { p = 0; gen = 0; run = false; upd(); });
    const list = api.note(''), pop = api.note('');
    api.note('Vi khuẩn sinh sản bằng <b>phân đôi</b>: một tế bào lớn lên, nhân đôi DNA rồi chia thành hai tế bào con giống nhau. Không có thoi phân bào như ở tế bào nhân thực.');
    api.note(`Ở điều kiện phòng thí nghiệm tối ưu, <i>E. coli</i> có thể chia đôi sau mỗi <b>${GEN} phút</b>. Số tế bào sau n thế hệ: <b>N = N₀ × 2ⁿ</b>.`);
    api.note('⚠️ Hình <b>minh hoạ</b>: nhiễm sắc thể vẽ giản lược thành một vòng tròn; thời điểm của từng bước trong 20 phút; tế bào dài gấp đôi rồi mới chia; trong hình chỉ vẽ tối đa 255 tế bào của các thế hệ trước.');
    K.source(api, 'OpenStax Microbiology, mục 9.1: các bước phân đôi (nhân đôi DNA từ điểm khởi đầu gắn vào màng, đi hai chiều tới điểm kết thúc; FtsZ ráp thành vòng Z; divisome xây vách ngăn peptidoglycan; hai tế bào con tách ra); thời gian thế hệ của <i>E. coli</i> ngắn nhất 20 phút ở điều kiện phòng thí nghiệm tối ưu; công thức N = N₀ × 2ⁿ.');
    function next() { gen = Math.min(30, gen + 1); p = 0; }
    function upd() {
      if (!ready) return;
      const s = shape(p), rep = sstep(0.12, 0.5, p), seg = sstep(0.3, 0.62, p), dx = seg * s.Lt / 4 + s.gap, rr = 2.2;
      setBody(s);
      old.position.set(-dx, 0, 0); old.scale.set(rr * (1 + 0.5 * (1 - seg) * 0), rr, rr); old.children[0].rotation.set(0, 0, 0);
      // bản sao: cung tròn lớn dần từ đỉnh (điểm khởi đầu) theo hai chiều
      const f = Math.round(rep * 48) / 48;
      if (f !== neoF) { neoF = f; if (neoMesh) { neo.remove(neoMesh); neoMesh.geometry.dispose(); neoMesh = null; } if (f > 0.02) { neoMesh = new T.Mesh(new T.TorusGeometry(1, 0.11, 8, Math.max(6, Math.round(90 * f)), Math.PI * 2 * f), api.mat(0x22D3EE, { roughness: 0.4, emissive: 0x0E4A5A })); neoMesh.rotation.z = Math.PI / 2 - Math.PI * f; neoMesh.userData.noPick = true; neo.add(neoMesh); } }
      neo.position.set(dx + (1 - seg) * 0.28, 0, 0.3 * (1 - seg)); neo.scale.set(rr, rr, rr);
      oriA.position.set(-dx, rr, 0); oriB.position.set(neo.position.x, rr, neo.position.z); oriB.visible = rep > 0.03; terA.position.set(-dx, -rr, 0); terB.position.set(neo.position.x, -rr, neo.position.z); terB.visible = rep > 0.98;
      const zOn = sstep(0.5, 0.62, p), zrad = Math.max(0.05, radius(s, 0) - 0.22); zr.visible = zOn > 0.02 && p < 0.995; zr.scale.set(zrad, zrad, 1); zr.material.opacity = zOn;
      const st = p < 0.12 ? 0 : p < 0.3 ? 1 : p < 0.5 ? 2 : p < 0.62 ? 3 : p < 0.97 ? 4 : 5;
      LB.ori.show(st >= 1 && st <= 2); LB.dna.show(st <= 3); LB.neo.show(rep > 0.25 && st <= 3); LB.z.show(st === 3 || (st === 4 && p < 0.8)); LB.sep.show(st === 4 && p >= 0.72);
      list.set('<b>Các bước</b>' + STEPS.map((t, i) => `<div style="margin-top:4px;padding:3px 7px;border-radius:8px;${i === st ? 'background:#DCFCE7;font-weight:800;color:#14532D' : 'color:#475569'}">${i + 1}. ${t}</div>`).join(''));
      const N = Math.pow(2, gen), Nafter = N * (p >= 1 ? 2 : 1), mins = gen * GEN + p * GEN;
      crowd.count = Math.min(255, Math.max(0, N - 1));
      pop.set(M.th(`<div style="font-size:15px;line-height:1.5">Thế hệ thứ <b>${gen + (p >= 1 ? 1 : 0)}</b> · thời gian đã qua: <b>${minText(Math.round(mins * 10) / 10)}</b><br>Số tế bào: <b>${vn(Nafter, 0)}</b> (= 2<sup>${gen + (p >= 1 ? 1 : 0)}</sup>)</div>`));
      clock.set(`⏱ ${minText(Math.round(mins * 10) / 10)} · ${M.th(vn(Nafter, 0))} tế bào${run ? ' · tua nhanh ×100' : ''}`);
      if (Math.abs(sl.value - p * GEN) > 0.06) sl.set(Math.round(p * GEN * 10) / 10, true);
    }
    ready = true; upd();
    api.onFrame(dt => { if (!run) return; p = Math.min(1, p + dt / 12); if (p >= 1) { run = false; NL.audio.play('ting'); } upd(); });
    api.data(() => { const rows = [], pts = []; for (let n = 0; n <= 10; n++) { rows.push([n, n * GEN, M.th(vn(Math.pow(2, n), 0))]); pts.push([n * GEN, Math.pow(2, n)]); } return { title: 'Số tế bào E. coli theo thời gian (bắt đầu từ 1 tế bào)', sub: 'Số tính từ công thức N = N₀ × 2ⁿ với thời gian thế hệ 20 phút (ngắn nhất, ở điều kiện phòng thí nghiệm tối ưu; OpenStax Microbiology, mục 9.1).', table: { head: ['Thế hệ n', 'Thời gian (phút)', 'Số tế bào N'], rows },
      chart: { type: 'line', title: 'Một tế bào E. coli sau 200 phút', xMin: 0, xMax: 200, yMin: 0, yMax: 1100, xLabel: 'Thời gian (phút)', yLabel: 'Số tế bào', series: [{ name: 'N = 2ⁿ', color: '#16A34A', points: pts }] } }; });
  }

  reg('TBM22', { title: 'Tế bào nhân sơ (vi khuẩn)', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng', tabs: [{ t: 'Cấu tạo', v: 'cell' }, { t: 'Thành tế bào', v: 'wall' }, { t: 'Phân đôi', v: 'fission' }],
    build(api, tab) { if (tab === 'wall') tbm22wall(api); else if (tab === 'fission') tbm22fission(api); else tbm22cell(api); } });

  // =====================================================================================================
  // «ẢNH THẬT», «THỬ TÀI» và 10 CÂU ÔN TẬP của các mô hình Khu 2 (Phòng mô hình Lab Tế bào học).
  // ẢNH: lấy từ Wikimedia Commons, giấy phép mở, nhúng bằng link (không lưu trên máy chủ của Nhà Láp). Tên tệp, tác giả, giấy phép đọc ngày 01/01/2027 qua bản sao trang mô tả của tệp:
  //   - «SEM blood cells.jpg»: Bruce Wetzel và Harry Schaefer (National Cancer Institute), tháng 2/1982; phạm vi công cộng (tác phẩm của cơ quan chính phủ Mỹ); máu người bình thường dưới kính hiển vi điện tử quét.
  //   - «EscherichiaColi NIAID.jpg»: Rocky Mountain Laboratories, NIAID, NIH; phạm vi công cộng; E. coli nuôi cấy bám trên lamen, kính hiển vi điện tử quét.
  //   - «Gram stain 01.jpg»: Y tambe; CC BY-SA 3.0 (và GFDL); nhuộm Gram hỗn hợp Staphylococcus aureus ATCC 25923 (tím) và Escherichia coli ATCC 11775 (đỏ), phóng đại 1.000 lần.
  //   Cả ba ảnh đã xem bằng mắt lúc 19:22 ngày 01/01/2027 (tải qua đúng đường link mà web dùng): ảnh máu và ảnh E. coli là ảnh đen trắng; ảnh E. coli có dòng dữ liệu «X15.0K 2.00 µm»; ảnh nhuộm Gram có thước 10 µm.
  //   CÒN THIẾU (chưa tìm được ảnh có giấy phép mở đọc được trang mô tả): trứng ếch Xenopus laevis, tế bào biểu bì vảy hành có thước, khối thạch ngấm thuốc màu, lát cắt hiển vi điện tử truyền qua của E. coli.
  // CÂU ÔN TẬP: q câu hỏi; o bốn phương án; a vị trí đáp án đúng (0 = A); e lời giải thích; h gợi ý khi chọn sai. Chỉ hỏi điều mô hình cho thấy; nguồn của nội dung ghi ở đầu mã từng mô hình.
  // =====================================================================================================
  const PD = 'Phạm vi công cộng', SA3 = ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/deed.vi'];
  const P = (f, t, by, lic, n, x) => Object.assign({ f, t, by, lic: Array.isArray(lic) ? lic[0] : lic, lu: Array.isArray(lic) ? lic[1] : '', n }, x || {});
  const ECOLI_SEM = ['EscherichiaColi NIAID.jpg', 'Vi khuẩn <i>Escherichia coli</i> nuôi cấy, bám trên lamen, chụp bằng kính hiển vi điện tử quét', 'Rocky Mountain Laboratories, NIAID, NIH', PD];

  NL.PHOTOS = Object.assign(NL.PHOTOS || {}, {
    TBM21: [
      P('SEM blood cells.jpg', 'Máu người bình thường dưới kính hiển vi điện tử quét: hồng cầu, vài bạch cầu và nhiều tiểu cầu nhỏ (theo mô tả của trang ảnh)', 'Bruce Wetzel và Harry Schaefer, National Cancer Institute', PD,
        'Mô hình đang ở tế bào 3, hồng cầu. Trong ảnh, hồng cầu là những đĩa tròn lõm ở giữa; các tế bào xù xì là bạch cầu, các mảnh nhỏ là tiểu cầu. Em so hình lõm hai mặt trong ảnh với hình của mô hình.', { tab: 'size', sl: ['Tế bào', 3] }),
      P(ECOLI_SEM[0], ECOLI_SEM[1], ECOLI_SEM[2], ECOLI_SEM[3],
        'Mô hình đang ở tế bào 4, vi khuẩn <i>E. coli</i>. Mỗi que trong ảnh là một tế bào. Dòng chữ ở đáy ảnh do kính hiển vi ghi: phóng đại 15.\u2060000 lần, thước 2,00 µm. Em so chiều dài các que với thước đó.', { tab: 'size', sl: ['Tế bào', 4] })
    ],
    TBM22: [
      P(ECOLI_SEM[0], ECOLI_SEM[1], ECOLI_SEM[2], ECOLI_SEM[3],
        'Mô hình đang đóng kín để em so hình dạng bên ngoài: que ngắn, hai đầu tròn. Ảnh chụp bề mặt nên không thấy vùng nhân, ribosome như khi em bật «Cắt mở» ở mô hình. Trong ảnh này không thấy roi.', { tab: 'cell', off: ['Cắt mở', 'Đặt cạnh'] }),
      P('Gram stain 01.jpg', 'Tiêu bản nhuộm Gram một hỗn hợp vi khuẩn: tụ cầu <i>Staphylococcus aureus</i> (Gram dương, hình cầu, màu tím) và <i>Escherichia coli</i> (Gram âm, hình que, màu đỏ hồng); phóng đại 1.\u2060000 lần', 'Y tambe', SA3,
        'Hai màu trong ảnh ứng với hai kiểu thành tế bào của mô hình: cầu khuẩn tím là Gram dương, trực khuẩn đỏ hồng là Gram âm. Góc dưới bên phải ảnh có thước 10 µm. Em bấm «Gram âm» rồi «Gram dương» để so bề dày lớp peptidoglycan.', { tab: 'wall', pick: ['Gram âm'] })
    ]
  });

  NL.CHALLENGE = Object.assign(NL.CHALLENGE || {}, {
    TBM21: {
      spots: { tab: 'size', items: [['Trứng ếch', 'Tế bào lớn nhất trong bốn tế bào, mắt thường nhìn thấy'], ['Nửa cực động vật', 'Nửa sẫm màu của quả trứng'], ['Nửa cực thực vật', 'Nửa trắng nhạt của quả trứng'], ['Tế bào biểu bì vảy hành', 'Tế bào thực vật nằm cạnh quả trứng, dài 0,3 mm']] },
      steps: { t: 'Xếp bốn tế bào theo tỉ lệ S/V từ NHỎ tới LỚN', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ tế bào có S/V nhỏ nhất.', items: ['Trứng ếch (đường kính 1,2 mm)', 'Tế bào biểu bì vảy hành (dài 300 µm)', 'Hồng cầu người (đường kính 7–8 µm)', 'Vi khuẩn E. coli (dài 2 µm)'],
        done: 'Tế bào càng nhỏ thì S/V càng lớn: mỗi đơn vị thể tích có nhiều bề mặt hơn để trao đổi chất. Em xem con số ở nút «Số liệu» của tab «Kích thước thật».' }
    },
    TBM22: {
      spots: { tab: 'cell', items: [['Roi', 'Sợi dài giúp vi khuẩn bơi'], ['Lông', 'Nhiều sợi ngắn giúp vi khuẩn bám'], ['Pilus', 'Sợi dài hơn lông, số lượng ít hơn'], ['Màng ngoài', 'Lớp ngoài cùng của vỏ tế bào Gram âm'], ['Thành tế bào', 'Lớp peptidoglycan nằm giữa hai màng'], ['Màng sinh chất', 'Lớp màng bao quanh tế bào chất'],
        ['Ribosome', 'Hạt nhỏ, nơi tổng hợp protein'], ['Vùng nhân', 'Nơi chứa DNA vòng, không có màng bao'], ['Plasmid', 'Vòng DNA nhỏ nằm ngoài nhiễm sắc thể']] },
      steps: { t: 'Xếp các bước phân đôi của vi khuẩn theo thứ tự', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ bước đầu tiên.', items: ['Tế bào lớn lên', 'DNA nhân đôi từ điểm khởi đầu', 'Hai bản sao DNA về hai nửa tế bào', 'FtsZ ráp thành vòng Z ở giữa tế bào', 'Vách ngăn hình thành, tế bào thắt lại', 'Hai tế bào con tách ra'],
        done: 'Ở điều kiện tối ưu, E. coli làm xong cả sáu bước này trong khoảng 20 phút. Em xem lại ở tab «Phân đôi».' }
    }
  });

  NL.QUIZ = Object.assign(NL.QUIZ || {}, {
    TBM21: [
      { q: 'Trong bốn tế bào của mô hình, tế bào nào lớn nhất?', o: ['Hồng cầu người', 'Trứng ếch', 'Vi khuẩn E. coli', 'Tế bào biểu bì vảy hành'], a: 1,
        e: 'Trứng ếch Xenopus laevis có đường kính khoảng 1,2 mm, mắt thường nhìn thấy được. Tế bào biểu bì vảy hành dài khoảng 0,3 mm, hồng cầu 7–8 µm, còn E. coli chỉ dài khoảng 2 µm.', h: 'Em mở tab «Kích thước thật» và lùi ra tế bào đầu tiên.' },
      { q: 'Đường kính trung bình của hồng cầu người là khoảng bao nhiêu?', o: ['7–8 nm', '0,7–0,8 µm', '7–8 µm', '70–80 µm'], a: 2,
        e: 'Hồng cầu người là đĩa lõm hai mặt, đường kính trung bình khoảng 7–8 µm. Màng sinh chất chỉ dày 5–10 nm, tức là mỏng hơn đường kính hồng cầu khoảng 1.\u2060000 lần.', h: 'Em xem thẻ thông tin của tế bào 3 ở tab «Kích thước thật».' },
      { q: 'Một khối lập phương có cạnh 2 cm thì tỉ lệ S/V bằng bao nhiêu?', o: ['3', '6', '12', '24'], a: 0,
        e: 'S = 6 × 2² = 24 cm²; V = 2³ = 8 cm³; S/V = 24 ÷ 8 = 3. Cũng có thể tính nhanh: S/V = 6 ÷ a = 6 ÷ 2 = 3.', h: 'Em mở tab «S/V» và kéo cạnh về 2 cm.' },
      { q: 'Khi cạnh của khối lập phương tăng gấp đôi, thể tích của khối tăng gấp mấy lần?', o: ['2 lần', '4 lần', '6 lần', '8 lần'], a: 3,
        e: 'Thể tích V = a³. Cạnh gấp 2 thì thể tích gấp 2 × 2 × 2 = 8 lần. Diện tích bề mặt S = 6a² chỉ gấp 4 lần.', h: 'Em mở tab «S/V», so khối đang xem với khung của khối cạnh bằng một nửa.' },
      { q: 'Khi cạnh của khối lập phương tăng gấp đôi, tỉ lệ S/V thay đổi thế nào?', o: ['Tăng gấp đôi', 'Giảm còn một nửa', 'Không đổi', 'Giảm còn một phần tư'], a: 1,
        e: 'S/V = 6 ÷ a. Cạnh a gấp đôi thì S/V còn một nửa: diện tích chỉ tăng 4 lần trong khi thể tích tăng 8 lần.', h: 'Em mở tab «S/V» và đọc dòng so sánh với khối cạnh bằng một nửa.' },
      { q: 'Ngâm ba khối thạch cạnh 0,5 cm, 1 cm và 2 cm vào acid cùng lúc, khối nào mất màu hết trước?', o: ['Khối 0,5 cm', 'Khối 1 cm', 'Khối 2 cm', 'Cả ba cùng lúc'], a: 0,
        e: 'Acid ngấm vào cả ba khối nhanh như nhau. Tâm của khối 0,5 cm chỉ cách bề mặt 2,5 mm nên acid tới nơi sớm nhất; khối 2 cm có tâm cách bề mặt 10 mm.', h: 'Em mở tab «Ngấm» và bấm «Ngâm 5 phút».' },
      { q: 'Vì sao khối thạch màu hồng mất màu khi ngâm trong dung dịch HCl?', o: ['Vì thạch tan vào dung dịch acid', 'Vì acid ngấm vào làm chất chỉ thị đổi màu', 'Vì nước rửa trôi chất chỉ thị ra ngoài', 'Vì ánh sáng làm chất chỉ thị phai màu'], a: 1,
        e: 'Thạch được pha với NaOH loãng và phenolphthalein nên có màu hồng. Acid ngấm tới đâu thì trung hoà kiềm tới đó và phenolphthalein mất màu. Nhờ vậy ta nhìn thấy acid đã ngấm sâu bao nhiêu.', h: 'Em đọc ô «Vật thật» ở tab «Ngấm».' },
      { q: 'Cắt một khối thạch cạnh 2 cm thành 64 khối cạnh 0,5 cm thì đại lượng nào KHÔNG đổi?', o: ['Tổng diện tích bề mặt', 'Tỉ lệ S/V', 'Số khối thạch', 'Tổng thể tích'], a: 3,
        e: 'Tổng thể tích vẫn là 8 cm³. Mỗi nhát cắt tạo thêm mặt mới nên tổng diện tích tăng từ 24 lên 96 cm², tỉ lệ S/V tăng từ 3 lên 12.', h: 'Em mở tab «Cắt nhỏ» và chọn «64 khối 0,5 cm».' },
      { q: 'Trong bốn tế bào của mô hình, tế bào nào có tỉ lệ S/V lớn nhất?', o: ['Trứng ếch', 'Tế bào biểu bì vảy hành', 'Vi khuẩn E. coli', 'Hồng cầu người'], a: 2,
        e: 'Tế bào càng nhỏ thì S/V càng lớn. E. coli nhỏ nhất trong bốn tế bào nên có S/V lớn nhất; trứng ếch lớn nhất nên có S/V nhỏ nhất.', h: 'Em bấm «Số liệu» ở tab «Kích thước thật».' },
      { q: 'Hình đĩa lõm hai mặt giúp gì cho hồng cầu?', o: ['Tăng diện tích bề mặt so với thể tích', 'Chứa được nhân lớn hơn', 'Bơi nhanh hơn trong máu', 'Giảm lượng hemoglobin cần dùng'], a: 0,
        e: 'So với một khối cầu cùng đường kính, đĩa lõm hai mặt có diện tích bề mặt lớn hơn so với thể tích, nên O₂ và CO₂ trao đổi qua màng nhanh hơn. Hồng cầu trưởng thành không có nhân.', h: 'Em xem thẻ thông tin của tế bào 3 ở tab «Kích thước thật».' }
    ],
    TBM22: [
      { q: 'DNA của vi khuẩn E. coli nằm ở đâu trong tế bào?', o: ['Trong nhân có màng bao', 'Ở vùng nhân, không có màng bao', 'Trong ti thể', 'Trên màng ngoài'], a: 1,
        e: 'Tế bào nhân sơ không có nhân. DNA nằm trần trong tế bào chất, tập trung ở một vùng gọi là vùng nhân, không có màng bao quanh.', h: 'Em bật «Cắt mở» ở tab «Cấu tạo» và tìm sợi màu xanh dương.' },
      { q: 'Nhiễm sắc thể của vi khuẩn E. coli có dạng gì?', o: ['Nhiều sợi thẳng', 'Một sợi thẳng', 'Một vòng khép kín', 'Nhiều vòng nhỏ giống nhau'], a: 2,
        e: 'E. coli có một nhiễm sắc thể là một phân tử DNA vòng. Ở chủng K-12, vòng này dài 4.\u2060639.\u2060221 cặp base.', h: 'Em đọc ô «Số đo» ở tab «Cấu tạo».' },
      { q: 'Plasmid của vi khuẩn là gì?', o: ['Vòng DNA nhỏ nằm ngoài nhiễm sắc thể', 'Hạt tổng hợp protein trong tế bào chất', 'Sợi protein giúp vi khuẩn bơi', 'Lớp bọc ngoài cùng của tế bào'], a: 0,
        e: 'Plasmid là những vòng DNA nhỏ, sợi kép, nằm ngoài nhiễm sắc thể. Chúng thường mang gene có lợi cho vi khuẩn, ví dụ gene kháng kháng sinh.', h: 'Em tìm các vòng nhỏ màu hồng ở tab «Cấu tạo».' },
      { q: 'Ribosome của vi khuẩn thuộc loại nào?', o: ['80S', '60S', '40S', '70S'], a: 3,
        e: 'Ribosome của tế bào nhân sơ là loại 70S, gồm tiểu phần nhỏ 30S và tiểu phần lớn 50S. Ribosome trong tế bào chất của tế bào nhân thực là loại 80S.', h: 'Em đọc ô «Số đo» ở tab «Cấu tạo».' },
      { q: 'Ở vi khuẩn Gram âm, lớp peptidoglycan nằm ở đâu?', o: ['Bên ngoài màng ngoài', 'Bên trong màng sinh chất', 'Giữa màng sinh chất và màng ngoài', 'Trong vùng nhân'], a: 2,
        e: 'Vi khuẩn Gram âm có hai màng. Lớp peptidoglycan mỏng nằm trong khoang chu chất, giữa màng sinh chất ở trong và màng ngoài ở ngoài.', h: 'Em mở tab «Thành tế bào» và chọn «Gram âm».' },
      { q: 'So với vi khuẩn Gram âm, thành tế bào của vi khuẩn Gram dương khác ở điểm nào?', o: ['Có lớp peptidoglycan dày hơn nhiều', 'Có thêm một màng ngoài', 'Không có peptidoglycan', 'Có lipopolysaccharide ở mặt ngoài'], a: 0,
        e: 'Thành Gram dương gồm nhiều lớp peptidoglycan, dày 30–100 nm, còn ở Gram âm lớp này không quá khoảng 4 nm. Màng ngoài và lipopolysaccharide là đặc điểm của vi khuẩn Gram âm.', h: 'Em mở tab «Thành tế bào» và bấm lần lượt hai nút.' },
      { q: 'Cấu trúc nào giúp vi khuẩn E. coli bơi trong môi trường lỏng?', o: ['Lông (fimbriae)', 'Roi', 'Vỏ nhầy', 'Plasmid'], a: 1,
        e: 'Roi là sợi dài, quay được nhờ mô tơ ở thể gốc, đẩy vi khuẩn đi. Lông (fimbriae) ngắn và nhiều, giúp vi khuẩn bám vào bề mặt.', h: 'Em tìm các sợi dài nhất ở tab «Cấu tạo».' },
      { q: 'Protein nào ráp thành vòng ở giữa tế bào vi khuẩn khi tế bào sắp chia đôi?', o: ['Flagellin', 'Hemoglobin', 'Actin', 'FtsZ'], a: 3,
        e: 'FtsZ ráp thành vòng Z trên màng ở giữa tế bào, đánh dấu mặt phẳng chia. Flagellin là protein của sợi roi.', h: 'Em mở tab «Phân đôi» và xem bước 4.' },
      { q: 'Một tế bào E. coli chia đôi sau mỗi 20 phút. Sau 1 giờ, từ 1 tế bào ban đầu có bao nhiêu tế bào?', o: ['3', '6', '8', '16'], a: 2,
        e: '1 giờ = 60 phút = 3 thế hệ. Số tế bào N = N₀ × 2ⁿ = 1 × 2³ = 8.', h: 'Em mở tab «Phân đôi» và bấm «Chia tiếp» ba lần.' },
      { q: 'Cấu trúc nào KHÔNG có ở tế bào vi khuẩn E. coli?', o: ['Ribosome', 'Màng sinh chất', 'Thành tế bào', 'Nhân có màng bao'], a: 3,
        e: 'Vi khuẩn là tế bào nhân sơ: không có nhân và không có bào quan có màng. Chúng vẫn có ribosome, màng sinh chất và thành tế bào.', h: 'Em xem bảng ở nút «Số liệu» của tab «Cấu tạo».' }
    ]
  });
})();
