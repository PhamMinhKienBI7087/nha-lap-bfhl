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
  // Thêm cho các bài nhuộm khác (Lab Vi sinh vật học, 02/01/2027), mặc định giữ nguyên như cũ: opt.pal { fill, edge, smear, big, spore } màu thuốc nhuộm; opt.p mật độ tế bào;
  //   opt.noTarget bỏ «tế bào để đo» ở tâm; opt.noSmear không tô lớp nền vết bôi (khi vẽ chồng hai mẫu bằng mix()); opt.ghost vẽ tế bào không bắt màu (chỉ còn viền rất nhạt).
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
    const kind = opt.kind || 'lactic', M = MICROBE[kind], seed = opt.seed || 11, RX = 1500, RY = 1000, pal = opt.pal || {}, dens = opt.p || M.p;
    if (kind === 'amoeba') return amoebaSpec(seed, M);
    const T = M.T, cache = new Map(), tg = opt.noTarget ? null : (M.target || null);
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
        if (R() < dens) { g = gen(R); const j = Math.max(0, T / 2 - Math.min(g.r, T / 2)); g.x = cx + (R() - 0.5) * 2 * j; g.y = cy + (R() - 0.5) * 2 * j; }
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
        const k = v.k, dark = !!v.dark, ghost = (kind === 'treponema' || !!opt.ghost) && !dark;
        // vết bôi khô: một lớp màu rất nhạt, hơi loang
        if (!dark && !opt.noSmear) {
          c.save(); c.beginPath(); c.ellipse(0, 0, RX, RY, 0, 0, TAU); c.clip();
          c.fillStyle = pal.smear || (ghost ? 'rgba(120,130,140,.035)' : 'rgba(70,120,205,.075)'); c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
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
        const fill = dark ? '#F6F3E4' : ghost ? 'rgba(120,130,150,.10)' : pal.fill || '#2F63C8', edge = dark ? '#FFFFFF' : ghost ? 'rgba(120,130,150,.10)' : pal.edge || '#1D3F8F';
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
              if (q.sp && fine) { const u = (q.sp - 0.5) * (q.L - q.W * 1.6); c.fillStyle = pal.spore || '#EAF1FB'; c.strokeStyle = edge; c.lineWidth = 0.07; c.beginPath(); c.ellipse(x + Math.cos(q.a) * u, y + Math.sin(q.a) * u, q.W * 0.62, q.W * 0.36, q.a, 0, TAU); c.fill(); c.stroke(); }
            } else if (q.t === 'coc') {
              const r = Math.max(q.r, 0.62 / k); c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
              if (fine) { c.strokeStyle = edge; c.lineWidth = 0.1; c.beginPath(); c.arc(x, y, q.r - 0.05, 0, TAU); c.stroke(); }
            } else if (q.t === 'ell') {
              const m = Math.max(1, 0.62 / (k * q.ry)); c.fillStyle = q.big && !dark ? (pal.big || '#5E8BDD') : fill; c.beginPath(); c.ellipse(x, y, q.rx * m, q.ry * m, q.a, 0, TAU); c.fill();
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
  // Vẽ chồng nhiều mẫu vi sinh vật lên cùng một vết bôi (ví dụ vết bôi hỗn hợp hai loài sau khi nhuộm Gram). list: [{ s: mẫu tạo bằng microbe(), tag: 'tên nhóm' }].
  // pick/hit/test/find trả về và nhận «tag» của mẫu con (không phải kiểu xếp của từng nhóm tế bào), nên dùng được cho câu «chạm vào một tế bào của nhóm …».
  function mix(list) {
    const a = list[0].s;
    const S = {
      w: a.w, h: a.h, bg: a.bg, kind: 'mix', list,
      draw(c, v) { list.forEach(q => { c.save(); q.s.draw(c, v); c.restore(); }); },
      pick(x, y, tol) { let best = null, bd = 1e9; list.forEach(q => { const h = q.s.pick(x, y, tol); if (!h) return; const d = Math.hypot(h.x - x, h.y - y) - h.g.r; if (d < bd) { bd = d; best = { k: q.tag, x: h.x, y: h.y, g: h.g }; } }); return best; },
      hit(x, y, V) { return S.pick(x, y, 7 / kpx(V)); },
      test(kk, x, y, V) { const h = S.hit(x, y, V); return !!(h && h.k === kk); },
      find(kk, V) { const q = list.find(z => z.tag === kk); if (!q) return null; return q.s.find('single', V) || q.s.find('chain', V) || q.s.find('cluster', V) || q.s.find('pair', V) || q.s.find('tetrad', V) || q.s.find('bud', V); }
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

  // ---- mẫu vật của Khu 2 Lab Tế bào học (thài lài tía, mầm giá đỗ, trùng giày) ----
  // =====================================================================================================
  // BIỂU BÌ MẶT DƯỚI LÁ THÀI LÀI TÍA (Tradescantia pallida 'Purpurea'), tiêu bản tươi, không nhuộm
  // Số đo: tế bào biểu bì mặt dưới dài 125–225 µm, rộng khoảng 80–125 µm, không bào chứa anthocyanin; khí khổng kiểu bốn tế bào phụ (tetracytic),
  //   chỉ có ở mặt dưới lá (Chimpan & Şipoş 2009, Biharean Biologist 3(1): 1–4). Tế bào nhìn từ trên xuống là đa giác, vách thẳng (Paiva và cs. 2003,
  //   Braz. Arch. Biol. Technol. 46: 617–624). Chiều dài khí khổng 57 µm, mật độ khoảng 36 khí khổng/mm² và chỉ số khí khổng 16,4 lấy theo loài cùng chi
  //   Tradescantia spathacea (Bercu 2013, Botanica Serbica 37(2): 121–126); từ ba số đó tính ra: cứ một tế bào biểu bì thường thì có khoảng một bộ khí khổng.
  // SỐ MINH HOẠ (chưa có nguồn mô tả riêng): màu nhạt hơn của bốn tế bào phụ, số lục lạp trong tế bào khí khổng, vị trí nhân, mức co của khối nguyên sinh chất
  //   (còn khoảng một nửa diện tích khi co hẳn), thứ tự tế bào nào co trước.
  // Hai kiểu co nguyên sinh (lõm: màng tách khỏi thành thành từng hốc; lồi: khối nguyên sinh chất bo tròn) theo Lang và cs. (2014, Plants 3: 583–593).
  // Trạng thái đổi được trong lúc soi (S.st): p = mức co nguyên sinh chung (0..1); pore = độ mở khí khổng (1 mở, 0 đóng); dead = phần tế bào đã chết (không nở lại).
  // opt: { seed, w, h, p, pore, dead }
  // =====================================================================================================
  function thailai(opt) {
    opt = opt || {};
    const seed = opt.seed || 11, W = opt.w || 3000, H = opt.h || 2400, s = 88, h = 100, dx = 1.5 * s, GRX = 28.5, GRY = 20;
    const st = { p: opt.p || 0, pore: opt.pore != null ? opt.pore : 1, dead: opt.dead || 0 };
    const hs = (i, j, n) => SC.hash(i, j, seed * 7 + n);
    const cl01 = v => Math.max(0, Math.min(1, v)), sm = v => { v = cl01(v); return v * v * (3 - 2 * v); };
    const inPoly = (pts, x, y) => { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; } return inside; };
    const distSeg = (x, y, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], t = cl01(((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1)); return Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t); };
    const distPoly = (P, x, y) => { let d = 1e9; for (let i = 0; i < P.length; i++) d = Math.min(d, distSeg(x, y, P[i], P[(i + 1) % P.length])); return d; };
    const centroid = P => { let x = 0, y = 0; P.forEach(q => { x += q[0]; y += q[1]; }); return [x / P.length, y / P.length]; };
    // đỉnh của lưới lục giác dẹt: xê dịch ngẫu nhiên nhưng cố định theo vị trí, nên hai tế bào kề nhau dùng chung đỉnh và vách luôn khít
    const vert = (px, py) => { const a = Math.round(px / (s / 2)), b = Math.round(py / (h / 2)); return [px + (SC.hash(a, b, seed + 1) - 0.5) * s * 0.3, py + (SC.hash(a, b, seed + 2) - 0.5) * h * 0.2]; };
    const odd = i => (i & 1) ? 0.5 : 0;
    const inS = (i, j) => Math.abs(i * dx) < W / 2 - s && Math.abs((j + odd(i)) * h) < H / 2 - h * 0.6;
    const isSt = (i, j) => hs(i, j, 3) < 0.46;
    const cache = new Map();
    function cell(i, j) {
      const key = i + ',' + j; let c = cache.get(key); if (c) return c;
      const cx = i * dx, cy = (j + odd(i)) * h;
      const P = [vert(cx - s, cy), vert(cx - s / 2, cy - h / 2), vert(cx + s / 2, cy - h / 2), vert(cx + s, cy), vert(cx + s / 2, cy + h / 2), vert(cx - s / 2, cy + h / 2)];
      const C = centroid(P);
      c = { i, j, P, C, stoma: isSt(i, j), tint: hs(i, j, 4), delay: 0.55 * hs(i, j, 5) + 0.45 * cl01(0.5 - cx / W), anc: [(hs(i, j, 6) - 0.5) * s * 0.42, (hs(i, j, 7) - 0.5) * h * 0.3], nuc: [(hs(i, j, 8) < 0.5 ? -1 : 1) * s * (0.26 + 0.2 * hs(i, j, 9)), (hs(i, j, 10) - 0.5) * h * 0.42], dead: hs(i, j, 11) };
      if (c.stoma) {
        // điểm trên hình bầu dục của hai tế bào khí khổng, theo góc (độ)
        const E = (deg, m) => { const a = deg * Math.PI / 180; return [C[0] + Math.cos(a) * (GRX + (m || 0)), C[1] + Math.sin(a) * (GRY + (m || 0))]; };
        const arc = (a0, a1) => { const out = []; for (let q = 0; q <= 4; q++) out.push(E(a0 + (a1 - a0) * q / 4, 1.5)); return out; };
        // bốn tế bào phụ: hai tế bào bên (nằm dọc theo hai tế bào khí khổng) và hai tế bào ở hai đầu
        c.sub = [
          [P[1], P[2]].concat(arc(315, 225)),
          [P[4], P[5]].concat(arc(135, 45)),
          [P[5], P[0], P[1]].concat(arc(225, 135)),
          [P[2], P[3], P[4]].concat(arc(45, -45))
        ].map((poly, q) => ({ P: poly, C: centroid(poly), anc: [(hs(i, j, 20 + q) - 0.5) * 8, (hs(i, j, 24 + q) - 0.5) * 6] }));
        c.spokes = [[P[1], E(225)], [P[2], E(315)], [P[4], E(45)], [P[5], E(135)]];
        c.chl = []; for (let q = 0; q < 14; q++) { const up = q < 7 ? -1 : 1, t = ((q % 7) + 0.5) / 7, a = Math.PI * (0.14 + 0.72 * t); c.chl.push([-Math.cos(a) * GRX * 0.78 + (hs(i, j, 30 + q) - 0.5) * 3, up * (Math.sin(a) * GRY * 0.66 + 1 + (hs(i, j, 50 + q) - 0.5) * 2.4), 2.1 + hs(i, j, 70 + q) * 0.9]); }
      }
      cache.set(key, c); return c;
    }
    // mức co nguyên sinh của từng tế bào: tế bào ở gần phía dung dịch chảy vào (bên phải của mẫu) và tế bào có «độ trễ» nhỏ thì co trước
    const DL = 0.34;
    const pcOf = c => (st.dead && c.dead < st.dead) ? 1 : cl01((st.p - c.delay * DL) / (1 - DL));
    // đa giác của khối nguyên sinh chất ở mức co pc: thu về phía một điểm neo lệch tâm (khối nguyên sinh chất thường còn dính một phía thành)
    function protoPts(P, C, anc, pc, k) {
      const e = sm((pc - 0.16) / 0.84), sx = 1 - 0.31 * e * k, sy = 1 - 0.24 * e * k, ax = C[0] + anc[0] * e, ay = C[1] + anc[1] * e, ins = 2.2 + 3.2 * cl01(pc / 0.16);
      const Q = P.map(q => [ax + (q[0] - ax) * sx, ay + (q[1] - ay) * sy]), QC = centroid(Q);
      return Q.map(q => { const d = Math.hypot(q[0] - QC[0], q[1] - QC[1]) || 1, f = Math.max(0.2, 1 - ins * 1.25 / d); return [QC[0] + (q[0] - QC[0]) * f, QC[1] + (q[1] - QC[1]) * f]; });
    }
    // đường viền bo góc: f = 0,5 thì thành một khối tròn trịa đi qua trung điểm các cạnh
    function roundPath(c, Q, f) {
      const n = Q.length; c.beginPath();
      for (let i = 0; i < n; i++) {
        const p = Q[i], a = Q[(i + n - 1) % n], b = Q[(i + 1) % n];
        const ax = p[0] + (a[0] - p[0]) * f, ay = p[1] + (a[1] - p[1]) * f, bx = p[0] + (b[0] - p[0]) * f, by = p[1] + (b[1] - p[1]) * f;
        if (!i) c.moveTo(ax, ay); else c.lineTo(ax, ay);
        c.quadraticCurveTo(p[0], p[1], bx, by);
      }
      c.closePath();
    }
    const polyPath = (c, P) => { c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
    const purple = (pc, tint, a) => { const m = sm(pc), r = Math.round(178 - 56 * m + tint * 14), g = Math.round(86 - 50 * m + tint * 10), b = Math.round(166 - 46 * m + tint * 8); return `rgba(${r},${g},${b},${(a * (0.8 + 0.16 * m)).toFixed(3)})`; };
    const S = {
      w: W, h: H, bg: '#F2EFF3', st, live: false,
      draw(c, v) {
        const k = v.k, coarse = k < 0.17, fine = k > 0.62, lw = Math.max(2.2, 1.15 / k);
        const i0 = Math.floor(v.x0 / dx) - 1, i1 = Math.ceil(v.x1 / dx) + 1, j0 = Math.floor(v.y0 / h) - 2, j1 = Math.ceil(v.y1 / h) + 1, cells = [];
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (inS(i, j)) cells.push(cell(i, j));
        // nền của mảnh biểu bì: thành tế bào và dung dịch ngấm giữa thành với màng (gần như không màu)
        c.fillStyle = '#F7F4F8'; cells.forEach(q => { polyPath(c, q.P); c.fill(); });
        // khối nguyên sinh chất có không bào màu tím
        cells.forEach(q => {
          const pc = pcOf(q);
          if (!q.stoma) {
            const Q = protoPts(q.P, q.C, q.anc, pc, 1); c.fillStyle = purple(pc, q.tint, 1);
            if (coarse) polyPath(c, Q); else roundPath(c, Q, 0.06 + 0.44 * sm(pc / 0.6));
            c.fill();
            if (!coarse) { c.strokeStyle = `rgba(92,38,92,${0.25 + 0.45 * sm(pc)})`; c.lineWidth = Math.max(1, 0.8 / k); c.stroke(); }
            if (fine) {
              const e = sm((pc - 0.16) / 0.84), nx = q.C[0] + q.anc[0] * e + (q.nuc[0] - q.anc[0] * e) * (1 - 0.34 * e), ny = q.C[1] + q.anc[1] * e + (q.nuc[1] - q.anc[1] * e) * (1 - 0.3 * e);
              c.fillStyle = 'rgba(240,230,243,.8)'; c.strokeStyle = 'rgba(110,70,120,.65)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(nx, ny, 10.5, 9, 0.3, 0, TAU); c.fill(); c.stroke();
              c.fillStyle = 'rgba(120,80,130,.6)'; c.beginPath(); c.arc(nx - 2.5, ny + 1.5, 2.1, 0, TAU); c.fill();
            }
          } else {
            q.sub.forEach(sb => { const Q = protoPts(sb.P, sb.C, sb.anc, pc, 0.62); c.fillStyle = purple(pc, q.tint, 0.36); if (coarse) polyPath(c, Q); else roundPath(c, Q, 0.05 + 0.3 * sm(pc / 0.6)); c.fill(); });
          }
        });
        // thành tế bào
        c.strokeStyle = '#6E5C7C'; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round';
        cells.forEach(q => { polyPath(c, q.P); c.stroke(); });
        if (!coarse) { c.lineWidth = lw * 0.72; c.beginPath(); cells.forEach(q => { if (q.stoma) q.spokes.forEach(sp => { c.moveTo(sp[0][0], sp[0][1]); c.lineTo(sp[1][0], sp[1][1]); }); }); c.stroke(); }
        // khí khổng: hai tế bào hình hạt đậu úp vào nhau, giữa là lỗ khí
        cells.forEach(q => {
          if (!q.stoma) return;
          const po = st.pore, ry = GRY - 3.4 * (1 - po), x = q.C[0], y = q.C[1];
          if (coarse) { c.fillStyle = '#8FB47A'; c.beginPath(); c.ellipse(x, y, GRX, ry, 0, 0, TAU); c.fill(); return; }
          c.fillStyle = '#DCEBCB'; c.strokeStyle = '#4F6B43'; c.lineWidth = Math.max(1.6, 1 / k);
          c.beginPath(); c.ellipse(x, y, GRX, ry, 0, 0, TAU); c.fill(); c.stroke();
          if (fine) { c.fillStyle = '#5FA046'; q.chl.forEach(d => { c.beginPath(); c.arc(x + d[0], y + d[1] * (ry / GRY), d[2], 0, TAU); c.fill(); }); }
          // vách chung của hai tế bào khí khổng ở hai đầu, lỗ khí ở giữa
          c.strokeStyle = '#4F6B43'; c.lineWidth = Math.max(1.3, 0.9 / k); c.beginPath(); c.moveTo(x - GRX, y); c.lineTo(x + GRX, y); c.stroke();
          const py = 0.5 + 6.2 * po;
          c.fillStyle = po > 0.08 ? '#FBFAF4' : '#3E5235'; c.strokeStyle = '#33472B'; c.lineWidth = Math.max(1.5, 1 / k);
          c.beginPath(); c.ellipse(x, y, 16.5, py, 0, 0, TAU); c.fill(); c.stroke();
        });
      },
      cell, pcOf,
      locate(x, y) {
        const ic = Math.round(x / dx);
        for (let i = ic - 1; i <= ic + 1; i++) { const jc = Math.round(y / h - odd(i)); for (let j = jc - 1; j <= jc + 1; j++) { if (!inS(i, j)) continue; const q = cell(i, j); if (inPoly(q.P, x, y)) return q; } }
        return null;
      },
      // cấu trúc nằm dưới điểm chạm: 'wall' | 'vacuole' (khối màu tím) | 'gap' (khoảng giữa thành và khối tím) | 'guard' | 'pore' | 'sub'
      hit(x, y, V) {
        const q = S.locate(x, y); if (!q) return null;
        const kp = kpx(V), dw = distPoly(q.P, x, y);
        if (q.stoma) {
          const ry = GRY - 3.4 * (1 - st.pore), ex = (x - q.C[0]) / GRX, ey = (y - q.C[1]) / ry;
          if (ex * ex + ey * ey <= 1) { const py = 0.5 + 6.2 * st.pore, px = (x - q.C[0]) / 16.5, pyy = (y - q.C[1]) / (py + 1.2); return (st.pore > 0.08 && px * px + pyy * pyy <= 1) ? { k: 'pore', x: q.C[0], y: q.C[1] } : { k: 'guard', x, y }; }
          return dw <= Math.max(4, 5 / kp) ? { k: 'wall', x, y } : { k: 'sub', x, y };
        }
        if (dw <= Math.max(4, 5 / kp)) return { k: 'wall', x, y };
        return inPoly(protoPts(q.P, q.C, q.anc, pcOf(q), 1), x, y) ? { k: 'vacuole', x, y } : { k: 'gap', x, y };
      },
      // rộng tay về phía cấu trúc đang được hỏi; chỉ tính sai khi chạm hẳn vào cấu trúc khác
      test(kk, x, y, V) {
        const q = S.locate(x, y); if (!q) return false;
        const kp = kpx(V), dw = distPoly(q.P, x, y), m = Math.max(3, 7 / kp);
        const inG = mm => { if (!q.stoma) return false; const ry = GRY - 3.4 * (1 - st.pore), ex = (x - q.C[0]) / (GRX + mm), ey = (y - q.C[1]) / (ry + mm); return ex * ex + ey * ey <= 1; };
        const inP = mm => { if (!q.stoma) return false; const px = (x - q.C[0]) / (16.5 + mm), py = (y - q.C[1]) / (0.5 + 6.2 * st.pore + mm); return px * px + py * py <= 1; };
        if (kk === 'pore') return inP(Math.max(2.5, 5 / kp));
        if (kk === 'guard') return inG(m * 0.6) && !inP(0);
        if (inG(0)) return false;
        if (kk === 'wall') return dw <= Math.max(5, 9 / kp);
        if (q.stoma) return kk === 'sub' && dw > 3;
        const inV = inPoly(protoPts(q.P, q.C, q.anc, pcOf(q), 1), x, y);
        if (kk === 'vacuole') return inV && dw >= Math.min(9, Math.max(5, 6 / kp));
        if (kk === 'gap') return !inV && pcOf(q) > 0.35 && dw > 1.5;
        return false;
      },
      // tế bào thường và bộ khí khổng gần tâm thị trường nhất
      near(V, stoma) {
        const cx = V ? V.S.x : 0, cy = V ? V.S.y : 0, ic = Math.round(cx / dx); let best = null, bd = 1e9;
        for (let i = ic - 4; i <= ic + 4; i++) { const jc = Math.round(cy / h); for (let j = jc - 4; j <= jc + 4; j++) { if (!inS(i, j)) continue; const q = cell(i, j); if (!!q.stoma !== !!stoma) continue; const d = Math.hypot(q.C[0] - cx, q.C[1] - cy); if (d < bd) { bd = d; best = q; } } }
        return best;
      },
      find(kk, V) {
        if (kk === 'guard' || kk === 'pore' || kk === 'sub') { const q = S.near(V, true); if (!q) return null; return kk === 'pore' ? [q.C[0], q.C[1]] : kk === 'guard' ? [q.C[0] - 6, q.C[1] + GRY * 0.62] : [q.sub[0].C[0], q.sub[0].C[1]]; }
        const q = S.near(V, false); if (!q) return null;
        if (kk === 'wall') return [(q.P[1][0] + q.P[2][0]) / 2, (q.P[1][1] + q.P[2][1]) / 2];
        if (kk === 'gap') { const Q = protoPts(q.P, q.C, q.anc, pcOf(q), 1); let far = 0, at = null; q.P.forEach((p, i) => { const d = Math.hypot(p[0] - Q[i][0], p[1] - Q[i][1]); if (d > far) { far = d; at = [(p[0] * 0.62 + Q[i][0] * 0.38), (p[1] * 0.62 + Q[i][1] * 0.38)]; } }); return at; }
        const e = sm((pcOf(q) - 0.16) / 0.84); return [q.C[0] + q.anc[0] * e, q.C[1] + q.anc[1] * e];
      },
      // một chỗ để soi ở vật kính 40×: trong thị trường có một bộ khí khổng và ít nhất ba tế bào thường xung quanh
      target(x0, y0) {
        const ic = Math.round((x0 || 0) / dx), jc = Math.round((y0 || 0) / h); let best = null, bs = -1;
        for (let i = ic - 3; i <= ic + 3; i++) for (let j = jc - 3; j <= jc + 3; j++) {
          if (!inS(i, j) || !isSt(i, j)) continue; const q = cell(i, j);
          const nb = [[i, j - 1], [i, j + 1], [i - 1, j - 1 + (i & 1 ? 1 : 0)], [i - 1, j + (i & 1 ? 1 : 0)], [i + 1, j - 1 + (i & 1 ? 1 : 0)], [i + 1, j + (i & 1 ? 1 : 0)]].filter(n => inS(n[0], n[1])).map(n => cell(n[0], n[1])).filter(n => !n.stoma);
          const sc = nb.length - Math.hypot(q.C[0] - (x0 || 0), q.C[1] - (y0 || 0)) / 400;
          if (nb.length >= 3 && sc > bs) { bs = sc; const m = centroid(nb.map(n => n.C)); best = { x: q.C[0] + (m[0] - q.C[0]) * 0.55, y: q.C[1] + (m[1] - q.C[1]) * 0.55, stoma: q, cells: nb }; }
        }
        return best;
      }
    };
    return S;
  }

  // =====================================================================================================
  // LÁT CẮT NGANG MẦM GIÁ ĐỖ (thân mầm đậu xanh) sau khi ngâm xanh methylene 0,5% khoảng 10 phút rồi rửa bằng nước cất
  // Kết quả vẽ theo SGK Sinh học 10 Cánh Diều, trang 60 (đọc qua bản chép của VietJack): tế bào của mầm đã ngâm nước sôi bắt màu xanh;
  //   tế bào của mầm sống hầu như không bắt màu.
  // HÌNH VẼ, SỐ MINH HOẠ (chưa có nguồn đo): lát tròn đường kính khoảng 2 mm; nhu mô vỏ và nhu mô ruột là các tế bào đa giác bo góc cỡ 55–70 µm;
  //   một vòng tám bó mạch nhỏ ở khoảng giữa bán kính; lớp ngoài cùng là biểu bì.
  // opt: { seed, dead (true: mầm đã ngâm nước sôi khoảng 5 phút), smear (true: chưa rửa, thuốc nhuộm còn dính trên mặt lát cắt) }
  // =====================================================================================================
  function sprout(opt) {
    opt = opt || {};
    const seed = opt.seed || 5, dead = !!opt.dead, smear = !!opt.smear, R0 = 1000, a = 62, r = a / Math.sqrt(3), NB = 8;
    const hs = (i, j, n) => SC.hash(i, j, seed * 5 + n);
    const edge = th => R0 * (1 + 0.022 * Math.sin(th * 3 + seed) + 0.016 * Math.sin(th * 7 + seed * 2.3));
    const vert = (px, py) => { const A = Math.round(px / (a / 2)), B = Math.round(py / (r / 2)); return [px + (SC.hash(A, B, seed + 3) - 0.5) * a * 0.26, py + (SC.hash(A, B, seed + 4) - 0.5) * r * 0.42]; };
    const bundles = []; for (let q = 0; q < NB; q++) { const th = (q + 0.3) / NB * TAU; bundles.push([Math.cos(th) * R0 * 0.5, Math.sin(th) * R0 * 0.5]); }
    const cache = new Map();
    function cell(i, j) {
      const key = i + ',' + j; let c = cache.get(key); if (c !== undefined) return c;
      const cx = a * (i + ((j & 1) ? 0.5 : 0)), cy = 1.5 * r * j, d = Math.hypot(cx, cy), Re = edge(Math.atan2(cy, cx));
      if (d > Re - a * 0.42) { cache.set(key, null); return null; }
      const P = [vert(cx, cy - r), vert(cx + a / 2, cy - r / 2), vert(cx + a / 2, cy + r / 2), vert(cx, cy + r), vert(cx - a / 2, cy + r / 2), vert(cx - a / 2, cy - r / 2)];
      const rho = d / Re, nb = bundles.findIndex(b => Math.hypot(cx - b[0], cy - b[1]) < 58);
      c = { P, x: cx, y: cy, rho, epi: d > Re - a * 1.3, vb: nb >= 0, tint: hs(i, j, 1), nx: cx + (hs(i, j, 2) - 0.5) * a * 0.42, ny: cy + (hs(i, j, 3) - 0.5) * a * 0.42, sp: hs(i, j, 4) };
      cache.set(key, c); return c;
    }
    const roundPath = (c, Q, f) => { const n = Q.length; c.beginPath(); for (let i = 0; i < n; i++) { const p = Q[i], A = Q[(i + n - 1) % n], B = Q[(i + 1) % n], ax = p[0] + (A[0] - p[0]) * f, ay = p[1] + (A[1] - p[1]) * f, bx = p[0] + (B[0] - p[0]) * f, by = p[1] + (B[1] - p[1]) * f; if (!i) c.moveTo(ax, ay); else c.lineTo(ax, ay); c.quadraticCurveTo(p[0], p[1], bx, by); } c.closePath(); };
    const shrink = (cl, m) => cl.P.map(q => { const dq = Math.hypot(q[0] - cl.x, q[1] - cl.y) || 1, f = Math.max(0.3, 1 - m / dq); return [cl.x + (q[0] - cl.x) * f, cl.y + (q[1] - cl.y) * f]; });
    const fillOf = cl => {
      if (dead) { const m = 0.56 + 0.4 * Math.pow(cl.rho, 1.6) + (cl.tint - 0.5) * 0.1; return `rgb(${Math.round(232 - 150 * m)},${Math.round(238 - 110 * m)},${Math.round(246 - 30 * m)})`; }
      const e = cl.epi ? 0.12 : 0; return `rgb(${Math.round(247 - 26 * e + cl.tint * 4)},${Math.round(245 - 14 * e + cl.tint * 3)},${Math.round(232 + 12 * e)})`;
    };
    const S = {
      w: 2600, h: 2600, bg: '#F3F5F0', dead, smear,
      draw(c, v) {
        const k = v.k, coarse = k < 0.17, fine = k > 0.62;
        // nền của lát cắt: vách tế bào và khoảng gian bào
        c.fillStyle = dead ? '#5F7FBE' : '#C9CCB4'; c.beginPath(); for (let q = 0; q <= 72; q++) { const th = q / 72 * TAU, R = edge(th) - a * 0.2; q ? c.lineTo(Math.cos(th) * R, Math.sin(th) * R) : c.moveTo(Math.cos(th) * R, Math.sin(th) * R); } c.closePath(); c.fill();
        c.strokeStyle = dead ? '#3F5E9E' : '#9A9D84'; c.lineWidth = Math.max(4, 2 / k); c.stroke();
        const j0 = Math.floor(v.y0 / (1.5 * r)) - 1, j1 = Math.ceil(v.y1 / (1.5 * r)) + 1, i0 = Math.floor(v.x0 / a) - 1, i1 = Math.ceil(v.x1 / a) + 1, list = [];
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const cl = cell(i, j); if (cl) list.push(cl); }
        list.forEach(cl => {
          c.fillStyle = fillOf(cl);
          if (coarse) { c.beginPath(); cl.P.forEach((q, n) => (n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); }
          else { roundPath(c, shrink(cl, cl.vb ? 2.4 : 1.6), 0.24); c.fill(); }
        });
        if (coarse) { c.strokeStyle = dead ? 'rgba(52,84,150,.55)' : 'rgba(150,154,130,.6)'; c.lineWidth = 1 / k * 0.6; list.forEach(cl => { c.beginPath(); cl.P.forEach((q, n) => (n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.stroke(); }); }
        // bó mạch: mỗi tế bào trong bó vẽ thành mấy mạch dẫn nhỏ, vách dày
        list.forEach(cl => {
          if (!cl.vb) return;
          c.strokeStyle = dead ? '#2C4686' : '#7C7F66'; c.fillStyle = dead ? '#9DB6E6' : '#FBFAF0'; c.lineWidth = Math.max(2.2, 1 / k);
          const n = coarse ? 1 : 4; for (let q = 0; q < n; q++) { const th = q / n * TAU + cl.sp * 3, rr = coarse ? 0 : 13, vr = coarse ? 16 : 9 + ((q * 3 + Math.round(cl.sp * 7)) % 4); c.beginPath(); c.arc(cl.x + Math.cos(th) * rr, cl.y + Math.sin(th) * rr, vr, 0, TAU); c.fill(); c.stroke(); }
        });
        if (!coarse) {
          // nhân: ở mầm đã ngâm nước sôi bắt màu xanh đậm; ở mầm sống gần như không thấy
          list.forEach(cl => {
            if (cl.vb) return;
            if (dead) { c.fillStyle = 'rgba(34,62,140,.9)'; c.beginPath(); c.arc(cl.nx, cl.ny, 6.2, 0, TAU); c.fill(); }
            else if (fine) { c.fillStyle = 'rgba(190,190,170,.5)'; c.strokeStyle = 'rgba(150,150,130,.6)'; c.lineWidth = 0.8; c.beginPath(); c.arc(cl.nx, cl.ny, 5.6, 0, TAU); c.fill(); c.stroke(); }
          });
          if (fine && dead) { c.save(); c.globalAlpha = 0.2; c.fillStyle = SC.noise(c, 23, 40, 150, 2.6); list.forEach(cl => { if (cl.vb) return; roundPath(c, shrink(cl, 3), 0.24); c.fill(); }); c.restore(); }
        }
        if (smear) {
          // chưa rửa: thuốc nhuộm còn bám thành mảng trên mặt lát cắt và loang ra nước quanh mẫu
          for (let q = 0; q < 46; q++) {
            const R = rng(seed * 131 + q * 17 + 5), th = R() * TAU, d = Math.sqrt(R()) * R0 * 1.08, x = Math.cos(th) * d, y = Math.sin(th) * d, rr = 60 + R() * 210, al = 0.2 + R() * 0.28, rot = R() * 6;
            if (x + rr < v.x0 || x - rr > v.x1 || y + rr < v.y0 || y - rr > v.y1) continue;
            c.fillStyle = `rgba(42,84,190,${al.toFixed(2)})`; SC.blob(c, x, y, rr, 9, 0.28, R, rot); c.fill();
          }
        }
      },
      hit(x, y) { return Math.hypot(x, y) <= edge(Math.atan2(y, x)) ? { k: 'cell', x, y } : null; },
      test(kk, x, y) { return kk === 'cell' && Math.hypot(x, y) <= edge(Math.atan2(y, x)); },
      find() { return [R0 * 0.72, 0]; }
    };
    return S;
  }

  // =====================================================================================================
  // TRÙNG GIÀY Paramecium caudatum ĂN NẤM MEN NHUỘM ĐỎ CONGO (tiêu bản tươi, trùng giày bơi chậm trong vòng methyl cellulose 3%)
  // Số đo dùng để vẽ:
  //   trùng giày dài 170–330 µm, thường 200–300 µm; đầu trước tròn, đuôi thuôn; lông bơi phủ kín; rãnh miệng dài dẫn tới khoang miệng; hai không bào co bóp có các ống
  //   toả hình sao (Wikipedia «Paramecium caudatum»; báo cáo thực hành của thầy Kiên đo khoảng 162,5 µm) → vẽ dài 230 µm. Nấm men hình cầu 3–5 µm (NCSU MB352, mục 3.2).
  //   Không bào tiêu hoá hình thành ở cuối hầu rồi đi vòng trong tế bào; bã thải ra ở lỗ thoát (trang «Paramecium Morphology» của Bảo tàng Cổ sinh vật học, ĐH California Berkeley).
  //   pH trong một không bào tiêu hoá: 7,0 → 3,0 trong 5 phút, từ phút thứ 8 tăng nhanh về trung tính; túi acid (acidosome) hoà vào sau 15–30 giây, lysosome chỉ hoà vào
  //   không bào từ 8 phút tuổi (Allen & Fok 1983, J. Cell Biol. 97: 566–570, dẫn Fok và cs. 1982). Không bào co nhỏ dần, nhỏ nhất sau khoảng 8 phút, rồi phồng lại; với đỏ Congo
  //   thì ngả xanh lúc co và ngả cam khi phồng lại (Mast 1947, Biol. Bull. 92: 31–72). Đỏ Congo: xanh tím ở pH 3,0, đỏ ở pH 5,0 (ChEBI); khoảng chuyển màu 3,0–5,2 (Sigma).
  // SỐ MINH HOẠ: không bào co còn khoảng 60% đường kính; khoảng 2 phút có một không bào mới; đường đi vòng và thời gian một vòng (9 phút); số tế bào men trong một không bào;
  //   vị trí nhân lớn và hai không bào co bóp; nhịp co bóp.
  // Trạng thái (S.st): t = số phút kể từ lúc trùng giày bắt đầu nuốt nấm men (bài thí nghiệm đặt, có thể tua nhanh); on = đã nhỏ nấm men chưa.
  // =====================================================================================================
  function paramecium(opt) {
    opt = opt || {};
    const seed = opt.seed || 9, st = { t: opt.t || 0, on: opt.on !== false };
    const cl01 = v => Math.max(0, Math.min(1, v)), sm = v => { v = cl01(v); return v * v * (3 - 2 * v); }, mix = (A, B, f) => A.map((q, i) => q + (B[i] - q) * f);
    const hs = (i, j) => SC.hash(i, j, seed * 3 + 1);
    // đường viền thân (µm): trục dọc theo x, đầu trước ở phía −x, đuôi ở phía +x; mặt bụng (có rãnh miệng) ở phía +y
    const OUT = [[-115, 0], [-106, -15], [-84, -24], [-42, -29], [8, -31], [54, -28], [88, -19], [108, -8], [115, 0], [108, 8], [88, 17], [56, 25], [22, 28], [-4, 23], [-36, 17], [-72, 17], [-100, 13]];
    const GROOVE = [[-101, 11], [-72, 15], [-36, 15], [-6, 21], [6, 22], [2, 12], [-14, 7], [-44, 5], [-78, 6], [-98, 6]];   // rãnh miệng: dải lõm chạy từ đầu trước tới giữa thân
    const GUL = [[-4, 21], [8, 22], [20, 14], [28, 5], [24, 0], [15, 7], [4, 12]];                                          // khoang miệng và hầu, đi chéo vào trong
    const G0 = [27, 3];                                                                                                     // cuối hầu: nơi không bào tiêu hoá hình thành
    // vòng đi của không bào tiêu hoá: từ cuối hầu ra phía đuôi, theo phía lưng lên nửa trước, vòng về qua giữa thân rồi tới vùng lỗ thoát ở phía bụng gần đuôi (điểm cuối của LOOP).
    // Đường đi được chọn sao cho không bào tiêu hoá không bao giờ đè lên hai không bào co bóp (đã tính: hở ít nhất 1 µm) và không chạm viền thân.
    const LOOP = [[80, 6], [84, -6], [66, 4], [50, 2], [34, -8], [8, -17], [-28, -16.5], [-44, -6], [-30, 1], [-2, 3], [26, -8], [52, 13]], TLOOP = 9, LIFE = 18.25;   // TLOOP: số phút đi hết một vòng (9 phút: không trùng nhịp 2 phút của các không bào mới, nên hai không bào không đi kèm nhau mãi); LIFE: tuổi lúc không bào tới vùng lỗ thoát lần thứ hai và thải bã
    const CV = [[-62, -15], [60, -15]], CVR = 8, NUC = [-22, -5], NRX = 20, NRY = 9;                                                              // hai không bào co bóp nằm sát phía lưng
    const UNIT = []; { const R = rng(seed + 40); for (let i = 0; i < 12; i++) { const a = R() * TAU, d = Math.sqrt(0.08 + 0.92 * (i / 12)) * 0.78; UNIT.push([Math.cos(a) * d, Math.sin(a) * d]); } }
    const smoothPath = (c, P) => { const n = P.length; c.beginPath(); for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) { const z = P[n - 1]; c.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); } c.quadraticCurveTo(p[0], p[1], mx, my); } c.closePath(); };
    const inPoly = (pts, x, y) => { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; } return inside; };
    const distPoly = (P, x, y) => { let d = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], vx = b[0] - a[0], vy = b[1] - a[1], t = cl01(((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1)); d = Math.min(d, Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t)); } return d; };
    // đường viền mịn (lấy mẫu dày) để mọc lông bơi và để thử điểm chạm
    const RIM = []; { const n = OUT.length; for (let i = 0; i < n; i++) { const p0 = OUT[(i + n - 1) % n], p1 = OUT[i], p2 = OUT[(i + 1) % n], a = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], b = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2]; for (let q = 0; q < 6; q++) { const t = q / 6, u = 1 - t; RIM.push([u * u * a[0] + 2 * u * t * p1[0] + t * t * b[0], u * u * a[1] + 2 * u * t * p1[1] + t * t * b[1]]); } } }
    // ---- một không bào tiêu hoá theo tuổi (phút) ----
    const pH = a => (a < 0.5 ? 7 : a < 5 ? 7 - 4 * (a - 0.5) / 4.5 : a < 8 ? 3 : a < 12 ? 3 + 4 * (a - 8) / 4 : 7);
    const RED = [214, 58, 44], ORANGE = [228, 104, 52], BLUE = [58, 78, 190];
    const colOf = a => { const f = cl01((5.2 - pH(a)) / 2.2); return mix(a < 8 ? RED : ORANGE, BLUE, f).map(Math.round); };
    // cỡ so với lúc vừa tách khỏi hầu; 0,3 phút đầu là lúc không bào đang phồng dần ở cuối hầu
    const sizeOf = a => (a < 0.3 ? sm(a / 0.3) : a < 0.8 ? 1 : a < 6 ? 1 - 0.4 * (a - 0.8) / 5.2 : a < 8 ? 0.6 - 0.02 * (a - 6) / 2 : a < 11 ? 0.58 + 0.27 * (a - 8) / 3 : 0.85);
    function vacAt(a, kk) {
      const ox = (SC.hash(kk, 1, seed) - 0.5) * 4, oy = (SC.hash(kk, 2, seed) - 0.5) * 3;
      if (a < 0.3) return [G0[0], G0[1]];
      if (a < 1) { const f = sm((a - 0.3) / 0.7); return [G0[0] + (LOOP[0][0] - G0[0]) * f + ox * f, G0[1] + (LOOP[0][1] - G0[1]) * f + oy * f]; }
      const n = LOOP.length, s = (((a - 1) / TLOOP) % 1) * n, i = Math.floor(s), f = s - i, p0 = LOOP[(i + n - 1) % n], p1 = LOOP[i % n], p2 = LOOP[(i + 1) % n], p3 = LOOP[(i + 2) % n], f2 = f * f, f3 = f2 * f;
      const cr = q => 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * f + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * f2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * f3);
      return [cr(0) + ox, cr(1) + oy];
    }
    // các không bào đang có trong một con trùng giày ở phút t: cứ 2 phút thêm một cái; cái quá LIFE phút tuổi coi như đã thải bã
    const vacs = (t, lag) => { const out = []; if (!st.on) return out; for (let kk = 0; kk < 12; kk++) { const a = t - lag - (0.02 + 2 * kk); if (a < 0) break; if (a > LIFE) continue; out.push({ kk, a, r: 9.5 * sizeOf(a), p: vacAt(a, kk), col: colOf(a) }); } return out; };
    const ORG = [
      { x: 0, y: 0, rot: 0.32, sc: 1, lag: 0, ph: 0, main: true },
      { x: 560, y: -310, rot: 2.3, sc: 0.93, lag: 1.1, ph: 1.7 }, { x: -640, y: 250, rot: -0.95, sc: 1.06, lag: 0.5, ph: 3.1 },
      { x: 170, y: 650, rot: 1.25, sc: 0.9, lag: 1.6, ph: 4.4 }, { x: -360, y: -640, rot: -2.2, sc: 1.0, lag: 0.9, ph: 5.2 },
      { x: 900, y: 420, rot: 0.1, sc: 1.08, lag: 0.3, ph: 0.9 }, { x: -1010, y: -260, rot: 2.9, sc: 0.95, lag: 1.9, ph: 2.4 }
    ];
    const place = (o, tr) => { const w = o.main ? 1 : 5; o.cur = { x: o.x + Math.sin(tr * 0.5 + o.ph) * 3.2 * w, y: o.y + Math.cos(tr * 0.37 + o.ph) * 2.4 * w, rot: o.rot + Math.sin(tr * 0.6 + o.ph) * 0.02 * w }; return o.cur; };
    ORG.forEach(o => place(o, 0));
    const toLocal = (o, x, y) => { const q = o.cur, dx = x - q.x, dy = y - q.y, c = Math.cos(-q.rot), s = Math.sin(-q.rot); return [(dx * c - dy * s) / o.sc, (dx * s + dy * c) / o.sc]; };
    const toSpec = (o, p) => { const q = o.cur, c = Math.cos(q.rot), s = Math.sin(q.rot); return [q.x + (p[0] * c - p[1] * s) * o.sc, q.y + (p[0] * s + p[1] * c) * o.sc]; };
    const rgb = (A, al) => `rgba(${A[0]},${A[1]},${A[2]},${al == null ? 1 : al})`;
    function drawOrg(c, o, v, tr) {
      const k = v.k * o.sc, coarse = k < 0.17, fine = k > 0.6, q = place(o, tr);
      c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.scale(o.sc, o.sc);
      if (fine) {
        // lông bơi: phủ kín thân, đập thành sóng; chùm lông ở đuôi dài hơn
        c.strokeStyle = 'rgba(84,96,86,.6)'; c.lineWidth = 0.75; c.beginPath();
        for (let i = 0; i < RIM.length; i++) { const p = RIM[i], n = RIM[(i + 1) % RIM.length], tx = n[0] - p[0], ty = n[1] - p[1], tl = Math.hypot(tx, ty) || 1, nx = ty / tl, ny = -tx / tl, tail = p[0] > 100 ? 1.7 : 1, L = 8.5 * tail, ang = Math.sin(tr * 9 - i * 0.55 + o.ph) * 0.55, ca = Math.cos(ang), sa = Math.sin(ang), ex = nx * ca - ny * sa, ey = nx * sa + ny * ca; c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + nx * L * 0.5, p[1] + ny * L * 0.5, p[0] + ex * L, p[1] + ey * L); }
        c.stroke();
      }
      smoothPath(c, OUT); c.fillStyle = '#E7ECDD'; c.fill(); c.strokeStyle = '#687565'; c.lineWidth = Math.max(1.5, 1 / k); c.stroke();
      if (coarse) { vacs(st.t, o.lag).forEach(f => { c.fillStyle = rgb(f.col); c.beginPath(); c.arc(f.p[0], f.p[1], Math.max(f.r, 7), 0, TAU); c.fill(); }); c.restore(); return; }
      if (fine) { c.save(); smoothPath(c, OUT); c.clip(); c.globalAlpha = 0.16; c.fillStyle = SC.noise(c, 61, 46, 190, 1.7); c.fillRect(-120, -36, 240, 72); c.restore(); }
      // rãnh miệng, khoang miệng và hầu
      smoothPath(c, GROOVE); c.fillStyle = 'rgba(128,146,126,.42)'; c.fill();
      smoothPath(c, GUL); c.fillStyle = 'rgba(112,132,112,.55)'; c.fill();
      if (fine) {
        c.strokeStyle = 'rgba(84,100,84,.75)'; c.lineWidth = 1; smoothPath(c, GROOVE); c.stroke(); smoothPath(c, GUL); c.stroke();
        c.strokeStyle = 'rgba(70,84,70,.6)'; c.lineWidth = 0.7; c.beginPath(); for (let i = 0; i < 16; i++) { const x = -92 + i * 6, y0 = 14.5 + Math.max(0, x + 20) * 0.22, w = Math.sin(tr * 10 - i * 0.7) * 2; c.moveTo(x, y0); c.lineTo(x + 2 + w, y0 - 6.5); } c.stroke();
      }
      // nhân lớn (mờ, vì tiêu bản không nhuộm nhân) và nhân nhỏ nằm sát bên
      c.fillStyle = 'rgba(160,174,184,.5)'; c.strokeStyle = 'rgba(108,122,134,.55)'; c.lineWidth = 1; c.beginPath(); c.ellipse(NUC[0], NUC[1], NRX, NRY, -0.08, 0, TAU); c.fill(); if (fine) { c.stroke(); c.beginPath(); c.arc(NUC[0] + NRX - 4, NUC[1] + NRY + 0.5, 3.2, 0, TAU); c.fill(); c.stroke(); }
      // hai không bào co bóp: phồng dần rồi xẹp nhanh; lúc xẹp thì các ống toả quanh nó phồng lên
      CV.forEach((p, i) => {
        const f = ((tr / 7 + i * 0.5 + o.ph * 0.1) % 1 + 1) % 1, rr = CVR * (f < 0.82 ? sm(f / 0.82) : 1 - sm((f - 0.82) / 0.18));
        if (fine) { c.strokeStyle = 'rgba(110,128,144,.7)'; for (let q2 = 0; q2 < 7; q2++) { const an = q2 / 7 * TAU + 0.3; c.lineWidth = 0.8 + 2.4 * (1 - rr / CVR); c.beginPath(); c.moveTo(p[0] + Math.cos(an) * (CVR + 1), p[1] + Math.sin(an) * (CVR + 1) * 0.8); c.lineTo(p[0] + Math.cos(an) * (CVR + 10), p[1] + Math.sin(an) * (CVR + 10) * 0.8); c.stroke(); } }
        c.fillStyle = 'rgba(250,252,255,.96)'; c.strokeStyle = '#7C8E9E'; c.lineWidth = 1.2; c.beginPath(); c.arc(p[0], p[1], Math.max(1.2, rr), 0, TAU); c.fill(); c.stroke();
      });
      // vài không bào cũ chứa vi khuẩn (không màu)
      if (fine) [[-76, -5, 5], [30, -23, 4.5], [40, 17, 5], [-93, -3, 4]].forEach(p => { c.fillStyle = 'rgba(214,214,190,.8)'; c.strokeStyle = 'rgba(128,128,104,.7)'; c.lineWidth = 0.9; c.beginPath(); c.arc(p[0], p[1], p[2], 0, TAU); c.fill(); c.stroke(); });
      // các không bào tiêu hoá chứa nấm men đã nhuộm đỏ Congo
      vacs(st.t, o.lag).forEach(f => {
        const x = f.p[0], y = f.p[1];
        c.fillStyle = rgb(f.col, 0.3); c.strokeStyle = rgb(f.col.map(q2 => Math.round(q2 * 0.62)), 0.9); c.lineWidth = Math.max(1, 0.8 / k); c.beginPath(); c.arc(x, y, f.r, 0, TAU); c.fill(); c.stroke();
        if (!fine) { c.fillStyle = rgb(f.col); c.beginPath(); c.arc(x, y, f.r * 0.82, 0, TAU); c.fill(); return; }
        const dig = cl01((f.a - 8) / 4);   // sau khi lysosome hoà vào, tế bào men bị tiêu hoá dần: mất viền, nhoè thành một khối
        if (dig > 0) { c.fillStyle = rgb(f.col, 0.55 * dig); c.beginPath(); c.arc(x, y, f.r * 0.8, 0, TAU); c.fill(); }
        c.fillStyle = rgb(f.col, 1 - 0.55 * dig); c.strokeStyle = rgb(f.col.map(q2 => Math.round(q2 * 0.55)), 0.85 * (1 - dig)); c.lineWidth = 0.6;
        UNIT.forEach(u => { c.beginPath(); c.arc(x + u[0] * (f.r - 1.4), y + u[1] * (f.r - 1.4), 2.05, 0, TAU); c.fill(); if (dig < 0.9) c.stroke(); });
      });
      // nấm men đang bị lông bơi cuốn dọc rãnh miệng vào khoang miệng
      if (st.on && fine && o.main) {
        c.fillStyle = rgb(RED); c.strokeStyle = 'rgba(120,30,24,.8)'; c.lineWidth = 0.6;
        for (let i = 0; i < 7; i++) { const s = ((tr * 0.32 + i / 7) % 1 + 1) % 1, x = -104 + s * 122, y = (s < 0.82 ? 12 + s * 10 : 20 - (s - 0.82) * 80) + Math.sin(i * 2.4 + tr * 3) * 1.3, x2 = s < 0.82 ? x : -4 + (s - 0.82) * 150; c.beginPath(); c.arc(x2, y, 2.05, 0, TAU); c.fill(); c.stroke(); }
      }
      c.restore();
    }
    const S = {
      w: 3000, h: 2400, bg: '#F1F3EC', st, live: true, ORG,
      draw(c, v) {
        const k = v.k, tr = v.t || 0;
        SC.speck(c, v, 3, 2, 'rgba(90,96,70,.18)');
        // nấm men trôi tự do trong giọt nước: tế bào tròn màu đỏ, có cái đang nảy chồi; rung nhẹ tại chỗ
        if (st.on) {
          const T = 90, ix0 = Math.floor(v.x0 / T), ix1 = Math.floor(v.x1 / T), iy0 = Math.floor(v.y0 / T), iy1 = Math.floor(v.y1 / T);
          c.fillStyle = rgb(RED, k < 0.17 ? 0.6 : 1); c.strokeStyle = 'rgba(120,30,24,.8)'; c.lineWidth = 0.6;
          for (let ix = ix0; ix <= ix1; ix++) for (let iy = iy0; iy <= iy1; iy++) {
            const n = Math.floor(hs(ix, iy) * 4.2);
            for (let j = 0; j < n; j++) {
              const x = (ix + SC.hash(ix, iy, seed + 10 + j)) * T + Math.sin(tr * 2.3 + ix + j) * 0.9, y = (iy + SC.hash(ix, iy, seed + 20 + j)) * T + Math.cos(tr * 2 + iy + j * 2) * 0.9, rr = 1.6 + SC.hash(ix, iy, seed + 30 + j) * 0.9;
              if (ORG.some(o => { const p = toLocal(o, x, y); return Math.abs(p[0]) < 124 && Math.abs(p[1]) < 42; })) continue;
              if (rr * k < 0.3 && (j & 1)) continue;   // vật kính nhỏ: vẽ thưa bớt, mỗi tế bào men là một chấm đỏ li ti
              c.beginPath(); c.arc(x, y, Math.max(rr, 0.8 / k), 0, TAU); c.fill(); if (k > 0.6) { c.stroke(); if (SC.hash(ix, iy, seed + 40 + j) < 0.22) { c.beginPath(); c.arc(x + rr * 1.5, y + rr * 0.5, rr * 0.55, 0, TAU); c.fill(); c.stroke(); } }
            }
          }
        }
        ORG.forEach(o => { const q = o.cur || o; if (q.x + 140 < v.x0 || q.x - 140 > v.x1 || q.y + 140 < v.y0 || q.y - 140 > v.y1) return; drawOrg(c, o, v, tr); });
      },
      main: ORG[0],
      // vị trí (toạ độ mẫu) và trạng thái của không bào thứ kk trong con trùng giày đang theo dõi
      vac(kk) { const f = vacs(st.t, 0).find(q => q.kk === (kk || 0)); if (!f) return null; const p = toSpec(ORG[0], f.p); return { x: p[0], y: p[1], r: f.r, a: f.a, col: f.col, pH: pH(f.a), size: sizeOf(f.a) }; },
      colOf, pH, sizeOf,
      // cuối hầu của con trùng giày đang theo dõi (toạ độ mẫu): nơi không bào tiêu hoá hình thành
      gullet() { return toSpec(ORG[0], G0); },
      hit(x, y, V) {
        const o = ORG[0], p = toLocal(o, x, y), kp = kpx(V), tol = Math.max(2, 4 / kp);
        const fv = vacs(st.t, 0).slice().reverse().find(f => Math.hypot(p[0] - f.p[0], p[1] - f.p[1]) <= f.r + tol);
        if (fv) { const q = toSpec(o, fv.p); return { k: 'fv', x: q[0], y: q[1], kk: fv.kk }; }
        for (const cv of CV) if (Math.hypot(p[0] - cv[0], p[1] - cv[1]) <= CVR + 1 + tol) { const q = toSpec(o, cv); return { k: 'cv', x: q[0], y: q[1] }; }
        const inB = inPoly(RIM, p[0], p[1]), dr = distPoly(RIM, p[0], p[1]);
        if (inPoly(GROOVE, p[0], p[1]) || inPoly(GUL, p[0], p[1])) return { k: 'groove', x, y };
        if ((!inB && dr <= 10 + tol) || (inB && dr <= 2.5)) return { k: 'cilia', x, y };
        if (Math.pow((p[0] - NUC[0]) / NRX, 2) + Math.pow((p[1] - NUC[1]) / NRY, 2) <= 1) return { k: 'nucleus', x, y };
        return inB ? { k: 'body', x, y } : null;
      },
      test(kk, x, y, V) {
        const o = ORG[0], p = toLocal(o, x, y), kp = kpx(V), m = Math.max(3, 7 / kp);
        const onFv = mm => vacs(st.t, 0).some(f => Math.hypot(p[0] - f.p[0], p[1] - f.p[1]) <= f.r + mm), onCv = mm => CV.some(cv => Math.hypot(p[0] - cv[0], p[1] - cv[1]) <= CVR + 1 + mm);
        if (kk === 'fv') return onFv(m);
        if (kk === 'cv') return onCv(m) && !onFv(0);
        if (onFv(0) || onCv(0)) return false;
        const inB = inPoly(RIM, p[0], p[1]), dr = distPoly(RIM, p[0], p[1]);
        if (kk === 'groove') return inPoly(GROOVE, p[0], p[1]) || inPoly(GUL, p[0], p[1]) || distPoly(GROOVE, p[0], p[1]) <= m * 0.6;
        if (kk === 'cilia') return (!inB && dr <= 11 + m) || (inB && dr <= Math.max(3, 5 / kp) && !inPoly(GROOVE, p[0], p[1]));
        return false;
      },
      find(kk) {
        const o = ORG[0];
        if (kk === 'fv') { const f = vacs(st.t, 0)[0]; return f ? toSpec(o, f.p) : null; }
        if (kk === 'cv') return toSpec(o, CV[0]);
        if (kk === 'groove') return toSpec(o, [-50, 10]);
        if (kk === 'cilia') return toSpec(o, [10, -36.5]);
        return toSpec(o, [40, 0]);
      }
    };
    return S;
  }

  // ---- hết phần mẫu vật của Khu 2 ----

  return { onion, cheek, micrometer, pollen, POLLEN, microbe, MICROBE, mix, thailai, sprout, paramecium };
})();
