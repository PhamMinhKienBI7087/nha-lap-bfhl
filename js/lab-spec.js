// Mẫu vật vẽ cho kính hiển vi ảo (js/lab-scope.js). Dựng 29/12/2026 cho Lab Tế bào học; các lab sau dùng lại.
// Mỗi mẫu: { w, h (vùng có mẫu, µm, tâm ở 0,0), bg, draw(c, v), hit(x, y, V) → { k: tên cấu trúc, x, y }, find(k, V) → [x, y] }
//   draw vẽ theo toạ độ micromet của mẫu; v = { x0, x1, y0, y1 (vùng đang nhìn), k (điểm ảnh cho mỗi µm), obj (vật kính), dark }
//   hit trả về cấu trúc nằm dưới điểm học sinh chạm; find trả về một điểm của cấu trúc k đang nằm trong thị trường (cho bộ kiểm tự động)
// Tất cả đều là HÌNH VẼ. Kích thước lấy theo nguồn nào thì ghi ở từng mẫu; chỗ không có nguồn ghi «số minh hoạ».
window.NL = window.NL || {};
NL.spec = (function () {
  const SC = NL.scope, rng = SC.rng, TAU = Math.PI * 2;
  // số điểm ảnh CSS cho mỗi µm ở thị trường đang xem (để nới vùng chạm trên màn hình nhỏ)
  const kpx = V => (V && V.size ? V.size / V.fov() : 0.75);
  const inView = (V, x, y, f) => !V || Math.hypot(x - V.S.x, y - V.S.y) < V.fov() * (f || 0.44);

  // =====================================================================================================
  // BIỂU BÌ VẢY HÀNH (Allium cepa), mặt trong của vảy, nhuộm xanh methylene
  // Tế bào hình chữ nhật dài xếp sít nhau thành dãy, vách ngang hơi xiên; nhân áp sát thành; không bào chiếm gần hết tế bào.
  // Cỡ tế bào: dài 220–400 µm, rộng 56–86 µm là SỐ MINH HOẠ, đặt sao cho diện tích trung bình (khoảng 22 000 µm²) nằm trong khoảng
  //   17 500–26 800 µm² mà Khoulali và cs. (2025, Int. J. Mol. Sci. 26: 2946) đo ở vùng giữa của ba vảy ngoài (S1–S3).
  // Nhân vẽ 31 µm × 27 µm (diện tích khoảng 660 µm²), gần số 692 µm² của biểu bì trong ở Kulfinski và cs. (1974, Cytologia 39: 69–71; mới đọc tóm tắt).
  // opt: { seed, w, h, step (chiều dài tế bào là bội số của step µm, dùng cho bài đo), bubbles: [[x, y, r]…], stain: true }
  // =====================================================================================================
  function onion(opt) {
    opt = opt || {};
    const R = rng(opt.seed || 7), W = opt.w || 4000, H = opt.h || 3200, q = opt.step || 0, stain = opt.stain !== false;
    const rows = []; let y = -H / 2;
    while (y < H / 2 - 20) {
      const h = Math.min(56 + R() * 30, H / 2 - y), cells = []; let x = -W / 2 - R() * 260;
      while (x < W / 2) {
        let L = 220 + R() * 180; if (q) L = Math.round(L / q) * q;
        cells.push({ x0: x, x1: x + L, nx: x + L * (0.22 + R() * 0.56), side: R() < 0.5 ? -1 : 1, sk: (R() - 0.5) * 16, nr: 0.94 + R() * 0.12, n2: R() < 0.45, st: R() });
        x += L;
      }
      rows.push({ y0: y, y1: y + h, cells }); y += h;
    }
    const bubbles = (opt.bubbles || []).map(b => ({ x: b[0], y: b[1], r: b[2] }));
    const nuc = (r, c) => { const a = 15.5 * c.nr, b = 13.5 * c.nr; return { x: c.nx, y: c.side < 0 ? r.y0 + 4.5 + b : r.y1 - 4.5 - b, a, b }; };
    const COL = stain
      ? { vac: '#E6EFF6', cyt: 'rgba(112,158,214,.42)', wall: '#48628F', nuc: '#3A66AE', nucE: '#284C8C', nol: '#1E3A72', bg: '#EFF3F0' }
      : { vac: '#F1F3EA', cyt: 'rgba(150,160,140,.22)', wall: '#8E978A', nuc: 'rgba(150,160,150,.5)', nucE: 'rgba(110,120,110,.6)', nol: 'rgba(90,100,90,.6)', bg: '#F2F4EC' };
    const S = {
      w: W, h: H, bg: COL.bg, rows, bubbles,
      draw(c, v) {
        const k = v.k, lw = Math.max(3.2, 1.25 / k), fine = k > 0.22;
        c.fillStyle = COL.vac; c.fillRect(-W / 2, -H / 2, W, H);
        c.lineCap = 'butt'; c.lineJoin = 'round';
        const vis = rows.filter(r => r.y1 > v.y0 - 20 && r.y0 < v.y1 + 20);
        // tế bào chất: lớp mỏng sát thành, dày hơn ở hai đầu tế bào và quanh nhân
        vis.forEach(r => r.cells.forEach(cl => {
          if (cl.x1 < v.x0 - 30 || cl.x0 > v.x1 + 30) return;
          const n = nuc(r, cl);
          c.strokeStyle = COL.cyt; c.lineWidth = 7; c.strokeRect(cl.x0 + 5, r.y0 + 5, cl.x1 - cl.x0 - 10, r.y1 - r.y0 - 10);
          c.fillStyle = COL.cyt;
          c.beginPath(); c.ellipse(n.x, n.y, n.a + 13, n.b + 10, 0, 0, TAU); c.fill();
          if (fine) {
            c.fillRect(cl.x0 + 5, r.y0 + 5, 13, r.y1 - r.y0 - 10); c.fillRect(cl.x1 - 18, r.y0 + 5, 13, r.y1 - r.y0 - 10);
            // dải tế bào chất vắt ngang không bào, nối từ quanh nhân sang thành đối diện
            c.strokeStyle = COL.cyt; c.lineWidth = 2.2; const yo = cl.side < 0 ? r.y1 - 6 : r.y0 + 6;
            c.beginPath(); c.moveTo(n.x - 6, n.y); c.quadraticCurveTo(n.x - 30 - cl.st * 30, (n.y + yo) / 2, n.x - 46 - cl.st * 40, yo); c.moveTo(n.x + 6, n.y); c.quadraticCurveTo(n.x + 26 + cl.st * 24, (n.y + yo) / 2, n.x + 60 - cl.st * 20, yo); c.stroke();
          }
        }));
        if (fine && stain) {   // chất hạt trong tế bào chất (thấy ở vật kính 40×)
          c.save(); c.globalAlpha = 0.16; c.fillStyle = SC.noise(c, 31, 34, 150, 2.4);
          vis.forEach(r => r.cells.forEach(cl => { if (cl.x1 < v.x0 - 30 || cl.x0 > v.x1 + 30) return; const n = nuc(r, cl); c.beginPath(); c.ellipse(n.x, n.y, n.a + 13, n.b + 10, 0, 0, TAU); c.fill(); c.fillRect(cl.x0 + 3, r.y0 + 3, 15, r.y1 - r.y0 - 6); c.fillRect(cl.x1 - 18, r.y0 + 3, 15, r.y1 - r.y0 - 6); }));
          c.restore();
        }
        // nhân
        vis.forEach(r => r.cells.forEach(cl => {
          if (cl.nx < v.x0 - 30 || cl.nx > v.x1 + 30) return;
          const n = nuc(r, cl);
          c.fillStyle = COL.nuc; c.strokeStyle = COL.nucE; c.lineWidth = Math.max(1.6, 0.9 / k);
          c.beginPath(); c.ellipse(n.x, n.y, n.a, n.b, 0, 0, TAU); c.fill(); c.stroke();
          if (fine) { c.fillStyle = COL.nol; c.beginPath(); c.arc(n.x - n.a * 0.3, n.y + n.b * 0.12, 2.9, 0, TAU); c.fill(); if (cl.n2) { c.beginPath(); c.arc(n.x + n.a * 0.34, n.y - n.b * 0.28, 2.3, 0, TAU); c.fill(); } }
        }));
        // thành tế bào: vách dọc theo dãy và vách ngang hơi xiên giữa hai tế bào
        c.strokeStyle = COL.wall; c.lineWidth = lw; c.beginPath();
        vis.forEach((r, i) => {
          c.moveTo(Math.max(-W / 2, v.x0 - 10), r.y0); c.lineTo(Math.min(W / 2, v.x1 + 10), r.y0);
          r.cells.forEach(cl => { if (cl.x1 < v.x0 - 30 || cl.x1 > v.x1 + 30 || cl.x1 > W / 2) return; c.moveTo(cl.x1 + cl.sk / 2, r.y0); c.lineTo(cl.x1 - cl.sk / 2, r.y1); });
        });
        c.moveTo(-W / 2, H / 2); c.lineTo(W / 2, H / 2); c.stroke();
        // mép mảnh biểu bì
        c.strokeStyle = COL.wall; c.lineWidth = lw * 1.3; c.strokeRect(-W / 2, -H / 2, W, H);
        // bọt khí dưới lamen: viền đen dày, bên trong sáng trơn, che mất tế bào
        bubbles.forEach(b => {
          if (b.x + b.r < v.x0 - 30 || b.x - b.r > v.x1 + 30 || b.y + b.r < v.y0 - 30 || b.y - b.r > v.y1 + 30) return;
          const rim = Math.max(7, b.r * 0.15);
          c.fillStyle = '#FAFBF7'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill();
          c.strokeStyle = '#121416'; c.lineWidth = rim; c.beginPath(); c.arc(b.x, b.y, b.r - rim / 2, 0, TAU); c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(2, rim * 0.22); c.beginPath(); c.arc(b.x, b.y, b.r - rim * 1.25, 0, TAU); c.stroke();
          c.strokeStyle = 'rgba(40,44,48,.5)'; c.lineWidth = Math.max(1.5, rim * 0.16); c.beginPath(); c.arc(b.x, b.y, b.r + rim * 0.1, 0, TAU); c.stroke();
        });
      },
      cellAt(x, y) { const r = rows.find(q2 => y >= q2.y0 && y < q2.y1); if (!r) return null; const cl = r.cells.find(q2 => x >= q2.x0 && x < q2.x1); return cl ? { r, c: cl } : null; },
      nuc,
      // cấu trúc nằm dưới điểm chạm (dùng để nói cho học sinh biết em vừa chạm vào đâu). Ngưỡng nới theo cỡ màn hình nhưng không quá 30% nửa bề rộng tế bào,
      // để ở màn hình nhỏ vẫn còn vùng giữa tế bào được tính là không bào.
      hit(x, y, V) {
        for (const b of bubbles) if (Math.hypot(x - b.x, y - b.y) <= b.r) return { k: 'bubble', x: b.x, y: b.y };
        if (Math.abs(x) > W / 2 || Math.abs(y) > H / 2) return null;
        const o = S.cellAt(x, y); if (!o) return null;
        const r = o.r, cl = o.c, n = nuc(r, cl), kp = kpx(V), hh = (r.y1 - r.y0) / 2, tolW = Math.min(Math.max(4.2, 5.5 / kp), hh * 0.3), band = Math.min(Math.max(8, 7 / kp), hh * 0.3);
        if (Math.pow((x - n.x) / (n.a + 2), 2) + Math.pow((y - n.y) / (n.b + 2), 2) <= 1) return { k: 'nucleus', x: n.x, y: n.y };
        const dw = Math.min(y - r.y0, r.y1 - y, x - cl.x0, cl.x1 - x);
        if (dw <= tolW) return { k: 'wall', x, y };
        const cap = Math.pow((x - n.x) / (n.a + 15), 2) + Math.pow((y - n.y) / (n.b + 12), 2) <= 1;
        if (cap || Math.min(x - cl.x0, cl.x1 - x) <= 20 || dw <= tolW + band) return { k: 'cyto', x, y };
        return { k: 'vacuole', x, y };
      },
      // điểm chạm có thể coi là trúng cấu trúc k không: rộng tay về phía cấu trúc đang được hỏi (ngón tay trên màn hình nhỏ không chạm chính xác tới vài micromet),
      // chỉ tính sai khi chạm hẳn vào một cấu trúc khác
      test(k, x, y, V) {
        if (k === 'bubble') return bubbles.some(b => Math.hypot(x - b.x, y - b.y) <= b.r + 8 / kpx(V));
        if (bubbles.some(b => Math.hypot(x - b.x, y - b.y) <= b.r) || Math.abs(x) > W / 2 || Math.abs(y) > H / 2) return false;
        const o = S.cellAt(x, y); if (!o) return false;
        const r = o.r, cl = o.c, kp = kpx(V), hh = (r.y1 - r.y0) / 2, dw = Math.min(y - r.y0, r.y1 - y, x - cl.x0, cl.x1 - x);
        // nhân của chính tế bào này và của hai tế bào kề trên, kề dưới (nhân áp sát vách nên chạm lệch sang hàng bên vẫn có thể là nhân)
        const ri = rows.indexOf(r), nearN = [];
        [ri - 1, ri, ri + 1].forEach(q2 => { const rr = rows[q2]; if (!rr) return; rr.cells.forEach(c2 => { if (c2.nx > x - 80 && c2.nx < x + 80) nearN.push(nuc(rr, c2)); }); });
        const inN = m => nearN.some(n => Math.pow((x - n.x) / (n.a + m), 2) + Math.pow((y - n.y) / (n.b + m), 2) <= 1);
        if (k === 'nucleus') return inN(Math.max(3, 8 / kp));
        if (inN(0)) return false;
        if (k === 'wall') return dw <= Math.max(5, 9 / kp);
        const capN = (ma, mb) => nearN.some(n => Math.pow((x - n.x) / (n.a + ma), 2) + Math.pow((y - n.y) / (n.b + mb), 2) <= 1);
        if (k === 'cyto') return capN(15 + 6 / kp, 12 + 6 / kp) || dw <= Math.max(14, 12 / kp) || Math.min(x - cl.x0, cl.x1 - x) <= Math.max(22, 12 / kp);
        if (k === 'vacuole') return !capN(6, 5) && dw >= Math.min(hh * 0.45, Math.max(10, 9 / kp)) && Math.min(x - cl.x0, cl.x1 - x) > 20;
        return false;
      },
      // một tế bào có nhân nằm gọn trong thị trường, gần tâm nhất
      near(V) {
        let best = null, bd = 1e9; const cx = V ? V.S.x : 0, cy = V ? V.S.y : 0;
        rows.forEach(r => r.cells.forEach(cl => { if (cl.x0 < -W / 2 + 20 || cl.x1 > W / 2 - 20) return; const n = nuc(r, cl), d = Math.hypot(n.x - cx, n.y - cy); if (bubbles.some(b => Math.hypot(n.x - b.x, n.y - b.y) < b.r + 60)) return; if (d < bd) { bd = d; best = { r, c: cl, n }; } }));
        return best;
      },
      find(k, V) {
        if (k === 'bubble') { const b = bubbles.find(q2 => inView(V, q2.x, q2.y, 0.5)) || bubbles[0]; return b ? [b.x, b.y] : null; }
        const o = S.near(V); if (!o) return null; const { r, c: cl, n } = o;
        if (k === 'nucleus') return [n.x, n.y];
        if (k === 'wall') return [n.x, cl.side < 0 ? r.y0 : r.y1];
        if (k === 'cyto') return [n.x + n.a + 8, n.y];
        const dir = cl.x1 - n.x > 110 ? 1 : -1; return [n.x + dir * 82, (r.y0 + r.y1) / 2];
      }
    };
    return S;
  }

  // =====================================================================================================
  // TẾ BÀO NIÊM MẠC MIỆNG (tế bào biểu mô dẹt bong ra từ mặt trong má), nhuộm xanh methylene
  // Tế bào dẹt, mép lượn không đều, không có thành; nhân nhỏ nằm gần giữa; tế bào chất bắt màu xanh nhạt.
  // Cỡ: đường kính tế bào 52–78 µm, đường kính nhân 9,3–11 µm, theo số đo trung bình của Donald và cs. (2013, J. Cytol. 30: 252–256):
  //   đường kính tế bào 54,45–77,10 µm, đường kính nhân 9,29–11,02 µm ở bốn nhóm tuổi (400 người, nhuộm Papanicolaou, đo bằng thước thị kính ở vật kính 40×).
  //   Báo cáo thực hành của thầy Kiên ghi 25–50 µm (xanh methylene 0,01%), nhỏ hơn số trên; mô phỏng theo số đã công bố.
  // opt: { seed, n, r (bán kính vùng phết, µm) }
  // =====================================================================================================
  function cheek(opt) {
    opt = opt || {};
    const R = rng(opt.seed || 21), n = opt.n || 230, RS = opt.r || 1500, cells = [];
    let guard = 0;
    while (cells.length < n && guard++ < n * 40) {
      const a = R() * TAU, d = RS * Math.sqrt(R()) * (0.3 + 0.7 * R()), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.82, cr = 26 + R() * 13;
      const lone = cells.length < 40 || R() < 0.62;       // phần lớn tế bào nằm riêng; một số chồng lên nhau thành đám
      if (cells.some(q => Math.hypot(q.x - x, q.y - y) < (q.cr + cr) * (lone ? 1.12 : 0.5))) continue;
      const np = 11, pr = []; for (let i = 0; i < np; i++) pr.push(cr * (0.8 + R() * 0.32));
      const no = R() * TAU, nd = cr * 0.16 * R();
      cells.push({ x, y, cr, pr, rot: R() * TAU, nx: x + Math.cos(no) * nd, ny: y + Math.sin(no) * nd, na: 4.65 + R() * 0.85, nb: 4.2 + R() * 0.7, nrot: R() * Math.PI, fold: R() < 0.3 ? R() * TAU : null, lone, tint: R() });
    }
    const edgeR = (cl, th) => { const np = cl.pr.length, t = ((th - cl.rot) % TAU + TAU) % TAU / TAU * np, i = Math.floor(t), f = t - i; return cl.pr[i % np] * (1 - f) + cl.pr[(i + 1) % np] * f; };
    const path = (c, cl) => {
      const np = cl.pr.length, P = i => { const a = cl.rot + (i % np) / np * TAU, r = cl.pr[i % np]; return [cl.x + Math.cos(a) * r, cl.y + Math.sin(a) * r]; };
      c.beginPath();
      for (let i = 0; i <= np; i++) { const p = P(i), q = P(i + 1), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) { const z = P(np - 1); c.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); } c.quadraticCurveTo(p[0], p[1], mx, my); }
      c.closePath();
    };
    const S = {
      w: RS * 2, h: RS * 2, bg: '#F3F5F1', cells,
      draw(c, v) {
        const k = v.k, fine = k > 0.3;
        SC.speck(c, v, 5, 2, 'rgba(70,90,140,.16)');
        cells.forEach(cl => {
          if (cl.x + 50 < v.x0 || cl.x - 50 > v.x1 || cl.y + 50 < v.y0 || cl.y - 50 > v.y1) return;
          path(c, cl);
          c.fillStyle = `rgba(${138 + cl.tint * 18 | 0},${182 + cl.tint * 14 | 0},232,.46)`; c.fill();
          if (fine) { c.save(); c.clip(); c.globalAlpha = 0.13; c.fillStyle = SC.noise(c, 17, 26, 170, 2.2); c.fillRect(cl.x - 50, cl.y - 50, 100, 100);
            if (cl.fold != null) { c.globalAlpha = 0.2; c.fillStyle = '#4A74B8'; c.beginPath(); c.ellipse(cl.x + Math.cos(cl.fold) * cl.cr * 0.72, cl.y + Math.sin(cl.fold) * cl.cr * 0.72, cl.cr * 0.5, cl.cr * 0.2, cl.fold + Math.PI / 2, 0, TAU); c.fill(); }
            c.restore(); path(c, cl); }
          c.strokeStyle = 'rgba(58,98,165,.85)'; c.lineWidth = Math.max(1.5, 1.1 / k); c.stroke();
          c.fillStyle = '#2B4A9A'; c.strokeStyle = '#1F3878'; c.lineWidth = Math.max(0.8, 0.7 / k);
          c.beginPath(); c.ellipse(cl.nx, cl.ny, cl.na, cl.nb, cl.nrot, 0, TAU); c.fill(); c.stroke();
        });
      },
      hit(x, y, V) {
        const kp = kpx(V), tolM = Math.max(3.2, 6 / kp);
        for (let i = cells.length - 1; i >= 0; i--) {
          const cl = cells[i], dx = x - cl.x, dy = y - cl.y, d = Math.hypot(dx, dy); if (d > cl.cr * 1.2 + tolM) continue;
          if (Math.hypot(x - cl.nx, y - cl.ny) <= cl.na + Math.max(2, 3.5 / kp)) return { k: 'nucleus', x: cl.nx, y: cl.ny };
          const re = edgeR(cl, Math.atan2(dy, dx));
          if (Math.abs(d - re) <= tolM) return { k: 'membrane', x, y };
          if (d < re) return { k: 'cyto', x, y };
        }
        return null;
      },
      test(k, x, y, V) {
        const kp = kpx(V);
        if (k === 'nucleus') return cells.some(cl => Math.hypot(x - cl.nx, y - cl.ny) <= cl.na + Math.max(3, 8 / kp));
        if (cells.some(cl => Math.hypot(x - cl.nx, y - cl.ny) <= cl.na)) return false;
        const tol = Math.max(4, 9 / kp);
        if (k === 'membrane') return cells.some(cl => { const d = Math.hypot(x - cl.x, y - cl.y); return d < cl.cr * 1.3 + tol && Math.abs(d - edgeR(cl, Math.atan2(y - cl.y, x - cl.x))) <= tol; });
        if (k === 'cyto') return cells.some(cl => { const d = Math.hypot(x - cl.x, y - cl.y); return d < cl.cr * 1.3 && d < edgeR(cl, Math.atan2(y - cl.y, x - cl.x)) + 2; });
        return false;
      },
      near(V) { let best = null, bd = 1e9; const cx = V ? V.S.x : 0, cy = V ? V.S.y : 0; cells.forEach(cl => { if (!cl.lone) return; const d = Math.hypot(cl.x - cx, cl.y - cy); if (d < bd) { bd = d; best = cl; } }); return best; },
      find(k, V) {
        const cl = S.near(V); if (!cl) return null;
        if (k === 'nucleus') return [cl.nx, cl.ny];
        const th = Math.atan2(cl.y - cl.ny, cl.x - cl.nx) || 0.7, re = edgeR(cl, th);
        if (k === 'membrane') return [cl.x + Math.cos(th) * re, cl.y + Math.sin(th) * re];
        return [cl.x + Math.cos(th) * re * 0.55, cl.y + Math.sin(th) * re * 0.55];
      }
    };
    return S;
  }

  // =====================================================================================================
  // THƯỚC VẬT KÍNH: một vạch dài 1 mm khắc trên lam kính, chia 100 khoảng, mỗi khoảng 0,01 mm = 10 µm
  // (tài liệu «Improving microscopy skills» của Eduqas). Số 0 nằm ở x = +500 µm: ảnh trong kính quay 180° nên số 0 hiện ở bên trái.
  // Số ghi trên thước là số khoảng (0, 10, … 100). Chiều cao vạch và cỡ chữ được vẽ đổi theo vật kính để ở vật kính nào cũng đọc được
  // (thước thật có vạch cao cố định); vị trí các vạch thì đúng tỉ lệ.
  // =====================================================================================================
  function micrometer() {
    return {
      w: 2600, h: 2600, bg: '#F4F6F2', zero: 500, pitch: 10,
      draw(c, v) {
        // trong khung phóng to (v.band) mỗi micromet rộng gấp khoảng ba lần so với thị trường tròn, nên vạch và chữ vẽ thấp đi cho vừa khung
        const o = v.obj || 10, k = v.k, lw = Math.max(v.band ? 0.5 : 1.3, 1.25 / k), T = (v.band ? 150 : 520) / o, fz = (v.band ? 84 : 250) / o;
        c.strokeStyle = 'rgba(40,46,52,.75)'; c.lineWidth = Math.max(7, 1.6 / k); c.beginPath(); c.arc(0, 0, 900, 0, TAU); c.stroke();
        c.strokeStyle = '#15191D'; c.fillStyle = '#15191D'; c.lineWidth = lw; c.lineCap = 'butt';
        c.beginPath(); c.moveTo(500, 0); c.lineTo(-500, 0);
        for (let i = 0; i <= 100; i++) { const x = 500 - i * 10; if (x < v.x0 - 20 || x > v.x1 + 20) continue; const h = i % 10 === 0 ? T : i % 5 === 0 ? T * 0.72 : T * 0.5; c.moveTo(x, 0); c.lineTo(x, -h); }
        c.stroke();
        c.font = `700 ${fz}px 'Baloo 2', 'Segoe UI', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top';
        for (let i = 0; i <= 100; i += 10) { const x = 500 - i * 10; if (x < v.x0 - 60 || x > v.x1 + 60) continue; c.save(); c.translate(x, -T - fz * 0.18); c.scale(-1, -1); c.fillText(String(i), 0, 0); c.restore(); }
      },
      hit() { return null; }, find() { return null; }
    };
  }

  // =====================================================================================================
  // HẠT PHẤN trong giọt nước: hình cầu, vỏ ngoài nhiều gai, nhiều lỗ nảy mầm rải khắp bề mặt
  // 'bi'     bí ngô Cucurbita pepo: đường kính 139,42 ± 15,41 µm, gai dài 5,98 ± 0,96 µm, khoảng 115 gai mỗi hạt (Konzmann, Koethe & Lunau 2019, Sci. Rep. 9: 4705;
  //          hạt phấn tươi, đo trên ảnh hiển vi điện tử quét, 10 hạt) → mô phỏng lấy trung bình 140 µm, gai 6 µm. Rất lớn, hình cầu, hơn 6 lỗ có nắp, vỏ có gai,
  //          mặt ngoài phủ chất dính (PalDat, Halbritter & Hesse 2005). Nguồn khác: trục cực 106,3 µm (Alhomaidi 2024, mới đọc tóm tắt).
  // 'dambut' dâm bụt Hibiscus rosa-sinensis: hình cầu, 73–75 µm, 22–45 lỗ, gai dài khoảng 11,5 µm, chân gai phình
  //          (El Naggar 2004, Turk. J. Bot. 28: 227–240, đo trên phấn khô) → mô phỏng lấy trung bình 74 µm.
  //          Nguồn khác: 116,0 và 129,6 µm ở hai giống (Prejith Raj và cs., J. Appl. Hortic., mới thấy đoạn trích); báo cáo thực hành của thầy Kiên ghi khoảng 32,5 µm.
  // Số gai vẽ quanh mép hạt là số tính từ mật độ gai (bí ngô: khoảng 115 gai trên cả hạt → khoảng 20 gai ở vành ngoài); của dâm bụt là số minh hoạ.
  // Đường kính trong bài là đường kính thân hạt, không tính gai.
  // opt: { kind, seed, n, step (đường kính là bội số của step µm), mean, sd }
  // =====================================================================================================
  const POLLEN = {
    bi: { mean: 140, sd: 6, spine: 6, ns: 20, c0: '#F3CF6A', c1: '#C98F24', edge: '#8C5E12', pore: 10, np: 7, name: 'bí ngô' },
    dambut: { mean: 74, sd: 1.5, spine: 11.5, ns: 16, c0: '#F4E6A8', c1: '#C9AE58', edge: '#8A7430', pore: 4.2, np: 14, name: 'dâm bụt' }
  };
  function pollen(opt) {
    opt = opt || {};
    const P = POLLEN[opt.kind || 'bi'], R = rng(opt.seed || 5), n = opt.n || 46, st = opt.step || 2, RS = 1350, grains = [];
    const g1 = () => { let s = 0; for (let i = 0; i < 6; i++) s += R(); return (s - 3) / 0.7071; };   // gần chuẩn tắc
    let guard = 0;
    while (grains.length < n && guard++ < n * 60) {
      const a = R() * TAU, d = RS * Math.sqrt(R()), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8;
      const dia = Math.round(((opt.mean || P.mean) + g1() * (opt.sd || P.sd)) / st) * st;
      if (grains.some(q => Math.hypot(q.x - x, q.y - y) < (q.d + dia) / 2 + P.spine * 2 + 26)) continue;
      const dots = []; for (let i = 0; i < 26; i++) { const aa = R() * TAU, rr = Math.sqrt(R()) * 0.82; dots.push([Math.cos(aa) * rr, Math.sin(aa) * rr]); }
      const pores = [], pmin = 2.5 * P.pore / (dia / 2); for (let i = 0, t = 0; i < P.np && t < P.np * 30; t++) { const aa = R() * TAU, rr = 0.12 + R() * 0.66, q = [Math.cos(aa) * rr, Math.sin(aa) * rr]; if (pores.some(w => Math.hypot(w[0] - q[0], w[1] - q[1]) < pmin)) continue; pores.push(q); i++; }
      grains.push({ x, y, d: dia, rot: R() * TAU, dots, pores });
    }
    const S = {
      w: RS * 2 + 300, h: RS * 2, bg: '#F4F6F0', grains, kind: opt.kind || 'bi', info: P,
      draw(c, v) {
        const k = v.k, fine = k > 0.28;
        SC.speck(c, v, 9, 1, 'rgba(120,110,60,.14)');
        grains.forEach(gr => {
          const r = gr.d / 2, ext = r + P.spine + 6;
          if (gr.x + ext < v.x0 || gr.x - ext > v.x1 || gr.y + ext < v.y0 || gr.y - ext > v.y1) return;
          // gai quanh mép hạt: chân phình, đầu nhọn
          c.fillStyle = P.c1; c.strokeStyle = P.edge; c.lineWidth = Math.max(0.6, 0.6 / k);
          for (let i = 0; i < P.ns; i++) {
            const a = gr.rot + i / P.ns * TAU, ca = Math.cos(a), sa = Math.sin(a), bw = P.spine * 0.34, bx = gr.x + ca * (r - 0.6), by = gr.y + sa * (r - 0.6);
            c.beginPath(); c.moveTo(bx - sa * bw, by + ca * bw); c.quadraticCurveTo(bx + ca * P.spine * 0.35 - sa * bw * 0.35, by + sa * P.spine * 0.35 + ca * bw * 0.35, bx + ca * P.spine, by + sa * P.spine);
            c.quadraticCurveTo(bx + ca * P.spine * 0.35 + sa * bw * 0.35, by + sa * P.spine * 0.35 - ca * bw * 0.35, bx + sa * bw, by - ca * bw); c.closePath(); c.fill(); c.stroke();
          }
          const gd = c.createRadialGradient(gr.x - r * 0.28, gr.y - r * 0.28, r * 0.1, gr.x, gr.y, r); gd.addColorStop(0, P.c0); gd.addColorStop(1, P.c1);
          c.fillStyle = gd; c.beginPath(); c.arc(gr.x, gr.y, r, 0, TAU); c.fill();
          c.strokeStyle = P.edge; c.lineWidth = Math.max(1.8, 1.1 / k); c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.beginPath(); c.arc(gr.x, gr.y, r - 3.2, 0, TAU); c.stroke();
          if (fine) {
            // lỗ nảy mầm (ở bí ngô có nắp) và các gai nhìn từ trên xuống
            gr.pores.forEach(p => { c.strokeStyle = 'rgba(110,74,18,.75)'; c.lineWidth = 1.1; c.fillStyle = 'rgba(255,248,214,.55)'; c.beginPath(); c.arc(gr.x + p[0] * r, gr.y + p[1] * r, P.pore * (1 - 0.35 * Math.hypot(p[0], p[1])), 0, TAU); c.fill(); c.stroke(); });
            gr.dots.forEach(p => { c.fillStyle = 'rgba(96,64,14,.7)'; c.beginPath(); c.arc(gr.x + p[0] * r, gr.y + p[1] * r, P.spine * 0.16, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,246,200,.8)'; c.beginPath(); c.arc(gr.x + p[0] * r - 0.5, gr.y + p[1] * r - 0.5, P.spine * 0.06, 0, TAU); c.fill(); });
          }
        });
      },
      hit(x, y) { for (const gr of grains) { const d = Math.hypot(x - gr.x, y - gr.y), r = gr.d / 2; if (d <= r - 1) return { k: 'body', x: gr.x, y: gr.y, grain: gr }; if (d <= r + P.spine + 3) return { k: 'spine', x, y, grain: gr }; } return null; },
      find(k, V) { let best = null, bd = 1e9; const cx = V ? V.S.x : 0, cy = V ? V.S.y : 0; grains.forEach(gr => { const d = Math.hypot(gr.x - cx, gr.y - cy); if (d < bd) { bd = d; best = gr; } }); if (!best) return null; return k === 'spine' ? [best.x + best.d / 2 + P.spine * 0.5, best.y] : [best.x, best.y]; }
    };
    return S;
  }

  // =====================================================================================================
  // VI SINH VẬT TRÊN TIÊU BẢN NHUỘM ĐƠN (xanh methylene), và hai tế bào nhân thực để so cỡ (nấm men, trùng biến hình)
  // Hình dạng, cách xếp và khoảng kích thước:
  //   cầu khuẩn 0,5–1,0 µm; song cầu (Streptococcus pneumoniae), chuỗi (S. pyogenes), bốn tế bào (Micrococcus luteus), chùm (Staphylococcus aureus);
  //   trực khuẩn rộng 0,5–1,0 µm, dài 1–4 µm; phẩy khuẩn (Vibrio cholerae); xoắn khuẩn dày, cứng; xoắn thể mảnh, mềm; nấm men thường hình cầu, đường kính 3–5 µm, nảy chồi
  //     (giáo trình thực hành vi sinh NCSU MB352, mục 3.2, trên LibreTexts);
  //   Escherichia coli: que, dài khoảng 2,0 µm, đường kính 0,25–1,0 µm; Bacillus subtilis: que, dài 4–10 µm, đường kính 0,25–1,0 µm, tạo nội bào tử (Wikipedia tiếng Anh);
  //   Vibrio cholerae: que hơi cong hình dấu phẩy (Brenzinger và cs. 2019, Front. Microbiol. 10: 793); dài 1,3 µm, đường kính 0,3 µm (Wikipedia tiếng Anh);
  //   Spirillum volutans: xoắn cứng, đường kính 1,4–1,7 µm, dài 14–60 µm, từ chưa tới một đến năm vòng xoắn (MicrobeWiki, Kenyon College);
  //   Treponema pallidum: xoắn, dài 6–15 µm, rộng 0,1–0,2 µm, dưới kính hiển vi quang học chỉ thấy khi soi nền đen (Wikipedia tiếng Anh);
  //   Amoeba proteus: lúc bò dài 220–760 µm (trung bình 425 µm), nhân hình đĩa 22–62 µm (Siemensma, Microworld, arcella.nl).
  // Trong các khoảng đó, cỡ của từng tế bào vẽ ở đây là SỐ MINH HOẠ, lấy là bội số của 0,8 µm (một vạch thước thị kính ở vật kính 100×) để bài đo đọc được chẵn vạch.
  // Mẫu trải rộng nên tế bào được sinh theo ô lưới bằng số giả ngẫu nhiên (không lưu cả danh sách). Mỗi mẫu có một «tế bào để đo» nằm ngang, đứng riêng, ở tâm mẫu.
  // opt: { kind, seed }. Trả về mẫu có thêm: info, target { a, b, y, L } (hai mép của tế bào để đo), pick(x, y, tol) → nhóm tế bào gần điểm chạm, find(k, V).
  // =====================================================================================================
  const MICROBE = {
    lactic: { name: 'Trực khuẩn lactic trong nước dưa', obj: 100, T: 12, p: 0.95 },
    subtilis: { name: 'Bacillus subtilis', obj: 100, T: 19, p: 0.85, target: { L: 6.4, W: 0.9 } },
    ecoli: { name: 'Escherichia coli', obj: 100, T: 9, p: 0.8, target: { L: 2.4, W: 0.6 } },
    pneumo: { name: 'Streptococcus pneumoniae', obj: 100, T: 9, p: 0.75 },
    pyogenes: { name: 'Streptococcus pyogenes', obj: 100, T: 16, p: 0.8 },
    aureus: { name: 'Staphylococcus aureus', obj: 100, T: 14, p: 0.75, target: { L: 0.8, W: 0.8 } },
    luteus: { name: 'Micrococcus luteus', obj: 100, T: 9, p: 0.75 },
    vibrio: { name: 'Vibrio cholerae', obj: 100, T: 8, p: 0.8 },
    spirillum: { name: 'Spirillum sp.', obj: 100, T: 26, p: 0.8 },
    treponema: { name: 'Treponema pallidum', obj: 100, T: 16, p: 0.7, dark: true },
    yeast: { name: 'Nấm men Saccharomyces cerevisiae', obj: 40, T: 22, p: 0.75, target: { L: 4, W: 3.76 } },
    amoeba: { name: 'Trùng biến hình Amoeba proteus', obj: 10, target: { L: 424 } }
  };
  function microbe(opt) {
    opt = opt || {};
    const kind = opt.kind || 'lactic', M = MICROBE[kind], seed = opt.seed || 11, RX = 1500, RY = 1000;
    if (kind === 'amoeba') return amoebaSpec(seed, M);
    const T = M.T, cache = new Map(), tg = M.target || null;
    const inSmear = (x, y) => (x * x) / (RX * RX) + (y * y) / (RY * RY) <= 1;
    const clearX = tg ? Math.max(9, tg.L * 1.2 + 6) : 0, clearY = tg ? 7 : 0;
    // ---- sinh một nhóm tế bào quanh (0, 0); toạ độ các phần tính theo µm ----
    function gen(R) {
      const parts = []; let k = 'single';
      const chainOfRods = (n, len, W, bend, spore) => {
        let a = R() * TAU, x = 0, y = 0;
        for (let i = 0; i < n; i++) {
          const L = len(), ca = Math.cos(a), sa = Math.sin(a);
          parts.push({ t: 'rod', x: x + ca * L / 2, y: y + sa * L / 2, a, L, W, sp: spore && R() < spore ? 0.32 + R() * 0.36 : 0 });
          x += ca * (L + 0.14); y += sa * (L + 0.14); a += (R() - 0.5) * bend;
        }
      };
      if (kind === 'lactic') { const n = R() < 0.58 ? 1 : R() < 0.6 ? 2 : R() < 0.7 ? 3 : 4; chainOfRods(n, () => 0.8 * (2 + Math.floor(R() * 3)), 0.7, 0.5); k = n === 1 ? 'single' : 'chain'; }
      else if (kind === 'subtilis') { const n = R() < 0.4 ? 1 : R() < 0.65 ? 2 : 3; chainOfRods(n, () => 0.8 * (6 + Math.floor(R() * 5)), 0.9, 0.3, 0.42); k = n === 1 ? 'single' : 'chain'; }
      else if (kind === 'ecoli') { const q = R(); chainOfRods(R() < 0.1 ? 2 : 1, () => (q < 0.6 ? 2.4 : q < 0.82 ? 1.6 : 3.2), 0.6, 0.15); }
      else if (kind === 'pneumo') {
        const a = R() * TAU, n = R() < 0.85 ? 1 : 2;
        for (let j = 0; j < n; j++) for (let i = -1; i <= 1; i += 2) parts.push({ t: 'ell', x: Math.cos(a) * (j * 2.1 + i * 0.47), y: Math.sin(a) * (j * 2.1 + i * 0.47), a, rx: 0.5, ry: 0.4 });
        k = 'pair';
      } else if (kind === 'pyogenes') {
        let a = R() * TAU, x = 0, y = 0; const n = 5 + Math.floor(R() * 9);
        for (let i = 0; i < n; i++) { parts.push({ t: 'coc', x, y, r: 0.4 }); x += Math.cos(a) * 0.83; y += Math.sin(a) * 0.83; a += (R() - 0.5) * 0.7; }
        k = 'chain';
      } else if (kind === 'aureus') {
        if (R() < 0.16) { parts.push({ t: 'coc', x: 0, y: 0, r: 0.4 }); if (R() < 0.5) parts.push({ t: 'coc', x: 0.8, y: 0.1, r: 0.4 }); k = 'single'; }
        else {
          const n = 6 + Math.floor(R() * 18); parts.push({ t: 'coc', x: 0, y: 0, r: 0.4 });
          for (let i = 1, tries = 0; i < n && tries < n * 14; tries++) {
            let best = null, bd = 1e9;
            for (let t = 0; t < 4; t++) { const b = parts[Math.floor(R() * parts.length)], a = R() * TAU, x = b.x + Math.cos(a) * 0.82, y = b.y + Math.sin(a) * 0.82; if (parts.some(q => Math.hypot(q.x - x, q.y - y) < 0.76)) continue; const d = Math.hypot(x, y * 1.25); if (d < bd) { bd = d; best = [x, y]; } }
            if (!best) continue;
            parts.push({ t: 'coc', x: best[0], y: best[1], r: 0.4 }); i++;
          }
          k = 'cluster';
        }
      } else if (kind === 'luteus') {
        const a = R() * TAU, n = R() < 0.8 ? 1 : 2, d = 0.45;
        for (let j = 0; j < n; j++) [[-d, -d], [d, -d], [d, d], [-d, d]].forEach(q => { const u = q[0] + j * 1.86, w = q[1]; parts.push({ t: 'coc', x: u * Math.cos(a) - w * Math.sin(a), y: u * Math.sin(a) + w * Math.cos(a), r: 0.43 }); });
        k = 'tetrad';
      } else if (kind === 'vibrio') { parts.push({ t: 'arc', x: 0, y: 0, rc: 1.3 + R() * 0.7, len: 1.4 + R() * 0.4, a: R() * TAU, W: 0.42 }); }
      else if (kind === 'spirillum') { const L = 14 + R() * 10, n = 2 + Math.floor(R() * 3); parts.push({ t: 'wave', x: 0, y: 0, a: R() * TAU, L, wl: L / n, amp: 1.15, W: 1.5, bend: 0 }); }
      else if (kind === 'treponema') { const L = 6 + R() * 9; parts.push({ t: 'wave', x: 0, y: 0, a: R() * TAU, L, wl: 1.15, amp: 0.3, W: 0.16, bend: (R() - 0.5) * 0.16 }); }
      else if (kind === 'yeast') {
        const q = R(), rx = q < 0.6 ? 2 : q < 0.8 ? 2.4 : 1.7, a = R() * TAU; parts.push({ t: 'ell', x: 0, y: 0, a, rx, ry: rx * 0.94, big: 1 });
        if (R() < 0.32) { const f = 0.42 + R() * 0.3; parts.push({ t: 'ell', x: Math.cos(a) * rx * (1 + f * 0.86), y: Math.sin(a) * rx * (1 + f * 0.86), a, rx: rx * f, ry: rx * 0.94 * f, big: 1 }); k = 'bud'; }
      }
      // đưa tâm nhóm về (0, 0) và tính bán kính bao
      let mx = 0, my = 0; parts.forEach(q => { mx += q.x; my += q.y; }); mx /= parts.length; my /= parts.length;
      let r = 0; parts.forEach(q => { q.x -= mx; q.y -= my; r = Math.max(r, Math.hypot(q.x, q.y) + (q.t === 'rod' ? q.L / 2 : q.t === 'coc' ? q.r : q.t === 'ell' ? q.rx : q.t === 'arc' ? q.len / 2 : q.L / 2)); });
      return { k, parts, r };
    }
    function tile(ix, iy) {
      const key = ix + ',' + iy; let g = cache.get(key); if (g !== undefined) return g;
      g = null;
      const cx = (ix + 0.5) * T, cy = (iy + 0.5) * T;
      if (inSmear(cx, cy) && !(tg && Math.abs(cx) < clearX && Math.abs(cy) < clearY)) {
        const R = rng(((ix * 73856093) ^ (iy * 19349663) ^ (seed * 83492791)) >>> 0);
        if (R() < M.p) { g = gen(R); const j = Math.max(0, T / 2 - Math.min(g.r, T / 2)); g.x = cx + (R() - 0.5) * 2 * j; g.y = cy + (R() - 0.5) * 2 * j; }
      }
      if (cache.size > 6000) cache.clear();
      cache.set(key, g); return g;
    }
    // tế bào để đo: nằm ngang ở tâm mẫu; mẫu tụ cầu có thêm một chùm ở gần đó để vẫn nhận ra cách xếp
    const extra = [];
    if (tg) {
      const q = kind === 'aureus' ? { t: 'coc', x: 0, y: 0, r: 0.4 } : kind === 'yeast' ? { t: 'ell', x: 0, y: 0, a: 0, rx: tg.L / 2, ry: tg.W / 2, big: 1 } : { t: 'rod', x: 0, y: 0, a: 0, L: tg.L, W: tg.W, sp: 0 };
      extra.push({ k: 'single', parts: [q], r: tg.L / 2, x: 0, y: 0, target: true });
      if (kind === 'aureus') { const R = rng(seed * 7 + 3); let g; do { g = gen(R); } while (g.k !== 'cluster' || g.r > 2.6); g.x = 4.6; g.y = -3.9; extra.push(g); }
    }
    const each = (x0, x1, y0, y1, f) => {
      extra.forEach(f);
      const pad = T, ix0 = Math.floor((x0 - pad) / T), ix1 = Math.floor((x1 + pad) / T), iy0 = Math.floor((y0 - pad) / T), iy1 = Math.floor((y1 + pad) / T);
      for (let ix = ix0; ix <= ix1; ix++) for (let iy = iy0; iy <= iy1; iy++) { const g = tile(ix, iy); if (g) f(g); }
    };
    const S = {
      w: RX * 2, h: RY * 2, bg: '#F3F5F1', kind, info: M, target: tg ? { a: tg.L / 2, b: -tg.L / 2, y: 0, L: tg.L } : null,
      draw(c, v) {
        const k = v.k, dark = !!v.dark, ghost = kind === 'treponema' && !dark;
        // vết bôi khô: một lớp màu rất nhạt, hơi loang
        if (!dark) {
          c.save(); c.beginPath(); c.ellipse(0, 0, RX, RY, 0, 0, TAU); c.clip();
          c.fillStyle = ghost ? 'rgba(120,130,140,.035)' : 'rgba(70,120,205,.075)'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
          if (k < 0.4) { c.fillStyle = SC.noise(c, 31, 520, 26, 9); c.globalAlpha = ghost ? 0.02 : 0.03; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); c.globalAlpha = 1; }
          c.restore();
          SC.speck(c, v, 17, 1, 'rgba(90,100,110,.16)');
        }
        const nt = ((v.x1 - v.x0) / T + 2) * ((v.y1 - v.y0) / T + 2);
        if (nt > 9000) {
          // vật kính nhỏ: mỗi tế bào nhỏ hơn một điểm ảnh, chỉ còn thấy vết bôi lấm tấm
          if (!dark && !ghost) { c.save(); c.beginPath(); c.ellipse(0, 0, RX, RY, 0, 0, TAU); c.clip(); c.fillStyle = SC.noise(c, 5, 90, 60, 1.6); c.globalAlpha = 0.16; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); c.restore(); c.globalAlpha = 1; }
          return;
        }
        const fill = dark ? '#F6F3E4' : ghost ? 'rgba(120,130,150,.10)' : '#2F63C8', edge = dark ? '#FFFFFF' : ghost ? 'rgba(120,130,150,.10)' : '#1D3F8F';
        const lw = w => Math.max(w, 1.15 / k), fine = k >= 3.2;
        c.lineCap = 'round'; c.lineJoin = 'round';
        const two = (path, W) => { c.strokeStyle = fine ? edge : fill; c.lineWidth = lw(W); path(); c.stroke(); if (fine && !ghost) { c.strokeStyle = fill; c.lineWidth = W * 0.74; path(); c.stroke(); } };
        each(v.x0, v.x1, v.y0, v.y1, g => {
          if (g.x + g.r < v.x0 || g.x - g.r > v.x1 || g.y + g.r < v.y0 || g.y - g.r > v.y1) return;
          g.parts.forEach(q => {
            const x = g.x + q.x, y = g.y + q.y;
            if (q.t === 'rod') {
              const h = Math.max(0.01, (q.L - q.W) / 2), ca = Math.cos(q.a) * h, sa = Math.sin(q.a) * h;
              two(() => { c.beginPath(); c.moveTo(x - ca, y - sa); c.lineTo(x + ca, y + sa); }, q.W);
              if (q.sp && fine) { const u = (q.sp - 0.5) * (q.L - q.W * 1.6); c.fillStyle = '#EAF1FB'; c.strokeStyle = edge; c.lineWidth = 0.07; c.beginPath(); c.ellipse(x + Math.cos(q.a) * u, y + Math.sin(q.a) * u, q.W * 0.62, q.W * 0.36, q.a, 0, TAU); c.fill(); c.stroke(); }
            } else if (q.t === 'coc') {
              const r = Math.max(q.r, 0.62 / k); c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
              if (fine) { c.strokeStyle = edge; c.lineWidth = 0.1; c.beginPath(); c.arc(x, y, q.r - 0.05, 0, TAU); c.stroke(); }
            } else if (q.t === 'ell') {
              const m = Math.max(1, 0.62 / (k * q.ry)); c.fillStyle = q.big && !dark ? '#5E8BDD' : fill; c.beginPath(); c.ellipse(x, y, q.rx * m, q.ry * m, q.a, 0, TAU); c.fill();
              if (fine || (q.big && k > 0.9)) { c.strokeStyle = edge; c.lineWidth = q.big ? Math.max(0.16, 0.9 / k) : 0.1; c.beginPath(); c.ellipse(x, y, q.rx - (q.big ? 0.08 : 0.05), q.ry - (q.big ? 0.08 : 0.05), q.a, 0, TAU); c.stroke(); }
              if (q.big && k > 2.2 && q.rx > 1.2) { c.fillStyle = 'rgba(29,63,143,.34)'; c.beginPath(); c.arc(x + Math.cos(q.a + 2.2) * q.rx * 0.34, y + Math.sin(q.a + 2.2) * q.rx * 0.34, q.rx * 0.3, 0, TAU); c.fill(); }
            } else if (q.t === 'arc') {
              const half = q.len / q.rc / 2, cx = x - Math.cos(q.a) * q.rc, cy = y - Math.sin(q.a) * q.rc;
              two(() => { c.beginPath(); c.arc(cx, cy, q.rc, q.a - half, q.a + half); }, q.W);
            } else if (q.t === 'wave') {
              const n = Math.max(8, Math.round(q.L / q.wl * 10)), ca = Math.cos(q.a), sa = Math.sin(q.a);
              const path = () => { c.beginPath(); for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * q.L, w = Math.sin(u / q.wl * TAU) * q.amp + q.bend * u * u * 0.5, px = x + ca * u - sa * w, py = y + sa * u + ca * w; if (i) c.lineTo(px, py); else c.moveTo(px, py); } };
              if (dark) { c.strokeStyle = 'rgba(255,250,225,.22)'; c.lineWidth = lw(q.W) * 3.4; path(); c.stroke(); }
              two(path, q.W);
            }
          });
        });
      },
      // nhóm tế bào gần điểm (x, y) nhất trong khoảng tol (µm) tính từ mép nhóm
      pick(x, y, tol) {
        let best = null, bd = 1e9;
        each(x - 14, x + 14, y - 14, y + 14, g => { const d = Math.hypot(g.x - x, g.y - y) - g.r; if (d <= (tol || 0) && d < bd) { bd = d; best = g; } });
        return best ? { k: best.k, x: best.x, y: best.y, g: best } : null;
      },
      hit(x, y, V) { return S.pick(x, y, 7 / kpx(V)); },
      test(kk, x, y, V) { const h = S.hit(x, y, V); return !!(h && h.k === kk); },
      find(kk, V) {
        const cx = V ? V.S.x : 0, cy = V ? V.S.y : 0; let best = null, bd = 1e9;
        each(cx - 60, cx + 60, cy - 60, cy + 60, g => { if (g.k !== kk || g.target) return; const d = Math.hypot(g.x - cx, g.y - cy); if (d < bd) { bd = d; best = g; } });
        return best ? [best.x, best.y] : null;
      }
    };
    return S;
  }
  // Trùng biến hình: vài cá thể rải trên tiêu bản; cá thể ở tâm dài đúng 424 µm theo chiều ngang (53 vạch thước thị kính ở vật kính 10×), hai đầu nằm trên trục ngang.
  function amoebaSpec(seed, M) {
    const R = rng(seed * 13 + 5), list = [];
    const inPoly = (pts, x, y) => { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; } return inside; };
    const make = (cx, cy, len, rot, lobes, exact) => {
      const N = 132, pts = [];
      for (let i = 0; i < N; i++) {
        const th = i / N * TAU; let r = 66;
        lobes.forEach(L => { let d = Math.abs(th - L[0]); d = Math.min(d, TAU - d); r += L[1] * Math.exp(-(d / L[2]) * (d / L[2])); });
        pts.push([Math.cos(th) * r, Math.sin(th) * r]);
      }
      let x0 = 1e9, x1 = -1e9; pts.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); });
      const sc = len / (x1 - x0), ox = -(x0 + x1) / 2 * sc, cr = Math.cos(rot), sr = Math.sin(rot);
      const P = pts.map(q => { const u = q[0] * sc + ox, w = q[1] * sc; return [cx + u * cr - w * sr, cy + u * sr + w * cr]; });
      const at = (u, w) => [cx + (u * sc + ox) * cr - w * sc * sr, cy + (u * sc + ox) * sr + w * sc * cr];
      const A = { x: cx, y: cy, len, P, sc, nuc: at(-34, 14), cv: at(-112, -10), food: [], dots: [], exact: !!exact, r: len * 0.62 };
      for (let i = 0, t = 0; i < 7 && t < 200; t++) { const q = at(-70 + R() * 230, (R() - 0.5) * 70); if (!inPoly(P, q[0], q[1]) || Math.hypot(q[0] - A.nuc[0], q[1] - A.nuc[1]) < 40 * sc || Math.hypot(q[0] - A.cv[0], q[1] - A.cv[1]) < 34 * sc || A.food.some(f => Math.hypot(f[0] - q[0], f[1] - q[1]) < 30 * sc)) continue; A.food.push([q[0], q[1], (8 + R() * 7) * sc, R()]); i++; }
      for (let i = 0, t = 0; i < 300 && t < 4000; t++) { const q = at(-190 + R() * 420, (R() - 0.5) * 300); if (!inPoly(P, q[0], q[1])) continue; A.dots.push([q[0], q[1], 0.8 + R() * 1.6, R()]); i++; }
      return A;
    };
    // cá thể để đo: chân giả dẫn đầu chĩa sang phải, đuôi ở bên trái, cả hai đầu nằm trên trục ngang
    list.push(make(0, 0, M.target.L, 0, [[0, 164, 0.3], [Math.PI, 128, 0.5], [0.92, 112, 0.28], [TAU - 1.1, 96, 0.3], [2.2, 72, 0.33], [TAU - 2.3, 62, 0.3]], true));
    [[-960, 330, 310], [760, -540, 560], [1010, 430, 380], [-520, -640, 250], [-1230, -280, 640], [330, 660, 460]].forEach(q => {
      const lobes = [[0, 120 + R() * 60, 0.3], [Math.PI, 90 + R() * 50, 0.5]]; for (let i = 0; i < 4; i++) lobes.push([0.6 + R() * 5, 50 + R() * 70, 0.26 + R() * 0.1]);
      list.push(make(q[0], q[1], q[2], R() * TAU, lobes));
    });
    const path = (c, P, f) => { c.beginPath(); const n = P.length, pt = i => { const q = P[(i + n) % n]; return f ? f(q) : q; }; for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (!i) c.moveTo(mx, my); else c.quadraticCurveTo(a[0], a[1], mx, my); } const a = pt(0), b = pt(1); c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c.closePath(); };
    const S = {
      w: 3000, h: 2000, bg: '#F2F4EE', kind: 'amoeba', info: M, list, target: { a: M.target.L / 2, b: -M.target.L / 2, y: 0, L: M.target.L },
      draw(c, v) {
        const k = v.k; SC.speck(c, v, 23, 2, 'rgba(90,100,90,.2)');
        list.forEach(A => {
          if (A.x + A.r < v.x0 || A.x - A.r > v.x1 || A.y + A.r < v.y0 || A.y - A.r > v.y1) return;
          // ngoại chất trong, nội chất có hạt
          c.fillStyle = 'rgba(176,196,214,.55)'; c.strokeStyle = '#5F7F9E'; c.lineWidth = Math.max(1.6, 1.2 / k); path(c, A.P); c.fill(); c.stroke();
          c.fillStyle = 'rgba(128,160,196,.5)'; path(c, A.P, q => [A.x + (q[0] - A.x) * 0.84, A.y + (q[1] - A.y) * 0.84]); c.fill();
          if (k > 0.3) {
            A.dots.forEach(d => { c.fillStyle = d[3] < 0.5 ? 'rgba(60,90,130,.5)' : 'rgba(90,110,80,.45)'; c.beginPath(); c.arc(d[0], d[1], d[2], 0, TAU); c.fill(); });
            A.food.forEach(f => { c.fillStyle = 'rgba(226,236,222,.9)'; c.strokeStyle = 'rgba(80,110,90,.7)'; c.lineWidth = 1; c.beginPath(); c.arc(f[0], f[1], f[2], 0, TAU); c.fill(); c.stroke(); c.fillStyle = f[3] < 0.5 ? 'rgba(96,140,70,.85)' : 'rgba(150,120,70,.8)'; c.beginPath(); c.arc(f[0] + f[2] * 0.15, f[1], f[2] * 0.55, 0, TAU); c.fill(); });
            // không bào co bóp: túi tròn trong suốt
            c.fillStyle = 'rgba(244,248,250,.95)'; c.strokeStyle = '#6E8AA6'; c.lineWidth = 1.4; c.beginPath(); c.arc(A.cv[0], A.cv[1], 17 * A.sc, 0, TAU); c.fill(); c.stroke();
          }
          // nhân hình đĩa, bắt màu đậm
          c.fillStyle = '#3F68B0'; c.strokeStyle = '#27478A'; c.lineWidth = Math.max(1.2, 1 / k); c.beginPath(); c.ellipse(A.nuc[0], A.nuc[1], 21 * A.sc, 17 * A.sc, 0.4, 0, TAU); c.fill(); c.stroke();
          if (k > 0.5) { c.fillStyle = 'rgba(25,45,100,.55)'; for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = (5 + (i * 7) % 11) * A.sc; c.beginPath(); c.arc(A.nuc[0] + Math.cos(a) * rr, A.nuc[1] + Math.sin(a) * rr * 0.8, 2.1 * A.sc, 0, TAU); c.fill(); } }
        });
      },
      pick(x, y, tol) { for (const A of list) { if (Math.hypot(x - A.nuc[0], y - A.nuc[1]) <= 21 * A.sc + (tol || 0)) return { k: 'nucleus', x: A.nuc[0], y: A.nuc[1] }; if (Math.hypot(x - A.cv[0], y - A.cv[1]) <= 17 * A.sc + (tol || 0)) return { k: 'vacuole', x: A.cv[0], y: A.cv[1] }; if (inPoly(A.P, x, y)) return { k: 'body', x, y }; } return null; },
      hit(x, y, V) { return S.pick(x, y, 6 / kpx(V)); },
      test(kk, x, y, V) { const h = S.hit(x, y, V); return !!(h && h.k === kk); },
      find(kk) { const A = list[0]; return kk === 'nucleus' ? A.nuc.slice() : kk === 'vacuole' ? A.cv.slice() : [A.x + 120, A.y]; }
    };
    return S;
  }

  return { onion, cheek, micrometer, pollen, POLLEN, microbe, MICROBE };
})();
