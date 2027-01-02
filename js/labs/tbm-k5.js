// Phòng mô hình Lab Tế bào học · Khu 5 «Công nghệ tế bào»
//   TBM51 · 5.1 Tính toàn năng và các giai đoạn của công nghệ tế bào
//   TBM52 · 5.2 Tế bào gốc và sự biệt hoá
// Gói này chỉ nạp khi học sinh mở một trong các mô hình trên (js/labs/manifest.js). Hình do Nhà Láp tự dựng bằng mã.
// Nguồn của từng con số ghi ngay tại chỗ dùng và ghi đầy đủ trong sổ nguồn của Project («Nguồn tham khảo Nhà Láp – Phòng mô hình Lab Tế bào học – Khu 5»).
// LƯU Ý KHI VIẾT CHỮ: web tự đổi «chữ số.chữ số» thành dấu phẩy thập phân (js/vn.js). Số hàng nghìn và mã tham chiếu (mục 5.2, mô hình 2.4) phải chèn \u2060 sau dấu chấm.
(function () {
  'use strict';
  const M = NL.mhKit, K = M.K;
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };   // 0 → 1 mượt khi x đi từ a tới b
  const clamp = (x, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const vn = (v, d) => M.vn(v, d);   // số viết kiểu Việt: dấu phẩy thập phân
  const small = api => (api.el.clientHeight || 600) < 500;
  // đăng kí mô hình của Khu 5: nhãn không được đè lên thanh tiêu đề, hàng tab và hàng nút ở mép dưới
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
    Object.assign(el.style, { left: '14px', bottom: small(api) ? '62px' : '74px', background: 'rgba(15,23,42,.86)', color: '#F8FAFC', borderRadius: '12px', padding: '7px 12px', fontWeight: '800', fontSize: small(api) ? '13px' : '15px', lineHeight: '1.35', pointerEvents: 'none', maxWidth: small(api) ? '92%' : '62%' }, o.style || {});   // màn hình nhỏ: cho ô rộng hơn để dòng thông báo dài không xuống dòng (ô cao lên sẽ đẩy nhãn)
    api.keepOut(el, true); if (!(o.style && (o.style.bottom || o.style.top))) dock(api, el, 'bottom', small(api) ? 62 : 74);
    const t0 = performance.now();
    // khi dòng thông báo đổi (học sinh đã bắt đầu thao tác) thì tắt bong bóng hướng dẫn của khung, để hai ô không đè nhau
    return { el, set(h) { if (el._h !== h) { if (el._h && performance.now() - t0 > 1200) { const hn = document.querySelector('#m3d .m3d-hint'); if (hn) hn.classList.add('gone'); } el._h = h; el.innerHTML = h; } } };
  }
  // thanh ngang nhỏ trong bảng bên: tên, giá trị, độ dài theo tỉ lệ k (0–1)
  const barRow = (name, val, k, color) => `<div style="margin:5px 0 2px;display:flex;justify-content:space-between;gap:8px"><span>${name}</span><b>${val}</b></div><div style="height:9px;border-radius:6px;background:#E2E8F0;overflow:hidden"><i style="display:block;height:100%;width:${(clamp(k) * 100).toFixed(1)}%;background:${color};border-radius:6px"></i></div>`;
  // danh sách các bước, bước đang diễn ra được tô nổi
  const stepList = (title, steps, cur, bg, fg) => `<b>${title}</b>` + steps.map((s, i) => `<div style="margin-top:4px;padding:3px 7px;border-radius:8px;${i === cur ? `background:${bg || '#DCFCE7'};font-weight:800;color:${fg || '#14532D'}` : 'color:#475569'}">${i + 1}. ${s}</div>`).join('');

  // đám hạt nhỏ (phân tử, ion) vẽ bằng một lưới lặp: pos là mảng Vector3, gọi sync() sau khi đổi vị trí
  function cloud(api, parent, n, geo, material) {
    const T = api.T, im = new T.InstancedMesh(geo, material, Math.max(1, n)), d = new T.Object3D(), pos = Array.from({ length: n }, () => new T.Vector3()), sc = new Float32Array(n).fill(1);
    im.count = n; im.userData.noPick = true; im.frustumCulled = false; (parent || api.root).add(im);
    const sync = () => { for (let i = 0; i < n; i++) { d.position.copy(pos[i]); d.scale.setScalar(sc[i]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.instanceMatrix.needsUpdate = true; };
    return { im, pos, sc, n, sync };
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

  // ---------- hệ chuyển động nhỏ dùng chung cho các mô hình Khu 5 ----------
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
  // chạm vào một vật thì hiện thẻ chú thích; vật nằm ở nửa trái thì thẻ dời sang phải để không che chính vật đó (tự trả về chỗ cũ khi thẻ đóng)
  const cardAt = (api, right) => () => { const sm = small(api), c = api.el.querySelector('.m3d-info'), sd = api.el.querySelector('.m3d-side'); if (!c) return; c.style.left = ''; c.style.maxHeight = sm ? 'calc(100% - 162px)' : '';
    if (right) { const r0 = api.el.getBoundingClientRect(), edge = sd && !api.el.classList.contains('side-off') ? sd.getBoundingClientRect().left - r0.left : r0.width; c.style.left = Math.max(12, edge - c.offsetWidth - 12) + 'px'; }
    if (!right && !sm) return; const mo = new MutationObserver(() => { if (c.classList.contains('hidden')) { c.style.left = ''; c.style.maxHeight = ''; mo.disconnect(); } }); mo.observe(c, { attributes: true, attributeFilter: ['class'] }); };
  // giữ màu thật của vật vừa được chọn: khung mô hình làm vật được chọn phát sáng xanh và thêm viền xanh; ở tế bào mà màu là thông tin (hạt, nhân, tế bào chất)
  // thì gỡ lớp phát sáng và viền đó đi, vật vẫn nổi vì các vật khác đã được làm mờ. Gọi trong onSelect của thẻ chú thích.
  const plain = obj => { const del = []; obj.traverse(c => { if (c.userData.isOutline) { del.push(c); return; } const ms = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : [];
    ms.forEach(mt => { const s = mt.userData.sv; if (s && mt.emissive) { mt.emissive.setHex(s.em === null ? 0 : s.em); mt.emissiveIntensity = s.ei; } }); }); del.forEach(c => { if (c.parent) c.parent.remove(c); }); };
  // đang chơi «Thử tài» chạm nhãn thì khung tự quản nhãn: mã của tab không được bật, tắt nhãn
  const gaming = api => api.el.classList.contains('gaming');
  // ẩn nhãn khi chỗ đặt nhãn ra ngoài vùng vẽ an toàn (dưới hàng tab, trên dòng thông báo, bên trái bảng điều khiển); dùng ở tab có lúc bay sát vào một vật
  // items: [{ l: nhãn, p: Vector3 chỗ đặt ô nhãn tính trong hệ toạ độ của api.root, on: () => bool (tuỳ chọn) }]
  // items: [{ l: nhãn, p?: điểm trong hệ toạ độ của mô hình, on?: hàm điều kiện, flip?: cho phép lật nhãn sang bên kia điểm neo khi chạm mép }].
  // Không có p thì lấy vị trí từ chính nhãn (vật neo + độ lệch), nên dùng được cho nhãn bám theo vật đang chuyển động.
  const safeLabels = (api, items) => { const v = new api.T.Vector3(); let k = 0;
    api.onFrame(() => { if (k++ % 3 || gaming(api)) return; const sm = small(api), r0 = api.el.getBoundingClientRect(), W = r0.width || 960, H = r0.height || 540, sd = api.el.querySelector('.m3d-side');
      const xr = sd && sd.offsetWidth && !api.el.classList.contains('side-off') ? sd.getBoundingClientRect().left - r0.left : W, yt = sm ? 50 : 72, yb = H - (sm ? 48 : 60);
      items.forEach(it => { const l = it.l, at = () => { if (it.p) api.root.localToWorld(v.copy(it.p)); else if (l.obj) { l.obj.getWorldPosition(v); if (l.off) v.add(l.off); } else v.copy(l.pos); v.project(api.camera); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z]; };
        let q = at(); const ew = l.el ? l.el.offsetWidth : 0; if (ew) it.w = ew; const hw = (it.w || 90) / 2, fits = c => c[2] < 1 && c[0] - hw > 2 && c[0] + hw < xr - 4;
        if (it.flip && l.off && !fits(q)) { l.off.x = -l.off.x; const c = at(); if (fits(c)) q = c; else l.off.x = -l.off.x; }
        l.show((!it.on || it.on()) && fits(q) && q[1] > yt && q[1] < yb); }); }); };
  // thẻ chú thích gắn vào một «vật giả» (vùng chạm) thì khung làm mờ cả cảnh, kể cả vật đang được nói tới. lit(f, vật…) trả về hàm onSelect: gọi f (đặt chỗ thẻ)
  // rồi trả lại độ rõ cho các vật được nêu, để chúng nổi trên nền đã mờ. Mỗi «vật» là một Object3D, hoặc một hàm trả về Object3D hay mảng Object3D.
  const lit = (f, ...objs) => () => { if (f) f(); objs.forEach(o => [].concat(typeof o === 'function' ? o() : o).forEach(x => { if (x && x.traverse) x.traverse(c => { const ms = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : [];
    ms.forEach(mt => { const s = mt.userData.sv; if (s) { mt.opacity = s.op; mt.transparent = s.tr; mt.depthWrite = s.dw; } }); }); })); };

  // =====================================================================================================
  // TBM51 · 5.1 Tính toàn năng và các giai đoạn của công nghệ tế bào
  // Vật thật: (1) dãy dụng cụ của một quy trình tạo phôi soma ở cà rốt (Daucus carota): mẫu cấy → mô sẹo → cụm tế bào → khối sinh phôi → phôi soma → cây con → cây trong chậu;
  //   (2) một tế bào của mô sẹo với đủ 18 nhiễm sắc thể; (3) các bước tạo cừu Dolly bằng chuyển nhân tế bào sinh dưỡng, đặt cạnh quy trình ở thực vật.
  // Nguồn đã đọc (ghi trong sổ nguồn Khu 5):
  //   · Calabuig-Serna, Mir, Arjona & Seguí-Simarro 2023, Front Plant Sci 14:1150198, doi:10.3389/fpls.2023.1150198 (theo PubMed; đọc nguyên văn phần phương pháp và phần kết quả «Somatic embryogenesis»):
  //     giống Nantese 5; hạt nảy mầm 7–10 ngày, 25 °C, tối; đoạn trụ dưới lá mầm 2 cm trên môi trường EIM đặc (Gamborg B5 + 3% sucrose + 0,2 mg/L 2,4-D) ít nhất 40 ngày → mô sẹo; 0,2 g mô sẹo trong 50 mL EIM lỏng,
  //     lắc 140 vòng/phút 7 ngày → cụm tế bào; lọc lưới 41 µm, chuyển sang MS2% lỏng không có 2,4-D, lắc 7 ngày → khối sinh phôi; phôi có lá mầm sau ba tuần trong MS2% lỏng; nuôi cố định thì một tháng mới tới phôi
  //     hình thuỷ lôi và không đồng bộ; phôi nảy mầm trên MS2% đặc; luyện cây, trồng ra đất thành cây trưởng thành. Bài không ghi thời gian nảy mầm và luyện cây.
  //   · Jiménez & Bangerth 2001, doi:10.1034/j.1399-3054.2001.1110317.x (tóm tắt, theo PubMed): không có 2,4-D thì đoạn trụ dưới lá mầm ra rễ ở một đầu; có 2,4-D thì tạo mô sẹo.
  //   · Jiménez, Guevara, Herrera & Bangerth 2005, doi:10.1007/s00299-004-0869-9 (tóm tắt, theo PubMed): chuyển sang môi trường không có 2,4-D thì phôi phát triển tiếp.
  //   · Steward & Mapes 1963, J Indian Bot Soc 42A:237–247 (bản tóm tắt tự động của một bản quét chữ nhiễu): mẩu libe thứ cấp của rễ củ, nước dừa, tế bào tự do → cụm → thể giống phôi → cây có rễ củ và hoa; 2n = 18.
  //   · Iovene và cs. 2011, doi:10.1007/s10577-011-9202-y (tóm tắt, theo PubMed): cà rốt 2n = 18. Iorizzo và cs. 2016, doi:10.1038/ng.3565 (tóm tắt, theo PubMed): carotenoid tích ở rễ củ.
  //   · Cừu Dolly: Wilmut và cs. 1997, doi:10.1038/385810a0; Campbell 2002, doi:10.1046/j.1469-7580.2002.00035.x; chương của Lee & Maalouf; Evans và cs. 1999, doi:10.1038/12696; trang «The Life of Dolly» của Đại học Edinburgh
  //     (mức đọc của từng nguồn ghi ở sổ nguồn thí nghiệm TB 4.1 «Nhân bản vô tính»).
  // Minh hoạ (có ghi rõ trong mô hình): hình dạng và màu của dụng cụ, mẫu cấy, mô sẹo, phôi, cây; số cụm, số tế bào; tốc độ lắc trên hình; hình dạng 18 nhiễm sắc thể; hình dạng con cừu (chỉ màu mặt là theo nguồn).
  // =====================================================================================================
  const C51 = { bench: 0xE2E8F0, glass: 0xBAE6FD, agar: 0xFEF3C7, liq: 0xFCD34D, liq2: 0xBEF264, exp: 0xF3EFC3, callus: 0xE9D37A, cell: 0xF1E3A0, pem: 0xD6B545, emb: 0xF5EDC6, green: 0x65A30D, leaf: 0x4D7C0F, rootw: 0xF8FAFC, carrot: 0xF97316, soil: 0x6B3F1D, pot: 0xC2612C, lens: 0x0EA5E9,
    shaker: 0x64748B, wallc: 0x84CC16, cyto: 0xF7FEE7, nuc: 0xC4B5FD, chr: 0x7C3AED, vac: 0xBAE6FD, chl: 0x16A34A, car: 0xFB923C, wool: 0xFAF5E4, face1: 0xF8FAFC, face2: 0x1F2937, egg: 0xFDE68A, zona: 0x93C5FD, pb: 0xA78BFA, don: 0xFDA4AF, dnuc: 0xE11D48, pip: 0x94A3B8, spark: 0xFACC15 };
  const ST51 = ['Mẫu cấy', 'Mô sẹo', 'Cụm tế bào', 'Khối sinh phôi', 'Phôi soma', 'Cây con', 'Cây trong chậu'];

  // đĩa Petri: thành, đáy bằng «thuỷ tinh» trong và một lớp môi trường
  function dish51(api, parent, R, o = {}) {
    const T = api.T, g = api.group(parent), np = m => { m.userData.noPick = true; return m; }, h = o.h || 0.09;
    const glass = api.mat(C51.glass, { opacity: 0.34, roughness: 0.15, side: T.DoubleSide, depthWrite: false });
    np(api.mesh(new T.CylinderGeometry(R, R, 0.26, 44, 1, true), glass, [0, 0.13, 0], g)).renderOrder = 3;
    const bot = np(api.mesh(new T.CircleGeometry(R, 44), glass, [0, 0.006, 0], g)); bot.rotation.x = -Math.PI / 2; bot.renderOrder = 3;
    const med = api.mesh(new T.CylinderGeometry(R * 0.97, R * 0.97, h, 44), api.mat(o.col || C51.agar, { opacity: o.op == null ? 0.95 : o.op, roughness: 0.5 }), [0, 0.012 + h / 2, 0], g);
    return { g, med, top: 0.012 + h };
  }
  // bình tam giác 100 mL có dịch nuôi; trả về nhóm «lắc» (đổi vị trí từng khung hình để bình xoay tròn nhẹ trên máy lắc)
  function flask51(api, parent, col) {
    const T = api.T, g = api.group(parent), sw = api.group(g), np = m => { m.userData.noPick = true; return m; };
    np(api.mesh(new T.BoxGeometry(2.5, 0.28, 2.5), api.mat(C51.shaker, { roughness: 0.6 }), [0, 0.14, 0], g));
    np(api.mesh(new T.BoxGeometry(2.1, 0.07, 2.1), api.mat(0x334155, { roughness: 0.7 }), [0, 0.315, 0], g));
    const B = 0.35, P = [[0.02, 0], [0.86, 0], [0.9, 0.06], [0.9, 0.14], [0.3, 1.5], [0.28, 1.58], [0.28, 1.95], [0.33, 2.0]].map(p => new T.Vector2(p[0], p[1]));
    const glass = np(api.mesh(new T.LatheGeometry(P, 44), api.mat(C51.glass, { opacity: 0.28, roughness: 0.1, side: T.DoubleSide, depthWrite: false }), [0, B, 0], sw)); glass.renderOrder = 3;
    const hl = 0.62, rTop = 0.9 - (hl - 0.14) * (0.6 / 1.36);
    const liq = api.mesh(new T.CylinderGeometry(rTop - 0.03, 0.86, hl - 0.03, 40), api.mat(col, { opacity: 0.5, roughness: 0.2, depthWrite: false }), [0, B + 0.03 + (hl - 0.03) / 2, 0], sw); liq.renderOrder = 1;
    np(api.mesh(new T.CylinderGeometry(0.37, 0.35, 0.2, 20), api.mat(0xCBD5E1, { roughness: 0.35 }), [0, B + 2.03, 0], sw));
    return { g, sw, liq, y0: B + 0.06, y1: B + hl - 0.05, rTop };
  }
  // một lá kép xẻ lông chim (cuống + các lá chét nhỏ); hình dạng là minh hoạ
  function frond51(api, parent, len, mat) {
    const T = api.T, g = api.group(parent), lf = frond51.geo || (frond51.geo = new T.SphereGeometry(1, 8, 6)), np = m => { m.userData.noPick = true; return m; };
    np(api.mesh(new T.CylinderGeometry(0.016, 0.026, len, 6), mat, [0, len / 2, 0], g));
    for (let i = 0; i < 5; i++) { const y = len * (0.44 + i * 0.125), s = (1 - i * 0.13) * len * 0.17; [-1, 1].forEach(sd => { const m = np(api.mesh(lf, mat, [sd * s * 0.85, y, 0], g)); m.scale.set(s, s * 0.42, s * 0.12); m.rotation.z = -sd * 0.55; }); }
    const tip = np(api.mesh(lf, mat, [0, len * 1.05, 0], g)); tip.scale.set(len * 0.07, len * 0.13, len * 0.03);
    return g;
  }
  // cây cà rốt con: rễ, thân ngắn, 2 lá mầm hẹp và vài lá thật; lớn dần theo k (0–1)
  function plantlet51(api, parent, seed) {
    const T = api.T, rnd = api.rand(seed), g = api.group(parent), np = m => { m.userData.noPick = true; return m; };
    const mG = api.mat(C51.green, { roughness: 0.6 }), mL = api.mat(C51.leaf, { roughness: 0.6 }), mR = api.mat(C51.rootw, { roughness: 0.6 });
    const rt = np(api.mesh(new T.CylinderGeometry(0.03, 0.008, 1, 6), mR, [0, -0.5, 0], g)), st = np(api.mesh(new T.CylinderGeometry(0.028, 0.034, 1, 6), mG, [0, 0.5, 0], g));
    const cot = [-1, 1].map(sd => { const c = api.group(g), m = np(api.mesh(new T.SphereGeometry(1, 8, 6), mG, [0, 0.5, 0], c)); m.scale.set(0.05, 0.5, 0.02); c.rotation.z = -sd * 0.75; return c; });
    const fr = [0, 1, 2].map(i => { const f = frond51(api, g, 0.8 + rnd() * 0.25, mL); f.rotation.set((rnd() - 0.5) * 0.5, i * 2.1 + rnd(), 0.28 + i * 0.16); return f; });
    return { g, set(k) { const e = clamp(k); g.visible = e > 0.01; if (!g.visible) return; const hs = lerp(0.12, 0.42, e);
        rt.scale.y = lerp(0.1, 0.42, e); rt.position.y = -rt.scale.y / 2; st.scale.y = hs; st.position.y = hs / 2;
        cot.forEach(c => { c.position.y = hs; c.scale.setScalar(lerp(0.25, 0.62, sstep(0, 0.5, e))); });
        fr.forEach((f, i) => { const s = sstep(0.3 + i * 0.18, 0.75 + i * 0.12, e); f.visible = s > 0.02; f.position.y = hs; f.scale.setScalar(Math.max(0.001, s)); }); } };
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 1: dãy dụng cụ của quy trình tạo phôi soma ở cà rốt
  // ---------------------------------------------------------------------------------------------------
  function tbm51carrot(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(5101), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    const DX = 3.3, X = i => (i - 3) * DX, onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api);
    const VY = [0.9, 0.9, 2.55, 2.55, 1.75, 1.3, 1.55], VD = [8.2, 8.2, 12.2, 12.2, 10.2, 9, 10.2];
    const viewOf = i => { const d = VD[i] * (sm ? 1.06 : 1); return [V(X(i) + 0.7, VY[i] + d * 0.3, d * 0.95), V(X(i), VY[i], 0)]; }, VALL = sm ? [V(-0.6, 6.8, 21.2), V(-0.6, 1.0, 0)] : [V(-0.2, 7.6, 24.4), V(-0.2, 1.0, 0)];
    api.view({ pos: VALL[0].toArray(), target: VALL[1].toArray(), min: 3, max: 70 }); api.homeView(true);
    np(api.mesh(new T.BoxGeometry(7 * DX + 1.6, 0.3, 4.6), api.mat(C51.bench, { roughness: 0.85 }), [0, -0.15, 0], root));
    const unit = new T.SphereGeometry(1, 14, 10), cream = api.mat(C51.cell, { roughness: 0.6 });

    // ---- trạm 1: cây mầm mọc trong tối và mẫu cấy (đoạn trụ dưới lá mầm 2 cm) ----
    const g0 = api.group(root, [X(0), 0, 0]), d0 = dish51(api, g0, 1.05), expMat = api.mat(C51.exp, { roughness: 0.6 }), capG = new T.CapsuleGeometry(0.085, 1.15, 5, 10);
    const ex0 = api.mesh(capG, expMat, [0, d0.top + 0.085, 0.05], g0); ex0.rotation.z = Math.PI / 2; api.hitbox(1.5, 0.4, 0.5, [0, d0.top + 0.1, 0.05], g0, ex0);
    api.part(ex0, { name: 'Mẫu cấy', sci: 'Đoạn trụ dưới lá mầm dài 2 cm', focus: false, onSelect: onR, rows: [['Lấy từ', 'cây mầm cà rốt giống Nantese 5'], ['Đặt lên', 'môi trường EIM đặc: Gamborg B5 + 3% sucrose + 0,2 mg/L 2,4-D']],
      text: 'Mẫu cấy là một mẩu mô sống cắt từ cây. Ở quy trình này, người ta cắt một đoạn trụ dưới lá mầm (đoạn thân non nằm giữa rễ và lá mầm) dài 2 cm rồi đặt lên môi trường có chất 2,4-D, một auxin tổng hợp (Calabuig-Serna và cs., 2023; Stacey và cs., 1990). Các tế bào của đoạn thân này đã biệt hoá; toàn bộ cây mới ở cuối dãy sẽ sinh ra từ chúng.' });
    const sd = api.group(g0, [0.1, 0.06, 1.75]); sd.rotation.z = Math.PI / 2; sd.rotation.y = 0.08;
    const sdHyp = api.mesh(new T.CapsuleGeometry(0.075, 1.7, 5, 10), expMat, [0, 0, 0], sd);
    np(api.mesh(new T.CylinderGeometry(0.05, 0.012, 1.0, 6), api.mat(C51.rootw, { roughness: 0.6 }), [0, -1.42, 0], sd));
    [-1, 1].forEach(s => { const c = np(api.mesh(unit, api.mat(0xE7E08A, { roughness: 0.6 }), [s * 0.07, 1.18, 0], sd)); c.scale.set(0.06, 0.3, 0.03); c.rotation.z = -s * 0.22; });
    [-0.58, 0.58].forEach(y => { np(api.mesh(new T.TorusGeometry(0.1, 0.017, 6, 16), api.mat(0xDC2626, { roughness: 0.5 }), [0, y, 0], sd)).rotation.x = Math.PI / 2; });
    api.hitbox(3.6, 0.5, 0.6, [0.1, 0.1, 1.75], g0, sdHyp);
    api.part(sdHyp, { name: 'Cây mầm cà rốt', sci: 'Daucus carota · 7–10 ngày tuổi', focus: false, onSelect: onR, rows: [['Nảy mầm', 'trên môi trường MS đặc có 2% sucrose, 25 °C, trong tối'], ['Hai vòng đỏ', 'chỗ cắt lấy mẫu cấy (vòng vẽ thêm cho dễ thấy)']],
      text: 'Hạt được khử trùng bề mặt rồi đặt lên môi trường nuôi cho nảy mầm (Calabuig-Serna và cs., 2023). Cây mọc trong tối nên hình vẽ tô màu vàng nhạt; màu và hình dạng ở đây là minh hoạ.' });

    // ---- trạm 2: mô sẹo mọc từ mẫu cấy (hoặc rễ mọc ở một đầu nếu môi trường không có 2,4-D) ----
    const g1 = api.group(root, [X(1), 0, 0]), d1 = dish51(api, g1, 1.05), ex1 = np(api.mesh(capG, expMat, [0, d1.top + 0.085, 0.05], g1)); ex1.rotation.z = Math.PI / 2;
    const NC = 30, cal = cloud(api, g1, NC, unit, api.mat(C51.callus, { roughness: 0.75 })), CP = [];
    for (let i = 0; i < NC; i++) { const end = i < 18, s = i % 2 ? 1 : -1, x = end ? s * (0.5 + rnd() * 0.3) : (rnd() - 0.5) * 0.8; CP.push([x, d1.top + 0.1 + rnd() * (end ? 0.26 : 0.12), 0.05 + (rnd() - 0.5) * (end ? 0.5 : 0.24), 0.1 + rnd() * (end ? 0.11 : 0.05)]); }
    const calO = new T.Object3D(); g1.add(calO); const calHit = api.hitbox(2.0, 0.6, 0.9, [0, d1.top + 0.25, 0.05], g1, calO);
    api.part(calO, { name: 'Mô sẹo', sci: 'Khối tế bào chưa có tổ chức', focus: false, onSelect: lit(onR, cal.im, ex1), rows: [['Thời gian', 'ít nhất 40 ngày, 25 °C, trong tối'], ['Điều kiện', 'môi trường có 2,4-D (0,2 mg/L)']],
      text: 'Gặp 2,4-D, các tế bào đã biệt hoá của mẫu cấy phân chia trở lại và tạo thành mô sẹo: một khối tế bào chưa có tổ chức, không ra thân, không ra lá (Calabuig-Serna và cs., 2023; Long và cs., 2022). Hình dạng, màu và số khối sần vẽ ở đây là minh hoạ.' });
    const rtMat = api.mat(C51.rootw, { roughness: 0.6 }), RT = [0, 1, 2, 3].map(i => { const r = np(api.mesh(new T.CylinderGeometry(0.014, 0.03, 1, 6), rtMat, [0.66, d1.top + 0.08, 0.05], g1)); r.geometry.translate(0, 0.5, 0); r.rotation.set(0, (i - 1.5) * 0.42, -Math.PI / 2 + (i % 2 ? 0.14 : -0.1)); return r; });
    const rtO = new T.Object3D(); g1.add(rtO); const rtHit = api.hitbox(1.0, 0.4, 0.9, [1.05, d1.top + 0.12, 0.05], g1, rtO);
    api.part(rtO, { name: 'Rễ mọc ở một đầu mẫu cấy', sci: 'Khi môi trường không có 2,4-D', focus: false, onSelect: lit(onR, () => RT, ex1), text: 'Trên môi trường MS không có 2,4-D, đoạn trụ dưới lá mầm cà rốt ra rễ ở một đầu và không tạo mô sẹo; có 2,4-D thì mô sẹo hình thành và tăng sinh (Jiménez và Bangerth, 2001; em mới đọc tóm tắt). Số rễ và hình dạng rễ ở đây là minh hoạ.' });

    // ---- trạm 3 và 4: hai bình tam giác trên máy lắc ----
    const g2 = api.group(root, [X(2), 0, 0]), f2 = flask51(api, g2, C51.liq), g3 = api.group(root, [X(3), 0, 0]), f3 = flask51(api, g3, C51.liq2);
    const NP = 34, mkDust = f => { const c = cloud(api, f.sw, NP, unit, cream), q = []; for (let i = 0; i < NP; i++) q.push([rnd() * 6.283, Math.sqrt(rnd()), rnd(), 0.6 + rnd() * 0.8]); return { c, q }; }, du2 = mkDust(f2), du3 = mkDust(f3);
    api.part(f2.liq, { name: 'Bình 3: cụm tế bào trong môi trường lỏng', sci: 'EIM lỏng, còn 2,4-D', focus: false, onSelect: onR, rows: [['Cho vào', '0,2 g mô sẹo trong 50 mL môi trường (bình 100 mL)'], ['Lắc tròn', '140 vòng/phút, 7 ngày, 25 °C, trong tối']],
      text: 'Mô sẹo được đánh rời trong môi trường lỏng và lắc liên tục. Sau 7 ngày, trong bình là các cụm tế bào: cụm có hình dạng không đều, các tế bào dính nhau lỏng lẻo (Calabuig-Serna và cs., 2023). Tốc độ xoay của bình trên hình chậm hơn thật.' });
    api.part(f3.liq, { name: 'Bình 4: khối sinh phôi', sci: 'MS2% lỏng, không có 2,4-D', focus: false, onSelect: onL, rows: [['Trước đó', 'lọc qua lưới nylon 41 µm, giữ lại phần nằm trên lưới'], ['Lắc tròn', '140 vòng/phút, 7 ngày, 25 °C, trong tối']],
      text: 'Khi bỏ 2,4-D, một số cụm tế bào tăng sinh thành khối sinh phôi: khối tế bào đặc, có trật tự hơn, bắt đầu cho thấy dạng phôi hình cầu. Tuần lắc thứ hai này là cần thiết: bỏ qua thì khối sinh phôi ít hơn, ra chậm hơn và có nhiều khối mô sẹo không tổ chức hơn (Calabuig-Serna và cs., 2023).' });

    // ---- trạm 5: đĩa nhỏ 3 cm, phôi soma lớn dần ----
    const g4 = api.group(root, [X(4), 0, 0]), d4 = dish51(api, g4, 0.72, { col: C51.liq2, op: 0.5, h: 0.12 }), NE = 12, emb = cloud(api, g4, NE, unit, api.mat(C51.emb, { roughness: 0.6 })), EP = [];
    for (let i = 0; i < NE; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.55; EP.push([Math.cos(a) * r, d4.top + 0.02, Math.sin(a) * r, rnd() * 3.14, 0.6 + rnd() * 0.5]); }
    api.part(d4.med, { name: 'Đĩa 5: phôi soma', sci: 'MS2% lỏng, không lắc', focus: false, onSelect: onL, rows: [['Đĩa', 'đường kính 3 cm, 1 mL dịch nuôi, 25 °C, trong tối'], ['Nhanh nhất', 'phôi có lá mầm sau ba tuần trong MS2% lỏng'], ['Nuôi cố định trong agarose', 'khoảng một tháng mới tới phôi hình thuỷ lôi']],
      text: 'Phôi soma là phôi sinh ra từ tế bào sinh dưỡng, không qua thụ tinh. Nó đi qua các dạng giống phôi trong hạt: hình cầu, hình tim, hình thuỷ lôi rồi có lá mầm. Khi nuôi cố định trong agarose, các phôi không lớn đều nhau: sau một tháng vẫn gặp đủ mọi dạng, lẫn cả các khối giống mô sẹo; nuôi trong môi trường lỏng thì nhanh hơn (Calabuig-Serna và cs., 2023).' });

    // ---- trạm 6: bình có môi trường đặc, phôi nảy mầm thành cây con ----
    const g5 = api.group(root, [X(5), 0, 0]), jarM = api.mat(C51.glass, { opacity: 0.26, roughness: 0.1, side: T.DoubleSide, depthWrite: false });
    np(api.mesh(new T.CylinderGeometry(0.95, 0.95, 2.3, 44, 1, true), jarM, [0, 1.15, 0], g5)).renderOrder = 3; np(api.mesh(new T.CylinderGeometry(1.0, 1.0, 0.12, 44), api.mat(0x94A3B8, { roughness: 0.4 }), [0, 2.36, 0], g5));
    const agar5 = api.mesh(new T.CylinderGeometry(0.92, 0.92, 0.42, 44), api.mat(C51.agar, { opacity: 0.9, roughness: 0.5 }), [0, 0.22, 0], g5);
    const PL = [[-0.42, 0.1, 5171], [0.3, -0.28, 5172], [0.32, 0.36, 5173]].map(p => { const pl = plantlet51(api, g5, p[2]); pl.g.position.set(p[0], 0.43, p[1]); pl.g.rotation.y = p[2]; return pl; });
    const plO = new T.Object3D(); g5.add(plO); const plHit = api.hitbox(1.5, 1.6, 0.2, [0, 1.25, -0.5], g5, plO);
    api.part(plO, { name: 'Cây con trong bình', sci: 'Phôi soma đã nảy mầm', focus: false, onSelect: lit(onL, g5), rows: [['Môi trường', 'MS đặc có 2% sucrose, không có 2,4-D'], ['Thời gian', 'bài báo không ghi số ngày']],
      text: 'Chuyển sang môi trường đặc, phôi có lá mầm nảy mầm thành cây con (Calabuig-Serna và cs., 2023). Mỗi cây con sinh ra từ các tế bào sinh dưỡng của cùng một cây mầm, không qua thụ tinh. Hình dạng cây con ở đây là minh hoạ.' });
    api.part(agar5, { name: 'Môi trường đặc', sci: 'MS + 2% sucrose + agar', focus: false, onSelect: onL, text: 'Môi trường ở bước này là MS đặc có 2% sucrose (một loại đường) và không còn 2,4-D (Calabuig-Serna và cs., 2023).' });

    // ---- trạm 7: chậu đất cắt đôi, cây cà rốt có rễ củ ----
    const g6 = api.group(root, [X(6), 0, 0]), potP = [[0.02, 0], [0.62, 0], [0.98, 1.5], [1.06, 1.5], [1.06, 1.62], [0.94, 1.62]].map(p => new T.Vector2(p[0], p[1]));
    np(api.mesh(new T.LatheGeometry(potP, 36, Math.PI / 2, Math.PI), api.mat(C51.pot, { roughness: 0.85, side: T.DoubleSide }), null, g6));
    const soil = api.mesh(new T.CylinderGeometry(0.92, 0.62, 1.42, 36, 1, false, Math.PI / 2, Math.PI), api.mat(C51.soil, { roughness: 1 }), [0, 0.75, 0], g6), soilF = np(api.mesh(new T.PlaneGeometry(1, 1), api.mat(C51.soil, { roughness: 1 }), [0, 0.75, 0.001], g6));
    soilF.geometry = new T.ShapeGeometry(new T.Shape([new T.Vector2(-0.62, -0.71), new T.Vector2(0.62, -0.71), new T.Vector2(0.92, 0.71), new T.Vector2(-0.92, 0.71)]));
    const tapMat = api.mat(C51.carrot, { roughness: 0.55 }), tap = api.mesh(new T.ConeGeometry(0.2, 1.15, 18), tapMat, [0, 0.89, 0.04], g6); tap.rotation.x = Math.PI;
    const crown = api.group(g6, [0, 1.47, 0.04]), leafM = api.mat(C51.leaf, { roughness: 0.6 }), FR = [];
    for (let i = 0; i < 7; i++) { const f = frond51(api, crown, 1.25 + rnd() * 0.5, leafM); f.rotation.set(0, i * 0.9 + rnd() * 0.3, 0.32 + (i % 3) * 0.17); FR.push(f); }
    const crO = new T.Object3D(); g6.add(crO); const crHit = api.hitbox(2.0, 1.6, 0.2, [0, 2.3, -0.4], g6, crO);
    api.part(crO, { name: 'Cây cà rốt trưởng thành', sci: 'Tái sinh từ phôi soma', focus: false, onSelect: lit(onL, g6), rows: [['Trước khi ra đất', 'luyện cây: cho quen dần với điều kiện ngoài bình nuôi'], ['Thời gian', 'bài báo không ghi số ngày']],
      text: 'Sau khi luyện cây và trồng ra đất, cây con thành cây trưởng thành hoàn chỉnh (Calabuig-Serna và cs., 2023). Như vậy từ các tế bào sinh dưỡng của một đoạn thân non đã có cả một cây mới: tế bào thực vật có tính toàn năng.' });
    api.part(tap, { name: 'Rễ củ', sci: 'Phần rễ cái phình to, tích carotenoid', focus: false, onSelect: onL, text: 'Trong thí nghiệm gốc của Steward, cây nuôi từ tế bào cà rốt lớn lên có rễ củ và ra hoa như cây mọc từ hạt (Steward và Mapes, 1963; em đọc qua bản tóm tắt tự động của một bản quét chữ nhiễu). Chậu vẽ cắt đôi để em thấy rễ củ trong đất.' });
    api.part(soil, { name: 'Đất trong chậu', sci: 'Chậu vẽ cắt đôi', focus: false, onSelect: onL, text: 'Cây con lấy ra khỏi bình được luyện cây (cho quen dần với điều kiện ngoài bình nuôi) rồi mới trồng ra đất (Calabuig-Serna và cs., 2023). Chậu vẽ cắt đôi để em nhìn thấy rễ củ.' });

    // ---- kính phóng: hình tròn luôn quay về phía người xem, bên trong là vật đã phóng to ----
    const lens = api.group(root), lensBg = np(api.mesh(new T.CircleGeometry(1.2, 48), api.mat(0xF0F9FF, { opacity: 0.93, roughness: 1, depthWrite: false }), null, lens)); lensBg.renderOrder = 4;
    const lensRim = np(api.mesh(new T.TorusGeometry(1.2, 0.055, 8, 56), api.mat(C51.lens, { roughness: 0.4 }), null, lens)); lensRim.renderOrder = 5;
    const beam = np(api.mesh(new T.CylinderGeometry(0.5, 0.06, 1, 20, 1, true), api.mat(C51.lens, { opacity: 0.13, depthWrite: false, side: T.DoubleSide }), null, root)); beam.renderOrder = 2;
    const mkIn = (n, col) => { const c = cloud(api, lens, n, unit, api.mat(col, { roughness: 0.55, depthTest: false })); c.im.renderOrder = 6; return c; };
    // (a) ba cụm tế bào rời rạc; (b) một khối sinh phôi đặc; (c) một phôi soma đổi dạng
    const lcA = mkIn(26, C51.cell), LA = []; [[-0.5, 0.35, 9], [0.45, 0.2, 10], [-0.05, -0.5, 7]].forEach(c => { for (let i = 0; i < c[2]; i++) { const a = rnd() * 6.283, r = 0.12 + Math.sqrt(rnd()) * 0.3; LA.push([c[0] + Math.cos(a) * r * 1.25, c[1] + Math.sin(a) * r * 0.8, 0.1 + rnd() * 0.1, 0.1 + rnd() * 0.055]); } });
    const lcB = mkIn(64, C51.pem), LB = []; for (let i = 0; i < 64; i++) { const k = i < 46, a = i * 2.39996, r = Math.sqrt((i % 46 + 0.5) / 46) * (k ? 0.58 : 0.28); LB.push(k ? [Math.cos(a) * r - 0.12, Math.sin(a) * r - 0.05, 0.1, 0.105] : [Math.cos(a) * r + 0.52, Math.sin(a) * r + 0.38, 0.14, 0.085]); }
    const eMat = api.mat(C51.emb, { roughness: 0.55, depthTest: false }), eg = api.group(lens, [0, -0.1, 0.2]), eBody = np(api.mesh(unit, eMat, null, eg)), eCot = [-1, 1].map(() => np(api.mesh(unit, eMat, null, eg))); [eBody, ...eCot].forEach(m => { m.renderOrder = 6; });
    const lensHit = api.hitbox(2.3, 2.3, 0.05, [0, 0, 0.02], lens, null);
    const LENS_INFO = [
      { name: 'Cụm tế bào (phóng to)', sci: 'Sau 7 ngày trong môi trường lỏng còn 2,4-D', text: 'Các cụm có hình dạng không đều, tế bào dính nhau lỏng lẻo. Thước trong ảnh của bài báo ở giai đoạn này là 50 µm, tức mỗi cụm rất nhỏ (Calabuig-Serna và cs., 2023). Số tế bào vẽ trong mỗi cụm là minh hoạ.' },
      { name: 'Khối sinh phôi (phóng to)', sci: 'Sau 7 ngày trong môi trường lỏng không có 2,4-D', text: 'Khối tế bào đặc và có trật tự hơn cụm tế bào; khối bắt đầu cho thấy cấu trúc giống phôi hình cầu (Calabuig-Serna và cs., 2023). Số tế bào vẽ ở đây là minh hoạ.' },
      { name: 'Phôi soma (phóng to)', sci: 'Hình cầu → hình tim → hình thuỷ lôi → có lá mầm', text: 'Phôi hình cầu là một khối tròn. Sang hình tim, hai mầm lá mầm nhô lên ở một đầu; phôi dài ra thành hình thuỷ lôi, rồi hai lá mầm lộ rõ. Bài báo coi một cấu trúc là phôi khi nó có hai cực và có dạng hình tim, thuỷ lôi hoặc có lá mầm; thước trong ảnh của bài ở giai đoạn này là 500 µm (Calabuig-Serna và cs., 2023).' },
      { name: 'Mô tiếp tục tăng sinh (phóng to)', sci: 'Khi vẫn còn 2,4-D', text: 'Còn 2,4-D thì mô vẫn tăng sinh ở dạng chưa có tổ chức; phôi chỉ phát triển tiếp khi chuyển sang môi trường không có 2,4-D (Jiménez và cs., 2005; Jiménez và Bangerth, 2001; em mới đọc tóm tắt của hai bài).' }];
    const lensO = LENS_INFO.map(inf => { const o = new T.Object3D(); lens.add(o); api.part(o, Object.assign({ focus: false, onSelect: lit(onL, lens, beam) }, inf)); return o; }); lensHit.userData.proxy = lensO[0];
    const hop = np(api.mesh(unit, api.mat(C51.callus, { roughness: 0.6 }), null, root)); hop.scale.setScalar(0.11);

    // ---- trạng thái và dòng thời gian: u từ 0 tới 7, mỗi trạm một đơn vị ----
    let u = 0, run = false, aux1 = true, drop2 = true, follow = false, camSet = false, needFly = false, lastSt = -1, lastLed = '', lastMsg = '', fr = 0, first = true, tSw = 0, lensKind = -1;
    const SEC = 5.2, TOPY = [d0.top + 0.2, d1.top + 0.4, 2.45, 2.45, d4.top + 0.15, 0.6, 1.55], LY = [0, 0, 4.1, 4.1, 2.55, 0, 0];
    const MSG = ['Cắt đoạn trụ dưới lá mầm dài 2 cm, đặt lên môi trường có 2,4-D', 'Có 2,4-D, trong tối: mẫu cấy tạo mô sẹo (ít nhất 40 ngày)', 'Đánh rời mô sẹo trong môi trường lỏng, lắc 7 ngày: cụm tế bào', 'Bỏ 2,4-D, lắc thêm 7 ngày: cụm tế bào thành khối sinh phôi',
      'Phôi soma: hình cầu → hình tim → hình thuỷ lôi → có lá mầm', 'Chuyển sang môi trường đặc: phôi nảy mầm thành cây con', 'Luyện cây rồi trồng ra đất: cây cà rốt hoàn chỉnh'];
    const uMax = () => !aux1 ? 2 : !drop2 ? 4 : 7;
    const say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } };
    const putIn = (c, L, k) => { for (let i = 0; i < c.n; i++) { const p = L[i % L.length]; c.pos[i].set(p[0], p[1], p[2]); c.sc[i] = i < L.length ? p[3] * k : 0.0001; } c.sync(); };
    function embryo(e) {   // e: 0 hình cầu · 1/3 hình tim · 2/3 hình thuỷ lôi · 1 có lá mầm
      const a = sstep(0, 0.33, e), b = sstep(0.33, 0.66, e), c = sstep(0.66, 1, e), rx = lerp(lerp(0.34, 0.38, a), 0.2, Math.max(b, c * 1)), ry = lerp(lerp(0.34, 0.4, a), lerp(0.6, 0.72, c), b), cl = lerp(lerp(0.001, 0.2, a), lerp(0.36, 0.62, c), b);
      eBody.scale.set(rx, ry, rx * 0.9); eBody.position.set(0, -cl * 0.35, 0);
      eCot.forEach((m, i) => { const s = i ? 1 : -1, ang = lerp(0.5, lerp(0.2, 0.3, c), b), w = lerp(0.16, lerp(0.1, 0.085, c), b); m.visible = a > 0.02; m.scale.set(w, Math.max(0.001, cl * 0.5 + 0.06 * a), w * 0.8); m.position.set(s * (rx * 0.5 + Math.sin(ang) * cl * 0.42), ry - cl * 0.35 + Math.cos(ang) * cl * 0.42 - 0.04, 0); m.rotation.z = -s * ang; });
      return e < 0.17 ? 'phôi hình cầu' : e < 0.5 ? 'phôi hình tim' : e < 0.83 ? 'phôi hình thuỷ lôi' : 'phôi có lá mầm'; }
    function pose(time) {
      const um = uMax(), uu = um < 7 ? Math.min(u, um - 1e-4) : Math.min(u, 7), st = Math.min(6, Math.floor(uu)), q = uu >= 7 ? 1 : uu - st, p = i => clamp(uu - i), reach = i => uu >= i;
      ex0.scale.setScalar(Math.max(0.001, sstep(0, 0.35, p(0))));
      // trạm 2
      ex1.visible = reach(1); const kc = aux1 ? sstep(0.04, 1, p(1)) : 0; for (let i = 0; i < NC; i++) { const c = CP[i]; cal.pos[i].set(c[0], c[1], c[2]); cal.sc[i] = reach(1) && kc > 0.01 ? c[3] * kc * (0.55 + 0.45 * sstep(i / NC * 0.6, 1, kc)) : 0.0001; } cal.sync(); calHit.visible = kc > 0.15;
      const kr = !aux1 && reach(1) ? sstep(0.05, 1, p(1)) : 0; RT.forEach((r, i) => { r.visible = kr > 0.02; r.scale.set(1, Math.max(0.001, kr * (0.55 + i * 0.12)), 1); }); rtHit.visible = kr > 0.3;
      // trạm 3, 4: bình lắc
      [[f2, du2, 2, 1], [f3, du3, 3, drop2 ? 1 : 1.5]].forEach(w => { const f = w[0], d = w[1], on = reach(w[2]) && aux1, k = on ? sstep(0, 0.9, p(w[2])) : 0, moving = on && st === w[2];
        f.sw.position.set(moving ? Math.cos(time * 7) * 0.045 : 0, 0, moving ? Math.sin(time * 7) * 0.045 : 0);
        for (let i = 0; i < NP; i++) { const z = d.q[i], h = f.y0 + z[2] * (f.y1 - f.y0), rr = (0.84 - (h - f.y0) * 0.44) * z[1], a = z[0] + (moving ? time * 1.6 * z[3] : 0); d.c.pos[i].set(Math.cos(a) * rr, h, Math.sin(a) * rr); d.c.sc[i] = k > 0.02 && i < NP * (0.45 + 0.55 * k) ? (0.022 + 0.026 * k) * w[3] : 0.0001; } d.c.sync(); });
      // trạm 5: phôi trong đĩa
      const e = drop2 && aux1 && reach(4) ? p(4) : -1; for (let i = 0; i < NE; i++) { const q4 = EP[i], ee = e < 0 ? 0 : clamp(e * q4[4]); emb.pos[i].set(q4[0], q4[1] + 0.02, q4[2]); emb.sc[i] = e < 0 ? 0.0001 : lerp(0.018, 0.05, ee); } emb.sync();
      // trạm 6, 7
      const k5 = drop2 && aux1 && reach(5) ? p(5) : 0; PL.forEach((pl, i) => pl.set(k5 <= 0 ? 0 : clamp(k5 * (1.15 - i * 0.12)))); plHit.visible = k5 > 0.2;
      const k6 = drop2 && aux1 && reach(6) ? p(6) : 0; crown.visible = tap.visible = k6 > 0.01; crHit.visible = k6 > 0.2; if (k6 > 0.01) { crown.scale.setScalar(lerp(0.35, 1, sstep(0, 0.9, k6))); const ts = lerp(0.25, 1, sstep(0.1, 1, k6)); tap.scale.set(ts, ts, ts); tap.position.y = 1.47 - 0.575 * ts; }
      // mẩu chuyển từ trạm trước sang (cung nhỏ ở đầu mỗi chặng)
      const hv = st >= 1 && q < 0.14 && uu < um && uu > 0; hop.visible = hv; if (hv) { const t = q / 0.14, x0 = X(st - 1), x1 = X(st), y0 = TOPY[st - 1], y1 = TOPY[st]; hop.position.set(lerp(x0, x1, t), lerp(y0, y1, t) + Math.sin(t * Math.PI) * 1.1, 0.05); }
      // kính phóng ở trạm 3, 4, 5
      const kind = !aux1 ? -1 : st === 2 ? 0 : st === 3 ? (drop2 ? 1 : 3) : st === 4 && drop2 ? 2 : -1, lv = kind >= 0 && uu > st + 0.1; lens.visible = beam.visible = lv; lensHit.visible = lv; let stage = '';
      if (lv) { const ly = LY[st], by = TOPY[st] + 0.05, bh = Math.max(0.2, ly - 1.2 - by); lens.position.set(X(st), ly, 0.25); lens.quaternion.copy(api.camera.quaternion); beam.position.set(X(st), by + bh / 2, 0.12); beam.scale.set(1, bh, 1);
        const kk = sstep(0.1, 0.8, q); lcA.im.visible = kind === 0 || kind === 3; lcB.im.visible = kind === 1; eg.visible = kind === 2;
        if (kind === 0) putIn(lcA, LA, 0.55 + 0.45 * kk); if (kind === 3) putIn(lcA, LA, 1 + 0.25 * kk); if (kind === 1) { for (let i = 0; i < lcB.n; i++) { const b = LB[i], on = i < 46 ? i < 14 + 32 * kk : kk > 0.55; lcB.pos[i].set(b[0], b[1], b[2]); lcB.sc[i] = on ? b[3] * (i < 46 ? 1 : sstep(0.55, 1, kk)) : 0.0001; } lcB.sync(); }
        if (kind === 2) stage = embryo(q);
        if (kind !== lensKind) { lensKind = kind; lensSet(kind); } }
      return { st, q, uu, um, stage, kind: lv ? kind : -1 };
    }
    // đổi nội dung thẻ chú thích của kính phóng theo vật đang xem
    function lensSet(kind) { if (!lensO[kind]) return; lensHit.userData.proxy = lensO[kind]; lLens.set(['Phóng to: cụm tế bào', 'Phóng to: khối sinh phôi', 'Phóng to: phôi soma', 'Phóng to: mô còn tăng sinh'][kind]); }

    // ---- bảng bên ----
    api.section('Dòng thời gian');
    const stop = () => { run = false; btnRun.textContent = '▶ Chạy quy trình'; }, auto = () => { first = false; if (!camSet && !follow) { follow = true; needFly = true; chCam.set('f', true); } };
    const btnRun = api.button('▶ Chạy quy trình', b => { if (u >= uMax()) u = 0; run = !run; b.textContent = run ? '⏸ Tạm dừng' : '▶ Chạy quy trình'; auto(); });
    const sl = api.slider({ label: 'Tua', min: 0, max: 100, step: 0.5, value: 0, unit: '%', lazy: true, onInput: v => { u = v / 100 * 7; stop(); auto(); } });
    const chS = api.choices({ label: 'Nhảy tới', items: [{ t: '1 Mẫu cấy', v: 0 }, { t: '2 Mô sẹo', v: 1 }, { t: tx('3 Cụm tế bào', '3 Cụm TB'), v: 2 }, { t: tx('4 Khối sinh phôi', '4 Khối phôi'), v: 3 }, { t: '5 Phôi', v: 4 }, { t: '6 Cây con', v: 5 }, { t: tx('7 Cây trong chậu', '7 Cây chậu'), v: 6 }], value: 0, onPick: v => { u = v + (v === 0 ? 0.6 : 0.85); stop(); auto(); } });
    const chCam = api.choices({ label: 'Máy quay', items: [{ t: 'Đi theo từng chặng', v: 'f' }, { t: 'Xem cả dãy', v: 'a' }], value: 'a', onPick: v => { camSet = true; follow = v === 'f'; if (follow) needFly = true; else api.flyTo(VALL[0], VALL[1], 0.9); } });
    api.section('Thử đổi điều kiện');
    api.toggle({ label: 'Bước 1: môi trường có 2,4-D', value: true, onChange: v => { aux1 = v; stop(); auto(); u = 1.9; } });
    api.toggle({ label: 'Bước 4: bỏ 2,4-D', value: true, onChange: v => { drop2 = v; stop(); auto(); if (aux1) u = 3.9; } });
    const led = api.note('');
    api.note(tx('<b>Cách dùng.</b> Bấm «Chạy quy trình» hoặc kéo thanh «Tua»; máy quay sẽ đi theo từng chặng. Ở chặng 3, 4, 5 có một kính phóng hiện lên vì vật quá nhỏ. Thử tắt từng công tắc ở mục «Thử đổi điều kiện» rồi xem quy trình dừng ở đâu. Chạm vào từng vật để đọc chú thích.', '<b>Cách dùng.</b> Bấm «Chạy quy trình» hoặc kéo «Tua». Thử tắt từng công tắc để xem quy trình dừng ở đâu.'));
    api.note('<b>Tính toàn năng.</b> Cả cây ở cuối dãy sinh ra từ các tế bào sinh dưỡng đã biệt hoá của một đoạn thân non, không qua thụ tinh. Điều đó cho thấy tế bào thực vật còn giữ đủ thông tin di truyền để tạo lại cả cơ thể (Long và cs., 2022).');
    api.note('<b>Thí nghiệm gốc.</b> Nhóm của F. C. Steward (Đại học Cornell) nuôi các mẩu libe thứ cấp của rễ củ cà rốt trong môi trường có nước dừa. Tế bào tách khỏi mẩu mô, nuôi lơ lửng trong môi trường lỏng, phân chia thành cụm, thành các thể giống phôi rồi thành cây có rễ củ và ra hoa (Steward và Mapes, 1963; em đọc qua bản tóm tắt tự động của một bản quét chữ nhiễu). Dãy dụng cụ ở đây theo một quy trình ngày nay, dùng 2,4-D thay cho nước dừa.');
    api.note('⚠️ <b>Phần minh hoạ.</b> Hình dựng không theo tỉ lệ. Hình dạng, màu của dụng cụ, mẫu cấy, mô sẹo, phôi, cây; số cụm, số tế bào; tốc độ lắc trên hình là minh hoạ. Số ngày trên đồng hồ là em cộng từ các chặng của bài báo; «ba tuần trong MS2% lỏng» em tính từ lúc chuyển sang MS2%. Hai công tắc dựa trên hai bài em mới đọc tóm tắt, làm trên giống cà rốt và môi trường khác với quy trình chính.');
    K.legend(api, [[C51.exp, 'mẫu cấy, cây mầm'], [C51.callus, 'mô sẹo'], [C51.cell, 'cụm tế bào'], [C51.pem, 'khối sinh phôi'], [C51.emb, 'phôi soma'], [C51.green, 'cây con'], [C51.carrot, 'rễ củ'], [C51.liq, 'môi trường có 2,4-D'], [C51.liq2, 'môi trường không có 2,4-D']]);
    K.source(api, 'Quy trình và thời gian từng chặng: Calabuig-Serna A, Mir R, Arjona P, Seguí-Simarro JM (2023), Front Plant Sci 14:1150198, doi:10.3389/fpls.2023.1150198 (theo PubMed; đọc nguyên văn phần phương pháp và phần kết quả về phôi soma). Không có 2,4-D thì ra rễ: Jiménez VM, Bangerth F (2001), Physiol Plant 111:389–395, doi:10.1034/j.1399-3054.2001.1110317.x (theo PubMed, tóm tắt). Bỏ 2,4-D thì phôi phát triển tiếp: Jiménez VM và cs. (2005), Plant Cell Rep 23:567–572, doi:10.1007/s00299-004-0869-9 (theo PubMed, tóm tắt). 2,4-D là auxin tổng hợp, bỏ auxin thì phôi phát triển: Stacey NJ, Roberts K, Knox JP (1990), Planta 180:285–292, doi:10.1007/BF00194009 (theo PubMed, tóm tắt). Thí nghiệm gốc: Steward FC, Mapes MO (1963), J Indian Bot Soc 42A:237–247 (bản quét). Tính toàn năng, mô sẹo: Long Y, Yang Y, Pan G, Shen Y (2022), Front Plant Sci 13:926752, doi:10.3389/fpls.2022.926752 (theo PubMed).');
    api.data(() => ({ title: 'Từ mẫu cấy tới cây cà rốt: bảy chặng', sub: 'Theo Calabuig-Serna và cs. (2023), giống Nantese 5 · ngày đếm từ lúc đặt mẫu cấy là số em cộng', table: { head: ['Chặng', 'Môi trường', 'Điều kiện', 'Thời gian', 'Thấy gì'],
      rows: [['1 Mẫu cấy', 'EIM đặc: Gamborg B5 + 3% sucrose + 0,2 mg/L 2,4-D', '25 °C, tối', 'ngày 0', 'đoạn trụ dưới lá mầm 2 cm của cây mầm 7–10 ngày tuổi'], ['2 Mô sẹo', 'như trên', '25 °C, tối', 'ít nhất 40 ngày', 'mô sẹo mọc nhiều từ mẫu cấy'],
        ['3 Cụm tế bào', 'EIM lỏng (còn 2,4-D), 50 mL', 'lắc 140 vòng/phút, tối', '7 ngày (tới ngày 47)', 'cụm không đều, tế bào dính nhau lỏng'], ['4 Khối sinh phôi', 'MS2% lỏng, không có 2,4-D', 'lắc 140 vòng/phút, tối', '7 ngày (tới ngày 54)', 'khối đặc, bắt đầu có dạng phôi hình cầu'],
        ['5 Phôi soma', 'MS2% lỏng', 'không lắc, tối', 'phôi có lá mầm sau 3 tuần trong MS2% lỏng (khoảng ngày 68)', 'hình cầu → hình tim → hình thuỷ lôi → có lá mầm'], ['6 Cây con', 'MS2% đặc', 'bài không ghi lại', 'bài không ghi', 'phôi nảy mầm'], ['7 Cây trong chậu', 'đất', 'sau khi luyện cây', 'bài không ghi', 'cây trưởng thành hoàn chỉnh']] } }));
    // ---- nhãn ----
    const LB7 = ST51.map((n, i) => api.label((i + 1) + ' · ' + n, [X(i), 0.02, 2.05], { parent: root, off: [0, i % 2 ? -1.25 : -0.5, 0], color: '#334155' }));
    const LBF = ST51.map((n, i) => { const l = api.label((i + 1) + ' · ' + n, [X(i), 0.02, 2.05], { parent: root, off: [0, -0.45, 0], color: '#334155' }); l.show(false); return l; });
    const lSeed = api.label('Cây mầm', [X(0) - 1.0, 0.12, 1.75], { parent: root, off: [-0.3, 1.0, 0], color: '#854D0E', lead: true });
    const lLens = api.label('Phóng to: cụm tế bào', [0, 1.2, 0], { parent: lens, off: [0, 0.55, 0], color: '#0369A1' }), lMay = [api.label('Máy lắc', [X(2) + 1.25, 0.2, 0.6], { parent: root, off: [1.0, -0.7, 0], color: '#475569', lead: true })]; lLens.show(false); lMay[0].show(false);

    api.onFrame((dt, time) => { dt = Math.min(dt, 0.05); fr++; tSw += dt; const um = uMax();
      if (run) { u += dt / SEC; if (u >= um) { u = um; stop(); if (um >= 7) { btnRun.textContent = '▶ Chạy lại từ đầu'; NL.audio.play('success'); } } }
      const s = pose(tSw), st = s.st, q = s.q;
      if (follow && (st !== lastSt || needFly)) { const w = viewOf(st); api.flyTo(w[0], w[1], 0.9); lastSt = st; needFly = false; }
      const blocked = u >= um && um < 7;
      say(first && u === 0 ? 'Bấm «Chạy quy trình»' : !aux1 && s.uu >= 1 ? 'Không có 2,4-D: mẫu cấy ra rễ ở một đầu, không tạo mô sẹo' : !drop2 && s.uu >= 3 ? 'Còn 2,4-D: mô vẫn tăng sinh, phôi không phát triển tiếp' : s.uu >= 7 ? 'Xong: từ tế bào sinh dưỡng của một đoạn thân đã có cả cây mới' : st === 4 && s.stage ? 'Trong kính phóng: ' + s.stage : MSG[st]);
      if (!gaming(api)) { lLens.show(s.kind >= 0); lMay[0].show(st === 2 || st === 3); LB7.forEach(l => l.show(!follow)); LBF.forEach((l, i) => l.show(follow && i === st)); lSeed.show(!follow || st === 0); }
      if (fr % 3 === 0) sl.set(Math.round(Math.min(u, 7) / 7 * 200) / 2, true);
      if (fr % 10 === 0 && chS.value !== st) chS.set(st, true);
      if (fr % 6 === 0) { const day = st === 0 ? 'ngày 0' : st === 1 ? 'ngày ' + Math.round(40 * q) + ' (cần ít nhất 40 ngày)' : st === 2 ? 'ngày ' + Math.round(40 + 7 * q) : st === 3 ? 'ngày ' + Math.round(47 + 7 * q) : st === 4 ? 'ngày ' + Math.round(54 + 14 * q) : 'sau ngày 68 (bài không ghi số ngày)';
        const h = `<b>Chặng ${st + 1}: ${ST51[st]}</b><div style="margin-top:5px">Đồng hồ: <b>${day}</b></div>` + (blocked ? `<div style="margin-top:5px;padding:5px 8px;border-radius:8px;background:#FEE2E2;color:#7F1D1D;font-weight:800">${!aux1 ? 'Quy trình dừng ở chặng 2: không có mô sẹo để nuôi tiếp.' : 'Quy trình dừng ở chặng 4: không có phôi để nuôi tiếp.'}</div>` : '') + '<div style="margin-top:6px">' + stepList('Bảy chặng', ST51, st, '#FEF3C7', '#78350F') + '</div>';
        if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
    pose(0);
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 2: phóng vào một tế bào của mô sẹo, thấy đủ 18 nhiễm sắc thể
  // ---------------------------------------------------------------------------------------------------
  function tbm51cell(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(5121), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    const P0 = V(0.25, 0.3, 2.02), RC = 0.5, onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api);
    const VFAR = [V(2.6, 2.3, sm ? 10.4 : 9.6), V(0, 0.1, 0)], VNEAR = [V(P0.x + 0.72, P0.y + 0.3, P0.z + (sm ? 2.35 : 2.3)), V(P0.x + 0.5, P0.y, P0.z)];
    api.view({ pos: VFAR[0].toArray(), target: VFAR[1].toArray(), min: 0.9, max: 40 }); api.homeView(true);
    const TY = [{ v: 'callus', t: 'Mô sẹo', col: C51.callus, name: 'tế bào mô sẹo' }, { v: 'leaf', t: 'Lá', col: 0x65A30D, name: 'tế bào lá của cây tái sinh' }, { v: 'root', t: 'Rễ củ', col: C51.carrot, name: 'tế bào rễ củ của cây tái sinh' }, { v: 'stem', t: tx('Đoạn thân làm mẫu cấy', 'Mẫu cấy'), col: C51.exp, name: 'tế bào của đoạn thân làm mẫu cấy' }];
    // ---- khối mô: các tế bào xếp sát nhau; chừa chỗ cho tế bào được chọn ở mặt trước ----
    const pts = []; for (let k = 0; k < 7000 && pts.length < 66; k++) { const p = V((rnd() * 2 - 1) * 2.3, (rnd() * 2 - 1) * 1.75, (rnd() * 2 - 1) * 1.95); if ((p.x / 2.3) ** 2 + (p.y / 1.75) ** 2 + (p.z / 1.95) ** 2 > 1) continue; if (p.distanceTo(P0) < 0.97) continue; if (p.z > P0.z - 0.35 && Math.hypot(p.x - P0.x, p.y - P0.y) < 1.05) continue; if (pts.some(q => q.distanceTo(p) < 0.8)) continue; pts.push(p); }
    const lumpMat = api.mat(C51.callus, { roughness: 0.8 }), lump = cloud(api, root, pts.length, new T.SphereGeometry(1, 18, 14), lumpMat); pts.forEach((p, i) => { lump.pos[i].copy(p); lump.sc[i] = 0.46 + rnd() * 0.09; }); lump.sync();
    const lumpO = new T.Object3D(); root.add(lumpO); api.hitbox(4.6, 3.5, 0.1, [0, 0, 0.2], root, lumpO);
    api.part(lumpO, { name: 'Khối mô', sci: 'Các tế bào nằm sát nhau', focus: false, onSelect: lit(onR, lump.im), text: 'Mỗi khối tròn là một tế bào. Ở mô sẹo, các tế bào sinh ra từ những lần nguyên phân nối tiếp nhau của các tế bào trong mẫu cấy. Hình dạng và số tế bào vẽ ở đây là minh hoạ.' });
    // ---- tế bào được chọn: vỏ ngoài (mờ dần khi phóng vào), vách, không bào, nhân ----
    const cg = api.group(root, P0.toArray()), capM = api.mat(C51.callus, { roughness: 0.8 }), cap = np(api.mesh(new T.SphereGeometry(RC * 1.06, 32, 24), capM, null, cg));
    const inner = api.mesh(new T.SphereGeometry(RC, 40, 28), api.mat(C51.cyto, { roughness: 0.9, side: T.BackSide }), null, cg); inner.renderOrder = -6;
    np(api.mesh(new T.SphereGeometry(RC * 1.045, 40, 28), api.mat(C51.wallc, { roughness: 0.8, side: T.BackSide, opacity: 0.75 }), null, cg)).renderOrder = -7;
    api.part(inner, { name: 'Vách và tế bào chất', sci: 'Tế bào thực vật', focus: false, onSelect: onR, text: 'Vách tế bào bao ngoài màng sinh chất. Mô hình chỉ vẽ mặt trong của vách để em nhìn được vào trong. Hình cầu là cách vẽ cho gọn, không phải hình dạng đo từ tế bào thật.' });
    const vac = api.mesh(new T.SphereGeometry(1, 24, 18), api.mat(C51.vac, { opacity: 0.55, roughness: 0.3, depthWrite: false }), [0.15, -0.07, -0.1], cg); vac.scale.set(0.26, 0.29, 0.23); vac.renderOrder = 1;
    api.part(vac, { name: 'Không bào', sci: 'Túi chứa dịch trong tế bào thực vật', focus: false, onSelect: onR, text: 'Không bào trung tâm là bào quan có ở tế bào thực vật (OpenStax Biology 2e, mục 4.\u20603). Kích thước và vị trí của không bào vẽ ở đây là minh hoạ.' });
    const NUC = V(-0.17, 0.1, 0.12), RN = 0.17, nuc = api.mesh(new T.SphereGeometry(RN, 28, 20), api.mat(C51.nuc, { opacity: 0.3, roughness: 0.6, depthWrite: false }), NUC.toArray(), cg); nuc.renderOrder = 2;
    np(api.mesh(new T.SphereGeometry(RN, 28, 20), api.mat(0x7C3AED, { opacity: 0.42, roughness: 0.6, side: T.BackSide, depthWrite: false }), NUC.toArray(), cg)).renderOrder = 2;
    api.part(nuc, { name: 'Nhân tế bào', sci: 'Nơi chứa 18 nhiễm sắc thể của cà rốt', focus: false, onSelect: onR, rows: [['Cà rốt', '2n = 18 (Iovene và cs., 2011)'], ['Ở cây tái sinh', 'vẫn 2n = 18 (Steward và Mapes, 1963)']],
      text: 'Mỗi lần nguyên phân, bộ nhiễm sắc thể được nhân đôi rồi chia đều cho hai tế bào con. Vì thế tế bào mô sẹo, tế bào lá hay tế bào rễ củ của cây tái sinh đều mang cùng một bộ 18 nhiễm sắc thể như tế bào của mẫu cấy ban đầu.' });
    // ---- bào quan riêng của từng loại tế bào: lục lạp (lá), hạt carotenoid (rễ củ) ----
    const chlG = new T.SphereGeometry(1, 10, 8); chlG.scale(1, 0.5, 0.78); const chl = cloud(api, cg, 14, chlG, api.mat(C51.chl, { roughness: 0.5 })), car = cloud(api, cg, 18, new T.SphereGeometry(1, 8, 6), api.mat(C51.car, { roughness: 0.45 }));
    const free = p => p.distanceTo(NUC) > RN + 0.06 && Math.hypot((p.x - 0.15) / 0.3, (p.y + 0.07) / 0.33, (p.z + 0.1) / 0.27) > 1 && p.length() < RC - 0.07 && p.z > -0.3;
    const scatter = c => { for (let i = 0; i < c.n; i++) { let p, k = 0; do { p = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).multiplyScalar(RC); } while (!free(p) && k++ < 400); c.pos[i].copy(p); } }; scatter(chl); scatter(car);
    const orgO = new T.Object3D(); cg.add(orgO); const orgHit = api.hitbox(0.55, 0.3, 0.05, [0.12, -0.3, 0.3], cg, orgO);
    const ORG = { leaf: { name: 'Lục lạp', sci: 'Chỉ thấy ở tế bào lá trong bốn loại tế bào này', text: 'Tế bào thịt lá có lục lạp, nơi diễn ra quang hợp (OpenStax Biology 2e, mục 8.\u20601). Tế bào mô sẹo và tế bào rễ củ trên mô hình không vẽ lục lạp. Cả ba loại tế bào vẫn mang cùng một bộ gene; chúng khác nhau ở chỗ gene nào đang hoạt động. Số lục lạp vẽ ở đây là minh hoạ.' },
      root: { name: 'Hạt chứa carotenoid', sci: 'Làm rễ củ cà rốt có màu cam', text: 'Rễ củ cà rốt tích nhiều carotenoid; Iorizzo và cs. (2016) đã tìm ra một gene chi phối việc tích carotenoid ở rễ củ. Các hạt màu cam trên hình là cách vẽ minh hoạ cho lượng sắc tố đó; số hạt và hình dạng hạt không theo số đo nào.' } };
    api.part(orgO, Object.assign({ focus: false, onSelect: lit(onR, chl.im, car.im) }, ORG.leaf));
    // ---- 18 nhiễm sắc thể: nằm rải trong nhân, hoặc xếp thành 9 cặp trên một tấm bảng bên cạnh ----
    const PAL = [0x7C3AED, 0xDB2777, 0xEA580C, 0xCA8A04, 0x16A34A, 0x0D9488, 0x0284C7, 0x4F46E5, 0xBE123C], mats = PAL.map(c => api.mat(c, { roughness: 0.45 })), rodG = new T.CapsuleGeometry(0.011, 0.1, 4, 8), CH = [], YA = V(0, 1, 0), QU = new T.Quaternion();
    const BX = 0.99, BY = 0.02, BZ = 0.12, board = api.mesh(new T.BoxGeometry(1.06, 0.4, 0.012), api.mat(0xFFFFFF, { opacity: 0.94, roughness: 0.9 }), [BX, BY, BZ], cg); board.renderOrder = 2;
    for (let i = 0; i < 18; i++) { const j = Math.floor(i / 2), L = 0.17 - j * 0.011; let h; do { h = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); } while (h.lengthSq() > 1); h.multiplyScalar(RN * 0.72).add(NUC);
      const q0 = new T.Quaternion().setFromUnitVectors(YA, V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize()), m = np(api.mesh(rodG, mats[j], null, cg)); m.renderOrder = 3;
      CH.push({ m, h, q0, L, b: V(BX + (j - 4) * 0.108 + (i % 2 ? 0.025 : -0.025), BY - 0.015, BZ + 0.03) }); }
    const chrO = new T.Object3D(); cg.add(chrO); const chrHitN = api.hitbox(0.24, 0.24, 0.02, [NUC.x, NUC.y, NUC.z + RN * 0.6], cg, chrO), chrHitB = api.hitbox(1.02, 0.36, 0.02, [BX, BY, BZ + 0.04], cg, chrO);
    api.part(chrO, { name: 'Nhiễm sắc thể', sci: 'Cà rốt Daucus carota: 2n = 18, tức 9 cặp', focus: false, onSelect: lit(() => (pairs ? onR : onL)(), () => CH.map(c => c.m), board), rows: [['Mỗi cặp', 'một chiếc nhận từ bố, một chiếc nhận từ mẹ của cây ban đầu'], ['Trên hình', 'hai chiếc cùng cặp tô cùng màu']],
      text: 'Nhiễm sắc thể mang các gene của cây. Ở tế bào không phân chia, chúng là những sợi rất mảnh trong nhân và không thấy được từng chiếc; mô hình vẽ chúng co ngắn lại như lúc tế bào sắp phân chia để em đếm được. Độ dài và màu của từng chiếc là minh hoạ; con số 18 là số thật của cà rốt (Iovene và cs., 2011).' });
    api.part(board, { name: 'Bảng xếp cặp', sci: 'Xếp 18 nhiễm sắc thể thành 9 cặp', focus: false, onSelect: onL, text: 'Xếp các nhiễm sắc thể thành từng cặp thì đếm dễ hơn. Bảng ở đây là hình vẽ; thứ tự và độ dài từng cặp là minh hoạ.' });

    // ---- trạng thái ----
    let zoomed = false, zk = 0, pairs = false, bk = 0, type = 'callus', cnt = -1, cntT = 0, lastLed = '', lastMsg = '', fr = 0, first = true;
    const say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } };
    function setType(v) { type = v; const t = TY.find(x => x.v === v); lumpMat.color.setHex(t.col); capM.color.setHex(t.col); chl.im.visible = v === 'leaf'; car.im.visible = v === 'root'; orgHit.visible = v === 'leaf' || v === 'root'; if (ORG[v]) Object.assign(orgO.userData.part, ORG[v]);
      for (let i = 0; i < chl.n; i++) chl.sc[i] = 0.045; chl.sync(); for (let i = 0; i < car.n; i++) car.sc[i] = 0.02; car.sync(); }
    const zoomTo = z => { zoomed = z; const w = z ? VNEAR : VFAR; api.flyTo(w[0], w[1], 1.1); btnZ.textContent = z ? '↩ Lùi ra xem cả khối mô' : '🔍 Phóng vào một tế bào'; first = false; };

    // ---- bảng bên ----
    api.section('Phóng vào một tế bào');
    const btnZ = api.button('🔍 Phóng vào một tế bào', () => zoomTo(!zoomed));
    api.toggle({ label: 'Xếp nhiễm sắc thể thành cặp', value: false, onChange: v => { pairs = v; cnt = -1; if (v && !zoomed) zoomTo(true); first = false; } });
    api.button('🔢 Đếm nhiễm sắc thể', () => { if (!zoomed) zoomTo(true); cnt = 0; cntT = 0; first = false; });
    api.choices({ label: 'Tế bào lấy từ', items: TY.map(t => ({ t: t.t, v: t.v })), value: 'callus', onPick: v => { setType(v); cnt = -1; first = false; } });
    const led = api.note('');
    api.note(tx('<b>Cách dùng.</b> Bấm «Phóng vào một tế bào», rồi bật «Xếp nhiễm sắc thể thành cặp» hoặc bấm «Đếm nhiễm sắc thể». Sau đó đổi «Tế bào lấy từ» để so tế bào mô sẹo với tế bào lá, tế bào rễ củ của cây tái sinh. Chạm vào từng phần để đọc chú thích.', '<b>Cách dùng.</b> Bấm «Phóng vào một tế bào», bật «Xếp… thành cặp», rồi đổi «Tế bào lấy từ».'));
    api.note('<b>Vì sao một tế bào tạo lại được cả cây?</b> Vì nó vẫn giữ đủ bộ nhiễm sắc thể, tức đủ các gene của cây. Tế bào lá và tế bào rễ củ khác nhau ở chỗ gene nào đang hoạt động, không phải ở chỗ có hay không có gene (OpenStax Biology 2e, chương 16). Trong nuôi cấy, tế bào đã biệt hoá phân chia trở lại và đi lại con đường phát triển thành cây.');
    api.note('<b>Không phải lúc nào cũng y nguyên.</b> Nuôi cấy qua giai đoạn mô sẹo đôi khi làm xuất hiện biến dị ở cây tái sinh, gọi là biến dị dòng soma (Long và cs., 2022).');
    api.note('⚠️ <b>Phần minh hoạ.</b> Hình dựng không theo tỉ lệ. Hình dạng tế bào, không bào, số lục lạp, số hạt màu, độ dài và màu của từng nhiễm sắc thể là minh hoạ. Nhiễm sắc thể vẽ co ngắn để đếm được; ở tế bào không phân chia không thấy từng chiếc như vậy. Số thật: cà rốt có 2n = 18.');
    K.legend(api, [[C51.callus, 'tế bào mô sẹo'], [C51.wallc, 'vách tế bào'], [C51.nuc, 'nhân'], [C51.vac, 'không bào'], [C51.chl, 'lục lạp (tế bào lá)'], [C51.car, 'hạt carotenoid (rễ củ)'], [0x7C3AED, 'nhiễm sắc thể (mỗi cặp một màu)']]);
    K.source(api, 'Cà rốt 2n = 18: Iovene M, Cavagnaro PF, Senalik D, Buell CR, Jiang J, Simon PW (2011), Chromosome Res 19:493–506, doi:10.1007/s10577-011-9202-y (theo PubMed, tóm tắt). Cây nuôi từ tế bào vẫn 2n = 18: Steward FC, Mapes MO (1963), J Indian Bot Soc 42A:237–247 (bản tóm tắt tự động của một bản quét chữ nhiễu). Carotenoid tích ở rễ củ: Iorizzo M và cs. (2016), Nat Genet 48:657–666, doi:10.1038/ng.3565 (theo PubMed, tóm tắt). Cùng bộ gene, khác gene đang hoạt động: OpenStax Biology 2e, trang mở đầu chương 16 (bản tóm tắt tự động). Lục lạp ở tế bào thịt lá: OpenStax Biology 2e, mục 8.\u20601. Biến dị dòng soma: Long Y và cs. (2022), doi:10.3389/fpls.2022.926752 (theo PubMed).');
    api.data(() => ({ title: 'Bốn loại tế bào của cùng một cây cà rốt', sub: 'Số nhiễm sắc thể: Iovene và cs. (2011); Steward và Mapes (1963) · điểm khác nhìn thấy trên mô hình là hình vẽ minh hoạ', table: { head: ['Tế bào', 'Số nhiễm sắc thể', 'Điểm khác nhìn thấy', 'Ghi chú'],
      rows: [['Đoạn thân làm mẫu cấy', '18 (9 cặp)', 'không có lục lạp, không có hạt màu cam', 'tế bào đã biệt hoá của cây mầm'], ['Mô sẹo', '18 (9 cặp)', 'không có lục lạp, không có hạt màu cam', 'sinh ra khi mẫu cấy gặp 2,4-D'], ['Lá của cây tái sinh', '18 (9 cặp)', 'có lục lạp', 'lục lạp là nơi diễn ra quang hợp'], ['Rễ củ của cây tái sinh', '18 (9 cặp)', 'có hạt chứa carotenoid', 'carotenoid tích ở rễ củ (Iorizzo và cs., 2016)']] } }));
    // ---- nhãn ----
    const lSel = api.label('Tế bào được chọn', cg, { off: [1.5, 1.4, 0], color: '#854D0E', lead: true }), lLump = api.label('Khối mô', [-1.9, -0.9, 1.0], { parent: root, off: [-1.3, -1.0, 0], color: '#854D0E', lead: true });
    const lNu = api.label('Nhân', [NUC.x - 0.05, NUC.y + 0.14, NUC.z + 0.1], { parent: cg, off: [-0.14, 0.24, 0], color: '#6D28D9', lead: true }), lVa = api.label('Không bào', [0.22, 0.12, 0.15], { parent: cg, off: [0.12, 0.3, 0], color: '#0369A1', lead: true });
    const lWa = api.label('Vách tế bào', [0.36, -0.34, 0.02], { parent: cg, off: [0.42, -0.1, 0], color: '#3F6212', lead: true }), lBo = api.label('9 cặp · 18 nhiễm sắc thể', [BX, BY + 0.2, BZ], { parent: cg, off: [0, 0.16, 0], color: '#6D28D9' });
    const lOr = api.label('Lục lạp', [0.28, -0.2, 0.3], { parent: cg, off: [0.48, -0.06, 0], color: '#166534', lead: true });

    setType('callus');
    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++;
      zk = clamp(zk + (zoomed ? 1 : -1) * dt / 0.9); bk = clamp(bk + (pairs && zoomed ? 1 : -1) * dt / 0.9); const ez = sstep(0, 1, zk), eb = sstep(0, 1, bk);
      capM.opacity = 1 - ez; cap.visible = ez < 0.98; cap.scale.setScalar(zoomed ? 1 : 1 + 0.03 * Math.sin(fr * 0.12)); lumpMat.opacity = lerp(1, 0.5, ez);
      board.visible = eb > 0.02; board.material.opacity = 0.94 * eb; chrHitB.visible = eb > 0.5; chrHitN.visible = ez > 0.5 && eb < 0.5;
      if (cnt >= 0) { cntT += dt; cnt = Math.min(18, Math.floor(cntT / 0.24) + 1); if (cntT > 18 * 0.24 + 1.6) cnt = -1; }
      CH.forEach((c, i) => { const act = cnt >= 0 && i === cnt - 1 && cntT < 18 * 0.24, s = lerp(0.62, 1, eb) * (act ? 1.7 : 1); c.m.position.lerpVectors(c.h, c.b, eb); QU.identity(); c.m.quaternion.copy(c.q0).slerp(QU, eb); c.m.scale.set(s, c.L / 0.1 * lerp(0.5, 1, eb) * (act ? 1.25 : 1), s); c.m.visible = ez > 0.05; });
      lSel.show(ez < 0.3); lLump.show(ez < 0.3); lNu.show(ez > 0.8); lVa.show(ez > 0.8); lWa.show(ez > 0.8); lBo.show(eb > 0.8); lOr.show(ez > 0.8 && (type === 'leaf' || type === 'root')); if (fr % 20 === 0) lOr.set(type === 'root' ? 'Hạt carotenoid' : 'Lục lạp');
      const tn = TY.find(x => x.v === type).name;
      say(first ? 'Bấm «Phóng vào một tế bào»' : cnt >= 0 ? (cntT < 18 * 0.24 ? 'Đang đếm: ' + cnt + ' / 18' : 'Đủ 18 nhiễm sắc thể, tức 9 cặp: 2n = 18') : !zoomed ? 'Mỗi khối tròn là một tế bào; bấm «Phóng vào một tế bào»' : pairs ? '9 cặp, 18 chiếc: ' + tn + ' có đủ bộ 2n = 18' : type === 'callus' ? 'Trong nhân có 18 nhiễm sắc thể; bật «Xếp… thành cặp» để đếm' : 'Đổi loại tế bào: bộ nhiễm sắc thể trong nhân vẫn là 18 chiếc');
      if (fr % 6 === 0) { const h = `<b>Đang xem: ${tn}</b><div style="margin-top:5px">Số nhiễm sắc thể trong nhân: <b>18</b> (2n), tức <b>9 cặp</b></div><div>Điểm riêng thấy được: <b>${type === 'leaf' ? 'có lục lạp' : type === 'root' ? 'có hạt chứa carotenoid' : 'không có lục lạp, không có hạt màu cam'}</b></div>` + '<div style="margin-top:6px;padding:5px 8px;border-radius:8px;background:#EDE9FE;color:#4C1D95;font-weight:700">Đổi loại tế bào: bào quan thay đổi, bộ nhiễm sắc thể thì không.</div>';
        if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 3: các bước tạo cừu Dolly bằng chuyển nhân tế bào sinh dưỡng, đặt cạnh quy trình ở cà rốt
  // ---------------------------------------------------------------------------------------------------
  // con cừu dựng bằng các khối tròn; chỉ MÀU MẶT là theo nguồn (Finn Dorset mặt trắng, Scottish Blackface mặt đen), phần còn lại là minh hoạ
  function sheep51(api, parent, o) {
    const T = api.T, g = api.group(parent, o.pos), np = m => { m.userData.noPick = true; return m; }, S = sheep51.geo || (sheep51.geo = new T.SphereGeometry(1, 20, 14)), rnd = api.rand(o.seed || 7);
    const wool = api.mat(C51.wool, { roughness: 0.95 }), face = api.mat(o.face, { roughness: 0.7 }), dark = o.face === C51.face2;
    const body = api.mesh(S, wool, [0, 0.98, 0], g); body.scale.set(0.98, 0.66, 0.6);
    for (let i = 0; i < 24; i++) { const a = rnd() * 6.283, b = (rnd() - 0.5) * 2.4, m = np(api.mesh(S, wool, [Math.cos(b) * Math.cos(a) * 0.93, 0.98 + Math.sin(b) * 0.6, Math.cos(b) * Math.sin(a) * 0.56], g)); m.scale.setScalar(0.19 + rnd() * 0.1); }
    const head = api.mesh(S, face, [1.12, 1.36, 0], g); head.scale.set(0.31, 0.26, 0.23); head.rotation.z = -0.5;
    np(api.mesh(S, wool, [0.97, 1.57, 0], g)).scale.set(0.22, 0.16, 0.22);
    [-1, 1].forEach(s => { const e = np(api.mesh(S, face, [0.97, 1.49, s * 0.27], g)); e.scale.set(0.09, 0.05, 0.15); e.rotation.x = s * 0.5; np(api.mesh(S, api.mat(dark ? 0xE2E8F0 : 0x111827, { roughness: 0.3 }), [1.2, 1.45, s * 0.17], g)).scale.setScalar(0.035); });
    [[0.55, 0.28], [0.55, -0.28], [-0.55, 0.28], [-0.55, -0.28]].forEach(p => np(api.mesh(new T.CylinderGeometry(0.075, 0.065, 0.7, 10), face, [p[0], 0.35, p[1]], g)));
    np(api.mesh(S, wool, [-1.0, 1.1, 0], g)).scale.set(0.14, 0.14, 0.12);
    g.scale.setScalar(o.s || 1);
    return { g, body, head };
  }
  const STD51 = ['Lấy tế bào cho nhân', 'Bỏ nhiễm sắc thể của noãn bào', 'Dung hợp bằng xung điện', 'Phôi phân chia', 'Chuyển phôi, mang thai hộ', 'Dolly ra đời'];
  function tbm51dolly(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(5131), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    const XA = -5.4, XC = 5.4, OP = V(0, 2.0, 2.3), onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api), S = new T.SphereGeometry(1, 24, 16);
    const kd = sm ? 1.08 : 1, VW = [[V(XA + 0.9, 2.7, 8.2 * kd), V(XA + 0.3, 0.9, 0.9)], [V(0.5, 2.85, 2.3 + 6.3 * kd), OP.clone()], [V(0.5, 2.85, 2.3 + 6.3 * kd), OP.clone()], [V(0.5, 2.85, 2.3 + 6.3 * kd), OP.clone()], [V(XC - 1.6, 2.8, 9 * kd), V(XC - 1.6, 1.0, 0.8)], [V(XC + 0.9, 2.7, 8.6 * kd), V(XC + 0.9, 0.9, 0.4)]], VALL = sm ? [V(1.1, 4.4, 12.1), V(1.1, 1.0, 0.5)] : [V(1.1, 5.2, 15), V(1.1, 1.0, 0.5)];
    api.view({ pos: VW[0][0].toArray(), target: VW[0][1].toArray(), min: 2, max: 60 }); api.homeView(true);
    np(api.mesh(new T.BoxGeometry(19, 0.2, 7), api.mat(0xD9F99D, { roughness: 1 }), [0.6, -0.1, 0.6], root));
    // ---- ba con cừu và cừu con ----
    const shA = sheep51(api, root, { pos: [XA, 0, -0.7], face: C51.face1, seed: 11 }), shB = sheep51(api, root, { pos: [0, 0, -1.4], face: C51.face2, seed: 12 }), shC = sheep51(api, root, { pos: [XC, 0, -0.7], face: C51.face2, seed: 13 }), dolly = sheep51(api, root, { pos: [XC + 2.3, 0, 0.5], face: C51.face1, seed: 14, s: 0.5 });
    api.part(shA.g, { name: 'Cừu cho nhân', sci: 'Giống Finn Dorset, mặt trắng, 6 tuổi', focus: false, onSelect: onR, rows: [['Lấy', 'tế bào tuyến vú'], ['Góp cho Dolly', 'toàn bộ DNA trong nhân']], text: 'Tế bào tuyến vú là tế bào sinh dưỡng đã biệt hoá. Người ta nuôi các tế bào này rồi hạ huyết thanh trong môi trường xuống 0,5% trong 5 ngày để chúng ngừng phân chia trước khi dùng làm tế bào cho nhân (Wilmut và cs., 1997). Hình con cừu là hình vẽ; chỉ màu mặt là theo nguồn.' });
    api.part(shB.g, { name: 'Cừu cho noãn bào', sci: 'Giống Scottish Blackface, mặt đen', focus: false, onSelect: onR, rows: [['Lấy', 'noãn bào (tế bào trứng chưa thụ tinh)'], ['Góp cho Dolly', 'tế bào chất của trứng, gồm cả ti thể']], text: 'Noãn bào bị lấy hết nhiễm sắc thể trước khi nhận nhân mới. DNA ti thể của Dolly đến hoàn toàn từ noãn bào nhận (Evans và cs., 1999; em mới đọc tóm tắt), nên ở phần DNA ngoài nhân Dolly không giống cừu cho nhân.' });
    api.part(shC.g, { name: 'Cừu mang thai hộ', sci: 'Giống Scottish Blackface, mặt đen', focus: false, onSelect: onL, rows: [['Nhận', 'phôi đã lớn tới phôi dâu hoặc phôi nang'], ['Mang thai', '148 ngày']], text: 'Cừu mang thai hộ nuôi phôi trong tử cung nhưng không góp vật chất di truyền cho cừu con. Trong thí nghiệm, 29 phôi được chuyển vào 13 cừu nhận; chỉ một con mang thai và sinh một cừu con (Wilmut và cs., 1997).' });
    api.part(dolly.g, { name: 'Cừu Dolly', sci: 'Sinh ngày 5/7/1996, nặng 6,6 kg', focus: false, onSelect: onL, rows: [['Màu mặt', 'trắng, như cừu cho nhân'], ['Mẹ mang thai', 'cừu mặt đen']], text: 'Dolly được tạo ra từ nhân của một tế bào tuyến vú lấy ở cừu trưởng thành 6 tuổi. Mặt trắng của Dolly cho thấy bộ gene trong nhân của nó là của cừu Finn Dorset cho nhân, không phải của cừu mặt đen mang thai hộ (Wilmut và cs., 1997; trang «The Life of Dolly» của Đại học Edinburgh).' });
    // ---- đĩa nuôi tế bào tuyến vú ----
    const dA = dish51(api, root, 0.75, { col: 0xFBCFE8, op: 0.6, h: 0.1 }); dA.g.position.set(XA + 0.5, 0, 2.2); const DP = V(XA + 0.5, dA.top + 0.12, 2.2), dcs = cloud(api, dA.g, 9, S, api.mat(C51.don, { roughness: 0.5 }));
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.15 + (i % 3) * 0.18; dcs.pos[i].set(Math.cos(a) * r, dA.top + 0.05, Math.sin(a) * r); dcs.sc[i] = 0.0001; } dcs.sync();
    api.part(dA.med, { name: 'Đĩa nuôi tế bào tuyến vú', sci: 'Huyết thanh hạ từ 10% xuống 0,5% trong 5 ngày', focus: false, onSelect: onR, text: 'Bị bỏ đói huyết thanh, tế bào ngừng phân chia và chuyển sang trạng thái nghỉ. Nhóm nghiên cứu cho tế bào nghỉ như vậy trước khi dùng nó làm tế bào cho nhân (Campbell và cs., 1996; Wilmut và cs., 1997). Số tế bào vẽ trong đĩa là minh hoạ.' });
    // ---- tế bào cho nhân (phóng to) ----
    const dc = api.group(root), dcBody = api.mesh(S, api.mat(C51.don, { opacity: 0.8, roughness: 0.5, depthWrite: false }), null, dc), dcNuc = np(api.mesh(S, api.mat(C51.dnuc, { roughness: 0.45 }), null, root)); dcBody.scale.setScalar(0.17); dcBody.renderOrder = 3; dcNuc.scale.setScalar(0.075); dcNuc.renderOrder = 4;
    api.part(dcBody, { name: 'Tế bào cho nhân', sci: 'Tế bào tuyến vú đã ở trạng thái nghỉ', focus: false, onSelect: onR, text: 'Khối đỏ bên trong là nhân, mang toàn bộ DNA nhân của cừu mặt trắng. Cả tế bào được đặt vào khe dưới màng trong suốt của noãn bào, rồi một xung điện làm màng của hai tế bào hoà vào nhau (Lee và Maalouf; Campbell, 2002).' });
    // ---- noãn bào: màng trong suốt, tế bào chất, thể cực thứ nhất, nhiễm sắc thể của trứng ----
    const og = api.group(root, OP.toArray()), RO = 0.74, cytoM = api.mat(C51.egg, { opacity: 0.78, roughness: 0.6, depthWrite: false }), cyto = api.mesh(S, cytoM, null, og); cyto.scale.setScalar(RO); cyto.renderOrder = 1;
    const zona = np(api.mesh(S, api.mat(C51.zona, { opacity: 0.3, roughness: 0.2, depthWrite: false }), null, og)); zona.scale.setScalar(0.93); zona.renderOrder = 5;
    const zonaO = new T.Object3D(); og.add(zonaO); api.hitbox(0.3, 1.9, 0.1, [-0.86, 0, 0], og, zonaO); api.hitbox(1.9, 0.26, 0.1, [0, -0.86, 0], og, zonaO);
    api.part(zonaO, { name: 'Màng trong suốt', sci: 'Lớp vỏ bao quanh noãn bào', focus: false, onSelect: lit(onR, zona), text: 'Màng trong suốt là lớp vỏ bao quanh noãn bào và phôi ở những ngày đầu (OpenStax Anatomy and Physiology 2e, mục 28.\u20602). Tế bào cho nhân được đặt vào khe giữa lớp vỏ này và màng của noãn bào (Lee và Maalouf). Bề dày vẽ ở đây là minh hoạ.' });
    api.part(cyto, { name: 'Noãn bào', sci: 'Tế bào trứng chưa thụ tinh của cừu mặt đen', focus: false, onSelect: onR, text: 'Noãn bào là tế bào trứng chưa thụ tinh. Sau khi bị hút bỏ nhiễm sắc thể, nó không còn DNA trong nhân của chính nó; nhân của tế bào tuyến vú sẽ thay vào chỗ đó, còn tế bào chất và ti thể vẫn là của noãn bào. Tỉ lệ kích thước giữa noãn bào và tế bào cho nhân vẽ ở đây là minh hoạ.' });
    const PBP = V(0.5, 0.66, 0.18), pb = api.mesh(S, api.mat(C51.pb, { roughness: 0.5 }), PBP.toArray(), og); pb.scale.setScalar(0.1); pb.renderOrder = 4;
    const CHP = V(0.38, 0.5, 0.2), och = api.group(og, CHP.toArray()), ochM = api.mat(0x6D28D9, { roughness: 0.45, depthTest: false }); [[-0.04, 0.02, 0.3], [0.01, -0.02, -0.5], [0.05, 0.03, 0.9], [0, 0.05, 1.4]].forEach(q => { const m = np(api.mesh(new T.CapsuleGeometry(0.014, 0.07, 3, 6), ochM, [q[0], q[1], 0], och)); m.rotation.z = q[2]; m.renderOrder = 6; });
    const ochO = new T.Object3D(); og.add(ochO); const ochHit = api.hitbox(0.42, 0.42, 0.06, [0.44, 0.58, 0.45], og, ochO);
    api.part(ochO, { name: 'Nhiễm sắc thể của noãn bào và thể cực thứ nhất', sci: 'Phần bị hút bỏ', focus: false, onSelect: lit(onR, och, pb), text: 'Nhiễm sắc thể của noãn bào nằm ngay dưới thể cực thứ nhất. Người ta dùng một ống hút rất nhỏ hút thể cực cùng một ít tế bào chất ngay bên dưới, rồi có thể kiểm tra phần vừa hút bằng thuốc nhuộm DNA phát huỳnh quang (Campbell, 2002). Sau bước này noãn bào không còn DNA trong nhân của chính nó.' });
    const pip = np(api.mesh(new T.CylinderGeometry(0.1, 0.035, 2.6, 12, 1, true), api.mat(C51.pip, { opacity: 0.75, roughness: 0.2, side: T.DoubleSide }), null, root)); pip.geometry.translate(0, 1.3, 0); const PDIR = V(0.62, 0.72, 0.1).normalize(); pip.quaternion.setFromUnitVectors(V(0, 1, 0), PDIR); pip.renderOrder = 7;
    const EL = [-1, 1].map(s => { const m = np(api.mesh(new T.BoxGeometry(0.07, 1.1, 0.6), api.mat(0x475569, { roughness: 0.4 }), [OP.x + s * 1.22, OP.y, OP.z], root)); return m; });
    // ---- tấm nền tròn của hình phóng to: đứng sau noãn bào, che con cừu phía sau ----
    const bdM = api.mat(0xF0F9FF, { opacity: 0, roughness: 1, depthWrite: false, side: T.DoubleSide }), bd = np(api.mesh(new T.CircleGeometry(1.5, 64), bdM, [OP.x, OP.y, OP.z - 1.15], root)); bd.renderOrder = 0.5;
    const bdRM = api.mat(C51.lens, { opacity: 0, roughness: 0.6, depthWrite: false, side: T.DoubleSide }), bdR = np(api.mesh(new T.RingGeometry(1.5, 1.57, 64), bdRM, [OP.x, OP.y, OP.z - 1.145], root)); bdR.renderOrder = 0.6;
    // ---- phôi: tối đa 16 tế bào trong màng trong suốt ----
    const ec = cloud(api, og, 16, S, api.mat(C51.egg, { opacity: 0.8, roughness: 0.6, depthWrite: false })), en = cloud(api, og, 16, S, api.mat(C51.dnuc, { roughness: 0.45 })), EPOS = {}; ec.im.renderOrder = 1; en.im.renderOrder = 2;
    [2, 4, 8, 16].forEach(n => { const a = []; for (let i = 0; i < n; i++) { if (n === 2) a.push(V(i ? 0.36 : -0.36, 0, 0)); else { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996, R = n === 4 ? 0.4 : n === 8 ? 0.46 : 0.5; a.push(V(Math.cos(t) * r * R, y * R, Math.sin(t) * r * R)); } } EPOS[n] = a; });
    const ER = { 2: 0.4, 4: 0.34, 8: 0.27, 16: 0.215 };
    const embO = new T.Object3D(); og.add(embO); const embHit = api.hitbox(1.3, 1.3, 0.06, [0, 0, 0.5], og, embO);
    api.part(embO, { name: 'Phôi tái tạo', sci: 'Noãn bào đã nhận nhân của tế bào tuyến vú', focus: false, onSelect: lit(onR, ec.im, en.im, zona), rows: [['Nuôi', '6 ngày trong ống dẫn trứng cừu'], ['Tới giai đoạn', 'phôi dâu hoặc phôi nang']], text: 'Sau khi dung hợp, tế bào mới phân chia như một hợp tử. Mỗi tế bào của phôi mang một bản sao bộ nhiễm sắc thể của tế bào tuyến vú. Trong 277 cặp tế bào đã dung hợp, 247 được thu lại sau khi nuôi và 29 lớn tới phôi dâu hoặc phôi nang (Wilmut và cs., 1997). Số tế bào ở từng lúc trên hình là minh hoạ.' });

    // ---- dòng thời gian: u từ 0 tới 6 ----
    let u = 0, run = false, follow = true, lastSt = -1, lastLed = '', lastMsg = '', fr = 0, first = true, guess = '', tt = 0;
    const SEC = 5.6, UD = V(XA - 0.25, 0.62, -0.25), BEL = V(0.1, 0.7, -1.0), CEL = V(XC - 0.15, 0.78, -0.3), SUB = V(OP.x - 0.8, OP.y + 0.02, OP.z + 0.22), tmp = V(0, 0, 0), tip = V(0, 0, 0);
    const MSG = ['Lấy tế bào tuyến vú của cừu mặt trắng, nuôi cho tế bào nghỉ', 'Hút bỏ nhiễm sắc thể của noãn bào lấy từ cừu mặt đen', 'Đặt tế bào cho nhân sát noãn bào; xung điện làm chúng dung hợp', 'Phôi phân chia, nuôi 6 ngày tới phôi dâu hoặc phôi nang', 'Chuyển phôi vào cừu mặt đen khác; mang thai 148 ngày', 'Cừu con mặt trắng ra đời: giống cừu cho nhân'];
    const say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } };
    function pose() { const st = Math.min(5, Math.floor(u)), q = u >= 6 ? 1 : u - st, p = i => clamp(u - i);
      // tế bào trong đĩa nuôi
      const kd0 = sstep(0.55, 0.95, p(0)); for (let i = 0; i < 9; i++) dcs.sc[i] = 0.05 * kd0; dcs.sync();
      // tế bào cho nhân: từ cừu A tới đĩa (bước 1), từ đĩa tới khe dưới màng trong suốt (bước 3), rồi hoà vào noãn bào
      const a0 = sstep(0.08, 0.6, p(0)), a2 = sstep(0.02, 0.45, p(2)), fu = sstep(0.68, 1, p(2));
      if (u < 2) tmp.lerpVectors(UD, DP, a0); else tmp.lerpVectors(DP, SUB, a2); if (u < 2) tmp.y += Math.sin(a0 * Math.PI) * 1.1; else tmp.y += Math.sin(a2 * Math.PI) * 0.7;
      const dsc = u < 2 ? lerp(0.35, 1, a0) : 1; dc.position.copy(tmp); dc.scale.setScalar(dsc * (1 - fu)); dc.visible = u > 0.06 && u < 3 && fu < 0.98;
      dcNuc.visible = u > 0.06 && u < 3.14; dcNuc.position.copy(tmp).lerp(OP, fu); dcNuc.scale.setScalar(0.075 * dsc * lerp(1, 1.5, fu));
      // noãn bào: lấy từ cừu B, phóng to; sau khi thành phôi thì chuyển sang cừu C
      const b1 = sstep(0, 0.4, p(1)), c4 = sstep(0.05, 0.55, p(4)); og.visible = u >= 1 && c4 < 0.99;
      if (u < 4) { og.position.lerpVectors(BEL, OP, b1); og.position.y += Math.sin(b1 * Math.PI) * 0.8; og.scale.setScalar(lerp(0.12, 1, b1)); } else { og.position.lerpVectors(OP, CEL, c4); og.position.y += Math.sin(c4 * Math.PI) * 1.2; og.scale.setScalar(lerp(1, 0.1, c4)); }
      // ống hút: tới thể cực, hút thể cực và nhiễm sắc thể, rút ra
      const pin = sstep(0.42, 0.62, p(1)), pout = sstep(0.68, 0.96, p(1)), gone = u >= 2 || pout > 0.98; pip.visible = u >= 1.4 && u < 2 && pout < 0.995;
      tip.copy(OP).add(PBP).addScaledVector(PDIR, lerp(1.6, 0.06, pin) + pout * 2.4); pip.position.copy(tip);
      pb.visible = och.visible = !gone; ochHit.visible = !gone && b1 > 0.9; if (!gone) { pb.position.copy(PBP).addScaledVector(PDIR, pout * 2.4); och.position.copy(CHP).addScaledVector(PDIR, pout * 2.5); }
      // điện cực và tia lửa
      const sparkOn = st === 2 && q > 0.47 && q < 0.7, fl = sparkOn && Math.sin(tt * 38) > 0; EL.forEach(m => { m.visible = st === 2 && q > 0.4 && q < 0.8; m.material.color.setHex(fl ? C51.spark : 0x475569); });
      // phôi
      const n = u < 3.16 ? 1 : u < 3.36 ? 2 : u < 3.56 ? 4 : u < 3.76 ? 8 : 16; cyto.visible = n === 1; embHit.visible = u >= 3 && u < 4.5;
      for (let i = 0; i < 16; i++) { const on = n > 1 && i < n; if (on) { ec.pos[i].copy(EPOS[n][i]); en.pos[i].copy(EPOS[n][i]); } ec.sc[i] = on ? ER[n] : 0.0001; en.sc[i] = on ? ER[n] * 0.36 : 0.0001; } ec.sync(); en.sync();
      // tấm nền của hình phóng to: hiện khi noãn bào đã ra tới chỗ, tắt khi phôi được chuyển đi
      const kb = sstep(0.25, 0.42, p(1)) * (1 - sstep(0.02, 0.2, p(4))); bd.visible = bdR.visible = kb > 0.01; bdM.opacity = 0.96 * kb; bdRM.opacity = kb;
      // Dolly
      const k5 = sstep(0, 0.4, p(5)); dolly.g.visible = u >= 5 && k5 > 0.02; dolly.g.scale.setScalar(0.5 * Math.max(0.02, k5));
      return { st, q, n, fu, kb };
    }
    // ---- bảng bên ----
    api.section('Sáu bước');
    const stop = () => { run = false; btnRun.textContent = '▶ Chạy các bước'; };
    const btnRun = api.button('▶ Chạy các bước', b => { if (u >= 6) u = 0; run = !run; b.textContent = run ? '⏸ Tạm dừng' : '▶ Chạy các bước'; first = false; });
    const sl = api.slider({ label: 'Tua', min: 0, max: 100, step: 0.5, value: 0, unit: '%', lazy: true, onInput: v => { u = v / 100 * 6; stop(); first = false; } });
    const chS = api.choices({ label: 'Nhảy tới bước', items: [1, 2, 3, 4, 5, 6].map(i => ({ t: String(i), v: i - 1 })), value: 0, onPick: v => { u = v + 0.97; stop(); first = false; } });
    api.choices({ label: 'Máy quay', items: [{ t: 'Đi theo từng bước', v: 'f' }, { t: 'Xem toàn cảnh', v: 'a' }], value: 'f', onPick: v => { follow = v === 'f'; if (follow) { const w = VW[Math.min(5, Math.floor(u))]; api.flyTo(w[0], w[1], 0.8); } else api.flyTo(VALL[0], VALL[1], 0.9); } });
    api.choices({ label: 'Em đoán: cừu con sẽ có mặt màu gì?', items: [{ t: 'Trắng', v: 'w' }, { t: 'Đen', v: 'b' }, { t: 'Nửa trắng nửa đen', v: 'm' }], value: '', onPick: v => { guess = v; } });
    const led = api.note('');
    api.note('<b>So với cà rốt.</b> Ở cà rốt, cả tế bào sinh dưỡng được nuôi trong môi trường thích hợp rồi tự phân chia thành phôi, thành cây. Ở thí nghiệm tạo Dolly, người ta chỉ dùng <b>nhân</b> của tế bào sinh dưỡng: nhân được đưa vào một noãn bào đã bỏ nhiễm sắc thể, và phôi phải lớn lên trong tử cung của một cừu mang thai hộ. Cả hai đều cho thấy nhân của một tế bào đã biệt hoá vẫn giữ đủ thông tin di truyền để tạo ra cả cơ thể.');
    api.note('<b>Hiệu suất rất thấp.</b> Từ 277 cặp tế bào dung hợp chỉ có 1 cừu con ra đời, tức khoảng 0,4% (số em tính từ bảng của Wilmut và cs., 1997). Theo Campbell (2002), phần lớn nghiên cứu chuyển nhân báo 0,5–5% số phôi phát triển tới lúc sinh.');
    api.note(tx('<b>Cách dùng.</b> Chọn câu trả lời ở ô «Em đoán», rồi bấm «Chạy các bước» hoặc kéo thanh «Tua». Chạm vào từng con cừu, noãn bào, tế bào cho nhân để đọc chú thích. Bấm «Số liệu» để xem bảng so sánh với cà rốt.', '<b>Cách dùng.</b> Chọn ở ô «Em đoán», rồi bấm «Chạy các bước». Bấm «Số liệu» để xem bảng so sánh.'));
    api.note('⚠️ <b>Phần minh hoạ.</b> Hình dựng không theo tỉ lệ: tế bào vẽ to gấp rất nhiều lần so với con cừu. Hình dạng con cừu (chỉ màu mặt theo nguồn), bề dày màng trong suốt, số tế bào của phôi ở từng lúc, hình ống hút và điện cực là minh hoạ. Bài báo năm 1997 không tả cách bỏ nhiễm sắc thể của noãn bào và cách đặt tế bào cho nhân; hai bước này vẽ theo Campbell (2002) và chương của Lee và Maalouf. Mô hình không vẽ con cừu được dùng để nuôi tạm phôi 6 ngày trong ống dẫn trứng.');
    K.legend(api, [[C51.face1, 'mặt trắng: Finn Dorset'], [C51.face2, 'mặt đen: Scottish Blackface'], [C51.don, 'tế bào tuyến vú'], [C51.dnuc, 'nhân của tế bào cho nhân'], [C51.egg, 'tế bào chất của noãn bào'], [C51.zona, 'màng trong suốt'], [C51.pb, 'thể cực thứ nhất'], [0x6D28D9, 'nhiễm sắc thể của noãn bào']]);
    K.source(api, 'Các bước, giống cừu, con số 277 → 247 → 29 → 13 → 1 → 1, 148 ngày, 6,6 kg: Wilmut I, Schnieke AE, McWhir J, Kind AJ, Campbell KHS (1997), Nature 385:810–813, doi:10.1038/385810a0 (đọc một bản chép lại toàn văn qua bản tóm tắt tự động). Màu mặt, ngày sinh 5/7/1996: trang «The Life of Dolly» của Đại học Edinburgh. DNA ti thể: Evans MJ và cs. (1999), Nat Genet 23:90–93, doi:10.1038/12696 (theo PubMed, tóm tắt). Cho tế bào nghỉ: Campbell KHS và cs. (1996), Nature 380:64–66, doi:10.1038/380064a0 (theo PubMed, tóm tắt). Cách bỏ nhiễm sắc thể, hiệu suất 0,5–5%: Campbell KHS (2002), J Anat 200:267–275, doi:10.1046/j.1469-7580.2002.00035.x. Cách đặt tế bào và dung hợp: chương «Nuclear Transfer in Ruminants» của Lee và Maalouf (kho của Đại học Nottingham).');
    api.data(() => ({ title: 'Nuôi cấy mô cà rốt và chuyển nhân tạo cừu Dolly', sub: 'Cà rốt: Calabuig-Serna và cs. (2023) · Dolly: Wilmut và cs. (1997) · 0,4% là số em tính', table: { head: ['', 'Cà rốt (phôi soma)', 'Cừu Dolly (chuyển nhân)'],
      rows: [['Bắt đầu từ', 'đoạn trụ dưới lá mầm của cây mầm', 'tế bào tuyến vú của cừu Finn Dorset 6 tuổi'], ['Cái được dùng', 'cả tế bào sinh dưỡng', 'chỉ nhân của tế bào sinh dưỡng'], ['Cần thêm', 'môi trường có 2,4-D, sau đó bỏ 2,4-D', 'noãn bào đã bỏ nhiễm sắc thể (cừu Scottish Blackface), xung điện'],
        ['Phôi lớn lên ở', 'trong môi trường nuôi', '6 ngày trong ống dẫn trứng cừu, rồi trong tử cung cừu mang thai hộ'], ['Thời gian', 'ít nhất 40 ngày tạo mô sẹo, 7 ngày trong dịch lỏng còn 2,4-D, 3 tuần trong MS2% lỏng tới phôi có lá mầm', 'mang thai 148 ngày'], ['Kết quả', 'nhiều phôi, nhiều cây con từ một mẫu cấy', '277 cặp dung hợp → 29 phôi → 13 cừu nhận → 1 cừu con (khoảng 0,4%)'], ['Cơ thể mới giống', 'cây cho mẫu cấy', 'cừu cho nhân (DNA ti thể thì từ noãn bào)']] } }));
    // ---- nhãn ----
    const lShA = api.label(tx('Cừu cho nhân (mặt trắng)', 'Cừu cho nhân'), [0.2, 1.75, 0], { parent: shA.g, off: [0, 0.6, 0], color: '#334155' }); const lShB = api.label(tx('Cừu cho noãn bào (mặt đen)', 'Cừu cho trứng'), [0.2, 1.75, 0], { parent: shB.g, off: [0, 0.6, 0], color: '#334155' }), lBd = api.label('Hình phóng to', [OP.x - 1.06, OP.y + 1.06, OP.z - 1.1], { parent: root, off: [-0.3, 0.2, 0], color: '#0369A1' }); lBd.show(false);
    const lShC = api.label(tx('Cừu mang thai hộ (mặt đen)', 'Cừu mang thai hộ'), [0.2, 1.75, 0], { parent: shC.g, off: [0, 0.6, 0], color: '#334155' }); const lDo = api.label('Dolly', [0.2, 1.75, 0], { parent: dolly.g, off: [0, 0.4, 0], color: '#BE123C' });
    const lZo = api.label('Màng trong suốt', [-0.66, -0.66, 0], { parent: og, off: [-0.75, -0.5, 0], color: '#1D4ED8', lead: true }), lPb = api.label('Thể cực thứ nhất', pb, { off: [-0.5, 0.62, 0], color: '#6D28D9', lead: true }), lOc = api.label(tx('Nhiễm sắc thể của noãn bào', 'NST của noãn bào'), och, { off: [1.35, 0.1, 0], color: '#6D28D9', lead: true });
    const lDc = api.label('Tế bào cho nhân', dc, { off: [-0.9, 0.7, 0], color: '#BE123C', lead: true }), lPi = api.label('Ống hút', [0, 0.62, 0], { parent: pip, off: [0.85, 0.12, 0], color: '#475569', lead: true }), lEl = api.label('Điện cực', EL[1], { off: [0.7, 0.75, 0], color: '#475569', lead: true }), lEm = api.label('Phôi', [0, 0.8, 0], { parent: og, off: [1.0, 0.32, 0], color: '#92400E', lead: true });
    const vis = { b: true, d: false }; safeLabels(api, [{ l: lShA, p: V(XA + 0.2, 2.35, -0.7) }, { l: lShB, p: V(0.2, 2.35, -1.4), on: () => vis.b }, { l: lShC, p: V(XC + 0.2, 2.35, -0.7) }, { l: lDo, p: V(XC + 2.4, 1.28, 0.5), on: () => vis.d },
      // nhãn bám theo vật đang chuyển động: ra khỏi khung nhìn thì tạm ẩn (không để nhãn bị cắt ở mép); nhãn «Tế bào cho nhân» được lật sang bên kia khi chạm mép
      { l: lBd, on: () => vis.bd }, { l: lZo, on: () => vis.zo }, { l: lPb, on: () => vis.pb }, { l: lOc, on: () => vis.oc }, { l: lDc, on: () => vis.dc, flip: true }, { l: lPi, on: () => vis.pi }, { l: lEl, on: () => vis.el }, { l: lEm, on: () => vis.em }]);

    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++; tt += dt;
      if (run) { u += dt / SEC; if (u >= 6) { u = 6; stop(); btnRun.textContent = '▶ Chạy lại từ đầu'; NL.audio.play('success'); } }
      const s = pose(), st = s.st, q = s.q;
      if (follow && st !== lastSt) { if (lastSt !== -1) api.flyTo(VW[st][0], VW[st][1], 0.9); lastSt = st; }
      say(first && u === 0 ? 'Bấm «Chạy các bước»' : u >= 6 ? 'Dolly mặt trắng: bộ gene trong nhân là của cừu cho nhân' : st === 3 && s.n > 1 ? 'Phôi có ' + s.n + ' tế bào · nuôi 6 ngày tới phôi dâu hoặc phôi nang' : st === 3 ? 'Tế bào mới bắt đầu phân chia như một hợp tử' : MSG[st]);
      const inO = og.visible && u >= 1.4 && u < 4.05; vis.zo = inO; vis.pb = pb.visible && inO && u < 1.68; vis.oc = och.visible && inO && u < 1.68; vis.dc = dc.visible && (st === 0 ? q > 0.6 : st === 2 ? q < 0.66 : st === 1); vis.pi = pip.visible && u > 1.5; vis.el = EL[0].visible; vis.em = u >= 3.2 && u < 4.05; vis.d = dolly.g.visible && u > 5.35; vis.b = s.kb < 0.5; vis.bd = s.kb > 0.6;
      if (fr % 3 === 0) sl.set(Math.round(u / 6 * 200) / 2, true);
      if (fr % 10 === 0 && chS.value !== st) chS.set(st, true);
      if (fr % 6 === 0) { const F = [[277, 'cặp tế bào dung hợp', 2.7], [247, 'thu lại sau khi nuôi', 3.3], [29, 'phôi dâu hoặc phôi nang', 3.8], [13, 'cừu nhận phôi', 4.4], [1, 'cừu mang thai', 4.8], [1, 'cừu con ra đời', 5.3]];
        let h = `<b>Bước ${st + 1}: ${STD51[st]}</b><div style="margin-top:5px">` + F.map(f => u >= f[2] ? barRow(f[1], String(f[0]), Math.max(0.012, f[0] / 277), '#DB2777') : '').join('') + '</div>';
        if (u >= 5.4) h += `<div style="margin-top:6px;padding:5px 8px;border-radius:8px;background:${guess === 'w' ? '#DCFCE7;color:#14532D' : '#FEF3C7;color:#78350F'};font-weight:800">${guess === 'w' ? 'Em đoán đúng: Dolly mặt trắng.' : guess ? 'Dolly mặt trắng, khác với điều em đoán.' : 'Dolly mặt trắng.'} Nhân của tế bào tuyến vú quyết định màu mặt, không phải cừu mang thai hộ.</div>`;
        h += '<div style="margin-top:6px">' + stepList('Sáu bước', STD51, st, '#FCE7F3', '#831843') + '</div>';
        if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
    pose();
  }
  reg('TBM51', { title: 'Tính toàn năng và các giai đoạn của công nghệ tế bào', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng',
    tabs: [{ t: 'Từ mẩu mô tới cây', v: 'carrot' }, { t: 'Một tế bào, đủ bộ gene', v: 'cell' }, { t: 'So với cừu Dolly', v: 'dolly' }],
    build(api, tab) { if (tab === 'cell') tbm51cell(api); else if (tab === 'dolly') tbm51dolly(api); else tbm51carrot(api); } });

  // =====================================================================================================
  // TBM52 · 5.2 Tế bào gốc và sự biệt hoá
  // Vật thật: (1) phôi người từ hợp tử tới phôi nang (khối tế bào bên trong, dưỡng bào, khoang phôi nang); (2) cây phả hệ tế bào máu trong tuỷ đỏ xương, các tế bào vẽ theo đường kính thật;
  //   (3) bảng công tắc gene của bốn loại tế bào và đường tạo tế bào gốc vạn năng cảm ứng (iPS) từ nguyên bào sợi.
  // Nguồn đã đọc (ghi trong sổ nguồn Khu 5):
  //   · OpenStax Anatomy and Physiology 2e, mục 28.2 (bản tóm tắt tự động): hợp tử chia 5–6 lần, tổng thể tích không tăng; khoảng ngày 3 khối 16 tế bào tới tử cung (phôi dâu); khoảng 100 tế bào thì thành phôi nang có khoang chứa dịch;
  //     khối tế bào bên trong thành phôi; dưỡng bào thành túi đệm và phần thai của nhau thai; dưỡng bào tiết enzyme phá màng trong suốt; cuối tuần 1 bám vào thành tử cung. Mục này gọi tế bào của khối bên trong là «toàn năng».
  //   · OpenStax Anatomy and Physiology, mục 3.6 (bản tóm tắt tự động): định nghĩa toàn năng, vạn năng, đa năng; mọi tế bào cùng DNA, yếu tố phiên mã là công tắc; tế bào gốc phôi, tế bào gốc trưởng thành, iPS.
  //   · NIH «Stem Cell Basics»; Embryo Project Encyclopedia, bài «Stem Cells» (Ke Wu, 2010): khối tế bào bên trong là vạn năng; tế bào gốc phôi người (1998) lấy từ khối này; iPS (2006), mất vài tuần; ví dụ cơ tim, máu, thần kinh.
  //   · OpenStax Anatomy and Physiology, mục 18.2, 18.3, 18.4 (bản tóm tắt tự động): cây tế bào máu, yếu tố tăng trưởng tạo máu, đường kính, hình dạng nhân, hạt, tỉ lệ từng loại bạch cầu, tiểu cầu, tế bào nhân khổng lồ.
  //   · OpenStax Biology 2e, trang mở đầu chương 16: cùng DNA, khác bộ gene được biểu hiện; ngoại lệ: hồng cầu chín không còn DNA, một số tế bào miễn dịch sắp xếp lại DNA.
  //   · Takahashi & Yamanaka 2006, doi:10.1016/j.cell.2006.07.024; Takahashi và cs. 2007, doi:10.1016/j.cell.2007.11.019 (tóm tắt, theo PubMed): bốn yếu tố Oct3/4, Sox2, Klf4, c-Myc; nguyên bào sợi chuột, rồi nguyên bào sợi da người trưởng thành.
  // Minh hoạ (có ghi rõ trong mô hình): kích thước phôi và từng tế bào phôi; số tế bào giữa 16 và khoảng 100; cách chia khoảng 100 tế bào thành dưỡng bào và khối bên trong; đường kính tế bào gốc và các tế bào non của tuỷ;
  //   bề dày hồng cầu; số hạt, số thuỳ vẽ; bảng công tắc gene (suy ra từ sản phẩm đặc trưng của từng loại tế bào, nguồn đã đọc không liệt kê từng gene).
  // =====================================================================================================
  const C52 = { zona: 0x93C5FD, cellE: 0xFCD9A0, icm: 0x8B5CF6, tro: 0x14B8A6, cav: 0xBAE6FD, es: 0xA78BFA, hsc: 0xF59E0B, mye: 0xFB923C, lym: 0x22D3EE, blast: 0xFDA4AF, rbc: 0xDC2626, plt: 0xCA8A04, cyt: 0xFCE7F3, cytB: 0xDBEAFE, nuc: 0x6D28D9, gN: 0xC4B5FD, gE: 0xF97316, gB: 0x1E3A8A,
    mega: 0xFBCFE8, path: 0x94A3B8, hot: 0xE11D48, on: 0xFACC15, off: 0x64748B, dna: 0x38BDF8, fib: 0xFDBA74, f1: 0xEF4444, f2: 0x22C55E, f3: 0x3B82F6, f4: 0xA855F7 };
  const STE52 = ['Hợp tử', '2 tế bào', '4 tế bào', '8 tế bào', 'Phôi dâu (16 tế bào)', 'Phôi nang (khoảng 100 tế bào)'];

  // ---------------------------------------------------------------------------------------------------
  // tab 1: từ hợp tử tới phôi nang
  // ---------------------------------------------------------------------------------------------------
  function tbm52embryo(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(5201), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z), np = m => { m.userData.noPick = true; return m; };
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api), S = new T.SphereGeometry(1, 22, 16), RZ = 2.02;
    const V0 = [V(1.3, 1.5, sm ? 10.4 : 9.4), V(0, 0, 0)], V1 = [V(3.0, 1.9, sm ? 13.4 : 12.2), V(2.3, -0.5, 0)];
    api.view({ pos: V0[0].toArray(), target: V0[1].toArray(), min: 3, max: 40 }); api.homeView(true);
    // ---- màng trong suốt ----
    const zonaM = api.mat(C52.zona, { opacity: 0.26, roughness: 0.2, depthWrite: false }), zona = np(api.mesh(S, zonaM, null, root)); zona.scale.setScalar(RZ); zona.renderOrder = 6;
    const zonaO = new T.Object3D(); root.add(zonaO); const zHit = [api.hitbox(0.34, 4.1, 0.1, [-RZ + 0.1, 0, 0], root, zonaO), api.hitbox(4.1, 0.34, 0.1, [0, -RZ + 0.1, 0], root, zonaO)];
    api.part(zonaO, { name: 'Màng trong suốt', sci: 'Lớp vỏ bao quanh trứng và phôi những ngày đầu', focus: false, onSelect: lit(onR, zona), text: 'Trong thời gian phân cắt, phôi vẫn nằm trong màng trong suốt và tổng thể tích của phôi không tăng: tế bào chia đôi thì mỗi tế bào con nhỏ đi. Khi đã thành phôi nang, lớp dưỡng bào tiết enzyme phá màng này và phôi thoát ra, rồi mới bám được vào thành tử cung (OpenStax Anatomy and Physiology 2e, mục 28.\u20602).' });
    // ---- các tế bào của giai đoạn phân cắt: 1, 2, 4, 8, 16, 32 ----
    const NS = [1, 2, 4, 8, 16, 32], RD = [1.72, 0.96, 0.86, 0.72, 0.56, 0.43], POS = NS.map((n, k) => { const a = []; for (let i = 0; i < n; i++) { if (n === 1) a.push(V(0, 0, 0)); else if (n === 2) a.push(V(i ? 0.88 : -0.88, 0, 0)); else { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996 + k, R = 1.86 - RD[k]; a.push(V(Math.cos(t) * r * R, y * R, Math.sin(t) * r * R)); } } return a; });
    // mỗi tế bào con xuất phát từ chỗ của tế bào mẹ gần nó nhất (mỗi tế bào mẹ cho đúng 2 tế bào con)
    const PAR = NS.map((n, k) => { if (!k) return [0]; const P = POS[k - 1], left = P.map(() => 2), out = new Array(n).fill(-1), pr = []; for (let j = 0; j < n; j++) for (let i = 0; i < P.length; i++) pr.push([POS[k][j].distanceTo(P[i]), j, i]); pr.sort((a, b) => a[0] - b[0]); pr.forEach(q => { if (out[q[1]] < 0 && left[q[2]] > 0) { out[q[1]] = q[2]; left[q[2]]--; } }); return out; });
    const cellM = api.mat(C52.cellE, { roughness: 0.6 }), cells = cloud(api, root, 32, S, cellM), cellO = new T.Object3D(); root.add(cellO); const cellHit = api.hitbox(3.5, 3.5, 0.1, [0, 0, 0.2], root, cellO);
    api.part(cellO, { name: 'Tế bào của phôi đang phân cắt', sci: 'Sinh ra từ hợp tử nhờ nguyên phân', focus: false, onSelect: lit(onR, cells.im), rows: [['Hợp tử', 'toàn năng: tạo được mọi tế bào của cơ thể'], ['Trên đường xuống vòi trứng', 'chia nhanh 5–6 lần']],
      text: 'Hợp tử là trứng đã thụ tinh. Theo OpenStax Anatomy and Physiology (mục 3.\u20606), những tế bào sinh ra từ các lần chia đầu tiên của hợp tử còn toàn năng: mỗi tế bào còn tạo được mọi loại tế bào cần cho cả cơ thể phát triển. Nguồn đã đọc không nói rõ tính toàn năng giữ được tới lần chia thứ mấy. Kích thước vẽ ở đây là minh hoạ.' });
    // ---- phôi nang: dưỡng bào (dẹt, xếp thành vỏ), khối tế bào bên trong, khoang chứa dịch ----
    const NT = 84, troG = new T.SphereGeometry(1, 12, 8), troM = api.mat(C52.tro, { roughness: 0.55 }), tro = new T.InstancedMesh(troG, troM, NT), TP = [], o3 = new T.Object3D(), ZA = V(0, 0, 1); tro.userData.noPick = true; tro.frustumCulled = false; root.add(tro);
    for (let i = 0; i < NT; i++) { const y = 1 - (i + 0.5) / NT * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996; TP.push(V(Math.cos(t) * r, y, Math.sin(t) * r)); }
    const ICMC = V(0.62, 0.78, 0.05).normalize().multiplyScalar(1.0), NI = 18, icm = cloud(api, root, NI, S, api.mat(C52.icm, { roughness: 0.5 })), IP = [], ESP = [];
    for (let i = 0; i < NI; i++) { let p; do { p = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); } while (p.lengthSq() > 1); IP.push(p.multiplyScalar(0.42).add(ICMC)); const a = i * 2.39996, rr = Math.sqrt((i + 0.5) / NI) * 0.72; ESP.push(V(4.7 + Math.cos(a) * rr, -1.72, Math.sin(a) * rr)); }
    const cavM = api.mat(C52.cav, { opacity: 0.32, roughness: 0.2, depthWrite: false }), cav = api.mesh(S, cavM, null, root); cav.scale.setScalar(1.56); cav.renderOrder = 2;
    api.part(cav, { name: 'Khoang phôi nang', sci: 'Khoang chứa dịch bên trong phôi nang', focus: false, onSelect: onR, text: 'Khi phôi có khoảng 100 tế bào, các tế bào tiết dịch và xếp lại quanh một khoang chứa dịch. Từ lúc đó phôi được gọi là phôi nang (OpenStax Anatomy and Physiology 2e, mục 28.\u20602).' });
    const troO = new T.Object3D(); root.add(troO); const troHitF = api.hitbox(3.7, 3.7, 0.1, [0, 0, 1.9], root, troO), troHitB = api.hitbox(3.9, 3.9, 0.1, [0, 0, -0.3], root, troO);
    api.part(troO, { name: 'Dưỡng bào', sci: 'Lớp tế bào ngoài của phôi nang', focus: false, onSelect: lit(onR, tro), rows: [['Về sau thành', 'túi đệm và phần thai của nhau thai'], ['Không thành', 'cơ thể của em bé']], text: 'Lớp tế bào ngoài của phôi nang gọi là dưỡng bào (lá nuôi). Nó không tạo nên cơ thể phôi mà tạo các cấu trúc nuôi phôi. Dưỡng bào còn tiết enzyme phá màng trong suốt để phôi thoát ra trước khi làm tổ (OpenStax Anatomy and Physiology 2e, mục 28.\u20602). Số tế bào vẽ ở đây là minh hoạ.' });
    const icmO = new T.Object3D(); root.add(icmO); const icmHit = api.hitbox(1.35, 1.35, 0.1, [ICMC.x, ICMC.y, 1.45], root, icmO);
    api.part(icmO, { name: 'Khối tế bào bên trong', sci: 'Sẽ phát triển thành phôi', focus: false, onSelect: lit(onL, icm.im), rows: [['Tiềm năng', 'vạn năng: thành được mọi loại tế bào của cơ thể'], ['Không tự thành', 'cả cơ thể, vì không tạo mô ngoài phôi như nhau thai']],
      text: 'Hai cách gọi ở hai nguồn: Embryo Project Encyclopedia (Ke Wu, 2010) và OpenStax Anatomy and Physiology (mục 3.\u20606) gọi các tế bào kiểu này là vạn năng; OpenStax Anatomy and Physiology 2e (mục 28.\u20602) lại gọi là toàn năng. Mô hình dùng chữ «vạn năng». Tế bào gốc phôi người, được tạo ra lần đầu năm 1998, lấy từ chính khối tế bào này của phôi trước khi làm tổ (NIH, Stem Cell Basics).' });
    // ---- đĩa nuôi tế bào gốc phôi ----
    const dE = dish51(api, root, 1.0, { col: 0xFBCFE8, op: 0.55, h: 0.1 }); dE.g.position.set(4.7, -1.9, 0); const esO = new T.Object3D(); root.add(esO); const esHit = api.hitbox(1.9, 0.5, 1.9, [4.7, -1.65, 0], root, esO);
    api.part(esO, { name: 'Tế bào gốc phôi', sci: 'Nuôi từ khối tế bào bên trong của phôi nang', focus: false, onSelect: lit(onL, icm.im, dE.g), rows: [['Tiềm năng', 'vạn năng'], ['Ví dụ tế bào tạo được', 'cơ tim, máu, thần kinh (NIH)']], text: 'Nuôi trong đĩa, các tế bào này tự làm mới và vẫn giữ tính vạn năng. Việc lấy chúng phải dùng tới phôi người nên có vấn đề đạo đức và pháp lí; mô ghép từ chúng cũng có thể bị cơ thể người nhận thải (OpenStax Anatomy and Physiology, mục 3.\u20606). Hình cụm tế bào trong đĩa là minh hoạ.' });

    // ---- dòng thời gian: u từ 0 tới 6 ----
    let u = 0, run = false, cut = false, take = 0, taking = false, lastLed = '', lastMsg = '', fr = 0, first = true, ck = 0;
    const SEC = 4.2, say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } }, tmp = V(0, 0, 0);
    const MSG = ['Hợp tử: một tế bào, toàn năng', 'Lần phân cắt đầu: 2 tế bào, mỗi tế bào nhỏ đi', '4 tế bào: phôi vẫn nằm gọn trong màng trong suốt', '8 tế bào: tổng thể tích của phôi không tăng', 'Khoảng ngày 3: phôi dâu 16 tế bào tới tử cung', 'Khoảng 100 tế bào: phôi nang có khoang chứa dịch'];
    function pose() { const st = Math.min(5, Math.floor(u)), q = u >= 6 ? 1 : u - st, d = st > 0 ? sstep(0, 0.42, q) : 1, bl = st === 5 ? sstep(0.45, 0.9, q) : 0, hatch = st === 5 ? sstep(0.88, 1, q) : 0, n = NS[st], ecut = sstep(0, 1, ck);
      for (let i = 0; i < 32; i++) { if (i < n && bl < 0.99) { const a = st > 0 ? POS[st - 1][PAR[st][i]] : POS[0][0]; cells.pos[i].lerpVectors(a, POS[st][i], d); cells.sc[i] = lerp(st > 0 ? RD[st - 1] * 0.8 : RD[0], RD[st], d) * (1 - bl); } else cells.sc[i] = 0.0001; } cells.sync(); cellHit.visible = bl < 0.5;
      for (let i = 0; i < NT; i++) { const p = TP[i], hide = p.z > 0.12 ? ecut : 0, k = bl * (1 - hide); o3.position.copy(p).multiplyScalar(1.74); o3.quaternion.setFromUnitVectors(ZA, p); o3.scale.set(0.37 * k + 0.0001, 0.37 * k + 0.0001, 0.13 * k + 0.0001); o3.updateMatrix(); tro.setMatrixAt(i, o3.matrix); } tro.instanceMatrix.needsUpdate = true; tro.visible = bl > 0.01;
      const tk = sstep(0, 1, take); for (let i = 0; i < NI; i++) { icm.pos[i].lerpVectors(IP[i], ESP[i], sstep(i / NI * 0.4, 0.6 + i / NI * 0.4, tk)); icm.pos[i].y += Math.sin(Math.min(1, tk * 1.2) * Math.PI) * 1.6 * (tk > 0 && tk < 1 ? 1 : 0); icm.sc[i] = bl > 0.01 ? lerp(0.25, 0.22, tk) * bl : 0.0001; } icm.sync();
      cav.visible = bl > 0.02; cavM.opacity = 0.32 * bl; zonaM.opacity = 0.26 * (1 - 0.85 * hatch); zHit.forEach(h => { h.visible = hatch < 0.5; });
      troHitF.visible = bl > 0.5 && ecut < 0.5; troHitB.visible = bl > 0.5 && ecut >= 0.5; icmHit.visible = bl > 0.5 && ecut >= 0.5 && take < 0.3; dE.g.visible = esHit.visible = take > 0.01 || taking;
      return { st, q, n, bl, hatch }; }
    // ---- bảng bên ----
    api.section('Bảy ngày đầu');
    const stop = () => { run = false; btnRun.textContent = '▶ Chạy phân cắt'; };
    const btnRun = api.button('▶ Chạy phân cắt', b => { if (u >= 6) { u = 0; take = 0; taking = false; } run = !run; b.textContent = run ? '⏸ Tạm dừng' : '▶ Chạy phân cắt'; first = false; });
    const sl = api.slider({ label: 'Tua', min: 0, max: 100, step: 0.5, value: 0, unit: '%', lazy: true, onInput: v => { u = v / 100 * 6; stop(); first = false; if (u < 5.9) { take = 0; taking = false; } } });
    const chS = api.choices({ label: 'Nhảy tới', items: [{ t: 'Hợp tử', v: 0 }, { t: '2', v: 1 }, { t: '4', v: 2 }, { t: '8', v: 3 }, { t: 'Phôi dâu', v: 4 }, { t: 'Phôi nang', v: 5 }], value: 0, onPick: v => { u = v === 5 ? 6 : v + 0.7; stop(); first = false; if (v < 5) { take = 0; taking = false; } } });
    const tgCut = api.toggle({ label: 'Cắt đôi phôi nang để nhìn vào trong', value: false, onChange: v => { cut = v; if (v && u < 5.9) { u = 6; stop(); } first = false; } });
    const btnT = api.button('🧫 Lấy khối tế bào bên trong ra nuôi', () => { if (u < 5.9) { u = 6; stop(); } cut = true; tgCut.set(true, true); taking = true; first = false; api.flyTo(V1[0], V1[1], 1.0); });
    const led = api.note('');
    api.note(tx('<b>Cách dùng.</b> Bấm «Chạy phân cắt» hoặc kéo thanh «Tua». Tới phôi nang, bật «Cắt đôi» để thấy khối tế bào bên trong và khoang chứa dịch, rồi bấm «Lấy khối tế bào bên trong ra nuôi». Chạm vào từng phần để đọc chú thích.', '<b>Cách dùng.</b> Bấm «Chạy phân cắt». Tới phôi nang, bật «Cắt đôi», rồi bấm «Lấy khối tế bào bên trong ra nuôi».'));
    api.note('<b>Ba mức tiềm năng.</b> <b>Toàn năng</b>: tạo được mọi tế bào cần cho cả cơ thể phát triển (hợp tử và các tế bào của những lần chia đầu). <b>Vạn năng</b>: thành được mọi loại mô của cơ thể nhưng không tự thành cả cơ thể (khối tế bào bên trong, tế bào gốc phôi). <b>Đa năng</b>: thành được vài loại tế bào trong một hoặc vài dòng, ví dụ tế bào gốc tạo máu ở tab bên (OpenStax Anatomy and Physiology, mục 3.\u20606).');
    api.note('⚠️ <b>Phần minh hoạ.</b> Hình dựng không theo tỉ lệ; nguồn đã đọc không cho kích thước phôi. Số tế bào ở lúc chuyển từ phôi dâu sang phôi nang (32), cách chia khoảng 100 tế bào thành 84 dưỡng bào và 18 tế bào của khối bên trong, hình dạng từng tế bào là minh hoạ. Nguồn chỉ cho ba mốc thời gian: khoảng ngày 3 (16 tế bào tới tử cung), vài ngày sau (khoảng 100 tế bào), cuối tuần 1 (bám vào thành tử cung).');
    K.legend(api, [[C52.cellE, 'tế bào của phôi đang phân cắt'], [C52.zona, 'màng trong suốt'], [C52.tro, 'dưỡng bào'], [C52.icm, 'khối tế bào bên trong (vạn năng)'], [C52.cav, 'khoang phôi nang']]);
    K.source(api, 'Phân cắt, phôi dâu, phôi nang, dưỡng bào, màng trong suốt, các mốc ngày: OpenStax Anatomy and Physiology 2e, mục 28.\u20602 (bản tóm tắt tự động). Toàn năng, vạn năng, đa năng; tế bào gốc phôi: OpenStax Anatomy and Physiology, mục 3.\u20606 (bản tóm tắt tự động). Khối tế bào bên trong là vạn năng: Wu K (2010), «Stem Cells», Embryo Project Encyclopedia, Đại học Bang Arizona (bản tóm tắt tự động). Tế bào gốc phôi người năm 1998, ví dụ cơ tim, máu, thần kinh: NIH Stem Cell Information, «Stem Cell Basics» (bản tóm tắt tự động).');
    api.data(() => ({ title: 'Từ hợp tử tới phôi nang ở người', sub: 'Theo OpenStax Anatomy and Physiology 2e, mục 28.\u20602 · tên mức tiềm năng theo mục 3.\u20606 và Embryo Project Encyclopedia', table: { head: ['Giai đoạn', 'Số tế bào', 'Thời điểm', 'Ở đâu', 'Tiềm năng của tế bào'],
      rows: [['Hợp tử', '1', 'ngày 0', 'vòi trứng', 'toàn năng'], ['Phân cắt', '2 → 4 → 8', 'nguồn không ghi ngày', 'đang xuống vòi trứng', 'những tế bào đầu tiên còn toàn năng'], ['Phôi dâu', '16', 'khoảng ngày 3', 'tới tử cung', 'nguồn không nói rõ'],
        ['Phôi nang', 'khoảng 100', 'vài ngày sau', 'trôi tự do trong tử cung', 'khối tế bào bên trong: vạn năng (có nguồn gọi là toàn năng)'], ['Làm tổ', '—', 'bám vào thành tử cung cuối tuần 1, xong giữa tuần 2', 'thành tử cung', '—']] } }));
    // ---- nhãn ----
    const lZo = api.label('Màng trong suốt', [-1.45, -1.45, 0], { parent: root, off: [-0.9, -0.7, 0], color: '#1D4ED8', lead: true }), lZy = api.label('Hợp tử (toàn năng)', [0.6, 1.0, 1.2], { parent: root, off: [1.7, 1.5, 0], color: '#92400E', lead: true });
    const lTr = api.label('Dưỡng bào', [-1.3, 1.1, 0.4], { parent: root, off: [-1.1, 1.1, 0], color: '#0F766E', lead: true }), lIc = api.label(tx('Khối tế bào bên trong (vạn năng)', 'Khối tế bào bên trong'), [ICMC.x, ICMC.y, 0.5], { parent: root, off: [1.6, 1.2, 0], color: '#6D28D9', lead: true });
    const lCa = api.label('Khoang phôi nang', [-0.3, -0.6, 0.6], { parent: root, off: [1.9, -1.6, 0], color: '#0369A1', lead: true }), lEs = api.label('Tế bào gốc phôi', [4.7, -1.6, 0.4], { parent: root, off: [0.6, 1.1, 0], color: '#6D28D9', lead: true });

    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++;
      if (run) { u += dt / SEC; if (u >= 6) { u = 6; stop(); btnRun.textContent = '▶ Chạy lại từ đầu'; NL.audio.play('success'); } }
      ck = clamp(ck + (cut ? 1 : -1) * dt / 0.7); if (taking) { take = clamp(take + dt / 2.4); if (take >= 1) taking = false; }
      const s = pose(), st = s.st, q = s.q;
      say(first && u === 0 ? 'Bấm «Chạy phân cắt»' : take >= 1 ? 'Tế bào gốc phôi trong đĩa nuôi: vạn năng, tự làm mới' : taking ? 'Lấy khối tế bào bên trong ra đĩa nuôi' : u >= 6 ? (cut ? 'Bên trong: khối tế bào bên trong và khoang chứa dịch' : 'Phôi nang thoát khỏi màng trong suốt; cuối tuần 1 bám vào tử cung') : st === 5 && s.bl < 0.4 ? 'Phôi chia tiếp, các tế bào tiết dịch vào giữa' : MSG[st]);
      lZo.show(s.hatch < 0.5); lZy.show(st === 0); lTr.show(s.bl > 0.8); lIc.show(s.bl > 0.8 && ck > 0.8 && take < 0.2); lCa.show(s.bl > 0.8 && ck > 0.8); lEs.show(take > 0.9);
      if (fr % 3 === 0) sl.set(Math.round(u / 6 * 200) / 2, true);
      if (fr % 10 === 0 && chS.value !== st) chS.set(st, true);
      if (fr % 6 === 0) { const when = ['ngày 0', 'trong vòi trứng (nguồn không ghi ngày)', 'trong vòi trứng (nguồn không ghi ngày)', 'trong vòi trứng (nguồn không ghi ngày)', 'khoảng ngày 3, tới tử cung', 'vài ngày sau ngày 3'][st];
        const h = `<b>${STE52[st]}</b><div style="margin-top:5px">Số tế bào: <b>${st === 5 ? (s.bl > 0.5 ? 'khoảng 100' : 'đang chia tiếp') : s.n}</b></div><div>Thời điểm: <b>${when}</b></div>` + barRow('Cỡ của mỗi tế bào so với hợp tử (hình vẽ)', st === 5 && s.bl > 0.5 ? 'nhỏ nhất' : st === 0 ? 'bằng hợp tử' : 'nhỏ dần', st === 5 ? 0.14 : RD[st] / RD[0], '#D97706') + '<div style="margin-top:6px">' + stepList('Sáu giai đoạn', STE52, st, '#EDE9FE', '#4C1D95') + '</div>';
        if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
    pose();
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 2: cây phả hệ tế bào máu trong tuỷ đỏ xương · 1 đơn vị dựng = 1 µm
  // ---------------------------------------------------------------------------------------------------
  // một tế bào: thân trong mờ, nhân (một hay nhiều khối) và các hạt trong tế bào chất
  function cell52(api, parent, o) {
    const T = api.T, g = api.group(parent, o.pos), np = m => { m.userData.noPick = true; return m; }, S = cell52.geo || (cell52.geo = new T.SphereGeometry(1, 26, 18));
    const body = api.mesh(S, api.mat(o.cyt, { opacity: o.op == null ? 0.5 : o.op, roughness: 0.5, depthWrite: false }), null, g); body.scale.setScalar(o.R); body.renderOrder = 2;
    const nm = api.mat(o.ncol || C52.nuc, { roughness: 0.5 }), NQ = (o.nuc || []).map(q => new T.Vector3(q[0], q[1], q[2]));
    (o.nuc || []).forEach(q => { const m = np(api.mesh(S, nm, [q[0], q[1], q[2]], g)); m.scale.set(q[3], q[4] || q[3], q[5] || q[3]); });
    if (o.torus) { const m = np(api.mesh(new T.TorusGeometry(o.torus[0], o.torus[1], 12, 30, o.torus[2]), nm, [0, 0.4, 0], g)); m.rotation.z = Math.PI / 2 + (Math.PI * 2 - o.torus[2]) / 2; }
    if (o.gran) { const rnd = api.rand(o.seed || 1), c = cloud(api, g, o.gran.n, S, api.mat(o.gran.col, { roughness: 0.5 })), p = new T.Vector3(); for (let i = 0; i < c.n; i++) { let k = 0; do { p.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); if (p.lengthSq() > 1) continue; p.multiplyScalar(o.R * 0.86); if (!NQ.some((q, j) => p.distanceTo(q) < o.nuc[j][3] + o.gran.r * 0.6)) break; } while (k++ < 300); if (p.length() > o.R * 0.88) p.setLength(o.R * 0.8); c.pos[i].copy(p); c.sc[i] = o.gran.r; } c.sync(); }
    return { g, body };
  }
  function tbm52marrow(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(5221), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z || 0), np = m => { m.userData.noPick = true; return m; };
    const pill = pillBox(api), S = new T.SphereGeometry(1, 20, 14), CX = sm ? -4 : -13, DALL = sm ? 214 : 212, VALL = [V(CX, 0, DALL), V(CX, 0, 0)], R = runner();
    api.view({ pos: VALL[0].toArray(), target: VALL[1].toArray(), min: 18, max: 420 }); api.homeView(true); liveBar(api, 1e-6);
    // ---- các nút của cây: tế bào gốc và tế bào non (đường kính của chúng là minh hoạ) ----
    // màn hình nhỏ (điện thoại nằm ngang): vùng vẽ thấp và rộng, nên cây được xếp dẹt lại, các tế bào chín dàn rộng ra; kích thước tế bào giữ nguyên
    const P = sm ? { hsc: V(14.5, 39.5), mye: V(-6, 21.5), lym: V(111, 19.5), mkb: V(-71, 20.5), pro: V(-6, 3), myb: V(51.5, 3), mega: V(-106, -2), rbc: V(-6, -14.5), neu: V(28.5, -14.5), eos: V(48, -14.5), bas: V(67, -14.5), mono: V(90.5, -14.5), lyc: V(115, -13) }
      : { hsc: V(0, 46), mye: V(-22, 28), lym: V(50, 28), mkb: V(-66, 12), pro: V(-34, 10), myb: V(10, 10), mega: V(-88, -24), rbc: V(-34, -18), neu: V(-12, -18), eos: V(6, -18), bas: V(22, -18), mono: V(42, -18), lyc: V(70, -18) };
    const PX = P.mega.x + 41, PY = P.mega.y - 7;   // tâm của dải tiểu cầu, cạnh các nhánh của tế bào nhân khổng lồ
    const mk = (k, o, info) => { const c = cell52(api, root, Object.assign({ pos: P[k].toArray() }, o)); api.part(c.g, Object.assign({ zoom: 3.2, onSelect: plain }, info)); return c; };
    const hsc = mk('hsc', { R: 5.2, cyt: C52.hsc, op: 0.7, nuc: [[0.4, 0.3, 0, 3.5]] }, { name: 'Tế bào gốc tạo máu', sci: 'Đa năng · nguồn của mọi tế bào máu', rows: [['Nơi ở', 'tuỷ đỏ xương'], ['Khi phân chia', 'một tế bào con vẫn là tế bào gốc, tế bào kia đi biệt hoá']],
      text: 'Mọi thành phần hữu hình của máu đều sinh ra từ loại tế bào này. Nhờ một tế bào con ở lại làm tế bào gốc, việc tạo máu tiếp diễn suốt đời. Ở người lớn, tuỷ đỏ tạo máu nằm chủ yếu ở xương sọ, xương chậu, đốt sống, xương ức và đầu gần của xương đùi, xương cánh tay (OpenStax Anatomy and Physiology, mục 18.\u20602). Đường kính vẽ ở đây là minh hoạ.' });
    mk('mye', { R: 5, cyt: C52.mye, op: 0.7, nuc: [[0.3, 0.2, 0, 3.3]] }, { name: 'Tế bào gốc dòng tuỷ', sci: 'Cho hồng cầu, tiểu cầu, bạch cầu hạt, bạch cầu đơn nhân', text: 'Khi tế bào gốc tạo máu phân chia, tế bào con đi biệt hoá trở thành tế bào gốc dòng tuỷ hoặc tế bào gốc dòng lympho (OpenStax Anatomy and Physiology, mục 18.\u20602). Đường kính vẽ ở đây là minh hoạ.' });
    mk('lym', { R: 5, cyt: C52.lym, op: 0.7, nuc: [[0.3, 0.2, 0, 3.5]] }, { name: 'Tế bào gốc dòng lympho', sci: 'Cho tế bào lympho T, B và tế bào giết tự nhiên (NK)', text: 'Tế bào gốc dòng lympho sớm rời tuỷ xương tới mô bạch huyết (hạch, lách, tuyến ức); việc tạo và biệt hoá tế bào lympho tiếp diễn ở đó. Tế bào B chín ở tuỷ xương, tế bào T chín ở tuyến ức (OpenStax Anatomy and Physiology, mục 18.\u20602). Nguồn đã đọc không nêu yếu tố tăng trưởng riêng của dòng này.' });
    mk('mkb', { R: 8, cyt: C52.blast, op: 0.6, nuc: [[0, 0, 0, 5.6]] }, { name: 'Nguyên bào nhân khổng lồ', sci: 'Megakaryoblast', text: 'Tế bào non của dòng tiểu cầu. Thrombopoietin thúc nó phát triển thành tế bào nhân khổng lồ (OpenStax Anatomy and Physiology, mục 18.\u20604). Đường kính vẽ ở đây là minh hoạ.' });
    mk('pro', { R: 7, cyt: C52.blast, op: 0.6, nuc: [[0, 0.3, 0, 5]] }, { name: 'Tiền nguyên hồng cầu', sci: 'Proerythroblast', text: 'Tế bào non của dòng hồng cầu, còn nhân. Trên đường chín trong tuỷ đỏ xương, tế bào dòng hồng cầu đẩy nhân và phần lớn bào quan ra ngoài (OpenStax Anatomy and Physiology, mục 18.\u20602 và 18.\u20603). Đường kính vẽ ở đây là minh hoạ.' });
    mk('myb', { R: 7, cyt: C52.blast, op: 0.6, nuc: [[0.5, 0.3, 0, 4.8]] }, { name: 'Nguyên tuỷ bào', sci: 'Myeloblast', text: 'Từ dòng nguyên tuỷ bào sinh ra ba loại bạch cầu hạt (trung tính, ưa acid, ưa kiềm) và bạch cầu đơn nhân (OpenStax Anatomy and Physiology, mục 18.\u20602). Đường kính vẽ ở đây là minh hoạ.' });
    // ---- tế bào nhân khổng lồ (56 µm) và tiểu cầu ----
    const mega = cell52(api, root, { pos: P.mega.toArray(), R: 28, cyt: C52.mega, op: 0.55, nuc: [[-4, 6, 0, 8.5], [5, 9, 2, 8], [9, 0, -1, 8.5], [2, -8, 1, 8], [-8, -4, 0, 8.5], [-1, 1, 4, 8], [-10, 9, -2, 6.5]] });
    [[30, -12, 0.5], [24, -22, 0.9], [33, -2, 0.15]].forEach(a => { const m = np(api.mesh(new T.CapsuleGeometry(2.1, 12, 4, 10), mega.body.material, [a[0], a[1], 0], mega.g)); m.rotation.z = Math.PI / 2 + a[2]; m.renderOrder = 2; });
    api.part(mega.g, { name: 'Tế bào nhân khổng lồ', sci: 'Megakaryocyte · 50–100 µm (vẽ 56 µm)', zoom: 2.2, onSelect: plain, rows: [['Nhân', 'to, chia nhiều thuỳ'], ['Ở lại', 'trong tuỷ xương'], ['Mỗi tế bào cho', '2 000–3 000 tiểu cầu']],
      text: 'Tế bào lớn nhất ở đây. Nó thò các nhánh tế bào chất qua thành mao mạch của tuỷ xương rồi nhả từng mảnh tế bào chất có màng bao vào máu; mỗi mảnh là một tiểu cầu (OpenStax Anatomy and Physiology, mục 18.\u20604). Số thuỳ nhân và số nhánh vẽ ở đây là minh hoạ.' });
    const pg = new T.SphereGeometry(1, 10, 8); pg.scale(1, 0.42, 0.85); const NPL = 40, plt = cloud(api, root, NPL, pg, api.mat(C52.plt, { roughness: 0.5 })), PLP = [];
    for (let i = 0; i < NPL; i++) PLP.push(V(PX - 5 + rnd() * 10, PY - 13 + rnd() * 26, (rnd() - 0.5) * 6));
    const pltO = new T.Object3D(); root.add(pltO); api.hitbox(13, 28, 1, [PX, PY, 0], root, pltO);
    api.part(pltO, { name: 'Tiểu cầu', sci: 'Mảnh tế bào chất, 2–4 µm', focus: false, onSelect: lit(() => api.flyTo(V(PX, PY, 64), V(PX, PY, 0), 0.9), plt.im), rows: [['Số lượng', 'hai nguồn ghi khác nhau: 150 000–160 000 mỗi µL máu (OpenStax Anatomy and Physiology, mục 18.\u20604); khoảng bình thường 150 000–400 000 mỗi µL (Cleveland Clinic, trang «Platelet Count»)'], ['Sống', 'khoảng 10 ngày'], ['Dự trữ', 'khoảng một phần ba nằm ở lách']], text: 'Tiểu cầu không phải là tế bào: nó là mảnh tế bào chất của tế bào nhân khổng lồ, có màng bao, không có nhân (OpenStax Anatomy and Physiology, mục 18.\u20604). Màu và hình dạng vẽ ở đây là minh hoạ.' });
    // ---- hồng cầu: đĩa lõm hai mặt 7,5 µm ----
    const rbcG = new T.LatheGeometry([[0, 0.45], [0.9, 0.55], [1.8, 0.85], [2.6, 1.1], [3.15, 1.1], [3.55, 0.8], [3.75, 0], [3.55, -0.8], [3.15, -1.1], [2.6, -1.1], [1.8, -0.85], [0.9, -0.55], [0, -0.45]].map(q => new T.Vector2(q[0], q[1])), 30), rbcM = api.mat(C52.rbc, { roughness: 0.45 });
    const rbcG0 = api.group(root, P.rbc.toArray()), RBCS = (sm ? [[0, -0.5, 0, 1.25, 0.2], [-8.5, 1, 1, 1.0, -0.4], [8.5, 1.2, -1, 1.5, 0.5], [-1, -9, 0, 0.9, 0.1], [7.5, -8, 1, 1.35, -0.3], [-9.5, -8.2, -1, 1.2, 0.6]] : [[0, 0, 0, 1.25, 0.2], [-7.5, -5, 1, 1.0, -0.4], [7, -6, -1, 1.5, 0.5], [-3, -12, 0, 0.9, 0.1], [6, -15, 1, 1.35, -0.3], [-9, -16, -1, 1.2, 0.6]]).map(q => { const m = api.mesh(rbcG, rbcM, [q[0], q[1], q[2]], rbcG0); m.rotation.set(q[3], q[4], 0); return m; });
    api.part(rbcG0, { name: 'Hồng cầu', sci: 'Đĩa lõm hai mặt, 7–8 µm', zoom: 2.4, onSelect: plain, rows: [['Nhân', 'không có: đã đẩy ra khi chín'], ['Chứa', 'khoảng 300 triệu phân tử hemoglobin'], ['Sống', 'tới khoảng 120 ngày'], ['Tuỷ tạo', 'hơn 2 triệu hồng cầu mỗi giây']],
      text: 'Hồng cầu dày ở rìa, rất mỏng ở giữa. Hồng cầu chín không còn nhân và không còn DNA (OpenStax Anatomy and Physiology, mục 18.\u20603; OpenStax Biology 2e, chương 16). Bề dày vẽ ở đây là minh hoạ: nguồn đã đọc không cho số đo bề dày.' });
    // ---- năm loại bạch cầu ----
    const neu = mk('neu', { R: 5.5, cyt: C52.cyt, nuc: [[-2.3, 1.1, 0.3, 1.7], [-0.4, 2.5, 0, 1.6], [1.8, 1.5, 0.2, 1.7], [2.5, -0.8, 0, 1.6]], gran: { n: 70, r: 0.26, col: C52.gN }, seed: 31 }, { name: 'Bạch cầu trung tính', sci: '10–12 µm · 50–70% số bạch cầu', rows: [['Nhân', 'chia 2–5 thuỳ (vẽ 4 thuỳ)'], ['Hạt', 'mịn, màu tím hoa cà nhạt; chứa lysozyme, defensin'], ['Việc làm', 'tới nơi nhiễm khuẩn đầu tiên, thực bào vi khuẩn']],
      text: 'Loại bạch cầu nhiều nhất trong máu. Tế bào càng già thì nhân càng nhiều thuỳ (OpenStax Anatomy and Physiology, mục 18.\u20604). Số hạt vẽ ở đây là minh hoạ; màu hạt theo màu khi nhuộm tiêu bản.' });
    const eos = mk('eos', { R: 5.5, cyt: C52.cyt, nuc: [[-2.0, 0.7, 0, 2.2], [2.0, 0.7, 0, 2.2]], gran: { n: 52, r: 0.55, col: C52.gE }, seed: 32 }, { name: 'Bạch cầu ưa acid', sci: '10–12 µm · 2–4% số bạch cầu', rows: [['Nhân', '2–3 thuỳ (vẽ 2 thuỳ)'], ['Hạt', 'to hơn, bắt màu đỏ cam với eosin'], ['Việc làm', 'dị ứng, chống giun sán kí sinh']], text: 'Các hạt trong tế bào chất bắt màu đỏ cam với thuốc nhuộm eosin (OpenStax Anatomy and Physiology, mục 18.\u20604). Số hạt vẽ ở đây là minh hoạ.' });
    const bas = mk('bas', { R: 4.5, cyt: C52.cyt, nuc: [[-1.3, 0.3, 0, 1.8], [1.3, 0.3, 0, 1.8]], gran: { n: 46, r: 0.6, col: C52.gB }, seed: 33 }, { name: 'Bạch cầu ưa kiềm', sci: '8–10 µm · dưới 1% số bạch cầu', rows: [['Nhân', '2 thuỳ, hay bị hạt che'], ['Hạt', 'to, xanh đậm tới tím; chứa histamine và heparin']], text: 'Loại bạch cầu hiếm nhất trong máu (OpenStax Anatomy and Physiology, mục 18.\u20604). Số hạt vẽ ở đây là minh hoạ.' });
    const mono = mk('mono', { R: 8, cyt: C52.cytB, torus: [3.5, 1.8, 4.3] }, { name: 'Bạch cầu đơn nhân', sci: '12–20 µm (vẽ 16 µm) · 2–8% số bạch cầu', rows: [['Nhân', 'lõm hoặc hình móng ngựa'], ['Rời máu vào mô', 'thành đại thực bào']], text: 'Loại bạch cầu lớn nhất (OpenStax Anatomy and Physiology, mục 18.\u20604). Mô hình vẽ nhân hình móng ngựa.' });
    const lycG = api.group(root, P.lyc.toArray()), LYC = [[0, 0, 0], [10, -3, 1], [-9, -4, -1]].map(q => cell52(api, lycG, { pos: q, R: 3.75, cyt: C52.cytB, op: 0.6, nuc: [[0.3, 0.2, 0, 3.0]] }));
    api.part(lycG, { name: 'Tế bào lympho', sci: 'Loại nhỏ 6–9 µm (vẽ 7,5 µm) · 20–30% số bạch cầu', zoom: 2.4, onSelect: plain, rows: [['Nhân', 'không chia thuỳ, đôi khi lõm (nhân tròn, to trên hình là minh hoạ)'], ['Ba nhóm', 'tế bào T, tế bào B, tế bào giết tự nhiên (NK)'], ['Tế bào B', 'chín ở tuỷ xương; tương bào sinh từ nó tạo kháng thể']], text: 'Loại bạch cầu duy nhất thuộc dòng lympho. Tế bào lympho loại lớn 10–14 µm; tế bào NK thường là tế bào lympho lớn. Tế bào nhớ sống được nhiều năm (OpenStax Anatomy and Physiology, mục 18.\u20604).' });
    // ---- các cành của cây ----
    const YA = V(0, 1, 0), EDG = {}, mkE = (a, b) => { const A = P[a], B = P[b], d = B.clone().sub(A), L = d.length(), m = np(api.mesh(new T.CylinderGeometry(0.55, 0.55, 1, 8), api.mat(C52.path, { roughness: 0.7, opacity: 0.8 }), A.clone().add(B).multiplyScalar(0.5).setZ(-3).toArray(), root)); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(YA, d.normalize()); m.renderOrder = -2; EDG[a + '-' + b] = m; };
    [['hsc', 'mye'], ['hsc', 'lym'], ['mye', 'mkb'], ['mye', 'pro'], ['mye', 'myb'], ['mkb', 'mega'], ['pro', 'rbc'], ['myb', 'neu'], ['myb', 'eos'], ['myb', 'bas'], ['myb', 'mono'], ['lym', 'lyc']].forEach(e => mkE(e[0], e[1]));
    // ---- tín hiệu và đường đi ----
    const SIG = [{ v: 'epo', t: 'EPO', full: 'Erythropoietin (EPO)', from: 'nguyên bào sợi kẽ của thận tiết ra khi thiếu oxygen', path: ['hsc', 'mye', 'pro', 'rbc'], out: 'hồng cầu' }, { v: 'tpo', t: 'Thrombopoietin', full: 'Thrombopoietin', from: 'gan và thận', path: ['hsc', 'mye', 'mkb', 'mega'], out: 'tiểu cầu' },
      { v: 'gcsf', t: tx('CSF bạch cầu hạt', 'CSF hạt'), full: 'Yếu tố kích thích tạo dòng (CSF) của bạch cầu hạt', from: 'nguồn đã đọc không ghi nơi tiết', path: ['hsc', 'mye', 'myb', 'neu'], out: 'bạch cầu hạt' }, { v: 'mcsf', t: tx('CSF bạch cầu đơn nhân', 'CSF đơn nhân'), full: 'Yếu tố kích thích tạo dòng (CSF) của bạch cầu đơn nhân', from: 'nguồn đã đọc không ghi nơi tiết', path: ['hsc', 'mye', 'myb', 'mono'], out: 'bạch cầu đơn nhân' },
      { v: 'lym', t: 'Dòng lympho', full: 'Dòng lympho (nguồn đã đọc không nêu tín hiệu riêng)', from: '—', path: ['hsc', 'lym', 'lyc'], out: 'tế bào lympho' }];
    const toAll = () => { if (api.camera.position.distanceTo(VALL[0]) > DALL * 0.06) api.flyTo(VALL[0], VALL[1], 0.9); };
    let sig = 'epo', busy = false, gk = 0, lastLed = '', lastMsg = '', fr = 0, first = true, shown = 0, msg = '';
    const CNT = { rbc: 0, plt: 0, neu: 0, eos: 0, bas: 0, mono: 0, lyc: 0 }, say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } };
    const tok = cell52(api, root, { pos: [0, 0, 6], R: 4.6, cyt: C52.hsc, op: 0.75, nuc: [[0.3, 0.2, 0, 3.0]] }); tok.g.visible = false; tok.g.traverse(m => { m.userData.noPick = true; });
    const ejN = np(api.mesh(S, api.mat(C52.nuc, { roughness: 0.5 }), null, root)); ejN.scale.setScalar(2.2); ejN.visible = false;
    const paint = () => { const s = SIG.find(x => x.v === sig), pth = s.path.slice(); if (sig === 'gcsf') pth[3] = ['neu', 'eos', 'bas'][gk % 3]; Object.keys(EDG).forEach(k => { const on = pth.some((a, i) => i < pth.length - 1 && k === a + '-' + pth[i + 1]); EDG[k].material.color.setHex(on ? C52.hot : C52.path); EDG[k].scale.x = EDG[k].scale.z = on ? 1.7 : 1; }); return pth; };
    function go() { if (busy) return; busy = true; first = false; toAll(); btnGo.textContent = '⏳ Tế bào con đang đi…'; const s = SIG.find(x => x.v === sig), pth = paint(), end = pth[pth.length - 1], pts = pth.map(k => P[k].clone().setZ(6)); pts[0].x += 7; pts[pts.length - 1].y += end === 'mega' ? 30 : end === 'rbc' ? 9 : 10;
      msg = 'Tế bào gốc phân chia: một tế bào con ở lại làm tế bào gốc'; hsc.g.scale.setScalar(1.25); NL.audio.play('pop');
      R.after(0.7, () => { hsc.g.scale.setScalar(1); tok.body.material.color.setHex(C52.hsc); msg = s.v === 'lym' ? 'Tế bào con kia đi theo dòng lympho' : s.full.split(' (')[0] + ': tế bào con kia đi biệt hoá'; R.move(tok.g, pts, 1.1 * (pts.length - 1), () => { tok.g.visible = false;
          if (end === 'rbc') { ejN.visible = true; R.move(ejN, [pts[pts.length - 1].clone(), pts[pts.length - 1].clone().add(V(13, 7, 0))], 0.8, () => { ejN.visible = false; }); CNT.rbc++; msg = 'Tế bào dòng hồng cầu đẩy nhân ra, thành hồng cầu'; }
          else if (end === 'mega') { CNT.plt++; shown = Math.min(NPL, shown + 10); msg = 'Tế bào nhân khổng lồ nhả các mảnh tế bào chất: tiểu cầu'; }
          else { CNT[end]++; msg = 'Thêm một ' + { neu: 'bạch cầu trung tính', eos: 'bạch cầu ưa acid', bas: 'bạch cầu ưa kiềm', mono: 'bạch cầu đơn nhân', lyc: 'tế bào lympho' }[end]; if (s.v === 'gcsf') gk++; }
          NL.audio.play('ting'); R.after(0.9, () => { busy = false; btnGo.textContent = '▶ Cho tế bào gốc phân chia'; paint(); }); }); });
    }
    // ---- bảng bên ----
    api.section('Chọn tín hiệu cho tế bào gốc');
    api.choices({ label: 'Tín hiệu', items: SIG.map(s => ({ t: s.t, v: s.v })), value: 'epo', onPick: v => { sig = v; first = false; toAll(); if (!busy) { paint(); msg = ''; } } });
    const btnGo = api.button('▶ Cho tế bào gốc phân chia', () => go());
    api.button('🔭 Xem cả cây', () => api.flyTo(VALL[0], VALL[1], 0.9));
    const led = api.note('');
    api.note(tx('<b>Cách dùng.</b> Chọn một tín hiệu rồi bấm «Cho tế bào gốc phân chia» và xem tế bào con đi theo cành nào. Bấm nhiều lần để đếm. Chạm vào một tế bào để bay tới gần và đọc số đo của nó; thước ở góc trên bên trái đổi theo mức phóng.', '<b>Cách dùng.</b> Chọn tín hiệu rồi bấm «Cho tế bào gốc phân chia». Chạm vào một tế bào để tới gần.'));
    api.note('<b>Đa năng nghĩa là gì?</b> Tế bào gốc tạo máu cho ra nhiều loại tế bào, nhưng đều là tế bào máu. Thành được vài loại tế bào trong một hoặc vài dòng như vậy thì gọi là đa năng. Yếu tố tăng trưởng tạo máu thúc nó phân chia và biệt hoá; mỗi yếu tố thúc tạo một số loại tế bào nhất định (OpenStax Anatomy and Physiology, mục 18.\u20602 và 3.\u20606).');
    api.note('⚠️ <b>Phần minh hoạ.</b> Đường kính của tế bào chín theo số đo trong nguồn; đường kính của tế bào gốc và các tế bào non, bề dày hồng cầu, số hạt, số thuỳ, màu tế bào chất là minh hoạ. Cây vẽ gọn: giữa các nút còn nhiều bước trung gian. Nguồn đã đọc cho biết mỗi yếu tố thúc tạo loại tế bào nào, nhưng không nói nó tác động vào đúng tế bào nào trên đường đi; trên mô hình, tín hiệu được chọn ngay từ lúc tế bào gốc phân chia. Với CSF của bạch cầu hạt, mô hình lần lượt cho ra ba loại bạch cầu hạt.');
    K.legend(api, [[C52.hsc, 'tế bào gốc tạo máu'], [C52.mye, 'tế bào gốc dòng tuỷ'], [C52.lym, 'tế bào gốc dòng lympho'], [C52.blast, 'tế bào non'], [C52.rbc, 'hồng cầu'], [C52.plt, 'tiểu cầu'], [C52.nuc, 'nhân'], [C52.gN, 'hạt của bạch cầu trung tính'], [C52.gE, 'hạt ưa acid'], [C52.gB, 'hạt ưa kiềm'], [C52.hot, 'cành đang chọn']]);
    K.source(api, 'Cây tế bào máu, tế bào gốc tạo máu tự làm mới, yếu tố tăng trưởng tạo máu (EPO, thrombopoietin, các CSF, interleukin), nơi tạo máu: OpenStax Anatomy and Physiology, mục 18.\u20602. Hồng cầu: mục 18.\u20603. Bạch cầu, tiểu cầu, tế bào nhân khổng lồ: mục 18.\u20604. Định nghĩa đa năng: mục 3.\u20606. (Cả bốn mục đọc qua bản tóm tắt tự động của trang.) Khoảng bình thường của số tiểu cầu: Cleveland Clinic, «Platelet Count (PLT): Normal Range, Test Results & Meaning», cập nhật 21/10/2024 (đọc qua bản tóm tắt tự động của trang).');
    api.data(() => ({ title: 'Các tế bào máu chín', sub: 'Theo OpenStax Anatomy and Physiology, mục 18.\u20602, 18.\u20603, 18.\u20604 · cột «Em đã tạo» đếm số lần em cho tế bào gốc phân chia', table: { head: ['Loại', 'Đường kính', 'Nhân', 'Tỉ lệ trong số bạch cầu', 'Yếu tố thúc tạo', 'Em đã tạo'],
      rows: [['Hồng cầu', '7–8 µm', 'không có', '—', 'EPO (thận)', CNT.rbc], ['Tiểu cầu', '2–4 µm', 'không có (mảnh tế bào chất)', '—', 'thrombopoietin (gan, thận)', CNT.plt ? CNT.plt + ' đợt' : 0], ['Bạch cầu trung tính', '10–12 µm', '2–5 thuỳ', '50–70%', 'CSF của bạch cầu hạt', CNT.neu], ['Bạch cầu ưa acid', '10–12 µm', '2–3 thuỳ', '2–4%', 'CSF của bạch cầu hạt', CNT.eos],
        ['Bạch cầu ưa kiềm', '8–10 µm', '2 thuỳ', 'dưới 1%', 'CSF của bạch cầu hạt', CNT.bas], ['Bạch cầu đơn nhân', '12–20 µm', 'hình móng ngựa', '2–8%', 'CSF của bạch cầu đơn nhân', CNT.mono], ['Tế bào lympho', '6–9 µm (loại nhỏ)', 'tròn, không chia thuỳ', '20–30%', 'nguồn đã đọc không nêu', CNT.lyc]] } }));
    // ---- nhãn ----
    // vị trí nhãn (lệch so với tế bào): mỗi cỡ màn hình một bảng. Ở màn hình nhỏ, tên ba loại tế bào non chỉ hiện khi phóng lại gần, để góc nhìn cả cây không chật chữ
    const OF = sm ? { hsc: [-35, 0], mye: [-31, -8.5], lym: [-8, 14.5], mkb: [0, 13.5], pro: [27, -1], myb: [28.5, 4], mega: [2, -36.5], rbc: [0, -24.4], neu: [0, -12.8], eos: [0, -24.4], bas: [0, -12.8], mono: [0, -24.4], lyc: [0, -14.3] }
      : { hsc: [0, 12], mye: [-26, 8], lym: [8, 10], mkb: [-26, 12], pro: [-4, 15], myb: [20, 12], mega: [-6, -36], rbc: [0, -30], neu: [0, -14], eos: [0, -24], bas: [0, -14], mono: [0, -24], lyc: [0, -16] };
    const near = () => api.camera.position.distanceTo(api.controls.target) < 165;
    const LS = [], L = (t, k, c, on) => { const off = [OF[k][0], OF[k][1], 0], l = api.label(t, [P[k].x, P[k].y, 0], { parent: root, off, color: c || '#334155', lead: true }); LS.push({ l, p: V(P[k].x + off[0], P[k].y + off[1], 0), on }); return l; };
    L(tx('Tế bào gốc tạo máu (đa năng)', 'TB gốc tạo máu'), 'hsc', '#92400E'); L(tx('Tế bào gốc dòng tuỷ', 'Gốc dòng tuỷ'), 'mye', '#9A3412'); L(tx('Tế bào gốc dòng lympho', 'Gốc dòng lympho'), 'lym', '#0E7490');
    L(tx('Nguyên bào nhân khổng lồ', 'Nguyên bào NKL'), 'mkb', null, sm ? near : null); L(tx('Tiền nguyên hồng cầu', 'Tiền nguyên HC'), 'pro', null, sm ? near : null); L('Nguyên tuỷ bào', 'myb', null, sm ? near : null);
    L(tx('Tế bào nhân khổng lồ', 'TB nhân khổng lồ'), 'mega', '#9D174D');
    { const a = sm ? [PX, PY, 0] : [PX, PY - 9, 0], off = sm ? [27, 2.5, 0] : [6, -12, 0]; LS.push({ l: api.label('Tiểu cầu', a, { parent: root, off, color: '#854D0E', lead: true }), p: V(a[0] + off[0], a[1] + off[1], 0) }); }
    L('Hồng cầu', 'rbc', '#991B1B'); L('Trung tính', 'neu'); L('Ưa acid', 'eos'); L('Ưa kiềm', 'bas'); L('Đơn nhân', 'mono'); L('Lympho', 'lyc');

    safeLabels(api, LS);
    paint();
    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++; R.tick(dt);
      for (let i = 0; i < NPL; i++) { plt.pos[i].copy(PLP[i]); plt.sc[i] = i < Math.max(8, shown) ? 1.5 : 0.0001; } if (fr % 4 === 0) plt.sync();
      const s = SIG.find(x => x.v === sig);
      say(first ? 'Chọn tín hiệu rồi bấm ▶' : msg || (sig === 'lym' ? 'Dòng lympho: nguồn đã đọc không nêu tín hiệu riêng' : s.full.split(' (')[0] + ' thúc tạo ' + s.out));
      if (fr % 6 === 0) { const h = `<b>${s.full}</b><div style="margin-top:5px">Nơi tiết: <b>${s.from}</b></div><div>Thúc tạo: <b>${s.out}</b></div><div style="margin-top:6px"><b>Em đã tạo</b></div>` + [['Hồng cầu', CNT.rbc, '#DC2626'], ['Đợt tiểu cầu', CNT.plt, '#CA8A04'], ['Bạch cầu trung tính', CNT.neu, '#7C3AED'], ['Bạch cầu ưa acid', CNT.eos, '#F97316'], ['Bạch cầu ưa kiềm', CNT.bas, '#1E3A8A'], ['Bạch cầu đơn nhân', CNT.mono, '#64748B'], ['Tế bào lympho', CNT.lyc, '#0891B2']].map(q => barRow(q[0], String(q[1]), Math.min(1, q[1] / 6), q[2])).join('');
        if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
  }

  // ---------------------------------------------------------------------------------------------------
  // tab 3: cùng một bộ gene, công tắc khác nhau · đường tạo tế bào gốc vạn năng cảm ứng (iPS)
  // ---------------------------------------------------------------------------------------------------
  function tbm52switch(api) {
    const T = api.T, sm = small(api), tx = (a, b) => sm ? b : a, rnd = api.rand(5231), root = api.root, V = (x, y, z) => new T.Vector3(x, y, z || 0), np = m => { m.userData.noPick = true; return m; };
    const onL = cardAt(api, true), onR = cardAt(api, false), pill = pillBox(api), S = new T.SphereGeometry(1, 22, 16), R = runner(), CY = 1.95, onC = o => { onR(); plain(o); };
    api.view({ pos: [0.6, 1.4, sm ? 15.2 : 14.7], target: [0, 0.39, 0], min: 4, max: 40 }); api.homeView(true);
    // ---- đoạn DNA với bốn gene và bốn đèn báo ----
    const GX = sm ? [-6.95, -2.32, 2.32, 6.95] : [-3.75, -1.25, 1.25, 3.75], HL = sm ? 8.5 : 5.5, GY = sm ? -1.4 : -1.55, dnaM = api.mat(C52.dna, { roughness: 0.4 }), dnaM2 = api.mat(0x1D4ED8, { roughness: 0.4 }), KW = 2.6;
    const strand = ph => { const pts = []; for (let i = 0; i <= HL * 20; i++) { const x = -HL + i * 0.1; pts.push(V(x, GY + Math.sin(x * KW + ph) * 0.24, Math.cos(x * KW + ph) * 0.24)); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts), Math.round(HL * 40), 0.05, 6, false); };
    const dna = api.mesh(strand(0), dnaM, null, root); np(api.mesh(strand(Math.PI), dnaM2, null, root));
    for (let i = 0; i < HL * 10; i++) { const x = -HL + 0.05 + i * 0.2, a = x * KW, m = np(api.mesh(new T.CylinderGeometry(0.02, 0.02, 0.48, 5), api.mat(0xCBD5E1, { roughness: 0.6 }), [x, GY, 0], root)); m.rotation.x = -a + Math.PI / 2; }
    api.hitbox(HL * 2, 0.7, 0.1, [0, GY, -0.35], root, dna);
    api.part(dna, { name: 'Một đoạn DNA', sci: 'Có trong nhân của cả bốn loại tế bào', focus: false, onSelect: onR, text: 'Phần lớn tế bào sinh dưỡng của cơ thể chứa cùng một DNA. Chúng khác nhau vì mỗi loại tế bào chỉ biểu hiện một số gene: gene được phiên mã thành RNA rồi dịch mã thành protein. Hai ngoại lệ: hồng cầu chín không còn DNA, và một số tế bào miễn dịch sắp xếp lại một phần DNA khi tạo kháng thể (OpenStax Biology 2e, chương 16). Đoạn xoắn kép vẽ ở đây là hình minh hoạ, không theo trình tự nào.' });
    const GEN = [{ k: 'es', t: tx('Gene dấu của tế bào gốc phôi', 'Gene dấu TB gốc phôi'), col: 0xA855F7, txt: 'Tế bào iPS biểu hiện các gene dấu của tế bào gốc phôi (Takahashi và Yamanaka, 2006; em mới đọc tóm tắt). Ở ba loại tế bào còn lại, đèn tắt là suy ra từ chữ «gene dấu»: nguồn đã đọc không liệt kê từng gene.' },
      { k: 'hb', t: tx('Gene globin (hemoglobin)', 'Gene globin'), col: 0xDC2626, txt: 'Hemoglobin gồm 4 chuỗi globin; mỗi hồng cầu chứa khoảng 300 triệu phân tử hemoglobin (OpenStax Anatomy and Physiology, mục 18.\u20603). Đèn bật ở tế bào dòng hồng cầu là suy ra từ đó; nguồn đã đọc không ghi hemoglobin được tổng hợp vào lúc nào.' },
      { k: 'lz', t: 'Gene lysozyme', col: 0x7C3AED, txt: 'Hạt của bạch cầu trung tính chứa lysozyme, một protein giúp nó chống vi khuẩn (OpenStax Anatomy and Physiology, mục 18.\u20604). Đèn bật ở bạch cầu trung tính là suy ra từ đó.' },
      { k: 'hk', t: tx('Gene enzyme chuyển hoá chung', 'Gene enzyme chung'), col: 0x0D9488, txt: 'Nhiều protein, ví dụ enzyme của các phản ứng chuyển hoá trung tâm, thì loại tế bào nào cũng có (Alberts và cs., Molecular Biology of the Cell, bản 4; em mới thấy đoạn trích trên trang kết quả tìm kiếm).' }];
    const ONT = { fib: [0, 0, 0, 1], ips: [1, 0, 0, 1], ery: [0, 1, 0, 1], neu: [0, 0, 1, 1] }, lamps = GEN.map((g, i) => { const box = api.mesh(new T.BoxGeometry(1.7, 0.78, 0.78), api.mat(g.col, { opacity: 0.38, roughness: 0.4, depthWrite: false }), [GX[i], GY, 0], root); box.renderOrder = 3;
      np(api.mesh(new T.CylinderGeometry(0.035, 0.035, 0.62, 6), api.mat(0x475569, { roughness: 0.5 }), [GX[i], GY + 0.7, 0], root)); const lm = api.mat(C52.off, { roughness: 0.35 }), lamp = api.mesh(S, lm, [GX[i], GY + 1.26, 0], root); lamp.scale.setScalar(0.3);
      const o = new T.Object3D(); root.add(o); box.userData.proxy = o; lamp.userData.proxy = o; api.part(o, { name: g.t, sci: 'Đèn vàng: gene đang được biểu hiện · đèn xám: không', focus: false, onSelect: lit(i < 2 ? onR : onL, box, lamp), text: g.txt }); return { lm, lamp, lv: 0 }; });
    // ---- bốn loại tế bào (mỗi lúc chỉ hiện một) ----
    const stage = api.group(root, [0, CY, 0]), CE = {};
    { const g = api.group(stage), m = api.mat(C52.fib, { opacity: 0.62, roughness: 0.5, depthWrite: false }), b = api.mesh(S, m, null, g); b.scale.set(1.5, 0.62, 0.5); b.renderOrder = 2;
      [-1, 1].forEach(s => { const c = np(api.mesh(new T.ConeGeometry(0.42, 2.3, 14), m, [s * 2.35, 0, 0], g)); c.rotation.z = -s * Math.PI / 2; c.scale.z = 0.8; c.renderOrder = 2; }); const n = np(api.mesh(S, api.mat(C52.nuc, { roughness: 0.5 }), null, g)); n.scale.set(0.62, 0.36, 0.3);
      api.part(g, { name: 'Nguyên bào sợi', sci: 'Tế bào đã biệt hoá, lấy ở da người trưởng thành', focus: false, onSelect: onC, text: 'Năm 2007, nhóm của Yamanaka tạo được tế bào iPS từ nguyên bào sợi da người trưởng thành (Takahashi và cs., 2007). Hình thoi dài vẽ theo ảnh nuôi cấy: trong các ảnh chụp cụm tế bào gốc, các tế bào nền hình thoi là nguyên bào sợi. Kích thước là minh hoạ.' }); CE.fib = g; }
    { const g = api.group(stage), n = 24, c = cloud(api, g, n, S, api.mat(C52.es, { opacity: 0.7, roughness: 0.5, depthWrite: false })), cn = cloud(api, g, n, S, api.mat(C52.nuc, { roughness: 0.5 })); c.im.renderOrder = 2;
      for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 1.55; c.pos[i].set(Math.cos(a) * r, Math.sin(a) * r * 0.78, (rnd() - 0.5) * 0.3); c.sc[i] = 0.36; cn.pos[i].copy(c.pos[i]); cn.sc[i] = 0.24; } c.sync(); cn.sync();
      const o = new T.Object3D(); g.add(o); api.hitbox(3.4, 2.7, 0.1, [0, 0, 0.3], g, o);
      api.part(o, { name: 'Cụm tế bào iPS', sci: 'Tế bào gốc vạn năng cảm ứng', focus: false, onSelect: lit(onR, g), rows: [['Tạo từ', 'tế bào trưởng thành đã biệt hoá'], ['Bằng', 'bốn yếu tố phiên mã Oct3/4, Sox2, Klf4, c-Myc'], ['Thời gian', 'vài tuần (NIH)']],
        text: 'Tế bào iPS giống tế bào gốc phôi về hình thái, cách tăng sinh và các gene được biểu hiện; chúng biệt hoá được thành tế bào của cả ba lá phôi (Takahashi và Yamanaka, 2006; Takahashi và cs., 2007; em mới đọc tóm tắt). Cụm tròn gồm các tế bào nhỏ xếp khít vẽ theo ảnh thật; số tế bào là minh hoạ.' }); CE.ips = g; }
    { const c = cell52(api, stage, { pos: [0, 0, 0], R: 1.15, cyt: 0xFCA5A5, op: 0.65, nuc: [[0.1, 0.05, 0, 0.62]] }); api.part(c.g, { name: 'Tế bào dòng hồng cầu còn nhân', sci: 'Đang trên đường thành hồng cầu', focus: false, onSelect: onC, text: 'Tế bào non của dòng hồng cầu còn nhân; khi chín nó đẩy nhân và phần lớn bào quan ra ngoài (OpenStax Anatomy and Physiology, mục 18.\u20603). Màu hồng của tế bào chất và kích thước vẽ ở đây là minh hoạ.' }); CE.ery = c.g; }
    { const c = cell52(api, stage, { pos: [0, 0, 0], R: 1.25, cyt: C52.cyt, nuc: [[-0.52, 0.25, 0.07, 0.39], [-0.09, 0.57, 0, 0.36], [0.41, 0.34, 0.05, 0.39], [0.57, -0.18, 0, 0.36]], gran: { n: 70, r: 0.06, col: C52.gN }, seed: 41 }); api.part(c.g, { name: 'Bạch cầu trung tính', sci: 'Nhân chia thuỳ, hạt chứa lysozyme', focus: false, onSelect: onC, text: 'Xem số đo và việc làm của bạch cầu trung tính ở tab «Cây tế bào máu». Ở đây nó được vẽ to lên cho dễ nhìn.' }); CE.neu = c.g; }
    const NAME = { fib: 'Nguyên bào sợi da', ips: 'Tế bào iPS', ery: 'Tế bào dòng hồng cầu', neu: 'Bạch cầu trung tính' }, FAC = [['Oct3/4', C52.f1], ['Sox2', C52.f2], ['Klf4', C52.f3], ['c-Myc', C52.f4]].map((f, i) => { const m = np(api.mesh(S, api.mat(f[1], { roughness: 0.4 }), null, root)); m.scale.setScalar(0.17); m.visible = false; return m; });
    let cur = 'fib', busy = false, lastLed = '', lastMsg = '', fr = 0, first = true, msg = '', made = false;
    const say = h => { if (h !== lastMsg) { lastMsg = h; pill.set(h); } }, SC = { fib: 1, ips: 0, ery: 0, neu: 0 };
    const show = k => { cur = k; chC.set(k, true); };
    function reprogram() { if (busy) return; first = false; if (cur !== 'fib') show('fib'); busy = true; msg = 'Đưa bốn yếu tố Oct3/4, Sox2, Klf4, c-Myc vào nguyên bào sợi'; NL.audio.play('pop');
      FAC.forEach((m, i) => R.after(0.25 + i * 0.3, () => R.move(m, [V(5.2, CY + 1.6 - i * 0.5, 0.6), V(2.2, CY + 0.9 - i * 0.3, 0.6), V((i - 1.5) * 0.16, CY + 0.02, 0.35)], 1.1, () => { m.visible = false; })));
      R.after(2.9, () => { msg = 'Vài tuần sau: tế bào đổi dạng, các gene dấu của tế bào gốc phôi bật'; cur = 'ips'; chC.set('ips', true); made = true; NL.audio.play('success'); R.after(1.6, () => { busy = false; msg = ''; }); }); }
    function differentiate(k) { if (busy) return; first = false; if (cur !== 'ips') { api.toast(made ? 'Hãy chọn «Tế bào iPS» ở ô «Đang xem» trước' : 'Hãy tạo tế bào iPS trước: bấm «Đưa 4 yếu tố vào nguyên bào sợi»'); return; } busy = true; msg = 'Đổi điều kiện nuôi: tế bào iPS biệt hoá dần, qua nhiều bước'; NL.audio.play('pop'); R.after(1.3, () => { cur = k; chC.set(k, true); msg = k === 'ery' ? 'Thành tế bào dòng hồng cầu: gene globin bật' : 'Thành bạch cầu trung tính: gene lysozyme bật'; NL.audio.play('ting'); R.after(1.8, () => { busy = false; msg = ''; }); }); }
    // ---- bảng bên ----
    api.section('Cùng bộ gene, công tắc khác nhau');
    const chC = api.choices({ label: 'Đang xem', items: [{ t: tx('Nguyên bào sợi', 'Ng. bào sợi'), v: 'fib' }, { t: 'Tế bào iPS', v: 'ips' }, { t: tx('Dòng hồng cầu', 'Hồng cầu'), v: 'ery' }, { t: tx('Bạch cầu trung tính', 'Trung tính'), v: 'neu' }], value: 'fib', onPick: v => { if (busy) { chC.set(cur, true); return; } cur = v; first = false; msg = ''; } });
    api.section('Tái lập trình và biệt hoá');
    api.button('💉 Đưa 4 yếu tố vào nguyên bào sợi', () => reprogram());
    api.button('→ iPS thành tế bào dòng hồng cầu', () => differentiate('ery'));
    api.button('→ iPS thành bạch cầu trung tính', () => differentiate('neu'));
    const led = api.note('');
    api.note(tx('<b>Cách dùng.</b> Đổi ô «Đang xem» và nhìn bốn đèn: DNA không đổi, chỉ đèn đổi. Rồi bấm «Đưa 4 yếu tố vào nguyên bào sợi» để tạo tế bào iPS, và cho tế bào iPS biệt hoá thành tế bào máu. Chạm vào đèn, vào tế bào để đọc chú thích.', '<b>Cách dùng.</b> Đổi ô «Đang xem» và nhìn bốn đèn. Rồi bấm «Đưa 4 yếu tố…» và cho iPS biệt hoá.'));
    api.note('<b>Công tắc là gì?</b> Là các yếu tố phiên mã: protein gắn vào những gene nhất định, thúc đẩy hoặc kìm hãm việc phiên mã gene đó (OpenStax Anatomy and Physiology, mục 3.\u20606). Bốn yếu tố Yamanaka dùng cũng là yếu tố phiên mã (Takahashi và cs., 2007).');
    api.note('<b>Tế bào gốc vạn năng cảm ứng (iPS).</b> Năm 2006, Takahashi và Yamanaka đưa bốn yếu tố Oct3/4, Sox2, c-Myc, Klf4 vào nguyên bào sợi chuột và thu được tế bào vạn năng; năm 2007 làm được với nguyên bào sợi da người trưởng thành. Tế bào iPS được tạo từ tế bào trưởng thành, không lấy từ phôi (OpenStax Anatomy and Physiology, mục 3.\u20606).');
    api.note('⚠️ <b>Phần minh hoạ.</b> Bảng đèn là suy ra từ sản phẩm đặc trưng của từng loại tế bào (hemoglobin ở hồng cầu, lysozyme trong hạt của bạch cầu trung tính) và từ câu «tế bào iPS biểu hiện gene dấu của tế bào gốc phôi»; nguồn đã đọc không liệt kê từng gene đang bật hay tắt ở từng tế bào. Từ tế bào iPS tới tế bào máu còn nhiều bước trung gian mà mô hình bỏ qua. Hình dạng, kích thước tế bào và đoạn DNA là hình vẽ.');
    K.legend(api, [[C52.on, 'đèn vàng: gene đang được biểu hiện'], [C52.off, 'đèn xám: không biểu hiện'], [C52.f1, 'Oct3/4'], [C52.f2, 'Sox2'], [C52.f3, 'Klf4'], [C52.f4, 'c-Myc'], [C52.fib, 'nguyên bào sợi'], [C52.es, 'tế bào iPS']]);
    K.source(api, 'Cùng DNA, khác bộ gene được biểu hiện; hai ngoại lệ: OpenStax Biology 2e, trang mở đầu chương 16 (bản tóm tắt tự động). Yếu tố phiên mã là công tắc; tế bào gốc phôi, iPS: OpenStax Anatomy and Physiology, mục 3.\u20606 (bản tóm tắt tự động). Tế bào iPS: Takahashi K, Yamanaka S (2006), Cell 126:663–676, doi:10.1016/j.cell.2006.07.024; Takahashi K, Tanabe K, Ohnuki M, Narita M, Ichisaka T, Tomoda K, Yamanaka S (2007), Cell 131:861–872, doi:10.1016/j.cell.2007.11.019 (theo PubMed, đọc tóm tắt). «Vài tuần», ví dụ tế bào máu: NIH Stem Cell Information, «Stem Cell Basics». Hemoglobin, lysozyme: OpenStax Anatomy and Physiology, mục 18.\u20603, 18.\u20604. Enzyme chuyển hoá có ở mọi loại tế bào: Alberts và cs. (2002), Molecular Biology of the Cell, bản 4 (chỉ thấy đoạn trích).');
    api.data(() => ({ title: 'Bốn loại tế bào, một bộ gene', sub: 'Đèn bật, tắt là suy ra từ sản phẩm đặc trưng của từng loại tế bào; nguồn ghi ở từng đèn', table: { head: ['Tế bào', GEN[0].t, GEN[1].t, GEN[2].t, GEN[3].t],
      rows: ['fib', 'ips', 'ery', 'neu'].map(k => [NAME[k]].concat(ONT[k].map(v => v ? 'bật' : 'tắt'))) } }));
    // ---- nhãn ----
    GEN.forEach((g, i) => api.label(g.t, [GX[i], GY - 0.39, 0], { parent: root, off: [0, sm ? -0.5 : i % 2 ? -1.02 : -0.3, 0], color: '#334155' }));
    const lCe = api.label(NAME.fib, [0, CY + 1.0, 0], { parent: root, off: [0, 0.85, 0], color: '#7C2D12' }), lDn = api.label('DNA', [-HL + 0.2, GY, 0], { parent: root, off: [sm ? -0.2 : -0.6, 0.75, 0], color: '#0369A1', lead: true });

    api.onFrame(dt => { dt = Math.min(dt, 0.05); fr++; R.tick(dt);
      Object.keys(CE).forEach(k => { SC[k] = clamp(SC[k] + (k === cur ? 1 : -1) * dt / 0.45); const e = sstep(0, 1, SC[k]); CE[k].visible = e > 0.02; CE[k].scale.setScalar(Math.max(0.02, e)); });
      lamps.forEach((l, i) => { const want = ONT[cur][i]; l.lv = clamp(l.lv + (want ? 1 : -1) * dt / 0.5); l.lm.color.setHex(l.lv > 0.5 ? C52.on : C52.off); l.lm.emissive.setHex(C52.on); l.lm.emissiveIntensity = 0.9 * l.lv; l.lamp.scale.setScalar(0.3 + 0.06 * l.lv); });
      if (fr % 15 === 0) lCe.set(NAME[cur]);
      say(first ? 'Đổi ô «Đang xem» và nhìn đèn' : msg || NAME[cur] + ': ' + ONT[cur].reduce((a, b) => a + b, 0) + ' trong 4 đèn đang bật; DNA vẫn như cũ');
      if (fr % 6 === 0) { const h = `<b>Đang xem: ${NAME[cur]}</b><div style="margin-top:5px">` + GEN.map((g, i) => `<div style="display:flex;justify-content:space-between;gap:8px;margin:3px 0"><span>${g.t}</span><b style="color:${ONT[cur][i] ? '#A16207' : '#64748B'}">${ONT[cur][i] ? '● bật' : '○ tắt'}</b></div>`).join('') + '</div><div style="margin-top:6px;padding:5px 8px;border-radius:8px;background:#E0F2FE;color:#075985;font-weight:700">Đoạn DNA bên dưới giống hệt nhau ở cả bốn tế bào.</div>';
        if (h !== lastLed) { lastLed = h; led.set(h); } }
    });
  }
  reg('TBM52', { title: 'Tế bào gốc và sự biệt hoá', hint: 'Kéo để xoay · cuộn hoặc chụm 2 ngón để phóng',
    tabs: [{ t: 'Từ hợp tử tới phôi nang', v: 'embryo' }, { t: 'Cây tế bào máu', v: 'marrow' }, { t: 'Công tắc gene · iPS', v: 'switch' }],
    build(api, tab) { if (tab === 'marrow') tbm52marrow(api); else if (tab === 'switch') tbm52switch(api); else tbm52embryo(api); } });

  // =====================================================================================================
  // «ẢNH THẬT», «THỬ TÀI» và 10 CÂU ÔN TẬP của các mô hình Khu 5 (Phòng mô hình Lab Tế bào học).
  // ẢNH: lấy từ Wikimedia Commons, giấy phép mở, nhúng bằng link (không lưu trên máy chủ của Nhà Láp). Em đã đọc trang mô tả của từng tệp (tác giả, giấy phép) và xem từng ảnh bằng mắt
  //   lúc khoảng 05:21–05:29 ngày 02/01/2027 (qua trình duyệt, đi từ trang «Dolly (sheep)» của Wikipedia tiếng Anh là link trong kết quả tìm kiếm, chỉ theo các link có trên trang). Chi tiết ghi trong sổ nguồn Khu 5.
  //   CÒN THIẾU: ảnh giấy phép mở của mô sẹo, phôi soma, cây con của CHÍNH CÂY CÀ RỐT (các ảnh dùng ở đây là của thuốc lá, cỏ switchgrass, chuối; tên loài ghi rõ dưới từng ảnh); ảnh nhiễm sắc thể cà rốt; ảnh noãn bào cừu lúc chuyển nhân.
  // CÂU ÔN TẬP: q câu hỏi; o bốn phương án; a vị trí đáp án đúng (0 = A); e lời giải thích; h gợi ý khi chọn sai. Chỉ hỏi điều mô hình cho thấy; nguồn của nội dung ghi ở đầu mã từng mô hình.
  // =====================================================================================================
  const P5 = (f, t, by, lic, n, x) => Object.assign({ f, t, by, lic: lic[0], lu: lic[1], n }, x || {});
  const L5 = { sa3: ['CC BY-SA 3.\u20600', 'https://creativecommons.org/licenses/by-sa/3.0/deed.vi'], sa2: ['CC BY-SA 2.\u20600', 'https://creativecommons.org/licenses/by-sa/2.0/deed.vi'], by2: ['CC BY 2.\u20600', 'https://creativecommons.org/licenses/by/2.0/deed.vi'],
    by4: ['CC BY 4.\u20600', 'https://creativecommons.org/licenses/by/4.0/deed.vi'], cc0: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.vi'], pd: ['Phạm vi công cộng', 'https://creativecommons.org/publicdomain/mark/1.0/deed.vi'] };
  NL.PHOTOS = Object.assign(NL.PHOTOS || {}, {
    TBM51: [
      P5('Callus1.jpg', 'Mô sẹo trên đĩa môi trường (cây thuốc lá)', 'Igge', L5.sa3,
        'Đây là mô sẹo của cây thuốc lá (Nicotiana tabacum), không phải cà rốt: em chưa tìm được ảnh mô sẹo cà rốt có giấy phép mở. Các khối sần màu xanh vàng là mô sẹo: tế bào phân chia liên tục nhưng chưa thành thân, lá hay rễ. Ở mô hình, mô sẹo là các khối sần mọc ra từ mẫu cấy ở trạm 2; màu trên mô hình là màu minh hoạ.', { tab: 'carrot' }),
      P5('Conger type callus 3ms White Light.TIF', 'Phôi soma tạo trong ống nghiệm (cỏ switchgrass)', 'Jason Burris', L5.cc0,
        'Đây là phôi soma của cỏ switchgrass, không phải cà rốt. Các khối tròn màu trắng kem dính thành chùm là phôi soma: phôi sinh ra từ tế bào sinh dưỡng, không qua thụ tinh. Ở mô hình, em xem phôi soma cà rốt đổi dạng trong kính phóng của trạm 5.', { tab: 'carrot' }),
      P5('Plant tissue cultures, National Center for Genetic Resources Preservation, USDA.jpg', 'Cây con nuôi cấy mô trong hộp nuôi', 'USDA, Lance Cheung', L5.by2,
        'Các hộp trong suốt chứa cây con đang lớn trên môi trường nuôi, chụp ở một cơ sở của Bộ Nông nghiệp Mỹ; trang ảnh gốc không ghi tên loài. Giai đoạn này giống trạm 6 của mô hình: cây con đã có thân, lá, rễ nhưng vẫn sống trong hộp nuôi.', { tab: 'carrot' }),
      P5('Banana plantlets transferred to soil (with vermicompost) from plant media.jpg', 'Cây con vừa chuyển từ môi trường nuôi ra đất (cây chuối)', 'Joydeep', L5.sa3,
        'Đây là cây chuối, không phải cà rốt. Trang ảnh gốc ghi đây là bước luyện cây: cây con lấy khỏi môi trường nuôi được trồng ra đất có trộn phân trùn quế cho quen dần, sau đó mới đem ra ruộng. Bước này ứng với trạm 7 của mô hình.', { tab: 'carrot' }),
      P5('Dolly face closeup.jpg', 'Cừu Dolly (mẫu nhồi ở Bảo tàng Quốc gia Scotland, chụp năm 2009)', 'Toni Barros', L5.sa2,
        'Sau khi chết, Dolly được nhồi và trưng bày ở Bảo tàng Quốc gia Scotland. Em nhìn màu mặt: trắng, như cừu Finn Dorset cho nhân; cừu cho noãn bào và cừu mang thai hộ đều thuộc giống mặt đen.', { tab: 'dolly' })
    ],
    TBM52: [
      P5('Human blastocyst.jpg', 'Phôi nang người dưới kính hiển vi', 'J. Conaghan (ảnh trên trang của NIH)', L5.pd,
        'Quả cầu rỗng có thành mỏng là lớp dưỡng bào; khối sẫm ở phía trên bên phải là khối tế bào bên trong; vùng sáng ở giữa là khoang chứa dịch. Ảnh không có thước tỉ lệ. Ở mô hình, em bật «Cắt đôi phôi nang» để thấy đúng ba phần này.', { tab: 'embryo' }),
      P5('Humanstemcell.JPG', 'Cụm tế bào gốc phôi người (dòng H9) trong đĩa nuôi', 'Ryddragyn', L5.pd,
        'Cụm tròn đặc ở giữa là tế bào gốc phôi người; các tế bào hình thoi dài xung quanh là nguyên bào sợi chuột, dùng làm lớp nền nuôi (theo trang ảnh gốc; vật kính 10X). Ở mô hình, em bấm «Lấy khối tế bào bên trong ra nuôi» để xem các tế bào này từ đâu ra.', { tab: 'embryo' }),
      P5('Trilineage hematopoiesis, annotated.jpg', 'Tuỷ xương người: ba dòng tế bào máu đang được tạo', 'Mikael Häggström, M.D.', L5.cc0,
        'Chữ trên ảnh là tiếng Anh. «Megakaryocyte» là tế bào nhân khổng lồ: rất to, nhân chia thuỳ. «Eosinophil myelocyte» là một tế bào non của dòng bạch cầu ưa acid. «Orthochromatic erythroblast» là một tế bào dòng hồng cầu còn nhân. Em so cỡ của tế bào nhân khổng lồ với các tế bào quanh nó, rồi so với mô hình.', { tab: 'marrow' }),
      P5('Normal Adult Blood Smear.JPG', 'Tiêu bản máu người trưởng thành khoẻ mạnh (nhuộm Giemsa)', 'Keith Chambers', L5.sa3,
        'Hầu hết là hồng cầu: tròn, màu hồng, ở giữa nhạt hơn ngoài rìa vì hồng cầu mỏng ở giữa. Ba tế bào bắt màu tím là bạch cầu. Em đếm thử xem trong ảnh hồng cầu nhiều gấp bao nhiêu lần bạch cầu.', { tab: 'marrow' }),
      P5('Red White Blood cells.jpg', 'Hồng cầu, tiểu cầu và bạch cầu dưới kính hiển vi điện tử quét', 'Electron Microscopy Facility, National Cancer Institute at Frederick', L5.pd,
        'Từ trái sang: hồng cầu hình đĩa lõm, tiểu cầu đang có nhiều tua, bạch cầu hình cầu. Ảnh đã được tô màu. Em so cỡ của ba vật này với nhau, rồi so với mô hình: hồng cầu 7–8 µm, tiểu cầu 2–4 µm.', { tab: 'marrow' }),
      P5('Human iPS cells colonies.png', 'Cụm tế bào iPS người trong đĩa nuôi', 'Hale C, Yeung A, Goulding D, Pickard D, Alasoo K, Powrie F, Dougan G, Mukhopadhyay S (PLOS ONE, 2015)', L5.by4,
        'Cụm tròn gồm các tế bào nhỏ xếp khít ở giữa ảnh là tế bào iPS người; các tế bào hình thoi ở nền là nguyên bào sợi chuột (theo trang ảnh gốc). Mô hình vẽ cụm tế bào iPS và nguyên bào sợi theo hai hình dạng này.', { tab: 'switch' })
    ]
  });
  NL.CHALLENGE = Object.assign(NL.CHALLENGE || {}, {
    TBM51: {
      spots: { tab: 'carrot', items: [['Mẫu cấy', 'Đoạn thân non cắt từ cây mầm, đặt lên môi trường nuôi'], ['Mô sẹo', 'Khối tế bào chưa có tổ chức mọc ra từ mẫu cấy'], ['Cụm tế bào', 'Bình lắc đầu tiên, môi trường lỏng còn 2,4-D'], ['Khối sinh phôi', 'Bình lắc thứ hai, môi trường đã bỏ 2,4-D'],
        ['Phôi soma', 'Đĩa nhỏ, nơi phôi đổi từ hình cầu sang hình tim, hình thuỷ lôi'], ['Cây con', 'Bình có môi trường đặc, nơi phôi nảy mầm'], ['Cây trong chậu', 'Cây đã luyện xong, trồng ra đất']] },
      steps: { t: 'Xếp bảy chặng theo đúng thứ tự, từ cây mầm tới cây trong chậu', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ việc làm đầu tiên.', items: ['Cắt một đoạn trụ dưới lá mầm của cây mầm, đặt lên môi trường có 2,4-D', 'Mẫu cấy tạo mô sẹo (ít nhất 40 ngày, trong tối)', 'Đánh rời mô sẹo trong môi trường lỏng còn 2,4-D, lắc 7 ngày: cụm tế bào', 'Chuyển sang môi trường lỏng không có 2,4-D, lắc 7 ngày: khối sinh phôi',
          'Phôi soma lớn dần: hình cầu, hình tim, hình thuỷ lôi, có lá mầm', 'Chuyển phôi sang môi trường đặc: phôi nảy mầm thành cây con', 'Luyện cây rồi trồng ra đất: cây trưởng thành'],
        done: 'Cả cây mới sinh ra từ tế bào sinh dưỡng của một đoạn thân non: đó là tính toàn năng của tế bào thực vật.' }
    },
    TBM52: {
      spots: { tab: 'marrow', items: [['gốc tạo máu', 'Tế bào đa năng, nguồn của mọi tế bào máu'], ['dòng tuỷ', 'Tế bào gốc cho ra hồng cầu, tiểu cầu, bạch cầu hạt, bạch cầu đơn nhân'], ['dòng lympho', 'Tế bào gốc cho ra tế bào T, B và NK'], ['Hồng cầu', 'Tế bào hình đĩa lõm hai mặt, không có nhân'],
        ['Tiểu cầu', 'Mảnh tế bào chất nhỏ, không phải là tế bào'], ['Trung tính', 'Bạch cầu nhiều nhất trong máu, nhân chia 2–5 thuỳ'], ['Ưa acid', 'Bạch cầu có hạt bắt màu đỏ cam với eosin'], ['Ưa kiềm', 'Bạch cầu hiếm nhất, hạt to màu xanh đậm tới tím'], ['Đơn nhân', 'Bạch cầu lớn nhất, nhân hình móng ngựa'], ['=Lympho', 'Bạch cầu nhỏ nhất trên cây (6–9 µm), nhân không chia thuỳ']] },
      steps: { t: 'Xếp sáu việc theo đúng thứ tự, từ hợp tử tới lúc phôi bám vào tử cung', sub: 'Chạm vào các thẻ bên phải theo đúng thứ tự, bắt đầu từ việc xảy ra đầu tiên.', items: ['Hợp tử: một tế bào, toàn năng', 'Phân cắt thành 2, 4, 8 tế bào; tổng thể tích không tăng', 'Phôi dâu 16 tế bào tới tử cung (khoảng ngày 3)', 'Phôi nang khoảng 100 tế bào: có dưỡng bào, khối tế bào bên trong và khoang chứa dịch',
          'Dưỡng bào tiết enzyme phá màng trong suốt, phôi thoát ra', 'Phôi nang bám vào thành tử cung (cuối tuần 1)'],
        done: 'Từ một tế bào toàn năng, sau một tuần phôi đã có hai nhóm tế bào đi hai hướng: dưỡng bào nuôi phôi, khối tế bào bên trong thành cơ thể.' }
    }
  });
  NL.QUIZ = Object.assign(NL.QUIZ || {}, {
    TBM51: [
      { q: 'Tính toàn năng của tế bào thực vật là gì?', o: ['Khả năng một tế bào phát triển thành cả một cây hoàn chỉnh', 'Khả năng của tế bào quang hợp mạnh hơn khi có nhiều ánh sáng', 'Khả năng của tế bào sống được trong mọi loại môi trường nuôi', 'Khả năng của tế bào phân chia mãi mà không bao giờ biệt hoá'], a: 0,
        e: 'Tế bào thực vật, kể cả tế bào đã biệt hoá, còn giữ đủ thông tin di truyền của cả cây. Gặp điều kiện nuôi thích hợp, nó có thể phân chia và phát triển thành một cây hoàn chỉnh. Ở mô hình, cả cây cà rốt sinh ra từ tế bào của một đoạn thân non.', h: 'Ở tab «Từ mẩu mô tới cây», em chạy hết quy trình và đọc dòng chữ cuối.' },
      { q: 'Trong quy trình tạo phôi soma ở cà rốt, mẫu cấy được cắt từ phần nào của cây mầm?', o: ['Phiến lá mầm đã xoè rộng', 'Đoạn trụ dưới lá mầm', 'Chóp của rễ mầm đang mọc', 'Lớp vỏ hạt còn dính lại'], a: 1,
        e: 'Người ta cắt một đoạn trụ dưới lá mầm dài 2 cm, tức đoạn thân non nằm giữa rễ và lá mầm của cây mầm 7–10 ngày tuổi, rồi đặt lên môi trường nuôi (Calabuig-Serna và cs., 2023).', h: 'Em chạm vào cây mầm và vào mẫu cấy ở trạm 1.' },
      { q: 'Mô sẹo là gì?', o: ['Một phôi đã có rễ và có lá mầm', 'Một lớp vỏ cứng bao quanh vết cắt', 'Một khối tế bào chưa có tổ chức', 'Một cây con đã ra rễ ở trong bình'], a: 2,
        e: 'Mô sẹo là khối tế bào sinh ra khi các tế bào của mẫu cấy phân chia trở lại. Khối này chưa có tổ chức: chưa thành thân, lá hay rễ. Từ mô sẹo, người ta mới nuôi tiếp để có phôi.', h: 'Em chạm vào các khối sần ở trạm 2.' },
      { q: 'Ở quy trình trên mô hình, chất nào trong môi trường làm mẫu cấy cà rốt tạo mô sẹo?', o: ['Đường sucrose', 'Agar', 'Nước cất', '2,4-D'], a: 3,
        e: 'Chất 2,4-D là một auxin tổng hợp. Có 2,4-D (0,2 mg/L) trong môi trường, các tế bào của mẫu cấy phân chia thành mô sẹo. Đường sucrose nuôi tế bào, agar làm đặc môi trường; hai chất đó không quyết định việc tạo mô sẹo.', h: 'Em tắt công tắc «Bước 1: môi trường có 2,4-D» và xem trạm 2.' },
      { q: 'Nếu môi trường ở bước 1 không có 2,4-D, đoạn trụ dưới lá mầm cà rốt sẽ thế nào?', o: ['Ra rễ ở một đầu, không tạo mô sẹo', 'Tạo mô sẹo nhanh hơn hẳn bình thường', 'Thành phôi hình tim ngay trong vài giờ', 'Ra hoa sau vài ngày nuôi ở trong tối'], a: 0,
        e: 'Trên môi trường không có 2,4-D, mẫu cấy chỉ ra rễ ở một đầu và không tạo mô sẹo (Jiménez và Bangerth, 2001). Không có mô sẹo thì quy trình dừng lại ở đó.', h: 'Em tắt công tắc «Bước 1: môi trường có 2,4-D».' },
      { q: 'Muốn các cụm tế bào cà rốt phát triển thành phôi, người ta làm gì với 2,4-D?', o: ['Tăng lượng 2,4-D lên gấp đôi', 'Bỏ 2,4-D khỏi môi trường', 'Giữ nguyên lượng 2,4-D như cũ', 'Thay 2,4-D bằng muối ăn'], a: 1,
        e: 'Có 2,4-D thì mô tiếp tục tăng sinh ở dạng chưa có tổ chức. Phôi chỉ phát triển tiếp khi tế bào được chuyển sang môi trường không có 2,4-D (Jiménez và cs., 2005).', h: 'Em tắt công tắc «Bước 4: bỏ 2,4-D» và xem quy trình dừng ở đâu.' },
      { q: 'Phôi soma cà rốt lần lượt có những dạng nào?', o: ['Hình tim → hình cầu → có lá mầm → hình thuỷ lôi', 'Hình thuỷ lôi → hình tim → hình cầu → có lá mầm', 'Hình cầu → hình tim → hình thuỷ lôi → có lá mầm', 'Có lá mầm → hình thuỷ lôi → hình tim → hình cầu'], a: 2,
        e: 'Phôi hình cầu còn tròn đều. Khi hai mầm lá mầm nhô lên, phôi có hình tim; phôi kéo dài thành hình thuỷ lôi, rồi hai lá mầm dài ra rõ rệt. Phôi soma đi qua các dạng giống phôi trong hạt.', h: 'Em xem kính phóng ở trạm 5 khi kéo thanh «Tua».' },
      { q: 'Tế bào lá và tế bào rễ củ của cùng một cây cà rốt có bao nhiêu nhiễm sắc thể?', o: ['Lá 18, rễ củ 9', 'Lá 9, rễ củ 18', 'Lá 36, rễ củ 18', 'Đều có 18'], a: 3,
        e: 'Mọi tế bào sinh dưỡng của cây đều sinh ra nhờ nguyên phân nên mang cùng một bộ nhiễm sắc thể: ở cà rốt là 2n = 18. Tế bào lá và tế bào rễ củ khác nhau ở gene đang hoạt động, không khác ở số nhiễm sắc thể.', h: 'Ở tab «Một tế bào, đủ bộ gene», em đổi ô «Tế bào lấy từ».' },
      { q: 'Khi tạo cừu Dolly, người ta đưa gì vào noãn bào đã bỏ nhiễm sắc thể?', o: ['Một tinh trùng của cừu mặt trắng', 'Nhân của một tế bào tuyến vú', 'Ti thể của cừu mang thai hộ', 'Một đoạn DNA của vi khuẩn'], a: 1,
        e: 'Tế bào tuyến vú của cừu mặt trắng được đặt sát noãn bào đã bỏ nhiễm sắc thể; xung điện làm hai tế bào dung hợp, nhờ đó nhân của tế bào tuyến vú vào trong noãn bào. Không có tinh trùng, không có thụ tinh.', h: 'Ở tab «So với cừu Dolly», em xem bước 3.' },
      { q: 'Vì sao cừu Dolly có mặt trắng dù được một cừu mặt đen mang thai?', o: ['Vì cừu con nào lúc mới sinh cũng có mặt màu trắng', 'Vì thức ăn của cừu mẹ làm đổi màu mặt của cừu con', 'Vì DNA trong nhân của Dolly là của cừu mặt trắng', 'Vì noãn bào dùng để tạo Dolly lấy từ cừu mặt trắng'], a: 2,
        e: 'Nhân của tế bào tuyến vú lấy từ cừu Finn Dorset mặt trắng, nên bộ gene trong nhân của Dolly là của cừu đó. Noãn bào và cừu mang thai hộ đều thuộc giống mặt đen, nhưng không góp DNA trong nhân.', h: 'Em chạy tới bước 6 ở tab «So với cừu Dolly».' }
    ],
    TBM52: [
      { q: 'Tế bào nào sau đây là toàn năng?', o: ['Hợp tử', 'Hồng cầu', 'Tế bào gốc tạo máu', 'Bạch cầu trung tính'], a: 0,
        e: 'Hợp tử tạo được mọi tế bào cần cho cả cơ thể phát triển nên là toàn năng. Tế bào gốc tạo máu chỉ là đa năng: nó cho ra các loại tế bào máu. Hồng cầu và bạch cầu trung tính là tế bào đã biệt hoá.', h: 'Ở tab «Từ hợp tử tới phôi nang», em đọc ô «Ba mức tiềm năng».' },
      { q: 'Phôi nang gồm những phần nào?', o: ['Chỉ một khối tế bào đặc giống nhau, không có khoang nào ở giữa', 'Dưỡng bào, khối tế bào bên trong, khoang chứa dịch', 'Một tế bào rất lớn có nhiều nhân nằm trong màng trong suốt', 'Ba lá phôi đã biệt hoá thành da, cơ và hệ thần kinh hoàn chỉnh'], a: 1,
        e: 'Khi có khoảng 100 tế bào, phôi thành một quả cầu rỗng: lớp ngoài là dưỡng bào, bên trong có một cụm tế bào gọi là khối tế bào bên trong và một khoang chứa dịch.', h: 'Em bật «Cắt đôi phôi nang để nhìn vào trong».' },
      { q: 'Trong thời gian phân cắt, tổng thể tích của phôi người thay đổi thế nào?', o: ['Tăng gấp đôi sau mỗi lần chia', 'Giảm đi một nửa sau mỗi lần chia', 'Không tăng', 'Tăng gấp 100 lần khi thành phôi nang'], a: 2,
        e: 'Trong thời gian phân cắt, phôi vẫn nằm trong màng trong suốt và tổng thể tích của phôi không tăng. Số tế bào tăng gấp đôi sau mỗi lần chia, vì vậy mỗi tế bào con nhỏ hơn tế bào mẹ.', h: 'Em kéo thanh «Tua» và nhìn cỡ của từng tế bào.' },
      { q: 'Khối tế bào bên trong của phôi nang về sau phát triển thành gì?', o: ['Nhau thai', 'Màng trong suốt', 'Túi đệm', 'Cơ thể phôi'], a: 3,
        e: 'Khối tế bào bên trong phát triển thành phôi, tức cơ thể của em bé. Lớp dưỡng bào bên ngoài thành túi đệm và phần thai của nhau thai. Màng trong suốt thì bị phá đi trước khi phôi làm tổ.', h: 'Em chạm vào khối màu tím sau khi cắt đôi phôi nang.' },
      { q: 'Ở người lớn, tế bào gốc tạo máu nằm chủ yếu ở đâu?', o: ['Tuỷ đỏ xương', 'Thành tim', 'Vỏ não', 'Lớp biểu bì da'], a: 0,
        e: 'Sau khi sinh, máu được tạo chủ yếu ở tuỷ đỏ xương. Ở người lớn đó là tuỷ của xương sọ, xương chậu, đốt sống, xương ức và đầu gần của xương đùi, xương cánh tay.', h: 'Ở tab «Cây tế bào máu», em chạm vào tế bào màu vàng cam trên cùng.' },
      { q: 'Khi tế bào gốc tạo máu phân chia, hai tế bào con có số phận thế nào?', o: ['Cả hai cùng trở thành hồng cầu ngay lập tức', 'Một vẫn là tế bào gốc, một đi biệt hoá', 'Cả hai cùng chết đi chỉ sau vài giờ', 'Cả hai cùng trở thành tế bào thần kinh ở tuỷ sống'], a: 1,
        e: 'Một tế bào con ở lại làm tế bào gốc tạo máu, nhờ đó việc tạo máu tiếp diễn suốt đời. Tế bào con kia trở thành tế bào gốc dòng tuỷ hoặc dòng lympho rồi biệt hoá tiếp.', h: 'Em bấm «Cho tế bào gốc phân chia» và nhìn tế bào ở trên cùng.' },
      { q: 'Yếu tố nào thúc tuỷ xương tạo hồng cầu khi cơ thể thiếu oxygen?', o: ['Thrombopoietin do gan tiết ra', 'Histamine trong hạt bạch cầu', 'Erythropoietin (EPO)', 'Heparin trong hạt bạch cầu'], a: 2,
        e: 'Khi thiếu oxygen, thận tiết erythropoietin (EPO); EPO thúc tuỷ xương tạo hồng cầu. Thrombopoietin thúc tạo tiểu cầu. Histamine và heparin là chất chứa trong hạt của bạch cầu ưa kiềm.', h: 'Em chọn tín hiệu «EPO» rồi cho tế bào gốc phân chia.' },
      { q: 'Tiểu cầu được tạo ra từ tế bào nào?', o: ['Bạch cầu đơn nhân trong máu', 'Tế bào lympho ở hạch', 'Hồng cầu già ở lách', 'Tế bào nhân khổng lồ'], a: 3,
        e: 'Tế bào nhân khổng lồ nằm trong tuỷ xương, to 50–100 µm. Nó thò các nhánh tế bào chất qua thành mao mạch và nhả ra từng mảnh nhỏ; mỗi mảnh là một tiểu cầu. Một tế bào cho 2 000–3 000 tiểu cầu.', h: 'Em chọn tín hiệu «Thrombopoietin» rồi cho tế bào gốc phân chia.' },
      { q: 'Tế bào dòng hồng cầu còn nhân và bạch cầu trung tính của cùng một người khác nhau chủ yếu ở điểm nào?', o: ['Mỗi loại mang một bộ gene hoàn toàn khác nhau', 'Cùng bộ gene, khác ở gene đang hoạt động', 'Chỉ bạch cầu trung tính mới có DNA trong nhân', 'Chỉ tế bào dòng hồng cầu mới có nhiễm sắc thể'], a: 1,
        e: 'Hai loại tế bào này mang cùng một DNA. Chúng khác nhau vì mỗi loại chỉ biểu hiện một số gene: dòng hồng cầu tạo hemoglobin, bạch cầu trung tính tạo các protein trong hạt của nó như lysozyme.', h: 'Ở tab «Công tắc gene · iPS», em đổi ô «Đang xem» và nhìn bốn đèn.' },
      { q: 'Tế bào gốc vạn năng cảm ứng (iPS) được tạo ra bằng cách nào?', o: ['Lấy khối tế bào bên trong của phôi nang ra nuôi', 'Cho hai tế bào trứng dung hợp với nhau', 'Đưa bốn yếu tố phiên mã vào tế bào đã biệt hoá', 'Chiếu tia tử ngoại vào tế bào gốc tạo máu'], a: 2,
        e: 'Takahashi và Yamanaka đưa bốn yếu tố phiên mã (Oct3/4, Sox2, Klf4, c-Myc) vào nguyên bào sợi và thu được tế bào vạn năng. Lấy khối tế bào bên trong của phôi nang ra nuôi thì được tế bào gốc phôi, không phải tế bào iPS.', h: 'Ở tab «Công tắc gene · iPS», em bấm «Đưa 4 yếu tố vào nguyên bào sợi».' }
    ]
  });
})();
