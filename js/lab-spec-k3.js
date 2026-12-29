// Mẫu vật vẽ của Khu 3 Lab Tế bào học «Chu kì tế bào và phân bào» cho kính hiển vi ảo (js/lab-scope.js). Dựng 29/12/2026.
// Tệp này chỉ nạp cùng gói bài tb-k3 (xem js/labs/manifest.js), sau js/lab-spec.js; các mẫu được gắn thêm vào NL.spec.
// Tất cả đều là HÌNH VẼ. Số đo lấy theo nguồn nào thì ghi ở từng mẫu; chỗ không có nguồn ghi «số minh hoạ».
(function () {
  const SC = NL.scope, rng = SC.rng, TAU = Math.PI * 2;

  // =====================================================================================================
  // TIÊU BẢN ÉP ĐẦU RỄ HÀNH (Allium cepa, 2n = 16), nhuộm carmine acetic: nhân và nhiễm sắc thể đỏ tím, tế bào chất hồng nhạt
  // Cách làm tiêu bản: SGK Sinh học 10 Cánh Diều, bài 15 (cắt 2–3 mm đầu rễ, HCl 1,5 N khoảng 5 phút ở khoảng 60 °C, carmine acetic 2% khoảng 10 phút, lấy 1–2 mm đầu rễ, ép).
  // Vùng có tế bào đang chia nằm sát chóp rễ; xa chóp hơn tế bào ngừng chia và dài ra (Atlas mô học thực vật và động vật, ĐH Vigo, trang mô phân sinh ngọn rễ hành).
  // Hành có 2n = 16 (Abubakar và cs. 2025, Horticulturae 11: 154).
  // Tỉ lệ tế bào ở từng kì trong vùng phân sinh (mặc định): nhóm đối chứng 24 giờ của Özkul và cs. 2016, Cytotechnology 68: 2395–2405, doi 10.1007/s10616-016-9956-3
  //   (đầu rễ hành; 1000 tế bào mỗi củ × 10 củ; chỉ số nguyên phân 8,01 ± 0,27%; 801 tế bào đang chia, trong đó kì đầu 36,70% · kì giữa 35,95% · kì sau 13,11% · kì cuối 14,23%).
  //   Số tính từ các số ấy: 294 + 288 + 105 + 114 = 801 → trên tổng số tế bào: kì đầu 2,94% · kì giữa 2,88% · kì sau 1,05% · kì cuối 1,14% · kì trung gian 91,99%.
  //   Mỗi tế bào của hình vẽ rút ngẫu nhiên một lần theo tỉ lệ này (theo seed) rồi giữ cố định. Hai bài khác cho số rất khác (dos Santos và cs. 2022: 52,3%; Eren và cs. 2014: 85,26%),
  //   lệch chủ yếu ở số tế bào được xếp vào kì đầu; xem sổ nguồn Khu 3.
  // SỐ MINH HOẠ: cỡ tế bào (vùng phân sinh dài 13,5–21,5 µm, cao 17–24 µm; xa chóp dài dần tới khoảng 100 µm), hình dạng mảnh mô sau khi ép (dài 1,5 mm),
  //   cách vẽ nhiễm sắc thể ở từng kì (số nét vẽ không bằng số nhiễm sắc thể thật), mức giảm dần của số tế bào đang chia khi ra xa chóp.
  // opt: { seed, zone: 'tip' (mặc định) | 'mid' (cắt ở giữa rễ: toàn tế bào đã dài ra, không tế bào nào đang chia), thick: true (không ép: nhiều lớp tế bào chồng lên nhau),
  //        w: { P, M, A, T } tỉ lệ tế bào ở kì đầu, giữa, sau, cuối trong vùng phân sinh (còn lại là kì trung gian), far: true = mảnh cắt xa chóp hơn (vùng phân sinh ngắn) }
  // S.at(x, y) → tế bào chứa điểm · S.cells(x0, x1, y0, y1) → các tế bào có tâm trong khung · S.count(khung) → { I, P, M, A, T, n } · S.core: vùng lõi của mô phân sinh
  // S.find(kì, V, bỏ qua, khung) → tâm của tế bào gần tâm thị trường nhất đang ở kì ấy (cho bộ kiểm tự động)
  // S.st.tag: Map(id → { c: màu, t: chữ }) = tế bào đã được học sinh đánh dấu · S.st.field: { x0, x1, y0, y1 } = khung đang đếm (tế bào ngoài khung vẽ mờ)
  // S.st.bad: Set(id) = tế bào học sinh xếp chưa đúng kì (web khoanh đỏ nét đứt để học sinh xem lại)
  // Kì của tế bào: 'I' trung gian · 'P' đầu · 'M' giữa · 'A' sau · 'T' cuối
  // =====================================================================================================
  function roottip(opt) {
    opt = opt || {};
    const seed = opt.seed || 3, zone = opt.zone || 'tip', thick = !!opt.thick, W = opt.w || { P: 0.0294, M: 0.0288, A: 0.0105, T: 0.0114 };
    const far = !!opt.far, X0 = -760, X1 = 760, HW = 330, st = { tag: new Map(), field: null, bad: null };
    // CAP: hết chóp rễ · FULL: tới đây tế bào còn chia với tỉ lệ đầy đủ · MER: hết vùng phân sinh (từ FULL tới MER số tế bào đang chia giảm dần về 0)
    // far: mảnh cắt xa chóp hơn, không còn chóp rễ, chỉ còn phần cuối của vùng phân sinh (số tế bào đang chia đã giảm rõ)
    const CAP = far ? X0 - 1 : -610, FULL = far ? -1100 : -120, MER = far ? -420 : 130;
    const hs = (i, j, n) => SC.hash(i, j, seed * 11 + n);
    const wob = x => 1 + 0.05 * Math.sin(x / 90 + seed) + 0.03 * Math.sin(x / 37 + seed * 2.1);
    const hw = x => (x < X0 || x > X1 ? 0 : zone === 'mid' || far ? HW * 0.9 * wob(x) : HW * Math.min(1, Math.sqrt(Math.max(0, x - X0 + 4) / 190)) * wob(x));
    const wy = x => 8 * Math.sin(x / 250 + seed) + 4 * Math.sin(x / 93 + 1.7 * seed);
    // các dãy tế bào chạy dọc theo trục rễ (trục x; chóp rễ ở phía −x)
    const YB = [-HW * 1.12]; while (YB[YB.length - 1] < HW * 1.12) YB.push(YB[YB.length - 1] + 17 + 7 * hs(YB.length, 0, 1));
    const lenAt = (x, j, i) => { const h = hs(j, i, 2); if (zone === 'mid') return 80 + 70 * h; if (x < CAP) return 22 + 14 * h; const m = 13.5 + 8 * h; return x < MER ? m : m * (1 + 5 * Math.pow((x - MER) / (X1 - MER), 1.25)); };
    const FILES = [], ALL = [];
    for (let j = 0; j < YB.length - 1; j++) {
      const y0 = YB[j], y1 = YB[j + 1], yc = (y0 + y1) / 2, list = [];
      let x = X0; while (x < X1 && hw(x) < Math.abs(yc) + 5) x += 3;
      let i = 0;
      while (x < X1 - 5) {
        const L = Math.min(lenAt(x, j, i), X1 - x), cx = x + L / 2;
        if (hw(cx) < Math.abs(yc) + 5) { x += L; i++; if (hw(x) < Math.abs(yc) + 5 && cx > 0) break; continue; }
        const zn = zone === 'mid' ? 'elo' : cx < CAP ? 'cap' : cx < MER ? 'mer' : 'elo';
        // xác suất đang phân chia giảm dần khi ra xa chóp (từ giữa vùng phân sinh trở đi), bằng 0 ở hết vùng phân sinh
        const f = zn !== 'mer' ? 0 : cx < FULL ? 1 : Math.max(0, (MER - cx) / (MER - FULL)), u = hs(j, i, 3);
        let ph = 'I'; if (f > 0) { const t = W.T * f, a = t + W.A * f, m = a + W.M * f, p = m + W.P * f; ph = u < t ? 'T' : u < a ? 'A' : u < m ? 'M' : u < p ? 'P' : 'I'; }
        const cl = { id: j + ':' + i, j, i, x0: x, x1: x + L, y0, y1, cx, cy: yc + wy(cx), a: L / 2, b: (y1 - y0) / 2, zn, ph, r1: hs(j, i, 4), r2: hs(j, i, 5), r3: hs(j, i, 6), r4: hs(j, i, 7) };
        list.push(cl); ALL.push(cl); x += L; i++;
      }
      FILES.push(list);
    }
    const at = (x, y) => {
      const yy = y - wy(x); let lo = 0, hi = YB.length - 2; if (yy < YB[0] || yy >= YB[YB.length - 1]) return null;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (YB[m] <= yy) lo = m; else hi = m - 1; }
      const list = FILES[lo]; for (let q = 0; q < list.length; q++) { const cl = list[q]; if (x >= cl.x0 && x < cl.x1) return cl; if (cl.x0 > x) break; }
      return null;
    };
    const inField = cl => !st.field || (cl.cx >= st.field.x0 && cl.cx <= st.field.x1 && cl.cy >= st.field.y0 && cl.cy <= st.field.y1);
    const CHR = '#96174A', NUCF = '#C45A80', NUCS = '#A23564';
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); };
    // nhân hoặc bộ nhiễm sắc thể của một tế bào, vẽ quanh gốc (0, 0), trục phân chia nằm dọc theo x
    function figure(c, cl, fine) {
      const a = cl.a, b = cl.b, R = rng(Math.floor(cl.r1 * 99991) + 7);
      if (cl.ph === 'I') {
        const r = Math.min(a * 0.78, b * 0.62, 6.4) * (cl.zn === 'cap' ? 0.8 : 1);
        c.fillStyle = NUCF; c.strokeStyle = NUCS; c.lineWidth = 0.7; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
        if (fine) { c.fillStyle = 'rgba(150,34,88,.55)'; for (let q = 0; q < 7; q++) { const an = R() * TAU, d = Math.sqrt(R()) * r * 0.78; c.beginPath(); c.arc(Math.cos(an) * d, Math.sin(an) * d, 0.55 + R() * 0.5, 0, TAU); c.fill(); } c.fillStyle = '#EDBFCE'; const nn = 1 + Math.floor(R() * 2.4); for (let q = 0; q < nn; q++) { const an = R() * TAU, d = r * (0.15 + 0.3 * R()); c.beginPath(); c.arc(Math.cos(an) * d, Math.sin(an) * d, r * 0.17, 0, TAU); c.fill(); } }
        return;
      }
      c.strokeStyle = CHR; c.fillStyle = CHR; c.lineCap = 'round'; c.lineJoin = 'round';
      if (cl.ph === 'P') {
        // kì đầu: nhân vẫn còn hình khối tròn nhưng bên trong đã thấy rõ từng sợi nhiễm sắc thể co ngắn, không còn hạch nhân
        const r = Math.min(a * 0.86, b * 0.7, 7.2);
        c.fillStyle = 'rgba(196,90,128,.28)'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
        if (!fine) { c.fillStyle = 'rgba(150,23,74,.8)'; c.beginPath(); c.arc(0, 0, r * 0.82, 0, TAU); c.fill(); return; }
        c.lineWidth = 0.95;
        for (let q = 0; q < 11; q++) { const an = R() * TAU, d = Math.sqrt(R()) * r * 0.55, ox = Math.cos(an) * d, oy = Math.sin(an) * d, t0 = R() * TAU, rad = r * (0.2 + 0.24 * R()); c.beginPath(); c.arc(ox, oy, rad, t0, t0 + 1.9 + R() * 1.5); c.stroke(); }
        return;
      }
      if (cl.ph === 'M') {
        // kì giữa: các nhiễm sắc thể co ngắn nhất, tâm động xếp thành MỘT hàng ở mặt phẳng giữa tế bào, các vai chĩa ra hai phía
        const hh = b * 0.66;
        if (!fine) { c.lineWidth = 2.8; c.beginPath(); c.moveTo(0, -hh); c.lineTo(0, hh); c.stroke(); return; }
        c.lineWidth = 2.1; c.beginPath(); c.moveTo(0, -hh); c.lineTo(0, hh); c.stroke();
        c.lineWidth = 1.25; for (let q = 0; q < 8; q++) { const y = (q - 3.5) / 3.5 * hh * 0.94, L1 = 1.8 + R() * 1.5, L2 = 1.8 + R() * 1.5, t1 = (R() - 0.5) * 1.2, t2 = (R() - 0.5) * 1.2; c.beginPath(); c.moveTo(-L1, y + t1); c.lineTo(0, y); c.lineTo(L2, y + t2); c.stroke(); }
        return;
      }
      if (cl.ph === 'A') {
        // kì sau: HAI nhóm nhiễm sắc thể đang rời nhau về hai cực; tâm động đi trước (xếp thành một dải ở phía cực), các vai kéo theo sau, chĩa về giữa tế bào
        const sep = a * (0.58 + 0.1 * cl.r3), hh = b * 0.56, L0 = Math.max(1.6, Math.min(3.1, sep - 1.3));
        if (!fine) { c.lineWidth = 2.4; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * sep, -hh); c.lineTo(s * sep, hh); c.stroke(); }); return; }
        [-1, 1].forEach(s => {
          c.lineWidth = 1.9; c.beginPath(); c.moveTo(s * sep, -hh); c.quadraticCurveTo(s * (sep + 0.7), 0, s * sep, hh); c.stroke();
          c.lineWidth = 1.2; for (let q = 0; q < 7; q++) { const y = (q - 3) / 3 * hh * 0.94, L = L0 * (0.7 + 0.3 * R()); c.beginPath(); c.moveTo(s * sep, y); c.lineTo(s * (sep - L), y + (R() - 0.5) * 1.1); c.stroke(); }
        });
        return;
      }
      // kì cuối: hai khối nhiễm sắc thể đã về sát hai cực và dồn lại thành khối đặc (không còn thấy từng chiếc); vách ngăn mới đang hình thành ở giữa tế bào
      const px = a * 0.62, hh = b * 0.5, rx = Math.min(2.9, a * 0.24);
      [-1, 1].forEach(s => { c.fillStyle = CHR; c.beginPath(); c.ellipse(s * px, 0, rx, hh, 0, 0, TAU); c.fill(); if (fine) { c.fillStyle = 'rgba(214,120,156,.55)'; c.beginPath(); c.ellipse(s * px - s * rx * 0.25, -hh * 0.3, rx * 0.3, hh * 0.22, 0, 0, TAU); c.fill(); } });
      c.strokeStyle = 'rgba(132,84,104,.95)'; c.lineWidth = fine ? 1.1 : 1.5; const g2 = b * (0.55 + 0.38 * cl.r3); c.beginPath(); c.moveTo(0, -g2); c.lineTo(0, g2); c.stroke();
    }
    function drawCells(c, v, list, fine, mid, alpha) {
      const k = v.k;
      list.forEach(cl => {
        const dim = !inField(cl); c.save(); c.globalAlpha = alpha * (dim ? 0.22 : 1);
        c.translate(cl.cx + (cl.r2 - 0.5) * 1.6, cl.cy + (cl.r4 - 0.5) * 1.6); c.rotate((cl.r2 - 0.5) * 0.12);
        const w = cl.a * 2 - 1.3, h = cl.b * 2 - 1.3;
        c.fillStyle = cl.zn === 'elo' ? '#F6E6EA' : cl.zn === 'cap' ? '#F4E2E2' : '#F1D5DD'; rr(c, -w / 2, -h / 2, w, h, Math.min(3.2, w * 0.2, h * 0.2)); c.fill();
        if (mid) { c.strokeStyle = 'rgba(168,118,136,.8)'; c.lineWidth = Math.max(0.55, 0.7 / k); c.stroke(); }
        if (fine && cl.zn === 'elo' && w > 34) { c.fillStyle = 'rgba(255,255,255,.6)'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * w * 0.27, 0, w * 0.16, h * 0.3, 0, 0, TAU); c.fill(); }); }
        c.rotate((cl.r3 - 0.5) * 0.3);
        if (mid) figure(c, cl, fine); else { c.fillStyle = cl.ph === 'I' ? NUCF : CHR; c.beginPath(); c.arc(0, 0, Math.max(3, 1.1 / k), 0, TAU); c.fill(); }
        c.restore();
        const tg = st.tag.get(cl.id);
        if (tg && mid) {
          c.save(); c.translate(cl.cx, cl.cy); c.strokeStyle = tg.c; c.lineWidth = Math.max(1.6, 2.4 / k); rr(c, -cl.a + 0.4, -cl.b + 0.4, cl.a * 2 - 0.8, cl.b * 2 - 0.8, 3); c.stroke();
          if (fine && tg.t) { const fz = Math.min(6.2, cl.b * 0.62); c.translate(cl.a - 1, cl.b - 0.8); c.rotate(Math.PI); c.fillStyle = tg.c; c.fillRect(-0.6, -0.6, fz * 0.62 * tg.t.length + 1.6, fz + 1); c.fillStyle = '#FFFFFF'; c.font = `800 ${fz}px 'Baloo 2', sans-serif`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(tg.t, 0.3, -0.2); }
          c.restore();
        }
        if (st.bad && st.bad.has(cl.id) && mid) { c.save(); c.translate(cl.cx, cl.cy); c.strokeStyle = '#E5534B'; c.lineWidth = Math.max(1.8, 2.8 / k); c.setLineDash([5 / k + 1.5, 3 / k + 1]); rr(c, -cl.a - 1.2, -cl.b - 1.2, cl.a * 2 + 2.4, cl.b * 2 + 2.4, 4); c.stroke(); c.setLineDash([]); c.restore(); }
      });
    }
    const S = {
      w: X1 - X0 + 200, h: HW * 2.6, bg: '#F6F2EF', st, zone, thick, far,
      // vùng lõi của mô phân sinh (nơi tỉ lệ tế bào đang chia còn đầy đủ); mảnh cắt xa chóp thì là dải sát đầu cắt phía chóp
      core: far ? { x0: X0 + 130, x1: MER - 60, y0: -HW * 0.62, y1: HW * 0.62 } : { x0: CAP + 40, x1: FULL - 20, y0: -HW * 0.72, y1: HW * 0.72 },
      draw(c, v) {
        const k = v.k, fine = k > 1.1, mid = k > 0.3;
        // nền của mảnh mô: lớp thuốc nhuộm loang quanh mảnh ép
        c.fillStyle = thick ? '#E3A9BC' : '#F0D9DF'; c.beginPath();
        for (let q = 0; q <= 60; q++) { const x = X0 + (X1 - X0) * q / 60, y = wy(x) - hw(x) - 6; q ? c.lineTo(x, y) : c.moveTo(x, y); }
        for (let q = 60; q >= 0; q--) { const x = X0 + (X1 - X0) * q / 60; c.lineTo(x, wy(x) + hw(x) + 6); }
        c.closePath(); c.fill();
        if (k < 0.09) {
          // vật kính 4×: chưa thấy từng tế bào; vùng sát chóp sẫm màu hơn vì tế bào nhỏ, nhân nằm sít nhau
          if (zone !== 'mid' && !far) { c.fillStyle = 'rgba(176,64,110,.34)'; c.beginPath(); for (let q = 0; q <= 40; q++) { const x = CAP + (MER - CAP) * q / 40, y = wy(x) - hw(x) * 0.94; q ? c.lineTo(x, y) : c.moveTo(x, y); } for (let q = 40; q >= 0; q--) { const x = CAP + (MER - CAP) * q / 40; c.lineTo(x, wy(x) + hw(x) * 0.94); } c.closePath(); c.fill(); }
          c.fillStyle = 'rgba(160,50,96,.5)'; const R = rng(seed * 77 + 1); for (let q = 0; q < 420; q++) { const x = X0 + R() * (X1 - X0), y = wy(x) + (R() * 2 - 1) * hw(x) * 0.95; if (zone !== 'mid' && x > MER && R() < 0.7) continue; c.fillRect(x, y, 7, 7); }
          return;
        }
        const list = []; for (let j = 0; j < FILES.length; j++) { if (YB[j + 1] + 14 < v.y0 || YB[j] - 14 > v.y1) continue; const f = FILES[j]; for (let q = 0; q < f.length; q++) { const cl = f[q]; if (cl.x1 < v.x0 - 4) continue; if (cl.x0 > v.x1 + 4) break; list.push(cl); } }
        if (thick) {
          // không ép: phía dưới còn hai lớp tế bào nữa, nhân và nhiễm sắc thể của các lớp chồng lên nhau
          [[7.5, 5.5], [-6, 8.5]].forEach((o, n) => { c.save(); c.translate(o[0], o[1]); const shifted = list.map(cl => Object.assign({}, cl, { ph: hs(cl.j, cl.i, 20 + n) < 0.3 ? 'P' : cl.ph, r1: hs(cl.j, cl.i, 30 + n), r3: hs(cl.j, cl.i, 40 + n) })); drawCells(c, v, shifted, fine, mid, 0.5); c.restore(); });
          drawCells(c, v, list, fine, mid, 0.72);
        } else drawCells(c, v, list, fine, mid, 1);
        if (st.field) { const f = st.field; c.strokeStyle = '#1F4E79'; c.lineWidth = Math.max(1.2, 2.2 / k); c.setLineDash([9 / k, 6 / k]); c.strokeRect(f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0); c.setLineDash([]); }
      },
      at, inField,
      cells(x0, x1, y0, y1) { return ALL.filter(cl => cl.cx >= x0 && cl.cx <= x1 && cl.cy >= y0 && cl.cy <= y1); },
      count(f) { const o = { I: 0, P: 0, M: 0, A: 0, T: 0, n: 0 }; S.cells(f.x0, f.x1, f.y0, f.y1).forEach(cl => { o[cl.ph]++; o.n++; }); return o; },
      hit(x, y) { const cl = at(x, y); return cl ? { k: 'cell', ph: cl.ph, id: cl.id, zn: cl.zn, x: cl.cx, y: cl.cy, cell: cl } : null; },
      test(kk, x, y) { const cl = at(x, y); return !!cl && cl.ph === kk; },
      // một tế bào ở kì kk gần tâm thị trường nhất (cho bộ kiểm tự động); skip: Set các id cần bỏ qua
      find(kk, V, skip, rect) {
        const x = V ? V.S.x : -300, y = V ? V.S.y : 0; let best = null, bd = 1e12;
        ALL.forEach(cl => { if (cl.ph !== kk || (skip && skip.has(cl.id)) || !inField(cl) || (rect && (cl.cx < rect.x0 || cl.cx > rect.x1 || cl.cy < rect.y0 || cl.cy > rect.y1))) return; const d = (cl.cx - x) * (cl.cx - x) + (cl.cy - y) * (cl.cy - y); if (d < bd) { bd = d; best = cl; } });
        return best ? [best.cx, best.cy] : null;
      }
    };
    return S;
  }

  Object.assign(NL.spec, { roottip });
})();
