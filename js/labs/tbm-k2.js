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
  const reg = (id, def) => { const b = def.build; def.build = function (api, tab) { ['.m3d-title', '.m3d-tabs'].forEach(q => { const e = api.el.querySelector(q); if (e) api.keepOut(e); }); return b.call(def, api, tab); }; M.register(id, def); };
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
      { ic: '🧅', n: 'Tế bào biểu bì vảy hành', html: card('🧅', 'Tế bào biểu bì vảy hành', [['Là gì', 'một tế bào thực vật của lớp biểu bì mặt trong vảy hành, có thành tế bào, không bào trung tâm lớn, nhân nằm sát mép.'], ['Kích thước', 'trong mô hình dài 300 µm, rộng 70 µm (số minh hoạ; diện tích 21.\u2060000 µm², nằm trong khoảng 17.\u2060500–26.\u2060800 µm² đo được ở ba vảy ngoài).'], ['So với hồng cầu', `dài gấp ${rr(S21.onion[0], S21.rbc)} lần đường kính hồng cầu.`], ['S/V', `khoảng ${x(sv.onion, 3)} µm²/µm³.`]]) },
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
      ['Hồng cầu người', 'nhân thực (mất nhân khi trưởng thành)', 'đường kính 7,5 µm', x(sv.rbc, 1), 'OpenStax A&P 18.\u20603 (7–8 µm); hình lõm là minh hoạ'],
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
    const lAcid = api.label('Dung dịch HCl 0,1 M', [-2.6, 2.3, 1.4], { parent: tray, off: [1.3, 1.1, 0], lead: true, color: '#0369A1' });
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
    api.note('<b>Số đo:</b> bộ gene của <i>E. coli</i> K-12 là một phân tử DNA vòng dài 4.\u2060639.\u2060221 cặp base, mang 4.\u2060288 gene mã hoá protein. Plasmid là các vòng DNA nhỏ nằm ngoài nhiễm sắc thể, thường mang gene có lợi như gene kháng kháng sinh. Ribosome của vi khuẩn là loại 70S (gồm tiểu phần 30S và 50S).'.replace(/(\d)\.(\d{3})/g, '$1.\u2060$2'));
    api.note('⚠️ Hình <b>minh hoạ</b>: đường kính tế bào (vẽ 0,7 µm, trong khoảng 0,25–1,0 µm); số và chiều dài của roi, lông, pilus; số ribosome và số plasmid; kích thước plasmid; sợi DNA vẽ ngắn và to hơn thật rất nhiều; ba lớp vỏ vẽ dày và cách xa nhau hơn thật; màu sắc.');
    K.source(api, 'OpenStax Microbiology, mục 3.3: vùng nhân, nhiễm sắc thể vòng không màng bao, plasmid, ribosome 70S, thành tế bào Gram âm (peptidoglycan mỏng, khoang chu chất, màng ngoài), vỏ nhầy, lông, pilus, roi chu mao ở <i>E. coli</i>. Bộ gene: Blattner và cs. 1997, Science 277:1453–1462. Kích thước <i>E. coli</i>: Wikipedia tiếng Anh. Tế bào gan chuột: Weibel và cs. 1969, J Cell Biol 42:68–91 (thể tích 4.940 µm³ → khối cầu đường kính 21,1 µm; nhân 7,93 µm).');
    K.legend(api, [[0xD9893B, 'màng ngoài'], [0x5FA363, 'peptidoglycan'], [0xF4D35E, 'màng sinh chất'], [0xB5651D, 'ribosome'], [0x3B82F6, 'DNA vùng nhân'], [0xF43F8E, 'plasmid']]);
    upd();
    api.data(() => ({ title: 'Vi khuẩn E. coli: các thành phần', sub: 'Cột «Có ở» theo OpenStax Microbiology, mục 3.\u20603. Con số nào không ghi nguồn là minh hoạ.', table: { head: ['Thành phần', 'Đặc điểm', 'Có ở'], rows: [
      ['Vùng nhân', 'một nhiễm sắc thể DNA vòng, không có màng bao; ở E. coli K-12 dài 4.\u2060639.\u2060221 cặp base (Blattner và cs. 1997)', 'mọi tế bào nhân sơ'], ['Plasmid', 'vòng DNA nhỏ, sợi kép, nằm ngoài nhiễm sắc thể', 'nhiều vi khuẩn'], ['Ribosome', 'loại 70S (30S + 50S), nằm trong tế bào chất', 'mọi tế bào nhân sơ'],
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
    api.data(() => ({ title: 'Thành tế bào Gram âm và Gram dương', sub: 'Theo OpenStax Microbiology, mục 3.\u20603. Màu nhuộm Gram theo một báo cáo thực hành nhuộm Gram.', table: { head: ['Đặc điểm', 'Gram âm (E. coli)', 'Gram dương (Bacillus subtilis)'], rows: [['Lớp peptidoglycan', 'mỏng, không quá khoảng 4 nm', 'nhiều lớp, 30–100 nm'], ['Màng ngoài', 'có; lá ngoài chứa lipopolysaccharide', 'không có'], ['Khoang chu chất', 'có, giữa hai màng', 'không nêu'], ['Teichoic acid', 'không có', 'có, cài trong peptidoglycan'], ['Màu sau khi nhuộm Gram', 'hồng', 'tím']] } }));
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
    api.data(() => { const rows = [], pts = []; for (let n = 0; n <= 10; n++) { rows.push([n, n * GEN, M.th(vn(Math.pow(2, n), 0))]); pts.push([n * GEN, Math.pow(2, n)]); } return { title: 'Số tế bào E. coli theo thời gian (bắt đầu từ 1 tế bào)', sub: 'Số tính từ công thức N = N₀ × 2ⁿ với thời gian thế hệ 20 phút (ngắn nhất, ở điều kiện phòng thí nghiệm tối ưu; OpenStax Microbiology, mục 9.\u20601).', table: { head: ['Thế hệ n', 'Thời gian (phút)', 'Số tế bào N'], rows },
      chart: { type: 'line', title: 'Một tế bào E. coli sau 200 phút', xMin: 0, xMax: 200, yMin: 0, yMax: 1100, xLabel: 'Thời gian (phút)', yLabel: 'Số tế bào', series: [{ name: 'N = 2ⁿ', color: '#16A34A', points: pts }] } }; });
  }

  reg('TBM22', { title: 'Tế bào nhân sơ (vi khuẩn)', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng', tabs: [{ t: 'Cấu tạo', v: 'cell' }, { t: 'Thành tế bào', v: 'wall' }, { t: 'Phân đôi', v: 'fission' }],
    build(api, tab) { if (tab === 'wall') tbm22wall(api); else if (tab === 'fission') tbm22fission(api); else tbm22cell(api); } });

  // ====================================================================================================
  // TBM23 · 2.3 Tế bào nhân thực (động vật và thực vật) và các bào quan. 1 đơn vị dựng = 1 µm.
  // Nguồn số đo:
  //   Tế bào gan chuột: Weibel, Stäubli, Gnägi & Hess 1969, J Cell Biol 42:68–91 (đọc toàn văn): thể tích 4.940 µm³ (tính cho một nhân); nhân đường kính trung bình 7,93 µm, thể tích 277–299 µm³;
  //     1.665 ti thể, chiếm 22% thể tích tế bào, mỗi ti thể trung bình 0,65 µm³, coi như hình trụ đường kính 0,6 µm; khoảng 370 peroxisome, chiếm khoảng 1,5% tế bào chất; lysosome dưới 1%;
  //     các túi lưới nội chất (kể cả Golgi) khoảng 16% tế bào chất; màng lưới nội chất 63.000 µm² mỗi tế bào, gắn 12,7 triệu ribosome.
  //   Tế bào thịt lá: Winter, Robinson & Heldt 1993, Planta 191:180–190 (lúa mạch; đọc tóm tắt): thể tích trung bình 31,3 pL; không bào 23 pL (73%); lục lạp 4,6 pL; bào tương 2,06 pL; ti thể 0,34 pL; nhân 107 fL.
  //     Số lục lạp: Pyke & Leech 1994, Plant Physiol 104:201–207 (Arabidopsis kiểu dại; đọc tóm tắt): 121 lục lạp mỗi tế bào thịt lá.
  //   Cấu tạo, chức năng bào quan và đường đi của protein tiết: OpenStax Biology 2e, mục 4.3 và 4.4 (đọc lại 01/01/2027).
  // Hình minh hoạ (không có số đo): hình dạng hai tế bào, cách xếp lưới nội chất và Golgi, số lỗ nhân, số và cỡ ribosome, số lysosome, cỡ trung thể và hạch nhân, bề dày thành tế bào.
  // ====================================================================================================
  const HEP = { V: 4940, nucD: 7.93, nucV: 299, mito: 1665, mitoR: 0.3, mitoV: 0.65, perox: 370 };
  const LEAF = { V: 31300, vacV: 23000, chlV: 4600, chl: 121, nucV: 107, mitoV: 340, R: 13 };
  const ORG = { nuc: 0x7E5CC7, rer: 0x5B8DEF, ser: 0x2FB8AE, gol: 0xF2B632, mit: 0xC8452C, per: 0xA8D65C, lys: 0xD946A8, cen: 0x22D3EE, chl: 0x3FA34D, vac: 0x9FD8F0, wall: 0x9CBF5A };
  const capsuleVolH = (V, r) => (V - 4 / 3 * Math.PI * r * r * r) / (Math.PI * r * r);   // chiều dài phần trụ của một «que hai đầu tròn» có thể tích V và bán kính r
  function superGeo(api, a, n, seg) { const T = api.T, s0 = seg || 56, g = new T.SphereGeometry(1, s0, Math.round(s0 * 0.75)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = a / Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n) + Math.pow(Math.abs(z), n), 1 / n); p.setXYZ(i, x * s, y * s, z * s); } g.computeVertexNormals(); return g; }
  const inSuper = (a, n, x, y, z) => a > 0 && Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n) + Math.pow(Math.abs(z), n) < Math.pow(a, n);
  const instRand = (api, geo, material, list, parent) => {   // list: [[x, y, z, sx, sy, sz, quaternion?]]
    const T = api.T, im = new T.InstancedMesh(geo, material, Math.max(1, list.length)), d = new T.Object3D(); im.count = list.length;
    list.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); if (p[6]) d.quaternion.copy(p[6]); else d.quaternion.identity(); d.scale.set(p[3] || 1, p[4] || p[3] || 1, p[5] || p[3] || 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.instanceMatrix.needsUpdate = true; im.userData.noPick = true; im.frustumCulled = false; (parent || api.root).add(im); return im; };
  const near3 = (list, t) => list.reduce((b, p) => (p[0] - t[0]) ** 2 + (p[1] - t[1]) ** 2 + (p[2] - t[2]) ** 2 < (b[0] - t[0]) ** 2 + (b[1] - t[1]) ** 2 + (b[2] - t[2]) ** 2 ? p : b, list[0]);
  // lưới ô để các bào quan rải ngẫu nhiên không chồng tâm lên nhau
  function packer(cell) {
    const Hm = new Map(), f = v => Math.floor(v / cell);
    return { ok(x, y, z, d) { const cx = f(x), cy = f(y), cz = f(z); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const a = Hm.get((cx + i) + ',' + (cy + j) + ',' + (cz + k)); if (a) for (const q of a) { const dd = d + q[3]; if ((q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2 < dd * dd) return false; } } return true; },
      add(x, y, z, r) { const key = f(x) + ',' + f(y) + ',' + f(z); if (!Hm.has(key)) Hm.set(key, []); Hm.get(key).push([x, y, z, r]); } };
  }
  // một túi dẹt của Golgi: đĩa dẹt có bề dày, mép hơi phồng, cong về phía mặt trans (+y)
  function cisternaGeo(api, r, t, bend, seg) {
    const T = api.T, g = new T.SphereGeometry(1, seg || 26, 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.min(1, x * x + z * z), prof = Math.pow(Math.max(0, 1 - q), 0.25) * (0.5 + 1.1 * q * q); p.setXYZ(i, x * r, Math.sign(y) * t * prof + bend * q, z * r); }
    g.computeVertexNormals(); return g;
  }
  // chồng túi dẹt của bộ máy Golgi, trục dọc theo dir: mặt cis ở phía gốc của dir (gần lưới nội chất), mặt trans ở phía ngọn; kèm các túi nhỏ ở hai phía
  function golgiStack(api, parent, c, dir, o = {}) {
    const T = api.T, g = api.group(parent, c), n = o.n || 5, R0 = o.r || 1.6, sp = o.sp || 0.3, geos = [], bend = R0 * 0.22, y0 = i => (i - (n - 1) / 2) * sp - bend * 0.5;
    g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...dir).normalize());
    for (let i = 0; i < n; i++) { const gg = cisternaGeo(api, R0 * (1 - 0.05 * i), sp * 0.3, bend, o.seg); gg.translate(0, y0(i), 0); geos.push(gg); }
    api.mesh(M.mergeGeos(api, geos), api.mat(o.color || ORG.gol, { roughness: 0.45, side: T.DoubleSide, forceSinglePass: true }), [0, 0, 0], g).userData.noPick = true;
    const ves = [], rnd = api.rand(o.seed || 3), nv = o.nv == null ? 12 : o.nv, zmax = o.zmax == null ? 9 : o.zmax;
    for (let i = 0; i < nv; i++) { const cis = i < nv / 2, a = rnd() * 6.283, rr = R0 * (cis ? 0.15 + 0.7 * rnd() : 0.45 + 0.75 * rnd()); ves.push([Math.cos(a) * rr, cis ? y0(0) - 0.32 - rnd() * 0.5 : y0(n - 1) + bend * 0.7 + 0.3 + rnd() * 0.6, Math.min(zmax, Math.sin(a) * rr), 0.17 + rnd() * 0.07]); }
    if (ves.length) instRand(api, new T.SphereGeometry(1, 10, 8), api.mat(o.vcolor || 0xF8D873, { roughness: 0.45, side: T.DoubleSide, forceSinglePass: true }), ves, g);
    return { g, ves, y0, bend, n, sp, R0 };
  }
  // hình «sân vận động» (mặt cắt dọc của que hai đầu tròn), trục dài theo y
  const stadiumPts = (R, H, x0, nArc, step) => { const pts = [], na = nArc || 28, st = step || 0.6, ns = Math.max(2, Math.round(H / st)); for (let i = 0; i <= na; i++) { const a = Math.PI * i / na; pts.push([x0 + R * Math.cos(a), H / 2 + R * Math.sin(a)]); } for (let i = 1; i < ns; i++) pts.push([x0 - R, H / 2 - H * i / ns]); for (let i = 0; i <= na; i++) { const a = Math.PI + Math.PI * i / na; pts.push([x0 + R * Math.cos(a), -H / 2 + R * Math.sin(a)]); } for (let i = 1; i < ns; i++) pts.push([x0 + R, -H / 2 + H * i / ns]); return pts; };
  const shapeOf = (T, pts, hole) => { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); if (hole) s.holes.push(new T.Path(hole.map(p => new T.Vector2(p[0], p[1])))); return s; };
  // que hai đầu tròn có nhiều khoanh dọc thân (để còn nắn lõm được)
  function capsuleLathe(T, R, H, capSeg, lenSeg, radSeg) { const pts = []; for (let i = 0; i <= capSeg; i++) { const a = -Math.PI / 2 + (Math.PI / 2) * i / capSeg; pts.push(new T.Vector2(Math.max(1e-4, R * Math.cos(a)), -H / 2 + R * Math.sin(a))); } for (let i = 1; i < lenSeg; i++) pts.push(new T.Vector2(R, -H / 2 + H * i / lenSeg)); for (let i = 0; i <= capSeg; i++) { const a = (Math.PI / 2) * i / capSeg; pts.push(new T.Vector2(Math.max(1e-4, R * Math.cos(a)), H / 2 + R * Math.sin(a))); } return new T.LatheGeometry(pts, radSeg); }

  // ---------- tế bào gan chuột (nửa phía sau mặt cắt z = 0) ----------
  function buildHep(api, parent, o = {}) {
    const T = api.T, g = api.group(parent), G = {}, rnd = api.rand(o.seed || 5), k = o.k || 1, A = Math.cbrt(HEP.V / 6.482), NUC = [-1.2, 0.5, 0], NR = HEP.nucD / 2, up = new T.Vector3(0, 1, 0), zAx = new T.Vector3(0, 0, 1);
    const rv = () => new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5), W = p => [NUC[0] + p[0], NUC[1] + p[1], NUC[2] + p[2]];
    // 1. màng sinh chất: khối hộp bo tròn (hình minh hoạ) có thể tích 4.940 µm³
    G.pm = api.group(g); api.mesh(superGeo(api, A, 4, 60), api.mat(0xEFA58F, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.62 }), [0, 0, 0], G.pm).userData.noPick = true;
    // 2. nhân: hai lớp màng, lỗ nhân, chất nhiễm sắc, hạch nhân
    G.nuc = api.group(g, NUC);
    api.mesh(new T.SphereGeometry(NR, 48, 36), api.mat(ORG.nuc, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.5 }), [0, 0, 0], G.nuc).userData.noPick = true;
    api.mesh(new T.SphereGeometry(NR - 0.16, 40, 30), api.mat(0xCDBDF0, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.7 }), [0, 0, 0], G.nuc).userData.noPick = true;
    const pores = []; { let guard = 0; while (pores.length < Math.round(60 * k) && guard++ < 6000) { const u = rnd() * 2 - 1, a = rnd() * 6.283, s = Math.sqrt(1 - u * u), n = new T.Vector3(s * Math.cos(a), u, s * Math.sin(a)); if (n.z > -0.1) continue; const q = [n.x * (NR - 0.08), n.y * (NR - 0.08), n.z * (NR - 0.08)]; if (pores.some(e => (e[0] - q[0]) ** 2 + (e[1] - q[1]) ** 2 + (e[2] - q[2]) ** 2 < 0.42)) continue; pores.push([q[0], q[1], q[2], 1, 1, 1, new T.Quaternion().setFromUnitVectors(zAx, n)]); } }
    instRand(api, new T.TorusGeometry(0.17, 0.085, 5, 10), api.mat(0x2E1F66, { roughness: 0.5 }), pores, G.nuc);
    { const tmp = new T.Group(), chrM = api.mat(0x6A4FB5, { roughness: 0.85 }); for (let i = 0; i < 10; i++) { let n; do { const u = rnd() * 2 - 1, a = rnd() * 6.283, s = Math.sqrt(1 - u * u); n = [s * Math.cos(a), u, s * Math.sin(a)]; } while (n[2] > -0.45); const rb = 0.45 + rnd() * 0.35, rr = NR - 0.16 - rb * 0.6; M.blob(api, rb, chrM, [n[0] * rr, n[1] * rr, n[2] * rr], tmp, { detail: 2, k: 0.3, seed: 40 + i }); } M.bake(api, tmp, G.nuc); }
    const NUCL = [0.8, 0.5, -1.35]; api.mesh(new T.SphereGeometry(1.0, 24, 18), api.mat(0x2E1F66, { roughness: 0.6 }), NUCL, G.nuc).userData.noPick = true;
    // 3. lưới nội chất hạt: các túi dẹt (hai lớp màng, giữa là lòng túi) xếp lớp quanh nhân về phía bên phải, mặt ngoài bám ribosome
    G.rer = api.group(g, NUC); const NLy = 6, PH0 = 0.62 * Math.PI, PH1 = 0.76 * Math.PI, TH0 = 0.27 * Math.PI, TH1 = 0.46 * Math.PI, LUM = 0.07, rerR = i => NR + 0.55 + i * 0.46, rg = [], ribs = [], ribOut = [];
    const sph = (r, ph, th) => [-r * Math.cos(ph) * Math.sin(th), r * Math.cos(th), r * Math.sin(ph) * Math.sin(th)];   // toạ độ tính từ tâm nhân
    for (let i = 0; i < NLy; i++) { const t0 = TH0 + i * 0.012, tl = TH1 - i * 0.024; rg.push(new T.SphereGeometry(rerR(i) - LUM, 32, 12, PH0, PH1, t0, tl), new T.SphereGeometry(rerR(i) + LUM, 32, 12, PH0, PH1, t0, tl));
      const nd = Math.round(200 * k); for (let q = 0; q < nd; q++) { const sg = rnd() < 0.5 ? 1 : -1, p = sph(rerR(i) + sg * (LUM + 0.07), PH0 + rnd() * PH1, t0 + rnd() * tl); if (p[2] < -0.09) { ribs.push([p[0], p[1], p[2], 1]); if (i === NLy - 1 && sg > 0) ribOut.push(p); } } }
    api.mesh(M.mergeGeos(api, rg), api.mat(ORG.rer, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.55 }), [0, 0, 0], G.rer).userData.noPick = true;
    G.rib = api.group(g, NUC); instRand(api, new T.IcosahedronGeometry(0.075, 0), api.mat(0x1E3A8A, { roughness: 0.6, flatShading: true }), ribs, G.rib);
    // 4. lưới nội chất trơn: mạng ống ở góc dưới bên trái
    G.ser = api.group(g); const SERC = [-4.7, -5.0, -2.3]; { const tmp = new T.Group(), serM = api.mat(ORG.ser, { roughness: 0.5 });
      for (let i = 0; i < Math.round(18 * k) + 4; i++) { const pts = []; let p = new T.Vector3((rnd() - 0.5) * 3.2, (rnd() - 0.5) * 3.2, (rnd() - 0.5) * 2.6), d = rv().normalize(); for (let s = 0; s < 6; s++) { pts.push([SERC[0] + p.x, SERC[1] + p.y, Math.min(-0.16, SERC[2] + p.z)]); d.add(rv().multiplyScalar(0.9)).normalize(); p = p.clone().addScaledVector(d, 0.9); if (p.length() > 2.4) p.multiplyScalar(2.4 / p.length()); } M.vtube(api, pts, 0.1, serM, tmp, { rs: 5 }); }
      M.bake(api, tmp, G.ser); }
    // 5. bộ máy Golgi: trục chồng túi nằm trong mặt phẳng hình, mặt cis quay về lưới nội chất
    const GC = [6.6, 5.0, -1.0], gdv = new T.Vector3(GC[0] - NUC[0], GC[1] - NUC[1], 0).normalize(), gd = [gdv.x, gdv.y, 0]; G.gol = api.group(g);
    const gol = golgiStack(api, G.gol, GC, gd, { r: 1.6, seed: 9, nv: Math.round(12 * k) + 2, zmax: 0.7 }), gq = new T.Quaternion().setFromUnitVectors(up, gdv), gp = v => { const q = new T.Vector3(...v).applyQuaternion(gq); return [GC[0] + q.x, GC[1] + q.y, GC[2] + q.z]; };
    // 6. trung thể: hai trung tử vuông góc, nằm gần nhân
    const CEN = [0.6, 5.9, -1.1]; G.cen = api.group(g, CEN); { const cm = api.mat(ORG.cen, { roughness: 0.4 }), cg = new T.CylinderGeometry(0.13, 0.13, 0.5, 10), a = api.mesh(cg, cm, [0, 0, 0], G.cen), b = api.mesh(cg, cm, [0.42, 0.05, 0], G.cen); b.rotation.z = Math.PI / 2; a.userData.noPick = b.userData.noPick = true; }
    // 7. lysosome, peroxisome, ti thể: rải trong tế bào chất, tránh nhân và các bào quan lớn; không cái nào bị mặt cắt xén
    const PK = packer(1.3), zone = (x, y, z, pad) => {
      if (!inSuper(A - 0.5 - pad, 4, x, y, z)) return false;
      const dx = x - NUC[0], dy = y - NUC[1], dz = z - NUC[2], dn = Math.hypot(dx, dy, dz); if (dn < NR + 0.3 + pad) return false;
      if (dn < rerR(NLy - 1) + 0.3 + pad && Math.abs(dy) < dn * 0.75 && Math.atan2(-dz, dx) < 0.38 * Math.PI + 0.12) return false;
      if (Math.hypot(x - GC[0], y - GC[1], z - GC[2]) < 2.4 + pad) return false;
      if (Math.hypot(x - SERC[0], y - SERC[1], z - SERC[2]) < 2.6 + pad) return false;
      if (Math.hypot(x - CEN[0], y - CEN[1], z - CEN[2]) < 0.75 + pad) return false;
      return true; };
    const scatter = (n, pad, rad, zmax, seeds) => { const out = []; (seeds || []).forEach(s => { if (out.length < n && zone(s[0], s[1], s[2], 0) && PK.ok(s[0], s[1], s[2], rad)) { PK.add(s[0], s[1], s[2], rad); out.push(s); } });
      let guard = 0; while (out.length < n && guard++ < n * 700) { const x = (rnd() * 2 - 1) * A, y = (rnd() * 2 - 1) * A, z = zmax - rnd() * (A + zmax); if (!zone(x, y, z, pad) || !PK.ok(x, y, z, rad)) continue; PK.add(x, y, z, rad); out.push([x, y, z]); } return out; };
    const lys = scatter(Math.round(20 * k) + 3, 0.1, 0.36, -0.45, [[2.2, -6.8, -0.62], [-6.4, -1.6, -0.7], [5.6, -3.4, -0.62]]);
    const per = scatter(Math.round(HEP.perox / 2 * k), 0.1, 0.38, -0.47, [[-6.6, 2.4, -0.62]]);
    const mit = scatter(Math.round(HEP.mito / 2 * k), 0.75, 0.42, -0.38, [[5.7, -5.7, -0.7]]);
    const mh = capsuleVolH(HEP.mitoV, HEP.mitoR);   // phần trụ dài 1,9 µm: ti thể dài 2,5 µm, rộng 0,6 µm, thể tích 0,65 µm³
    const mq = p => { const r = new T.Vector3(p[0] - NUC[0], p[1] - NUC[1], p[2] - NUC[2]); let ax;
      if (r.length() < NR + 1.9) ax = p[2] > -1.4 ? new T.Vector3().crossVectors(r, zAx) : new T.Vector3().crossVectors(r, rv());
      else if (p[2] > -1.4) { const t = rnd() * Math.PI; ax = new T.Vector3(Math.cos(t), Math.sin(t), 0); } else ax = rv();
      if (ax.lengthSq() < 1e-6) ax.set(1, 0, 0); return new T.Quaternion().setFromUnitVectors(up, ax.normalize()); };
    G.lys = api.group(g); instRand(api, new T.IcosahedronGeometry(0.34, 1), api.mat(ORG.lys, { roughness: 0.5 }), lys.map(p => [p[0], p[1], p[2], 1]), G.lys);
    G.per = api.group(g); instRand(api, new T.IcosahedronGeometry(0.36, 1), api.mat(ORG.per, { roughness: 0.5 }), per.map(p => [p[0], p[1], p[2], 1]), G.per);
    G.mit = api.group(g); instRand(api, new T.CapsuleGeometry(HEP.mitoR, mh, 2, 6), api.mat(ORG.mit, { roughness: 0.5 }), mit.map(p => [p[0], p[1], p[2], 1, 1, 1, mq(p)]), G.mit);
    // các điểm mốc cho nhãn và cho «đường đi của protein tiết» (toạ độ trong nhóm g)
    const LAST = NLy - 1, t5 = TH0 + LAST * 0.012, thG = Math.acos(gdv.y), thR = Math.max(t5 + 0.08, Math.min(t5 + TH1 - LAST * 0.024 - 0.08, thG + 0.3));
    const ribP = ribOut.length ? near3(ribOut, sph(rerR(LAST) + LUM + 0.07, 1.012 * Math.PI, thR)) : sph(rerR(LAST) + LUM + 0.07, 1.012 * Math.PI, thR), thP = Math.acos(Math.max(-1, Math.min(1, ribP[1] / Math.hypot(ribP[0], ribP[1], ribP[2]))));
    const edge = th => [NUC[0] + rerR(LAST) * Math.sin(th), NUC[1] + rerR(LAST) * Math.cos(th), 0.1];   // điểm trên mép cắt của túi lưới nội chất ngoài cùng
    let tx = 0; while (inSuper(A, 4, GC[0] + gd[0] * tx, GC[1] + gd[1] * tx, 0) && tx < 14) tx += 0.02;
    const yCis = gol.y0(0) + gol.bend * 0.45, yTr = gol.y0(gol.n - 1) + gol.bend * 0.45, ZC = 1.1, along = t => [GC[0] + gd[0] * t, GC[1] + gd[1] * t, 0.1];
    const vesNear = gol.ves.filter(v => v[1] < 0 && v[2] > 0.1).map(v => gp(v)).sort((a, b) => b[2] - a[2])[0] || gp([0.2, yCis - 0.6, 0.5]);
    return { g, G, A, NUC, NR, GC, count: { mit: mit.length, per: per.length, lys: lys.length, rib: ribs.length },
      at: { nuc: W([-1.5, 1.7, -1.9]), env: W([-NR * 0.707, -NR * 0.707, 0]), nucl: W([NUCL[0], NUCL[1], NUCL[2] + 1.0]), pore: pores.length ? W(near3(pores, [-NR * 0.55, NR * 0.5, -NR * 0.67])) : W([0, 0, -NR]), rer: W([rerR(3), 0, 0]), rerLow: W([rerR(3) * Math.sin(2.0), rerR(3) * Math.cos(2.0), 0]), rerUp: W([rerR(2) * Math.sin(0.98), rerR(2) * Math.cos(0.98), 0]), nucUp: W([NR * 0.5, NR * 0.62, -NR * 0.6]), rib: W(ribP),
        ser: [SERC[0] + 0.5, SERC[1] + 0.6, -0.5], gol: [GC[0], GC[1], 0], ves: vesNear, cen: CEN, pm: [-A * 0.99, -A * 0.45, 0], mit: mit[0], per: per[0], lys: lys[0], top: [0, A, 0] },
      path: [W(ribP), edge(thP), edge(thG), gp([0, yCis - 0.28, ZC]), gp([0, yCis + 0.02, ZC]), gp([0, yTr + 0.02, ZC]), along(tx - 0.42), along(tx + 1.5)] };
  }

  // ---------- tế bào thịt lá: dựng với trục dài theo y, khi bày thì xoay nằm ngang ----------
  function buildLeaf(api, parent, o = {}) {
    const T = api.T, g = api.group(parent), G = {}, rnd = api.rand(o.seed || 8), k = o.k || 1, km = o.km || 1, R = LEAF.R, H = capsuleVolH(LEAF.V, R), L = H + 2 * R, Rv = 11.6, Hv = capsuleVolH(LEAF.vacV, Rv), VX = 0.25, up = new T.Vector3(0, 1, 0);
    const pt = (Lr, Rr, u, a) => { const q = rodPoint(Lr, Rr, u, a); return { p: [q.p[1], q.p[0], q.p[2]], n: [q.n[1], q.n[0], q.n[2]] }; };   // điểm trên mặt que đứng: u ∈ [−1, 1] dọc trục y, a: góc quanh trục
    const NR = Math.cbrt(LEAF.nucV * 6 / Math.PI) / 2, NUC = [-(R - NR - 0.35), 9, -1.2], DENT = NR + 0.4;
    // nắn lõm không bào quanh nhân: điểm nằm trong vùng quanh nhân được đẩy về phía trục tế bào cho tới khi ra khỏi vùng đó
    const dent = (x, y, z) => { const vx = x - NUC[0], vy = y - NUC[1], vz = z - NUC[2], c = vx * vx + vy * vy + vz * vz - DENT * DENT; if (c >= 0) return null; const ay = Math.max(-Hv / 2, Math.min(Hv / 2, y)); let dx = VX - x, dy = ay - y, dz = -z; const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl; const b = dx * vx + dy * vy + dz * vz, t = -b + Math.sqrt(Math.max(0, b * b - c)); return [x + dx * t, y + dy * t, z + dz * t]; };
    G.wall = api.group(g); api.mesh(new T.CapsuleGeometry(R + 0.5, H, 12, 44), api.mat(ORG.wall, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.7 }), [0, 0, 0], G.wall).userData.noPick = true;
    G.pm = api.group(g); api.mesh(new T.CapsuleGeometry(R + 0.1, H, 12, 44), api.mat(0xF1E3A6, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.6 }), [0, 0, 0], G.pm).userData.noPick = true;
    G.vac = api.group(g); { const vg = capsuleLathe(T, Rv, Hv, 12, 48, 48), p = vg.attributes.position; for (let i = 0; i < p.count; i++) { const q = dent(p.getX(i) + VX, p.getY(i), p.getZ(i)); if (q) p.setXYZ(i, q[0] - VX, q[1], q[2]); } vg.computeVertexNormals();
      const m = api.mesh(vg, api.mat(ORG.vac, { side: T.DoubleSide, roughness: 0.25, opacity: 0.24, depthWrite: false }), [VX, 0, 0], G.vac); m.renderOrder = 6; m.userData.noPick = true; }
    // nhân (đường kính tính từ thể tích 107 fL), nằm trong lớp tế bào chất sát màng
    G.nuc = api.group(g, NUC); api.mesh(new T.SphereGeometry(NR, 36, 26), api.mat(ORG.nuc, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.5 }), [0, 0, 0], G.nuc).userData.noPick = true;
    api.mesh(new T.SphereGeometry(NR - 0.14, 30, 22), api.mat(0xCDBDF0, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.7 }), [0, 0, 0], G.nuc).userData.noPick = true; api.mesh(new T.SphereGeometry(NR * 0.3, 18, 12), api.mat(0x2E1F66), [0.3, 0.2, -0.7], G.nuc).userData.noPick = true;
    // lưới nội chất: vài túi dẹt ôm theo màng, cạnh nhân (hình minh hoạ)
    const ERY = [NUC[1] + NR + 1.2, NUC[1] + NR + 7.2], ERA = 0.42;
    G.er = api.group(g); { const eg = [1.0, 1.14, 1.55, 1.69].map(d => { const c = new T.CylinderGeometry(R - d, R - d, ERY[1] - ERY[0], 14, 1, true, 1.5 * Math.PI - ERA, 2 * ERA); c.translate(0, (ERY[0] + ERY[1]) / 2, 0); return c; }); api.mesh(M.mergeGeos(api, eg), api.mat(ORG.rer, { side: T.DoubleSide, forceSinglePass: true, roughness: 0.55 }), [0, 0, 0], G.er).userData.noPick = true;
      const rb = []; for (let i = 0; i < 90; i++) { const a = 1.5 * Math.PI + (rnd() * 2 - 1) * ERA, r = R - [0.9, 1.24, 1.45, 1.79][i % 4], z = r * Math.cos(a); if (z < -0.1) rb.push([r * Math.sin(a), ERY[0] + rnd() * (ERY[1] - ERY[0]), z, 1]); } instRand(api, new T.IcosahedronGeometry(0.075, 0), api.mat(0x1E3A8A, { roughness: 0.6, flatShading: true }), rb, G.er); }
    // lục lạp: 121 cái, hình thấu kính, áp sát màng, lồi vào không bào; tránh nhân và vùng lưới nội chất
    const a = Math.cbrt(LEAF.chlV / LEAF.chl / (4 / 3 * Math.PI) / 0.38), c = a * 0.38, Rc = R - c - 0.25, nC = Math.round(LEAF.chl * k); let chl = [];
    const blocked = s => { if (Math.hypot(s.p[0] - NUC[0], s.p[1] - NUC[1], s.p[2] - NUC[2]) < NR + a * 0.95) return true; const an = Math.atan2(s.p[0], s.p[2]), da = Math.abs(((an - 1.5 * Math.PI) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); return s.p[1] > ERY[0] - a && s.p[1] < ERY[1] + a && da < ERA + a / R; };
    for (let extra = 0, tries = 0; tries < 12; tries++) { const nT = nC + extra; chl = []; for (let i = 0; i < nT && chl.length < nC; i++) { const u = -0.965 + 1.93 * (i + 0.5) / nT, an = i * 2.39996 + 0.7, s = pt(L - 2.6, Rc, u, an); if (blocked(s)) continue; chl.push([s.p[0], s.p[1], s.p[2], a, c, a, new T.Quaternion().setFromUnitVectors(up, new T.Vector3(...s.n)), s.n]); } if (chl.length >= nC) break; extra += nC - chl.length; }
    G.chl = api.group(g); instRand(api, new T.SphereGeometry(1, 14, 9), api.mat(ORG.chl, { roughness: 0.55, side: T.DoubleSide, forceSinglePass: true }), chl, G.chl);
    // ti thể (số tính: 0,34 pL chia cho 0,65 µm³ mỗi cái), peroxisome và Golgi (số lượng minh hoạ): nằm trong lớp tế bào chất sát màng, xen giữa các lục lạp
    const PK = packer(1.6), nearChl = (p, d) => chl.some(q => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2 < (a + d) * (a + d)), nearNuc = (p, d) => Math.hypot(p[0] - NUC[0], p[1] - NUC[1], p[2] - NUC[2]) < NR + d;
    const lay = (n, rr, rad, dC, zmin, seeds) => { const out = []; (seeds || []).forEach(s => { PK.add(s.p[0], s.p[1], s.p[2], rad); out.push(s); }); let guard = 0; while (out.length < n && guard++ < n * 260) { const s = pt(L - 1.4, rr, rnd() * 2 - 1, rnd() * 6.283); if (Math.abs(s.p[2]) < zmin || nearChl(s.p, dC) || nearNuc(s.p, 0.5) || !PK.ok(s.p[0], s.p[1], s.p[2], rad)) continue; PK.add(s.p[0], s.p[1], s.p[2], rad); out.push(s); } return out; };
    const spot = (target, rr, dC, zmin) => { let best = null, bd = 1e9; for (let i = 0; i < 2600; i++) { const s = pt(L - 1.4, rr, rnd() * 2 - 1, rnd() * 6.283); if ((zmin && Math.abs(s.p[2]) < zmin) || nearChl(s.p, dC) || nearNuc(s.p, 1.2)) continue; const d = (s.p[0] - target[0]) ** 2 + (s.p[1] - target[1]) ** 2 + (s.p[2] - target[2]) ** 2; if (d < bd) { bd = d; best = s; } } return best || pt(L - 1.4, rr, 0, 0); };
    const golS = [[-(R - 1.0), -22, -1.1], [R - 1.0, -9, -1.2], [0, 18, -(R - 1)], [6, -24, -11], [-7, 2, -10.5], [9, 24, -8]].slice(0, Math.max(2, Math.round(6 * k))).map(t => spot(t, R - 0.95, 0.75, 1.05));
    G.gol = api.group(g); golS.forEach((s, i) => { PK.add(s.p[0], s.p[1], s.p[2], 1.0); golgiStack(api, G.gol, s.p, [-s.n[0], -s.n[1], -s.n[2]], { r: 0.72, n: 4, sp: 0.2, nv: 6, seed: 20 + i, seg: 16, zmax: i < 2 ? 0.55 : 9 }); });
    const mh = capsuleVolH(HEP.mitoV, HEP.mitoR), nMit = Math.round(LEAF.mitoV / HEP.mitoV * km), mitS = lay(nMit, R - 0.5, 0.45, 0.35, 0.36, [spot([R - 0.5, -3, -0.9], R - 0.5, 0.45, 0.4)]), perS = lay(Math.round(60 * km), R - 0.62, 0.45, 0.45, 0.48, [spot([R - 0.6, 17, -1.0], R - 0.62, 0.5, 0.5)]);
    const tq = s => { const n = new T.Vector3(...s.n), t = Math.abs(s.p[2]) < 1.5 ? new T.Vector3(0, 1, 0) : new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5); t.addScaledVector(n, -t.dot(n)); if (t.lengthSq() < 1e-6) t.set(0, 1, 0).addScaledVector(n, -n.y); return new T.Quaternion().setFromUnitVectors(up, t.normalize()); };
    G.mit = api.group(g); instRand(api, new T.CapsuleGeometry(HEP.mitoR, mh, 2, 6), api.mat(ORG.mit, { roughness: 0.5 }), mitS.map(s => [s.p[0], s.p[1], s.p[2], 1, 1, 1, tq(s)]), G.mit);
    G.per = api.group(g); instRand(api, new T.IcosahedronGeometry(0.42, 1), api.mat(ORG.per, { roughness: 0.5 }), perS.map(s => [s.p[0], s.p[1], s.p[2], 1]), G.per);
    // các mặt cắt phẳng (chỉ hiện khi cắt mở): thành tế bào, dịch không bào, màng không bào, lục lạp bị cắt ngang với các chồng thylakoid (grana)
    const flat = (geo, color, op, z, ord) => { const m = new T.Mesh(geo, api.mat(color, { side: T.DoubleSide, forceSinglePass: true, opacity: op, depthWrite: op >= 1, roughness: 0.85 })); m.position.z = z; m.userData.noClip = m.userData.noPick = true; m.material.clippingPlanes = null; m.renderOrder = ord; return m; };
    G.cutWall = api.group(g); G.cutWall.add(flat(new T.ShapeGeometry(shapeOf(T, stadiumPts(R + 0.5, H, 0), stadiumPts(R + 0.1, H, 0)), 8), 0x7FA846, 1, 0.03, 7));
    const d2 = Math.sqrt(Math.max(0.01, DENT * DENT - NUC[2] * NUC[2])), vOut = stadiumPts(Rv, Hv, VX, 30, 0.4).map(p => { const vx = p[0] - NUC[0], vy = p[1] - NUC[1], cc = vx * vx + vy * vy - d2 * d2; if (cc >= 0) return p; const ay = Math.max(-Hv / 2, Math.min(Hv / 2, p[1])); let dx = VX - p[0], dy = ay - p[1]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; const b = dx * vx + dy * vy, t = -b + Math.sqrt(Math.max(0, b * b - cc)); return [p[0] + dx * t, p[1] + dy * t]; });
    G.cutVac = api.group(g); G.cutVac.add(flat(new T.ShapeGeometry(shapeOf(T, vOut), 8), 0x8FD0F2, 0.22, 0.03, 7));
    { const tono = M.vtube(api, vOut.concat([vOut[0]]).map(p => [p[0], p[1], 0.03]), 0.13, api.mat(0x1D8FD1, { roughness: 0.6 }), G.cutVac, { rs: 5, seg: vOut.length }); tono.userData.noClip = tono.userData.noPick = true; tono.material.clippingPlanes = null; tono.renderOrder = 8; }
    G.cutChl = api.group(g); { const faces = [], bars = []; let front = null;
      chl.forEach(q => { if (Math.abs(q[2]) > a * 0.8) return; const s = Math.sqrt(1 - (q[2] / a) ** 2), n = q[7], ps = Math.atan2(n[1], n[0]), cs = Math.cos(ps), sn = Math.sin(ps), e = new T.CircleGeometry(1, 22); e.scale(c * s, a * s, 1); e.rotateZ(ps); e.translate(q[0], q[1], 0); faces.push(e); if (!front || Math.abs(q[2]) < Math.abs(front[2])) front = q;
        [-0.58, -0.2, 0.2, 0.58].forEach((f, j) => { const tt = f * a * s + (rnd() - 0.5) * 0.25, nn = (rnd() - 0.5) * 0.45 * c * s; for (let d = 0; d < 4; d++) { const b = new T.PlaneGeometry(0.085, 0.66), off = nn + (d - 1.5) * 0.16; b.rotateZ(ps); b.translate(q[0] + cs * off - sn * tt, q[1] + sn * off + cs * tt, 0); bars.push(b); } }); });
      if (faces.length) { G.cutChl.add(flat(M.mergeGeos(api, faces), 0x7BD389, 1, 0.14, 9)); G.cutChl.add(flat(M.mergeGeos(api, bars), 0x14532D, 1, 0.16, 10)); } G.frontChl = front; }
    const back = chl.filter(q => q[2] < -7).sort((p, q) => Math.hypot(p[0] + 3, p[1] + 2) - Math.hypot(q[0] + 3, q[1] + 2))[0] || chl[0], gra = chl.filter(q => Math.abs(q[2]) < a * 0.45 && q[0] > 0).sort((p, q) => Math.abs(p[1] - 8) - Math.abs(q[1] - 8))[0] || G.frontChl || chl[0];
    return { g, G, R, L, H, Rv, Hv, NR, NUC, chlA: a, chlC: c, count: { chl: chl.length, mit: mitS.length, per: perS.length, gol: golS.length },
      at: { wall: [R + 0.3, -20, 0], pm: [-(R + 0.1), -14, 0], vac: [1.5, -3, 0], chl: [back[0], back[1], back[2] + c], gra: [gra[0], gra[1], 0.2], nuc: [NUC[0] + 0.4, NUC[1], 0], er: [-(R - 1.3), (ERY[0] + ERY[1]) / 2, 0], mit: mitS[0].p, per: perS[0].p, gol: golS[0].p, end: [0, L / 2 + 0.5, 0], mid: [-(R + 0.5), 0, 0] } };
  }

  const cutPlane = api => new api.T.Plane(new api.T.Vector3(0, 0, -1), 0.02);
  const layFlat = C => { C.g.rotation.z = -Math.PI / 2; return C; };   // xoay tế bào thịt lá nằm ngang: trục dài theo phương ngang của màn hình

  function tbm23animal(api) {
    const sm = small(api), tx = (a, b) => sm ? b : a;
    api.view({ pos: [3, 5.6, 37], target: [0.5, 0.6, 0], min: 9, max: 130 }); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    const C = buildHep(api, null, {}), P = C.at, n = C.count, lb = (t, p, off, c) => api.label(t, p, { parent: C.g, off, lead: true, color: c });
    const LB = { nuc: lb(tx('Nhân: đường kính 7,9 µm', 'Nhân'), P.nuc, [-10.6, 4.4, 0], '#5B21B6'), pore: lb('Lỗ nhân', P.pore, [-10.6, 3.2, 0], '#3B2A78'), per: lb('Peroxisome', P.per, [-7.2, -0.6, 0], '#4D7C0F'), nucl: lb('Hạch nhân', P.nucl, [-12.6, -2.2, 0], '#3B2A78'),
      pm: lb('Màng sinh chất', P.pm, [-4.4, -0.4, 0], '#9A3412'), env: lb(tx('Màng nhân: hai lớp màng', 'Màng nhân'), P.env, [-9.4, -4.4, 0], '#5B21B6'), ser: lb('Lưới nội chất trơn', P.ser, [-8.4, -3.6, 0], '#0F766E'),
      cen: lb(tx('Trung thể: hai trung tử', 'Trung thể'), P.cen, [11.4, 2.6, 0], '#0E7490'), gol: lb('Bộ máy Golgi', P.gol, [5.6, 1.4, 0], '#A16207'), ves: lb('Túi vận chuyển', P.ves, [6.4, -0.2, 0], '#A16207'), rer: lb('Lưới nội chất hạt', P.rer, [7.6, 0.6, 0], '#1D4ED8'), rib: lb('Ribosome', P.rib, [6.4, -1.4, 0], '#1E3A8A'),
      mit: lb('Ti thể', P.mit, [6.2, 0.8, 0], '#B91C1C'), lys: lb('Lysosome', P.lys, [9.6, -0.8, 0], '#A21C7A') };
    let cut = true; const plane = cutPlane(api), vis = { nuc: true, rer: true, rib: true, ser: true, gol: true, cen: true, mit: true, per: true, lys: true };
    function upd() {
      api.clip(cut ? plane : null); Object.keys(vis).forEach(q => { C.G[q].visible = vis[q]; });
      ['nuc', 'env', 'pore', 'nucl'].forEach(q => LB[q].show(cut && vis.nuc)); LB.rer.show(cut && vis.rer); LB.rib.show(cut && vis.rib && vis.rer); LB.ser.show(cut && vis.ser); LB.gol.show(cut && vis.gol); LB.ves.show(cut && vis.gol); LB.cen.show(cut && vis.cen); LB.mit.show(cut && vis.mit); LB.per.show(cut && vis.per); LB.lys.show(cut && vis.lys);
    }
    api.section('🧫 Tế bào động vật: tế bào gan chuột');
    api.toggle({ label: 'Cắt mở để nhìn bên trong', value: true, onChange: v => { cut = v; upd(); } });
    api.checklist([{ k: 'nuc', label: 'Nhân' }, { k: 'rer', label: 'Lưới nội chất hạt' }, { k: 'rib', label: 'Ribosome' }, { k: 'ser', label: 'Lưới nội chất trơn' }, { k: 'gol', label: 'Bộ máy Golgi và các túi' }, { k: 'mit', label: 'Ti thể' }, { k: 'per', label: 'Peroxisome' }, { k: 'lys', label: 'Lysosome' }, { k: 'cen', label: 'Trung thể' }], (q, on) => { vis[q] = on; upd(); });
    api.note(`<b>Vật thật:</b> một tế bào gan chuột, vẽ theo số đo trên kính hiển vi điện tử: thể tích 4.\u2060940 µm³ (trong hình tế bào rộng khoảng ${vn(2 * C.A, 0)} µm), nhân đường kính 7,9 µm, khoảng <b>1.\u2060665 ti thể</b> (chiếm 22% thể tích tế bào) và khoảng <b>370 peroxisome</b>. Mô hình cắt đôi tế bào nên trong hình có ${n.mit} ti thể và ${n.per} peroxisome của nửa phía sau. Bỏ dấu tích «Ti thể» để nhìn rõ các bào quan khác.`);
    api.note('<b>Khác tế bào nhân sơ:</b> DNA nằm trong nhân có hai lớp màng bao bọc; tế bào chất có nhiều bào quan có màng, nên mỗi việc được làm ở một khu riêng.');
    api.note('<b>Mỗi bào quan một việc:</b> nhân chứa DNA, hạch nhân ráp các tiểu phần ribosome · ribosome tổng hợp protein · lưới nội chất hạt nhận protein vào lòng túi để gập và gắn đường · lưới nội chất trơn tổng hợp lipid, khử độc · bộ máy Golgi phân loại, gắn nhãn, đóng gói và phân phối protein, lipid · ti thể tạo ATP nhờ hô hấp tế bào · peroxisome oxi hoá acid béo và amino acid, khử độc (peroxisome của tế bào gan khử độc rượu) · lysosome chứa enzyme phân giải các đại phân tử và bào quan già · trung thể là trung tâm tổ chức vi ống.');
    api.note(`⚠️ Hình <b>minh hoạ</b>, không có số đo: hình dạng tế bào (khối hộp bo tròn có cùng thể tích với số đo); cách xếp của lưới nội chất và bộ máy Golgi; số lỗ nhân; số lysosome (${n.lys}); kích thước hạch nhân và trung thể; màu sắc. Ribosome vẽ to hơn thật rất nhiều để nhìn thấy được, và chỉ vẽ ${n.rib} cái: lưới nội chất thật dày đặc hơn nhiều, màng của nó rộng tới 63.\u2060000 µm² mỗi tế bào và mang 12,7 triệu ribosome.`);
    K.source(api, 'Số đo tế bào gan chuột: Weibel, Stäubli, Gnägi & Hess 1969, J Cell Biol 42:68–91, doi:10.1083/jcb.42.1.68. Cấu tạo và chức năng các bào quan: OpenStax Biology 2e, mục 4.3 và 4.4.');
    K.legend(api, [[ORG.nuc, 'nhân'], [ORG.rer, 'lưới nội chất hạt'], [ORG.ser, 'lưới nội chất trơn'], [ORG.gol, 'Golgi'], [ORG.mit, 'ti thể'], [ORG.per, 'peroxisome'], [ORG.lys, 'lysosome'], [ORG.cen, 'trung thể']]);
    upd();
    const cyt = HEP.V - HEP.nucV, pMit = 22, pNuc = HEP.nucV / HEP.V * 100, pEr = 16 * cyt / HEP.V, pPer = 1.5 * cyt / HEP.V;
    api.data(() => ({ title: 'Tế bào gan chuột: số đo của các bào quan', sub: 'Số đo trên kính hiển vi điện tử của Weibel và cs. 1969 (tính cho phần tế bào ứng với một nhân). Chỗ ghi «số tính» là em tính lại từ các số đo đó.', table: { head: ['Thành phần', 'Số lượng mỗi tế bào', 'Kích thước', 'Phần thể tích tế bào'], rows: [
      ['Cả tế bào', '1', '4.\u2060940 µm³ (số tính: khối cầu cùng thể tích có đường kính 21,1 µm)', '100%'], ['Nhân', '1', 'đường kính trung bình 7,93 µm (5–11 µm); thể tích 277–299 µm³', 'khoảng ' + vn(pNuc, 0) + '% (số tính)'],
      ['Ti thể', '1.\u2060665', 'mỗi cái 0,65 µm³; coi như hình trụ đường kính 0,6 µm', '22%'], ['Peroxisome', 'khoảng 370', 'nguồn không nêu', 'khoảng ' + vn(pPer, 1) + '% (số tính từ 1,5% tế bào chất)'], ['Lysosome (thể đặc)', 'nguồn không nêu', 'nguồn không nêu', 'dưới 1%'],
      ['Lưới nội chất (kể cả Golgi)', '–', 'màng rộng 63.\u2060000 µm², gắn 12,7 triệu ribosome', 'khoảng ' + vn(pEr, 0) + '% (số tính từ 16% tế bào chất)']] },
      chart: { type: 'pie', title: 'Tế bào gan chuột: phần thể tích (%)', labels: ['Ti thể 22%', 'Lưới nội chất và Golgi khoảng ' + vn(pEr, 0) + '%', 'Nhân khoảng ' + vn(pNuc, 0) + '%', 'Peroxisome khoảng ' + vn(pPer, 1) + '%', 'Phần còn lại (bào tương và các thành phần khác)'], values: [pMit, pEr, pNuc, pPer, 100 - pMit - pEr - pNuc - pPer], colors: ['#C8452C', '#5B8DEF', '#7E5CC7', '#A8D65C', '#F3D9CF'] } }));
  }

  function tbm23plant(api) {
    const sm = small(api), tx = (a, b) => sm ? b : a;
    api.view({ pos: [0, 9, 96], target: [0, 0.5, 0], min: 20, max: 320 }); api.homeView(true); api.camera.far = 3000; api.camera.updateProjectionMatrix();
    const C = layFlat(buildLeaf(api, null, {})), P = C.at, n = C.count, lb = (t, p, off, c) => api.label(t, p, { parent: C.g, off, lead: true, color: c });
    const LB = { gol: lb('Bộ máy Golgi', P.gol, [-5, 6, 0], '#A16207'), pm: lb('Màng sinh chất', P.pm, [0, 9.4, 0], '#A16207'), chl: lb(tx('Lục lạp: 121 cái', 'Lục lạp'), P.chl, [2, 15.5, 0], '#15803D'), nuc: lb('Nhân', P.nuc, [2, 13.2, 0], '#5B21B6'), er: lb('Lưới nội chất', P.er, [7, 6.8, 0], '#1D4ED8'),
      vac: lb(tx('Không bào trung tâm: 73% thể tích', 'Không bào trung tâm'), P.vac, [4, 1, 0], '#0369A1'), wall: lb(tx('Thành tế bào (cellulose)', 'Thành tế bào'), P.wall, [-7, -5.7, 0], '#3F6212'), mit: lb('Ti thể', P.mit, [-9, -10.5, 0], '#B91C1C'),
      gra: lb(tx('Grana: các chồng thylakoid trong lục lạp', 'Grana'), P.gra, [-2, -7.3, 0], '#14532D'), per: lb('Peroxisome', P.per, [5, -10.6, 0], '#4D7C0F') };
    let cut = true; const plane = cutPlane(api), vis = { wall: true, vac: true, chl: true, nuc: true, er: true, mit: true, per: true, gol: true };
    function upd() { api.clip(cut ? plane : null); Object.keys(vis).forEach(q => { C.G[q].visible = vis[q]; }); C.G.cutWall.visible = cut && vis.wall; C.G.cutVac.visible = cut && vis.vac; C.G.cutChl.visible = cut && vis.chl;
      LB.wall.show(vis.wall); LB.pm.show(cut); LB.vac.show(cut && vis.vac); LB.chl.show(cut && vis.chl); LB.gra.show(cut && vis.chl); LB.nuc.show(cut && vis.nuc); LB.er.show(cut && vis.er); LB.mit.show(cut && vis.mit); LB.per.show(cut && vis.per); LB.gol.show(cut && vis.gol); }
    api.section('🌿 Tế bào thực vật: tế bào thịt lá');
    api.toggle({ label: 'Cắt mở để nhìn bên trong', value: true, onChange: v => { cut = v; upd(); } });
    api.checklist([{ k: 'wall', label: 'Thành tế bào' }, { k: 'vac', label: 'Không bào trung tâm' }, { k: 'chl', label: 'Lục lạp' }, { k: 'nuc', label: 'Nhân' }, { k: 'er', label: 'Lưới nội chất' }, { k: 'mit', label: 'Ti thể' }, { k: 'per', label: 'Peroxisome' }, { k: 'gol', label: 'Bộ máy Golgi' }], (q, on) => { vis[q] = on; upd(); });
    api.note(`<b>Vật thật:</b> một tế bào thịt lá. Mô hình vẽ theo số đo ở lá <b>lúa mạch</b>: thể tích trung bình 31,3 pL (31.\u2060300 µm³), trong đó <b>không bào trung tâm 23 pL (73%)</b>, lục lạp 4,6 pL, ti thể 0,34 pL, nhân 0,107 pL. Tế bào trong hình dài ${vn(C.L, 0)} µm, rộng ${vn(2 * C.R, 0)} µm.`);
    api.note('<b>Ba thứ tế bào động vật không có:</b> thành tế bào ở ngoài màng sinh chất, thành phần chính là cellulose, giúp bảo vệ, nâng đỡ và giữ hình dạng · lục lạp, nơi quang hợp: bên trong có các thylakoid xếp chồng thành grana (phản ứng sáng diễn ra ở màng thylakoid), bao quanh là chất nền, nơi tổng hợp đường · không bào trung tâm lớn, chiếm phần lớn thể tích, điều hoà lượng nước; khi không bào co lại thì thành tế bào mất chỗ tựa và cây héo.');
    api.note('Không bào lớn ép tế bào chất thành một lớp mỏng sát màng; nhân, lục lạp và các bào quan khác đều nằm trong lớp đó. Trên mặt cắt, các lục lạp bị cắt ngang cho thấy những chồng thylakoid (grana) màu sẫm.');
    api.note(`⚠️ Hình <b>minh hoạ</b>, không có số đo: hình dạng tế bào (que hai đầu tròn có cùng thể tích với số đo); bề dày thành tế bào; cách xếp lưới nội chất; số grana; số peroxisome (${n.per}), số chồng Golgi (${n.gol}); màu sắc. Số lục lạp (121) là số đo ở cây <i>Arabidopsis</i>, không phải lúa mạch. <b>Số tính</b>: kích thước mỗi lục lạp (khoảng ${vn(2 * C.chlA, 1)} × ${vn(2 * C.chlC, 1)} µm; lấy 4,6 pL chia cho 121, độ dẹt do em chọn); đường kính nhân ${vn(2 * C.NR, 1)} µm (từ thể tích 0,107 pL); số ti thể ${n.mit} (lấy 0,34 pL chia cho 0,65 µm³, thể tích một ti thể ở tế bào gan chuột, vì nguồn không cho số đếm).`);
    K.source(api, 'Thể tích tế bào thịt lá và các khoang (lúa mạch): Winter, Robinson & Heldt 1993, Planta 191:180–190, doi:10.1007/BF00199748. Ở rau chân vịt không bào chiếm 79%: Winter, Robinson & Heldt 1994, Planta 193:530–535, doi:10.1007/BF02411558. Số lục lạp ở <i>Arabidopsis</i>: Pyke & Leech 1994, Plant Physiol 104:201–207, doi:10.1104/pp.104.1.201. Cấu tạo và chức năng: OpenStax Biology 2e, mục 4.3.');
    K.legend(api, [[ORG.wall, 'thành tế bào'], [ORG.vac, 'không bào'], [ORG.chl, 'lục lạp'], [ORG.nuc, 'nhân'], [ORG.rer, 'lưới nội chất'], [ORG.mit, 'ti thể'], [ORG.per, 'peroxisome'], [ORG.gol, 'Golgi']]);
    upd();
    api.data(() => ({ title: 'Tế bào thịt lá: thể tích các khoang', sub: 'Số đo ở lá sơ cấp lúa mạch 21 ngày tuổi (Winter, Robinson & Heldt 1993). Phần trăm là em tính từ thể tích chia cho 31,3 pL.', table: { head: ['Khoang', 'Thể tích', 'Phần thể tích tế bào (số tính)'], rows: [['Cả tế bào', '31,3 pL', '100%'], ['Không bào', '23 pL', '73%'], ['Lục lạp', '4,6 pL', '15%'], ['Bào tương', '2,06 pL', '6,6%'], ['Ti thể', '0,34 pL', '1,1%'], ['Nhân', '0,107 pL', '0,3%']] },
      chart: { type: 'pie', title: 'Tế bào thịt lá lúa mạch: phần thể tích (%)', labels: ['Không bào 73%', 'Lục lạp 15%', 'Bào tương 6,6%', 'Ti thể 1,1%', 'Nhân 0,3%', 'Phần tóm tắt bài báo không nêu'], values: [73.5, 14.7, 6.6, 1.1, 0.34, 3.76], colors: ['#9FD8F0', '#3FA34D', '#F1E3A6', '#C8452C', '#7E5CC7', '#E2E8F0'] } }));
  }

  function tbm23compare(api) {
    const T = api.T, sm = small(api);
    api.view({ pos: [-5, 5, 110], target: [-5, 0.5, 0], min: 24, max: 340 }); api.homeView(true); api.camera.far = 3000; api.camera.updateProjectionMatrix();
    const A = buildHep(api, null, { k: 0.5 }), B = layFlat(buildLeaf(api, null, { km: 0.5 })); A.g.position.set(-43, 0, 0); B.g.position.set(9, 0, 0);
    api.clip(cutPlane(api));
    const la = (t, p, off, c) => api.label(t, p, { parent: A.g, off, lead: true, color: c }), lbb = (t, p, off, c) => api.label(t, p, { parent: B.g, off, lead: true, color: c });
    la(sm ? 'Tế bào gan chuột' : 'Tế bào gan chuột · 4.\u2060940 µm³', A.at.top, [0, 15, 0], '#9A3412'); lbb(sm ? 'Tế bào thịt lá' : 'Tế bào thịt lá lúa mạch · 31.\u2060300 µm³', B.at.mid, [16, 12, 0], '#3F6212');
    const only = [la('Trung thể', A.at.cen, [-9, 6, 0], '#0E7490'), la('Lysosome', A.at.lys, [-6, -10, 0], '#A21C7A'), lbb('Thành tế bào', B.at.wall, [-6, -9, 0], '#3F6212'), lbb('Lục lạp', B.at.chl, [-6, 18, 0], '#15803D'), lbb('Không bào trung tâm', B.at.vac, [6, -20, 0], '#0369A1')];
    const both = [la('Nhân', A.at.nuc, [-11, 4, 0], '#5B21B6'), lbb('Nhân', B.at.nuc, [-3, 9.5, 0], '#5B21B6'), la('Ti thể', A.at.mit, [-8, -9, 0], '#B91C1C'), lbb('Ti thể', B.at.mit, [-3, -10, 0], '#B91C1C'), la('Bộ máy Golgi', A.at.gol, [2, 9, 0], '#A16207'), lbb('Bộ máy Golgi', B.at.gol, [-4, 7, 0], '#A16207'), la('Lưới nội chất', A.at.rerLow, [4, -16, 0], '#1D4ED8'), lbb('Lưới nội chất', B.at.er, [8, 7, 0], '#1D4ED8')];
    // bào quan được làm nổi bật: sáng lên rồi dịu xuống theo nhịp
    const mats = groups => { const out = []; groups.forEach(gr => gr.traverse(o => { if (o.material && o.material.emissive && !out.includes(o.material)) { o.material.emissive.copy(o.material.color); o.material.emissiveIntensity = 0; out.push(o.material); } })); return out; };
    const mDiff = mats([A.G.cen, A.G.lys, B.G.wall, B.G.cutWall, B.G.chl, B.G.cutChl, B.G.vac, B.G.cutVac]), mSame = mats([A.G.nuc, B.G.nuc, A.G.mit, B.G.mit, A.G.gol, B.G.gol, A.G.rer, B.G.er, A.G.per, B.G.per]);
    let mode = 'diff';
    api.section('⚖️ So sánh hai tế bào, vẽ cùng một tỉ lệ');
    api.choices({ label: 'Làm nổi bật', items: [{ t: 'Chỗ khác nhau', v: 'diff' }, { t: 'Chỗ giống nhau', v: 'same' }], value: 'diff', onPick: v => { mode = v; upd(); } });
    const tab = api.note('');
    api.note('Hai tế bào vẽ <b>cùng một tỉ lệ</b>: tế bào thịt lá có thể tích gấp khoảng 6 lần tế bào gan (31.\u2060300 so với 4.\u2060940 µm³), nhưng 73% thể tích của nó là không bào. Các bào quan đang sáng nhấp nháy là những thứ được làm nổi bật.');
    api.note('⚠️ Hai tế bào lấy từ hai loài khác nhau (chuột và lúa mạch), dùng làm ví dụ cho tế bào động vật và tế bào thực vật. Phần lớn tế bào thực vật không có trung thể và lysosome; ở tế bào thực vật, việc tiêu hoá diễn ra trong không bào.');
    K.source(api, 'OpenStax Biology 2e, mục 4.3: tế bào động vật có trung thể và lysosome, phần lớn tế bào thực vật không có; tế bào thực vật có thành tế bào, lục lạp và các lạp thể khác, không bào trung tâm lớn, tế bào động vật không có; cả hai đều có nhân, lưới nội chất, bộ máy Golgi, ti thể, peroxisome, ribosome, màng sinh chất. Số đo: Weibel và cs. 1969; Winter và cs. 1993.');
    function upd() { only.forEach(l => l.show(mode === 'diff')); both.forEach(l => l.show(mode === 'same'));
      tab.set(mode === 'diff' ? '<b>Chỉ tế bào động vật có:</b> trung thể (hai trung tử), lysosome.<br><b>Chỉ tế bào thực vật có:</b> thành tế bào, lục lạp, không bào trung tâm lớn.' : '<b>Cả hai đều có:</b> màng sinh chất, nhân có màng kép, lưới nội chất, bộ máy Golgi, ti thể, peroxisome, ribosome, tế bào chất.'); }
    upd();
    api.onFrame((dt, time) => { const v = 0.3 + 0.3 * Math.sin(time * 4.2), d = mode === 'diff'; mDiff.forEach(m => { m.emissiveIntensity = d ? v : 0; }); mSame.forEach(m => { m.emissiveIntensity = d ? 0 : v; }); });
    api.data(() => ({ title: 'Tế bào động vật và tế bào thực vật', sub: 'Theo OpenStax Biology 2e, mục 4.\u20603.', table: { head: ['Cấu trúc', 'Tế bào động vật', 'Tế bào thực vật'], rows: [['Màng sinh chất', 'có', 'có'], ['Nhân có màng kép', 'có', 'có'], ['Lưới nội chất, bộ máy Golgi', 'có', 'có'], ['Ti thể', 'có', 'có'], ['Peroxisome', 'có', 'có'], ['Ribosome', 'có', 'có'], ['Thành tế bào (cellulose)', 'không', 'có'], ['Lục lạp', 'không', 'có'], ['Không bào trung tâm lớn', 'không', 'có'], ['Trung thể (hai trung tử)', 'có', 'phần lớn không có'], ['Lysosome', 'có', 'phần lớn không có; việc tiêu hoá diễn ra trong không bào']] } }));
  }

  function tbm23secrete(api) {
    const T = api.T;
    api.view({ pos: [7.4, 5.0, 15.5], target: [6.9, 4.1, 0], min: 4, max: 90 }); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    const C = buildHep(api, null, {}); api.clip(cutPlane(api)); C.G.mit.visible = false; C.G.per.visible = false; C.G.lys.visible = false; C.G.cen.visible = false;
    const free = (m, ord) => { m.userData.noClip = m.userData.noPick = true; m.material.clippingPlanes = null; m.renderOrder = ord || 8; return m; };
    const curve = new T.CatmullRomCurve3(C.path.map(p => new T.Vector3(p[0], p[1], p[2])), false, 'centripetal', 0.5), NS = C.path.length - 1;
    free(api.mesh(new T.TubeGeometry(curve, 140, 0.035, 6, false), api.mat(0xFFFFFF, { opacity: 0.7, emissive: 0xFFFFFF, emissiveIntensity: 0.5, depthTest: false }), [0, 0, 0], C.g), 7);
    const prot = free(api.mesh(new T.SphereGeometry(0.15, 16, 12), api.mat(0xFF2D95, { emissive: 0xFF2D95, emissiveIntensity: 0.8, depthTest: false }), [0, 0, 0], C.g), 10), ves = free(api.mesh(new T.SphereGeometry(0.3, 18, 14), api.mat(0xF8D873, { opacity: 0.55, depthWrite: false, depthTest: false }), [0, 0, 0], C.g), 9);
    const sugM = api.mat(0x34D399, { emissive: 0x059669, emissiveIntensity: 0.6, depthTest: false }), sug = free(api.mesh(new T.SphereGeometry(0.08, 10, 8), sugM, [0, 0, 0], C.g), 11), sug2 = free(api.mesh(new T.SphereGeometry(0.08, 10, 8), sugM, [0, 0, 0], C.g), 11);
    // 7 bước theo OpenStax Biology 2e, mục 4.4; mỗi bước ứng với một đoạn của đường đi
    const ST = ['Ribosome bám trên lưới nội chất hạt tổng hợp protein; protein đi vào lòng túi lưới.', 'Trong lòng lưới nội chất, protein được gập lại và gắn thêm chuỗi đường.', 'Một túi vận chuyển nảy chồi từ màng lưới nội chất, mang protein đi.', 'Túi vận chuyển tới mặt cis của bộ máy Golgi, mặt ở gần lưới nội chất.', 'Protein đi qua các túi dẹt của Golgi, được gắn thêm đường và gắn nhãn để phân loại.', 'Protein rời mặt trans của Golgi trong một túi tiết.', 'Túi tiết hoà vào màng sinh chất; protein được nhả ra ngoài tế bào.'];
    const names = ['Ribosome trên lưới nội chất hạt', 'Lòng lưới nội chất hạt', 'Túi vận chuyển', 'Mặt cis của Golgi', 'Các túi dẹt của Golgi', 'Túi tiết rời mặt trans', 'Màng sinh chất: nhả ra ngoài'];
    const here = api.label('', prot, { off: [1.9, -1.5, 0], lead: true, color: '#BE185D' });
    api.label('Lưới nội chất hạt', C.at.rerUp, { parent: C.g, off: [-2.2, 2.4, 0], lead: true, color: '#1D4ED8' }); api.label('Bộ máy Golgi', [C.GC[0] - 0.9, C.GC[1] + 1.5, 0], { parent: C.g, off: [-2.4, 1.3, 0], lead: true, color: '#A16207' }); api.label('Nhân', C.at.nucUp, { parent: C.g, off: [-1.6, 2.2, 0], lead: true, color: '#5B21B6' });
    api.label('Màng sinh chất', C.path[NS - 1], { parent: C.g, off: [1.6, -1.7, 0], lead: true, color: '#9A3412' }); api.label('Ngoài tế bào', C.path[NS], { parent: C.g, off: [0.3, 1.1, 0], color: '#334155' });
    let p = 0, run = false, ready = false;
    api.section('🚚 Đường đi của một protein tiết');
    api.button('▶ Chạy cả hành trình', () => { if (p >= 1) p = 0; run = true; NL.audio.play('click'); });
    const sl = api.slider({ label: 'Vị trí trên đường đi', min: 0, max: 100, step: 1, value: 0, unit: '%', onInput: v => { p = v / 100; run = false; upd(); } });
    const list = api.note('');
    api.note('Tế bào gan tiết nhiều protein nên có lưới nội chất hạt phát triển. Chấm <b>hồng</b> là một phân tử protein tiết; chấm <b>xanh lục</b> nhỏ là các gốc đường được gắn thêm; quả cầu <b>vàng</b> trong là túi màng đang chở protein.');
    api.note('Túi nảy chồi từ màng này rồi hoà vào màng kia, nên màng nhân, lưới nội chất, bộ máy Golgi, các túi, lysosome và màng sinh chất hợp thành một hệ thống: <b>hệ màng trong</b>. Ti thể và lục lạp không thuộc hệ này.');
    api.note('⚠️ Hình <b>minh hoạ</b>: đường đi vẽ thành một đường cong đơn giản trên mặt cắt; tốc độ, kích thước protein, túi và các gốc đường không theo tỉ lệ; hướng của chồng Golgi do em chọn. Trong hình đã ẩn ti thể, peroxisome, lysosome và trung thể cho dễ nhìn.');
    K.source(api, 'OpenStax Biology 2e, mục 4.4: hệ màng trong; protein vào lòng lưới nội chất hạt, được gập và gắn chuỗi bên; túi vận chuyển nảy chồi từ lưới nội chất tới mặt cis của Golgi; trong Golgi protein được sửa tiếp (thường gắn chuỗi đường ngắn) và gắn nhãn; túi tiết rời mặt trans, hoà vào màng sinh chất và nhả chất ra ngoài; tế bào gan có nhiều lưới nội chất hạt. Số đo tế bào gan chuột: Weibel và cs. 1969.');
    function upd() {
      if (!ready) return;
      const pp = Math.min(1, Math.max(0, p)), q = curve.getPoint(pp), st = Math.min(NS - 1, Math.floor(pp * NS + 1e-6)), f = pp * NS - st;
      prot.position.copy(q); ves.position.copy(q); ves.visible = st === 2 || st === 5 || (st === 3 && f < 0.5) || (st === 6 && f < 0.45);
      sug.visible = st >= 2 || (st === 1 && f > 0.5); sug.position.set(q.x + 0.15, q.y + 0.13, q.z); sug2.visible = st >= 5 || (st === 4 && f > 0.5); sug2.position.set(q.x - 0.14, q.y + 0.16, q.z);
      here.set(`Bước ${st + 1}/7 · ${names[st]}`);
      list.set('<b>Bảy bước</b>' + ST.map((s, i) => `<div style="margin-top:4px;padding:3px 7px;border-radius:8px;${i === st ? 'background:#FCE7F3;font-weight:800;color:#831843' : 'color:#475569'}">${i + 1}. ${s}</div>`).join(''));
      if (Math.abs(sl.value - pp * 100) > 0.6) sl.set(Math.round(pp * 100), true);
    }
    ready = true; upd();
    api.onFrame(dt => { if (!run) return; p = Math.min(1, p + dt / 24); if (p >= 1) { run = false; NL.audio.play('ting'); } upd(); });
    api.data(() => ({ title: 'Đường đi của một protein tiết', sub: 'Theo OpenStax Biology 2e, mục 4.\u20604.', table: { head: ['Bước', 'Ở đâu', 'Việc xảy ra'], rows: ST.map((s, i) => [i + 1, names[i], s]) } }));
  }

  reg('TBM23', { title: 'Tế bào nhân thực và các bào quan', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng', tabs: [{ t: 'Tế bào gan', v: 'animal' }, { t: 'Tế bào thịt lá', v: 'plant' }, { t: 'So sánh', v: 'compare' }, { t: 'Protein tiết', v: 'secrete' }],
    build(api, tab) { if (tab === 'plant') tbm23plant(api); else if (tab === 'compare') tbm23compare(api); else if (tab === 'secrete') tbm23secrete(api); else tbm23animal(api); } });

  // ====================================================================================================
  // TBM24 · 2.4 Màng sinh chất theo mô hình khảm động
  // Nguồn: OpenStax Biology 2e, mục 5.1 (màng dày 5–10 nm; lớp kép phospholipid; cholesterol; protein xuyên màng và protein ngoại vi; chuỗi đường 2–60 đơn phân chỉ ở mặt ngoài;
  //   màng tế bào người điển hình: khoảng 50% protein, 40% lipid, 10% carbohydrate theo khối lượng; đuôi không no gập khoảng 30°; Singer & Nicolson 1972);
  //   kênh K⁺ KcsA: toạ độ Cα từ PDB 1BL8 (Doyle và cs. 1998, Science 280:69–77: bốn tiểu phần giống nhau, bộ lọc chọn lọc ở đầu phía ngoài, chứa hai ion K⁺ cách nhau khoảng 7,5 Å);
  //   spectrin là protein bộ khung của hồng cầu: OpenStax Anatomy & Physiology, mục 18.3; thí nghiệm dung hợp tế bào chuột và người: Frye & Edidin 1970, J Cell Sci 7:319–335.
  //   Phân tử POPC và cholesterol: cấu trúc theo ChEBI (CHEBI:73001, CHEBI:16113), hình dạng 3D do Nhà Láp dựng bằng RDKit (đã dùng ở Lab Hóa sinh).
  // ====================================================================================================
  function helixTube(api, parent, p0, p1, material, o = {}) {   // một đoạn xoắn α vẽ thành ống xoắn lò xo từ p0 tới p1
    const T = api.T, a = new T.Vector3(...p0), b = new T.Vector3(...p1), ax = b.clone().sub(a), len = ax.length(), turns = Math.max(2, Math.round(len / (o.pitch || 0.54))), n = turns * 10, pts = [];
    ax.normalize(); const u = new T.Vector3(1, 0, 0).cross(ax).normalize(), v = ax.clone().cross(u), hr = o.hr || 0.23;
    for (let i = 0; i <= n; i++) { const t = i / n, th = t * turns * Math.PI * 2 + (o.ph || 0); pts.push(a.clone().addScaledVector(ax, t * len).addScaledVector(u, Math.cos(th) * hr).addScaledVector(v, Math.sin(th) * hr)); }
    const m = M.vtube(api, pts, o.r || 0.16, material, parent, { rs: 5, seg: n }); m.userData.noPick = true; return m;
  }

  function tbm24mosaic(api) {
    if (!K.ready(api, ['kcsa'])) return;
    const T = api.T, W = 20, HY = 2.1, rnd = api.rand(31), sm = small(api), kc = K.data.kcsa;
    api.view({ pos: [9, 8.6, 40], target: [0, -1.5, 1], min: 8, max: 110 }); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    const root = api.group(), dummy = new T.Object3D();
    // ----- protein: vị trí gốc, bán kính chiếm chỗ trong màng, cách trôi -----
    const PR = [{ k: 'kcsa', x: -4.8, z: W / 2 - 1.3, r: 2.5, ax: 1.3, az: 0.45, w: 0.11 }, { k: 'gly', x: 4.6, z: W / 2 - 1.1, r: 1.75, ax: 1.2, az: 0.4, w: 0.09 }, { k: 'one', x: 0.2, z: W / 2 - 0.6, r: 0.75, ax: 0.9, az: 0.25, w: 0.16 }];
    PR.forEach((p, i) => { p.g = api.group(root); p.ph = i * 2.1; p.cx = p.x; p.cz = p.z; });
    // (1) kênh K⁺ KcsA: bốn chuỗi, vẽ theo toạ độ thật
    { const cols = [0x14B8A6, 0x0EA5E9, 0x22C55E, 0x6366F1]; kc.chains.forEach((ch, i) => { K.tubeTrace(api, ch.ca, { s: 0.01, r: 0.15, parent: PR[0].g, sub: 1.5, rad: 5, color: () => cols[i], caps: true }); }); PR[0].g.traverse(o => { o.userData.noPick = true; });
      kc.k.forEach(q => { api.mesh(new T.SphereGeometry(0.15, 14, 10), api.mat(0xA855F7, { emissive: 0x581C87, emissiveIntensity: 0.5 }), [q[0] * 0.01, q[1] * 0.01, q[2] * 0.01], PR[0].g); }); }
    // (2) glycoprotein xuyên màng nhiều lần: bó 7 đoạn xoắn, phần ngoài mang chuỗi đường
    const sugarM = api.mat(0x34D399, { roughness: 0.5 }), sugarG = new T.SphereGeometry(0.27, 10, 8);
    const sugarChain = (parent, p, n, seed) => { const r = api.rand(seed), g = api.group(parent); let q = new T.Vector3(...p), d = new T.Vector3((r() - 0.5) * 0.6, 1, (r() - 0.5) * 0.6).normalize(); const out = [];
      for (let i = 0; i < n; i++) { q = q.clone().addScaledVector(d, 0.5); d.x += (r() - 0.5) * 0.5; d.z += (r() - 0.5) * 0.5; d.normalize(); const m = api.mesh(sugarG, sugarM, [q.x, q.y, q.z], g); m.userData.noPick = true; out.push(q); if (i === Math.floor(n / 2) && n > 5) { let q2 = q.clone(), d2 = new T.Vector3(d.z, 0.6, -d.x).normalize(); for (let j = 0; j < 3; j++) { q2 = q2.clone().addScaledVector(d2, 0.5); const m2 = api.mesh(sugarG, sugarM, [q2.x, q2.y, q2.z], g); m2.userData.noPick = true; } } }
      return out; };
    { const g = new T.Group(), hm = api.mat(0xF59E0B, { roughness: 0.45 }), lm = api.mat(0xFBBF24, { roughness: 0.5 }), tops = [], bots = [];
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, r = i === 0 ? 0 : 1.05, x = Math.cos(a) * r * (i ? 1 : 0), z = Math.sin(a) * r * (i ? 1 : 0), t = (i % 2 ? 1 : -1) * 0.22, p0 = [x - t * 0.5, -2.7, z + t * 0.4], p1 = [x + t * 0.5, 2.7, z - t * 0.4]; helixTube(api, g, p0, p1, hm, { ph: i }); tops.push(p1); bots.push(p0); }
      for (let i = 0; i < 6; i++) { const A = (i % 2 ? bots : tops), a = A[i], b = A[i + 1], up = i % 2 ? -1 : 1; M.vtube(api, [a, [(a[0] + b[0]) / 2, a[1] + up * 0.7, (a[2] + b[2]) / 2], b], 0.11, lm, g, { rs: 5 }).userData.noPick = true; }
      M.blob(api, 1.25, api.mat(0xF59E0B, { roughness: 0.55 }), [0.1, 3.9, 0], g, { detail: 2, k: 0.25, seed: 8, scale: [1.1, 0.8, 1] }).userData.noPick = true;
      sugarChain(g, [0.6, 4.6, 0.3], 8, 3); sugarChain(g, [-0.7, 4.5, -0.4], 6, 5); sugarChain(g, [0.1, 4.6, -0.8], 5, 7);
      PR[1].sugar = M.bake(api, g, PR[1].g).find(m => m.material === sugarM); }
    // (3) protein xuyên màng một lần
    { const g = PR[2].g, mm = api.mat(0xEF4444, { roughness: 0.45 }); helixTube(api, g, [0, -2.8, 0], [0, 2.8, 0], mm); M.blob(api, 0.85, mm, [0.15, 3.5, 0], g, { detail: 2, k: 0.22, seed: 12 }).userData.noPick = true; M.blob(api, 0.55, mm, [-0.1, -3.2, 0.1], g, { detail: 2, k: 0.2, seed: 14 }).userData.noPick = true; }
    // ----- protein ngoại vi, bộ khung tế bào (đi theo lá trong), protein ngoại vi mặt ngoài (đi theo lá ngoài) -----
    const gIn = api.group(root), gOut = api.group(root), perM = api.mat(0x8B5CF6, { roughness: 0.5 });
    const perIn = [[-0.6, -3.35, -4.6], [6.5, -3.35, 3.4], [-7.2, -3.35, -5.8]]; perIn.forEach((p, i) => { M.blob(api, 0.95, perM, p, gIn, { detail: 2, k: 0.24, seed: 20 + i, scale: [1.2, 0.8, 1] }).userData.noPick = true; });
    const skM = api.mat(0x64748B, { roughness: 0.6 });
    [[[-11, -4.6, -7], perIn[2].map((v, k) => k === 1 ? v - 0.8 : v), perIn[0].map((v, k) => k === 1 ? v - 0.8 : v), [4, -4.9, -1], perIn[1].map((v, k) => k === 1 ? v - 0.8 : v), [11, -4.6, 6]], [[-10, -5.0, 6], [-4, -5.3, 2], perIn[0].map((v, k) => k === 1 ? v - 0.9 : v), [3, -5.2, -8], [9, -4.8, -10]]].forEach(pts => { M.vtube(api, pts, 0.22, skM, gIn, { rs: 6 }).userData.noPick = true; });
    M.blob(api, 0.8, api.mat(0xEC4899, { roughness: 0.5 }), [-1.5, 3.25, 6.6], gOut, { detail: 2, k: 0.22, seed: 30, scale: [1.2, 0.75, 1] }).userData.noPick = true;
    // ----- lipid: hai lá, mỗi lá là một lưới ô; phân tử đổi chỗ với hàng xóm (khuếch tán ngang) -----
    const DX = 0.87, DZ = DX * 0.866, NXs = Math.floor(W / DX), NZs = Math.floor(W / DZ);
    const headG = new T.OctahedronGeometry(0.37, 1), tailM = api.mat(0xFDE9A8, { roughness: 0.7 });
    const cyl = (len, r) => { const g = new T.CylinderGeometry(r, r, len, 4, 1, true); g.translate(0, -len / 2, 0); return g; };
    const tailG = (() => { const a = cyl(1.75, 0.075); a.translate(-0.15, -0.3, 0); const b1 = cyl(0.9, 0.075); b1.translate(0.15, -0.3, 0); const b2 = cyl(0.9, 0.075); b2.rotateZ(Math.PI / 6); b2.translate(0.15, -1.2, 0); return M.mergeGeos(api, [a, b1, b2]); })();
    const cholG = (() => { const a = new T.BoxGeometry(0.42, 1.25, 0.16); a.translate(0, -0.95, 0); const b = new T.SphereGeometry(0.17, 8, 6); b.translate(0, -0.2, 0); const c = cyl(0.55, 0.06); c.translate(0, -1.55, 0); return M.mergeGeos(api, [a, b, c]); })();
    const LF = [1, -1].map((side, li) => {
      const sites = [], lip = [], at = [];
      for (let j = 0; j < NZs; j++) for (let i = 0; i < NXs; i++) sites.push([-W / 2 + (i + 0.5 + (j % 2 ? 0.25 : -0.25)) * DX, -W / 2 + (j + 0.5) * DZ]);
      sites.forEach((s, k) => { const ty = rnd() < 0.16 ? 1 : (side > 0 && rnd() < 0.055 ? 2 : 0); lip.push({ s: k, x: s[0], z: s[1], ty, ph: rnd() * 6.283, tr: false, n: 0 }); at.push(k); });
      const pl = lip.filter(l => l.ty !== 1), ch = lip.filter(l => l.ty === 1), gl = lip.filter(l => l.ty === 2);
      pl.forEach((l, i) => { l.n = i; }); ch.forEach((l, i) => { l.n = i; });
      const g = api.group(root), hm = api.mat(0xffffff, { roughness: 0.45 }), heads = new T.InstancedMesh(headG, hm, pl.length), tails = new T.InstancedMesh(tailG, tailM, pl.length), chol = new T.InstancedMesh(cholG, api.mat(0xF97316, { roughness: 0.5 }), ch.length);
      const c0 = new T.Color(side > 0 ? 0x3B82F6 : 0x60A5FA), cT = new T.Color(0xFACC15);
      for (let t = 0; t < 7; t++) pl[Math.floor(rnd() * pl.length)].tr = true;
      pl.forEach(l => heads.setColorAt(l.n, l.tr ? cT : c0)); heads.instanceColor.needsUpdate = true;
      [heads, tails, chol].forEach(m => { m.userData.noPick = true; m.frustumCulled = false; g.add(m); });
      const gGly = api.group(root), beads = new T.InstancedMesh(sugarG, sugarM, gl.length * 4); beads.userData.noPick = true; beads.frustumCulled = false; gGly.add(beads);
      return { side, sites, lip, at, pl, ch, gl, g, heads, tails, chol, gGly, beads, q: new T.Quaternion().setFromEuler(new T.Euler(side > 0 ? 0 : Math.PI, 0, 0)) };
    });
    // ----- nhãn -----
    const lb = (t, target, off, c, parent) => api.label(t, target, { parent: parent || root, off, lead: true, color: c });
    const tx = (a, b) => sm ? b : a, hub = k => { const o = new T.Object3D(); (k || root).add(o); return o; };
    const aHead = hub(), aTail = hub(), aChol = hub(), aGlyL = hub(), aSug = hub(PR[1].g), aK = hub(PR[0].g), aOne = hub(PR[2].g);
    aSug.position.set(0.6, 7.0, 0.3); aK.position.set(0.4, -0.6, 2.3); aOne.position.set(0.25, 0.3, 0.3);
    const LB = {
      out: lb('Mặt ngoài tế bào', [-W / 2 + 2, HY + 0.4, -W / 2 + 2], [-1.5, 3.6, 0], '#0369A1'), inn: lb('Mặt trong (tế bào chất)', [-W / 2 + 2.5, -HY - 0.5, W / 2 - 0.5], [-2.5, -2.6, 0], '#0369A1'),
      head: lb(tx('Đầu phospholipid: ưa nước', 'Đầu ưa nước'), aHead, [1.5, 4.4, 0], '#1D4ED8'), tail: lb(tx('Đuôi acid béo: kị nước', 'Đuôi kị nước'), aTail, [2.6, -4.4, 0], '#A16207'), chol: lb('Cholesterol', aChol, [3.4, -5.4, 0], '#C2410C'),
      kcsa: lb(tx('Kênh K⁺ (KcsA): protein xuyên màng', 'Kênh K⁺'), aK, [-3.6, -4.0, 0], '#0F766E'), gly: lb(tx('Glycoprotein: chuỗi đường chỉ có ở mặt ngoài', 'Glycoprotein'), aSug, [0.5, 2.6, 0], '#047857'), one: lb(tx('Protein xuyên màng một lần', 'Protein xuyên màng'), aOne, [-0.6, -5.2, 0], '#B91C1C'),
      glyl: lb('Glycolipid', aGlyL, [-2.6, 3.0, 0], '#047857'), pin: lb(tx('Protein ngoại vi (bám mặt trong)', 'Protein ngoại vi'), perIn[1], [3.6, -1.6, 0], '#6D28D9', gIn), sk: lb(tx('Bộ khung tế bào: các sợi dưới màng', 'Bộ khung tế bào'), [-10, -5.0, 6], [-1.2, -2.6, 0], '#334155', gIn),
      core: lb('Lõi kị nước của màng', [W / 2 - 0.5, 0, W / 2 - 0.5], [2.2, 0.3, 0], '#92400E')
    };
    // ----- điều khiển -----
    let run = true, sepT = 0, sep = 0, tclock = 0;
    const vis = { out: true, inn: true, chol: true, prot: true, sug: true, sk: true };
    api.section('🧬 Màng sinh chất: mô hình khảm động');
    api.toggle({ label: 'Chạy: các phân tử trôi trong màng', value: true, onChange: v => { run = v; } });
    api.toggle({ label: 'Tách hai lớp phospholipid', value: false, onChange: v => { sepT = v ? 1 : 0; } });
    api.checklist([{ k: 'out', label: 'Lớp phospholipid ngoài' }, { k: 'inn', label: 'Lớp phospholipid trong' }, { k: 'chol', label: 'Cholesterol' }, { k: 'prot', label: 'Protein' }, { k: 'sug', label: 'Chuỗi đường (carbohydrate)' }, { k: 'sk', label: 'Bộ khung tế bào' }], (k, on) => { vis[k] = on; show(); });
    api.note('<b>Vật thật:</b> một mảng màng sinh chất của tế bào động vật, rộng khoảng 20 nm. <b>«Khảm»</b>: protein nằm xen trong lớp kép phospholipid như các mảnh ghép. <b>«Động»</b>: các phân tử không đứng yên mà trôi ngang trong mặt phẳng màng. Em theo dõi các đầu phospholipid <b>màu vàng</b> để thấy chúng đổi chỗ.');
    api.note('<b>Hai mặt khác nhau:</b> chuỗi đường của glycoprotein và glycolipid chỉ quay ra <b>mặt ngoài</b>; bộ khung tế bào bám ở <b>mặt trong</b>. Em xoay mô hình để nhìn từ dưới lên.');
    api.note('<b>Số đo:</b> màng dày 5–10 nm, mỏng hơn đường kính hồng cầu khoảng 1.\u2060000 lần. Ở màng tế bào người điển hình, protein chiếm khoảng 50% khối lượng, lipid khoảng 40%, carbohydrate 10%. Đoạn xuyên màng của protein thường gồm 20–25 amino acid kị nước. Chuỗi đường dài 2–60 đơn phân. Cholesterol nằm xen giữa các phospholipid, giúp màng không quá cứng khi lạnh và không quá lỏng khi nóng.');
    api.note('⚠️ Hình <b>minh hoạ</b>: số lượng và cách xếp của phospholipid, tỉ lệ cholesterol, tốc độ trôi, hình dạng của glycoprotein, protein xuyên màng một lần, protein ngoại vi và sợi bộ khung; vị trí cao thấp của kênh K⁺ so với màng. Riêng kênh K⁺ vẽ theo toạ độ thật (PDB 1BL8, kênh KcsA của vi khuẩn <i>Streptomyces lividans</i>), ba quả cầu tím là ion K⁺ trong tệp toạ độ.');
    K.source(api, 'OpenStax Biology 2e, mục 5.1: các thành phần của màng, bề dày 5–10 nm, tỉ lệ khối lượng, chuỗi đường chỉ ở mặt ngoài, vai trò của cholesterol, mô hình khảm động của Singer và Nicolson (1972). Kênh K⁺ KcsA: PDB 1BL8; Doyle và cs. 1998, Science 280:69–77. Spectrin, protein bộ khung của hồng cầu: OpenStax Anatomy & Physiology, mục 18.3.');
    K.legend(api, [[0x3B82F6, 'đầu phospholipid'], [0xFACC15, 'phospholipid được đánh dấu'], [0xFDE9A8, 'đuôi acid béo'], [0xF97316, 'cholesterol'], [0x34D399, 'chuỗi đường'], [0x14B8A6, 'kênh K⁺'], [0xF59E0B, 'glycoprotein'], [0x8B5CF6, 'protein ngoại vi'], [0x64748B, 'bộ khung']]);
    function show() {
      LF[0].g.visible = vis.out; LF[1].g.visible = vis.inn; LF.forEach(f => { f.chol.visible = vis.chol; f.gGly.visible = vis.sug && vis.out && f.side > 0; });
      PR.forEach(p => { p.g.visible = vis.prot; }); gOut.visible = vis.prot; gIn.visible = vis.prot || vis.sk;
      gIn.children.forEach((c, i) => { c.visible = i < 3 ? vis.prot : vis.sk; });
      if (PR[1].sugar) PR[1].sugar.visible = vis.sug;
      LB.head.show(vis.out); LB.tail.show(vis.out); LB.chol.show(vis.chol && vis.out); LB.glyl.show(vis.sug && vis.out); LB.kcsa.show(vis.prot); LB.gly.show(vis.prot && vis.sug); LB.one.show(vis.prot); LB.pin.show(vis.prot); LB.sk.show(vis.sk); LB.inn.show(vis.inn); LB.out.show(vis.out);
    }
    // ----- chuyển động -----
    const nbOf = (k, r) => { const i = k % NXs, j = Math.floor(k / NXs), c = [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1], [i + (j % 2 ? 1 : -1), j + 1], [i + (j % 2 ? 1 : -1), j - 1]][Math.floor(r * 6)]; return (c[0] < 0 || c[0] >= NXs || c[1] < 0 || c[1] >= NZs) ? -1 : c[1] * NXs + c[0]; };
    let acc = 0, frame = 0;
    const frontChol = f => { let best = null; for (let k = f.sites.length - 1; k >= f.sites.length - 2 * NXs && k >= 0; k--) { const l = f.lip[f.at[k]]; if (l.ty === 1 && l.x > 5.5 && (!best || l.z > best.z)) best = l; } return best || f.ch[f.ch.length - 1]; };
    function place(time, dt) {
      const sy = sep * 3.2;
      PR.forEach(p => { p.cx = p.x + Math.sin(time * p.w + p.ph) * p.ax; p.cz = p.z + Math.cos(time * p.w * 0.8 + p.ph) * p.az; p.g.position.set(p.cx, 0, p.cz); p.g.rotation.y = Math.sin(time * p.w * 0.7 + p.ph) * 0.5; });
      gIn.position.y = -sy; gOut.position.y = sy;
      LF.forEach(f => {
        const ease = Math.min(1, dt * 3.2), yH = f.side * (HY + sy); let gi = 0;
        f.lip.forEach(l => {
          const s = f.sites[l.s]; l.x += (s[0] - l.x) * ease; l.z += (s[1] - l.z) * ease;
          let x = l.x + Math.sin(time * 1.7 + l.ph) * 0.07, z = l.z + Math.cos(time * 1.3 + l.ph * 1.7) * 0.07;
          for (let q = 0; q < 3; q++) { const p = PR[q], dx = x - p.cx, dz = z - p.cz, d = Math.hypot(dx, dz), R = p.r + 0.35; if (d < R) { const k = (R + (d - R) * 0.18) / Math.max(d, 0.001); x = p.cx + dx * k; z = p.cz + dz * k; } }
          const y = yH + Math.sin(time * 2.1 + l.ph * 2.3) * 0.06;
          dummy.position.set(x, y, z); dummy.quaternion.copy(f.q); dummy.rotateY(l.ph + time * 0.25); dummy.scale.setScalar(1); dummy.updateMatrix();
          if (l.ty === 1) f.chol.setMatrixAt(l.n, dummy.matrix); else { f.tails.setMatrixAt(l.n, dummy.matrix); dummy.scale.setScalar(l.tr ? 1.25 : 1); dummy.updateMatrix(); f.heads.setMatrixAt(l.n, dummy.matrix); }
          if (l.ty === 2) for (let b = 0; b < 4; b++) { dummy.position.set(x + Math.sin(l.ph + b) * 0.16 * b, y + 0.5 + b * 0.46, z + Math.cos(l.ph * 2 + b) * 0.16 * b); dummy.scale.setScalar(0.85); dummy.updateMatrix(); f.beads.setMatrixAt(gi++, dummy.matrix); }
        });
        f.heads.instanceMatrix.needsUpdate = f.tails.instanceMatrix.needsUpdate = f.chol.instanceMatrix.needsUpdate = true; if (f.side > 0) f.beads.instanceMatrix.needsUpdate = true;
      });
      // điểm bám của các nhãn đi theo một phân tử cụ thể ở lá ngoài
      const f = LF[0], a = f.lip[f.at[f.sites.length - 4]], c = frontChol(f), gl = f.gl[f.gl.length - 1], yy = HY + sy;
      aHead.position.set(a.x, yy + 0.3, a.z); aTail.position.set(W / 2 - 3.2, yy - 1.3, W / 2 - 0.2); if (c) aChol.position.set(c.x, yy - 1.0, c.z + 0.2); if (gl) aGlyL.position.set(gl.x, yy + 2.2, gl.z);
      LB.core.show(sep > 0.5);
    }
    show(); place(0, 1);
    api.onFrame((dt, time) => {
      sep += (sepT - sep) * Math.min(1, dt * 3);
      if (run) {
        tclock += dt; acc += dt * 26;   // khoảng 26 lượt đổi chỗ mỗi giây trên mỗi lá
        while (acc >= 1) { acc -= 1; LF.forEach(f => { const a = Math.floor(rnd() * f.sites.length), b = nbOf(a, rnd()); if (b < 0) return; const la = f.lip[f.at[a]], lb2 = f.lip[f.at[b]]; la.s = b; lb2.s = a; const t = f.at[a]; f.at[a] = f.at[b]; f.at[b] = t; }); }
        // phân tử được đánh dấu đổi chỗ thường xuyên hơn để dễ theo dõi
        if (rnd() < dt * 5) LF.forEach(f => { const tr = f.pl.filter(l => l.tr), l = tr[Math.floor(rnd() * tr.length)], b = nbOf(l.s, rnd()); if (b < 0) return; const o = f.lip[f.at[b]], a = l.s; l.s = b; o.s = a; const t = f.at[a]; f.at[a] = f.at[b]; f.at[b] = t; });
      }
      if ((frame++ & 1) === 0 || Math.abs(sepT - sep) > 0.01) place(run ? tclock : tclock, dt * 2);
    });
    api.data(() => ({ title: 'Các thành phần của màng sinh chất', sub: 'Theo OpenStax Biology 2e, mục 5.\u20601. Tỉ lệ là phần trăm khối lượng ở màng của một tế bào người điển hình.', table: { head: ['Thành phần', 'Ở đâu trong màng', 'Ghi chú'], rows: [
      ['Phospholipid', 'tạo thành lớp kép: đầu ưa nước quay ra hai mặt, đuôi kị nước quay vào trong', 'lipid chiếm khoảng 40% khối lượng màng'], ['Cholesterol', 'xen giữa các phospholipid', 'đệm ảnh hưởng của nhiệt độ lên độ lỏng của màng'],
      ['Protein xuyên màng', 'cắm xuyên qua lớp kép; đoạn xuyên màng thường dài 20–25 amino acid kị nước', 'protein chiếm khoảng 50% khối lượng màng'], ['Protein ngoại vi', 'bám ở mặt trong hoặc mặt ngoài, gắn với protein xuyên màng hoặc với phospholipid', ''],
      ['Carbohydrate', 'chuỗi 2–60 đơn phân gắn vào protein (glycoprotein) hoặc lipid (glycolipid), chỉ ở mặt ngoài', 'khoảng 10% khối lượng màng'], ['Bề dày màng', '5–10 nm', 'hồng cầu rộng khoảng 8 µm, gấp khoảng 1.\u2060000 lần']],
      }, chart: { type: 'pie', title: 'Màng tế bào người điển hình (% khối lượng)', labels: ['Protein khoảng 50%', 'Lipid khoảng 40%', 'Carbohydrate 10%'], values: [50, 40, 10], colors: ['#14B8A6', '#3B82F6', '#34D399'] } }));
  }

  // ---------- hai phân tử thật của màng: phosphatidylcholine (POPC) và cholesterol; 1 đơn vị dựng = 1 Å ----------
  function tbm24lipid(api) {
    if (!K.ready(api, ['mol'])) return;
    const T = api.T, D = K.data.mol;
    api.view({ pos: [0, 1, 82], target: [0, 0, 0], min: 14, max: 160 }); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    // đặt phân tử đứng thẳng: trục dài nhất thẳng đứng, nguyên tử «đầu» ở phía trên
    const stand = (m, headIdx, at) => {
      const g = api.group(null, at), mol = K.molecule(api, m, { parent: g, k: 1 }), n = mol.pos.length, c = new T.Vector3(); mol.pos.forEach(p => c.add(p)); c.multiplyScalar(1 / n);
      let ax = new T.Vector3(0.3, 1, 0.2).normalize(); for (let it = 0; it < 30; it++) { const v = new T.Vector3(); mol.pos.forEach(p => { const d = p.clone().sub(c); v.addScaledVector(d, d.dot(ax)); }); ax = v.normalize(); }
      if (mol.pos[headIdx].clone().sub(c).dot(ax) < 0) ax.negate();
      mol.g.quaternion.setFromUnitVectors(ax, new T.Vector3(0, 1, 0)); mol.g.position.copy(c.clone().applyQuaternion(mol.g.quaternion).negate());
      return { g, mol, w: i => mol.atoms[i] };
    };
    const E = m => m.e.split(''), find = (m, el) => E(m).map((e, i) => e === el ? i : -1).filter(i => i >= 0);
    const ccDouble = m => { const out = []; for (let q = 0; q < m.b.length; q += 3) if (m.b[q + 2] >= 20 && m.e[m.b[q]] === 'C' && m.e[m.b[q + 1]] === 'C') out.push([m.b[q], m.b[q + 1]]); return out; };
    const pc = D.popc, ch = D.cholesterol, iP = find(pc, 'P')[0], iN = find(pc, 'N')[0], dbl = ccDouble(pc), iO = find(ch, 'O')[0], dblC = ccDouble(ch);
    const A = stand(pc, iN, [-9, 0, 0]), B = stand(ch, iO, [11, 0, 0]);
    const lb = (t, obj, off, c) => api.label(t, obj, { off, lead: true, color: c });
    // đầu tận cùng của hai đuôi: hai nguyên tử carbon xa nguyên tử P nhất, nằm trên hai nhánh khác nhau
    const G = K.graph(pc), dP = G.dist([iP]), far = dP.map((d, i) => [d, i]).filter(x => pc.e[x[1]] === 'C').sort((a, b) => b[0] - a[0]), t1 = far[0][1], dT = G.dist([t1]), t2 = far.find(x => dT[x[1]] > 10)[1];
    const satEnd = dbl.length ? (G.dist([dbl[0][0]])[t1] < G.dist([dbl[0][0]])[t2] ? t2 : t1) : t1, unsEnd = satEnd === t1 ? t2 : t1;
    lb('Đầu ưa nước: nhóm choline', A.w(iN), [-7.5, 3.5, 0], '#1D4ED8'); lb('Nhóm phosphate', A.w(iP), [-8.5, 0.5, 0], '#C2410C');
    if (dbl.length) lb('Nối đôi C=C: chỗ đuôi không no bị gập', A.w(dbl[0][0]), [-10, -1.5, 0], '#B91C1C');
    lb('Đuôi acid béo no: thẳng', A.w(satEnd), [-8, -3.5, 0], '#A16207'); lb('Đuôi acid béo không no', A.w(unsEnd), [7.5, -4.5, 0], '#A16207');
    lb('Nhóm –OH: phần ưa nước của cholesterol', B.w(iO), [7.5, 4, 0], '#1D4ED8'); const ringC = K.graph(ch).ringBonds(); if (ringC.length) lb('Bốn vòng carbon gắn liền nhau: cứng, phẳng', B.w(ringC[Math.floor(ringC.length / 2)][0]), [10, 0.5, 0], '#C2410C');
    api.section('🧪 Hai phân tử lipid của màng');
    api.note(`<b>Phosphatidylcholine</b> (bên trái; ở đây là POPC, ${pc.f.replace(/(\d+)/g, '<sub>$1</sub>')}, ${pc.e.length} nguyên tử): một phospholipid. Phân tử có khung glycerol ba carbon, hai acid béo gắn vào carbon 1 và 2, nhóm phosphate gắn vào carbon 3. <b>Đầu</b> (phosphate và choline) ưa nước, <b>hai đuôi</b> acid béo kị nước. Trong nước, các phân tử tự xếp thành lớp kép: đuôi quay vào nhau, đầu quay ra ngoài.`);
    api.note(`<b>Cholesterol</b> (bên phải; ${ch.f.replace(/(\d+)/g, '<sub>$1</sub>')}, ${ch.e.length} nguyên tử): có bốn vòng carbon gắn liền nhau. Trong màng, nó nằm xen giữa các phospholipid.`);
    api.note('<b>Vì sao đuôi không no làm màng lỏng hơn?</b> Đuôi no thẳng nên xếp sít vào nhau, màng cứng. Đuôi không no có nối đôi làm đuôi gập một góc khoảng 30°, các phân tử không xếp sít được, màng giữ được độ lỏng khi trời lạnh.');
    api.note('⚠️ Hình dạng 3D của hai phân tử do Nhà Láp dựng bằng phần mềm RDKit từ cấu trúc trong ChEBI: đây là một hình dạng hợp lí của từng phân tử riêng lẻ, không phải toạ độ đo, và không phải hình dạng của phân tử khi đang nằm trong màng (trong màng hai đuôi nằm gần song song với nhau).');
    K.source(api, `Cấu trúc phân tử: ChEBI ${[pc.id, ch.id].map(K.chebi).join(', ')} (dữ liệu ChEBI, giấy phép CC BY 4.0). Hình dạng 3D do Nhà Láp dựng bằng RDKit rồi kiểm lại công thức và cấu hình không gian với ChEBI. Cấu tạo phospholipid, vai trò của nối đôi và của cholesterol: OpenStax Biology 2e, mục 5.1.`);
    api.data(() => ({ title: 'Hai phân tử lipid của màng', sub: 'Công thức theo bản ghi ChEBI của từng phân tử (CHEBI:73001 và CHEBI:16113).', table: { head: ['Phân tử', 'Công thức', 'Số nguyên tử', 'Phần ưa nước', 'Phần kị nước'], rows: [['Phosphatidylcholine (POPC)', pc.f, pc.e.length, 'đầu: phosphate và choline', 'hai đuôi acid béo (một no, một không no)'], ['Cholesterol', ch.f, ch.e.length, 'nhóm –OH', 'bốn vòng carbon và đuôi hydrocarbon']] } }));
  }

  // ---------- thí nghiệm dung hợp tế bào chuột và tế bào người (Frye & Edidin 1970) ----------
  function tbm24fusion(api) {
    const T = api.T, rnd = api.rand(77), N = 240, R1 = 2.6, R2 = R1 * Math.cbrt(2), TMAX = 40;
    api.view({ pos: [0, 2.2, 17], target: [0, 0, 0], min: 7, max: 50 }); api.homeView(true); api.camera.far = 2000; api.camera.updateProjectionMatrix();
    const cellM = c => api.mat(c, { opacity: 0.3, roughness: 0.35, depthWrite: false }), nucM = api.mat(0x6D4BA3, { opacity: 0.75, roughness: 0.5 });
    const gA = api.group(null, [-3.6, 0, 0]), gB = api.group(null, [3.6, 0, 0]), gH = api.group();
    const sA = api.mesh(new T.SphereGeometry(R1, 48, 32), cellM(0xCBD5E1), [0, 0, 0], gA), sB = api.mesh(new T.SphereGeometry(R1, 48, 32), cellM(0xCBD5E1), [0, 0, 0], gB), sH = api.mesh(new T.SphereGeometry(R2, 56, 40), cellM(0xCBD5E1), [0, 0, 0], gH);
    [sA, sB, sH].forEach(m => { m.renderOrder = 5; m.userData.noPick = true; });
    api.mesh(new T.SphereGeometry(0.95, 24, 16), nucM, [0, 0, 0], gA); api.mesh(new T.SphereGeometry(0.95, 24, 16), nucM, [0, 0, 0], gB); api.mesh(new T.SphereGeometry(0.95, 24, 16), nucM, [-1.15, 0.1, 0], gH); api.mesh(new T.SphereGeometry(0.95, 24, 16), nucM, [1.15, -0.1, 0], gH);
    const dotG = new T.IcosahedronGeometry(0.11, 0), mk = (c, em) => { const m = new T.InstancedMesh(dotG, api.mat(c, { emissive: em, emissiveIntensity: 0.7, roughness: 0.4 }), N); m.userData.noPick = true; m.frustumCulled = false; return m; };
    const green = mk(0x22C55E, 0x166534), red = mk(0xEF4444, 0x991B1B); api.root.add(green); api.root.add(red);
    const rndDir = () => { const u = rnd() * 2 - 1, a = rnd() * 6.283, s = Math.sqrt(1 - u * u); return new T.Vector3(s * Math.cos(a), u, s * Math.sin(a)); };
    const P0 = { g: [], r: [] }; let P = { g: [], r: [] };
    for (let i = 0; i < N; i++) { P0.g.push(rndDir()); P0.r.push(rndDir()); }
    const d = new T.Object3D(), tmp = new T.Vector3();
    let fused = 0, fuseT = 0, t = 0, run = false, ready = false;
    const seed = () => { P = { g: [], r: [] }; for (let i = 0; i < N; i++) { let a = rndDir(); a.x = -Math.abs(a.x); P.g.push(a); let b = rndDir(); b.x = Math.abs(b.x); P.r.push(b); } };
    seed();
    const LB = { m: api.label('Tế bào chuột: protein màng hiện màu xanh lục', [0, R1, 0], { parent: gA, off: [-0.5, 1.5, 0], lead: true, color: '#15803D' }), h: api.label('Tế bào người: protein màng hiện màu đỏ', [0, R1, 0], { parent: gB, off: [0.5, 1.5, 0], lead: true, color: '#B91C1C' }), x: api.label('Tế bào lai: một màng chung, hai nhân', [R2 * 0.68, R2 * 0.68, 0.6], { parent: gH, off: [2.2, 1.2, 0], lead: true }) };
    const clock = pillBox(api);
    api.section('🔬 Thí nghiệm dung hợp tế bào (1970)');
    api.button('① Dung hợp hai tế bào', () => { if (fused) return; fused = 1; fuseT = 0; t = 0; seed(); NL.audio.play('pop'); upd(); });
    api.button('② ▶ Ủ ở 37 °C trong 40 phút (tua nhanh)', () => { if (!fused) { fused = 1; fuseT = 1; seed(); } if (t >= TMAX) { t = 0; seed(); } run = true; });
    const sl = api.slider({ label: 'Thời gian sau dung hợp', min: 0, max: TMAX, step: 1, value: 0, unit: 'phút', onInput: v => { if (!fused) return; run = false; jump(v); } });
    api.button('↺ Làm lại từ đầu', () => { fused = 0; fuseT = 0; t = 0; run = false; seed(); upd(); });
    const stat = api.note('');
    api.note('<b>Câu hỏi:</b> các phân tử trên màng đứng yên một chỗ, hay di chuyển được? <b>Cách làm:</b> dùng virus Sendai cho tế bào chuột dung hợp với tế bào người (hai dòng tế bào nuôi cấy), rồi theo dõi tế bào lai bằng kháng thể huỳnh quang: kháng nguyên trên màng của tế bào chuột hiện màu <b>xanh lục</b> (fluorescein), của tế bào người hiện màu <b>đỏ</b> (tetramethylrhodamine).');
    api.note('<b>Kết quả của Frye và Edidin (1970):</b> 5 phút sau dung hợp, trên tế bào lai hai màu còn tách riêng. Tới 40 phút, hơn 90% tế bào lai đã có hai màu trộn lẫn hoàn toàn. Thêm chất ức chế tổng hợp protein hay chất ức chế tạo ATP, hai màu vẫn trộn; chỉ khi <b>hạ nhiệt độ</b> thì sự trộn mới bị ngăn lại. <b>Kết luận của tác giả:</b> bề mặt tế bào không phải một cấu trúc cứng mà «lỏng», đủ để các kháng nguyên bề mặt khuếch tán tự do. Đây là bằng chứng cho chữ «động» trong mô hình khảm động.');
    api.note('⚠️ Hình <b>minh hoạ</b>: mô hình chỉ vẽ một tế bào lai và tô sẵn hai màu từ trước khi dung hợp cho dễ theo dõi (trong thí nghiệm thật, tế bào lai được nhuộm huỳnh quang sau khi dung hợp); số chấm, tốc độ trôi của từng chấm, kích thước tế bào và nhân do em chọn. Con số «chấm đã sang nửa bên kia» là số đếm trên mô hình, không phải số đo của bài báo. Con số «hơn 90%» của bài báo là tỉ lệ tế bào lai đã trộn màu hoàn toàn, tính trên cả quần thể tế bào.');
    K.source(api, 'Frye & Edidin 1970, J Cell Sci 7:319–335, doi:10.1242/jcs.7.2.319: tế bào chuột (dòng cl 1D) và tế bào người (dòng VA-2) dung hợp bằng virus Sendai; kháng nguyên của chuột hiện bằng fluorescein (xanh lục), của người bằng tetramethylrhodamine (đỏ); 5 phút sau dung hợp hai màu còn tách riêng, tới 40 phút hơn 90% tế bào lai trộn màu hoàn toàn; các chất ức chế tổng hợp protein (puromycin, cycloheximide, chloramphenicol), ức chế tạo ATP (dinitrophenol, NaF) không ngăn được, chỉ hạ nhiệt độ mới ngăn được; giữ ở 37 °C. (Em đọc phần tóm tắt qua trang tổng hợp ScienceGate; chưa đọc toàn văn.)');
    // bước ngẫu nhiên trên mặt cầu; hệ số do em chọn (hình minh hoạ): 5 phút còn rõ hai nửa, 40 phút đã lẫn khắp bề mặt
    const SIG = 0.185;
    const walk = (p, dtm) => { const s = SIG * Math.sqrt(dtm); tmp.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(2 * s * 1.7); p.add(tmp).normalize(); };
    function jump(v) { seed(); t = 0; const n = Math.round(v * 2); for (let k = 0; k < n; k++) { P.g.forEach(p => walk(p, 0.5)); P.r.forEach(p => walk(p, 0.5)); } t = v; upd(); }
    function mixed() { let w = 0; P.g.forEach(p => { if (p.x > 0) w++; }); P.r.forEach(p => { if (p.x < 0) w++; }); return w / (2 * N); }   // phần chấm đã sang nửa bên kia (trộn đều hoàn toàn: 0,5)
    function upd() {
      if (!ready) return;
      const f = sstep(0, 1, fuseT);
      gA.visible = gB.visible = f < 0.98; gH.visible = f > 0.02; gA.position.x = -3.6 * (1 - f) - 1.0 * f; gB.position.x = 3.6 * (1 - f) + 1.0 * f; gA.scale.setScalar(1 - 0.15 * f); gB.scale.setScalar(1 - 0.15 * f); gH.scale.setScalar(0.6 + 0.4 * f);
      sH.material.opacity = 0.3 * f; LB.m.show(!fused); LB.h.show(!fused); LB.x.show(fused && f > 0.9);
      for (let i = 0; i < N; i++) {
        if (f < 0.5) { d.position.copy(P0.g[i]).multiplyScalar(R1 * gA.scale.x).add(gA.position); d.updateMatrix(); green.setMatrixAt(i, d.matrix); d.position.copy(P0.r[i]).multiplyScalar(R1 * gB.scale.x).add(gB.position); d.updateMatrix(); red.setMatrixAt(i, d.matrix); }
        else { d.position.copy(P.g[i]).multiplyScalar(R2 * gH.scale.x); d.updateMatrix(); green.setMatrixAt(i, d.matrix); d.position.copy(P.r[i]).multiplyScalar(R2 * gH.scale.x); d.updateMatrix(); red.setMatrixAt(i, d.matrix); }
      }
      green.instanceMatrix.needsUpdate = red.instanceMatrix.needsUpdate = true;
      const mx = fused ? mixed() : 0, pc = Math.round(mx * 100);
      stat.set(!fused ? 'Hai tế bào còn riêng rẽ. Em bấm <b>①</b> để dung hợp.' : `<div style="font-size:15px;line-height:1.5">Sau dung hợp: <b>${Math.round(t)} phút</b><br>Chấm đã sang nửa bên kia: <b>${pc}%</b></div>` + barRow('0% = hai nửa riêng · 50% = trộn đều hoàn toàn', pc + '%', Math.min(1, mx / 0.5), '#F59E0B') + (t < 6 ? '<div style="margin-top:5px">Hai màu còn ở hai nửa riêng, mới lẫn vào nhau ở vùng giáp ranh.</div>' : t >= 39.5 ? '<div style="margin-top:5px">Hai màu đã lẫn vào nhau khắp bề mặt.</div>' : '<div style="margin-top:5px">Hai màu đang lấn dần sang nhau.</div>'));
      clock.set(!fused ? '⏱ Chưa dung hợp' : `⏱ ${Math.round(t)} phút sau dung hợp · 37 °C${run ? ' · tua nhanh ×150' : ''}`);
      if (Math.abs(sl.value - t) > 0.6) sl.set(Math.round(t), true);
    }
    ready = true; upd();
    api.onFrame(dt => {
      let ch = false;
      if (fused && fuseT < 1) { fuseT = Math.min(1, fuseT + dt / 1.4); ch = true; }
      if (run && fused && fuseT >= 1) { const dtm = dt * 2.5; P.g.forEach(p => walk(p, dtm)); P.r.forEach(p => walk(p, dtm)); t = Math.min(TMAX, t + dtm); if (t >= TMAX) { run = false; NL.audio.play('ting'); } ch = true; }
      if (ch) upd();
    });
    api.data(() => ({ title: 'Thí nghiệm dung hợp tế bào chuột và tế bào người', sub: 'Theo phần tóm tắt của Frye & Edidin 1970, J Cell Sci 7:319–335 (chưa đọc toàn văn).', table: { head: ['Điều kiện', 'Quan sát trên tế bào lai'], rows: [['5 phút sau dung hợp', 'hai màu xanh lục và đỏ còn tách riêng'], ['40 phút sau dung hợp', 'hơn 90% tế bào lai có hai màu trộn lẫn hoàn toàn'], ['Thêm chất ức chế tổng hợp protein hoặc chất ức chế tạo ATP', 'hai màu vẫn trộn'], ['Hạ nhiệt độ', 'sự trộn màu bị ngăn lại']] } }));
  }

  reg('TBM24', { title: 'Màng sinh chất theo mô hình khảm động', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng', tabs: [{ t: 'Khảm động', v: 'mosaic' }, { t: 'Phân tử lipid', v: 'lipid' }, { t: 'Dung hợp tế bào', v: 'fusion' }],
    build(api, tab) { if (tab === 'lipid') tbm24lipid(api); else if (tab === 'fusion') tbm24fusion(api); else tbm24mosaic(api); } });

  // =====================================================================================================
  // «ẢNH THẬT», «THỬ TÀI» và 10 CÂU ÔN TẬP của các mô hình Khu 2 (Phòng mô hình Lab Tế bào học).
  // ẢNH: lấy từ Wikimedia Commons, giấy phép mở, nhúng bằng link (không lưu trên máy chủ của Nhà Láp). Tên tệp, tác giả, giấy phép đọc ngày 01/01/2027 qua bản sao trang mô tả của tệp:
  //   - «SEM blood cells.jpg»: Bruce Wetzel và Harry Schaefer (National Cancer Institute), tháng 2/1982; phạm vi công cộng (tác phẩm của cơ quan chính phủ Mỹ); máu người bình thường dưới kính hiển vi điện tử quét.
  //   - «EscherichiaColi NIAID.jpg»: Rocky Mountain Laboratories, NIAID, NIH; phạm vi công cộng; E. coli nuôi cấy bám trên lamen, kính hiển vi điện tử quét.
  //   - «Gram stain 01.jpg»: Y tambe; CC BY-SA 3.0 (và GFDL); nhuộm Gram hỗn hợp Staphylococcus aureus ATCC 25923 (tím) và Escherichia coli ATCC 11775 (đỏ), phóng đại 1.000 lần.
  //   Cả ba ảnh đã xem bằng mắt lúc 19:22 ngày 01/01/2027 (tải qua đúng đường link mà web dùng): ảnh máu và ảnh E. coli là ảnh đen trắng; ảnh E. coli có dòng dữ liệu «X15.0K 2.00 µm»; ảnh nhuộm Gram có thước 10 µm.
  //   - «Plagiomnium affine laminazellen.jpeg»: Kristian Peters (Fabelfroh), 01/11/2006; GFDL 1.2 trở lên và CC BY-SA 3.0; tế bào phiến lá của rêu Plagiomnium affine (đọc trang mô tả qua bản sao, 20:05 ngày 01/01/2027).
  //   - «Mitochondria, mammalian lung - TEM (2).jpg» (Louisa Howard, phạm vi công cộng) và «Phosphatidylcholine liposomes stained with acridine orange.jpg» (ArkhipovSergey, CC BY-SA 4.0): đã đọc trang mô tả và đã dùng ở Lab Hóa sinh (26/12/2026).
  //   Ba ảnh này đã xem bằng mắt lúc 20:14 ngày 01/01/2027 (tải qua đúng đường link mà web dùng): ảnh rêu là các tế bào nhiều cạnh có thành rõ, chứa nhiều lục lạp tròn màu xanh lục; ảnh ti thể có thước 200 nm; ảnh liposome là các vòng sáng màu cam trên nền tối.
  //   CÒN THIẾU (chưa tìm được ảnh có giấy phép mở đọc được trang mô tả): trứng ếch Xenopus laevis, tế bào biểu bì vảy hành có thước, khối thạch ngấm thuốc màu, lát cắt hiển vi điện tử truyền qua của E. coli, lát cắt tế bào gan, lát cắt lục lạp, ảnh màng tế bào (lát cắt hoặc bẻ lạnh).
  // CÂU ÔN TẬP: q câu hỏi; o bốn phương án; a vị trí đáp án đúng (0 = A); e lời giải thích; h gợi ý khi chọn sai. Chỉ hỏi điều mô hình cho thấy; nguồn của nội dung ghi ở đầu mã từng mô hình.
  // =====================================================================================================
  const PD = 'Phạm vi công cộng', SA3 = ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/deed.vi'], SA4 = ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/deed.vi'];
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

  // ---------- mô hình 2.3 «Tế bào nhân thực và các bào quan» và 2.4 «Màng sinh chất theo mô hình khảm động» ----------
  Object.assign(NL.PHOTOS, {
    TBM23: [
      P('Mitochondria, mammalian lung - TEM (2).jpg', 'Ti thể trong mô phổi động vật có vú dưới kính hiển vi điện tử truyền qua (thước 200 nm)', 'Louisa Howard', PD,
        'Ảnh là một lát cắt rất mỏng nên thấy được bên trong ti thể: màng trong gấp thành nhiều nếp. Trên mô hình, mỗi ti thể là một que màu đỏ gạch; mô hình không vẽ các nếp gấp bên trong.', { tab: 'animal' }),
      P('Plagiomnium affine laminazellen.jpeg', 'Tế bào phiến lá của rêu <i>Plagiomnium affine</i> dưới kính hiển vi quang học', 'Kristian Peters', SA3,
        'Mỗi ô nhiều cạnh là một tế bào, có thành tế bào bao quanh; các hạt màu xanh lục bên trong là lục lạp. Em so với lục lạp và thành tế bào của mô hình. Đây là tế bào rêu, không phải tế bào thịt lá lúa mạch của mô hình.', { tab: 'plant' })
    ],
    TBM24: [
      P('Phosphatidylcholine liposomes stained with acridine orange.jpg', 'Liposome phosphatidylcholine nhuộm huỳnh quang, phóng đại 1250 lần: mỗi vòng sáng là vỏ phospholipid của một túi', 'ArkhipovSergey', SA4,
        'Trong nước, các phân tử phosphatidylcholine tự xếp thành lớp vỏ khép kín: đầu ưa nước quay ra nước, đuôi kị nước giấu vào trong. Nền của màng sinh chất cũng là một lớp kép phospholipid như vậy.', { tab: 'lipid' })
    ]
  });
  Object.assign(NL.CHALLENGE, {
    TBM23: {
      spots: { tab: 'animal', items: [['Nhân', 'Nơi chứa DNA, có hai lớp màng bao bọc'], ['Hạch nhân', 'Vùng sẫm trong nhân, nơi ráp các tiểu phần ribosome'], ['Lỗ nhân', 'Cửa trên màng nhân cho RNA và nhiều phân tử đi qua'], ['Ribosome', 'Hạt nhỏ, nơi tổng hợp protein'],
        ['Lưới nội chất hạt', 'Các túi dẹt có ribosome bám ở mặt ngoài'], ['Lưới nội chất trơn', 'Mạng ống không bám ribosome, tổng hợp lipid và khử độc'], ['Bộ máy Golgi', 'Chồng túi dẹt, nơi phân loại và đóng gói protein'], ['Ti thể', 'Bào quan tạo ATP nhờ hô hấp tế bào'],
        ['Peroxisome', 'Túi nhỏ một lớp màng, oxi hoá acid béo và khử độc'], ['Lysosome', 'Túi chứa enzyme tiêu hoá của tế bào động vật'], ['Trung thể', 'Hai trung tử vuông góc nhau, nằm gần nhân'], ['Màng sinh chất', 'Lớp màng bao quanh cả tế bào']] },
      steps: { t: 'Xếp các chặng đường đi của một protein tiết theo thứ tự', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ nơi protein được tổng hợp.', items: ['Ribosome trên lưới nội chất hạt tổng hợp protein', 'Protein gập lại, gắn đường trong lòng lưới nội chất', 'Túi vận chuyển nảy chồi từ lưới nội chất', 'Túi tới mặt cis của bộ máy Golgi', 'Protein đi qua các túi dẹt của Golgi', 'Túi tiết rời mặt trans của Golgi', 'Túi tiết hoà vào màng sinh chất, nhả protein ra ngoài'],
        done: 'Đường đi của protein tiết: lưới nội chất hạt → bộ máy Golgi → màng sinh chất. Em xem lại ở tab «Protein tiết».' }
    },
    TBM24: {
      spots: { tab: 'mosaic', items: [['Đầu', 'Phần ưa nước của phospholipid, quay ra phía có nước'], ['Đuôi', 'Hai chuỗi acid béo kị nước, quay vào giữa màng'], ['Cholesterol', 'Phân tử nằm xen giữa các phospholipid'], ['Kênh K⁺', 'Protein xuyên màng tạo lối đi cho ion K⁺'],
        ['Glycoprotein', 'Protein có gắn chuỗi đường ở mặt ngoài màng'], ['Glycolipid', 'Lipid có gắn chuỗi đường ở mặt ngoài màng'], ['Protein ngoại vi', 'Protein bám trên bề mặt màng, không xuyên qua màng'], ['Bộ khung', 'Các sợi nằm dưới màng, phía tế bào chất'], ['Lõi kị nước', 'Vùng giữa màng, nơi các đuôi acid béo quay vào nhau']] },
      steps: { t: 'Xếp các lớp của màng sinh chất từ NGOÀI tế bào vào TRONG', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ phía ngoài tế bào.', items: ['Chuỗi đường của glycoprotein và glycolipid', 'Đầu ưa nước của lớp phospholipid ngoài', 'Đuôi kị nước của hai lớp phospholipid (lõi màng)', 'Đầu ưa nước của lớp phospholipid trong', 'Protein ngoại vi và bộ khung tế bào'],
        done: 'Màng là một lớp kép: hai mặt ưa nước quay ra ngoài, lõi kị nước nằm giữa; chuỗi đường chỉ có ở mặt ngoài. Em xem lại ở tab «Khảm động», bật «Tách hai lớp phospholipid».' }
    }
  });
  Object.assign(NL.QUIZ, {
    TBM23: [
      { q: 'Bào quan nào của tế bào nhân thực chứa DNA và được bao bọc bởi hai lớp màng có lỗ?', o: ['Lysosome', 'Nhân', 'Bộ máy Golgi', 'Peroxisome'], a: 1,
        e: 'Nhân chứa DNA. Màng nhân gồm hai lớp màng, trên đó có các lỗ nhân cho RNA và nhiều phân tử đi qua.', h: 'Em tìm bào quan lớn nhất nằm giữa tế bào gan trong mô hình.' },
      { q: 'Theo số đo ở tế bào gan chuột, một tế bào có khoảng bao nhiêu ti thể?', o: ['Khoảng 17', 'Khoảng 170', 'Khoảng 1.\u2060700', 'Khoảng 17.\u2060000'], a: 2,
        e: 'Phép đo trên kính hiển vi điện tử cho khoảng 1.\u2060665 ti thể mỗi tế bào gan chuột, chiếm 22% thể tích tế bào.', h: 'Em đọc ô «Vật thật» ở tab «Tế bào gan».' },
      { q: 'Bào quan nào tạo ra ATP nhờ hô hấp tế bào?', o: ['Ti thể', 'Ribosome', 'Trung thể', 'Lysosome'], a: 0,
        e: 'Ti thể tạo ATP nhờ hô hấp tế bào. Ribosome tổng hợp protein, trung thể tổ chức vi ống, lysosome tiêu hoá.', h: 'Em tìm các que màu đỏ gạch, bào quan có nhiều nhất trong tế bào gan.' },
      { q: 'Ribosome bám trên lưới nội chất hạt làm nhiệm vụ gì?', o: ['Phân giải bào quan già', 'Tổng hợp lipid', 'Tổng hợp protein', 'Tạo ra ATP'], a: 2,
        e: 'Ribosome là nơi tổng hợp protein. Protein do ribosome trên lưới nội chất hạt tổng hợp sẽ đi vào lòng lưới để gập lại và gắn thêm đường.', h: 'Em xem bước 1 ở tab «Protein tiết».' },
      { q: 'Một protein tiết đi qua các nơi nào, theo đúng thứ tự?', o: ['Bộ máy Golgi → lưới nội chất hạt → màng sinh chất', 'Lưới nội chất hạt → bộ máy Golgi → màng sinh chất', 'Màng sinh chất → bộ máy Golgi → lưới nội chất hạt', 'Lưới nội chất hạt → ti thể → màng sinh chất'], a: 1,
        e: 'Protein được tổng hợp ở lưới nội chất hạt, theo túi vận chuyển tới bộ máy Golgi, rồi theo túi tiết tới màng sinh chất và được nhả ra ngoài.', h: 'Em bấm «Chạy cả hành trình» ở tab «Protein tiết».' },
      { q: 'Ba cấu trúc nào có ở tế bào thịt lá nhưng không có ở tế bào gan?', o: ['Nhân, ti thể, ribosome', 'Trung thể, lysosome, ti thể', 'Lưới nội chất, bộ máy Golgi, peroxisome', 'Thành tế bào, lục lạp, không bào trung tâm lớn'], a: 3,
        e: 'Tế bào thực vật có thành tế bào, lục lạp và không bào trung tâm lớn; tế bào động vật không có ba cấu trúc này.', h: 'Em mở tab «So sánh» và chọn «Chỗ khác nhau».' },
      { q: 'Trong tế bào thịt lá lúa mạch, khoang nào chiếm khoảng 73% thể tích tế bào?', o: ['Không bào trung tâm', 'Lục lạp', 'Nhân', 'Ti thể'], a: 0,
        e: 'Không bào trung tâm chiếm 23 pL trong 31,3 pL thể tích tế bào, tức khoảng 73%. Lục lạp chiếm khoảng 15%.', h: 'Em xem biểu đồ ở nút «Số liệu» của tab «Tế bào thịt lá».' },
      { q: 'Bên trong lục lạp, các thylakoid xếp chồng lên nhau tạo thành cấu trúc gì?', o: ['Mào', 'Hạch nhân', 'Trung tử', 'Grana'], a: 3,
        e: 'Các thylakoid xếp chồng thành grana. Mào là nếp gấp của màng trong ti thể, không phải của lục lạp.', h: 'Em nhìn các lục lạp bị cắt ngang ở mép tế bào thịt lá: những vạch sẫm xếp chồng.' },
      { q: 'Bào quan nào của tế bào động vật chứa enzyme phân giải các đại phân tử và bào quan già?', o: ['Peroxisome', 'Ribosome', 'Lysosome', 'Trung thể'], a: 2,
        e: 'Lysosome chứa enzyme phân giải protein, polysaccharide, lipid, acid nucleic và cả bào quan già. Phần lớn tế bào thực vật không có lysosome.', h: 'Em tìm các hạt màu hồng tím trong tế bào gan.' },
      { q: 'Mặt nào của bộ máy Golgi nhận túi vận chuyển từ lưới nội chất tới?', o: ['Mặt trans', 'Mặt cis', 'Mặt ngoài của màng sinh chất', 'Mặt trong của màng nhân'], a: 1,
        e: 'Mặt cis của Golgi nằm ở phía gần lưới nội chất và nhận túi vận chuyển. Protein rời Golgi ở mặt đối diện, mặt trans.', h: 'Em xem bước 4 ở tab «Protein tiết».' }
    ],
    TBM24: [
      { q: 'Nền của màng sinh chất là gì?', o: ['Một lớp protein liền nhau', 'Một lớp cellulose', 'Hai lớp phospholipid', 'Ba lớp cholesterol'], a: 2,
        e: 'Nền của màng là lớp kép phospholipid: hai lớp phân tử quay đuôi kị nước vào nhau, quay đầu ưa nước ra hai phía.', h: 'Em bật «Tách hai lớp phospholipid» ở tab «Khảm động».' },
      { q: 'Trong lớp kép phospholipid, phần nào của phân tử quay vào giữa màng?', o: ['Hai đuôi acid béo kị nước', 'Đầu mang nhóm phosphate', 'Chuỗi đường', 'Nhóm choline'], a: 0,
        e: 'Hai đuôi acid béo kị nước quay vào giữa, tránh nước. Đầu ưa nước mang nhóm phosphate quay ra hai phía có nước.', h: 'Em tìm nhãn «Lõi kị nước của màng».' },
      { q: 'Vì sao mô hình màng được gọi là «khảm»?', o: ['Vì màng gồm nhiều lớp cứng xếp chồng lên nhau', 'Vì protein nằm xen trong lớp kép phospholipid như những mảnh ghép', 'Vì màng có nhiều màu sắc sặc sỡ', 'Vì màng chỉ gồm một loại phân tử duy nhất'], a: 1,
        e: 'Màng gồm nhiều thành phần ghép lại: phospholipid, cholesterol, protein, chuỗi đường. Các protein nằm rải rác, xen trong lớp kép như những mảnh khảm.', h: 'Em đếm các loại phân tử ở ô «Ẩn / hiện» của tab «Khảm động».' },
      { q: 'Vì sao mô hình màng được gọi là «động»?', o: ['Vì màng co bóp như một cơ', 'Vì màng luôn tan ra rồi liền lại', 'Vì tế bào luôn bơi trong nước', 'Vì các phân tử trong màng di chuyển được trong mặt phẳng màng'], a: 3,
        e: 'Phospholipid và nhiều protein trôi được theo chiều ngang trong màng. Thí nghiệm dung hợp tế bào chuột với tế bào người cho thấy điều đó.', h: 'Em bật «Chạy: các phân tử trôi trong màng» và nhìn các đầu màu vàng.' },
      { q: 'Trên màng sinh chất, chuỗi đường của glycoprotein và glycolipid nằm ở mặt nào?', o: ['Chỉ ở mặt ngoài tế bào', 'Chỉ ở mặt trong, phía tế bào chất', 'Ở cả hai mặt như nhau', 'Ở giữa hai lớp phospholipid'], a: 0,
        e: 'Chuỗi đường chỉ có ở mặt ngoài của màng sinh chất.', h: 'Em tìm các chuỗi hạt màu xanh lục trên mô hình: chúng ở phía nào?' },
      { q: 'Ở màng tế bào động vật, cholesterol nằm ở đâu?', o: ['Bám ngoài mặt màng như protein ngoại vi', 'Trong nhân tế bào', 'Xen giữa các phân tử phospholipid', 'Gắn ở đầu các chuỗi đường'], a: 2,
        e: 'Cholesterol nằm xen giữa các phospholipid trong lớp kép, giúp màng không quá lỏng khi nóng và không quá cứng khi lạnh.', h: 'Em tìm các phân tử màu cam trong lớp kép.' },
      { q: 'Nối đôi trong đuôi acid béo không no làm cho đuôi có đặc điểm gì?', o: ['Đuôi ngắn đi một nửa', 'Đuôi bị gập ở chỗ nối đôi', 'Đuôi trở nên ưa nước', 'Đuôi tách khỏi glycerol'], a: 1,
        e: 'Ở chỗ nối đôi, đuôi acid béo không no bị gập một góc khoảng 30°, nên các phân tử không xếp khít vào nhau được.', h: 'Em mở tab «Phân tử lipid» và so hai đuôi của phosphatidylcholine.' },
      { q: 'Kênh K⁺ trong mô hình thuộc loại protein màng nào?', o: ['Protein ngoại vi bám mặt trong', 'Glycolipid', 'Protein ngoại vi bám mặt ngoài', 'Protein xuyên màng'], a: 3,
        e: 'Kênh K⁺ đi xuyên qua cả lớp kép phospholipid, nên là protein xuyên màng. Protein ngoại vi chỉ bám trên bề mặt màng.', h: 'Em xem kênh K⁺ có đi hết bề dày của màng không.' },
      { q: 'Trong thí nghiệm dung hợp tế bào chuột với tế bào người, sau 40 phút hai màu huỳnh quang trên phần lớn tế bào lai như thế nào?', o: ['Vẫn tách riêng ở hai nửa', 'Biến mất hoàn toàn', 'Trộn lẫn khắp bề mặt', 'Chỉ còn lại màu đỏ'], a: 2,
        e: 'Sau 40 phút, hơn 90% tế bào lai có hai màu trộn lẫn hoàn toàn: các kháng nguyên trên màng đã khuếch tán khắp bề mặt tế bào lai.', h: 'Em mở tab «Dung hợp tế bào» và chạy tới 40 phút.' },
      { q: 'Trong thí nghiệm dung hợp tế bào, điều kiện nào ngăn được hai màu huỳnh quang trộn vào nhau?', o: ['Thêm chất ức chế tổng hợp protein', 'Hạ nhiệt độ', 'Thêm chất ức chế tạo ATP', 'Kéo dài thời gian tới 40 phút'], a: 1,
        e: 'Chất ức chế tổng hợp protein và chất ức chế tạo ATP đều không ngăn được sự trộn màu; chỉ hạ nhiệt độ mới ngăn được. Điều đó phù hợp với việc các phân tử tự khuếch tán trong màng.', h: 'Em đọc ô «Kết quả của Frye và Edidin» ở tab «Dung hợp tế bào».' }
    ]
  });
})();
