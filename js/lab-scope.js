// Kính hiển vi ảo dùng chung cho các lab tầng 4′ (dựng 29/12/2026; bài nền là TB11 «Sử dụng kính hiển vi»).
// - NL.scope.art(api, g, x, y, s)      : hình kính hiển vi quang học nhìn nghiêng, có 8 bộ phận chạm được
// - NL.scope.view(api, g, opt)         : thị trường tròn. Mẫu vật vẽ bằng Canvas 2D theo toạ độ micromet; ảnh quay 180° so với vật;
//                                        lệch tiêu cự thì ảnh mờ (CSS blur). Thị trường là <canvas> HTML đặt đè lên vòng tròn giữ chỗ trong cảnh SVG.
// - NL.scope.controls(api, V, opt)     : bảng điều khiển (vật kính, ốc chỉnh thô, ốc chỉnh tinh, đẩy lam)
// - NL.scope.rng, blob, speck          : đồ nghề vẽ mẫu vật
// Quang học dùng trong mô phỏng (số tính, không phải số đo của một chiếc kính cụ thể):
//   đường kính vùng nhìn thấy trên mẫu = số trường của thị kính (18 mm) ÷ độ phóng đại vật kính → 4×: 4,5 mm; 10×: 1,8 mm; 40×: 0,45 mm; 100×: 0,18 mm
//   thước thị kính của kính ảo dài 8 mm chia 100 vạch → một vạch ứng với 80 µm ÷ độ phóng đại vật kính (4×: 20 µm; 10×: 8 µm; 40×: 2 µm; 100×: 0,8 µm).
//   Chọn 8 mm (không phải 10 mm) để khi hiệu chuẩn với thước vật kính (mỗi khoảng 10 µm), học sinh phải tìm cặp vạch trùng nhau rồi tự tính, không ra sẵn số tròn 1 : 1.
// - NL.scope.band(api, V, ph)          : khung «vùng quanh thước thị kính, phóng to» để đọc được cả 100 vạch (dùng khi hiệu chuẩn và khi đo)
// - NL.scope.still(spec, opt)          : ảnh tĩnh của một mẫu ở một vật kính (đưa vào thẻ giải thích, bảng so sánh)
window.NL = window.NL || {};
NL.scope = (function () {
  const FN = 18, GRAT = 8;   // số trường của thị kính (mm); chiều dài thước thị kính (mm, chia 100 vạch)
  // band: màu vòng nhận biết trên vật kính; len: chiều dài vẽ; gain: độ mờ (px) cho mỗi đơn vị lệch tiêu cự; tol: khoảng lệch còn coi là nét; par: độ lệch đồng tiêu
  const OBJ = {
    4: { band: '#D9423B', len: 30, gain: 1.0, tol: 0.6, par: 0, br: 1 },
    10: { band: '#E8C22E', len: 40, gain: 2.6, tol: 0.25, par: 0.4, br: 1 },
    40: { band: '#4FA3E0', len: 54, gain: 9, tol: 0.08, par: -0.55, br: 0.74 },
    100: { band: '#F4F4F4', len: 58, gain: 20, tol: 0.045, par: 0.3, br: 0.62 }
  };
  const fov = o => FN * 1000 / o;                 // µm
  const gratUm = (o, mm) => (mm || GRAT) * 10 / o;   // µm trên mẫu ứng với một vạch thước thị kính
  // bộ sinh số giả ngẫu nhiên có hạt giống: cùng hạt giống thì mẫu vật vẽ ra giống hệt nhau ở mọi lần vẽ
  function rng(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // số giả ngẫu nhiên theo ô lưới (ix, iy): dùng để vẽ mô, đám tế bào trải rộng mà không phải lưu danh sách
  function hash(ix, iy, k) { let h = (ix * 374761393 + iy * 668265263 + (k || 0) * 2147483647) | 0; h = (h ^ h >>> 13) * 1274126177 | 0; return ((h ^ h >>> 16) >>> 0) / 4294967296; }
  // đường khép kín lồi lõm nhẹ quanh (x, y): n điểm, bán kính r, độ méo j (0..1), dùng cho tế bào, vết mực, hạt bụi
  function blob(c, x, y, r, n, j, rnd, rot) {
    const pts = []; for (let i = 0; i < n; i++) { const a = (rot || 0) + i / n * Math.PI * 2, q = r * (1 - j + rnd() * 2 * j); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    c.beginPath();
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) c.moveTo(mx, my); else c.quadraticCurveTo(p[0], p[1], mx, my); }
    const p = pts[0], q = pts[1]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); c.closePath();
    return pts;
  }

  // =====================================================================================================
  // THỊ TRƯỜNG
  // opt: { cx, cy, R (toạ độ cảnh), spec (mẫu vật), obj, coarse, z (vị trí nét), x, y, onChange }
  // spec: { w, h (vùng có mẫu, µm, tâm ở 0,0), bg, draw(c, v), hit(px, py, v) → bộ phận, slide: hình lam nhìn bằng mắt thường }
  // =====================================================================================================
  function view(api, g, opt) {
    const R = opt.R, cx = opt.cx, cy = opt.cy;
    // opt.hidden: không hiện thị trường tròn (cảnh đo chỉ dùng khung phóng to); V vẫn giữ trạng thái của kính
    if (!opt.hidden) api.el('circle', { cx, cy, r: R + 12, fill: '#1B2026', stroke: '#0C0F12', 'stroke-width': 3 }, g);
    const ph = api.el('circle', { cx, cy, r: opt.hidden ? 0.4 : R, fill: opt.hidden ? 'none' : '#07090B' }, g);
    const host = document.getElementById('labStage');
    const wrap = document.createElement('div'); wrap.className = 'scope-wrap';
    const cv = document.createElement('canvas'), ov = document.createElement('canvas'); ov.className = 'scope-ov';
    wrap.appendChild(cv); wrap.appendChild(ov); host.appendChild(wrap); if (opt.hidden) wrap.style.display = 'none';
    const S = {
      obj: opt.obj || 4, coarse: opt.coarse != null ? opt.coarse : 16, fine: 0, z: opt.z != null ? opt.z : 52,
      x: opt.x || 0, y: opt.y || 0, spec: opt.spec || null, on: opt.on !== false, grat: false, gratMm: opt.gratMm || GRAT, dark: false, marks: [], ring: null, box: null, lock: {}, t: 0
    };
    let size = 0, dirty = true, dead = false, raf = 0, dpr = 1, anim = null;
    const touch = () => { dirty = true; V.rev++; };   // V.rev tăng mỗi lần hình cần vẽ lại (khung phóng to dựa vào số này)
    const listeners = [];
    const V = {
      S, el: wrap, canvas: cv, rev: 0,
      // S.af: kính đã được chỉnh nét sẵn và giữ nét khi đổi vật kính (dùng ở các cảnh đo, nơi việc chỉnh nét không phải là điều cần học)
      get defocus() { return S.af ? 0 : S.coarse + S.fine - (S.z + OBJ[S.obj].par); },
      get sharp() { return S.on && Math.abs(V.defocus) <= OBJ[S.obj].tol; },
      get blur() { return Math.min(26, Math.max(0, Math.abs(V.defocus) - OBJ[S.obj].tol * 0.5) * OBJ[S.obj].gain); },
      get mag() { return S.obj * 10; },
      get size() { return size; },                // bề ngang thị trường trên màn hình (px CSS)
      fov: () => fov(S.obj), gratUm: () => gratUm(S.obj, S.gratMm),
      set(o) { Object.assign(S, o); clamp(); touch(); fire(); },
      onChange(f) { listeners.push(f); },
      redraw() { touch(); },
      // điểm của mẫu (µm) đang nằm dưới điểm (px, py) của thị trường; gốc px ở góc trên trái, theo px CSS
      toSpec(px, py) { const k = size / fov(S.obj); return { x: S.x - (px - size / 2) / k, y: S.y - (py - size / 2) / k }; },
      toScreen(x, y) { const k = size / fov(S.obj); return { x: size / 2 - (x - S.x) * k, y: size / 2 - (y - S.y) * k }; },
      // đẩy lam theo hướng mắt thường nhìn bàn kính: dx > 0 sang phải, dy > 0 về phía người soi (µm)
      push(dx, dy) { S.x -= dx; S.y -= dy; clamp(); touch(); fire(); },
      mark(x, y, text, color) { S.marks.push({ x, y, text, color: color || '#FFE066' }); touch(); },
      clearMarks() { S.marks = []; S.ring = null; S.box = null; touch(); },
      boxAt(x0, y0, x1, y1, color) { S.box = x0 == null ? null : { x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1), color }; touch(); },
      ringAt(x, y, r, color) { S.ring = x == null ? null : { x, y, r, color: color || '#FFD54A' }; touch(); },
      // chụp ảnh thị trường hiện tại (ảnh JPEG nhỏ, đã kèm độ mờ đang có)
      snap(px) {
        const n = px || 240, t = document.createElement('canvas'); t.width = t.height = n; const c = t.getContext('2d');
        c.save(); c.beginPath(); c.arc(n / 2, n / 2, n / 2, 0, 7); c.clip(); c.drawImage(cv, 0, 0, n, n); c.restore();
        try { return t.toDataURL('image/jpeg', 0.82); } catch (e) { return ''; }
      },
      tapHandler: null,
      destroy() { dead = true; cancelAnimationFrame(raf); wrap.remove(); }
    };
    function fire() { listeners.forEach(f => f(V)); if (opt.onChange) opt.onChange(V); }
    function clamp() {
      S.coarse = Math.max(0, Math.min(100, S.coarse)); S.fine = Math.max(-3, Math.min(3, S.fine));
      if (S.spec) { const hw = (S.spec.w || 4000) / 2 + fov(S.obj) * 0.2, hh = (S.spec.h || 4000) / 2 + fov(S.obj) * 0.2; S.x = Math.max(-hw, Math.min(hw, S.x)); S.y = Math.max(-hh, Math.min(hh, S.y)); }
    }
    function render() {
      const D = cv.width, o = S.obj, k = D / fov(o), c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = S.dark ? '#040506' : ((S.spec && S.spec.bg) || '#F2F4EC'); c.fillRect(0, 0, D, D);
      if (S.spec && S.on) {
        // ảnh quay 180° so với vật: điểm p của mẫu hiện ở tâm − (p − s) × k
        c.setTransform(-k, 0, 0, -k, D / 2 + S.x * k, D / 2 + S.y * k);
        const hw = fov(o) / 2 * 1.03;
        c.save();
        try { S.spec.draw(c, { x0: S.x - hw, x1: S.x + hw, y0: S.y - hw, y1: S.y + hw, k, obj: o, dark: S.dark, t: S.t, px: D, pw: D, ph: D }); } catch (e) { if (!V._err) { V._err = e; console.error('scope draw', e); } }
        c.restore();
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      // mép thị trường tối dần
      const gr = c.createRadialGradient(D / 2, D / 2, D * 0.34, D / 2, D / 2, D * 0.5);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, S.dark ? 'rgba(0,0,0,.5)' : 'rgba(20,24,16,.2)'); c.fillStyle = gr; c.fillRect(0, 0, D, D);
      const b = V.blur * (size / 420);
      const br = S.dark ? 1 : OBJ[o].br * (S.lampK || 1);
      cv.style.filter = (b > 0.25 ? `blur(${b.toFixed(2)}px) ` : '') + (br < 0.995 ? `brightness(${br.toFixed(2)})` : '') || 'none';
      // lớp trên: thước thị kính, vòng khoanh, nhãn (không bị làm mờ)
      const u = ov.getContext('2d'); u.setTransform(1, 0, 0, 1, 0, 0); u.clearRect(0, 0, D, D); u.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fz = Math.max(10.5, size * 0.04);
      if (S.grat) {
        const L = size * S.gratMm / FN, x0 = size / 2 - L / 2, y0 = size / 2;
        u.strokeStyle = '#111'; u.fillStyle = '#111'; u.lineWidth = Math.max(1, size / 420);
        u.beginPath(); u.moveTo(x0, y0); u.lineTo(x0 + L, y0);
        for (let i = 0; i <= 100; i++) { const x = x0 + L * i / 100, h = i % 10 === 0 ? size * 0.042 : i % 5 === 0 ? size * 0.03 : size * 0.018; u.moveTo(x, y0); u.lineTo(x, y0 - h); }
        u.stroke();
        u.font = `700 ${fz * 0.82}px 'Baloo 2', sans-serif`; u.textAlign = 'center';
        // số trên thước: viết cách 10 vạch khi đủ chỗ; thị trường nhỏ thì chỉ viết 0, 50, 100; nhỏ nữa thì để trống (số đọc ở khung phóng to)
        const gap = L / 10, need = fz * 0.82 * 1.75, stepN = gap >= need ? 10 : gap * 5 >= need * 1.2 ? 50 : 0;
        if (stepN) for (let i = 0; i <= 100; i += stepN) u.fillText(String(i), x0 + L * i / 100, y0 - size * 0.05);
      }
      if (S.zbox) { const kk = size / fov(o), w = S.zbox.w * kk, h = S.zbox.h * kk; u.strokeStyle = S.dark ? '#FFE27A' : '#E8A300'; u.lineWidth = 2; u.setLineDash([6, 4]); u.strokeRect(size / 2 - w / 2, size / 2 - h / 2, w, h); u.setLineDash([]); }
      if (S.box) { const a = V.toScreen(S.box.x1, S.box.y1), b = V.toScreen(S.box.x0, S.box.y0); u.strokeStyle = S.box.color || '#FFD54A'; u.lineWidth = 2.5; u.setLineDash([7, 5]); u.strokeRect(a.x - 3, a.y - 3, b.x - a.x + 6, b.y - a.y + 6); u.setLineDash([]); }
      if (S.ring) { const p = V.toScreen(S.ring.x, S.ring.y), rr = Math.max(10, S.ring.r * size / fov(o)); u.strokeStyle = S.ring.color; u.lineWidth = 3; u.setLineDash([7, 5]); u.beginPath(); u.arc(p.x, p.y, rr, 0, 7); u.stroke(); u.setLineDash([]); }
      // nhãn: đặt lệch ra xa tâm của cụm điểm đã gắn để không che cấu trúc, rồi dịch cho các ô nhãn không đè lên nhau; mỗi nhãn có đường dẫn tới điểm của nó
      const pts = (S.hideMarks ? [] : S.marks).map(m => ({ m, p: V.toScreen(m.x, m.y) })).filter(q => Math.hypot(q.p.x - size / 2, q.p.y - size / 2) <= size / 2 - 6);
      if (pts.length) {
        u.font = `800 ${fz}px 'Baloo 2', sans-serif`;
        const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mx = pts.reduce((a, q) => a + q.p.x, 0) / pts.length, my = pts.reduce((a, q) => a + q.p.y, 0) / pts.length, boxes = [];
        const dots = pts.map(q => ({ x: q.p.x - 6, y: q.p.y - 6, w: 12, h: 12 }));
        const clash = (bx, by, w, h, list) => list.some(b => bx < b.x + b.w + 3 && bx + w + 3 > b.x && by < b.y + b.h + 3 && by + h + 3 > b.y);
        const inside = (bx, by, w, h) => Math.max(Math.hypot(bx - size / 2, by - size / 2), Math.hypot(bx + w - size / 2, by - size / 2), Math.hypot(bx - size / 2, by + h - size / 2), Math.hypot(bx + w - size / 2, by + h - size / 2)) <= size / 2 - 4;
        const TURN = [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2.1, -2.1, Math.PI];
        pts.forEach((q, i) => {
          let dx = q.p.x - mx, dy = q.p.y - my; const d = Math.hypot(dx, dy);
          const a0 = d < 4 ? -Math.PI / 2 + i * 1.9 : Math.atan2(dy, dx), w = u.measureText(q.m.text).width + 12, h = fz + 8, L0 = Math.max(40, size * 0.16);
          // thử lần lượt các chỗ đặt: xa dần và lệch dần khỏi hướng «ra xa tâm cụm điểm»; lấy chỗ đầu tiên nằm trọn trong vòng tròn, không đè ô nhãn khác và không che điểm nào
          let best = null;
          for (let r = 0; r < 6 && !best; r++) for (let t = 0; t < TURN.length && !best; t++) {
            const a = a0 + TURN[t], L = L0 + r * 12, bx = q.p.x + Math.cos(a) * L - w / 2, by = q.p.y + Math.sin(a) * L - h / 2;
            if (inside(bx, by, w, h) && !clash(bx, by, w, h, boxes) && !clash(bx, by, w, h, dots)) best = { x: bx, y: by };
          }
          if (!best) { let bx = cl(q.p.x + Math.cos(a0) * L0 - w / 2, 8, size - w - 8), by = cl(q.p.y + Math.sin(a0) * L0 - h / 2, 8, size - h - 8); for (let t = 0; t < 40 && !inside(bx, by, w, h); t++) { const vx = size / 2 - (bx + w / 2), vy = size / 2 - (by + h / 2), vl = Math.hypot(vx, vy) || 1; bx += vx / vl * 3; by += vy / vl * 3; } best = { x: bx, y: by }; }
          boxes.push({ x: best.x, y: best.y, w, h, q });
        });
        boxes.forEach(b => {
          const p = b.q.p, ax = cl(p.x, b.x, b.x + b.w), ay = cl(p.y, b.y, b.y + b.h);
          u.strokeStyle = b.q.m.color; u.lineWidth = 2.2; u.beginPath(); u.moveTo(p.x, p.y); u.lineTo(ax, ay); u.stroke();
          u.fillStyle = b.q.m.color; u.beginPath(); u.arc(p.x, p.y, 3.8, 0, 7); u.fill(); u.strokeStyle = 'rgba(20,30,40,.8)'; u.lineWidth = 1; u.stroke();
          u.fillStyle = 'rgba(20,30,40,.88)'; rr4(u, b.x, b.y, b.w, b.h, 6); u.fill();
          u.fillStyle = '#fff'; u.textAlign = 'left'; u.textBaseline = 'alphabetic'; u.fillText(b.q.m.text, b.x + 6, b.y + b.h - 6);
        });
      }
    }
    function rr4(u, x, y, w, h, r) { u.beginPath(); u.moveTo(x + r, y); u.arcTo(x + w, y, x + w, y + h, r); u.arcTo(x + w, y + h, x, y + h, r); u.arcTo(x, y + h, x, y, r); u.arcTo(x, y, x + w, y, r); u.closePath(); }
    function tick(now) {
      if (dead) return;
      if (!ph.isConnected || !NL.lab.isOpen) { V.destroy(); return; }
      const r = ph.getBoundingClientRect(), h = host.getBoundingClientRect(), d = Math.round(r.width);
      wrap.style.left = (r.left - h.left) + 'px'; wrap.style.top = (r.top - h.top) + 'px';
      if (d !== size && d > 20) {
        size = d; wrap.style.width = wrap.style.height = d + 'px';
        dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
        cv.width = cv.height = ov.width = ov.height = Math.round(d * dpr); touch();
      }
      if (S.spec && S.spec.live && S.on) { S.t = now / 1000; touch(); }
      if (anim) { const k = Math.min(1, (now - anim.t0) / anim.ms), e = k * k * (3 - 2 * k); anim.keys.forEach(q => { S[q] = anim.a[q] + (anim.b[q] - anim.a[q]) * e; }); touch(); fire(); if (k >= 1) { const f = anim.done; anim = null; if (f) f(); } }
      if (dirty && size) { dirty = false; render(); }
      raf = requestAnimationFrame(tick);
    }
    V.tween = (to, ms, done) => { const keys = Object.keys(to), a = {}; keys.forEach(q => { a[q] = S[q]; }); anim = { keys, a, b: to, ms: ms || 400, t0: performance.now(), done }; };
    // kéo trong thị trường: ảnh đi theo ngón tay (tức là lam bị đẩy theo chiều ngược lại); chạm: gọi tapHandler với toạ độ mẫu
    let pd = null;
    wrap.addEventListener('pointerdown', e => { if (S.lock.pan && !V.tapHandler) return; pd = { x: e.clientX, y: e.clientY, sx: S.x, sy: S.y, moved: 0 }; try { wrap.setPointerCapture(e.pointerId); } catch (er) { /* trình duyệt cũ */ } e.preventDefault(); });
    wrap.addEventListener('pointermove', e => {
      if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y; pd.moved = Math.max(pd.moved, Math.hypot(dx, dy));
      if (pd.moved < 7 || S.lock.pan) return;
      const k = size / fov(S.obj); S.x = pd.sx + dx / k; S.y = pd.sy + dy / k; clamp(); touch(); fire();
    });
    const up = e => {
      if (!pd) return; const m = pd.moved; pd = null;
      if (m < 7 && V.tapHandler) { const r = wrap.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; if (Math.hypot(px - size / 2, py - size / 2) <= size / 2) V.tapHandler(V.toSpec(px, py), px, py); }
    };
    wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', () => { pd = null; });
    clamp(); raf = requestAnimationFrame(tick);
    return V;
  }

  // =====================================================================================================
  // KHUNG PHÓNG TO QUANH THƯỚC THỊ KÍNH
  // Thị trường tròn trên màn hình điện thoại chỉ rộng vài trăm điểm ảnh nên không đọc nổi 100 vạch của thước thị kính.
  // Khung này vẽ lại dải giữa thị trường (nơi có thước) to lên: cả thước 0–100 nằm vừa bề ngang khung. Nó dùng chung trạng thái với V
  // (vật kính, vị trí lam, độ nét), nên kéo trong khung chính là đẩy lam từng chút một.
  // ph: hình chữ nhật giữ chỗ trong cảnh SVG. Trả về B: { toSpec, toScreen, tickX(i), tickOf(x), lock, lockY, onRelease, tapHandler, destroy }
  // =====================================================================================================
  function band(api, V, ph, opt) {
    opt = opt || {}; const S = V.S, host = document.getElementById('labStage');
    const wrap = document.createElement('div'); wrap.className = 'scope-band';
    const cv = document.createElement('canvas'), ov = document.createElement('canvas'); ov.className = 'scope-ov';
    wrap.appendChild(cv); wrap.appendChild(ov); host.appendChild(wrap);
    let W = 0, H = 0, dpr = 1, rev = -1, dead = false, raf = 0;
    // khung hiện đoạn thước từ vạch opt.from tới vạch opt.to (mặc định cả thước, dư mỗi đầu 3 vạch). Có thể xếp hai khung chồng nhau:
    // khung trên vạch 0–50, khung dưới vạch 50–100, để mỗi vạch rộng gấp đôi trên màn hình điện thoại.
    const B = {
      el: wrap, from: opt.from != null ? opt.from : -3, to: opt.to != null ? opt.to : 103, lock: false, lockY: false, onRelease: null, tapHandler: null, tag: opt.tag || '',
      get span() { return B.to - B.from; }, get w() { return W; }, get h() { return H; },
      kb: () => W / (B.span * V.gratUm()),                                   // điểm ảnh CSS cho mỗi µm của mẫu
      tickX: i => (i - B.from) * W / B.span,                                   // vị trí (px) của vạch thứ i trên thước thị kính
      tickOf: x => 50 + (S.x - x) / V.gratUm(),                                // điểm x của mẫu đang nằm ở vạch thứ mấy (số thực)
      xAtTick: (x, i) => x + (i - 50) * V.gratUm(),                            // vị trí lam (S.x) để điểm x của mẫu nằm đúng vạch i
      toSpec: (px, py) => ({ x: S.x - (px * B.span / W + B.from - 50) * V.gratUm(), y: S.y - (py - H / 2) / B.kb() }),
      toScreen: (x, y) => ({ x: B.tickX(B.tickOf(x)), y: H / 2 - (y - S.y) * B.kb() }),
      redraw() { rev = -1; },
      destroy() { dead = true; cancelAnimationFrame(raf); wrap.remove(); }
    };
    function render() {
      const c = cv.getContext('2d'), k = B.kb() * dpr;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = S.dark ? '#040506' : ((S.spec && S.spec.bg) || '#F2F4EC'); c.fillRect(0, 0, cv.width, cv.height);
      if (S.spec && S.on) {
        // điểm x của mẫu hiện ở px = (50 − from) × W ÷ span − (x − S.x) × kb
        c.setTransform(-k, 0, 0, -k, (50 - B.from) * cv.width / B.span + S.x * k, cv.height / 2 + S.y * k);
        const xa = B.toSpec(0, 0).x, xb = B.toSpec(W, 0).x, hh = H / 2 / B.kb() * 1.02;
        c.save();
        try { S.spec.draw(c, { x0: Math.min(xa, xb) - 6, x1: Math.max(xa, xb) + 6, y0: S.y - hh, y1: S.y + hh, k, obj: S.obj, dark: S.dark, t: S.t, px: cv.width, pw: cv.width, ph: cv.height, band: true }); } catch (e) { if (!B._err) { B._err = e; console.error('band draw', e); } }
        c.restore();
      }
      const zoom = W * FN * 100 / (B.span * S.gratMm) / 420, b = V.blur * zoom, br = S.dark ? 1 : OBJ[S.obj].br * (S.lampK || 1);
      cv.style.filter = (b > 0.25 ? `blur(${Math.min(30, b).toFixed(2)}px) ` : '') + (br < 0.995 ? `brightness(${br.toFixed(2)})` : '') || 'none';
      const u = ov.getContext('2d'); u.setTransform(1, 0, 0, 1, 0, 0); u.clearRect(0, 0, ov.width, ov.height); u.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ink = S.dark ? '#F2F2F2' : '#101010', y0 = H / 2, fz = Math.max(10, Math.min(15, W / 46));
      if (S.grat) {
        u.strokeStyle = ink; u.fillStyle = ink; u.lineWidth = Math.max(1, W / 620);
        const i0 = Math.max(0, Math.ceil(B.from)), i1 = Math.min(100, Math.floor(B.to)), step5 = W / B.span >= 7;
        u.beginPath(); u.moveTo(B.tickX(Math.max(0, B.from)), y0); u.lineTo(B.tickX(Math.min(100, B.to)), y0);
        for (let i = i0; i <= i1; i++) { const x = B.tickX(i), h = i % 10 === 0 ? H * 0.2 : i % 5 === 0 ? H * 0.145 : H * 0.095; u.moveTo(x, y0); u.lineTo(x, y0 - h); }
        u.stroke();
        u.font = `800 ${fz}px 'Baloo 2', sans-serif`; u.textAlign = 'center';
        for (let i = i0; i <= i1; i++) { if (i % 10 === 0) u.fillText(String(i), B.tickX(i), y0 - H * 0.2 - 4); else if (step5 && i % 5 === 0) { u.font = `700 ${fz * 0.78}px 'Baloo 2', sans-serif`; u.fillText(String(i), B.tickX(i), y0 - H * 0.145 - 3); u.font = `800 ${fz}px 'Baloo 2', sans-serif`; } }
      }
      if (B.tag) { u.font = `800 ${fz * 0.86}px 'Baloo 2', sans-serif`; const tw = u.measureText(B.tag).width + 12; u.fillStyle = 'rgba(20,30,40,.72)'; u.fillRect(6, 6, tw, fz + 6); u.fillStyle = '#fff'; u.textAlign = 'left'; u.fillText(B.tag, 12, 6 + fz); }
      // ô khoanh vật cần đo: tô vàng rất nhạt và chỉ kẻ nét đứt ở cạnh trên, cạnh dưới, để hai đầu của vật (chỗ phải đọc thước) không bị nét khoanh che
      if (S.box) { const a = B.toScreen(S.box.x1, S.box.y1), q = B.toScreen(S.box.x0, S.box.y0); u.fillStyle = 'rgba(255,208,60,.2)'; u.fillRect(a.x, a.y, q.x - a.x, q.y - a.y); u.strokeStyle = S.box.color || '#E8A300'; u.lineWidth = 2.5; u.setLineDash([7, 5]); u.beginPath(); u.moveTo(a.x, a.y + 2); u.lineTo(q.x, a.y + 2); u.moveTo(a.x, q.y - 2); u.lineTo(q.x, q.y - 2); u.stroke(); u.setLineDash([]); }
      if (S.ring) { const p = B.toScreen(S.ring.x, S.ring.y), rr = Math.max(8, S.ring.r * B.kb()); u.strokeStyle = S.ring.color; u.lineWidth = 3; u.setLineDash([7, 5]); u.beginPath(); u.arc(p.x, p.y, rr, 0, 7); u.stroke(); u.setLineDash([]); }
      (S.marks || []).forEach(m => {
        const p = B.toScreen(m.x, m.y); if (p.x < 4 || p.x > W - 4 || p.y < 4 || p.y > H - 4) return;
        u.font = `800 ${fz}px 'Baloo 2', sans-serif`; const w = u.measureText(m.text).width + 10, lx = Math.max(4, Math.min(W - w - 4, p.x - w / 2)), ly = Math.min(H - 6, p.y + fz + 14);
        u.fillStyle = m.color; u.beginPath(); u.arc(p.x, p.y, 3.5, 0, 7); u.fill();
        u.fillStyle = 'rgba(20,30,40,.86)'; u.fillRect(lx, ly - fz, w, fz + 6); u.fillStyle = '#fff'; u.textAlign = 'left'; u.fillText(m.text, lx + 5, ly);
      });
    }
    function tick() {
      if (dead) return;
      if (!ph.isConnected || !NL.lab.isOpen) { B.destroy(); return; }
      const r = ph.getBoundingClientRect(), h = host.getBoundingClientRect(), w = Math.round(r.width), hh = Math.round(r.height);
      wrap.style.left = (r.left - h.left) + 'px'; wrap.style.top = (r.top - h.top) + 'px';
      if ((w !== W || hh !== H) && w > 40) {
        W = w; H = hh; wrap.style.width = w + 'px'; wrap.style.height = hh + 'px';
        dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
        cv.width = ov.width = Math.round(w * dpr); cv.height = ov.height = Math.round(hh * dpr); rev = -1;
      }
      if (W && (rev !== V.rev || (S.spec && S.spec.live && S.on))) { rev = V.rev; render(); }
      raf = requestAnimationFrame(tick);
    }
    // kéo trong khung: ảnh đi theo ngón tay, tức là lam được đẩy rất ít (khung đã phóng to); chạm: gọi tapHandler với toạ độ mẫu
    let pd = null;
    wrap.addEventListener('pointerdown', e => { if (B.lock && !B.tapHandler) return; pd = { x: e.clientX, y: e.clientY, sx: S.x, sy: S.y, moved: 0 }; try { wrap.setPointerCapture(e.pointerId); } catch (er) { /* trình duyệt cũ */ } e.preventDefault(); });
    wrap.addEventListener('pointermove', e => {
      if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y; pd.moved = Math.max(pd.moved, Math.hypot(dx, dy));
      if (pd.moved < 5 || B.lock) return;
      V.set(B.lockY ? { x: pd.sx + dx / B.kb() } : { x: pd.sx + dx / B.kb(), y: pd.sy + dy / B.kb() });
    });
    wrap.addEventListener('pointerup', e => {
      if (!pd) return; const m = pd.moved; pd = null;
      if (m < 5) { if (B.tapHandler) { const r = wrap.getBoundingClientRect(); B.tapHandler(B.toSpec(e.clientX - r.left, e.clientY - r.top)); } return; }
      if (!B.lock && B.onRelease) B.onRelease();
    });
    wrap.addEventListener('pointercancel', () => { pd = null; });
    raf = requestAnimationFrame(tick);
    return B;
  }

  // Ảnh tĩnh của một mẫu ở vật kính o.obj, tâm thị trường tại (o.x, o.y) của mẫu; trả về <canvas> tròn cạnh o.px (mặc định 240)
  function still(spec, o) {
    o = o || {}; const px = o.px || 240, ob = o.obj || 10, k = px / fov(ob), x = o.x || 0, y = o.y || 0;
    const cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d');
    c.fillStyle = o.dark ? '#040506' : (spec.bg || '#F2F4EC'); c.fillRect(0, 0, px, px);
    c.setTransform(-k, 0, 0, -k, px / 2 + x * k, px / 2 + y * k);
    const hw = fov(ob) / 2 * 1.03; c.save();
    try { spec.draw(c, { x0: x - hw, x1: x + hw, y0: y - hw, y1: y + hw, k, obj: ob, dark: !!o.dark, t: 0, px, pw: px, ph: px }); } catch (e) { console.error('still draw', e); }
    c.restore(); c.setTransform(1, 0, 0, 1, 0, 0);
    const out = document.createElement('canvas'); out.width = out.height = px; const q = out.getContext('2d');
    q.save(); q.beginPath(); q.arc(px / 2, px / 2, px / 2 - 4, 0, 7); q.clip(); q.drawImage(cv, 0, 0);
    const gr = q.createRadialGradient(px / 2, px / 2, px * 0.34, px / 2, px / 2, px * 0.5); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, o.dark ? 'rgba(0,0,0,.5)' : 'rgba(20,24,16,.2)'); q.fillStyle = gr; q.fillRect(0, 0, px, px);
    q.restore(); q.strokeStyle = '#1B2026'; q.lineWidth = 7; q.beginPath(); q.arc(px / 2, px / 2, px / 2 - 4, 0, 7); q.stroke();
    return out;
  }
  // chuỗi <img> để đặt vào thẻ giải thích
  const stillImg = (spec, o, cssPx) => { let u = ''; try { u = still(spec, o).toDataURL('image/png'); } catch (e) { return ''; } return `<img src="${u}" alt="" style="width:${cssPx || 150}px;height:${cssPx || 150}px;display:block;margin:0 auto">`; };

  // =====================================================================================================
  // BẢNG ĐIỀU KHIỂN (cột bên phải)
  // opt: { objs: [4, 10, 40], pad: true, mag: true }
  // =====================================================================================================
  function controls(api, V, opt) {
    opt = opt || {}; const objs = opt.objs || [4, 10, 40], S = V.S;
    const d = api.panel('', 'slider-card scope-ctl');
    d.innerHTML = `<div class="sc-row"><span class="sc-lab">Vật kính</span><div class="sc-obj">${objs.map(o => `<button type="button" class="sc-o pop" data-o="${o}"><i style="background:${OBJ[o].band}"></i>${o}×${o === 100 ? ' dầu' : ''}</button>`).join('')}</div></div>
      <div class="sc-row sc-c"><span class="sc-lab">Ốc chỉnh thô</span><input type="range" class="sc-coarse" min="0" max="100" step="0.5" aria-label="Ốc chỉnh thô"></div>
      <div class="sc-row sc-f"><span class="sc-lab">Ốc chỉnh tinh</span><input type="range" class="sc-fine" min="-3" max="3" step="0.02" aria-label="Ốc chỉnh tinh"></div>
      <div class="sc-row sc-p"><span class="sc-lab">Đẩy lam</span><div class="sc-pad"><button type="button" class="pop" data-d="l" aria-label="Đẩy lam sang trái">◀</button><button type="button" class="pop" data-d="u" aria-label="Đẩy lam ra xa">▲</button><button type="button" class="pop" data-d="d" aria-label="Kéo lam lại gần">▼</button><button type="button" class="pop" data-d="r" aria-label="Đẩy lam sang phải">▶</button></div></div>
      <div class="sc-note"></div>`;
    const q = s => d.querySelector(s), coarse = q('.sc-coarse'), fine = q('.sc-fine'), note = q('.sc-note');
    if (opt.rows) { if (opt.rows.indexOf('coarse') < 0) q('.sc-c').style.display = 'none'; if (opt.rows.indexOf('fine') < 0) q('.sc-f').style.display = 'none'; if (opt.rows.indexOf('pad') < 0) q('.sc-p').style.display = 'none'; }
    const C = {
      card: d, onObj: null, onPush: null, onFocus: null,
      // bật/tắt từng nhóm điều khiển: { obj: [4,10] | true | false, coarse, fine, pad }
      enable(o) { C.en = Object.assign(C.en || { obj: true, coarse: true, fine: true, pad: true }, o); sync(); },
      glow(k) { d.querySelectorAll('.hs-glow').forEach(x => x.classList.remove('hs-glow')); (Array.isArray(k) ? k : [k]).forEach(n => { const e = n === 'coarse' ? q('.sc-c') : n === 'fine' ? q('.sc-f') : n === 'pad' ? q('.sc-p') : n && String(n).indexOf('obj') === 0 ? (n === 'obj' ? q('.sc-obj') : q(`.sc-o[data-o="${n.slice(3)}"]`)) : null; if (e) e.classList.add('hs-glow'); }); },
      note(t) { note.textContent = t || ''; note.style.display = t ? '' : 'none'; },
      // dùng cho bộ kiểm tự động: làm đúng thao tác như khi học sinh bấm, kéo
      clickObj(o) { const b = q(`.sc-o[data-o="${o}"]`); if (b && !b.disabled) b.click(); },
      setCoarse(v) { coarse.value = v; coarse.dispatchEvent(new Event('input', { bubbles: true })); },
      setFine(v) { fine.value = v; fine.dispatchEvent(new Event('input', { bubbles: true })); },
      press(dir) { const s = V.fov() * 0.035, dx = dir === 'r' ? s : dir === 'l' ? -s : 0, dy = dir === 'd' ? s : dir === 'u' ? -s : 0; V.push(dx, dy); if (C.onPush) C.onPush(dir, s); },
      show(on) { d.style.display = on ? '' : 'none'; },
      remove() { d.remove(); }
    };
    function sync() {
      const en = C.en || { obj: true, coarse: true, fine: true, pad: true };
      d.querySelectorAll('.sc-o').forEach(b => { const o = +b.dataset.o; b.classList.toggle('on', o === S.obj); b.disabled = !(en.obj === true || (Array.isArray(en.obj) && en.obj.indexOf(o) >= 0)); });
      coarse.value = S.coarse; fine.value = S.fine; coarse.disabled = !en.coarse; fine.disabled = !en.fine;
      q('.sc-c').classList.toggle('off', !en.coarse); q('.sc-f').classList.toggle('off', !en.fine);
      d.querySelectorAll('.sc-pad button').forEach(b => { b.disabled = !en.pad; });
    }
    d.querySelectorAll('.sc-o').forEach(b => b.addEventListener('click', () => { const o = +b.dataset.o; NL.audio.play('click'); if (C.onObj && C.onObj(o) === false) return; V.set({ obj: o }); }));
    coarse.addEventListener('input', () => { if (C.onFocus && C.onFocus('coarse', +coarse.value) === false) { coarse.value = S.coarse; return; } V.set({ coarse: +coarse.value }); });
    fine.addEventListener('input', () => { if (C.onFocus && C.onFocus('fine', +fine.value) === false) { fine.value = S.fine; return; } V.set({ fine: +fine.value }); });
    // nút đẩy lam: giữ thì lam đi tiếp
    d.querySelectorAll('.sc-pad button').forEach(b => {
      let h = 0; const dir = b.dataset.d;
      const step = () => { const s = V.fov() * 0.035, dx = dir === 'r' ? s : dir === 'l' ? -s : 0, dy = dir === 'd' ? s : dir === 'u' ? -s : 0; V.push(dx, dy); if (C.onPush) C.onPush(dir, s); };
      const stop = () => { clearInterval(h); h = 0; };
      b.addEventListener('pointerdown', e => { e.preventDefault(); NL.audio.play('click'); step(); stop(); h = setInterval(step, 70); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, stop));
    });
    V.onChange(sync); C.note(''); sync();
    return C;
  }

  // =====================================================================================================
  // HÌNH KÍNH HIỂN VI (nhìn nghiêng). Gốc (0,0) ở giữa mép dưới chân kính; cao khoảng 400, rộng khoảng 250.
  // Trả về { g, parts: { ten: nhóm hình }, setObj(o), setStage(k 0..1), slide(on), names }
  // =====================================================================================================
  const PARTS = [
    { id: 'thi', n: 'Thị kính', f: 'Thấu kính để mắt nhìn vào; phóng đại ảnh thêm 10 lần.' },
    { id: 'mam', n: 'Mâm xoay', f: 'Đĩa gắn các vật kính; xoay để đổi vật kính.' },
    { id: 'vat', n: 'Vật kính', f: 'Thấu kính ở sát mẫu; mỗi vật kính có một độ phóng đại (4×, 10×, 40×).' },
    { id: 'ban', n: 'Bàn kính', f: 'Mặt phẳng đặt lam kính; có lỗ cho ánh sáng đi qua.' },
    { id: 'kep', n: 'Kẹp giữ lam kính', f: 'Giữ lam kính nằm yên trên bàn kính.' },
    { id: 'tho', n: 'Ốc chỉnh thô', f: 'Ốc lớn; nâng hạ bàn kính nhanh để tìm ảnh.' },
    { id: 'tinh', n: 'Ốc chỉnh tinh', f: 'Ốc nhỏ; nâng hạ bàn kính rất ít để ảnh thật nét.' },
    { id: 'den', n: 'Đèn chiếu sáng', f: 'Chiếu ánh sáng từ dưới lên, xuyên qua mẫu.' }
  ];
  function art(api, parent, x, y, s) {
    const g = api.g(parent, x, y); if (s && s !== 1) { g._extra = ` scale(${s})`; api.place(g); }
    const E = (tag, at, p) => api.el(tag, at, p || g), parts = {};
    const MET = '#5B6978', METD = '#3B4652', METL = '#8E9BAA', BLK = '#22282F';
    const grp = id => { const n = api.g(g, 0, 0); parts[id] = n; return n; };
    // chân kính và trụ
    E('path', { d: 'M-112 0 L-112 -14 Q-112 -26 -98 -26 L96 -26 Q112 -26 112 -12 L112 0 Z', fill: METD, stroke: BLK, 'stroke-width': 2.5 });
    E('rect', { x: -104, y: -8, width: 208, height: 8, rx: 3, fill: '#2B333C' });
    // tay cầm (thân kính) cong: từ chân kính lên đầu kính
    E('path', { d: 'M52 -26 L52 -168 Q52 -262 -6 -300 L-30 -300 L-30 -274 Q22 -250 22 -168 L22 -26 Z', fill: MET, stroke: BLK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    E('path', { d: 'M44 -40 L44 -168 Q44 -246 2 -286', fill: 'none', stroke: METL, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .55 });
    // đèn
    const den = grp('den');
    E('rect', { x: -78, y: -52, width: 64, height: 28, rx: 6, fill: METD, stroke: BLK, 'stroke-width': 2.5 }, den);
    E('ellipse', { cx: -46, cy: -52, rx: 22, ry: 7, fill: '#FFE9A8', stroke: '#B9912F', 'stroke-width': 2 }, den);
    const beam = E('path', { d: 'M-62 -56 L-56 -150 L-36 -150 L-30 -56 Z', fill: 'rgba(255,236,150,.28)' }, g);
    // bàn kính (nâng hạ được), tụ quang dưới bàn kính
    const stage = api.g(g, 0, 0);
    E('rect', { x: -66, y: -150, width: 40, height: 22, rx: 4, fill: '#46525F', stroke: BLK, 'stroke-width': 2 }, stage);
    E('rect', { x: -60, y: -128, width: 28, height: 8, rx: 2, fill: '#2B333C' }, stage);
    const ban = api.g(stage, 0, 0); parts.ban = ban;
    E('path', { d: 'M-128 -164 L30 -164 L30 -152 L-128 -152 Z', fill: '#2E3640', stroke: BLK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, ban);
    E('rect', { x: -126, y: -163, width: 154, height: 3, fill: '#55616E' }, ban);
    const slide = api.g(stage, 0, 0); slide.style.display = 'none';
    E('rect', { x: -98, y: -169, width: 100, height: 5, rx: 1.5, fill: 'rgba(205,232,250,.9)', stroke: '#7FA6C4', 'stroke-width': 1.5 }, slide);
    E('rect', { x: -62, y: -171.5, width: 30, height: 2.5, fill: 'rgba(160,205,240,.95)' }, slide);
    const kep = api.g(stage, 0, 0); parts.kep = kep;
    const oil = api.g(stage, 0, 0); oil.style.display = 'none';
    E('ellipse', { cx: -47, cy: -172.2, rx: 7.5, ry: 2.8, fill: 'rgba(232,196,84,.95)', stroke: '#B8891A', 'stroke-width': 1 }, oil);
    [[-108, 1], [12, -1]].forEach(([kx, dir]) => { E('path', { d: `M${kx} -164 L${kx} -173 Q${kx} -178 ${kx + dir * 6} -176 L${kx + dir * 26} -170`, fill: 'none', stroke: '#C9D3DC', 'stroke-width': 4, 'stroke-linecap': 'round' }, kep); E('circle', { cx: kx, cy: -165, r: 4.5, fill: '#8E9BAA', stroke: BLK, 'stroke-width': 1.5 }, kep); });
    E('rect', { x: 22, y: -170, width: 30, height: 24, rx: 4, fill: MET, stroke: BLK, 'stroke-width': 2 }, stage);
    // đầu kính, ống kính nghiêng và thị kính
    E('path', { d: 'M-78 -300 L-4 -300 Q8 -300 8 -288 L8 -262 L-78 -262 Z', fill: MET, stroke: BLK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    E('path', { d: 'M-70 -300 L-112 -356 L-86 -374 L-40 -312 Z', fill: MET, stroke: BLK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    const thi = grp('thi');
    E('path', { d: 'M-116 -352 L-134 -378 L-104 -398 L-86 -372 Z', fill: BLK, stroke: '#0E1114', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, thi);
    E('path', { d: 'M-130 -382 L-108 -397', stroke: '#6F7C8A', 'stroke-width': 3, 'stroke-linecap': 'round' }, thi);
    // mâm xoay và ba vật kính
    const mam = grp('mam');
    E('path', { d: 'M-80 -262 L-6 -262 L-14 -246 L-72 -246 Z', fill: '#2B333C', stroke: BLK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, mam);
    E('ellipse', { cx: -43, cy: -246, rx: 30, ry: 5, fill: '#3B4652', stroke: BLK, 'stroke-width': 2 }, mam);
    const vat = grp('vat'), objG = {};
    const mkObj = (o) => {
      const n = api.g(vat, -43, -244), L = OBJ[o].len;
      E('path', { d: `M-9 0 L9 0 L8 ${L - 8} L5 ${L} L-5 ${L} L-8 ${L - 8} Z`, fill: '#C9D3DC', stroke: BLK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, n);
      E('rect', { x: -8.6, y: L * 0.42, width: 17.2, height: 5, fill: OBJ[o].band }, n);
      E('rect', { x: -9, y: 2, width: 18, height: 5, fill: '#8E9BAA' }, n);
      objG[o] = n; return n;
    };
    const have = [4, 10, 40]; have.forEach(mkObj);
    const M = {
      g, parts, names: PARTS,
      setObj(o) {
        if (!objG[o]) { mkObj(o); have.push(o); }
        const rest = have.filter(q => q !== o);
        have.forEach(q => { const n = objG[q], i = rest.indexOf(q); n._extra = q === o ? '' : ` rotate(${i === 0 ? 38 : i === 1 ? -38 : 62})`; n.setAttribute('opacity', q === o ? 1 : 0.9); api.place(n, q === o ? -43 : (i === 0 ? -58 : i === 1 ? -26 : -66), -244); });
        vat.appendChild(objG[o]); M.obj = o;
      },
      // k = 0 (bàn kính thấp nhất) .. 1 (cao nhất): bàn kính đi lên 26 đơn vị
      setStage(k) { api.place(stage, 0, -26 * Math.max(0, Math.min(1, k))); },
      slide(on) { slide.style.display = on ? '' : 'none'; },
      oil(on) { oil.style.display = on ? '' : 'none'; },
      lamp(on) { beam.style.display = on ? '' : 'none'; },
      slideAt: [-48, -168]
    };
    // hai ốc chỉnh trên trụ
    const tho = grp('tho');
    E('circle', { cx: 37, cy: -112, r: 22, fill: '#2B333C', stroke: BLK, 'stroke-width': 2.5 }, tho);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; E('line', { x1: 37 + Math.cos(a) * 16, y1: -112 + Math.sin(a) * 16, x2: 37 + Math.cos(a) * 21, y2: -112 + Math.sin(a) * 21, stroke: '#6F7C8A', 'stroke-width': 2 }, tho); }
    E('circle', { cx: 37, cy: -112, r: 6, fill: '#55616E' }, tho);
    const tinh = grp('tinh');
    E('circle', { cx: 37, cy: -66, r: 12, fill: '#8E9BAA', stroke: BLK, 'stroke-width': 2.5 }, tinh);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; E('line', { x1: 37 + Math.cos(a) * 8, y1: -66 + Math.sin(a) * 8, x2: 37 + Math.cos(a) * 11, y2: -66 + Math.sin(a) * 11, stroke: '#55616E', 'stroke-width': 1.6 }, tinh); }
    E('circle', { cx: 37, cy: -66, r: 3, fill: '#2B333C' }, tinh);
    g.appendChild(vat);
    M.setObj(4); M.setStage(0.2);
    return M;
  }

  // hoạ tiết chấm ngẫu nhiên gắn vào toạ độ mẫu (um: cạnh một ô hoạ tiết tính bằng µm): dùng làm mép mực nhoè, chất hạt trong tế bào
  const tiles = {};
  function noise(c, seed, um, dens, rad) {
    const key = seed + ':' + dens + ':' + rad; let t = tiles[key];
    if (!t) { t = tiles[key] = document.createElement('canvas'); t.width = t.height = 128; const q = t.getContext('2d'), R = rng(seed); q.fillStyle = '#000'; for (let i = 0; i < dens; i++) { q.globalAlpha = 0.35 + R() * 0.65; q.beginPath(); q.arc(R() * 128, R() * 128, rad * (0.5 + R()), 0, 7); q.fill(); } }
    const p = c.createPattern(t, 'repeat'), k = um / 128;
    try { p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0])); } catch (e) { /* trình duyệt cũ: giữ cỡ gốc */ }
    return p;
  }
  // dùng khi vẽ mẫu vật: rắc n hạt bụi, sợi nhỏ trong khung nhìn (toạ độ µm)
  function speck(c, v, seed, n, col) {
    const ix0 = Math.floor(v.x0 / 400), ix1 = Math.floor(v.x1 / 400), iy0 = Math.floor(v.y0 / 400), iy1 = Math.floor(v.y1 / 400);
    c.fillStyle = col || 'rgba(60,60,50,.35)';
    for (let ix = ix0; ix <= ix1; ix++) for (let iy = iy0; iy <= iy1; iy++) for (let j = 0; j < n; j++) {
      const x = (ix + hash(ix, iy, seed + j * 3)) * 400, y = (iy + hash(ix, iy, seed + j * 3 + 1)) * 400, r = 1.5 + hash(ix, iy, seed + j * 3 + 2) * 5;
      if (r * v.k < 0.35) continue; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
  }
  return { view, controls, band, still, stillImg, art, rng, hash, blob, speck, noise, OBJ, PARTS, FN, GRAT, fov, gratUm };
})();
