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

  // =====================================================================================================
  // TIÊU BẢN ÉP ỐNG SINH TINH CỦA CHÂU CHẤU ĐỰC (Oxya chinensis; con đực 2n = 23: 22 nhiễm sắc thể thường + 1 X, không có Y), nhuộm acetocarmine
  // Cách làm tiêu bản: SGK Sinh học 10 Kết nối tri thức, bài 18 (ống sinh tinh ngâm KCl nhược trương, cố định Carnoy 24 giờ, acetocarmine 2% + 1 giọt acid acetic đặc, ép nhẹ).
  //   Sách ghi: giảm phân II giống nguyên phân nhưng tế bào nhỏ hơn.
  // Bộ nhiễm sắc thể: Phimphan và cs. 2017, Nucleus 60(1): 9–15, doi 10.1007/s13237-016-0188-x (tóm tắt): con đực 2n = 23 (XO), gồm 4 cặp dài, 4 cặp vừa, 3 cặp ngắn và X.
  //   Yoshimura và cs. 2005, Cytologia 70(1): 109–117 (tóm tắt): các loài Oxya đều 2n = 22 + XX (cái) / XO (đực); nhiễm sắc thể của O. chinensis hầu hết thuộc kiểu tâm mút.
  // X ở con đực: là thể đơn (không có chiếc bắt cặp) suốt giảm phân; kì đầu I có 11 cặp nhiễm sắc thể thường tiếp hợp (Valdeolmillos và cs. 2007, PLoS Genetics 3: e28, đọc toàn văn, hai loài châu chấu Acrididae khác).
  //   X co đặc, bắt màu đậm ở kì đầu I và kì giữa I (Nur 1981, Chromosoma 82: 353–365, tóm tắt). X đi nguyên về một cực ở lần phân bào I (J Cell Sci 116: 1235, đoạn trích, dẫn Nicklas 1961).
  //   Kì giữa I: 11 cặp tương đồng bắt đôi và một nhiễm sắc thể giới tính đứng lẻ; kì giữa II: số nhiễm sắc thể còn một nửa (Phimphan và cs. 2018, KKU Sci. J. 46(3): 469–477, loài Cyrtacanthacris tatarica, 2n = 23, X0).
  // SỐ SUY RA từ cơ chế XO (không đọc được ở một bài về châu chấu): tế bào của lần phân bào II và tinh tử có 12 nhiễm sắc thể (nhận X) hoặc 11 (không nhận X).
  //   Cùng cơ chế, ở một loài nhện XO có 2n = 23: n(I) = 11 + X, n(II) = 11 và 12 (Chen 1999, Zoological Studies 38(4), tóm tắt).
  // SỐ MINH HOẠ: cỡ tế bào (tinh bào bậc I đường kính 22–23 µm, tinh bào bậc II 16 µm, tinh tử khoảng 10 µm), cỡ và hình từng nhiễm sắc thể, số tế bào mỗi đám, cách các đám tế bào
  //   xếp dọc theo ống (đầu ống là tế bào mới vào giảm phân, cuối ống là tinh tử và bó tinh trùng), cỡ của X (vẽ ngang cặp vừa).
  // Mỗi đám tế bào (nang) vẽ các tế bào cùng một giai đoạn. Giai đoạn của tế bào: 'P1' kì đầu I · 'M1' kì giữa I · 'A1' kì sau I · 'M2' kì giữa II · 'A2' kì sau II · 'ST' tinh tử · 'SZ' bó tinh trùng
  // S.at(x, y) → tế bào chứa điểm · S.find(giai đoạn, V, bỏ qua, khung) → tâm tế bào gần tâm thị trường nhất (cho bộ kiểm tự động) · S.st.tag: Map(id → { c, t }) = tế bào đã chụp
  // S.plate(loại, px) → ảnh một tế bào có nhiễm sắc thể tản rộng để đếm: 'M1' (11 cặp bắt đôi + X) · 'M2x' (12 nhiễm sắc thể kép) · 'M2o' (11 nhiễm sắc thể kép)
  // =====================================================================================================
  function testis(opt) {
    opt = opt || {};
    const seed = opt.seed || 5, X0 = -830, X1 = 830, HW = 160, st = { tag: new Map(), field: null };
    const hs = (i, j, n) => SC.hash(i, j, seed * 13 + n);
    const hw = x => { const e = Math.min(x - (X0 - 30), (X1 + 30) - x); return e <= 0 ? 0 : HW * Math.min(1, Math.sqrt(e / 70)) * (1 + 0.06 * Math.sin(x / 80 + seed) + 0.04 * Math.sin(x / 31 + seed * 1.7)); };
    const wy = x => 9 * Math.sin(x / 230 + seed) + 4 * Math.sin(x / 87 + 1.3 * seed);
    // các đám tế bào: 13 cột × 2 hàng, giai đoạn tiến dần từ đầu ống (−x) tới cuối ống (+x)
    const PLAN = [['P1', 'P1'], ['P1', 'P1'], ['P1', 'P1'], ['P1', 'P1'], ['P1', 'M1'], ['M1', 'A1'], ['A1', 'M2'], ['M2', 'A2'], ['A2', 'ST'], ['ST', 'ST'], ['ST', 'ST'], ['ST', 'SZ'], ['SZ', 'SZ']];
    const RAD = { P1: 11.2, M1: 11.6, A1: 11.8, M2: 8, A2: 8.2, ST: 5.2 }, CYR = { P1: 52, M1: 52, A1: 52, M2: 46, A2: 46, ST: 38 };
    const SIZE = [1, 1, 1, 1, 0.76, 0.76, 0.76, 0.76, 0.54, 0.54, 0.54];   // 4 cặp dài, 4 cặp vừa, 3 cặp ngắn
    const CYSTS = [], ALL = [];
    PLAN.forEach((col, i) => col.forEach((sg, j) => {
      const cx = X0 + 80 + i * 125 + (hs(i, j, 1) - 0.5) * 44, cy = (j ? 76 : -76) + (hs(i, j, 2) - 0.5) * 40 + wy(cx), cy0 = { sg, cx, cy, i, j, cells: [] };
      CYSTS.push(cy0);
      if (sg === 'SZ') { cy0.ang = (hs(i, j, 3) - 0.5) * 1.2; cy0.r = 34; return; }
      const r = RAD[sg], R = CYR[sg] - r, d = 2 * r * 1.07, g0 = hs(i, j, 3) * Math.PI / 3, ca = Math.cos(g0), sa = Math.sin(g0), ex = 0.86 + 0.3 * hs(i, j, 9), ea = hs(i, j, 10) * Math.PI;
      let n = 0;
      for (let u = -5; u <= 5; u++) for (let v = -5; v <= 5; v++) {
        const px = (u + v / 2) * d, py = v * d * 0.866;
        // đám tế bào hơi dẹt về một phía và mép lởm chởm (bỏ bớt vài tế bào ở rìa) cho giống một đám tế bào bị ép
        const qx = px * Math.cos(ea) + py * Math.sin(ea), qy = -px * Math.sin(ea) + py * Math.cos(ea), rho = Math.hypot(qx / ex, qy * ex);
        if (rho > R || (rho > R * 0.72 && hs(i * 17 + u, j * 19 + v, 11) < 0.22)) continue;
        const x = cx + px * ca - py * sa + (hs(i * 7 + u, j * 5 + v, 4) - 0.5) * 0.11 * d, y = cy + px * sa + py * ca + (hs(i * 7 + u, j * 5 + v, 5) - 0.5) * 0.11 * d;
        if (ALL.some(o => Math.hypot(o.cx - x, o.cy - y) < (o.r + r) * 0.96)) continue;
        const cl = { id: i + '.' + j + '.' + n, sg, ph: sg, cx: x, cy: y, r, a: r, b: r, ang: hs(i * 11 + u, j * 3 + v, 6) * Math.PI, r1: hs(i * 13 + u, j * 7 + v, 7), xs: hs(i * 5 + u, j * 9 + v, 8) < 0.5 ? -1 : 1, hasX: n % 2 === 0, cyst: cy0 };
        cy0.cells.push(cl); ALL.push(cl); n++;
      }
    }));
    const at = (x, y) => {
      let best = null, bd = 1e9;
      for (let q = 0; q < CYSTS.length; q++) {
        const cy = CYSTS[q]; if (Math.abs(x - cy.cx) > 70 || Math.abs(y - cy.cy) > 70) continue;
        if (cy.sg === 'SZ') { if (Math.hypot(x - cy.cx, y - cy.cy) < cy.r) return { id: 'z' + cy.i + cy.j, sg: 'SZ', ph: 'SZ', cx: cy.cx, cy: cy.cy, r: 22, a: 22, b: 22, cyst: cy }; continue; }
        cy.cells.forEach(cl => { const d = Math.hypot(x - cl.cx, y - cl.cy); if (d < cl.r && d < bd) { bd = d; best = cl; } });
      }
      return best;
    };
    const CHR = '#8A1242', XC = '#5E0A2C', CYT = '#F6E3E8', MEM = 'rgba(170,118,138,.8)';
    const lobe = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
    // thứ tự cỡ của 11 cặp trong một tế bào (xáo theo tế bào)
    const order = R => { const a = SIZE.slice(); for (let q = a.length - 1; q > 0; q--) { const z = Math.floor(R() * (q + 1)), t = a[q]; a[q] = a[z]; a[z] = t; } return a; };
    // bộ nhiễm sắc thể của một tế bào, vẽ quanh gốc (0, 0); trục phân bào nằm dọc theo x (hai cực ở −x và +x)
    function figure(c, cl, fine) {
      const r = cl.r, R = rng(Math.floor(cl.r1 * 99991) + 11), sg = cl.sg;
      c.fillStyle = CHR; c.strokeStyle = CHR; c.lineCap = 'round'; c.lineJoin = 'round';
      if (sg === 'P1') {
        // kì đầu I: nhân to; các sợi nhiễm sắc thể dày (các cặp tương đồng đã tiếp hợp) còn rối; X co đặc thành một khối đậm màu nằm sát mép nhân
        const rn = r * 0.68;
        c.fillStyle = 'rgba(196,90,128,.2)'; c.beginPath(); c.arc(0, 0, rn, 0, TAU); c.fill(); c.strokeStyle = 'rgba(150,70,105,.55)'; c.lineWidth = 0.35; c.stroke();
        if (!fine) { c.fillStyle = 'rgba(138,18,66,.62)'; c.beginPath(); c.arc(0, 0, rn * 0.84, 0, TAU); c.fill(); }
        else { c.strokeStyle = CHR; c.lineWidth = 1.05; for (let q = 0; q < 11; q++) { const an = R() * TAU, d = Math.sqrt(R()) * rn * 0.5, ox = Math.cos(an) * d, oy = Math.sin(an) * d, t0 = R() * TAU, rad = rn * (0.24 + 0.22 * R()); c.beginPath(); c.arc(ox, oy, rad, t0, t0 + 1.7 + R() * 1.5); c.stroke(); } }
        const ax = R() * TAU; c.fillStyle = XC; c.save(); c.translate(Math.cos(ax) * rn * 0.78, Math.sin(ax) * rn * 0.78); c.rotate(ax + Math.PI / 2); lobe(c, 0, 0, 1.9, 1.05); c.restore();
        return;
      }
      if (sg === 'ST') {
        // tinh tử: tế bào nhỏ nhất, nhân tròn, đặc
        c.fillStyle = CHR; c.beginPath(); c.arc(0, 0, r * 0.52, 0, TAU); c.fill();
        if (fine) { c.fillStyle = 'rgba(226,150,180,.5)'; c.beginPath(); c.arc(-r * 0.16, -r * 0.16, r * 0.16, 0, TAU); c.fill(); }
        return;
      }
      const sz = order(R);
      if (sg === 'M1') {
        // kì giữa I: 11 cặp tương đồng bắt đôi (mỗi cặp là một khối dày, hai chiếc quay về hai cực) xếp ở giữa tế bào; X đứng lẻ, lệch về một cực
        const span = r * 0.64;
        if (!fine) { c.lineWidth = 4.4; c.beginPath(); c.moveTo(0, -span); c.lineTo(0, span); c.stroke(); c.fillStyle = XC; lobe(c, cl.xs * r * 0.5, 0, 1.6, 0.8); return; }
        sz.forEach((s, q) => { const y = (q - 5) / 5 * span, hl = 2.55 * s; lobe(c, -hl / 2, y, hl / 2 + 0.2, 0.62); lobe(c, hl / 2, y, hl / 2 + 0.2, 0.62); });
        c.fillStyle = XC; lobe(c, cl.xs * (r * 0.36 + 1.9), (R() - 0.5) * r * 0.6, 1.75, 0.5);
        return;
      }
      if (sg === 'A1') {
        // kì sau I: hai chiếc của mỗi cặp tách nhau, đi về hai cực (mỗi chiếc vẫn gồm hai bản dính nhau); X đi nguyên về một cực
        const sep = r * 0.5, span = r * 0.56;
        if (!fine) { c.lineWidth = 2.9; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * sep, -span); c.lineTo(s * sep, span); c.stroke(); }); return; }
        [-1, 1].forEach(s => sz.forEach((z, q) => { const y = (q - 5) / 5 * span, hl = 1.3 * z; lobe(c, s * (sep - hl * 0.35), y, hl + 0.15, 0.5); }));
        c.fillStyle = XC; lobe(c, cl.xs * (sep + 2.5), (R() - 0.5) * r * 0.5, 1.6, 0.48);
        return;
      }
      const n = cl.hasX ? 12 : 11, list = cl.hasX ? sz.concat([0.76]) : sz;
      if (sg === 'M2') {
        // kì giữa II: tế bào nhỏ hơn; 11 hoặc 12 nhiễm sắc thể kép xếp một hàng mảnh ở giữa tế bào
        const span = r * 0.64;
        if (!fine) { c.lineWidth = 2.1; c.beginPath(); c.moveTo(0, -span); c.lineTo(0, span); c.stroke(); return; }
        list.forEach((z, q) => { const y = (q - (n - 1) / 2) / ((n - 1) / 2) * span; lobe(c, 0, y, 1.15 * z + 0.15, 0.36); });
        return;
      }
      // kì sau II: hai bản của mỗi nhiễm sắc thể tách nhau, đi về hai cực (nhiễm sắc thể đơn, mảnh)
      const sep = r * 0.5, span = r * 0.54;
      if (!fine) { c.lineWidth = 1.7; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * sep, -span); c.lineTo(s * sep, span); c.stroke(); }); return; }
      [-1, 1].forEach(s => list.forEach((z, q) => { const y = (q - (n - 1) / 2) / ((n - 1) / 2) * span; lobe(c, s * (sep - 0.3 * z), y, 0.9 * z + 0.12, 0.27); }));
    }
    // bó tinh trùng đang hoàn thiện: các đầu tinh trùng hình kim xếp song song, đuôi kéo dài về một phía
    function bundle(c, cy, fine) {
      const R = rng(cy.i * 71 + cy.j * 13 + seed);
      c.save(); c.translate(cy.cx, cy.cy); c.rotate(cy.ang); c.lineCap = 'round';
      for (let q = 0; q < 26; q++) {
        const y = (R() - 0.5) * 22, x = (R() - 0.5) * 9;
        if (fine) { c.strokeStyle = 'rgba(150,110,128,.4)'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(x + 6, y); c.quadraticCurveTo(x + 36, y + (R() - 0.5) * 8, x + 64, y + (R() - 0.5) * 14); c.stroke(); }
        c.strokeStyle = CHR; c.lineWidth = fine ? 0.75 : 1.2; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.stroke();
      }
      c.restore();
    }
    function drawCell(c, v, cl, fine, mid) {
      c.save(); c.translate(cl.cx, cl.cy);
      c.fillStyle = CYT; c.beginPath(); c.arc(0, 0, cl.r - 0.35, 0, TAU); c.fill();
      if (mid) { c.strokeStyle = MEM; c.lineWidth = Math.max(0.4, 0.6 / v.k); c.stroke(); }
      if (mid) { c.rotate(cl.ang); figure(c, cl, fine); } else { c.fillStyle = cl.sg === 'P1' ? 'rgba(138,18,66,.6)' : CHR; c.beginPath(); c.arc(0, 0, Math.max(cl.r * 0.42, 1 / v.k), 0, TAU); c.fill(); }
      c.restore();
      const tg = st.tag.get(cl.id);
      if (tg && mid) { c.save(); c.strokeStyle = tg.c; c.lineWidth = Math.max(1.4, 2.4 / v.k); c.beginPath(); c.arc(cl.cx, cl.cy, cl.r + 0.6, 0, TAU); c.stroke(); c.restore(); }
    }
    const SPREAD = { M1: 18, M2x: 12.5, M2o: 12.5 };
    const S = {
      w: X1 - X0 + 220, h: HW * 2.9, bg: '#F6F2EF', st,
      core: { x0: X0 + 30, x1: X1 - 40, y0: -HW * 0.72, y1: HW * 0.72 },
      // tâm đám tế bào thứ n (0, 1, 2…) của một giai đoạn (để đặt thị trường lúc mở cảnh)
      cystOf(sg, n) { const cy = CYSTS.filter(q => q.sg === sg)[n || 0]; return cy ? [cy.cx, cy.cy] : [0, 0]; },
      draw(c, v) {
        const k = v.k, fine = k > 1.1, mid = k > 0.3;
        // nền: mảnh ống sinh tinh đã ép dẹp, loang thuốc nhuộm
        c.fillStyle = '#F2DCE2'; c.beginPath();
        for (let q = 0; q <= 70; q++) { const x = X0 - 30 + (X1 - X0 + 60) * q / 70, y = wy(x) - hw(x) - 4; q ? c.lineTo(x, y) : c.moveTo(x, y); }
        for (let q = 70; q >= 0; q--) { const x = X0 - 30 + (X1 - X0 + 60) * q / 70; c.lineTo(x, wy(x) + hw(x) + 4); }
        c.closePath(); c.fill();
        if (k < 0.09) {
          // vật kính 4×: chỉ thấy một dải hồng lấm tấm các đám sẫm màu
          CYSTS.forEach(cy => { c.fillStyle = cy.sg === 'SZ' ? 'rgba(138,18,66,.34)' : cy.sg === 'ST' ? 'rgba(150,40,90,.5)' : 'rgba(170,60,110,.4)'; c.beginPath(); c.arc(cy.cx, cy.cy, cy.sg === 'SZ' ? 30 : CYR[cy.sg] * 0.86, 0, TAU); c.fill(); });
          return;
        }
        CYSTS.forEach(cy => {
          if (cy.cx < v.x0 - 80 || cy.cx > v.x1 + 80 || cy.cy < v.y0 - 80 || cy.cy > v.y1 + 80) return;
          if (cy.sg === 'SZ') { bundle(c, cy, fine); return; }
          cy.cells.forEach(cl => drawCell(c, v, cl, fine, mid));
        });
      },
      at,
      inField() { return true; },
      cells(x0, x1, y0, y1) { return ALL.filter(cl => cl.cx >= x0 && cl.cx <= x1 && cl.cy >= y0 && cl.cy <= y1); },
      hit(x, y) { const cl = at(x, y); return cl ? { k: 'cell', ph: cl.sg, id: cl.id, x: cl.cx, y: cl.cy, cell: cl } : null; },
      test(kk, x, y) { const cl = at(x, y); return !!cl && cl.sg === kk; },
      find(kk, V, skip, rect) {
        const x = V ? V.S.x : 0, y = V ? V.S.y : 0; let best = null, bd = 1e12;
        ALL.forEach(cl => { if (cl.sg !== kk || (skip && skip.has(cl.id)) || (rect && (cl.cx < rect.x0 || cl.cx > rect.x1 || cl.cy < rect.y0 || cl.cy > rect.y1))) return; const d = (cl.cx - x) * (cl.cx - x) + (cl.cy - y) * (cl.cy - y); if (d < bd) { bd = d; best = cl; } });
        return best ? [best.cx, best.cy] : null;
      },
      // Ảnh một tế bào có nhiễm sắc thể tản rộng (tế bào đã trương trong KCl nhược trương rồi bị ép dẹp), để học sinh đếm.
      // 'M1': 11 cặp bắt đôi (khối dày hai thuỳ: 4 dài, 4 vừa, 3 ngắn) và X đứng lẻ (thanh mảnh, đậm) · 'M2x': 12 nhiễm sắc thể kép hình chữ V · 'M2o': 11 nhiễm sắc thể kép hình chữ V
      plate(kind, px) {
        const cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d'), Rc = SPREAD[kind], k = px / (2 * (Rc + 2.2)), m1 = kind === 'M1';
        const n = m1 ? 12 : kind === 'M2x' ? 12 : 11;
        // thử nhiều cách rải (xoay cả đĩa, xoay từng chiếc, đổi chỗ các cỡ) rồi lấy cách có khe hở nhỏ nhất giữa hai chiếc bất kì là lớn nhất, để học sinh đếm không lẫn
        let best = null;
        for (let t = 0; t < 60; t++) {
          const R = rng(seed * 31 + kind.length * 7 + kind.charCodeAt(2 % kind.length) + t * 101), sz = m1 ? order(R).concat([0.7]) : kind === 'M2x' ? order(R).concat([0.76]) : order(R), g0 = R() * TAU, items = [];
          for (let q = 0; q < n; q++) {
            // rải theo hình xoắn «hoa hướng dương»
            const rr = Rc * (m1 ? 0.83 : 0.72) * Math.sqrt((q + 0.6) / n), th = g0 + q * 2.39996, z = sz[q], isX = m1 && q === n - 1;
            // chữ V của nhiễm sắc thể kép: đỉnh quay vào tâm, hai nhánh xoè ra ngoài, nên các chữ V không cắt nhau
            const an = m1 ? R() * Math.PI : th + (R() - 0.5) * 0.7, hl = m1 ? (isX ? 2.3 : 2.7 * z + 0.25) : (1.9 * z + 0.6) / 2;
            const ox = m1 ? 0 : Math.cos(an) * hl, oy = m1 ? 0 : Math.sin(an) * hl;   // tâm của hình (chữ V lệch khỏi đỉnh nửa chiều dài)
            items.push({ x: Math.cos(th) * rr, y: Math.sin(th) * rr, mx: Math.cos(th) * rr + ox, my: Math.sin(th) * rr + oy, an, z, hl, isX });
          }
          let gap = 1e9; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) gap = Math.min(gap, Math.hypot(items[a].mx - items[b].mx, items[a].my - items[b].my) - items[a].hl - items[b].hl);
          if (!best || gap > best.gap) best = { gap, items }; if (gap > 1.1) break;
        }
        c.fillStyle = S.bg; c.fillRect(0, 0, px, px); c.translate(px / 2, px / 2); c.scale(k, k);
        c.fillStyle = CYT; c.beginPath(); c.arc(0, 0, Rc, 0, TAU); c.fill(); c.strokeStyle = MEM; c.lineWidth = 0.4; c.stroke(); c.lineCap = 'round';
        best.items.forEach(o => {
          c.save(); c.translate(o.x, o.y); c.rotate(o.an);
          if (m1) {
            if (o.isX) { c.fillStyle = XC; lobe(c, 0, 0, 2.3, 0.5); }
            else { c.fillStyle = CHR; const hl = 2.7 * o.z; lobe(c, -hl / 2, 0, hl / 2 + 0.25, 0.92); lobe(c, hl / 2, 0, hl / 2 + 0.25, 0.92); }
          } else {
            c.strokeStyle = CHR; c.lineWidth = 0.62; const L = 1.9 * o.z + 0.6;
            [-0.3, 0.3].forEach(d => { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(d) * L, Math.sin(d) * L); c.stroke(); });
            c.fillStyle = CHR; c.beginPath(); c.arc(0, 0, 0.42, 0, TAU); c.fill();
          }
          c.restore();
        });
        S.plateGap = S.plateGap || {}; S.plateGap[kind] = best.gap;
        return cv;
      }
    };
    return S;
  }

  Object.assign(NL.spec, { roottip, testis });
})();
