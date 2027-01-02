// Lab Vi sinh vật học · Khu 1 «Quan sát và phương pháp nghiên cứu vi sinh vật». Gói này chỉ nạp khi học sinh mở một bài của khu (khai trong js/labs/manifest.js).
// Dựng theo bản kịch bản «Nhà Láp – Kịch bản thí nghiệm và mô hình 3D của 7 lab tầng Sinh học», tab «TN · Vi sinh vật học».
// Nguồn của từng bài và mức đã đọc: sổ «claude/nguon-tham-khao-nha-lap-lab-vi-sinh-vat-hoc-ban-dung-02-01.md» trong Project.
(function () {
  const K = NL.bk, SC = NL.scope, A = NL.art, fs = NL.hs.fs, vn = NL.hs.vn, shuffle = NL.hs.shuffle;
  const { waitSharp, autoFocus, SHELF_AT, prepScene, scopeScene, measureScene, measureSteps, meanStep, plainSlide, formStep, zoomScene, INK } = NL.scn;
  const D = NL.scn.def('vsv');
  const tw = (api, ms, f, done) => { const t0 = performance.now(); api.loop((dt, now) => { const k = Math.max(0, Math.min(1, (now - t0) / ms)); f(k * k * (3 - 2 * k), k); if (k >= 1) { if (done) done(); return false; } }); };
  // kệ dụng cụ bên phải (như ở cảnh làm tiêu bản dùng chung). Gọi vẽ ván kệ TRƯỚC env.fit, tạo đồ kéo được SAU env.fit.
  // list: [{ id, kind: 'bottle' | 'loop' | 'lamp' | 'blot' | 'needle' | 'forceps' | 'pipette' | 'cover' …, n: 'Tên|hai dòng', c: màu dung dịch }]
  function shelfBoards(api, g, list) {
    const rows = {};
    list.forEach((sh, k) => { const q = SHELF_AT[k]; rows[q[1]] = rows[q[1]] || [q[0], q[0]]; rows[q[1]][0] = Math.min(rows[q[1]][0], q[0]); rows[q[1]][1] = Math.max(rows[q[1]][1], q[0]); });
    return Object.keys(rows).map(y => api.el('rect', { x: rows[y][0] - 62, y: +y, width: rows[y][1] - rows[y][0] + 124, height: 9, rx: 4, fill: '#C99A6B' }, g));
  }
  // các ván kệ của một cảnh dựng bằng prepScene (để ẩn tạm lúc hỏi)
  const boardsOf = g => [...g.querySelectorAll('rect')].filter(r => r.getAttribute('fill') === '#C99A6B' && +r.getAttribute('height') === 9);
  // Nhãn tên của dụng cụ chỉ hiện khi dụng cụ nằm trên kệ: lúc đang kéo hay đang đặt ở chỗ khác thì ẩn, để không đè lên nhãn của vật khác.
  function capsOnShelf(api, env, list) {
    const L = list.filter(d => d && d._rest).map(d => ({ d, t: [...d.children].filter(n => n.tagName === 'text'), on: true }));
    if (!L.length) return;
    api.loop(() => {
      if (!L[0].d.isConnected) return false;
      const F = env.F; if (!F) return;
      L.forEach(q => { const on = Math.hypot(q.d._x - F.X(q.d._rest[0]), q.d._y - F.Y(q.d._rest[1])) < 9; if (on !== q.on) { q.on = on; q.t.forEach(n => { n.style.display = on ? '' : 'none'; }); } });
    });
  }
  // Lúc cột bên phải hiện bảng ghi: thu khung cảnh về vùng box và ẩn tạm các nút trong hide (cả đồ vật ở lớp trên), để phần đang cần nhìn vẫn to.
  // Trả về hàm đưa cảnh về như cũ. (Câu «chọn cách làm» thì dùng tuỳ chọn focus của K.steps.)
  function zoomBox(env, box, hide, mode) {
    const B = env.F && env.F.box; if (!B) return () => { };
    const AT = ['x', 'y', 'width', 'height'], keep = AT.map(k => B.getAttribute(k)), hid = (hide || []).filter(Boolean);
    hid.forEach(n => { n._zd = n.style.display; n.style.display = 'none'; });
    AT.forEach((k, j) => B.setAttribute(k, [box[0], box[1], box[2] - box[0], box[3] - box[1]][j]));
    env.refit(mode || 'panel', true);
    return () => { hid.forEach(n => { n.style.display = n._zd || ''; }); AT.forEach((k, j) => B.setAttribute(k, keep[j])); env.refit('full', true); };
  }
  function shelfItems(api, env, list) {
    const it = {};
    list.forEach((sh, k) => {
      const q = SHELF_AT[k], x = q[0], py = q[1]; let d;
      if (sh.kind === 'bottle') d = env.item(x, py - 54, e => K.art.bottle(api, e, sh.n, sh.c || 'rgba(150,210,245,.75)'), 1.3);
      else if (sh.kind === 'cover') d = env.item(x, py - 20, e => { K.art.coverItem(api, e); K.art.cap(api, e, sh.n, 46 / 1.3); }, 1.3);
      else if (sh.kind === 'lamp') d = env.item(x, py - 71, e => { const w = api.g(e, 0, 0); w._extra = ' scale(.62)'; api.place(w); const L = A.lamp(api, w, 0, 0); if (L && L.fire) L.fire(true); K.art.cap(api, e, sh.n, 88 / 1.2); }, 1.2);
      else d = env.item(x, py - 40, e => { K.art[sh.kind](api, e); K.art.cap(api, e, sh.n, 66 / 1.22); }, 1.22);
      d._rest = [d._hx, d._hy]; it[sh.id] = d;
    });
    capsOnShelf(api, env, Object.values(it));
    return it;
  }
  // Ảnh phóng to một vùng nhỏ của mẫu (cạnh um micromet), dùng trong thẻ giải thích: trả về chuỗi <img>. Ảnh lật như ảnh qua kính (giống SC.still).
  function closeUp(spec, um, cssPx, x, y) {
    const px = 300, k = px / um, cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d'); x = x || 0; y = y || 0;
    c.fillStyle = spec.bg || '#F3F5F1'; c.fillRect(0, 0, px, px); c.setTransform(-k, 0, 0, -k, px / 2 + x * k, px / 2 + y * k);
    try { spec.draw(c, { x0: x - um / 2, x1: x + um / 2, y0: y - um / 2, y1: y + um / 2, k, obj: 100, dark: false, t: 0, px, pw: px, ph: px }); } catch (e) { console.error('closeUp', e); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = '#1B2026'; c.lineWidth = 8; c.strokeRect(0, 0, px, px);
    let u = ''; try { u = cv.toDataURL('image/png'); } catch (e) { return ''; }
    return `<img src="${u}" alt="" style="width:${cssPx || 150}px;height:${cssPx || 150}px;display:block;margin:0 auto;border-radius:10px">`;
  }

  // =====================================================================================================
  // VS11 · NHUỘM GRAM
  // Nguồn. Quy trình nhuộm: Trung tâm chẩn đoán thú y, Đại học Cornell (tím kết tinh 1 phút; dung dịch iodine 1 phút; dung dịch tẩy màu 1–5 giây; safranin 30 giây;
  //   rửa nước sau mỗi bước; soi vật kính 100×; Gram dương tím đậm đến xanh, Gram âm hồng đến đỏ).
  //   Sách mở «Red Mountain Microbiology» (Maricopa), chương 8 «Gram Stain»: giọt nước nhỏ giữa lam; khử trùng que cấy rồi để nguội; lấy lượng giống bằng đầu kim; dàn thành
  //   vòng tròn; khử trùng que cấy lần nữa; để khô tự nhiên; cố định bằng nhiệt làm vi khuẩn dính vào lam và chết, không cố định thì vết bôi có thể trôi; vết bôi tốt gần như
  //   không thấy bằng mắt thường. Tẩy quá tay: Gram dương mất màu tím, hiện hồng; tẩy chưa đủ: Gram âm giữ màu tím; tẩy màu là giai đoạn then chốt nhất.
  //   Cơ chế (Maricopa; Lumen Learning): iodine làm phức với tím kết tinh lớn hơn; vỏ Gram dương có thành gồm rất nhiều lớp peptidoglycan, không có màng ngoài; vỏ Gram âm có
  //   màng ngoài và thành peptidoglycan mỏng; dung dịch tẩy hoà tan lipid của màng ngoài nên phức thoát khỏi lớp thành mỏng.
  //   Chủng chuẩn: Bacillus subtilis (Gram dương), Escherichia coli (Gram âm) (Lumen Learning; Maricopa).
  //   Lần làm thật (một báo cáo thực hành Vi sinh, bài 6): tím gentian 1 phút, Lugol 1 phút, cồn 90° 10–20 giọt, safranin 30 giây đến 1 phút; B. subtilis tím, E. coli hồng.
  //   Cố định vết bôi bằng cách hơ qua ngọn lửa, dầu soi: như bài TB 1.2 (NCSU MB352, ĐH Wisconsin–Madison, sách mở Maricopa «The Microscope»).
  // Hình dạng và cỡ tế bào: mẫu vẽ dùng chung ở js/lab-spec.js (B. subtilis que dài 4–10 µm, có nội bào tử; E. coli que ngắn khoảng 2 µm). Màu vết bôi nhìn bằng mắt thường là hình minh hoạ.
  // =====================================================================================================
  const GP = {
    pos: { fill: '#5B2FA3', edge: '#351A6B', smear: 'rgba(110,70,170,.06)', spore: '#EDE6F7' },
    neg: { fill: '#E0527A', edge: '#A32E57', smear: 'rgba(225,110,140,.05)' }
  };
  // mẫu soi kính của ba lam. which: 'pos' (B. subtilis) | 'neg' (E. coli) | 'mix'; state: 'ok' | 'over' (tẩy quá tay: đều hồng) | 'under' (không tẩy: đều tím)
  function gramSpec(env, which, state) {
    const key = 'gram-' + which + '-' + (state || 'ok'); if (env.store[key]) return env.store[key];
    const pPos = state === 'over' ? GP.neg : GP.pos, pNeg = state === 'under' ? GP.pos : GP.neg, list = [];
    if (which !== 'neg') list.push({ s: NL.spec.microbe(Object.assign({ kind: 'subtilis', pal: pPos, noTarget: true, seed: 21 }, which === 'mix' ? { p: 0.5 } : {})), tag: 'pos' });
    if (which !== 'pos') list.push({ s: NL.spec.microbe(Object.assign({ kind: 'ecoli', pal: pNeg, noTarget: true, seed: 37 }, which === 'mix' ? { p: 0.55, noSmear: true } : {})), tag: 'neg' });
    return (env.store[key] = NL.spec.mix(list));
  }
  // đĩa giống nhìn từ trên xuống: thạch và các khuẩn lạc
  function cultureDish(api, g, x, y, r, col, seed, cap) {
    const f = api.g(g, x, y), R = SC.rng(seed);
    api.el('ellipse', { cx: 3, cy: r + 6, rx: r * 0.96, ry: 6, fill: 'rgba(60,50,30,.14)' }, f);
    api.el('circle', { cx: 0, cy: 0, r, fill: 'rgba(226,240,246,.85)', stroke: '#7FA6C4', 'stroke-width': 3 }, f);
    api.el('circle', { cx: 0, cy: 0, r: r - 6, fill: '#EAD9A6', stroke: '#CDB877', 'stroke-width': 1.5 }, f);
    for (let i = 0, t = 0; i < 26 && t < 400; t++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * (r - 15), cx = Math.cos(a) * d, cy = Math.sin(a) * d; api.el('circle', { cx, cy, r: 2.6 + R() * 3.2, fill: col, stroke: 'rgba(120,100,50,.45)', 'stroke-width': 0.8 }, f); i++; }
    api.el('path', { d: `M${-r * 0.62} ${-r * 0.5} Q${-r * 0.2} ${-r * 0.86} ${r * 0.3} ${-r * 0.72}`, fill: 'none', stroke: '#fff', 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: .6 }, f);
    cap.forEach((t, i) => { const e = api.text(g, x, y + r + 26 + i * (fs(13.5) + 3), t, fs(13.5), INK, 800); if (i) e.setAttribute('font-style', 'italic'); });
    return f;
  }
  // Bàn nhuộm Gram: hai đĩa giống bên trái, khay nhuộm có ba lam ở giữa, kệ dụng cụ bên phải. o: { shelf, fixed: vết bôi đã có sẵn và đã cố định, inset: có ô «Nếu soi kính lúc này» }
  function gramBench(api, g, env, o) {
    env.title(330, 44);
    const TX = 420, TY = 300, SY = [200, 300, 400], LAMP = [632, 392];
    api.el('rect', { x: TX - 168, y: TY - 176, width: 336, height: 352, rx: 16, fill: '#DDE5EC', stroke: '#9FB2C2', 'stroke-width': 3 }, g);
    api.el('rect', { x: TX - 156, y: TY - 164, width: 312, height: 328, rx: 10, fill: '#F1F5F8', stroke: '#C5D2DC', 'stroke-width': 1.5 }, g);
    [-70, 70].forEach(dx => api.el('rect', { x: TX + dx - 5, y: TY - 170, width: 10, height: 340, rx: 5, fill: '#B7C3CE', stroke: '#8494A3', 'stroke-width': 1.5 }, g));
    api.text(g, TX, TY + 198, 'Khay nhuộm có giá đỡ ba lam kính', fs(14.5), '#4A6A8A', 800);
    const SL = SY.map((y, i) => { const S = K.art.slide(api, g, TX - 6, y, 0.66); S.label(['1', '2', 'H'][i]).setAttribute('font-size', fs(22)); S.y0 = y; S.x0 = TX - 6; return S; });
    cultureDish(api, g, 124, 118, 50, '#F4EBCB', 5, ['Chủng 1', 'Bacillus subtilis']); cultureDish(api, g, 124, 270, 50, '#F7F1DC', 9, ['Chủng 2', 'Escherichia coli']);
    const DISH = [[124, 118], [124, 270]];
    // ô «Nếu soi kính lúc này»: hai tế bào vẽ to, đổi màu sau từng bước nhuộm
    let setCells = () => { };
    if (o.inset) {
      // khung tự cao theo cỡ chữ (điện thoại chữ lớn hơn); dòng ghi chú tách hai dòng ở dấu «|» để không tràn khỏi khung
      const q = api.g(g, 124, 0), f1 = fs(13), f2 = fs(12.5), f3 = fs(11.5), W = 204;
      const yT = 8 + f1 * 0.8, yR = yT + 9, yL = yR + 20 + 5 + f2 * 0.8, yC = yL + 4 + f3, H = yC + f3 + 2 + 9;
      api.place(q, 124, 514 - H);
      api.el('rect', { x: -W / 2, y: 0, width: W, height: H, rx: 12, fill: '#FFFFFF', stroke: '#9FB2C2', 'stroke-width': 2 }, q);
      api.text(q, 0, yT, 'Nếu soi kính lúc này', f1, INK, 800);
      const rod = (x, w) => api.el('rect', { x: x - w / 2, y: yR, width: w, height: 20, rx: 10, fill: '#F3F5F1', stroke: '#9AA6B2', 'stroke-width': 2 }, q);
      const r1 = rod(-46, 64), r2 = rod(48, 40);
      api.text(q, -46, yL, 'Chủng 1', f2, '#4A6A8A', 800); api.text(q, 48, yL, 'Chủng 2', f2, '#4A6A8A', 800);
      const cap = [api.text(q, 0, yC, 'chưa nhuộm:', f3, '#6B7C8C', 700), api.text(q, 0, yC + f3 + 2, 'gần như không màu', f3, '#6B7C8C', 700)];
      setCells = (c1, c2, t) => { [[r1, c1], [r2, c2]].forEach(a => { a[0].setAttribute('fill', a[1][0]); a[0].setAttribute('stroke', a[1][1]); }); const L = String(t).split('|'); cap[0].textContent = L[0]; cap[1].textContent = L[1] || ''; };
    }
    const boards = shelfBoards(api, g, o.shelf);
    env.fit([28, 14, 946, 520], 'full');
    const it = shelfItems(api, env, o.shelf);
    // lớp vết bôi trên từng lam
    const film = SL.map(S => { const p = S.P(S.cu, 0); return api.el('ellipse', { cx: p[0], cy: p[1], rx: 0.1, ry: 0.1, fill: 'rgba(150,210,245,0)', stroke: 'rgba(90,150,200,0)', 'stroke-width': 1.5 }, S.lay); });
    const paint = (i, fill, stroke, rx, ry) => { const f = film[i]; f.setAttribute('fill', fill); if (stroke) f.setAttribute('stroke', stroke); if (rx) { f.setAttribute('rx', rx); f.setAttribute('ry', ry); } };
    if (o.fixed) SL.forEach((S, i) => { paint(i, 'rgba(232,226,204,.66)', 'rgba(150,140,80,.3)', 62, 22); film[i].setAttribute('stroke-dasharray', '3 3'); });
    const B = { TX, TY, SL, it, film, paint, DISH, LAMP, setCells, back: (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next) };
    // lúc hỏi «chọn cách làm»: tạm ẩn kệ dụng cụ để khay nhuộm vẫn to bên cạnh bảng chọn
    B.focus = { hide: () => boards.concat(Object.values(it)), box: [20, 26, 612, 522] };
    // đưa một lọ lần lượt tới phía trên từng lam, mỗi lam gọi each(i, S, xong); xong cả ba thì lọ về kệ
    B.over3 = (d, each, next) => { let i = 0; const go = () => { if (i >= 3) { B.back(d, next); return; } const S = SL[i], c = S.center; env.move(d, c[0] + 4, c[1] - 84, 300, () => each(i, S, () => { i++; go(); })); }; go(); };
    // nhỏ một dung dịch phủ kín ba vết bôi: vũng màu col hiện trên từng lam
    B.flood = (id, col, dropCol, say, after) => ({
      drag: it[id], to: [TX, TY - 60], r: 150, snap: [SL[0].center[0] + 4, SL[0].center[1] - 84], say, run(next, d) {
        B.pud = B.pud || [];
        B.over3(d, (i, S, done) => { const p = S.P(S.cu, 0); A.drop(api, S.g, p[0], p[1] - 70, p[1] - 4, dropCol || col, () => { B.pud[i] = api.el('ellipse', { cx: p[0], cy: p[1], rx: 76, ry: 25, fill: col, stroke: 'rgba(40,40,60,.35)', 'stroke-width': 1.5 }, S.lay); NL.audio.play('pop'); api.wait(0.12, done); }); }, () => { if (after) after(); next(); });
      }
    });
    // rửa nước ba lam: vũng thuốc nhuộm trôi đi, vết bôi nhận màu mới cols[i]
    B.rinse = (say, cols, after) => ({
      drag: it.nuoc, to: [TX, TY - 60], r: 150, snap: [SL[0].center[0] - 30, SL[0].center[1] - 88], say, hint: 'Kéo lọ nước cất đang sáng thả vào phía trên khay nhuộm', run(next, d) {
        B.over3(d, (i, S, done) => {
          const p = S.P(S.cu, 0), pd = B.pud && B.pud[i], stream = api.el('polygon', { points: '', fill: 'rgba(120,170,230,.5)' }, S.lay);
          A.drop(api, S.g, p[0] - 40, p[1] - 70, p[1] - 6, 'rgba(120,190,240,.9)', () => { });
          tw(api, 1100, (e, k) => {
            if (pd) { pd.setAttribute('rx', 76 * (1 - 0.9 * e)); pd.setAttribute('ry', 25 * (1 - 0.9 * e)); pd.setAttribute('cx', p[0] + 70 * e); pd.setAttribute('opacity', 1 - e); }
            const a = S.P(S.cu + 30, -8), b = S.P(S.cu + 150, -6), cc = S.P(S.cu + 150, 10), dd = S.P(S.cu + 30, 10); stream.setAttribute('points', [a, b, cc, dd].map(q => q.join(',')).join(' ')); stream.setAttribute('opacity', Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.8);
          }, () => { stream.remove(); if (pd) { pd.remove(); B.pud[i] = null; } if (cols) paint(i, cols[i][0], cols[i][1]); NL.audio.play('pop'); done(); });
        }, () => { if (after) after(); next(); });
      }
    });
    return B;
  }
  // hình cắt ngang vỏ tế bào của hai nhóm vi khuẩn (đặt trong thẻ giải thích)
  const WALL_SVG = () => `<svg viewBox="0 0 400 180" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="398" height="178" rx="10" fill="#FFFFFF" stroke="#C5D2DC"/>
    <text x="104" y="21" text-anchor="middle" font-size="15" font-weight="800" fill="#5B2FA3">Gram dương</text><text x="298" y="21" text-anchor="middle" font-size="15" font-weight="800" fill="#C23B66">Gram âm</text>
    <rect x="14" y="30" width="180" height="62" fill="#B79BE0" stroke="#5B2FA3" stroke-width="1.5"/><text x="104" y="57" text-anchor="middle" font-size="13.5" font-weight="700" fill="#2B1457">Thành peptidoglycan</text><text x="104" y="75" text-anchor="middle" font-size="13.5" font-weight="700" fill="#2B1457">dày, nhiều lớp</text>
    <rect x="14" y="98" width="180" height="11" rx="5" fill="#F2C86B" stroke="#B8860B"/><text x="104" y="128" text-anchor="middle" font-size="13.5" font-weight="700" fill="#6B4E00">Màng sinh chất</text>
    <rect x="208" y="30" width="180" height="11" rx="5" fill="#F4A3BC" stroke="#C23B66"/><text x="298" y="58" text-anchor="middle" font-size="13.5" font-weight="700" fill="#8A2147">Màng ngoài (có lipid)</text>
    <rect x="208" y="66" width="180" height="9" fill="#B79BE0" stroke="#5B2FA3" stroke-width="1.5"/><text x="298" y="92" text-anchor="middle" font-size="13.5" font-weight="700" fill="#2B1457">Peptidoglycan mỏng</text>
    <rect x="208" y="98" width="180" height="11" rx="5" fill="#F2C86B" stroke="#B8860B"/><text x="298" y="128" text-anchor="middle" font-size="13.5" font-weight="700" fill="#6B4E00">Màng sinh chất</text>
    <text x="104" y="151" text-anchor="middle" font-size="13.5" font-weight="800" fill="#5B2FA3">giữ phức tím–iodine</text><text x="298" y="151" text-anchor="middle" font-size="13.5" font-weight="800" fill="#C23B66">cồn làm phức thoát ra</text>
    <text x="200" y="171" text-anchor="middle" font-size="11.5" fill="#6B7C8C">Hình vẽ sơ đồ, không theo tỉ lệ</text></svg>`;

  D({
    id: 'VS11', code: 'VS 1.1', name: 'Nhuộm Gram', icon: '🟣', grade: 'Sinh học 10 · Vi sinh vật',
    hook: 'Bác sĩ chọn kháng sinh khác nhau cho vi khuẩn «Gram dương» và vi khuẩn «Gram âm». Hai nhóm này khác nhau ở đâu mà chỉ một cách nhuộm đã phân biệt được?',
    goal: 'Em tự làm ba vết bôi (chủng 1, chủng 2 và hỗn hợp hai chủng), nhuộm Gram đủ bốn dung dịch, rồi soi vật kính dầu 100× để xếp từng chủng vào nhóm Gram dương hay Gram âm.',
    predict: { q: 'Em dự đoán: hai chủng vi khuẩn được nhuộm bằng cùng bốn dung dịch, theo cùng các bước. Nhuộm xong, màu của chúng thế nào?', o: ['Khác nhau: một chủng tím, một chủng hồng đỏ', 'Giống nhau: cả hai cùng màu tím', 'Giống nhau: cả hai cùng màu hồng đỏ'], a: 0 },
    truth: 'Bacillus subtilis giữ màu tím (Gram dương), còn Escherichia coli mất màu tím khi tẩy cồn rồi bắt màu hồng đỏ của safranin (Gram âm).',
    param: 'Bacillus subtilis · Escherichia coli · tím kết tinh, dung dịch iodine (Lugol), cồn 95%, safranin · kính hiển vi tới vật kính dầu 100×',
    conclusion: 'Nhuộm Gram chia vi khuẩn thành hai nhóm theo cấu tạo vỏ tế bào. Vi khuẩn Gram dương có thành peptidoglycan dày, giữ được phức tím kết tinh–iodine nên có màu tím. Vi khuẩn Gram âm có màng ngoài và lớp peptidoglycan mỏng: cồn làm phức thoát ra, tế bào mất màu rồi bắt màu hồng đỏ của safranin. Bước tẩy cồn quyết định kết quả: tẩy quá lâu thì cả hai nhóm đều hồng đỏ, không tẩy thì cả hai đều tím.',
    note: 'Thời gian từng bước theo quy trình của Trung tâm chẩn đoán thú y, Đại học Cornell (tím kết tinh 1 phút; dung dịch iodine 1 phút; tẩy màu 1–5 giây; safranin 30 giây). Các nguồn ghi khác nhau ở hai chỗ. Thời gian tẩy màu: 1–5 giây (Cornell); 2–3 giây bằng hỗn hợp ethanol và acetone (sách mở «Red Mountain Microbiology»); rửa trong vòng 5–10 giây (bài thực hành của Lumen Learning); trên web bước này dài 3 giây. Thời gian nhuộm safranin: 30 giây (Cornell) hay 1 phút (hai nguồn còn lại). SGK Sinh học 10 bộ Kết nối tri thức kể thuốc nhuộm thứ hai là fuchsin; web dùng safranin theo quy trình Cornell. Màu của hai chủng sau khi nhuộm (Bacillus subtilis tím, Escherichia coli hồng) trùng với quan sát thật của một buổi thực hành Vi sinh tại Trường ĐHSP Hà Nội (buổi đó dùng cồn 90°). Tế bào trong thị trường, màu của vết bôi nhìn bằng mắt thường và hình cắt ngang vỏ tế bào là hình minh hoạ. Hai chủng nêu tên là chủng phòng thí nghiệm; khi làm thật phải theo quy định an toàn sinh học của phòng thí nghiệm.',
    tests: [
      {
        n: 'Làm ba vết bôi và cố định', short: 'Làm vết bôi', label: 'Phần 1/4 · Vết bôi', say: 'Kéo lọ nước cất tới khay nhuộm để nhỏ lên mỗi lam một giọt nước nhỏ', hint: 'Kéo lọ nước cất đang sáng thả vào phía trên khay nhuộm',
        custom(api, g, env) {
          const B = gramBench(api, g, env, { shelf: [{ id: 'nuoc', kind: 'bottle', n: 'Nước cất' }, { id: 'que', kind: 'loop', n: 'Que cấy' }, { id: 'den', kind: 'lamp', n: 'Đèn cồn' }] });
          const it = B.it, SL = B.SL, lampAt = [it.den._hx, it.den._hy], glow = api.el('circle', { cx: 24, cy: -26, r: 7, fill: 'none', stroke: '#FF5A1F', 'stroke-width': 4, opacity: 0 }, it.que);
          const dot = api.el('circle', { cx: 24, cy: -26, r: 3.4, fill: '#F1E6BC', stroke: '#A8955A', 'stroke-width': 0.8, opacity: 0 }, it.que);
          // hơ que cấy: kéo que tới ngọn lửa đèn cồn (đèn đang ở trên kệ); que đỏ lên rồi nguội dần
          const flame = (say, hint) => ({
            drag: it.que, to: [lampAt[0], lampAt[1] - 18], r: 84, snap: [lampAt[0] - 29, lampAt[1] + 15], say, hint: hint || 'Kéo que cấy đang sáng thả vào ngọn lửa đèn cồn', run(next, d) {
              dot.setAttribute('opacity', 0); NL.audio.play('bubble');
              tw(api, 1300, (e, k) => glow.setAttribute('opacity', Math.min(1, k * 2.2)), () => env.move(d, lampAt[0] - 96, lampAt[1] + 6, 300, () => { env.say('Chờ que cấy nguội'); tw(api, 1200, e => glow.setAttribute('opacity', 1 - e), next); }));
            }
          });
          // tự hơ lại que cấy (sau khi học sinh đã tự hơ hai lần): que bay tới ngọn lửa, đỏ lên, nguội rồi đi tiếp
          const autoFlame = { run(next) { env.say('Que cấy được hơ đỏ lại rồi để nguội trước lần lấy giống tiếp theo'); env.hint('Em quan sát que cấy được khử trùng trên ngọn lửa'); dot.setAttribute('opacity', 0); env.move(it.que, lampAt[0] - 29, lampAt[1] + 15, 380, () => tw(api, 900, (e, k) => glow.setAttribute('opacity', Math.min(1, k * 2.4)), () => env.move(it.que, lampAt[0] - 96, lampAt[1] + 6, 260, () => tw(api, 800, e => glow.setAttribute('opacity', 1 - e), next)))); } };
          const take = k => ({ drag: it.que, to: B.DISH[k], r: 70, snap: [B.DISH[k][0] - 16, B.DISH[k][1] + 18], say: `Kéo que cấy chạm nhẹ vào một khuẩn lạc của chủng ${k + 1}: chỉ lấy một lượng bằng đầu kim`, hint: `Kéo que cấy đang sáng thả vào đĩa giống chủng ${k + 1}`, run(next) { dot.setAttribute('opacity', 1); NL.audio.play('pop'); api.wait(0.35, next); } });
          const smear = (i, k2) => ({
            drag: it.que, to: SL[i].center, r: 78, snap: [SL[i].center[0] - 20, SL[i].center[1] + 18], say: `Kéo que cấy tới giọt nước trên lam ${['1', '2', 'H'][i]} và dàn thành một vết bôi mỏng`, hint: `Kéo que cấy đang sáng thả vào giọt nước trên lam ${['1', '2', 'H'][i]}`, run(next, d) {
              const F = env.F, hx = d._hx, hy = d._hy, f = B.film[i], r0 = +f.getAttribute('rx');
              tw(api, 1300, (e, k) => { f.setAttribute('rx', r0 + (62 - r0) * e); f.setAttribute('ry', r0 * 0.36 + (22 - r0 * 0.36) * e); f.setAttribute('fill', `rgba(222,222,200,${(0.55 - 0.1 * e).toFixed(2)})`); api.place(d, F.X(hx + Math.sin(k * 14) * 18), F.Y(hy)); }, () => { api.place(d, F.X(hx), F.Y(hy)); dot.setAttribute('opacity', 0); NL.audio.play('pop'); if (!k2) env.obs(`Vết bôi trên lam ${['1', '2', 'H'][i]}`, ['Chủng 1 (Bacillus subtilis)', 'Chủng 2 (Escherichia coli)', 'Hỗn hợp chủng 1 và chủng 2'][i]); next(); });
            }
          });
          K.steps(api, env, [
            {
              drag: it.nuoc, to: [B.TX, B.TY - 60], r: 150, snap: [SL[0].center[0] + 4, SL[0].center[1] - 84], say: 'Kéo lọ nước cất tới khay nhuộm để nhỏ lên mỗi lam một giọt nước nhỏ', hint: 'Kéo lọ nước cất đang sáng thả vào phía trên khay nhuộm', run(next, d) {
                B.over3(d, (i, S, done) => { const p = S.P(S.cu, 0); A.drop(api, S.g, p[0], p[1] - 70, p[1] - 4, 'rgba(120,190,240,.9)', () => { B.paint(i, 'rgba(150,210,245,.55)', 'rgba(90,150,200,.55)', 26, 9.5); NL.audio.play('pop'); api.wait(0.12, done); }); }, next);
              }
            },
            {
              focus: B.focus, ask: {
                n: 'Que cấy', q: 'Em sắp dùng que cấy để lấy vi khuẩn từ đĩa giống. Trước khi chạm que vào khuẩn lạc, em làm gì?', o: [
                  { t: 'Hơ đỏ đầu que cấy trên ngọn lửa rồi chờ que nguội', ok: true, good: 'Hơ đỏ để khử trùng que cấy, rồi để nguội mới lấy giống. Lấy giống xong lại hơ que lần nữa trước khi đặt xuống hay lấy chủng khác.' },
                  { t: 'Dùng ngay, vì que cấy trông vẫn sạch', bad: 'Que cấy chưa khử trùng có thể mang vi sinh vật lạ vào đĩa giống và vào vết bôi. Khi đó trên lam không chỉ có chủng em muốn nhuộm.', sub: 'Hơ đỏ đầu que cấy trên ngọn lửa rồi chờ que nguội.' },
                  { t: 'Hơ đỏ đầu que cấy rồi chạm ngay vào khuẩn lạc', bad: 'Que còn nóng làm chết vi khuẩn ở chỗ que chạm vào.', sub: 'Hơ đỏ xong phải chờ que nguội rồi mới lấy giống.' }]
              }
            },
            flame('Kéo que cấy tới ngọn lửa đèn cồn để hơ đỏ đầu que'),
            take(0), smear(0),
            flame('Lấy giống xong: kéo que cấy tới ngọn lửa để hơ đỏ lại trước khi lấy chủng khác'),
            take(1), smear(1), autoFlame,
            { run(next) { env.say('Lam H là lam hỗn hợp: lần lượt lấy cả hai chủng dàn vào cùng một giọt nước'); api.wait(1.1, next); } },
            take(0), smear(2, true), autoFlame, take(1), smear(2), autoFlame,
            { run(next) { B.back(it.que, next); } },
            {
              run(next) {
                env.say('Để ba vết bôi khô tự nhiên trong không khí'); env.hint('Chờ tới khi ba vết bôi khô hẳn');
                tw(api, 2600, e => B.film.forEach(f => { f.setAttribute('fill', `rgba(${Math.round(222 + 10 * e)},${Math.round(222 + 4 * e)},${Math.round(200 + 4 * e)},${(0.45 + 0.2 * e).toFixed(2)})`); f.setAttribute('stroke', `rgba(150,140,80,${(0.55 - 0.25 * e).toFixed(2)})`); }), () => { B.film.forEach(f => f.setAttribute('stroke-dasharray', '3 3')); env.obs('Ba vết bôi', 'Khô thành lớp mỏng, mờ, gần như không thấy bằng mắt thường'); api.wait(0.4, next); });
              }
            },
            {
              focus: B.focus, ask: {
                n: 'Cố định vết bôi', q: 'Ba vết bôi đã khô hẳn. Trước khi nhỏ thuốc nhuộm, em làm gì?', o: [
                  { t: 'Hơ nhanh từng lam 2–3 lượt phía trên ngọn lửa đèn cồn', ok: true, good: 'Hơ nhanh làm vi khuẩn chết và dính chặt vào lam kính, nên vết bôi không trôi mất khi nhuộm và rửa. Việc này gọi là cố định vết bôi.' },
                  { t: 'Nhỏ thuốc nhuộm ngay, không cần hơ', bad: 'Vết bôi chưa được cố định có thể trôi theo nước khi em rửa thuốc nhuộm. Qua bốn lần nhỏ và rửa của phép nhuộm Gram, trên lam có thể không còn tế bào nào.', sub: 'Hơ nhanh từng lam 2–3 lượt phía trên ngọn lửa trước khi nhuộm.' },
                  { t: 'Giữ từng lam thật lâu trong ngọn lửa cho chắc', bad: 'Hơ quá nóng làm tế bào vỡ hoặc biến dạng, em sẽ không còn thấy đúng hình dạng của vi khuẩn.', sub: 'Chỉ hơ nhanh 2–3 lượt: hơ xong, lam chỉ ấm tay.' }]
              }
            },
            {
              drag: it.den, to: B.LAMP, r: 110, snap: B.LAMP, say: 'Kéo đèn cồn tới cạnh khay nhuộm để hơ nhanh từng lam phía trên ngọn lửa', hint: 'Kéo đèn cồn đang sáng thả vào chỗ trống bên phải khay nhuộm', run(next, d) {
                let i = 0; const fx = B.LAMP[0], fy = B.LAMP[1] - 58;
                const one = () => {
                  if (i >= 3) { NL.audio.play('ting'); env.obs('Cố định', 'Hơ nhanh từng lam 3 lượt phía trên ngọn lửa'); B.back(d, next); return; }
                  const S = SL[i], x0 = S.x0, y0 = S.y0, cx = fx - 14, cy = fy;
                  tw(api, 420, e => api.place(S.g, x0 + (cx - x0) * e, y0 + (cy - y0) * e), () => tw(api, 1500, (e, k) => api.place(S.g, cx + Math.sin(k * Math.PI * 6) * 46, cy), () => tw(api, 420, e => api.place(S.g, cx + (x0 - cx) * e, cy + (y0 - cy) * e), () => { B.paint(i, 'rgba(232,226,204,.66)'); i++; one(); })));
                };
                one();
              }
            }
          ], () => env.finish('Ba vết bôi đã khô và được cố định, sẵn sàng để nhuộm'));
        }
      },
      {
        n: 'Nhuộm Gram', short: 'Nhuộm', label: 'Phần 2/4 · Nhuộm', say: 'Kéo lọ tím kết tinh tới khay nhuộm để nhỏ phủ kín ba vết bôi', hint: 'Kéo lọ tím kết tinh đang sáng thả vào phía trên khay nhuộm',
        custom(api, g, env) {
          const B = gramBench(api, g, env, {
            fixed: true, inset: true, shelf: [{ id: 'tim', kind: 'bottle', n: 'Tím|kết tinh', c: '#5A2FA8' }, { id: 'lugol', kind: 'bottle', n: 'Dung dịch|iodine', c: '#8A5A1E' }, { id: 'con', kind: 'bottle', n: 'Cồn|95%', c: 'rgba(225,240,250,.85)' }, { id: 'saf', kind: 'bottle', n: 'Safranin', c: '#D9365E' }, { id: 'nuoc', kind: 'bottle', n: 'Nước cất' }, { id: 'giay', kind: 'blot', n: 'Giấy thấm' }]
          });
          const V = ['rgba(106,62,168,.66)', 'rgba(70,40,120,.5)'], V2 = ['rgba(78,44,130,.74)', 'rgba(50,28,90,.5)'], PALE = ['rgba(232,228,222,.5)', 'rgba(150,140,120,.35)'], PINK = ['rgba(226,110,140,.62)', 'rgba(170,60,90,.45)'];
          const CP = ['#6A3EA8', '#3F2273'], CP2 = ['#4E2C82', '#2C1650'], CN = ['#F3F5F1', '#9AA6B2'], CS = ['#E0527A', '#A32E57'], at = [B.TX + 40, 88];
          let mode = 'ok';
          K.steps(api, env, [
            B.flood('tim', 'rgba(90,47,168,.86)', '#5A2FA8', 'Kéo lọ tím kết tinh tới khay nhuộm để nhỏ phủ kín ba vết bôi'),
            { wait: { total: 60, unit: 'giây', label: 'Tím kết tinh', say: 'Chờ 1 phút cho tím kết tinh ngấm vào tế bào (đang tua nhanh)', at } },
            B.rinse('Kéo lọ nước cất tới rửa nhẹ từng lam cho trôi hết thuốc nhuộm thừa', [V, V, V], () => { B.setCells(CP, CP, 'cả hai chủng|đều màu tím'); env.obs('Sau tím kết tinh', 'Cả ba vết bôi màu tím; tế bào của cả hai chủng đều tím'); }),
            B.flood('lugol', 'rgba(138,90,30,.8)', '#8A5A1E', 'Kéo lọ dung dịch iodine tới khay nhuộm để nhỏ phủ kín ba vết bôi'),
            { wait: { total: 60, unit: 'giây', label: 'Dung dịch iodine', say: 'Chờ 1 phút cho iodine kết hợp với tím kết tinh trong tế bào (đang tua nhanh)', at } },
            B.rinse('Kéo lọ nước cất tới rửa nhẹ từng lam', [V2, V2, V2], () => { B.setCells(CP2, CP2, 'cả hai chủng|đều tím đậm'); env.obs('Sau dung dịch iodine', 'Cả ba vết bôi tím đậm; tế bào của cả hai chủng vẫn tím'); }),
            { info: { k: 'Iodine làm gì?', t: 'Iodine kết hợp với tím kết tinh ngay trong tế bào, tạo thành phức tím kết tinh–iodine lớn hơn phân tử thuốc nhuộm ban đầu. Vì thế iodine được gọi là chất cắn màu.', sub: 'Tới bước này cả hai chủng vẫn cùng một màu tím. Bước tiếp theo mới tạo ra khác biệt.' } },
            {
              focus: B.focus, ask: {
                n: 'Tẩy cồn bao lâu?', q: 'Bước tiếp theo là tẩy màu bằng cồn 95%. Em tẩy thế nào?', o: [
                  { t: 'Nhỏ cồn vài giây, thấy màu tím vừa thôi ra thì rửa nước ngay', ok: true, good: 'Tẩy màu là bước quyết định của phép nhuộm Gram và không bấm giờ chính xác được: nhỏ cồn tới khi màu tím vừa thôi ra (chỉ vài giây) rồi rửa nước ngay để dừng việc tẩy.' },
                  { t: 'Ngâm cồn khoảng 1 phút cho sạch hẳn màu', bad: 'Tẩy quá lâu thì cả vi khuẩn Gram dương cũng mất màu tím. Nhuộm safranin xong, cả hai chủng đều hồng đỏ và em không phân biệt được chúng nữa.', sub: 'Chỉ tẩy vài giây, thấy màu tím vừa thôi ra thì rửa nước ngay.', pic: () => closeUp(gramSpec(env, 'mix', 'over'), 44, 150, 6, 4) },
                  { t: 'Bỏ qua bước tẩy cồn, nhỏ safranin luôn', bad: 'Không tẩy thì vi khuẩn Gram âm vẫn giữ màu tím. Nhuộm xong, cả hai chủng đều tím và em không phân biệt được chúng.', sub: 'Phải tẩy cồn vài giây rồi rửa nước ngay.', pic: () => closeUp(gramSpec(env, 'mix', 'under'), 44, 150, 6, 4) }]
              }
            },
            B.flood('con', 'rgba(196,176,226,.6)', 'rgba(215,230,245,.95)', 'Kéo lọ cồn 95% tới khay nhuộm: nhỏ cồn lên ba vết bôi trong vài giây'),
            {
              run(next) {
                env.say('Cồn chảy qua vết bôi: màu tím đang thôi ra'); env.hint('Bước này chỉ kéo dài vài giây; em theo dõi đồng hồ');
                const ck = K.clock(api, env.F.g, at[0], at[1]), t0 = performance.now(); let fin = false;
                api.loop((dt, now) => { const sec = Math.max(0, Math.min(3, (now - t0) / 1000)); ck.set(`⏱ Tẩy cồn: ${Math.floor(sec)} giây / 3 giây`, 'thời gian thật, không tua nhanh'); if (sec >= 3 && !fin) { fin = true; ck.remove(); next(); return false; } });
              }
            },
            B.rinse('Màu tím vừa thôi ra: kéo lọ nước cất tới rửa ngay cả ba lam', [V, PALE, ['rgba(168,140,200,.5)', 'rgba(110,80,150,.4)']], () => { B.setCells(CP, CN, 'chủng 1 còn tím,|chủng 2 mất màu'); env.obs('Sau khi tẩy cồn', 'Lam 1 còn tím; lam 2 gần như mất màu; lam H tím nhạt'); }),
            { info: { k: 'Vì sao chỉ một chủng mất màu?', t: 'Chủng 2 có một màng ngoài chứa nhiều lipid và chỉ một lớp peptidoglycan mỏng. Cồn hoà tan lipid của màng ngoài, phức tím kết tinh–iodine thoát ra qua lớp thành mỏng nên tế bào mất màu. Chủng 1 có thành peptidoglycan dày, không có màng ngoài: phức bị giữ lại, tế bào vẫn tím.', sub: 'Tế bào đã mất màu thì gần như không thấy được dưới kính. Vì vậy cần thêm một thuốc nhuộm thứ hai.' } },
            B.flood('saf', 'rgba(217,54,94,.8)', '#D9365E', 'Kéo lọ safranin tới khay nhuộm để nhỏ phủ kín ba vết bôi'),
            { wait: { total: 30, unit: 'giây', label: 'Safranin', say: 'Chờ 30 giây cho safranin nhuộm các tế bào đã mất màu (đang tua nhanh)', at } },
            B.rinse('Kéo lọ nước cất tới rửa nhẹ từng lam', [V, PINK, ['rgba(170,92,160,.62)', 'rgba(110,50,110,.45)']], () => { B.setCells(CP, CS, 'chủng 1 tím,|chủng 2 hồng đỏ'); env.obs('Sau safranin', 'Lam 1 tím; lam 2 hồng đỏ; lam H có cả hai màu'); }),
            { drag: B.it.giay, to: [B.TX + 40, B.TY], r: 150, snap: [B.TX + 96, B.TY - 96], say: 'Kéo giấy thấm tới thấm khô nước quanh ba vết bôi', hint: 'Kéo giấy thấm đang sáng thả vào khay nhuộm', run(next, d) { env.move(d, B.TX + 96, B.TY + 4, 380, () => env.move(d, B.TX + 96, B.TY + 104, 380, () => { NL.audio.play('pop'); B.back(d, next); })); } }
          ], () => env.finish('Ba tiêu bản đã nhuộm Gram xong'));
        }
      },
      {
        n: 'Soi ba tiêu bản ở vật kính dầu 100×', short: 'Soi kính', label: 'Phần 3/4 · Soi kính', say: 'Trả lời câu hỏi ở khung bên phải rồi quan sát từng tiêu bản', hint: 'Chọn một cách làm ở khung bên phải',
        custom(api, g, env) {
          const sp = [gramSpec(env, 'pos'), gramSpec(env, 'neg'), gramSpec(env, 'mix')], Z = zoomScene(api, g, env, { spec: sp[0], obj: 100, x: 30, y: 20 }), Bz = Z.B, V = Z.V;
          const NAME = ['Lam 1 · chủng 1', 'Lam 2 · chủng 2', 'Lam H · hỗn hợp'], COL = ['Tím', 'Hồng đỏ', 'Không màu'], SH = ['Hình que', 'Hình cầu', 'Hình xoắn'], GR = ['Gram dương', 'Gram âm'];
          const one = (i, a, fact) => [
            { run(next) { Z.show(sp[i], 100, 30, 20, false); NL.audio.play('drop'); env.say(`${NAME[i]} · vật kính dầu 100×: quan sát khung phóng to rồi điền bảng`); env.hint('Kéo ngay trong khung phóng to để đẩy lam sang chỗ khác; chọn từng ô rồi bấm «Kiểm tra»'); api.wait(0.5, next); } },
            {
              run(next) {
                K.form(api, env, {
                  title: NAME[i] + ' · 100×', head: ['Điều cần ghi', 'Em thấy'], rows: [['Màu của tế bào', { pick: COL, a: a[0] }], ['Hình dạng', { pick: SH, a: 0 }], ['Kết luận', { pick: GR, a: a[1] }]],
                  why: r => ['Em nhìn màu của các tế bào trong khung phóng to.', 'Em nhìn một tế bào trong khung phóng to: nó tròn, dài như que hay xoắn?', 'Vi khuẩn giữ màu tím của tím kết tinh là Gram dương; vi khuẩn mất màu tím rồi bắt màu hồng đỏ của safranin là Gram âm.'][r]
                }, (vals, card) => api.wait(0.7, () => { card.remove(); env.obs(NAME[i], vals.map(v => v[1]).join(' · ')); env.card({ kicker: '🔎 ' + NAME[i], text: fact, btn: 'Tiêu bản tiếp ➜' }, next); }));
              }
            }];
          const tapOne = (tag, ask, n) => ({
            run(next) {
              env.say(`Lam H · Chạm vào ${ask} trong khung phóng to`); env.hint('Chạm vào một tế bào trong khung phóng to; kéo trong khung nếu muốn xem chỗ khác');
              Bz.tapHandler = pt => {
                const h = sp[2].pick(pt.x, pt.y, 11 / Bz.kb());
                if (h && h.k === tag) { V.mark(h.x, h.y, n); NL.audio.play('pop'); Bz.tapHandler = null; env.auto(null); api.wait(0.5, next); }
                else { env.miss(); env.toast(!h ? 'Chưa trúng tế bào nào. Em chạm vào một tế bào hình que nhé.' : tag === 'pos' ? 'Tế bào em vừa chạm có màu hồng đỏ. Em tìm một tế bào màu tím.' : 'Tế bào em vừa chạm có màu tím. Em tìm một tế bào màu hồng đỏ.'); }
              };
              env.auto(() => { const q = sp[2].find(tag, V); if (!q) return false; V.set({ x: q[0] + 4, y: q[1] + 3 }); Bz.tapHandler({ x: q[0], y: q[1] }); return 'label'; });
            }
          });
          K.steps(api, env, [
            {
              ask: {
                n: 'Vật kính dầu', q: 'Vi khuẩn rất nhỏ nên phải soi ở vật kính 100×. Trước khi xoay vật kính 100× vào, em làm gì?', o: [
                  { t: 'Nhỏ một giọt dầu soi lên tiêu bản rồi xoay vật kính 100× vào', ok: true, good: 'Vật kính 100× là vật kính dầu: đầu vật kính phải nhúng trong giọt dầu soi thì ảnh mới rõ.' },
                  { t: 'Xoay vật kính 100× vào luôn, không cần gì thêm', bad: 'Không có dầu soi thì ảnh ở vật kính 100× mờ và không chỉnh nét được.', sub: 'Nhỏ một giọt dầu soi lên tiêu bản trước.' },
                  { t: 'Nhỏ dầu soi rồi tiếp tục soi bằng vật kính 40×', bad: 'Dầu soi chỉ dùng cho vật kính 100×. Dầu dính vào vật kính khác làm ảnh ở vật kính đó mờ và méo.', sub: 'Nhỏ dầu soi rồi xoay vật kính 100× vào.' }]
              }
            },
            { info: { k: 'Ba tiêu bản trên kính', t: 'Mỗi tiêu bản đã được đặt lên bàn kính, nhỏ dầu soi và chỉnh nét ở vật kính 100×. Vòng tròn bên trái là toàn thị trường; khung bên phải vẽ to vùng nằm trong ô nét đứt.', sub: 'Lam 1 và lam 2 là hai mẫu chuẩn. Lam H là mẫu em sẽ tự phân tích dựa vào hai mẫu chuẩn.' } }
          ].concat(one(0, [0, 0], 'Chủng 1, Bacillus subtilis: tế bào hình que, giữ màu tím của tím kết tinh. Đây là vi khuẩn Gram dương. Loài này tạo được nội bào tử; hạt bầu dục sáng trong một số tế bào là hình minh hoạ nội bào tử.'),
            one(1, [1, 1], 'Chủng 2, Escherichia coli: tế bào hình que ngắn, đã mất màu tím khi tẩy cồn và bắt màu hồng đỏ của safranin. Đây là vi khuẩn Gram âm.'),
            [{ run(next) { Z.show(sp[2], 100, 6, 4, false); NL.audio.play('drop'); api.wait(0.5, next); } },
            tapOne('pos', 'một tế bào Gram dương', 'Gram dương'), tapOne('neg', 'một tế bào Gram âm', 'Gram âm'),
            {
              run(next) {
                env.say('Lam H: ghi điều em thấy vào bảng ở khung bên phải'); env.hint('So lam H với lam 1 và lam 2 rồi chọn từng ô');
                K.form(api, env, {
                  title: 'Lam H · hỗn hợp · 100×', head: ['Điều cần ghi', 'Em thấy'], rows: [['Trên lam có', { pick: ['Chỉ tế bào màu tím', 'Chỉ tế bào màu hồng đỏ', 'Cả hai màu'], a: 2 }], ['Que dài, màu tím giống', { pick: ['Lam 1', 'Lam 2'], a: 0 }], ['Que ngắn, hồng đỏ giống', { pick: ['Lam 1', 'Lam 2'], a: 1 }]],
                  why: r => ['Em kéo trong khung phóng to xem vài chỗ: các tế bào cùng một màu hay có hai màu?', 'Em nhớ lại lam 1 và lam 2: lam nào có tế bào que dài màu tím?', 'Em nhớ lại lam 1 và lam 2: lam nào có tế bào que ngắn màu hồng đỏ?'][r]
                }, (vals, card) => api.wait(0.7, () => { card.remove(); env.obs('Lam H · hỗn hợp', 'Có cả tế bào tím (giống lam 1) và tế bào hồng đỏ (giống lam 2)'); next(); }));
              }
            }]), () => { env.concl('Chủng 1 (Bacillus subtilis) là Gram dương, chủng 2 (Escherichia coli) là Gram âm; lam hỗn hợp có cả hai'); env.finish('Em đã soi xong ba tiêu bản'); });
        }
      },
      {
        n: 'Vì sao hai chủng bắt màu khác nhau?', short: 'Giải thích', label: 'Phần 4/4 · Giải thích', say: 'Nhìn lại hai mẫu chuẩn rồi trả lời câu hỏi ở khung bên phải', hint: 'Trả lời câu hỏi ở khung bên phải',
        custom(api, g, env) {
          const sp = gramSpec(env, 'mix'), Z = zoomScene(api, g, env, { spec: sp, obj: 100, x: 6, y: 4 });
          const f1 = {
            q: 'Cả hai chủng đều được nhuộm tím kết tinh rồi iodine như nhau. Bước nào làm chúng khác màu nhau?', a: 1, o: ['Bước rửa nước sau tím kết tinh', 'Bước tẩy bằng cồn', 'Bước hơ cố định vết bôi'],
            whys: ['Sau khi rửa tím kết tinh, em đã thấy cả hai chủng vẫn cùng màu tím.', '', 'Hơ cố định làm từ trước khi nhuộm, và cả ba lam được hơ như nhau.'],
            e: 'Sau tím kết tinh và iodine, cả hai chủng đều tím. Chỉ tới khi tẩy cồn, chủng 2 mới mất màu còn chủng 1 vẫn tím.'
          };
          const f2 = {
            q: 'Vì sao khi tẩy cồn, vi khuẩn Gram dương vẫn giữ được màu tím?', a: 0, o: ['Vì thành peptidoglycan dày giữ phức tím kết tinh–iodine lại', 'Vì chúng có màng ngoài không cho cồn thấm qua', 'Vì chúng đã chết từ lúc hơ cố định'],
            whys: ['', 'Màng ngoài là đặc điểm của vi khuẩn Gram âm; chính màng này bị cồn hoà tan lipid.', 'Cả hai chủng đều chết khi hơ cố định, nhưng chỉ một chủng mất màu.'],
            e: 'Vi khuẩn Gram dương có thành peptidoglycan dày, nhiều lớp, không có màng ngoài. Phức tím kết tinh–iodine bị giữ trong lớp thành dày này nên cồn không rửa trôi được.'
          };
          K.steps(api, env, [
            { run(next) { env.ask(f1, '🧠 Bước quyết định', next); } },
            { run(next) { env.say('Trả lời câu hỏi tiếp theo ở khung bên phải'); env.ask(f2, '🧠 Cấu tạo vỏ tế bào', next); } },
            { info: { k: 'Hai kiểu vỏ tế bào', t: 'Gram dương: thành peptidoglycan dày giữ phức tím kết tinh–iodine, tế bào màu tím. Gram âm: có màng ngoài chứa lipid và lớp peptidoglycan mỏng; cồn làm phức thoát ra, tế bào mất màu rồi bắt màu hồng đỏ của safranin.', sub: 'Vi khuẩn Gram dương đã qua pha sinh trưởng luỹ thừa thì giữ màu tím kém hơn.', pic: WALL_SVG } }
          ], () => { env.concl('Khác biệt về màu là do cấu tạo vỏ tế bào: thành peptidoglycan dày (Gram dương) hay màng ngoài và peptidoglycan mỏng (Gram âm)'); env.finish('Em đã giải thích xong kết quả nhuộm Gram'); });
        }
      }
    ]
  });

  // =====================================================================================================
  // VS12 · ĐẾM TẾ BÀO NẤM MEN BẰNG BUỒNG ĐẾM
  // Nguồn. Phương pháp Yeast-4 của Hiệp hội Hoá học Bia Hoa Kì (ASBC): ô trung tâm 1 mm² chia 25 ô vuông cạnh 0,2 mm (mỗi ô lại chia 16 ô nhỏ), sâu 0,1 mm;
  //   cần ít nhất 75 tế bào trên cả ô trung tâm và không quá khoảng 48 tế bào trong một ô cạnh 0,2 mm; tế bào chạm vạch dưới và vạch trái thì tính, chạm vạch trên và vạch phải thì không;
  //   chồi nhỏ hơn nửa tế bào mẹ tính là một tế bào, từ nửa trở lên tính là hai.
  //   Hướng dẫn của Viện Nghiên cứu Rượu vang Úc (AWRI): trộn 0,9 mL dịch với 0,1 mL xanh methylene, để 10 phút, soi vật kính 40×; tế bào xanh là đã chết, không màu là còn sống;
  //   nên đếm ít nhất 600 tế bào; đếm 5 ô: số đếm ở 5 ô × 5 × 10⁴ × độ pha loãng × 1,11 (1,11 là hệ số của lần trộn thuốc nhuộm).
  //   Trang hemocytometer.org: đếm 5 ô cạnh 0,2 mm (bốn ô góc và ô giữa), mỗi ô 0,000004 mL; nên đếm ít nhất 100 tế bào.
  //   Lần làm thật (một báo cáo thực hành Vi sinh, bài 4; buổi đó không trộn xanh methylene): số tế bào ở 5 ô khi pha loãng 10 lần: 40; 37; 21; 59; 28;
  //   20 lần: 24; 21; 20; 15; 23; 30 lần: 11; 5; 14; 10; 8; 40 lần: 0; 8; 8; 2; 2.
  // Số trên web: số tế bào ở năm ô đếm lấy đúng theo dãy 20 lần của lần làm thật (24; 21; 20; 15; 23). Số tế bào chết ở từng ô (2; 1; 2; 1; 2), vị trí tế bào,
  //   số tế bào nằm trên vạch và số tế bào nảy chồi là SỐ MINH HOẠ. Mật độ và tỉ lệ sống là SỐ TÍNH từ các số đó. Bảng so bốn độ pha loãng ở phần 4 là số đếm thật,
  //   cột mật độ là số tính (trung bình mỗi ô ÷ 4 × 10⁻⁶ mL × độ pha loãng, không nhân 1,11 vì buổi đó không trộn thuốc nhuộm).
  // =====================================================================================================
  const YC = { total: [24, 21, 20, 15, 23], dead: [2, 1, 2, 1, 2], dil: 20, sq: [[0, 0], [4, 0], [2, 2], [0, 4], [4, 4]], name: ['góc trên trái', 'góc trên phải', 'giữa', 'góc dưới trái', 'góc dưới phải'] };
  const YREAL = [[10, [40, 37, 21, 59, 28]], [20, [24, 21, 20, 15, 23]], [30, [11, 5, 14, 10, 8]], [40, [0, 8, 8, 2, 2]]];   // lần làm thật: độ pha loãng, số tế bào ở 5 ô
  // Sinh các tế bào của một ô vuông cạnh 200 µm (gốc toạ độ ở góc trên trái của ô, y hướng xuống). n: số đơn vị được tính; nd: số tế bào chết (minh hoạ).
  // Mỗi phần tử: { x, y, r, dead, bud: 0 | tỉ lệ cỡ chồi so với tế bào mẹ, ba: góc chồi, line: '' | 'in' (chạm vạch dưới/trái: tính) | 'out' (chạm vạch trên/phải: không tính), units }
  function yeastSquare(n, nd, seed, plain) {
    const R = SC.rng(seed), cells = [], ext = c => c.r + (c.bud ? c.r * c.bud * 1.9 : 0), far = c => cells.every(q => Math.hypot(q.x - c.x, q.y - c.y) > ext(q) + ext(c) + 3.2);
    const put = (mk, tries) => { for (let t = 0; t < (tries || 500); t++) { const c = mk(); if (far(c)) { cells.push(c); return c; } } return null; };
    const rr = () => 2.7 + R() * 1.2, nBig = n >= 12 ? 1 : 0, nSmall = n >= 18 ? 3 : n >= 6 ? 2 : 0, nLine = plain || n < 8 ? 0 : 2;
    let left = n;
    for (let i = 0; i < nLine; i++) put(() => (i % 2 ? { x: 200, y: 24 + R() * 150, r: rr(), line: 'out', units: 0 } : { x: 24 + R() * 150, y: 0, r: rr(), line: 'out', units: 0 }));
    for (let i = 0; i < nLine; i++) { if (put(() => (i % 2 ? { x: 0, y: 24 + R() * 150, r: rr(), line: 'in', units: 1 } : { x: 24 + R() * 150, y: 200, r: rr(), line: 'in', units: 1 }))) left--; }
    for (let i = 0; i < nBig && left >= 2; i++) { if (put(() => ({ x: 24 + R() * 152, y: 24 + R() * 152, r: 3.6, bud: 0.64 + R() * 0.14, ba: R() * 6.283, units: 2 }))) left -= 2; }
    for (let i = 0; i < nSmall && left >= 1; i++) { if (put(() => ({ x: 18 + R() * 164, y: 18 + R() * 164, r: rr(), bud: 0.3 + R() * 0.1, ba: R() * 6.283, units: 1 }))) left--; }
    while (left > 0) { if (!put(() => ({ x: 10 + R() * 180, y: 10 + R() * 180, r: rr(), units: 1 }), 1200)) break; left--; }
    const single = cells.filter(c => c.units === 1 && !c.bud && !c.line); for (let i = 0; i < nd && single.length; i++) single.splice(Math.floor(R() * single.length), 1)[0].dead = true;
    return cells;
  }
  const yeastData = env => (env.store.yc = env.store.yc || { sq: YC.total.map((n, i) => yeastSquare(n, YC.dead[i], 301 + i * 17)) });
  // Mẫu soi kính của buồng đếm: ô trung tâm 1 mm² (25 ô cạnh 0,2 mm, mỗi ô 16 ô nhỏ) và tế bào nấm men phủ khắp vùng 3 mm × 3 mm quanh đó.
  // Năm ô đếm dùng đúng các tế bào của yeastData; các ô khác sinh theo cùng cỡ số. Toạ độ của mẫu được xoay 180° sẵn, vì ảnh qua kính quay 180°:
  // nhờ vậy ô «góc trên trái» trong thị trường trùng với ô «góc trên trái» ở cảnh đếm.
  function hemoSpec(env) {
    if (env.store.hemo) return env.store.hemo;
    const Dt = yeastData(env), all = [];
    for (let j = -5; j < 10; j++) for (let i = -5; i < 10; i++) {
      const k = YC.sq.findIndex(q => q[0] === i && q[1] === j);
      const cs = k >= 0 ? Dt.sq[k] : yeastSquare(YC.total[((i + 5) * 3 + (j + 5) * 2) % 5], 1 + ((i + j + 10) % 2), 700 + (i + 5) * 31 + (j + 5) * 57, true);
      cs.forEach(c => all.push({ x: -((i - 2.5) * 200 + c.x), y: -((j - 2.5) * 200 + c.y), r: c.r, dead: c.dead, bud: c.bud, ba: (c.ba || 0) + Math.PI }));
    }
    const S = {
      w: 2600, h: 2600, bg: '#EEF2F3',
      draw(c, v) {
        const k = v.k, lw = w => Math.max(w, 1.15 / k);
        if (50 * k >= 5) {
          c.strokeStyle = 'rgba(40,50,60,.45)'; c.lineWidth = lw(0.9); c.beginPath();
          for (let i = 0; i <= 20; i++) { if (i % 4 === 0) continue; const p = -500 + i * 50; c.moveTo(p, -500); c.lineTo(p, 500); c.moveTo(-500, p); c.lineTo(500, p); }
          c.stroke();
        }
        c.strokeStyle = 'rgba(25,32,40,.88)'; c.lineWidth = lw(2.4); c.beginPath();
        for (let i = 0; i <= 5; i++) { const p = -500 + i * 200; c.moveTo(p, -500); c.lineTo(p, 500); c.moveTo(-500, p); c.lineTo(500, p); }
        c.stroke();
        if (k < 0.1) return;
        const lwc = Math.max(0.45, 0.9 / k);
        all.forEach(q => {
          if (q.x + 9 < v.x0 || q.x - 9 > v.x1 || q.y + 9 < v.y0 || q.y - 9 > v.y1) return;
          const r = Math.max(q.r, 1.2 / k); c.fillStyle = q.dead ? '#4F7FD6' : 'rgba(252,252,242,.96)'; c.strokeStyle = q.dead ? '#28509E' : '#7C8470'; c.lineWidth = lwc;
          c.beginPath(); c.arc(q.x, q.y, r, 0, 6.283); c.fill(); c.stroke();
          if (q.bud && k > 0.45) { const br = q.r * q.bud, d = q.r + br * 0.82; c.beginPath(); c.arc(q.x + Math.cos(q.ba) * d, q.y + Math.sin(q.ba) * d, br, 0, 6.283); c.fill(); c.stroke(); }
        });
      },
      hit() { return null; }, pick() { return null; }, find() { return null; }
    };
    return (env.store.hemo = S);
  }
  // ảnh một ô cạnh 0,2 mm có n tế bào rải ngẫu nhiên (hình minh hoạ cho thẻ «chọn chưa đúng»): trả về chuỗi <img>
  function squarePic(n, seed, cssPx) {
    const px = 300, m = 22, q = px - 2 * m, u = q / 200, cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d'), R = SC.rng(seed);
    c.fillStyle = '#EEF2F3'; c.fillRect(0, 0, px, px); c.strokeStyle = 'rgba(40,50,60,.45)'; c.lineWidth = 1;
    for (let i = 1; i < 4; i++) { const p = m + i * q / 4; c.beginPath(); c.moveTo(p, 0); c.lineTo(p, px); c.moveTo(0, p); c.lineTo(px, p); c.stroke(); }
    c.strokeStyle = '#19202A'; c.lineWidth = 3; [m, m + q].forEach(p => { c.beginPath(); c.moveTo(p, 0); c.lineTo(p, px); c.moveTo(0, p); c.lineTo(px, p); c.stroke(); });
    c.lineWidth = 1.2;
    for (let i = 0; i < n; i++) { const x = m + R() * q, y = m + R() * q, r = (2.7 + R() * 1.2) * u, dead = R() < 0.08; c.fillStyle = dead ? '#4F7FD6' : 'rgba(252,252,242,.96)'; c.strokeStyle = dead ? '#28509E' : '#7C8470'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.stroke(); }
    c.strokeStyle = '#1B2026'; c.lineWidth = 6; c.strokeRect(0, 0, px, px);
    let url = ''; try { url = cv.toDataURL('image/png'); } catch (e) { return ''; }
    return `<img src="${url}" alt="" style="width:${cssPx || 150}px;height:${cssPx || 150}px;display:block;margin:0 auto;border-radius:10px">`;
  }
  // hình buồng đếm nhìn chếch (lam kính dày có hai khoang đếm và rãnh chữ H); dùng trên bàn và làm hình của «lam» kéo lên kính
  function hemoArt(api, d, sc) {
    const e = (t, a) => api.el(t, a, d), k = sc || 1, P = (u, v) => [(u - v * 0.42) * k, v * k];
    const poly = (pts, at) => e('polygon', Object.assign({ points: pts.map(p => P(p[0], p[1]).map(z => +z.toFixed(1)).join(',')).join(' ') }, at));
    e('ellipse', { cx: 4 * k, cy: 44 * k, rx: 120 * k, ry: 9 * k, fill: 'rgba(60,50,30,.14)' });
    poly([[-110, -26], [110, -26], [110, 42], [-110, 42]], { fill: 'rgba(150,190,215,.8)' });
    poly([[-110, -34], [110, -34], [110, 34], [-110, 34]], { fill: 'rgba(226,242,252,.94)', stroke: '#7FA6C4', 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
    poly([[-37, -34], [-30, -34], [-30, 34], [-37, 34]], { fill: 'rgba(120,160,190,.55)' }); poly([[30, -34], [37, -34], [37, 34], [30, 34]], { fill: 'rgba(120,160,190,.55)' });
    poly([[-30, -3.5], [30, -3.5], [30, 3.5], [-30, 3.5]], { fill: 'rgba(120,160,190,.55)' });
    [[-22, -27, 22, -9], [-22, 9, 22, 27]].forEach(q => {
      poly([[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]], { fill: 'rgba(255,255,255,.88)', stroke: 'rgba(90,120,150,.6)', 'stroke-width': 1 });
      for (let i = 1; i < 6; i++) { const u = q[0] + (q[2] - q[0]) * i / 6, a = P(u, q[1]), b = P(u, q[3]); e('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'rgba(60,80,100,.5)', 'stroke-width': 0.7 }); }
      for (let i = 1; i < 3; i++) { const v = q[1] + (q[3] - q[1]) * i / 3, a = P(q[0], v), b = P(q[2], v); e('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'rgba(60,80,100,.5)', 'stroke-width': 0.7 }); }
    });
    return { P };
  }
  function flaskArt(api, g, x, y, col, cap, sc) {
    const k = sc || 1, f = api.g(g, x, y), e = (t, a) => api.el(t, a, f); if (k !== 1) { f._extra = ` scale(${k})`; api.place(f); }
    e('ellipse', { cx: 0, cy: 80, rx: 64, ry: 8, fill: 'rgba(60,50,30,.14)' });
    e('path', { d: 'M-16 -78 L-16 -30 L-56 62 Q-60 78 -44 78 L44 78 Q60 78 56 62 L16 -30 L16 -78 Z', fill: 'rgba(226,240,246,.7)', stroke: '#7FA6C4', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    e('path', { d: 'M-33 10 L33 10 L53 60 Q56 74 44 74 L-44 74 Q-56 74 -53 60 Z', fill: col });
    e('rect', { x: -19, y: -86, width: 38, height: 10, rx: 4, fill: 'rgba(226,240,246,.9)', stroke: '#7FA6C4', 'stroke-width': 2.5 });
    e('line', { x1: -24, y1: 0, x2: -40, y2: 44, stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .55 });
    { const cf = Math.min(fs(16), 18); cap.forEach((t, i) => api.text(g, x, y + 86 * k + cf * 1.05 + i * (cf + 3), t, cf, INK, 800)); }
    return f;
  }
  function tubeArt(api, g, x, y, col, lv, cap, sc) {
    const k = sc || 1, f = api.g(g, x, y), e = (t, a) => api.el(t, a, f); if (k !== 1) { f._extra = ` scale(${k})`; api.place(f); }
    e('path', { d: 'M-17 -70 L-17 52 Q-17 72 0 72 Q17 72 17 52 L17 -70', fill: 'rgba(226,240,246,.6)', stroke: '#7FA6C4', 'stroke-width': 3 });
    const liq = e('path', { d: '', fill: col }), setLv = (v, c) => { const top = 66 - 126 * v; liq.setAttribute('d', v > 0.01 ? `M-14 ${top} L14 ${top} L14 52 Q14 68 0 68 Q-14 68 -14 52 Z` : ''); if (c) liq.setAttribute('fill', c); };
    setLv(lv); e('rect', { x: -21, y: -76, width: 42, height: 8, rx: 4, fill: 'rgba(226,240,246,.9)', stroke: '#7FA6C4', 'stroke-width': 2.5 });
    { const cf = Math.min(fs(16), 18); cap.forEach((t, i) => api.text(g, x, y + 78 * k + cf * 1.05 + i * (cf + 3), t, cf, INK, 800)); }
    return { g: f, setLv };
  }
  // Cảnh đếm: một ô vuông cạnh 0,2 mm vẽ to; học sinh chọn nhóm (sống / chết) rồi chạm từng tế bào. Tế bào đang nảy chồi: chạm một lần là tính một, chạm lần nữa là tính hai.
  // done(res: [{ live, dead }], card)
  function countScene(api, g, env, done) {
    const Dt = yeastData(env), Q = 400, U = Q / 200, X0 = 64, Y0 = 80, MG = 16, ph = env.PH() > 1, GRN = '#2E9E5B', RED = '#D9534F';
    env.title(X0 + Q / 2, 40, 'Đếm tế bào trong năm ô');
    const sqg = api.g(g, X0, Y0), MX = X0 + Q + 112, mm = api.g(g, MX, Y0 + 92), MS = 26, f1 = fs(13);
    api.text(g, MX, Y0 + 8, 'Ô trung tâm 1 mm²', f1, INK, 800);
    const mini = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) mini.push(api.el('rect', { x: (i - 2.5) * MS, y: (j - 2.5) * MS, width: MS, height: MS, fill: '#F6F8FA', stroke: '#5B6B7A', 'stroke-width': 1.4 }, mm));
    const cap = api.text(g, MX, Y0 + 176 + f1 * 0.4, '', f1, '#4A6A8A', 800);
    const lg = api.g(g, MX - 84, Y0 + 176 + f1 * 2.1), row = (i, draw, t, col) => { draw(i * (f1 + 9)); const e = api.text(lg, 20, i * (f1 + 9) + f1 * 0.36, t, f1, col || INK, 700); e.setAttribute('text-anchor', 'start'); };
    row(0, y => api.el('circle', { cx: 6, cy: y, r: 7, fill: 'rgba(252,252,242,.96)', stroke: '#7C8470', 'stroke-width': 2 }, lg), 'không màu: còn sống');
    row(1, y => api.el('circle', { cx: 6, cy: y, r: 7, fill: '#4F7FD6', stroke: '#28509E', 'stroke-width': 2 }, lg), 'màu xanh: đã chết');
    row(2, y => api.el('line', { x1: -2, y1: y, x2: 14, y2: y, stroke: GRN, 'stroke-width': 5 }, lg), 'vạch dưới, trái: tính', GRN);
    row(3, y => api.el('line', { x1: -2, y1: y, x2: 14, y2: y, stroke: RED, 'stroke-width': 5 }, lg), 'vạch trên, phải: không', RED);
    env.formFit = 'form'; env.fit([20, 14, X0 + Q + 226, Y0 + Q + MG + 8], 'form');
    const d = api.panel('', 'data-card hs-tbl bk-form'), CAT = [['Còn sống', GRN], ['Đã chết', '#E8A300']], PW = ph ? 236 : 280;
    d.innerHTML = `<div class="bk-ttl">Bộ đếm</div><div style="display:flex;gap:6px;margin:2px 0 6px">${CAT.map((c, i) => `<button type="button" data-cat="${i}" style="flex:1 1 0;min-width:0;margin:0;box-sizing:border-box;padding:${ph ? '3px 4px' : '5px 6px'};border-radius:10px;border:2.5px solid ${c[1]};background:#fff;font:800 ${ph ? 13 : 14.5}px 'Baloo 2',sans-serif;color:${c[1]};cursor:pointer;white-space:nowrap">${c[0]}: <b data-n="${i}">0</b></button>`).join('')}</div>`
      + `<table style="width:100%"><tr><th>Ô</th><th>Sống</th><th>Chết</th><th>Tổng</th></tr>${YC.name.map((n, i) => `<tr><td>${i + 1}</td><td data-l="${i}">…</td><td data-d="${i}">…</td><td data-t="${i}">…</td></tr>`).join('')}</table><div class="bk-msg"></div><button type="button" class="btn small pop bk-ok"${ph ? ' style="padding:4px 10px"' : ''}>✔ Đếm xong ô này</button>`;
    d.classList.add('hs-glow'); d.style.width = PW + 'px'; d.style.maxWidth = PW + 'px'; d.style.boxSizing = 'border-box';
    requestAnimationFrame(() => { if (d.isConnected) env.refit('form', true); });
    const msg = d.querySelector('.bk-msg'), btns = [...d.querySelectorAll('[data-cat]')], okB = d.querySelector('.bk-ok'), res = [];
    let fi = 0, sel = 0, fails = 0, busy = false, items = [], padEl = null;
    const pickCat = i => { sel = i; btns.forEach((b, k) => { b.style.background = k === i ? CAT[k][1] : '#fff'; b.style.color = k === i ? '#fff' : CAT[k][1]; }); };
    btns.forEach((b, i) => b.addEventListener('click', () => { NL.audio.play('click'); pickCat(i); }));
    const tally = () => { const n = [0, 0]; items.forEach(q => { if (q.tag >= 0) n[q.tag] += q.cnt; }); d.querySelector('[data-n="0"]').textContent = n[0]; d.querySelector('[data-n="1"]').textContent = n[1]; return n; };
    const paint = q => {
      const on = q.tag >= 0, col = on ? CAT[q.tag][1] : '#000';
      q.ring.setAttribute('opacity', on ? 1 : 0); q.ring.setAttribute('stroke', col);
      if (q.ring2) { q.ring2.setAttribute('opacity', on && q.cnt === 2 ? 1 : 0); q.ring2.setAttribute('stroke', col); }
      if (q.num) { q.num.textContent = on ? String(q.cnt) : ''; q.num.setAttribute('fill', col); }
    };
    const draw = () => {
      sqg.innerHTML = ''; items = []; fails = 0; msg.textContent = '';
      mini.forEach((m, k) => { const i = k % 5, j = Math.floor(k / 5), q = YC.sq.findIndex(z => z[0] === i && z[1] === j); m.setAttribute('fill', q === fi ? '#FFD54A' : q >= 0 && q < fi ? '#BFE6C9' : q >= 0 ? '#DCE6EE' : '#F6F8FA'); });
      cap.textContent = `Ô ${fi + 1}/5 · ${YC.name[fi]}`;
      api.el('rect', { x: -MG, y: -MG, width: Q + 2 * MG, height: Q + 2 * MG, fill: '#EEF2F3', stroke: '#B9C4CE', 'stroke-width': 1.5 }, sqg);
      for (let i = 1; i <= 3; i++) { const p = i * Q / 4; api.el('line', { x1: p, y1: -MG, x2: p, y2: Q + MG, stroke: 'rgba(40,50,60,.42)', 'stroke-width': 1.4 }, sqg); api.el('line', { x1: -MG, y1: p, x2: Q + MG, y2: p, stroke: 'rgba(40,50,60,.42)', 'stroke-width': 1.4 }, sqg); }
      // bốn vạch biên của ô: vạch dưới và vạch trái (tính) viền xanh lá, vạch trên và vạch phải (không tính) viền đỏ
      [[0, 0, Q, 0, RED], [Q, 0, Q, Q, RED], [0, Q, Q, Q, GRN], [0, 0, 0, Q, GRN]].forEach(b => { api.el('line', { x1: b[0], y1: b[1], x2: b[2], y2: b[3], stroke: b[4], 'stroke-width': 11, opacity: .5, 'stroke-linecap': 'round' }, sqg); });
      [0, Q].forEach(p => { api.el('line', { x1: p, y1: -MG, x2: p, y2: Q + MG, stroke: '#19202A', 'stroke-width': 3 }, sqg); api.el('line', { x1: -MG, y1: p, x2: Q + MG, y2: p, stroke: '#19202A', 'stroke-width': 3 }, sqg); });
      const cells = Dt.sq[fi], body = (x, y, r, dead) => { const e = api.el('circle', { cx: x * U, cy: y * U, r: r * U, fill: dead ? '#4F7FD6' : 'rgba(252,252,242,.97)', stroke: dead ? '#28509E' : '#7C8470', 'stroke-width': 2 }, sqg); e.style.pointerEvents = 'none'; return e; };
      const ringAt = (x, y, r) => { const e = api.el('circle', { cx: x * U, cy: y * U, r: r * U + 5, fill: 'none', stroke: GRN, 'stroke-width': 3.5, opacity: 0 }, sqg); e.style.pointerEvents = 'none'; return e; };
      cells.forEach(c => {
        const q = { c, tag: -1, cnt: 1, countable: c.line !== 'out' }; body(c.x, c.y, c.r, c.dead); q.ring = ringAt(c.x, c.y, c.r);
        let hx = c.x, hy = c.y, hr = c.r;
        if (c.bud) {
          const br = c.r * c.bud, dd = c.r + br * 0.82, bx = c.x + Math.cos(c.ba) * dd, by = c.y + Math.sin(c.ba) * dd; body(bx, by, br, c.dead); q.ring2 = ringAt(bx, by, br);
          hx = (c.x + bx) / 2; hy = (c.y + by) / 2; hr = (dd + c.r + br) / 2;
          q.num = api.text(sqg, (c.x - Math.cos(c.ba) * (c.r + 7)) * U, (c.y - Math.sin(c.ba) * (c.r + 7)) * U + 5, '', fs(15), GRN, 800); q.num.style.pointerEvents = 'none';
        }
        q.hx = hx; q.hy = hy; q.hr = hr; items.push(q);
      });
      // Vùng chạm: chạm ở đâu trong ô thì tế bào gần chỗ chạm nhất (cách mép tế bào không quá TAP) được chọn, nên ngón tay không cần chạm thật trúng.
      // (q.hit chỉ còn để bộ kiểm thử biết tâm của từng tế bào trên màn hình.)
      items.forEach(q => { q.hit = api.el('circle', { cx: q.hx * U, cy: q.hy * U, r: q.hr * U + 3, fill: 'rgba(0,0,0,0)' }, sqg); q.hit.style.pointerEvents = 'none'; });
      const TAP = 16, pad = api.el('rect', { x: -MG, y: -MG, width: Q + 2 * MG, height: Q + 2 * MG, fill: 'rgba(0,0,0,0)' }, sqg);
      pad.style.pointerEvents = 'auto'; pad.style.cursor = 'pointer'; padEl = pad;
      pad.addEventListener('pointerdown', ev => {
        ev.stopPropagation(); if (busy) return;
        const pt = sqg.ownerSVGElement.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const lp = pt.matrixTransform(sqg.getScreenCTM().inverse());
        let q = null, bd = 1e9; items.forEach(o => { const dd = Math.hypot(lp.x - o.hx * U, lp.y - o.hy * U) - o.hr * U; if (dd < bd) { bd = dd; q = o; } });
        if (!q || bd > TAP) return;
        NL.audio.play('click');
        if (q.tag < 0) { q.tag = sel; q.cnt = 1; } else if (q.c.bud && q.cnt === 1 && q.tag === sel) q.cnt = 2; else { q.tag = -1; q.cnt = 1; }
        paint(q); tally();
      });
      tally();
      env.say(fi ? `Ô ${fi + 1}/5: đếm tiếp như ô trước` : 'Chọn nhóm ở bảng bên phải rồi chạm vào từng tế bào thuộc nhóm đó');
      env.hint('Chạm một tế bào để đếm, chạm lại để bỏ. Tế bào đang nảy chồi: chạm một lần là tính một, chạm lần nữa là tính hai.');
    };
    const flash = list => list.forEach(q => { q.ring.setAttribute('stroke', '#E5534B'); q.ring.setAttribute('opacity', 1); api.wait(1.8, () => paint(q)); });
    okB.addEventListener('click', () => {
      if (busy) return; NL.audio.play('click');
      const out = items.filter(q => !q.countable && q.tag >= 0), miss = items.filter(q => q.countable && q.tag < 0), cat = items.filter(q => q.countable && q.tag >= 0 && q.tag !== (q.c.dead ? 1 : 0)), bud = items.filter(q => q.countable && q.tag >= 0 && q.cnt !== q.c.units);
      const bad = out.length ? out : miss.length ? miss : cat.length ? cat : bud;
      if (bad.length) {
        env.miss(); fails++;
        msg.textContent = out.length ? 'Có tế bào chạm vạch trên hoặc vạch phải đang được tính. Theo quy ước đã chọn, các tế bào này không tính cho ô này.'
          : miss.length ? `Còn ${miss.length} tế bào chưa được đếm. Em xem lại cả các tế bào chạm vạch dưới và vạch trái.`
            : cat.length ? 'Có tế bào bị xếp nhầm nhóm: tế bào bắt màu xanh là đã chết, tế bào không màu là còn sống.'
              : 'Có tế bào nảy chồi tính chưa đúng: chồi nhỏ hơn nửa tế bào mẹ thì tính một, từ nửa trở lên thì tính hai.';
        if (fails >= 2) { msg.textContent += ' Các tế bào cần xem lại đang được viền đỏ.'; flash(bad); }
        return;
      }
      const n = tally(); res.push({ live: n[0], dead: n[1] }); d.querySelector(`[data-l="${fi}"]`).textContent = n[0]; d.querySelector(`[data-d="${fi}"]`).textContent = n[1]; d.querySelector(`[data-t="${fi}"]`).textContent = n[0] + n[1];
      env.obs(`Ô ${fi + 1} (${YC.name[fi]})`, `sống ${n[0]} · chết ${n[1]} · tổng ${n[0] + n[1]}`); NL.audio.play('pop'); busy = true; msg.textContent = '✅ Khớp với mẫu.';
      api.wait(0.9, () => {
        busy = false; fi++;
        if (fi >= 5) { env.auto(null); d.classList.remove('hs-glow'); okB.remove(); btns.forEach(b => { b.disabled = true; }); msg.textContent = '✅ Em đã đếm xong năm ô.'; if (padEl) padEl.style.pointerEvents = 'none'; api.wait(0.8, () => done(res, d)); return; }
        draw();
      });
    });
    pickCat(0); draw();
    NL._count = { items: () => items, ok: okB, pick: pickCat };   // để bộ kiểm thử chạm thật vào từng tế bào
    env.auto(() => { if (busy) return false; items.forEach(q => { q.tag = q.countable ? (q.c.dead ? 1 : 0) : -1; q.cnt = q.countable ? q.c.units : 1; paint(q); }); tally(); okB.click(); return 'count'; });
  }

  D({
    id: 'VS12', code: 'VS 1.2', name: 'Đếm tế bào nấm men', icon: '🍞', grade: 'Sinh học 10 · Vi sinh vật',
    hook: 'Một gói men làm bánh nhỏ xíu chứa bao nhiêu tế bào? Làm sao đếm được thứ nhỏ và nhiều đến vậy?',
    goal: 'Em pha loãng dịch nấm men, nhuộm xanh methylene, nạp dịch vào buồng đếm, đếm tế bào sống và tế bào chết ở năm ô, rồi tự tính mật độ tế bào và tỉ lệ sống.',
    predict: { q: 'Em dự đoán: muốn đếm được tế bào nấm men trong một dịch nuôi đặc, việc đầu tiên phải làm là gì?', o: ['Pha loãng dịch theo một tỉ lệ biết trước', 'Đun sôi dịch cho tế bào to ra', 'Để dịch lắng một ngày rồi mới đếm'], a: 0 },
    truth: 'dịch đặc phải được pha loãng theo tỉ lệ biết trước; đếm ở dịch loãng rồi nhân ngược với độ pha loãng.',
    param: 'Dịch nấm men Saccharomyces cerevisiae · nước cất · xanh methylene · buồng đếm (ô trung tâm 1 mm², sâu 0,1 mm) và lamen · kính hiển vi, vật kính 40×',
    conclusion: 'Buồng đếm cho biết số tế bào trong một thể tích rất nhỏ đã biết trước: mỗi ô cạnh 0,2 mm, sâu 0,1 mm chứa 4 × 10⁻⁶ mL. Từ số tế bào trung bình mỗi ô, nhân ngược với độ pha loãng (kể cả lần trộn thuốc nhuộm) thì ra mật độ của dịch ban đầu. Xanh methylene giúp tách tế bào đã chết (bắt màu xanh) khỏi tế bào còn sống (không màu), nên tính được cả tỉ lệ sống. Đếm được càng nhiều tế bào thì kết quả càng đáng tin.',
    note: 'Cấu tạo buồng đếm, quy ước tế bào chạm vạch và tế bào nảy chồi theo phương pháp Yeast-4 của Hiệp hội Hoá học Bia Hoa Kì (ASBC). Cách nhuộm xanh methylene (0,9 mL dịch với 0,1 mL thuốc nhuộm, 10 phút) và hệ số 1,11 theo hướng dẫn của Viện Nghiên cứu Rượu vang Úc (AWRI). Số tế bào nên đếm: ít nhất 100 (trang hemocytometer.org) hay ít nhất 600 (AWRI). Số tế bào ở năm ô (24; 21; 20; 15; 23) và bảng so bốn độ pha loãng là số đếm thật của một buổi thực hành Vi sinh tại Trường ĐHSP Hà Nội (buổi đó không trộn xanh methylene). Số tế bào chết ở từng ô, vị trí tế bào, tế bào chạm vạch và tế bào nảy chồi là hình minh hoạ. Mật độ và tỉ lệ sống là số tính từ các số trên, không phải số đo của một gói men cụ thể. Các vạch của buồng đếm được vẽ đơn giản hoá: chỉ vẽ ô trung tâm.',
    tests: [
      {
        n: 'Pha loãng và nhuộm xanh methylene', short: 'Pha loãng, nhuộm', label: 'Phần 1/4 · Chuẩn bị', say: 'Trả lời câu hỏi ở khung bên phải', hint: 'Chọn một cách làm ở khung bên phải',
        custom(api, g, env) {
          env.title(330, 44);
          // bình và hai ống nghiệm vẽ to (tỉ lệ Z); buồng đếm nằm bên phải giá ống nghiệm, dưới kệ
          const Z = 1.25, FX = 128, FY = 262, T1X = 296, T2X = 424, TY = 262, HX = 632, HY = 392, HZ = 1.35;
          flaskArt(api, g, FX, FY, 'rgba(214,196,150,.85)', ['Dịch nấm men', 'ban đầu'], Z);
          const T1 = tubeArt(api, g, T1X, TY, 'rgba(170,215,245,.6)', 0.78, ['Ống pha loãng', '(nước cất)'], Z), T2 = tubeArt(api, g, T2X, TY, 'rgba(170,215,245,0)', 0, ['Ống nhuộm'], Z);
          api.el('rect', { x: T1X - 64, y: TY + 50 * Z, width: T2X - T1X + 128, height: 13, rx: 5, fill: '#C99A6B' }, g); api.el('rect', { x: T1X - 64, y: TY - 52 * Z, width: T2X - T1X + 128, height: 10, rx: 4, fill: '#D9B184' }, g);
          const hg = api.g(g, HX, HY); hemoArt(api, hg, HZ); api.text(g, HX, HY + 72 * HZ / 1.35 + fs(16) * 1.1, 'Buồng đếm', fs(16), '#4A6A8A', 800);
          const SH = [{ id: 'hut', kind: 'pipette', n: 'Ống hút' }, { id: 'xanh', kind: 'bottle', n: 'Xanh|methylene', c: '#3D6FD6' }, { id: 'lamen', kind: 'cover', n: 'Lamen' }];
          const boards = shelfBoards(api, g, SH); env.fit([28, 14, 946, 512], 'full');
          const it = shelfItems(api, env, SH), liq = d => d.querySelector('[data-liq]'), back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next), empty = d => { const q = liq(d); if (q) q.setAttribute('fill', 'rgba(0,0,0,0)'); };
          // đầu ống hút nằm ở (−29, +32) so với gốc của ống hút: snap đặt sao cho đầu ống chạm đúng chỗ cần hút hoặc nhả
          const suck = (to, tip, col, say, hint) => ({ drag: it.hut, to, r: 84, snap: [tip[0] + 29, tip[1] - 32], say, hint, run(next, d) { const q = liq(d); if (q) q.setAttribute('fill', col); NL.audio.play('pop'); api.wait(0.45, next); } });
          const mouth = TY - 76 * Z;
          K.steps(api, env, [
            {
              focus: { hide: () => boards.concat(Object.values(it)), box: [28, 26, 806, 512] }, ask: {
                n: 'Độ pha loãng', q: 'Dịch nấm men ban đầu đục và rất đặc. Em chọn cách nào trước khi đưa lên buồng đếm?', o: [
                  { t: 'Pha loãng 20 lần: 1 phần dịch với 19 phần nước cất', ok: true, good: 'Pha loãng theo tỉ lệ biết trước để mỗi ô đếm chỉ còn vài chục tế bào, đếm được từng tế bào. Khi tính, em nhân ngược lại với 20.' },
                  { t: 'Không pha loãng, đưa thẳng dịch ban đầu lên buồng đếm', bad: 'Dịch quá đặc: tế bào nằm chồng lên nhau, mỗi ô có tới vài trăm tế bào nên không đếm nổi. Phương pháp của ASBC chỉ nhận ô có không quá khoảng 48 tế bào.', sub: 'Cần pha loãng dịch theo một tỉ lệ biết trước. (Ảnh là hình minh hoạ.)', pic: () => squarePic(410, 11) },
                  { t: 'Pha loãng 2000 lần cho thật thưa', bad: 'Quá loãng: cả năm ô đếm chỉ còn một vài tế bào, có ô không có tế bào nào. Đếm được quá ít tế bào thì kết quả kém tin cậy: các hướng dẫn khuyên đếm ít nhất 100 tế bào (hemocytometer.org) hoặc 600 tế bào (AWRI).', sub: 'Chọn độ pha loãng để mỗi ô còn vài chục tế bào. (Ảnh là hình minh hoạ.)', pic: () => squarePic(1, 12) }]
              }
            },
            suck([FX, FY + 40], [FX, FY + 50 * Z], 'rgba(204,186,140,.95)', 'Kéo ống hút tới bình dịch nấm men để hút 1 phần dịch', 'Kéo ống hút đang sáng thả vào bình dịch nấm men'),
            { drag: it.hut, to: [T1X, mouth + 24], r: 84, snap: [T1X + 29, mouth - 24], say: 'Kéo ống hút tới ống pha loãng: nhả dịch vào 19 phần nước cất', hint: 'Kéo ống hút thả vào miệng ống pha loãng', run(next, d) { empty(d); A.drop(api, g, T1X, mouth + 12, TY - 24 * Z, 'rgba(204,186,140,.95)', () => { T1.setLv(0.82, 'rgba(206,214,200,.75)'); NL.audio.play('pop'); env.obs('Pha loãng', '1 phần dịch nấm men với 19 phần nước cất: pha loãng 20 lần'); api.wait(0.4, next); }); } },
            suck([T1X, TY], [T1X - 3, TY + 30], 'rgba(206,214,200,.95)', 'Kéo ống hút tới ống pha loãng để hút 0,9 mL dịch đã pha loãng', 'Kéo ống hút đang sáng thả vào ống pha loãng'),
            { drag: it.hut, to: [T2X, mouth + 24], r: 84, snap: [T2X + 29, mouth - 24], say: 'Kéo ống hút tới ống nhuộm: nhả 0,9 mL dịch đã pha loãng vào ống', hint: 'Kéo ống hút thả vào miệng ống nhuộm', run(next, d) { empty(d); A.drop(api, g, T2X, mouth + 12, TY + 50 * Z, 'rgba(206,214,200,.95)', () => { T2.setLv(0.2, 'rgba(206,214,200,.75)'); NL.audio.play('pop'); back(d, next); }); } },
            { drag: it.xanh, to: [T2X, mouth], r: 90, snap: [T2X + 6, mouth - 62], say: 'Kéo lọ xanh methylene tới ống nhuộm: thêm 0,1 mL thuốc nhuộm', hint: 'Kéo lọ xanh methylene đang sáng thả vào phía trên ống nhuộm', run(next, d) { A.drop(api, g, T2X, mouth - 2, TY + 46 * Z, '#2F62C9', () => { T2.setLv(0.23, 'rgba(150,178,222,.8)'); NL.audio.play('pop'); env.obs('Nhuộm', '0,9 mL dịch đã pha loãng với 0,1 mL xanh methylene'); back(d, next); }); } },
            { wait: { total: 600, unit: 'phút', label: 'Nhuộm', say: 'Chờ 10 phút cho xanh methylene ngấm vào tế bào (đang tua nhanh)', at: [578, 236] } },
            { info: { k: 'Xanh methylene cho biết điều gì?', t: 'Sau 10 phút, tế bào đã chết bắt màu xanh, còn tế bào sống vẫn không màu. Nhờ vậy em đếm riêng được hai nhóm.', sub: 'Lần trộn này pha loãng dịch thêm một chút: 9 phần dịch thành 10 phần. Khi tính mật độ phải nhân thêm 10 ÷ 9, tức khoảng 1,11.' } },
            { drag: it.lamen, to: [HX, HY - 6], r: 110, snap: [HX, HY - 12], say: 'Kéo lamen đậy lên buồng đếm trước khi nạp dịch', hint: 'Kéo lamen đang sáng thả lên buồng đếm', run(next, d) { d.style.display = 'none'; const c = HZ / 1.25; api.el('polygon', { points: [[-46, -40], [74, -40], [42, 40], [-78, 40]].map(q => (q[0] * c).toFixed(1) + ',' + (q[1] * c).toFixed(1)).join(' '), fill: 'rgba(190,225,250,.45)', stroke: '#5E93B8', 'stroke-width': 2, 'stroke-linejoin': 'round' }, hg); NL.audio.play('drop'); api.wait(0.4, next); } },
            suck([T2X, TY + 36], [T2X - 3, TY + 66], 'rgba(150,178,222,.95)', 'Kéo ống hút tới ống nhuộm để hút một ít dịch đã nhuộm', 'Kéo ống hút đang sáng thả vào ống nhuộm'),
            {
              drag: it.hut, to: [HX + 72 * HZ / 1.25, HY - 10], r: 100, snap: [HX + 78 * HZ / 1.25 + 29, HY - 28 * HZ / 1.25 - 32], say: 'Kéo ống hút chạm đầu vào mép lamen: dịch tự tràn vào khoang đếm', hint: 'Kéo ống hút thả vào mép phải của lamen trên buồng đếm', run(next, d) {
                const fill = api.el('polygon', { points: '', fill: 'rgba(150,178,222,.6)' }, hg);
                tw(api, 1500, e => { const u1 = 28 - 56 * e, P = (u, v) => [((u - v * 0.42) * HZ).toFixed(1), (v * HZ).toFixed(1)].join(','); fill.setAttribute('points', [P(28, -28), P(u1, -28), P(u1, -8), P(28, -8)].join(' ')); }, () => { empty(d); NL.audio.play('pop'); env.obs('Nạp buồng đếm', 'Đậy lamen trước; chạm đầu ống hút vào mép lamen, dịch tự tràn kín khoang đếm'); back(d, next); });
              }
            }
          ], () => env.finish('Buồng đếm đã có dịch nấm men đã nhuộm'));
        }
      },
      {
        n: 'Tìm lưới đếm dưới kính', short: 'Tìm lưới đếm', label: 'Phần 2/4 · Tìm lưới', say: 'Kéo buồng đếm đặt lên bàn kính', hint: 'Kéo buồng đếm đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const spec = hemoSpec(env), T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4, slideDraw: (a, d) => hemoArt(a, d, 0.62) }), C = T.C, V = T.V;
          V.set({ x: 930, y: -720 });
          K.steps(api, env, [
            T.place('Kéo buồng đếm đặt lên bàn kính, giữa hai kẹp giữ lam'),
            T.focus('Kéo thanh «Ốc chỉnh thô» tới khi các vạch kẻ của buồng đếm hiện rõ'),
            T.center([0, 0], 'Đưa ô trung tâm (vùng có vạch kẻ) vào giữa thị trường', 230),
            T.obj(10), T.focus(),
            formStep(api, env, C, {
              title: 'Ô trung tâm ở vật kính 10×', head: ['Điều cần ghi', 'Em thấy'], rows: [
                ['Ô trung tâm chia thành', { pick: ['9 ô vuông', '16 ô vuông', '25 ô vuông'], a: 2 }],
                ['Mỗi ô đó lại chia thành', { pick: ['4 ô nhỏ', '16 ô nhỏ', '25 ô nhỏ'], a: 1 }]],
              why: r => ['Em đếm số ô vuông viền đậm dọc theo một cạnh của ô trung tâm rồi nhân với chính nó.', 'Em nhìn vào trong một ô viền đậm: mỗi cạnh chia làm mấy phần?'][r]
            }, () => env.obs('Ô trung tâm', '25 ô vuông cạnh 0,2 mm, mỗi ô chia 16 ô nhỏ')),
            T.obj(40), T.focus(),
            T.ask({
              q: 'Ở vật kính 40×, em thấy tế bào nấm men trong ô đếm có màu thế nào?', a: 0, o: ['Phần lớn không màu, một số ít bắt màu xanh', 'Tất cả đều bắt màu xanh đậm', 'Tất cả đều không màu'],
              whys: ['', 'Em nhìn lại thị trường: đa số tế bào có màu xanh hay không màu?', 'Em tìm kĩ trong thị trường: có tế bào nào màu xanh không?'],
              e: 'Tế bào bắt màu xanh methylene là tế bào đã chết; tế bào không màu là tế bào còn sống.'
            }, '🔎 Quan sát', () => env.obs('Tế bào ở vật kính 40×', 'Phần lớn không màu (còn sống), một số ít màu xanh (đã chết); có tế bào đang nảy chồi'))
          ], () => env.finish('Em đã tìm được lưới đếm và thấy rõ tế bào ở vật kính 40×'));
        }
      },
      {
        n: 'Đếm tế bào ở năm ô', short: 'Đếm năm ô', label: 'Phần 3/4 · Đếm', say: 'Trả lời hai câu hỏi về quy ước đếm ở khung bên phải', hint: 'Chọn một phương án ở khung bên phải',
        custom(api, g, env) {
          const q1 = {
            n: 'Tế bào chạm vạch', q: 'Một tế bào nằm đè lên vạch ngăn giữa hai ô. Em tính nó cho ô nào?', o: [
              { t: 'Chọn sẵn hai cạnh kề nhau (vạch dưới và vạch trái) để tính, giữ nguyên cho mọi ô', ok: true, good: 'Tế bào chạm vạch dưới hoặc vạch trái thì tính cho ô đang đếm; chạm vạch trên hoặc vạch phải thì không tính. Giữ một quy ước cho mọi ô thì không tế bào nào bị đếm hai lần hay bị bỏ sót.' },
              { t: 'Tính cho cả hai ô ở hai bên vạch', bad: 'Làm vậy thì một tế bào bị đếm hai lần, số đếm cao hơn thật.', sub: 'Chọn sẵn hai cạnh kề nhau để tính và giữ nguyên cho mọi ô.' },
              { t: 'Bỏ qua mọi tế bào chạm vạch', bad: 'Làm vậy thì mọi tế bào nằm trên vạch đều bị bỏ sót, số đếm thấp hơn thật.', sub: 'Chọn sẵn hai cạnh kề nhau để tính và giữ nguyên cho mọi ô.' }]
          };
          const q2 = {
            n: 'Tế bào đang nảy chồi', q: 'Nấm men sinh sản bằng nảy chồi. Một tế bào đang mang chồi thì tính là một hay hai?', o: [
              { t: 'Chồi nhỏ hơn nửa tế bào mẹ: tính một; từ nửa trở lên: tính hai', ok: true, good: 'Đây là quy ước của phương pháp ASBC. Trong ô đếm, em chạm tế bào nảy chồi một lần để tính là một, chạm lần nữa để tính là hai.' },
              { t: 'Luôn tính là hai, dù chồi lớn hay nhỏ', bad: 'Chồi vừa nhú chưa phải là một tế bào riêng; tính tất cả là hai thì số đếm cao hơn thật.', sub: 'Chồi nhỏ hơn nửa tế bào mẹ thì tính chung với tế bào mẹ là một.' },
              { t: 'Luôn tính là một, dù chồi đã to gần bằng tế bào mẹ', bad: 'Chồi đã lớn sắp tách thành một tế bào riêng; luôn tính là một thì số đếm thấp hơn thật.', sub: 'Chồi từ nửa tế bào mẹ trở lên thì tính là hai.' }]
          };
          // hình minh hoạ cho hai câu hỏi (vẽ to ở bên trái bảng chọn); hỏi xong thì xoá đi và dựng cảnh đếm
          const tt = env.title(330, 44, 'Hai quy ước trước khi đếm'), ill = api.g(g, 0, 0), lf = Math.min(fs(16), 19);
          const cell = (p, x, y, r, dead) => api.el('circle', { cx: x, cy: y, r, fill: dead ? '#4F7FD6' : 'rgba(252,252,242,.97)', stroke: dead ? '#28509E' : '#7C8470', 'stroke-width': 2.5 }, p);
          const A1 = api.g(ill, 330, 236);
          api.el('rect', { x: -200, y: -120, width: 400, height: 240, fill: '#EEF2F3', stroke: '#B9C4CE', 'stroke-width': 1.5 }, A1);
          [-100, 100].forEach(x => api.el('line', { x1: x, y1: -120, x2: x, y2: 120, stroke: 'rgba(40,50,60,.42)', 'stroke-width': 1.4 }, A1)); api.el('line', { x1: -200, y1: 10, x2: 200, y2: 10, stroke: 'rgba(40,50,60,.42)', 'stroke-width': 1.4 }, A1);
          api.el('line', { x1: 0, y1: -120, x2: 0, y2: 120, stroke: '#19202A', 'stroke-width': 3.4 }, A1); api.el('line', { x1: -200, y1: -96, x2: 200, y2: -96, stroke: '#19202A', 'stroke-width': 3.4 }, A1); api.el('line', { x1: -200, y1: 100, x2: 200, y2: 100, stroke: '#19202A', 'stroke-width': 3.4 }, A1);
          cell(A1, -118, -40, 13); cell(A1, -52, 52, 12); cell(A1, 88, -52, 13); cell(A1, 136, 44, 12, true); cell(A1, 0, -8, 15);
          api.el('circle', { cx: 0, cy: -8, r: 25, fill: 'none', stroke: '#E8A300', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, A1);
          api.text(A1, -100, 120 + lf * 1.3, 'ô bên trái', lf, '#4A6A8A', 800); api.text(A1, 100, 120 + lf * 1.3, 'ô bên phải', lf, '#4A6A8A', 800);
          api.text(A1, 0, 120 + lf * 2.7, 'Tế bào trong vòng nét đứt nằm trên vạch ngăn', lf, INK, 800);
          const A2 = api.g(ill, 330, 236); A2.style.display = 'none';
          api.el('rect', { x: -200, y: -120, width: 400, height: 240, fill: '#EEF2F3', stroke: '#B9C4CE', 'stroke-width': 1.5 }, A2);
          cell(A2, -112, -6, 44); cell(A2, -112 + 44 + 12, -6 - 18, 14); cell(A2, 92, -6, 44); cell(A2, 92 + 44 + 26, -6 - 14, 30);
          api.text(A2, -100, 120 + lf * 1.3, 'chồi nhỏ', lf, '#4A6A8A', 800); api.text(A2, 106, 120 + lf * 1.3, 'chồi lớn', lf, '#4A6A8A', 800);
          api.text(A2, 0, 120 + lf * 2.7, 'Hai tế bào nấm men đang nảy chồi (hình minh hoạ)', lf, INK, 800);
          env.fit([110, 14, 550, 236 + 120 + lf * 3.2], 'panel');
          K.steps(api, env, [
            { focus: {}, ask: q1 },
            { run(next) { A1.style.display = 'none'; A2.style.display = ''; next(); } },
            { focus: {}, ask: q2 },
            {
              run() {
                ill.remove(); tt.remove();
                countScene(api, g, env, res => {
                  env.store.ycRes = res; const L = res.reduce((a, r) => a + r.live, 0), Dd = res.reduce((a, r) => a + r.dead, 0);
                  env.obs('Tổng năm ô', `sống ${L} · chết ${Dd} · tổng ${L + Dd}`); env.finish('Em đã đếm xong năm ô');
                });
              }
            }
          ]);
        }
      },
      {
        n: 'Tính mật độ và tỉ lệ sống', short: 'Tính', label: 'Phần 4/4 · Tính', say: 'Dùng số em vừa đếm để tính: điền bảng ở khung bên phải', hint: 'Điền từng ô rồi bấm «Kiểm tra»',
        custom(api, g, env) {
          const res = env.store.ycRes || YC.total.map((n, i) => ({ live: n - YC.dead[i], dead: YC.dead[i] })), tot = res.map(r => r.live + r.dead), S = tot.reduce((a, b) => a + b, 0), L = res.reduce((a, r) => a + r.live, 0);
          const mean = S / 5, dens = mean / 4e-6 * YC.dil * 10 / 9, via = L / S * 100, X0 = 44, W = 612, f1 = fs(14.5), LH = f1 + 11; let y = 84;
          env.title(X0 + W / 2, 44);
          const box = api.el('rect', { x: X0 - 18, y: y - LH, width: W + 36, height: 10, rx: 14, fill: '#FFFFFF', stroke: '#C5D2DC', 'stroke-width': 2 }, g);
          const row = (a, b, bold, dx) => { const t1 = api.text(g, X0 + (dx || 0), y, a, bold ? fs(15.5) : f1, bold ? '#1F4E79' : INK, bold ? 800 : 700); t1.setAttribute('text-anchor', 'start'); if (b) { const t2 = api.text(g, X0 + W, y, b, f1, '#B3541E', 800); t2.setAttribute('text-anchor', 'end'); } y += LH; };
          row('Số liệu của em', '', true);
          row('Tổng số tế bào ở từng ô', tot.join(' · ')); row('Số tế bào còn sống ở từng ô', res.map(r => r.live).join(' · '));
          row('Thể tích một ô (0,2 × 0,2 × 0,1 mm)', '4 × 10⁻⁶ mL'); row('Độ pha loãng trước khi nhuộm', `${YC.dil} lần`); row('Hệ số của lần trộn thuốc nhuộm', '10 ÷ 9 ≈ 1,11');
          y += 6; row('Công thức', '', true);
          row('Trung bình mỗi ô = tổng năm ô ÷ 5'); row('Mật độ = trung bình mỗi ô ÷ thể tích một ô'); row('× độ pha loãng × 1,11', '', false, f1 * 4.4); row('Tỉ lệ sống = số tế bào sống ÷ tổng số × 100%');
          y += 6; row('Ví dụ thay số', '', true); row('Trung bình 10 tế bào mỗi ô, pha loãng 20 lần:'); row('10 ÷ (4 × 10⁻⁶) × 20 × 1,11 = 55,5 triệu tế bào/mL');
          box.setAttribute('height', y - LH * 0.55 - (84 - LH));
          env.formFit = 'form'; env.fit([14, 14, X0 + W + 30, y + 6], 'form');
          const realTable = () => {
            const td = 'padding:3px 6px;border-bottom:1px solid #D7E0E8;white-space:nowrap';
            return `<div style="width:100%;overflow-x:auto"><table style="border-collapse:collapse;margin:0 auto;font-size:13.5px"><tr><th style="${td}">Pha loãng</th><th style="${td}">Số tế bào ở 5 ô</th><th style="${td}">Tổng</th><th style="${td}">Mật độ tính ngược</th></tr>`
              + YREAL.map(r => { const s = r[1].reduce((a, b) => a + b, 0), dn = s / 5 / 4e-6 * r[0] / 1e6; return `<tr><td style="${td}">${r[0]} lần</td><td style="${td}">${r[1].join('; ')}</td><td style="${td};font-weight:800">${s}</td><td style="${td};font-weight:800">${vn(Math.round(dn * 10) / 10)} triệu/mL</td></tr>`; }).join('') + '</table></div>';
          };
          K.steps(api, env, [
            {
              run(next) {
                K.form(api, env, {
                  title: 'Em tự tính', head: ['Đại lượng', 'Em ghi'], rows: [
                    ['Tổng năm ô', { num: S, tol: 0.01, w: 64 }], ['Trung bình mỗi ô', { num: Math.round(mean * 10) / 10, tol: 0.06, w: 64 }],
                    ['Mật độ (triệu tế bào/mL)', { num: Math.round(dens / 1e5) / 10, tol: 0.6, w: 64 }], ['Tỉ lệ sống (%)', { num: Math.round(via * 10) / 10, tol: 0.6, w: 64 }]],
                  why: r => [`Em cộng năm số ở dòng đầu: ${tot.join(' + ')}.`, 'Trung bình mỗi ô = tổng năm ô ÷ 5.', `Mật độ = trung bình mỗi ô ÷ (4 × 10⁻⁶) × ${YC.dil} × 1,11, rồi chia cho 1 000 000 để đổi ra triệu tế bào/mL.`, `Tỉ lệ sống = ${L} ÷ ${S} × 100.`][r]
                }, (vals, card) => api.wait(0.8, () => { card.remove(); env.calc('Mật độ dịch nấm men ban đầu', `${vn(mean, 1)} ÷ (4 × 10⁻⁶) × ${YC.dil} × 1,11 ≈ ${vn(Math.round(dens / 1e5) / 10)} triệu tế bào/mL`); env.calc('Tỉ lệ tế bào sống', `${L} ÷ ${S} × 100 ≈ ${vn(Math.round(via * 10) / 10)}%`); next(); }));
              }
            },
            {
              run(next) {
                env.say('Trả lời câu hỏi ở khung bên phải');
                env.ask({
                  q: 'Nếu quên nhân với độ pha loãng thì mật độ em tính ra sẽ thế nào so với dịch ban đầu?', a: 1, o: ['Cao hơn thật 20 lần', 'Thấp hơn thật khoảng 20 lần', 'Không đổi, vì buồng đếm đã tính sẵn'],
                  whys: ['Dịch trên buồng đếm loãng hơn dịch ban đầu, nên số đếm được ứng với mật độ thấp hơn.', '', 'Buồng đếm chỉ cho biết mật độ của đúng dịch nằm trên nó, tức dịch đã pha loãng.'],
                  e: 'Số đếm trên buồng đếm là của dịch đã pha loãng 20 lần (và thêm lần trộn thuốc nhuộm). Phải nhân ngược lại mới ra mật độ của dịch ban đầu.'
                }, '🧠 Độ pha loãng', next);
              }
            },
            { info: { k: 'Quan sát thật của một buổi thực hành', t: 'Một nhóm sinh viên pha cùng một dịch nấm men ở bốn độ pha loãng, mỗi lần đếm 5 ô (buổi đó không trộn xanh methylene nên không nhân 1,11). Bốn lần cho bốn kết quả khác nhau:', sub: 'Cột cuối là số tính: trung bình mỗi ô ÷ (4 × 10⁻⁶ mL) × độ pha loãng.', pic: realTable } },
            {
              run(next) {
                env.say('Dựa vào bảng số liệu thật vừa xem, trả lời câu hỏi ở khung bên phải');
                env.ask({
                  q: 'Trong bốn lần đếm của buổi thực hành đó, hai lần nào đáng tin hơn?', a: 0, o: ['Pha loãng 10 lần và 20 lần: đếm được 185 và 103 tế bào', 'Pha loãng 30 lần và 40 lần: dịch loãng nên dễ đếm', 'Cả bốn lần đáng tin như nhau'],
                  whys: ['', 'Dễ đếm chưa chắc là đáng tin: hai lần này chỉ đếm được 48 và 20 tế bào.', 'Bốn kết quả chênh nhau hơn hai lần (40 đến 103 triệu tế bào/mL), nên không thể đáng tin như nhau.'],
                  e: 'Đếm được càng ít tế bào thì sai lệch ngẫu nhiên càng lớn. Các hướng dẫn khuyên đếm ít nhất 100 tế bào (hemocytometer.org) hoặc 600 tế bào (AWRI). Ngược lại, ô quá dày cũng khó đếm: ở độ pha loãng 10 lần có ô tới 59 tế bào, vượt mức khoảng 48 tế bào mỗi ô của phương pháp ASBC.'
                }, '🧠 Độ tin cậy', () => env.card({ kicker: '🔢 Từ vài chục tế bào tới hàng trăm triệu', text: `Em chỉ đếm ${S} tế bào trong năm ô, tức trong 0,00002 mL dịch đã pha loãng. Nhân ngược với độ pha loãng, một mililit dịch ban đầu chứa khoảng ${vn(Math.round(dens / 1e6))} triệu tế bào.`, sub: 'Con số này tính từ số đếm của một buổi thực hành, không phải số đo của một gói men cụ thể.', btn: 'Đã hiểu ➜' }, next));
              }
            }
          ], () => { env.concl(`Mật độ dịch ban đầu khoảng ${vn(Math.round(dens / 1e6))} triệu tế bào/mL; tỉ lệ sống khoảng ${vn(Math.round(via * 10) / 10)}%`); env.finish('Em đã tính xong mật độ và tỉ lệ sống'); });
        }
      }
    ]
  });

  // =====================================================================================================
  // VS13 · QUAN SÁT NẤM MỐC TRÊN BÁNH MÌ
  // Nguồn.
  //   Cấu tạo mốc bánh mì Rhizopus (giáo trình mở «Inanimate Life», Milne): sợi nấm không có vách ngăn, nhiều nhân; cuống mang túi bào tử mọc thẳng đứng, đầu cuống là túi bào tử
  //     hình cầu chứa rất nhiều bào tử, túi nứt ra để phát tán bào tử; rễ giả cắm vào cơ chất; sợi bò lan ngang, chỗ bám xuống thì mọc rễ giả và cuống mới; nấm tiết enzyme ra ngoài
  //     rồi hấp thụ chất đã phân giải.
  //   Số đo của Rhizopus stolonifer: cuống dài tới 3,5 mm, rộng 20–34 µm; túi bào tử đen, đường kính 40–350 µm; bào tử 4–11 µm (trang Ephytia của INRAE).
  //     Wikipedia tiếng Anh (dẫn Onions và cs. 1981): cuống dài tới 2,5 mm, rộng khoảng 20 µm; nhiệt độ tối ưu 25–30 °C.
  //   Độ ẩm (bài tập nghiên cứu của sinh viên, Đại học British Columbia, môn Biology 342, năm học 2020–2021, tác giả ghi «Gurleen, L.»): bánh mì hữu cơ, mỗi nhóm 3 mẫu, rảy nước lên hai mặt,
  //     bọc kín từng mẫu, để chỗ tối và mát (không ghi nhiệt độ), theo dõi 9 ngày. Độ phủ mốc (%) của ba mẫu: nhóm không thêm nước: ngày 8: 0; 2; 0, ngày 9: 0; 9; 0.
  //     Nhóm 5 mL: ngày 8: 2; 0; 0, ngày 9: 4; 9; 0. Nhóm 10 mL: ngày 6: 33; 0; 6, ngày 7: 47; 0; 12, ngày 8: 53; 0; 19, ngày 9: 100; 0; 29. Trước ngày 6 mọi mẫu đều 0.
  //   Nhiệt độ (Alpers và cs. 2021, Foods 10(1): 76, doi:10.3390/foods10010076): bánh mì lúa mì trong túi nhựa ở 21,9 °C thấy mốc từ ngày 4–5; cùng loại bánh trong túi nhựa
  //     ở tủ lạnh 8,2 °C không thấy mốc suốt 10 ngày (độ ẩm trong hai túi xấp xỉ nhau, khoảng 90%); mốc gặp chủ yếu ở thí nghiệm đó là Penicillium; để tủ lạnh làm bánh nhanh cứng hơn.
  //   Tờ thông tin «Molds on Food: Are They Dangerous?» (USDA, bản sửa tháng 8/2013): mốc gồm các sợi rễ ăn sâu vào thức ăn, cuống mọc lên trên và bào tử ở đầu cuống; bào tử khô bay
  //     theo không khí; mốc ưa ấm và ẩm nhưng vẫn mọc được ở nhiệt độ tủ lạnh; bánh mì đã mốc thì bỏ cả, vì bánh xốp nên mốc có thể đã ăn sâu dưới bề mặt.
  //   Sách mở «Hands On Microbiology» (Raymond 2022), bài «Mold growth on bread and fruit»: bánh không có chất bảo quản; túi kín; thêm 1 thìa cà phê nước hoặc không; theo dõi mỗi ngày
  //     trong 14 ngày, ghi ngày đầu tiên thấy mốc; ba loại mốc hay gặp trong nhà: Rhizopus (trắng), Aspergillus (đen), Penicillium (xanh lục); không mở túi bánh đã mốc, buộc kín rồi bỏ.
  // Số trên web: độ phủ mốc vẽ trên hộp 1 và hộp 2 là TRUNG BÌNH ba mẫu của nhóm không thêm nước và nhóm 10 mL ở bài của Đại học British Columbia (số tính từ số đo):
  //     ngày 6: 0% và 13%; ngày 8: 1% và 24%; ngày 9: 3% và 43%. Hộp 3 không có mốc trong 9 ngày, theo Alpers và cs. 2021. Hình đám mốc, hình qua kính lúp và mẫu soi kính là HÌNH MINH HOẠ.
  // =====================================================================================================
  const MOLD = { days: [0, 4, 6, 8, 9], dry: [0, 0, 0, 1, 3], wet: [0, 0, 13, 24, 43], cold: [0, 0, 0, 0, 0] };
  const MOLD_REAL = [['Không thêm nước', ['0 · 0 · 0', '0 · 0 · 0', '0 · 2 · 0', '0 · 9 · 0']], ['Rảy 5 mL nước', ['0 · 0 · 0', '0 · 0 · 0', '2 · 0 · 0', '4 · 9 · 0']], ['Rảy 10 mL nước', ['33 · 0 · 6', '47 · 0 · 12', '53 · 0 · 19', '100 · 0 · 29']]];
  // ---------- mẫu soi kính: sợi mốc Rhizopus trong giọt nước (hình minh hoạ, kích thước nằm trong khoảng của nguồn) ----------
  function moldSpec(env) {
    if (env.store.mold) return env.store.mold;
    const R = SC.rng(77), TAU = Math.PI * 2, hy = [], rz = [], st = [], sp = [], spo = [];
    // đường lượn: từ (x0, y0), hướng a, dài L, rộng w
    const wav = (x0, y0, a, L, w, bend, wob) => { const n = Math.max(4, Math.round(L / 45)), p = [[x0, y0]]; let x = x0, y = y0, d = a; for (let i = 0; i < n; i++) { d += bend / n + (R() - 0.5) * wob; x += Math.cos(d) * L / n; y += Math.sin(d) * L / n; p.push([x, y]); } return { p, w, end: [x, y], a: d }; };
    const plant = (x, y, up, stalks, burst) => {
      // rễ giả: chùm sợi ngắn, phân nhánh, mọc về phía ngược với cuống
      for (let i = 0; i < 6; i++) { const a = up + Math.PI + (i - 2.5) * 0.3 + (R() - 0.5) * 0.14, q = wav(x, y, a, 130 + R() * 120, 9, (R() - 0.5) * 0.6, 0.3); rz.push(q); if (i % 2 === 0) { const m = q.p[Math.floor(q.p.length / 2)]; rz.push(wav(m[0], m[1], a + (R() < 0.5 ? 0.6 : -0.6), 60 + R() * 50, 6, 0, 0.3)); } }
      stalks.forEach((s, i) => { const q = wav(x, y, up + s[0], s[1], 26, s[2] || 0, 0.02); st.push(q); sp.push({ x: q.end[0] + Math.cos(q.a) * s[3] * 0.82, y: q.end[1] + Math.sin(q.a) * s[3] * 0.82, r: s[3], a: q.a, burst: burst === i }); });
    };
    plant(0, 430, -Math.PI / 2, [[-0.3, 1000, 0.1, 112], [0.02, 1120, -0.06, 126], [0.33, 900, -0.12, 104]], 0);
    plant(-1350, 250, -1.9, [[-0.16, 980, 0.1, 118], [0.26, 820, 0.04, 96]], -1);
    plant(1320, 560, -1.2, [[-0.24, 860, -0.06, 100], [0.12, 1060, 0.1, 122]], -1);
    plant(-420, 1560, 1.35, [[0.1, 760, 0.06, 92]], -1);
    // sợi bò nối các cụm, và các sợi nấm khác đan quanh
    hy.push({ p: [[-1080, -170], [-860, -300], [-640, -390], [-470, -398]], w: 18 }, { p: [[-1350, 250], [-1060, 520], [-700, 610], [-330, 560], [0, 430]], w: 18 }, { p: [[0, 430], [330, 640], [700, 720], [1040, 670], [1320, 560]], w: 18 }, { p: [[0, 430], [-120, 800], [-300, 1180], [-420, 1560]], w: 18 });
    for (let i = 0; i < 16; i++) hy.push(wav(-2000 + R() * 4000, -1500 + R() * 3000, R() * TAU, 900 + R() * 1300, 11 + R() * 4, (R() - 0.5) * 1.6, 0.16));
    // bào tử quanh túi đã nứt, và vài bào tử rơi rải rác
    sp.filter(s => s.burst).forEach(s => { for (let i = 0; i < 230; i++) { const a = R() * TAU, d = s.r * 0.55 + Math.pow(R(), 0.8) * s.r * 1.75; spo.push({ x: s.x + Math.cos(a) * d, y: s.y + Math.sin(a) * d, rx: 3.6 + R() * 1.6, ry: 2.8 + R() * 1.1, a: R() * TAU, near: s }); } });
    for (let i = 0; i < 90; i++) spo.push({ x: -1900 + R() * 3800, y: -1400 + R() * 2800, rx: 3.6 + R() * 1.6, ry: 2.8 + R() * 1.1, a: R() * TAU });
    const line = (c, q) => { c.beginPath(); q.p.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
    const tube = (c, q, k, edge, fill) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = edge; c.lineWidth = Math.max(q.w, 1.6 / k); line(c, q); c.stroke(); if (q.w * k > 2.6) { c.strokeStyle = fill; c.lineWidth = q.w - Math.max(2.4, 1.3 / k); line(c, q); c.stroke(); } };
    const dseg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
    const dpoly = (x, y, list) => { let bd = 1e9; list.forEach(q => { for (let i = 1; i < q.p.length; i++) { const d = dseg(x, y, q.p[i - 1], q.p[i]) - q.w / 2; if (d < bd) bd = d; } }); return bd; };
    const dist = { spor: (x, y) => Math.min(...sp.map(s => Math.hypot(x - s.x, y - s.y) - (s.burst ? s.r * 0.5 : s.r))), spore: (x, y) => { let bd = 1e9; spo.forEach(s => { const d = Math.hypot(x - s.x, y - s.y) - 4; if (d < bd) bd = d; }); return bd; }, rhiz: (x, y) => dpoly(x, y, rz), stalk: (x, y) => dpoly(x, y, st), hypha: (x, y) => dpoly(x, y, hy) };
    const ORDER = ['spor', 'spore', 'rhiz', 'stalk', 'hypha'], tolOf = V => 7 / Math.max(0.05, V && V.size ? V.size / V.fov() : 0.21);
    const mid = q => q.p[Math.floor(q.p.length / 2)];
    const S = {
      w: 4200, h: 3400, bg: '#F1F3EA', st: { hy, rz, st, sp, spo },
      draw(c, v) {
        const k = v.k;
        hy.forEach(q => tube(c, q, k, 'rgba(112,122,100,.6)', 'rgba(236,241,226,.95)'));
        rz.forEach(q => tube(c, q, k, 'rgba(110,80,44,.85)', 'rgba(176,140,96,.9)'));
        st.forEach(q => tube(c, q, k, 'rgba(96,74,40,.9)', 'rgba(198,176,134,.95)'));
        sp.forEach(s => {
          if (s.burst) {
            // túi đã nứt: còn lại trụ giữa (phần phình ở đầu cuống) và vành rách; bào tử tung ra xung quanh
            c.fillStyle = 'rgba(206,188,150,.96)'; c.strokeStyle = 'rgba(96,74,40,.9)'; c.lineWidth = Math.max(3, 1.2 / k); c.beginPath(); c.arc(s.x - Math.cos(s.a) * s.r * 0.3, s.y - Math.sin(s.a) * s.r * 0.3, s.r * 0.5, 0, TAU); c.fill(); c.stroke();
            c.strokeStyle = 'rgba(60,46,30,.7)'; c.lineWidth = Math.max(3, 1.2 / k); c.beginPath(); c.arc(s.x - Math.cos(s.a) * s.r * 0.3, s.y - Math.sin(s.a) * s.r * 0.3, s.r * 0.66, s.a + 2.1, s.a + 4.2); c.stroke();
          } else {
            const gr = c.createRadialGradient(s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.1, s.x, s.y, s.r); gr.addColorStop(0, '#5A4636'); gr.addColorStop(0.6, '#2A211A'); gr.addColorStop(1, '#14100D');
            c.fillStyle = gr; c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill();
            if (k > 0.5) { c.fillStyle = 'rgba(150,130,104,.28)'; const Q = SC.rng(Math.round(s.x * 7 + s.y)); for (let i = 0; i < 70; i++) { const a = Q() * TAU, d = Math.sqrt(Q()) * s.r * 0.9; c.beginPath(); c.ellipse(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 4.2, 3.2, Q() * TAU, 0, TAU); c.fill(); } }
          }
        });
        if (k > 0.16) {
          c.fillStyle = 'rgba(92,74,54,.92)'; c.strokeStyle = 'rgba(40,30,20,.9)'; c.lineWidth = Math.max(0.5, 0.7 / k);
          spo.forEach(s => { if (s.x + 6 < v.x0 || s.x - 6 > v.x1 || s.y + 6 < v.y0 || s.y - 6 > v.y1) return; const m = Math.max(1, 1.1 / (k * s.ry)); c.beginPath(); c.ellipse(s.x, s.y, s.rx * m, s.ry * m, s.a, 0, TAU); c.fill(); if (k > 0.6) c.stroke(); });
        }
      },
      hit(x, y, V) { const tol = tolOf(V); for (const kk of ORDER) { if (dist[kk](x, y) <= tol) return { k: kk, x, y }; } return null; },
      test(kk, x, y, V) { return dist[kk](x, y) <= tolOf(V); },
      // một điểm của cấu trúc kk nằm gần tâm thị trường nhất (cho bộ kiểm tự động và bàn tay gợi ý)
      find(kk, V) {
        const cx = V ? V.S.x : 0, cy = V ? V.S.y : 0, lim = V ? V.fov() * 0.42 : 800, tol = tolOf(V);
        const cand = kk === 'spor' ? sp.filter(s => !s.burst).map(s => [s.x, s.y]) : kk === 'spore' ? spo.map(s => [s.x, s.y]) : (kk === 'rhiz' ? rz : kk === 'stalk' ? st : hy).reduce((a, q) => a.concat(q.p.slice(1, -1), [mid(q)]), []);
        let best = null, bd = 1e9;
        cand.forEach(p => { const d = Math.hypot(p[0] - cx, p[1] - cy); if (d > lim || d >= bd) return; const h = S.hit(p[0], p[1], V); if (h && h.k === kk) { bd = d; best = p; } });
        void tol; return best;
      }
    };
    return (env.store.mold = S);
  }
  // ---------- lát bánh mì nhìn từ trên xuống, có đám mốc lớn dần theo độ phủ ----------
  function breadSlice(api, parent, x, y, sc, seed, wet) {
    const g = api.g(parent, x, y); if (sc && sc !== 1) { g._extra = ` scale(${sc})`; api.place(g); }
    const R = SC.rng(seed), e = (t, a, p) => api.el(t, a, p || g);
    e('path', { d: 'M-46 44 L-46 -10 Q-56 -16 -52 -30 Q-44 -50 0 -50 Q44 -50 52 -30 Q56 -16 46 -10 L46 44 Q46 50 40 50 L-40 50 Q-46 50 -46 44 Z', fill: wet ? '#EAD6A6' : '#F3E3BF', stroke: '#B97F3F', 'stroke-width': 5, 'stroke-linejoin': 'round' });
    for (let i = 0; i < 26; i++) e('ellipse', { cx: -36 + R() * 72, cy: -36 + R() * 76, rx: 1.4 + R() * 2.4, ry: 1 + R() * 1.6, fill: wet ? 'rgba(190,160,100,.55)' : 'rgba(214,190,140,.6)' });
    const mg = api.g(g, 0, 0), blobs = [];
    const POS = [[-14, 8], [20, -16], [-26, -22], [12, 26], [30, 12], [-6, -34], [-32, 30], [2, 2], [34, -34]];
    POS.forEach((p, i) => {
      const b = api.g(mg, p[0], p[1]); b.style.display = 'none';
      const halo = e('circle', { cx: 0, cy: 0, r: 1, fill: 'rgba(252,252,248,.55)' }, b), core = e('circle', { cx: 0, cy: 0, r: 1, fill: 'rgba(250,250,246,.95)', stroke: 'rgba(200,200,190,.8)', 'stroke-width': 0.8, 'stroke-dasharray': '1.5 1.2' }, b), dots = [];
      for (let j = 0; j < 14; j++) { const a = R() * 6.283, d = Math.sqrt(R()) * 0.8; dots.push([e('circle', { cx: 0, cy: 0, r: 0.9, fill: '#1B1712' }, b), Math.cos(a) * d, Math.sin(a) * d, 0.25 + R() * 0.7]); }
      blobs.push({ b, halo, core, dots, i });
    });
    // f: độ phủ mốc (0…1) của lát bánh
    const set = f => {
      const A = 8600, n = f <= 0 ? 0 : Math.min(POS.length, Math.max(1, Math.ceil(f * 20))), r = n ? Math.sqrt(f * A / (n * Math.PI)) : 0;
      blobs.forEach(q => { const on = q.i < n; q.b.style.display = on ? '' : 'none'; if (!on) return; q.halo.setAttribute('r', r * 1.25); q.core.setAttribute('r', r); q.dots.forEach(dd => { dd[0].setAttribute('cx', dd[1] * r); dd[0].setAttribute('cy', dd[2] * r); dd[0].style.display = r * dd[3] > 3.4 ? '' : 'none'; }); });
      g._f = f;
    };
    set(0);
    return { g, set, get f() { return g._f || 0; } };
  }
  // hình qua kính lúp (đặt trong một vòng tròn): mặt bánh phóng to, có hoặc chưa có đám mốc; level 0 chưa có mốc, 1 đốm nhỏ, 2 đám lớn
  function loupeArt(api, parent, r, level, wet, seed) {
    parent.innerHTML = '';
    const R = SC.rng(seed), e = (t, a) => api.el(t, a, parent), uid = 'lp' + Math.round(Math.random() * 1e9);
    const defs = e('defs', {}), cp = api.el('clipPath', { id: uid }, defs); api.el('circle', { cx: 0, cy: 0, r: r - 3 }, cp);
    const g = api.g(parent, 0, 0); g.setAttribute('clip-path', `url(#${uid})`);
    api.el('rect', { x: -r, y: -r, width: 2 * r, height: 2 * r, fill: wet ? '#EAD6A6' : '#F3E3BF' }, g);
    for (let i = 0; i < 34; i++) api.el('ellipse', { cx: -r + R() * 2 * r, cy: -r + R() * 2 * r, rx: 4 + R() * 9, ry: 3 + R() * 6, fill: wet ? 'rgba(190,160,100,.5)' : 'rgba(214,190,140,.55)' }, g);
    if (level > 0) {
      const n = level === 1 ? 16 : 60, spread = level === 1 ? r * 0.36 : r * 0.92, cx = level === 1 ? r * 0.1 : 0, cy = level === 1 ? -r * 0.05 : 0;
      for (let i = 0; i < n * 2; i++) { const a = R() * 6.283, L = spread * (0.5 + R() * 0.7), x0 = cx + (R() - 0.5) * spread * 0.8, y0 = cy + (R() - 0.5) * spread * 0.8; api.el('path', { d: `M${x0.toFixed(1)} ${y0.toFixed(1)} q${(Math.cos(a + 0.5) * L * 0.5).toFixed(1)} ${(Math.sin(a + 0.5) * L * 0.5).toFixed(1)} ${(Math.cos(a) * L).toFixed(1)} ${(Math.sin(a) * L).toFixed(1)}`, fill: 'none', stroke: 'rgba(252,252,250,.9)', 'stroke-width': 1.3 }, g); }
      for (let i = 0; i < n; i++) { const x0 = cx + (R() - 0.5) * spread * 1.5, y0 = cy + (R() - 0.5) * spread * 1.5, h = 9 + R() * 12, old = R() < (level === 1 ? 0.45 : 0.75); api.el('line', { x1: x0, y1: y0, x2: x0 + 2, y2: y0 - h, stroke: 'rgba(236,236,228,.95)', 'stroke-width': 1.1 }, g); api.el('circle', { cx: x0 + 2, cy: y0 - h, r: 2.6 + R() * 1.6, fill: old ? '#1B1712' : '#F7F7F2', stroke: old ? '#000' : '#BDBDB0', 'stroke-width': 0.6 }, g); }
    }
    e('circle', { cx: 0, cy: 0, r: r - 2, fill: 'none', stroke: '#3B4652', 'stroke-width': 5 }); e('path', { d: `M${(-r * 0.55).toFixed(1)} ${(-r * 0.62).toFixed(1)} Q${(-r * 0.1).toFixed(1)} ${(-r * 0.92).toFixed(1)} ${(r * 0.4).toFixed(1)} ${(-r * 0.74).toFixed(1)}`, fill: 'none', stroke: 'rgba(255,255,255,.75)', 'stroke-width': 4, 'stroke-linecap': 'round' });
  }
  const magnifier = (api, d) => { api.el('line', { x1: -10, y1: 12, x2: -30, y2: 34, stroke: '#5B4632', 'stroke-width': 8, 'stroke-linecap': 'round' }, d); api.el('circle', { cx: 6, cy: -6, r: 21, fill: 'rgba(210,235,250,.45)', stroke: '#3B4652', 'stroke-width': 5 }, d); api.el('path', { d: 'M-6 -16 Q4 -24 16 -18', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 }, d); };
  const moldLevel = f => (f <= 0 ? 0 : f < 0.2 ? 1 : 2);
  const MOLD_PICK = ['Chưa thấy mốc', 'Đốm mốc nhỏ', 'Mốc phủ gần nửa lát bánh'];

  D({
    id: 'VS13', code: 'VS 1.3', name: 'Quan sát nấm mốc', icon: '🍄', grade: 'Sinh học 10 · Vi sinh vật',
    hook: 'Lát bánh mì quên trong túi vài ngày mọc đầy «lông» trắng rồi lấm tấm đen. Lớp lông ấy cấu tạo thế nào và chấm đen là gì?',
    goal: 'Em bố trí ba hộp bánh mì khác nhau về độ ẩm và nhiệt độ, theo dõi 9 ngày, rồi lấy một ít sợi mốc làm tiêu bản, soi ở vật kính 10× và 40× để gọi tên từng phần của nấm mốc.',
    predict: { q: 'Em dự đoán: sau vài ngày, lát bánh mì ở hộp nào sẽ mốc trước?', o: ['Hộp 2: rảy nước, để ở nhiệt độ phòng', 'Hộp 1: không thêm nước, để ở nhiệt độ phòng', 'Hộp 3: rảy nước, để trong tủ lạnh'], a: 0 },
    truth: 'lát bánh được rảy nước và để ở nhiệt độ phòng mốc trước; lát không thêm nước mốc muộn và ít hơn; lát để tủ lạnh chưa thấy mốc trong 9 ngày.',
    param: 'Ba lát bánh mì không có chất bảo quản, ba hộp kín · nước · tủ lạnh · kính lúp · lam kính, lamen, kim mũi mác, nước cất · kính hiển vi, vật kính 4×, 10×, 40×',
    conclusion: 'Nấm mốc cần ẩm và ưa ấm: lát bánh mì ẩm để ở nhiệt độ phòng mốc trước, lát không thêm nước mốc muộn hơn, lát để tủ lạnh mốc chậm hơn nhiều. Lớp «lông» trắng là các sợi nấm; chấm đen là túi bào tử nằm ở đầu các cuống, mỗi túi chứa rất nhiều bào tử. Bào tử khô bay theo không khí, rơi xuống chỗ có thức ăn và đủ ẩm thì mọc thành đám mốc mới. Rễ giả bám vào bánh, sợi nấm tiết enzyme ra ngoài rồi hấp thụ chất đã phân giải.',
    note: 'Độ phủ mốc ở hộp 1 và hộp 2 là trung bình ba mẫu của nhóm không thêm nước và nhóm rảy 10 mL nước trong một bài tập nghiên cứu của sinh viên Đại học British Columbia (năm học 2020–2021; bánh để chỗ tối và mát, không ghi nhiệt độ). Hộp 3 theo Alpers và cộng sự (2021, tạp chí Foods): bánh mì trong túi nhựa ở tủ lạnh 8,2 °C không thấy mốc suốt 10 ngày, còn ở 21,9 °C thấy mốc từ ngày 4–5; hai nguồn ghi ngày đầu tiên thấy mốc khác nhau (ngày 6 và ngày 4–5) vì khác loại bánh và điều kiện. Mốc gặp chủ yếu trong thí nghiệm của Alpers là Penicillium. Cấu tạo mốc Rhizopus theo giáo trình mở «Inanimate Life»; kích thước cuống, túi bào tử và bào tử nằm trong khoảng của trang Ephytia (INRAE). Hình đám mốc trên lát bánh, hình qua kính lúp và mẫu soi kính là hình minh hoạ. Khi làm thật: không ngửi, không mở hộp bánh đã mốc ở nhà; lấy mẫu trong phòng thí nghiệm theo hướng dẫn của giáo viên.',
    tests: [
      {
        n: 'Ba hộp bánh mì trong 9 ngày', short: 'Ba hộp bánh mì', label: 'Phần 1/4 · Ba hộp', say: 'Trả lời câu hỏi ở khung bên phải', hint: 'Chọn một cách làm ở khung bên phải',
        custom(api, g, env) {
          env.title(330, 44);
          // ba hộp vẽ to (tỉ lệ BS); hộp đứng trên mặt bàn (mép trên ở TB) hoặc trên giá giữa của tủ lạnh; tên hộp nằm dưới mặt bàn
          const BS = 1.2, BX = [350, 540, 730], TB = 396, BY = TB - 62 * BS, FR = [124, 372 - 62 * BS], LR = 70;
          api.el('rect', { x: 18, y: 96, width: 212, height: 404, rx: 14, fill: '#DCE6EE', stroke: '#8CA3B6', 'stroke-width': 3 }, g);
          api.el('rect', { x: 32, y: 110, width: 184, height: 70, rx: 8, fill: '#EEF4F8', stroke: '#B5C6D4', 'stroke-width': 1.5 }, g);
          api.el('rect', { x: 32, y: 192, width: 184, height: 250, rx: 8, fill: '#F7FBFD', stroke: '#B5C6D4', 'stroke-width': 1.5 }, g);
          api.el('rect', { x: 32, y: 454, width: 184, height: 34, rx: 8, fill: '#EEF4F8', stroke: '#B5C6D4', 'stroke-width': 1.5 }, g);
          api.el('line', { x1: 38, y1: 372, x2: 210, y2: 372, stroke: '#9FB2C2', 'stroke-width': 3 }, g);
          api.text(g, 124, 156, '❄', 30, '#6FA8D6', 800); api.text(g, 124, 86, 'Tủ lạnh', fs(16), '#4A6A8A', 800);
          // mặt bàn: nửa trái (hộp 1, hộp 2) và nửa phải (chỗ của hộp 3 trước khi vào tủ lạnh); lúc hiện bảng ghi thì ẩn nửa phải cùng kệ
          api.el('rect', { x: 250, y: TB, width: 396, height: 12, rx: 5, fill: '#C99A6B' }, g);
          const tbR = api.el('rect', { x: 640, y: TB, width: 190, height: 12, rx: 5, fill: '#C99A6B' }, g);
          const cf1 = Math.min(fs(14), 16), cf2 = Math.min(fs(12.5), 14), CY1 = 62 + 20 / BS + cf1 * 0.85, CY2 = CY1 + cf2 + 3;   // trên điện thoại chữ không phóng quá mức này để tên ba hộp không đè lên nhau
          api.text(g, 445, BY + (CY2 + 8) * BS + fs(15.5), 'Mặt bàn ở nhiệt độ phòng', fs(15.5), '#4A6A8A', 800);
          const dayT = api.text(g, 330, 44 + fs(20) + 8, 'Ngày 0', fs(20), '#B3541E', 800);
          const lens = api.g(g, 0, 0); lens.style.display = 'none';
          const shB = [api.el('rect', { x: 846, y: 135, width: 104, height: 9, rx: 4, fill: '#C99A6B' }, g), api.el('rect', { x: 846, y: 290, width: 104, height: 9, rx: 4, fill: '#C99A6B' }, g)];
          env.fit([10, 14, 962, 506], 'full');
          // ba hộp: mỗi hộp là một đồ vật (hộp 3 sẽ được kéo vào tủ lạnh)
          const box = BX.map((x, i) => {
            let sl; const d = env.item(x, BY, e => {
              api.el('rect', { x: -70, y: -62, width: 140, height: 124, rx: 12, fill: 'rgba(226,240,248,.5)', stroke: '#7FA6C4', 'stroke-width': 3 }, e);
              sl = breadSlice(api, e, 0, 2, 1, 40 + i * 7, false);
              api.el('rect', { x: -74, y: -70, width: 148, height: 14, rx: 6, fill: 'rgba(160,200,225,.8)', stroke: '#7FA6C4', 'stroke-width': 2 }, e);
              api.el('path', { d: 'M-58 -50 Q-30 -58 0 -54', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .7 }, e);
              api.text(e, 0, CY1, ['Hộp 1', 'Hộp 2', 'Hộp 3'][i], cf1, INK, 800);
            }, BS);
            d._sl = sl; d._sub = api.text(d, 0, CY2, i ? 'chưa rảy nước' : 'không thêm nước', cf2, '#6B7C8C', 700); return d;
          });
          const bottle = env.item(898, 81, e => K.art.bottle(api, e, 'Nước', 'rgba(150,210,245,.75)'), 1.3); bottle._rest = [898, 81];
          const lup = env.item(898, 246, e => { magnifier(api, e); K.art.cap(api, e, 'Kính lúp', 56); }, 1.1); lup._rest = [898, 246];
          capsOnShelf(api, env, [bottle, lup]);
          const back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next);
          const shelf = () => shB.concat([bottle, lup]);
          const state = { day: 0 }, setDay = (k) => { box[0]._sl.set(k.dry / 100); box[1]._sl.set(k.wet / 100); box[2]._sl.set(0); };
          const at = i => ({ dry: MOLD.dry[i], wet: MOLD.wet[i] });
          const wet = i => ({
            drag: bottle, to: [box[i]._hx, box[i]._hy - 50], r: 100, snap: [box[i]._hx + 6, box[i]._hy - 140], say: `Kéo lọ nước tới hộp ${i + 1}: rảy 10 mL nước lên lát bánh`, hint: `Kéo lọ nước đang sáng thả vào phía trên hộp ${i + 1}`, run(next, d) {
              let n = 0; const one = () => { if (n >= 5) { NL.audio.play('pop'); box[i]._sub.textContent = 'đã rảy 10 mL nước'; back(d, next); return; } const dx = -30 + n * 15; n++; A.drop(api, box[i], dx, -84, -10 + (n % 2) * 14, 'rgba(120,190,240,.9)', one); }; one();
            }
          });
          const look = (i, say) => ({
            drag: lup, to: [box[i]._hx, box[i]._hy], r: 100, snap: [box[i]._hx + 40, box[i]._hy + 34], say, hint: `Kéo kính lúp đang sáng thả vào hộp ${i + 1}`, run(next, d) {
              const f = box[i]._sl.f, cx = box[i]._hx, cy = box[i]._hy - 70 * BS - 6 - LR; lens.style.display = ''; api.place(lens, cx, cy); loupeArt(api, lens, LR, moldLevel(f), i > 0, 300 + i * 11 + state.day); NL.audio.play('pop');
              api.wait(2.4, () => { lens.style.display = 'none'; back(d, next); });
            }
          });
          const lapse = (i0, i1) => ({ wait: { total: (MOLD.days[i1] - MOLD.days[i0]) * 86400, unit: 'ngày', label: `Từ ngày ${MOLD.days[i0]} tới ngày ${MOLD.days[i1]}`, say: `Chờ tới ngày ${MOLD.days[i1]} (đang tua nhanh)`, at: [445, 168], ms: 3600, tick(k) { const a = at(i0), b = at(i1); setDay({ dry: a.dry + (b.dry - a.dry) * k, wet: a.wet + (b.wet - a.wet) * k }); dayT.textContent = 'Ngày ' + Math.round(MOLD.days[i0] + (MOLD.days[i1] - MOLD.days[i0]) * k); if (k >= 1) state.day = MOLD.days[i1]; } } });
          // bảng ghi: lúc bảng hiện, cảnh thu về tủ lạnh và hai hộp trên bàn (ẩn kệ và nửa bàn trống) để ba lát bánh vẫn to
          const record = (i, a) => ({
            run(next) {
              env.say(`Ngày ${MOLD.days[i]}: so ba lát bánh rồi ghi vào bảng ở khung bên phải`); env.hint('Nhìn từng lát bánh: đã có đám mốc trắng chưa, nhỏ hay lớn? Chọn từng ô rồi bấm «Kiểm tra»');
              const un = zoomBox(env, [10, 56, 650, 506], shelf().concat([tbR]));
              K.form(api, env, { title: `Ngày ${MOLD.days[i]}`, head: ['Hộp', 'Em thấy'], rows: [['Hộp 1', { pick: MOLD_PICK, a: a[0] }], ['Hộp 2', { pick: MOLD_PICK, a: a[1] }], ['Hộp 3 (tủ lạnh)', { pick: MOLD_PICK, a: a[2] }]], why: r => ['Em nhìn lát bánh ở hộp 1: đã có đám mốc trắng nào chưa, nhỏ hay lớn?', 'Em nhìn lát bánh ở hộp 2: đã có đám mốc trắng nào chưa, nhỏ hay lớn?', 'Em nhìn lát bánh ở hộp 3 trong tủ lạnh: đã có đám mốc nào chưa?'][r] },
                (vals, card) => api.wait(0.7, () => { card.remove(); env.obs(`Ngày ${MOLD.days[i]}`, vals.map((v, k) => `hộp ${k + 1}: ${String(v[1]).toLowerCase()}`).join(' · ')); un(); api.wait(0.4, next); }));
            }
          });
          const realTable = () => {
            const td = 'padding:3px 6px;border-bottom:1px solid #D7E0E8;white-space:nowrap';
            return `<div style="width:100%;overflow-x:auto"><table style="border-collapse:collapse;margin:0 auto;font-size:13px"><tr><th style="${td}">Nhóm (3 mẫu)</th><th style="${td}">Ngày 6</th><th style="${td}">Ngày 7</th><th style="${td}">Ngày 8</th><th style="${td}">Ngày 9</th></tr>`
              + MOLD_REAL.map(r => `<tr><td style="${td};font-weight:800">${r[0]}</td>${r[1].map(c => `<td style="${td}">${c}</td>`).join('')}</tr>`).join('') + '</table></div>';
          };
          K.steps(api, env, [
            { info: { k: 'Ba hộp, hai câu hỏi', t: 'Ba lát bánh mì cắt từ cùng một ổ bánh không có chất bảo quản, đặt vào ba hộp giống nhau. Hộp 1 và hộp 2 để so sánh «có thêm nước hay không». Hộp 2 và hộp 3 để so sánh «nhiệt độ phòng hay tủ lạnh».', sub: 'Bánh có chất bảo quản thì mốc khó mọc, nên thí nghiệm này dùng bánh không có chất bảo quản.' } },
            wet(1),
            {
              focus: { hide: shelf, box: [10, 30, 836, 506] }, ask: {
                n: 'Hộp 3', q: 'Hộp 3 sẽ để trong tủ lạnh để so với hộp 2. Lát bánh của hộp 3 có rảy nước không?', o: [
                  { t: 'Có: rảy 10 mL nước như hộp 2', ok: true, good: 'Hộp 2 và hộp 3 chỉ nên khác nhau ở một điều là nhiệt độ. Khi đó nếu kết quả khác nhau, em biết chắc nguyên nhân là nhiệt độ.' },
                  { t: 'Không: để khô như hộp 1', bad: 'Khi đó hộp 3 khác hộp 2 ở cả hai điều: nước và nhiệt độ. Nếu hộp 3 không mốc, em không biết là do lạnh hay do thiếu nước.', sub: 'Hai hộp đem so với nhau chỉ nên khác nhau ở một điều.' },
                  { t: 'Rảy thật nhiều nước, gấp mấy lần hộp 2', bad: 'Khi đó hộp 3 khác hộp 2 ở cả lượng nước lẫn nhiệt độ, nên không so sánh được.', sub: 'Rảy đúng lượng nước như hộp 2.' }]
              }
            },
            wet(2),
            { drag: box[2], to: FR, r: 110, snap: FR, say: 'Kéo hộp 3 vào tủ lạnh', hint: 'Kéo hộp 3 đang sáng thả vào ngăn giữa của tủ lạnh', run(next, d) { NL.audio.play('drop'); d._sub.textContent = 'rảy nước, để tủ lạnh'; box[0]._sub.textContent = 'không thêm nước'; box[1]._sub.textContent = 'rảy 10 mL nước'; env.obs('Bố trí', 'Hộp 1: không thêm nước, nhiệt độ phòng · Hộp 2: rảy 10 mL nước, nhiệt độ phòng · Hộp 3: rảy 10 mL nước, tủ lạnh'); api.wait(0.5, next); } },
            lapse(0, 1), record(1, [0, 0, 0]),
            lapse(1, 2), look(1, 'Ngày 6: kéo kính lúp tới hộp 2 để nhìn kĩ mặt lát bánh'), record(2, [0, 1, 0]),
            lapse(2, 3), lapse(3, 4), look(0, 'Ngày 9: kéo kính lúp tới hộp 1 để tìm đốm mốc đầu tiên'), look(1, 'Kéo kính lúp tới hộp 2 để xem đám mốc đã lớn'), record(4, [1, 2, 0]),
            { info: { k: 'Quan sát thật của một bài tập nghiên cứu', t: 'Độ phủ mốc em vừa thấy ở hộp 1 và hộp 2 là trung bình của ba mẫu trong một bài tập nghiên cứu của sinh viên Đại học British Columbia. Bảng dưới là độ phủ mốc (%) của từng mẫu; trước ngày 6 mọi mẫu đều chưa có mốc.', sub: 'Ba mẫu cùng nhóm cho kết quả rất khác nhau: có mẫu rảy 10 mL nước vẫn chưa mốc. Mỗi nhóm chỉ có 3 mẫu, nên chính tác giả cũng ghi rằng cần lặp lại với nhiều mẫu hơn.', pic: realTable } },
            { info: { k: 'Còn hộp 3 trong tủ lạnh?', t: 'Theo một nghiên cứu về cách bảo quản bánh mì (Alpers và cộng sự, 2021): bánh mì trong túi nhựa ở khoảng 22 °C thấy mốc từ ngày 4–5, còn cùng loại bánh trong tủ lạnh 8,2 °C không thấy mốc suốt 10 ngày, dù độ ẩm trong hai túi gần như nhau.', sub: 'Theo tờ thông tin của USDA, phần lớn nấm mốc ưa ấm nhưng vẫn mọc được ở nhiệt độ tủ lạnh: lạnh chỉ làm mốc mọc chậm. Nghiên cứu trên cũng ghi nhận bánh để tủ lạnh nhanh cứng hơn.' } }
          ], () => { env.concl('Lát bánh ẩm ở nhiệt độ phòng mốc trước (từ ngày 6); lát không thêm nước mốc muộn và ít; lát ẩm trong tủ lạnh chưa mốc sau 9 ngày'); env.finish('Em đã theo dõi xong ba hộp bánh mì'); });
        }
      },
      {
        n: 'Làm tiêu bản sợi mốc', short: 'Làm tiêu bản', label: 'Phần 2/4 · Tiêu bản', say: 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước', hint: 'Kéo lọ nước cất đang sáng thả vào phía trên lam kính',
        custom(api, g, env) {
          const SRC = [150, 218]; let srcSl;
          const P = prepScene(api, g, env, {
            shelf: [{ id: 'nuoc', kind: 'bottle', n: 'Nước cất' }, { id: 'kim', kind: 'needle', n: 'Kim|mũi mác' }, { id: 'lamen', kind: 'cover', n: 'Lamen' }],
            source(a, gg) { a.el('ellipse', { cx: SRC[0] + 4, cy: SRC[1] + 86, rx: 104, ry: 10, fill: 'rgba(60,50,30,.14)' }, gg); a.el('ellipse', { cx: SRC[0], cy: SRC[1] + 4, rx: 112, ry: 92, fill: '#F4F6F8', stroke: '#B9C4CE', 'stroke-width': 3 }, gg); srcSl = breadSlice(a, gg, SRC[0], SRC[1], 1.5, 54, true); srcSl.set(0.43); a.text(gg, SRC[0], SRC[1] + 118, 'Lát bánh của hộp 2, ngày 9', fs(14.5), '#4A6A8A', 800); }
          });
          const S = P.S, c = P.c, tip = d => { const t = api.g(d, 30, -32); for (let i = 0; i < 7; i++) api.el('path', { d: `M0 0 q${(-6 + i * 2)} ${-5 - i} ${-9 + i * 3} ${-12 - (i % 3) * 3}`, fill: 'none', stroke: '#F4F4EE', 'stroke-width': 1.3 }, t); [[-6, -12], [2, -15], [7, -10]].forEach(q => api.el('circle', { cx: q[0], cy: q[1], r: 1.7, fill: '#1B1712' }, t)); return t; };
          let tuft = null; capsOnShelf(api, env, Object.values(P.it));
          K.steps(api, env, [
            P.drop('nuoc', 'rgba(150,210,245,.55)', 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước'),
            {
              focus: { hide: () => boardsOf(g).concat(Object.values(P.it)), box: [28, 26, 660, 524] }, ask: {
                n: 'Lấy mẫu mốc', q: 'Em dùng kim mũi mác lấy mốc từ lát bánh. Lấy thế nào để soi được rõ?', o: [
                  { t: 'Lấy thật nhẹ một ít sợi ở rìa đám mốc', ok: true, good: 'Lấy ít thì các sợi nằm rời nhau, thấy rõ từng phần. Lấy nhẹ tay thì túi bào tử còn nguyên trên đầu cuống.' },
                  { t: 'Gạt mạnh lấy cả một mảng mốc dày', bad: 'Lấy nhiều thì các sợi chồng lên nhau thành một khối tối, túi bào tử vỡ hết, không còn thấy phần nào ra phần nào.', sub: 'Chỉ lấy một ít sợi, thật nhẹ tay.' },
                  { t: 'Cạy một miếng bánh có mốc đặt lên lam', bad: 'Miếng bánh dày che hết ánh sáng của kính hiển vi, và lamen không đậy phẳng được.', sub: 'Chỉ lấy vài sợi mốc, không lấy bánh.' }]
              }
            },
            { drag: P.it.kim, to: [SRC[0] + 40, SRC[1] - 20], r: 110, snap: [SRC[0] + 42 - 37, SRC[1] - 26 + 39], say: 'Kéo kim mũi mác chạm nhẹ vào rìa một đám mốc trên lát bánh', hint: 'Kéo kim mũi mác đang sáng thả vào lát bánh mốc', run(next, d) { tuft = tip(d); NL.audio.play('pop'); api.wait(0.4, next); } },
            {
              drag: P.it.kim, to: c, r: 90, snap: [c[0] - 37, c[1] + 39], say: 'Kéo kim mang sợi mốc tới giọt nước trên lam và gỡ nhẹ các sợi ra', hint: 'Kéo kim mũi mác thả vào giọt nước trên lam kính', run(next, d) {
                if (tuft) tuft.remove(); const p = S.P(S.cu, 0), R = SC.rng(9);
                for (let i = 0; i < 12; i++) { const a = R() * 6.283, L = 10 + R() * 18; api.el('path', { d: `M${(p[0] - 8 + R() * 16).toFixed(1)} ${(p[1] - 3 + R() * 6).toFixed(1)} q${(Math.cos(a + 0.6) * L * 0.5).toFixed(1)} ${(Math.sin(a + 0.6) * L * 0.2).toFixed(1)} ${(Math.cos(a) * L).toFixed(1)} ${(Math.sin(a) * L * 0.36).toFixed(1)}`, fill: 'none', stroke: 'rgba(120,124,108,.85)', 'stroke-width': 1 }, S.lay); }
                [[-10, -2], [6, 3], [14, -4], [-2, 5]].forEach(q => api.el('circle', { cx: p[0] + q[0], cy: p[1] + q[1], r: 1.5, fill: '#1B1712' }, S.lay));
                NL.audio.play('pop'); env.obs('Mẫu', 'Một ít sợi mốc lấy nhẹ ở rìa đám mốc, đặt vào giọt nước'); P.back(d, next);
              }
            },
            P.cover('lamen', 'Kéo lamen tới đậy lên giọt nước')
          ], () => env.finish('Tiêu bản sợi mốc đã sẵn sàng'));
        }
      },
      {
        n: 'Soi ở vật kính 10× và 40×', short: 'Soi kính', label: 'Phần 3/4 · Soi kính', say: 'Kéo tiêu bản đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const spec = moldSpec(env), T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4 }), V = T.V, burst = spec.st.sp.find(s => s.burst);
          V.set({ x: 1150, y: -700 });
          const TIP = { hypha: 'Sợi nấm là các ống dài, mảnh, chạy ngoằn ngoèo khắp thị trường.', rhiz: 'Rễ giả là chùm sợi ngắn, phân nhánh, màu nâu, mọc ở gốc các cuống.', stalk: 'Cuống là ống thẳng, to hơn sợi nấm, không phân nhánh, đầu mang một túi tròn.', spor: 'Túi bào tử là khối cầu màu đen ở đầu mỗi cuống.', spore: 'Bào tử là các hạt bầu dục rất nhỏ nằm quanh túi đã nứt.' };
          K.steps(api, env, [
            T.place(), T.focus('Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ các sợi mốc'),
            T.center([0, -60], 'Đưa cụm có ba cuống mang túi bào tử vào giữa thị trường', 260),
            T.obj(10), T.focus(),
            T.label([{ k: 'spor', n: 'Túi bào tử', ask: 'một túi bào tử còn nguyên' }, { k: 'stalk', n: 'Cuống mang túi bào tử', ask: 'một cuống mang túi bào tử' }, { k: 'rhiz', n: 'Rễ giả', ask: 'rễ giả' }, { k: 'hypha', n: 'Sợi nấm', ask: 'một sợi nấm' }], { tip: TIP }),
            { run(next) { env.obs('Vật kính 10×', 'Gắn nhãn được túi bào tử, cuống mang túi bào tử, rễ giả, sợi nấm'); next(); } },
            T.center(() => [burst.x, burst.y], 'Đưa túi bào tử đã nứt (đầu cuống có nhiều hạt nhỏ vây quanh) vào giữa thị trường', 130),
            T.obj(40), T.focus(),
            T.label([{ k: 'spore', n: 'Bào tử', ask: 'một bào tử' }], { tip: TIP }),
            T.ask({
              q: 'Túi bào tử đã nứt để lộ ra điều gì?', a: 0, o: ['Rất nhiều bào tử nhỏ tung ra xung quanh', 'Một bào tử duy nhất, rất lớn', 'Một túi rỗng, không chứa gì'],
              whys: ['', 'Em đếm thử các hạt bầu dục quanh đầu cuống: một hay rất nhiều?', 'Em nhìn quanh đầu cuống: có các hạt nhỏ bầu dục không?'],
              e: 'Mỗi túi bào tử chứa rất nhiều bào tử. Khi túi nứt ra, bào tử phát tán đi nơi khác.'
            }, '🔎 Quan sát', () => env.obs('Vật kính 40×', 'Túi bào tử đã nứt, rất nhiều bào tử bầu dục nhỏ tung ra quanh đầu cuống')),
            T.center(() => [-660, -384], 'Đẩy lam tới đoạn sợi nấm ở gần đó (vòng tròn nét đứt) để nhìn kĩ thân sợi', 70),
            T.ask({
              q: 'Dọc theo đoạn sợi nấm này, em có thấy vách ngăn ngang chia sợi thành từng tế bào không?', a: 0, o: ['Không: sợi nấm là một ống liền', 'Có: cứ một đoạn ngắn lại có một vách ngăn', 'Có: nhưng chỉ ở chỗ sợi uốn cong'],
              whys: ['', 'Em nhìn dọc thân sợi: có vạch ngang nào cắt qua không?', 'Em nhìn chỗ sợi uốn cong: có vạch ngang nào cắt qua không?'],
              e: 'Sợi nấm của mốc Rhizopus không có vách ngăn: cả sợi là một ống liền chứa nhiều nhân.'
            }, '🔎 Quan sát', () => env.obs('Sợi nấm', 'Ống liền, không thấy vách ngăn ngang'))
          ], () => env.finish('Em đã gọi tên được các phần của nấm mốc'));
        }
      },
      {
        n: 'Giải thích và liên hệ', short: 'Giải thích', label: 'Phần 4/4 · Giải thích', say: 'Nhìn lại mẫu mốc rồi trả lời câu hỏi ở khung bên phải', hint: 'Trả lời câu hỏi ở khung bên phải',
        custom(api, g, env) {
          zoomScene(api, g, env, { spec: moldSpec(env), obj: 10, x: 0, y: -60 });
          K.steps(api, env, [
            { run(next) { env.ask({ q: 'Các chấm đen lấm tấm trên lát bánh mốc là gì?', a: 0, o: ['Túi bào tử ở đầu các cuống', 'Vụn bánh bị cháy', 'Xác vi khuẩn đã chết'], whys: ['', 'Em nhớ lại điều thấy dưới kính: khối cầu đen nằm ở đầu mỗi cuống.', 'Em nhớ lại điều thấy dưới kính: khối cầu đen nằm ở đầu mỗi cuống và chứa các hạt nhỏ.'], e: 'Mỗi chấm đen là một túi bào tử hình cầu, màu đen, nằm ở đầu một cuống mọc thẳng lên từ lớp sợi trắng.' }, '🧠 Chấm đen', next); } },
            { run(next) { env.ask({ q: 'Một lát bánh mì mới, chưa hề chạm vào lát bánh mốc, vì sao vài ngày sau vẫn có thể mốc?', a: 1, o: ['Vì sợi nấm tự sinh ra từ ruột bánh', 'Vì bào tử nấm mốc bay trong không khí rơi xuống bánh', 'Vì nước trong bánh biến thành nấm mốc'], whys: ['Nấm mốc không tự sinh ra từ bánh: phải có bào tử từ nơi khác rơi tới.', '', 'Nước chỉ là điều kiện để bào tử nảy mầm, nước không biến thành nấm mốc.'], e: 'Bào tử nấm mốc khô, nhẹ, bay theo không khí. Rơi xuống chỗ có thức ăn và đủ ẩm thì bào tử mọc thành sợi nấm mới.' }, '🧠 Mốc từ đâu tới', next); } },
            { info: { k: 'Nấm mốc ăn bằng cách nào?', t: 'Rễ giả bám vào bánh. Sợi nấm tiết enzyme ra ngoài để phân giải chất trong bánh, rồi hấp thụ các chất đã phân giải. Sợi bò lan ngang trên mặt bánh; chỗ nào bám xuống thì mọc rễ giả và cuống mới, nên đám mốc lan rất nhanh.', sub: 'Phần em nhìn thấy chỉ là phần trên mặt bánh: các sợi của mốc có thể đã ăn sâu vào trong.' } },
            {
              run(next) {
                env.ask({ q: 'Một lát bánh mì chỉ mới có một đốm mốc nhỏ ở góc. Nên làm gì với lát bánh đó?', a: 2, o: ['Cắt bỏ phần có mốc rồi ăn phần còn lại', 'Nướng lại cho nóng rồi ăn', 'Bỏ cả lát bánh'], whys: ['Bánh mì xốp nên sợi mốc có thể đã ăn sâu và lan rộng hơn phần nhìn thấy.', 'Sợi mốc có thể đã ăn sâu vào bánh; tờ thông tin của USDA khuyên bỏ bánh đã mốc.', ''], e: 'Bánh mì xốp nên mốc có thể đã ăn sâu dưới bề mặt, rộng hơn phần mắt thấy. Tờ thông tin về nấm mốc trên thực phẩm của USDA khuyên bỏ cả bánh mì đã mốc.' }, '🧠 Bánh đã mốc',
                  () => env.card({ kicker: '🍞 Giữ bánh mì lâu mốc', text: 'Nấm mốc cần ẩm và ưa ấm. Vì vậy giữ bánh khô ráo, đậy kín, để nơi mát thì bánh lâu mốc hơn; để tủ lạnh thì mốc mọc chậm hơn nhiều.', sub: 'Đổi lại, bánh để tủ lạnh nhanh cứng hơn (Alpers và cộng sự, 2021).', btn: 'Đã hiểu ➜' }, next));
              }
            }
          ], () => { env.concl('Lông trắng là sợi nấm, chấm đen là túi bào tử; bào tử bay theo không khí, gặp thức ăn đủ ẩm thì mọc thành đám mốc mới'); env.finish('Em đã giải thích xong về nấm mốc trên bánh mì'); });
        }
      }
    ]
  });

  // =====================================================================================================
  // VS14 · QUAN SÁT VI SINH VẬT TRONG NƯỚC AO
  // Nguồn.
  //   Tờ «Life from the pond» của nhóm Microscopes4Schools (MRC LMB, Cambridge): trùng giày Paramecium dài tới 0,5 mm, bơi bằng lông bơi phủ khắp tế bào, ăn chủ yếu vi khuẩn qua
  //     rãnh miệng, có một đôi không bào co bóp, nhân lớn và nhân nhỏ; tảo lục đơn bào Chlamydomonas cỡ 10 µm, hai roi ở phía trước, lục lạp và điểm mắt, sống bằng quang hợp;
  //     trùng roi xanh Euglena 25–100 µm, một roi lớn, điểm mắt và lục lạp, vừa quang hợp vừa nuốt thức ăn, bơi về phía ánh sáng.
  //   Bài đọc của Lumen Learning: trùng roi xanh quang hợp được nhưng chuyển sang dị dưỡng khi thiếu ánh sáng; trùng biến hình Amoeba proteus di chuyển và bắt mồi bằng chân giả.
  //   Bảng định loại của Ward's Science: Chlamydomonas 5–12 µm; Euglena 35–55 µm; Paramecium caudatum 180–300 µm; Amoeba proteus tới 600 µm hoặc hơn.
  //   Trùng biến hình lúc bò dài 220–760 µm, trung bình 425 µm (trang Microworld của F. Siemensma).
  //   Trang «Protozoans» của Carolina Biological (Carolina Knowledge Center, 2026), viết cho các lọ nuôi: trùng biến hình phần lớn nằm trên lớp cặn ở đáy lọ; trùng roi xanh tụ lại
  //     thành một vệt xanh ở phía được chiếu sáng; trùng giày và phần lớn trùng lông tụ quanh chỗ có nhiều vi khuẩn nhất (quanh hạt lúa mì ở đáy); không khuấy lọ vì làm sinh vật tản ra;
  //     trùng giày vừa bơi vừa xoay quanh trục dọc; dung dịch làm chậm (Protoslo) giúp quan sát trùng lông bơi nhanh ở độ phóng đại lớn.
  //   Chlamydomonas bơi theo hướng ánh sáng (tới gần hoặc tránh ra) để ở nơi có mức sáng hợp cho quang hợp: Ueki và cs. 2016, PNAS (mới đọc đoạn tóm tắt).
  // HÌNH VÀ SỐ MINH HOẠ: hình vẽ bốn sinh vật (cỡ vẽ: Chlamydomonas 10 µm, Euglena 50 µm, Paramecium 230 µm, Amoeba khoảng 400 µm, đều nằm trong khoảng của nguồn); số cá thể ở
  //   từng giọt; tốc độ bơi (đã vẽ chậm lại nhiều so với thật để theo dõi được); việc tảo lục có nhiều ở phía sáng và giọt giữa lọ thưa sinh vật là suy ra từ các ý trên, chưa có số đo.
  // =====================================================================================================
  const POND = {
    chl: { n: 'Tảo lục đơn bào (Chlamydomonas)', s: 'Tảo lục đơn bào', um: 34, bar: 5, move: 2, green: 0, a: 0 },
    eug: { n: 'Trùng roi xanh (Euglena)', s: 'Trùng roi xanh', um: 150, bar: 20, move: 1, green: 0, a: 1 },
    par: { n: 'Trùng giày (Paramecium)', s: 'Trùng giày', um: 330, bar: 100, move: 0, green: 1, a: 2 },
    amo: { n: 'Trùng biến hình (Amoeba)', s: 'Trùng biến hình', um: 560, bar: 100, move: 3, green: 1, a: 3 }
  };
  const POND_MOVE = ['Lông bơi phủ khắp tế bào', 'Một roi dài', 'Hai roi', 'Chân giả'], POND_NAME = ['chl', 'eug', 'par', 'amo'].map(k => POND[k].n);
  const POND_FACT = {
    chl: 'Tảo lục đơn bào Chlamydomonas: tế bào hình trứng cỡ 10 µm, có hai roi ở phía trước, một lục lạp lớn và một điểm mắt. Sống bằng quang hợp.',
    eug: 'Trùng roi xanh Euglena: tế bào hình thoi, có một roi lớn, một điểm mắt và nhiều lục lạp. Có ánh sáng thì quang hợp; thiếu ánh sáng thì lấy thức ăn từ bên ngoài. Bơi về phía có ánh sáng.',
    par: 'Trùng giày Paramecium: bơi bằng lông bơi phủ khắp tế bào, vừa bơi vừa xoay quanh trục dọc. Ăn chủ yếu vi khuẩn qua rãnh miệng. Có nhân lớn, nhân nhỏ và hai không bào co bóp.',
    amo: 'Trùng biến hình Amoeba proteus: không có hình dạng cố định, bò và bắt mồi bằng chân giả.'
  };
  const TAU2 = Math.PI * 2;
  const P_OUT = [[-115, 0], [-106, -15], [-84, -24], [-42, -29], [8, -31], [54, -28], [88, -19], [108, -8], [115, 0], [108, 8], [88, 17], [56, 25], [22, 28], [-4, 23], [-36, 17], [-72, 17], [-100, 13]];
  const P_GRV = [[-101, 11], [-72, 15], [-36, 15], [-6, 21], [6, 22], [2, 12], [-14, 7], [-44, 5], [-78, 6], [-98, 6]];
  const smoothPath = (c, pts) => { const n = pts.length; c.beginPath(); for (let i = 0; i <= n; i++) { const a = pts[i % n], b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (!i) c.moveTo(mx, my); else c.quadraticCurveTo(a[0], a[1], mx, my); } c.closePath(); };
  // ---- hình từng sinh vật: vẽ quanh gốc toạ độ, đầu trước hướng về +x; k: điểm ảnh cho mỗi µm; T: thời gian (giây) ----
  function drawChl(c, k, T, o) {
    if (k < 0.55) { c.fillStyle = '#6DAE3E'; c.beginPath(); c.arc(0, 0, Math.max(4.4, 1.3 / k), 0, TAU2); c.fill(); return; }
    c.strokeStyle = 'rgba(70,90,60,.85)'; c.lineWidth = Math.max(0.3, 0.7 / k); c.lineCap = 'round';
    [-1, 1].forEach(s => { const ph = Math.sin(T * 9 + o.p1) * 0.5; c.beginPath(); c.moveTo(4.6, s * 0.8); c.quadraticCurveTo(9.5 + 2 * ph, s * (2.6 + 2.4 * ph), 7.4 - 3.4 * ph, s * (8.4 + ph)); c.stroke(); });
    c.fillStyle = 'rgba(218,238,186,.97)'; c.strokeStyle = '#4E7A2C'; c.lineWidth = Math.max(0.35, 0.8 / k); c.beginPath(); c.ellipse(0, 0, 5, 4.1, 0, 0, TAU2); c.fill(); c.stroke();
    c.fillStyle = 'rgba(70,148,50,.93)'; c.beginPath(); c.ellipse(-0.5, 0, 4.2, 3.55, 0, 0, TAU2); c.fill();                       // lục lạp hình chén: khối lục ở phía sau…
    c.fillStyle = 'rgba(218,238,186,.97)'; c.beginPath(); c.ellipse(2.1, 0, 2.3, 2.05, 0, 0, TAU2); c.fill();                       // …lõm ở phía trước
    c.fillStyle = 'rgba(244,248,232,.95)'; c.strokeStyle = 'rgba(90,120,70,.6)'; c.lineWidth = 0.25; c.beginPath(); c.arc(1.5, 0, 1.15, 0, TAU2); c.fill(); c.stroke();   // nhân
    c.fillStyle = '#D8432F'; c.beginPath(); c.arc(0.9, -3.25, 0.62, 0, TAU2); c.fill();                                              // điểm mắt
  }
  function drawEug(c, k, T, o) {
    const sq = 1 + 0.09 * Math.sin(T * 1.7 + o.p2);
    if (k < 0.3) { c.fillStyle = '#6DAE3E'; c.beginPath(); c.ellipse(0, 0, 25, Math.max(7, 1.3 / k), 0, 0, TAU2); c.fill(); return; }
    c.strokeStyle = 'rgba(70,90,60,.8)'; c.lineWidth = Math.max(0.5, 0.8 / k); c.lineCap = 'round'; c.beginPath(); c.moveTo(24, 0); for (let i = 1; i <= 14; i++) { const u = i / 14; c.lineTo(24 + u * 36, Math.sin(u * 7 - T * 10 + o.p1) * 4.6 * u); } c.stroke();
    c.fillStyle = 'rgba(198,228,152,.97)'; c.strokeStyle = '#4E7A2C'; c.lineWidth = Math.max(0.6, 0.9 / k);
    c.beginPath(); c.moveTo(25, 0); c.bezierCurveTo(20, 7.5 * sq, -6, 8.6 * sq, -25, 0); c.bezierCurveTo(-6, -8.6 * sq, 20, -7.5 * sq, 25, 0); c.fill(); c.stroke();
    c.fillStyle = 'rgba(60,138,44,.9)'; [[12, 2.6], [6, -3], [0, 3.2], [-5, -2.6], [-11, 2], [-16, -0.8], [3, -0.2], [15, -2.2], [9, 0.6], [-14, 3.4]].forEach(p => { c.beginPath(); c.ellipse(p[0], p[1] * sq, 2.7, 1.7, 0.4, 0, TAU2); c.fill(); });
    c.fillStyle = 'rgba(240,246,226,.9)'; c.beginPath(); c.arc(-6.5, 0, 3, 0, TAU2); c.fill();                                       // nhân
    c.fillStyle = '#D8432F'; c.beginPath(); c.arc(19.6, 2.1, 1.5, 0, TAU2); c.fill();                                                 // điểm mắt
  }
  function drawPar(c, k, T, o) {
    c.save(); c.rotate(Math.PI);   // hình gốc có đầu trước ở phía −x
    if (k > 0.5) {
      c.strokeStyle = 'rgba(96,104,84,.62)'; c.lineWidth = Math.max(0.5, 0.7 / k); c.beginPath(); const n = P_OUT.length;
      for (let i = 0; i < n; i++) { const a = P_OUT[i], b = P_OUT[(i + 1) % n]; for (let j = 0; j < 4; j++) { const u = j / 4, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, L = Math.hypot(x, y * 3.4) || 1, nx = x / L, ny = y * 3.4 / L, ph = Math.sin(T * 14 + i * 1.3 + j * 0.8 + o.p1) * 2.6; c.moveTo(x - nx * 2, y - ny * 2); c.lineTo(x + nx * 8 - ny * ph, y + ny * 8 + nx * ph); } }
      c.stroke();
    }
    c.fillStyle = 'rgba(230,234,214,.94)'; c.strokeStyle = '#6E7560'; c.lineWidth = Math.max(1, 1.1 / k); smoothPath(c, P_OUT); c.fill(); c.stroke();
    if (k >= 0.25) {
      c.fillStyle = 'rgba(150,158,128,.45)'; smoothPath(c, P_GRV); c.fill();                                                           // rãnh miệng
      c.fillStyle = 'rgba(166,172,146,.78)'; c.beginPath(); c.ellipse(24, -7, 27, 12.5, 0.08, 0, TAU2); c.fill(); c.beginPath(); c.arc(0, 1, 4.6, 0, TAU2); c.fill();   // nhân lớn, nhân nhỏ
      [[-68, -5, 0], [70, -5, 1.6]].forEach(q => {                                                                                    // hai không bào co bóp
        const r = 4 + 5 * (0.5 + 0.5 * Math.sin(T * 1.1 + q[2])); c.strokeStyle = 'rgba(110,120,100,.75)'; c.lineWidth = Math.max(0.6, 0.8 / k);
        if (k > 0.8) { c.beginPath(); for (let i = 0; i < 7; i++) { const a = i * TAU2 / 7; c.moveTo(q[0] + Math.cos(a) * (r + 1), q[1] + Math.sin(a) * (r + 1)); c.lineTo(q[0] + Math.cos(a) * 14, q[1] + Math.sin(a) * 14); } c.stroke(); }
        c.fillStyle = 'rgba(250,252,246,.96)'; c.beginPath(); c.arc(q[0], q[1], r, 0, TAU2); c.fill(); c.stroke();
      });
      c.fillStyle = 'rgba(150,124,74,.6)'; c.strokeStyle = 'rgba(110,90,50,.7)'; c.lineWidth = Math.max(0.5, 0.6 / k);
      [[-30, -15, 7], [46, 12, 6.5], [-88, 3, 5.5], [90, 7, 5.6], [-6, -19, 6]].forEach(q => { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU2); c.fill(); c.stroke(); });   // không bào tiêu hoá
    }
    c.restore();
  }
  const amoOutline = (o, T) => {
    const pts = [], N = 72;
    for (let i = 0; i < N; i++) { const th = i * TAU2 / N; let r = 0.46; for (let j = 0; j < 5; j++) { const th0 = o.lob[j] + 0.22 * Math.sin(0.09 * T + j * 1.7), amp = 0.5 + 0.38 * Math.sin(0.13 * T + j * 2.1 + o.p1); let d = Math.abs(th - th0) % TAU2; if (d > Math.PI) d = TAU2 - d; r += amp * Math.exp(-(d * d) / 0.085); } pts.push([Math.cos(th) * r * o.R, Math.sin(th) * r * o.R]); }
    return pts;
  };
  function drawAmo(c, k, T, o) {
    const pts = amoOutline(o, T);
    c.fillStyle = 'rgba(236,238,226,.95)'; c.strokeStyle = '#7A7F6A'; c.lineWidth = Math.max(1.4, 1.2 / k); smoothPath(c, pts); c.fill(); c.stroke();
    c.fillStyle = 'rgba(206,208,190,.75)'; smoothPath(c, pts.map(p => [p[0] * 0.8, p[1] * 0.8])); c.fill();                              // nội chất có hạt (ngoại chất trong ở rìa)
    if (k < 0.12) return;
    const Q = SC.rng(Math.round(o.x0 * 3 + o.y0 + 500)); c.fillStyle = 'rgba(120,124,100,.55)';
    for (let i = 0; i < 90; i++) { const j = Math.floor(Q() * pts.length), f = Math.sqrt(Q()) * 0.74, rr = 1.2 + Q() * 2; c.beginPath(); c.arc(pts[j][0] * f, pts[j][1] * f, Math.max(rr, 0.8 / k), 0, TAU2); c.fill(); }
    c.fillStyle = 'rgba(160,166,142,.88)'; c.strokeStyle = 'rgba(100,106,84,.8)'; c.lineWidth = Math.max(1, 0.9 / k); c.beginPath(); c.ellipse(o.R * 0.1, -o.R * 0.06, 22, 19, 0.3, 0, TAU2); c.fill(); c.stroke();   // nhân
    const r = 9 + 9 * (0.5 + 0.5 * Math.sin(T * 0.5 + o.p2)); c.fillStyle = 'rgba(250,252,246,.96)'; c.beginPath(); c.arc(-o.R * 0.22, o.R * 0.14, r, 0, TAU2); c.fill(); c.stroke();                             // không bào co bóp
    [[0.26, 0.2, 13], [-0.05, -0.27, 11], [-0.3, -0.1, 10]].forEach(q => { c.fillStyle = 'rgba(214,220,190,.9)'; c.strokeStyle = 'rgba(110,116,90,.8)'; c.beginPath(); c.arc(q[0] * o.R, q[1] * o.R, q[2], 0, TAU2); c.fill(); c.stroke(); c.fillStyle = 'rgba(96,150,60,.85)'; c.beginPath(); c.arc(q[0] * o.R + 2, q[1] * o.R - 1, q[2] * 0.42, 0, TAU2); c.fill(); });   // không bào tiêu hoá
  }
  const POND_DRAW = { chl: drawChl, eug: drawEug, par: drawPar, amo: drawAmo }, POND_HIT = { chl: [9, 8], eug: [28, 11], par: [120, 36], amo: [205, 205] };
  // Mẫu «giọt nước ao» sống động. zone: 0 = gần mặt nước ở phía sáng, 1 = giữa lọ, 2 = sát đáy cạnh lá mục.
  function pondSpec(env, zone) {
    const key = 'pond' + zone; if (env.store[key]) return env.store[key];
    const R = SC.rng(101 + zone * 13), orgs = [], st = { T: 0, last: null, rate: 1 };
    const add = (k, n, spread) => { for (let i = 0; i < n; i++) { const o = { k, x0: (R() - 0.5) * 2 * spread, y0: (R() - 0.5) * 2 * spread, p1: R() * TAU2, p2: R() * TAU2, p3: R() * TAU2, p4: R() * TAU2 }; if (k === 'chl') Object.assign(o, { ax: 70 + R() * 90, ay: 60 + R() * 90, bx: 20 + R() * 30, by: 20 + R() * 30, w: 0.22 + R() * 0.16 }); else if (k === 'eug') Object.assign(o, { ax: 150 + R() * 170, ay: 130 + R() * 170, bx: 30 + R() * 50, by: 30 + R() * 50, w: 0.1 + R() * 0.08 }); else if (k === 'par') Object.assign(o, { ax: 320 + R() * 260, ay: 280 + R() * 260, bx: 60 + R() * 80, by: 60 + R() * 80, w: 0.22 + R() * 0.14 }); else Object.assign(o, { R: 138 + R() * 18, lob: [0, 1, 2, 3, 4].map(j => j * TAU2 / 5 + (R() - 0.5) * 0.7) }); orgs.push(o); } };
    const debris = [];
    if (zone === 0) { add('eug', 9, 700); add('chl', 16, 700); }
    else if (zone === 1) { add('chl', 4, 430); add('eug', 2, 380); add('par', 1, 220); }
    else {
      add('par', 6, 620); add('eug', 2, 650); add('amo', 2, 0); orgs.filter(o => o.k === 'amo').forEach((o, i) => { o.x0 = i ? 560 : -420; o.y0 = i ? -380 : 330; });
      [[-650, 120, 210], [180, 520, 170], [640, -120, 190], [-140, -560, 150], [780, 540, 130]].forEach((q, i) => { const Q = SC.rng(60 + i), pts = []; for (let j = 0; j < 11; j++) { const a = j * TAU2 / 11; pts.push([q[0] + Math.cos(a) * q[2] * (0.6 + Q() * 0.55), q[1] + Math.sin(a) * q[2] * (0.45 + Q() * 0.5)]); } debris.push({ pts, c: q, r: q[2] }); });
    }
    const pos = o => {
      const T = st.T;
      if (o.k === 'amo') return { x: o.x0 + 9 * Math.sin(0.05 * T + o.p1), y: o.y0 + 9 * Math.cos(0.04 * T + o.p2), a: o.p3 + 0.12 * Math.sin(0.03 * T) };
      const w = o.w, x = o.x0 + o.ax * Math.sin(w * T + o.p1) + o.bx * Math.sin(2.3 * w * T + o.p2), y = o.y0 + o.ay * Math.cos(0.8 * w * T + o.p3) + o.by * Math.sin(1.7 * w * T + o.p4);
      const vx = o.ax * w * Math.cos(w * T + o.p1) + o.bx * 2.3 * w * Math.cos(2.3 * w * T + o.p2), vy = -o.ay * 0.8 * w * Math.sin(0.8 * w * T + o.p3) + o.by * 1.7 * w * Math.cos(1.7 * w * T + o.p4);
      return { x, y, a: Math.atan2(vy, vx) };
    };
    const S = {
      w: 2600, h: 2600, bg: zone === 2 ? '#EFEFE2' : '#EFF3E6', live: true, st, orgs, zone,
      pos(o) { return o.cur || (o.cur = pos(o)); },
      draw(c, v) {
        const k = v.k;
        if (!v.still) { const now = v.t || 0; if (st.last != null && now > st.last) st.T += Math.min(0.1, now - st.last) * st.rate; st.last = now; orgs.forEach(o => { o.cur = pos(o); }); }
        SC.speck(c, v, 5 + zone, zone === 2 ? 5 : 2, 'rgba(90,96,70,.2)');
        debris.forEach(d => {
          if (d.c[0] + d.r * 1.2 < v.x0 || d.c[0] - d.r * 1.2 > v.x1 || d.c[1] + d.r * 1.2 < v.y0 || d.c[1] - d.r * 1.2 > v.y1) return;
          c.fillStyle = 'rgba(138,104,60,.62)'; c.strokeStyle = 'rgba(96,70,36,.7)'; c.lineWidth = Math.max(1.5, 1.2 / k); smoothPath(c, d.pts); c.fill(); c.stroke();
          c.strokeStyle = 'rgba(96,70,36,.45)'; c.beginPath(); d.pts.forEach((p, i) => { if (i % 2) return; c.moveTo(d.c[0], d.c[1]); c.lineTo(d.c[0] + (p[0] - d.c[0]) * 0.8, d.c[1] + (p[1] - d.c[1]) * 0.8); }); c.stroke();
          if (k > 0.3) { const Q = SC.rng(Math.round(d.c[0] + d.c[1] * 2 + 9000)); c.strokeStyle = 'rgba(70,76,60,.6)'; c.lineWidth = Math.max(0.8, 0.9 / k); c.beginPath(); for (let i = 0; i < 70; i++) { const a = Q() * TAU2, rr = d.r * (0.5 + Q() * 0.8), x = d.c[0] + Math.cos(a) * rr, y = d.c[1] + Math.sin(a) * rr * 0.8, b = Q() * TAU2; c.moveTo(x, y); c.lineTo(x + Math.cos(b) * 3, y + Math.sin(b) * 3); } c.stroke(); }   // vi khuẩn quanh lá mục
        });
        orgs.forEach(o => { const q = o.cur || pos(o), m = POND_HIT[o.k][0] + 40; if (q.x + m < v.x0 || q.x - m > v.x1 || q.y + m < v.y0 || q.y - m > v.y1) return; c.save(); c.translate(q.x, q.y); c.rotate(q.a); POND_DRAW[o.k](c, k, st.T, o); c.restore(); });
      },
      // vẽ riêng một sinh vật quanh gốc toạ độ, đầu trước hướng sang phải (cho hình phóng to)
      drawOne(c, o, k) { POND_DRAW[o.k](c, k, st.T, o); },
      // sinh vật ở chỗ chạm: lấy con có thân gần chỗ chạm nhất (cách mép thân không quá tol micromet); chạm trúng thân hai con chồng nhau thì lấy con có tâm gần hơn
      orgAt(x, y, tol) {
        let best = null, be = 1e9, bd = 1e9;
        orgs.forEach(o => {
          const q = o.cur || pos(o), dx = x - q.x, dy = y - q.y, ca = Math.cos(-q.a), sa = Math.sin(-q.a), lx = dx * ca - dy * sa, ly = dx * sa + dy * ca, h = POND_HIT[o.k];
          const e = Math.hypot(Math.max(0, Math.abs(lx) - h[0]), Math.max(0, Math.abs(ly) - h[1])); if (e > tol) return;
          const dd = Math.hypot(dx, dy); if (e < be - 1e-6 || (Math.abs(e - be) <= 1e-6 && dd < bd)) { be = e; bd = dd; best = o; }
        });
        return best;
      },
      // tầm bắt 12–14 điểm ảnh quanh thân, để ngón tay chạm được sinh vật nhỏ đang bơi
      hit(x, y, V) { const o = S.orgAt(x, y, (window.innerHeight < 500 ? 14 : 12) / Math.max(0.05, V && V.size ? V.size / V.fov() : 0.21)); if (!o) return null; const q = o.cur || pos(o); return { k: o.k, x: q.x, y: q.y, o }; },
      test(kk, x, y, V) { const h = S.hit(x, y, V); return !!(h && h.k === kk); },
      find(kk, V) { const cx = V ? V.S.x : 0, cy = V ? V.S.y : 0; let best = null, bd = 1e9; orgs.forEach(o => { if (o.k !== kk) return; const q = o.cur || pos(o), d = Math.hypot(q.x - cx, q.y - cy); if (d < bd) { bd = d; best = q; } }); return best ? [best.x, best.y] : null; }
    };
    return (env.store[key] = S);
  }
  // hình phóng to một sinh vật (canvas vuông px điểm ảnh, cạnh ứng với um micromet), có thước tỉ lệ
  function orgShot(spec, o, px) {
    const P = POND[o.k], cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d'), k = px / P.um;
    c.fillStyle = '#F1F4EA'; c.fillRect(0, 0, px, px); c.save(); c.translate(px / 2 - (o.k === 'chl' ? 2 : o.k === 'eug' ? 8 : 0) * k, px / 2); c.scale(k, k); spec.drawOne(c, o, k); c.restore();
    c.fillStyle = '#1F4E79'; c.fillRect(px - 14 - P.bar * k, px - 15, P.bar * k, 4); c.font = `800 ${Math.round(px * 0.065)}px "Baloo 2", sans-serif`; c.textAlign = 'right'; c.fillText(P.bar + ' µm', px - 14, px - 21);
    c.strokeStyle = '#1B2026'; c.lineWidth = 5; c.strokeRect(0, 0, px, px);
    return cv;
  }
  const orgImg = (spec, o, cssPx) => { let u = ''; try { u = orgShot(spec, o, 300).toDataURL('image/png'); } catch (e) { return ''; } return `<img src="${u}" alt="" style="width:${cssPx || 150}px;height:${cssPx || 150}px;display:block;margin:0 auto;border-radius:10px">`; };
  // bảng nhận dạng: bốn sinh vật, mỗi loài một hình và vài dấu hiệu
  function pondGuide(env) {
    const demo = env.store.pondDemo || (env.store.pondDemo = (() => { const s = pondSpec(env, 9); s.orgs.length = 0; return s; })());
    const mk = k => Object.assign({ k, x0: 0, y0: 0, p1: 0.6, p2: 0.4, p3: 0, p4: 0 }, k === 'amo' ? { R: 146, lob: [0.2, 1.5, 2.7, 3.9, 5.2] } : {});
    // điện thoại: xếp hai cột, hình nhỏ hơn, để cả thẻ nằm gọn trong màn hình
    const ph = env.PH() > 1, im = ph ? 46 : 64;
    const row = (k, t) => { let u = ''; try { u = orgShot(demo, mk(k), 180).toDataURL('image/png'); } catch (e) { u = ''; } return `<div style="display:flex;gap:8px;align-items:center;margin:${ph ? 0 : 3}px 0;text-align:left"><img src="${u}" alt="" style="width:${im}px;height:${im}px;flex:none;border-radius:8px"><div style="font-size:${ph ? 12.5 : 13.5}px;line-height:1.22"><b>${POND[k].s}</b><br>${t}</div></div>`; };
    return `<div style="width:100%${ph ? ';display:grid;grid-template-columns:1fr 1fr;gap:4px 12px' : ''}">` + row('chl', 'Rất nhỏ (5–12 µm), hình trứng, màu lục, hai roi ở phía trước.') + row('eug', 'Hình thoi (35–55 µm), màu lục, một roi dài, có điểm mắt đỏ.') + row('par', 'Hình đế giày (180–300 µm), không có màu lục, lông bơi phủ khắp tế bào.') + row('amo', 'Hình dạng luôn thay đổi (lúc bò dài 220–760 µm), không có màu lục, có chân giả.') + '</div>';
  }
  // Cảnh nhận dạng: soi một giọt nước, chạm một sinh vật để giữ nó giữa thị trường, lên 40× rồi ghi đặc điểm và chọn tên. o: { zone, name, need: [kiểu…], slow: có bước dung dịch làm chậm }
  function idScene(api, g, env, o) {
    const spec = pondSpec(env, o.zone), T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4 }), V = T.V, C = T.C, got = (env.store.pondGot = env.store.pondGot || {});
    spec.st.rate = o.slow ? 1 : 0.55; o.need.forEach(k => { got[k] = false; });   // làm lại phần này thì nhận dạng lại từ đầu
    let track = null, cur = null, inset = null, shotT = 0;
    api.loop((dt, now) => {
      if (track) { const q = spec.pos(track); V.S.x = q.x; V.S.y = q.y; }
      if (inset && now - shotT > 380) { shotT = now; try { inset.img.setAttribute('href', orgShot(spec, cur.o, 240).toDataURL('image/png')); } catch (e) { /* bỏ qua một khung hình */ } }
    });
    const showInset = on => {
      if (inset) { inset.g.remove(); inset = null; } if (!on) return;
      const q = api.g(g, 132, 292); api.el('rect', { x: -118, y: -138, width: 236, height: 276, rx: 14, fill: '#FFFFFF', stroke: '#9FB2C2', 'stroke-width': 2.5 }, q);
      api.text(q, 0, -114, 'Hình phóng to', fs(14.5), INK, 800); const img = api.el('image', { x: -104, y: -100, width: 208, height: 208, preserveAspectRatio: 'none' }, q);
      api.text(q, 0, 128, 'sinh vật em đang giữ', fs(12.5), '#6B7C8C', 700); inset = { g: q, img }; shotT = 0;
    };
    const hold = () => ({
      run(next) {
        const left = o.need.filter(k => !got[k]); if (!left.length) { next(); return; }
        C.show(true); env.say('Chạm vào một sinh vật đang bơi để giữ nó ở giữa thị trường'); env.hint('Chạm trúng một sinh vật trong thị trường; chọn loài em chưa có thẻ');
        V.tapHandler = pt => {
          const h = spec.hit(pt.x, pt.y, V);
          if (!h) { env.toast('Chưa trúng sinh vật nào. Em chạm lại vào một sinh vật đang bơi nhé.'); return; }
          if (got[h.k]) { env.toast(`Em đã có thẻ của ${POND[h.k].s.toLowerCase()}. Hãy giữ một sinh vật khác loại.`); return; }
          V.tapHandler = null; env.auto(null); track = h.o; cur = h; NL.audio.play('pop'); api.wait(0.5, next);
        };
        env.auto(() => { const q = spec.find(left[0], V); if (!q) return false; V.tapHandler({ x: q[0], y: q[1] }); return 'hold'; });
      }
    });
    const isBig = () => cur && cur.k === 'amo';
    const ident = () => ({
      run(next) {
        if (!cur) { next(); return; }
        const P = POND[cur.k]; C.show(false); showInset(true); env.say('Nhìn thị trường và hình phóng to bên trái, rồi ghi vào bảng ở khung bên phải'); env.hint('Chọn từng ô rồi bấm «Kiểm tra»');
        K.form(api, env, {
          title: 'Sinh vật em đang giữ', head: ['Điều cần ghi', 'Em thấy'], rows: [['Di chuyển bằng', { pick: POND_MOVE, a: P.move }], ['Tế bào có màu lục (có lục lạp)?', { pick: ['Có', 'Không'], a: P.green }], ['Tên sinh vật', { pick: POND_NAME, a: P.a }]],
          why: r => ['Em nhìn hình phóng to: quanh tế bào có rất nhiều lông ngắn, có một sợi roi dài, hai sợi roi, hay tế bào thò ra các chân giả?', 'Lục lạp làm tế bào có màu lục. Sinh vật em đang giữ có màu lục không?', 'Em so với bảng nhận dạng: hình dạng, thước tỉ lệ ở góc hình phóng to và cách di chuyển.'][r]
        }, (vals, card) => api.wait(0.7, () => {
          card.remove(); got[cur.k] = true; env.obs(`${o.name}: ${P.s}`, `di chuyển bằng ${POND_MOVE[P.move].toLowerCase()} · ${P.green ? 'không có lục lạp' : 'có lục lạp'}`);
          const pic = orgImg(spec, cur.o, 150); showInset(false); track = null; const k0 = cur.k; cur = null;
          env.card({ kicker: '🗂 Thẻ sinh vật: ' + P.n, text: POND_FACT[k0], pic, btn: 'Lưu thẻ ➜' }, () => { C.show(true); next(); });
        }));
      }
    });
    const W = f => Object.assign({ when: () => !!cur && !isBig() }, f);
    const round = () => [hold(), W(T.obj(40)), W(T.focus()), ident(), T.obj(10), T.focus()];
    const pre = [T.place(`Kéo tiêu bản «${o.name}» đặt lên bàn kính`), T.focus('Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ các sinh vật'), T.obj(10), T.focus(),
      { info: { k: 'Bảng nhận dạng', t: 'Bốn sinh vật nhân thực đơn bào hay gặp trong nước ao. Em giữ từng sinh vật giữa thị trường rồi so với bảng này.', pic: () => pondGuide(env) } }];
    NL._pond = { V, spec };   // để bộ kiểm thử chạm thật vào sinh vật đang bơi
    return { T, V, C, spec, pre, round, stage: [168 - 46, 524 - 166] };
  }
  // lọ nước ao: nước, lá mục ở đáy, vệt xanh ở phía được chiếu sáng
  function pondJar(api, g, x, y) {
    const e = (t, a) => api.el(t, a, g), R = SC.rng(31);
    e('ellipse', { cx: x, cy: y + 186, rx: 124, ry: 12, fill: 'rgba(60,50,30,.14)' });
    e('path', { d: `M${x - 108} ${y - 170} L${x - 108} ${y + 150} Q${x - 108} ${y + 180} ${x - 78} ${y + 180} L${x + 78} ${y + 180} Q${x + 108} ${y + 180} ${x + 108} ${y + 150} L${x + 108} ${y - 170}`, fill: 'rgba(226,240,246,.55)', stroke: '#7FA6C4', 'stroke-width': 4 });
    e('path', { d: `M${x - 104} ${y - 128} L${x - 104} ${y + 150} Q${x - 104} ${y + 176} ${x - 78} ${y + 176} L${x + 78} ${y + 176} Q${x + 104} ${y + 176} ${x + 104} ${y + 150} L${x + 104} ${y - 128} Z`, fill: 'rgba(176,206,170,.5)' });
    e('path', { d: `M${x - 104} ${y - 128} L${x - 104} ${y + 20} Q${x - 76} ${y - 40} ${x - 70} ${y - 128} Z`, fill: 'rgba(96,170,70,.5)' });   // vệt xanh ở phía sáng
    e('line', { x1: x - 104, y1: y - 128, x2: x + 104, y2: y - 128, stroke: 'rgba(90,150,190,.8)', 'stroke-width': 2.5 });
    for (let i = 0; i < 9; i++) { const lx = x - 84 + R() * 168, ly = y + 138 + R() * 30, a = (R() - 0.5) * 50; e('ellipse', { cx: lx, cy: ly, rx: 20 + R() * 14, ry: 7 + R() * 4, fill: ['#8A6A3E', '#6E5530', '#9A7A4A'][i % 3], stroke: '#4E3B1E', 'stroke-width': 1, transform: `rotate(${a.toFixed(0)} ${lx.toFixed(0)} ${ly.toFixed(0)})` }); }
    e('rect', { x: x - 116, y: y - 182, width: 232, height: 14, rx: 6, fill: 'rgba(226,240,246,.9)', stroke: '#7FA6C4', 'stroke-width': 3 });
    e('path', { d: `M${x - 92} ${y - 150} L${x - 92} ${y + 120}`, stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .5, fill: 'none' });
    // đèn ở bên trái: phía được chiếu sáng
    for (let i = 0; i < 4; i++) e('line', { x1: x - 206, y1: y - 118 + i * 34, x2: x - 124, y2: y - 104 + i * 26, stroke: '#F2C230', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .8 });
    e('circle', { cx: x - 226, cy: y - 80, r: 22, fill: '#FFE27A', stroke: '#E0B23A', 'stroke-width': 3 });
  }

  D({
    id: 'VS14', code: 'VS 1.4', name: 'Quan sát vi sinh vật trong nước ao', icon: '💧', grade: 'Sinh học 10 · Vi sinh vật',
    hook: 'Một giọt nước ao nhìn bằng mắt thì trong, nhìn qua kính thì đông như một khu chợ. Những sinh vật nhân thực đơn bào trong đó khác nhau thế nào?',
    goal: 'Em lấy nước ở ba chỗ của lọ nước ao, làm ba tiêu bản, giữ từng sinh vật giữa thị trường để quan sát ở vật kính 40×, rồi xếp chúng theo cách di chuyển, lục lạp và kiểu dinh dưỡng.',
    predict: { q: 'Em dự đoán: sinh vật đơn bào màu lục, sống nhờ quang hợp, sẽ có nhiều nhất ở chỗ nào của lọ nước ao?', o: ['Ở phía lọ được chiếu sáng', 'Ở sát đáy, dưới lớp lá mục', 'Chỗ nào cũng nhiều như nhau'], a: 0 },
    truth: 'sinh vật quang hợp như trùng roi xanh tụ về phía được chiếu sáng; trùng giày và trùng biến hình thì nhiều ở sát đáy, quanh lá mục.',
    param: 'Lọ nước ao có lá mục, để yên cạnh đèn · ống hút, lam kính, lamen · dung dịch làm chậm · kính hiển vi, vật kính 4×, 10×, 40×',
    conclusion: 'Trong một giọt nước ao có nhiều sinh vật nhân thực đơn bào rất khác nhau. Tảo lục đơn bào bơi bằng hai roi và sống nhờ quang hợp. Trùng roi xanh bơi bằng một roi, có lục lạp nên quang hợp được, thiếu ánh sáng thì lấy thức ăn từ bên ngoài. Trùng giày bơi bằng lông bơi, trùng biến hình bò bằng chân giả; cả hai không có lục lạp, phải lấy thức ăn từ bên ngoài. Sinh vật quang hợp tụ về phía có ánh sáng; sinh vật ăn vi khuẩn và vụn hữu cơ tụ ở sát đáy, quanh lá mục.',
    note: 'Đặc điểm từng sinh vật theo tờ «Life from the pond» của Microscopes4Schools và bài đọc của Lumen Learning. Kích thước theo bảng định loại của Ward\'s Science (Chlamydomonas 5–12 µm; Euglena 35–55 µm; Paramecium caudatum 180–300 µm) và trang Microworld (trùng biến hình lúc bò 220–760 µm); tờ của Microscopes4Schools ghi khoảng khác: Euglena 25–100 µm, Paramecium dài tới 0,5 mm. Chỗ tụ của trùng roi xanh, trùng giày và trùng biến hình theo trang hướng dẫn về lọ nuôi của Carolina Biological, không phải số đo trên một lọ nước ao. Hình các sinh vật, số cá thể ở từng giọt, việc tảo lục có nhiều ở phía sáng và giọt giữa lọ thưa sinh vật là hình minh hoạ. Tốc độ bơi đã được vẽ chậm lại nhiều so với thật để em theo dõi được.',
    tests: [
      {
        n: 'Lấy nước ở ba chỗ của lọ', short: 'Lấy ba giọt', label: 'Phần 1/4 · Lấy mẫu', say: 'Trả lời câu hỏi ở khung bên phải', hint: 'Chọn một cách làm ở khung bên phải',
        custom(api, g, env) {
          env.title(470, 44);
          const JX = 300, JY = 300; pondJar(api, g, JX, JY);
          api.text(g, JX - 226, JY - 112, 'Đèn', fs(16), '#8A5A00', 800);
          const SPOT = [[JX - 84, JY - 100, 'gần mặt nước, phía có đèn'], [JX + 10, JY + 20, 'giữa lọ'], [JX + 30, JY + 128, 'sát đáy, cạnh lá mục']], SY = [158, 292, 426], SXc = 596;
          const ring = SPOT.map((p, i) => { const q = api.g(g, p[0], p[1]); api.el('circle', { cx: 0, cy: 0, r: 17, fill: 'rgba(255,255,255,.3)', stroke: '#E8A300', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, q); api.text(q, 0, fs(16) * 0.36, String(i + 1), fs(16), '#8A5A00', 800); return q; });
          const SL = SY.map((y, i) => { const S = K.art.slide(api, g, SXc, y, 0.6); S.label(String(i + 1)).setAttribute('font-size', fs(24)); api.text(g, SXc + 6, y + 40 + fs(15.5), ['Giọt 1 · ' + SPOT[0][2], 'Giọt 2 · ' + SPOT[1][2], 'Giọt 3 · ' + SPOT[2][2]][i], fs(15.5), '#4A6A8A', 800); return S; });
          const shB = [api.el('rect', { x: 813, y: 135, width: 124, height: 9, rx: 4, fill: '#C99A6B' }, g), api.el('rect', { x: 813, y: 290, width: 124, height: 9, rx: 4, fill: '#C99A6B' }, g)];
          env.fit([28, 14, 950, 510], 'full');
          const hut = env.item(875, 95, e => { K.art.pipette(api, e); K.art.cap(api, e, 'Ống hút', 66 / 1.22); }, 1.22); hut._rest = [875, 95];
          const lamen = env.item(875, 270, e => { K.art.coverItem(api, e); K.art.cap(api, e, 'Lamen', 46 / 1.3); }, 1.3); lamen._rest = [875, 270]; capsOnShelf(api, env, [hut, lamen]);
          const liq = hut.querySelector('[data-liq]'), back = (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next), COL = ['rgba(120,180,90,.9)', 'rgba(176,206,170,.9)', 'rgba(160,150,110,.9)'];
          const list = [{
            focus: { hide: () => shB.concat([hut, lamen]), box: [28, 30, 780, 510] }, ask: {
              n: 'Trước khi hút', q: 'Lọ nước ao đã để yên cạnh đèn từ lâu. Trước khi hút nước làm tiêu bản, em có khuấy đều lọ không?', o: [
                { t: 'Không khuấy: hút nhẹ ở từng chỗ của lọ', ok: true, good: 'Trong lọ để yên, mỗi loài tụ lại ở chỗ hợp với nó. Hút nhẹ ở từng chỗ thì em biết loài nào sống ở đâu.' },
                { t: 'Khuấy thật đều rồi hút ở giữa lọ', bad: 'Khuấy làm sinh vật tản ra khắp lọ: mỗi giọt chỉ còn rất ít sinh vật và em không còn biết loài nào vốn ở chỗ nào.', sub: 'Để lọ yên và hút nhẹ ở từng chỗ.' },
                { t: 'Lắc mạnh lọ cho sinh vật nổi hết lên mặt nước', bad: 'Lắc làm sinh vật tản ra khắp lọ, cặn ở đáy vẩn lên làm đục nước, rất khó soi.', sub: 'Để lọ yên và hút nhẹ ở từng chỗ.' }]
            }
          }];
          [0, 1, 2].forEach(i => {
            list.push({ drag: hut, to: [SPOT[i][0], SPOT[i][1]], r: 60, snap: [SPOT[i][0] + 29, SPOT[i][1] - 32], say: `Kéo ống hút tới vòng số ${i + 1} (${SPOT[i][2]}) để hút một ít nước`, hint: `Kéo ống hút đang sáng thả vào vòng số ${i + 1} trong lọ`, run(next) { if (liq) liq.setAttribute('fill', COL[i]); ring[i].style.display = 'none'; NL.audio.play('pop'); api.wait(0.4, next); } });
            list.push({
              drag: hut, to: SL[i].center, r: 70, snap: [SL[i].center[0] + 29 + 6, SL[i].center[1] - 32 - 46], say: `Kéo ống hút tới lam số ${i + 1} để nhỏ một giọt`, hint: `Kéo ống hút thả vào phía trên lam số ${i + 1}`, run(next, d) {
                const S = SL[i], p = S.P(S.cu, 0); if (liq) liq.setAttribute('fill', 'rgba(0,0,0,0)');
                A.drop(api, S.g, p[0], p[1] - 70, p[1] - 4, COL[i], () => { api.el('ellipse', { cx: p[0], cy: p[1], rx: 40, ry: 14, fill: COL[i].replace('.9)', '.5)'), stroke: 'rgba(90,120,90,.5)', 'stroke-width': 1.5 }, S.lay); NL.audio.play('pop'); back(d, next); });
              }
            });
          });
          [0, 1, 2].forEach(i => list.push({ drag: lamen, to: SL[i].center, r: 70, snap: [SL[i].center[0] + 16, SL[i].center[1] - 26], say: `Kéo lamen tới đậy lên giọt nước ở lam số ${i + 1}`, hint: `Kéo lamen đang sáng thả lên lam số ${i + 1}`, run(next, d) { d.style.display = 'none'; SL[i].cover(700, () => { NL.audio.play('drop'); env.move(d, d._rest[0], d._rest[1], 10, () => { d.style.display = ''; next(); }); }); } }));
          K.steps(api, env, list, () => { env.obs('Ba tiêu bản', 'Giọt 1: gần mặt nước, phía có đèn · Giọt 2: giữa lọ · Giọt 3: sát đáy, cạnh lá mục'); env.finish('Ba tiêu bản nước ao đã sẵn sàng'); });
        }
      },
      {
        n: 'Giọt 1 · gần mặt nước, phía có đèn', short: 'Giọt 1', label: 'Phần 2/4 · Giọt 1', say: 'Kéo tiêu bản «Giọt 1» đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const I = idScene(api, g, env, { zone: 0, name: 'Giọt 1', need: ['eug', 'chl'] });
          K.steps(api, env, I.pre.concat(I.round(), I.round(), [
            I.T.ask({ q: 'Hai loài em vừa giữ ở giọt 1 giống nhau ở điểm nào?', a: 0, o: ['Đều có màu lục và bơi bằng roi', 'Đều bơi bằng lông bơi', 'Đều không có lục lạp'], whys: ['', 'Em nhớ lại hai hình phóng to: quanh tế bào có lông ngắn hay có sợi roi dài?', 'Cả hai sinh vật đều có màu lục, tức là có lục lạp.'], e: 'Tảo lục đơn bào và trùng roi xanh đều có lục lạp nên có màu lục, và đều bơi bằng roi: tảo lục có hai roi, trùng roi xanh có một roi dài.' }, '🔎 So sánh', () => env.obs('Giọt 1', 'Nhiều sinh vật màu lục bơi bằng roi: trùng roi xanh và tảo lục đơn bào'))
          ]), () => env.finish('Em đã nhận dạng xong các sinh vật ở giọt 1'));
        }
      },
      {
        n: 'Giọt 3 · sát đáy, cạnh lá mục', short: 'Giọt 3', label: 'Phần 3/4 · Giọt 3', say: 'Kéo tiêu bản «Giọt 3» đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const I = idScene(api, g, env, { zone: 2, name: 'Giọt 3', need: ['par', 'amo'], slow: true });
          const bottle = env.item(722, 196, e => K.art.bottle(api, e, 'Dung dịch|làm chậm', 'rgba(230,226,200,.85)'), 1.05); bottle.style.display = 'none';
          K.steps(api, env, I.pre.concat([
            { run(next) { I.C.show(false); next(); } },   // ẩn bảng điều khiển kính lúc hỏi, để bảng chọn không bị đẩy khỏi màn hình điện thoại
            {
              ask: {
                n: 'Bơi quá nhanh', q: 'Các sinh vật hình đế giày lao qua thị trường rất nhanh, vừa thấy đã mất. Em làm gì để quan sát kĩ được chúng?', o: [
                  { t: 'Nhỏ một giọt dung dịch làm chậm vào mép lamen', ok: true, good: 'Dung dịch làm chậm khiến các sinh vật bơi nhanh như trùng giày chậm hẳn lại, đủ để em giữ chúng trong thị trường và xem ở vật kính lớn.' },
                  { t: 'Chuyển ngay sang vật kính 40×', bad: 'Ở vật kính 40× thị trường hẹp hơn, nên sinh vật bơi nhanh càng mau ra khỏi thị trường.', sub: 'Cần làm cho sinh vật bơi chậm lại trước.' },
                  { t: 'Hơ nóng tiêu bản trên ngọn lửa', bad: 'Hơ nóng làm sinh vật chết và biến dạng: em không còn thấy chúng bơi và lấy thức ăn thế nào.', sub: 'Dùng dung dịch làm chậm, không dùng nhiệt.' }]
              }
            },
            { run(next) { I.C.show(true); next(); } },
            { drag: () => { bottle.style.display = ''; return bottle; }, to: I.stage, r: 90, snap: [I.stage[0] + 10, I.stage[1] - 64], say: 'Kéo lọ dung dịch làm chậm tới bàn kính để nhỏ một giọt vào mép lamen', hint: 'Kéo lọ dung dịch làm chậm đang sáng thả vào phía trên tiêu bản trên bàn kính', run(next, d) { A.drop(api, env.F.g, I.stage[0] + 4, I.stage[1] - 40, I.stage[1] + 6, 'rgba(230,226,200,.95)', () => { NL.audio.play('pop'); const t0 = performance.now(); api.loop((dt, now) => { const k = Math.min(1, (now - t0) / 1800); I.spec.st.rate = 1 - 0.72 * k; return k < 1; }); env.obs('Dung dịch làm chậm', 'Nhỏ một giọt vào mép lamen: sinh vật bơi chậm hẳn lại'); d.style.display = 'none'; api.wait(1.9, next); }); } }
          ], I.round(), I.round(), [
            I.T.ask({ q: 'Hai loài em vừa giữ ở giọt 3 khác hai loài ở giọt 1 ở điểm nào?', a: 0, o: ['Chúng không có màu lục, tức là không có lục lạp', 'Chúng bơi bằng roi dài hơn', 'Chúng nhỏ hơn nhiều'], whys: ['', 'Trùng giày bơi bằng lông bơi, trùng biến hình bò bằng chân giả: cả hai không có roi.', 'Em xem lại thước tỉ lệ ở các hình phóng to: trùng giày và trùng biến hình lớn hơn nhiều.'], e: 'Trùng giày và trùng biến hình không có lục lạp nên không quang hợp được: chúng lấy thức ăn từ bên ngoài. Ở sát đáy, quanh lá mục có nhiều vi khuẩn và vụn hữu cơ làm thức ăn.' }, '🔎 So sánh', () => env.obs('Giọt 3', 'Nhiều trùng giày bơi bằng lông bơi; trùng biến hình bò trên vụn lá; cả hai không có lục lạp'))
          ]), () => env.finish('Em đã nhận dạng xong các sinh vật ở giọt 3'));
        }
      },
      {
        n: 'Giọt 2 và bảng tổng kết', short: 'Tổng kết', label: 'Phần 4/4 · Tổng kết', say: 'Kéo tiêu bản «Giọt 2» đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const spec = pondSpec(env, 1); spec.st.rate = 0.5;
          const T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4 }), C = T.C;
          const NUT = ['Quang hợp', 'Ăn từ bên ngoài', 'Cả hai cách'], WHERE = ['Phía có đèn', 'Sát đáy lọ'];
          K.steps(api, env, [
            T.place('Kéo tiêu bản «Giọt 2» đặt lên bàn kính'), T.focus('Kéo thanh «Ốc chỉnh thô» tới khi ảnh hiện rõ nét'), T.obj(10), T.focus(),
            T.ask({ q: 'So với giọt 1 và giọt 3, giọt 2 (lấy ở giữa lọ) có gì khác?', a: 0, o: ['Thưa sinh vật hơn nhiều', 'Đông sinh vật hơn nhiều', 'Toàn trùng biến hình'], whys: ['', 'Em đếm thử số sinh vật trong thị trường rồi nhớ lại giọt 1 và giọt 3.', 'Em nhìn lại thị trường: có sinh vật nào bò bằng chân giả không?'], e: 'Trong lọ để yên, phần lớn sinh vật tụ ở phía có ánh sáng hoặc ở sát đáy quanh lá mục, nên giọt lấy ở giữa lọ thưa sinh vật hơn.' }, '🔎 Giọt 2', () => env.obs('Giọt 2', 'Thưa sinh vật hơn hẳn giọt 1 và giọt 3'), 'Quan sát giọt 2 (lấy ở giữa lọ) rồi trả lời câu hỏi ở khung bên phải'),
            {
              run(next) {
                C.show(false); env.say('Điền bảng tổng kết ở khung bên phải'); env.hint('Chọn từng ô rồi bấm «Kiểm tra»');
                const d = K.form(api, env, {
                  title: 'Bảng tổng kết', head: ['Sinh vật', 'Dinh dưỡng', 'Gặp nhiều ở'], rows: [
                    ['Tảo lục đơn bào', { pick: NUT, a: 0 }, { pick: WHERE, a: 0 }], ['Trùng roi xanh', { pick: NUT, a: 2 }, { pick: WHERE, a: 0 }],
                    ['Trùng giày', { pick: NUT, a: 1 }, { pick: WHERE, a: 1 }], ['Trùng biến hình', { pick: NUT, a: 1 }, { pick: WHERE, a: 1 }]],
                  why: (r, c) => (c === 1 ? ['Tảo lục đơn bào có lục lạp và sống bằng quang hợp.', 'Trùng roi xanh có lục lạp nên quang hợp được; khi thiếu ánh sáng nó lấy thức ăn từ bên ngoài.', 'Trùng giày không có lục lạp; nó ăn vi khuẩn qua rãnh miệng.', 'Trùng biến hình không có lục lạp; nó bắt mồi bằng chân giả.'][r] : 'Em nhớ lại: sinh vật này em gặp ở giọt 1 (phía có đèn) hay giọt 3 (sát đáy)?')
                }, (vals, card) => api.wait(0.8, () => { card.remove(); C.show(true); next(); }));
                // bảng ba cột: tên sinh vật giữ trên một dòng, hai ô chọn hẹp lại cho vừa khung
                d.style.maxWidth = 'min(452px, 55vw)'; d.querySelectorAll('select').forEach(x => { x.style.maxWidth = env.PH() > 1 ? '118px' : '138px'; }); d.querySelectorAll('tr td:first-child').forEach(x => { x.style.whiteSpace = 'nowrap'; x.style.textAlign = 'left'; });
              }
            },
            T.ask({ q: 'Vì sao trùng giày tụ nhiều ở sát đáy, quanh lá mục?', a: 1, o: ['Vì ở đó có nhiều ánh sáng nhất', 'Vì ở đó có nhiều vi khuẩn, là thức ăn của chúng', 'Vì chúng không bơi được'], whys: ['Đáy lọ dưới lớp lá mục là chỗ ít ánh sáng; trùng giày cũng không cần ánh sáng để sống.', '', 'Trùng giày bơi rất nhanh bằng lông bơi.'], e: 'Lá mục là thức ăn của vi khuẩn, nên quanh lá mục có rất nhiều vi khuẩn. Trùng giày ăn chủ yếu vi khuẩn nên tụ lại ở nơi nhiều thức ăn.' }, '🧠 Vì sao ở đó?', null, 'Trả lời câu hỏi ở khung bên phải'),
            { info: { k: 'Bốn cách sống trong một giọt nước', t: 'Cùng là sinh vật nhân thực đơn bào, nhưng mỗi loài một cách di chuyển (hai roi, một roi, lông bơi, chân giả) và một cách lấy chất dinh dưỡng (quang hợp, lấy thức ăn từ ngoài, hoặc cả hai).', sub: 'Chỗ ở trong lọ gắn với cách sống: loài quang hợp tìm tới ánh sáng, loài ăn vi khuẩn và vụn hữu cơ tìm tới nơi có thức ăn.' } }
          ], () => { env.concl('Tảo lục và trùng roi xanh có lục lạp, nhiều ở phía có ánh sáng; trùng giày và trùng biến hình dị dưỡng, nhiều ở sát đáy quanh lá mục'); env.finish('Em đã hoàn thành bảng tổng kết về sinh vật trong nước ao'); });
        }
      }
    ]
  });

  // =====================================================================================================
  // CÂU HỎI ÔN của Khu 1 Lab Vi sinh vật học (mỗi bài 10 câu, 4 phương án; web rút 4 câu và trộn thứ tự phương án)
  // =====================================================================================================
  NL.QUIZ = NL.QUIZ || {};
  NL.QUIZ.VS11 = [
    { q: 'Nhuộm Gram chia vi khuẩn thành hai nhóm nào?', o: ['Gram dương và Gram âm', 'Hiếu khí và kị khí', 'Cầu khuẩn và trực khuẩn', 'Tự dưỡng và dị dưỡng'], a: 0, e: 'Sau khi nhuộm Gram, vi khuẩn giữ màu tím được xếp vào nhóm Gram dương, vi khuẩn bắt màu hồng đỏ được xếp vào nhóm Gram âm.', h: 'Tên hai nhóm gắn với tên của phép nhuộm.' },
    { q: 'Sau khi nhuộm Gram, vi khuẩn Gram dương có màu gì?', o: ['Tím', 'Hồng đỏ', 'Xanh lục', 'Không màu'], a: 0, e: 'Vi khuẩn Gram dương giữ được phức tím kết tinh–iodine qua bước tẩy cồn nên có màu tím.', h: 'Nhóm này giữ được thuốc nhuộm thứ nhất.' },
    { q: 'Sau khi nhuộm Gram, Escherichia coli có màu gì và thuộc nhóm nào?', o: ['Hồng đỏ, Gram âm', 'Tím, Gram dương', 'Tím, Gram âm', 'Hồng đỏ, Gram dương'], a: 0, e: 'Escherichia coli mất màu tím khi tẩy cồn rồi bắt màu hồng đỏ của safranin. Vi khuẩn bắt màu hồng đỏ là vi khuẩn Gram âm.', h: 'Em nhớ lại lam 2 dưới vật kính 100×.' },
    { q: 'Bốn dung dịch của phép nhuộm Gram được dùng theo thứ tự nào?', o: ['Tím kết tinh, iodine, cồn, safranin', 'Safranin, cồn, iodine, tím kết tinh', 'Iodine, tím kết tinh, safranin, cồn', 'Cồn, tím kết tinh, safranin, iodine'], a: 0, e: 'Nhuộm tím kết tinh trước, rồi iodine để tạo phức, cồn để tẩy màu, cuối cùng safranin để nhuộm các tế bào đã mất màu.', h: 'Thuốc nhuộm màu tím đi trước, thuốc nhuộm màu đỏ đi sau cùng.' },
    { q: 'Trong phép nhuộm Gram, dung dịch iodine có vai trò gì?', o: ['Tạo phức với tím kết tinh trong tế bào', 'Tẩy màu tím khỏi các tế bào Gram âm', 'Nhuộm đỏ những tế bào đã bị mất màu tím', 'Cố định vết bôi vi khuẩn lên lam kính'], a: 0, e: 'Iodine kết hợp với tím kết tinh ngay trong tế bào, tạo phức tím kết tinh–iodine lớn hơn phân tử thuốc nhuộm ban đầu.', h: 'Iodine được gọi là chất cắn màu.' },
    { q: 'Bước nào của phép nhuộm Gram làm hai nhóm vi khuẩn khác màu nhau?', o: ['Tẩy màu bằng cồn', 'Nhuộm tím kết tinh', 'Nhỏ dung dịch iodine', 'Thấm khô tiêu bản'], a: 0, e: 'Trước khi tẩy cồn, cả hai nhóm đều tím. Cồn chỉ làm vi khuẩn Gram âm mất màu.', h: 'Em nhớ lại ô «Nếu soi kính lúc này»: sau bước nào thì hai chủng khác nhau?' },
    { q: 'Tẩy cồn quá lâu thì kết quả nhuộm Gram sai thế nào?', o: ['Vi khuẩn Gram dương cũng hiện màu hồng đỏ', 'Vi khuẩn Gram âm vẫn giữ nguyên màu tím đậm', 'Cả hai nhóm vi khuẩn đều không bắt màu nào', 'Vi khuẩn Gram âm chuyển sang màu xanh lam'], a: 0, e: 'Tẩy quá tay thì phức tím kết tinh–iodine bị rửa khỏi cả vi khuẩn Gram dương. Nhuộm safranin xong, cả hai nhóm đều hồng đỏ.', h: 'Tẩy càng lâu thì càng nhiều tế bào mất màu tím.' },
    { q: 'Vì sao vi khuẩn Gram dương giữ được màu tím khi tẩy cồn?', o: ['Vì thành peptidoglycan dày giữ phức màu lại', 'Vì chúng có màng ngoài chứa nhiều lipid bao bọc', 'Vì chúng hoàn toàn không có thành tế bào', 'Vì chúng lớn hơn vi khuẩn Gram âm nhiều lần'], a: 0, e: 'Thành peptidoglycan dày, nhiều lớp của vi khuẩn Gram dương giữ phức tím kết tinh–iodine lại trong tế bào.', h: 'Em nhớ lại hình cắt ngang vỏ tế bào của hai nhóm.' },
    { q: 'Cấu trúc nào chỉ có ở vỏ tế bào vi khuẩn Gram âm?', o: ['Màng ngoài', 'Màng sinh chất', 'Lớp peptidoglycan', 'Tế bào chất'], a: 0, e: 'Vi khuẩn Gram âm có thêm một màng ngoài nằm bên ngoài lớp peptidoglycan mỏng. Vi khuẩn Gram dương không có màng này.', h: 'Cấu trúc này chứa lipid và bị cồn hoà tan.' },
    { q: 'Vì sao phải hơ cố định vết bôi trước khi nhuộm Gram?', o: ['Để vi khuẩn dính chặt vào lam kính', 'Để vi khuẩn sinh sản nhanh hơn trên lam', 'Để thuốc nhuộm đổi sang màu khác', 'Để lam kính trong và sạch hơn'], a: 0, e: 'Hơ nhanh qua ngọn lửa làm vi khuẩn chết và dính vào lam kính. Vết bôi không cố định có thể trôi mất qua các lần nhuộm và rửa.', h: 'Phép nhuộm Gram có bốn lần nhỏ dung dịch và nhiều lần rửa nước.' }
  ];
  NL.QUIZ.VS12 = [
    { q: 'Buồng đếm dùng để làm gì?', o: ['Đếm tế bào trong một thể tích đã biết', 'Nuôi tế bào nấm men ở nhiệt độ ổn định qua đêm', 'Nhuộm màu tế bào nấm men', 'Đo chiều dài của từng tế bào'], a: 0, e: 'Mỗi ô của buồng đếm có diện tích và độ sâu biết trước, nên số tế bào đếm được trong ô cho biết mật độ tế bào.', h: 'Buồng đếm có các ô kẻ với kích thước biết trước.' },
    { q: 'Vì sao phải pha loãng dịch nấm men đặc trước khi đếm?', o: ['Để tế bào thưa ra, đếm được từng tế bào', 'Để tế bào nấm men to ra và dễ nhìn hơn', 'Để tế bào đã chết bắt màu xanh đậm hơn', 'Để tế bào nấm men ngừng nảy chồi trong lúc đếm'], a: 0, e: 'Dịch đặc có quá nhiều tế bào trong một ô, tế bào chồng lên nhau nên không đếm được. Pha loãng theo tỉ lệ biết trước rồi nhân ngược lại.', h: 'Em nhớ lại ảnh một ô có vài trăm tế bào.' },
    { q: 'Sau khi nhuộm xanh methylene, tế bào nấm men nào bắt màu xanh?', o: ['Tế bào đã chết', 'Tế bào còn sống', 'Tế bào đang nảy chồi', 'Mọi tế bào'], a: 0, e: 'Tế bào đã chết bắt màu xanh methylene; tế bào còn sống vẫn không màu.', h: 'Thuốc nhuộm này giúp tính tỉ lệ tế bào sống.' },
    { q: 'Một tế bào nấm men chạm vạch trên của ô đang đếm thì có tính cho ô đó không?', o: ['Không tính', 'Có tính', 'Tính là một nửa', 'Tính là hai'], a: 0, e: 'Quy ước dùng trong bài: tế bào chạm vạch dưới và vạch trái thì tính, chạm vạch trên và vạch phải thì không tính. Nhờ vậy không tế bào nào bị đếm hai lần.', h: 'Chỉ hai cạnh kề nhau được chọn để tính: vạch dưới và vạch trái.' },
    { q: 'Tế bào nấm men mang một chồi nhỏ hơn nửa tế bào mẹ thì tính là mấy tế bào?', o: ['Một', 'Hai', 'Ba', 'Không tính'], a: 0, e: 'Chồi nhỏ hơn nửa tế bào mẹ được tính chung với tế bào mẹ là một; chồi từ nửa tế bào mẹ trở lên mới tính là hai.', h: 'Chồi còn nhỏ chưa được coi là một tế bào riêng.' },
    { q: 'Mỗi ô cạnh 0,2 mm, sâu 0,1 mm của buồng đếm chứa thể tích bao nhiêu?', o: ['4 × 10⁻⁶ mL', '4 × 10⁻³ mL', '2 × 10⁻⁴ mL', '1 × 10⁻⁴ mL'], a: 0, e: '0,2 mm × 0,2 mm × 0,1 mm = 0,004 mm³. Vì 1 mm³ = 0,001 mL nên 0,004 mm³ = 4 × 10⁻⁶ mL.', h: 'Thể tích = cạnh × cạnh × độ sâu; 1 mm³ = 0,001 mL.' },
    { q: 'Trộn 9 phần dịch nấm men với 1 phần xanh methylene thì khi tính mật độ phải nhân thêm hệ số nào?', o: ['10 ÷ 9 (khoảng 1,11)', '9 ÷ 10 (đúng bằng 0,9)', '10', '9'], a: 0, e: 'Sau khi trộn, 9 phần dịch thành 10 phần, tức dịch loãng đi 10 ÷ 9 lần. Nhân ngược với hệ số này mới ra mật độ trước khi trộn.', h: 'Thể tích tăng từ 9 phần lên 10 phần.' },
    { q: 'Đếm được 95 tế bào sống trong tổng số 103 tế bào thì tỉ lệ sống khoảng bao nhiêu?', o: ['92%', '8%', '95%', '103%'], a: 0, e: 'Tỉ lệ sống = 95 ÷ 103 × 100 ≈ 92%.', h: 'Tỉ lệ sống = số tế bào sống ÷ tổng số tế bào × 100.' },
    { q: 'Trung bình mỗi ô có 10 tế bào, dịch pha loãng 20 lần, không trộn thuốc nhuộm. Mật độ dịch ban đầu là bao nhiêu?', o: ['50 triệu tế bào/mL', '2,5 triệu tế bào/mL', '200 tế bào/mL', '500 triệu tế bào/mL'], a: 0, e: '10 ÷ (4 × 10⁻⁶ mL) = 2,5 triệu tế bào/mL dịch đã pha loãng; nhân 20 được 50 triệu tế bào/mL dịch ban đầu.', h: 'Mật độ = trung bình mỗi ô ÷ thể tích một ô × độ pha loãng.' },
    { q: 'Vì sao nên đếm ít nhất khoảng 100 tế bào khi dùng buồng đếm?', o: ['Vì đếm quá ít tế bào thì sai lệch ngẫu nhiên lớn', 'Vì buồng đếm chỉ có đúng 100 ô', 'Vì tế bào nấm men luôn sống thành từng cụm 100 tế bào', 'Vì thuốc nhuộm chỉ đủ cho 100 tế bào'], a: 0, e: 'Số tế bào đếm được càng ít thì kết quả càng dao động giữa các lần đếm. Các hướng dẫn khuyên đếm ít nhất 100 tế bào (hemocytometer.org) hoặc 600 tế bào (AWRI).', h: 'Em nhớ lại bảng bốn độ pha loãng của buổi thực hành.' }
  ];
  NL.QUIZ.VS13 = [
    { q: 'Lớp «lông» trắng mọc trên lát bánh mì mốc là gì?', o: ['Các sợi nấm', 'Các sợi bông từ túi đựng bánh', 'Tinh bột kết tinh lại', 'Xác vi khuẩn'], a: 0, e: 'Nấm mốc cấu tạo từ các sợi nấm rất mảnh. Nhiều sợi đan vào nhau tạo thành lớp trông như lông tơ trên mặt bánh.', h: 'Em nhớ lại hình qua kính lúp và dưới kính hiển vi.' },
    { q: 'Các chấm đen lấm tấm trên đám mốc bánh mì là gì?', o: ['Túi bào tử', 'Rễ giả', 'Vụn bánh cháy', 'Trứng côn trùng'], a: 0, e: 'Mỗi chấm đen là một túi bào tử hình cầu nằm ở đầu một cuống. Mỗi túi chứa rất nhiều bào tử.', h: 'Dưới kính, khối cầu đen nằm ở đầu mỗi cuống.' },
    { q: 'Ở mốc bánh mì Rhizopus, phần nào bám vào bánh?', o: ['Rễ giả', 'Túi bào tử', 'Bào tử', 'Cuống mang túi bào tử'], a: 0, e: 'Rễ giả là chùm sợi ngắn, phân nhánh, mọc ở gốc các cuống và cắm vào bánh.', h: 'Phần này mọc ở gốc cuống, hướng ngược với túi bào tử.' },
    { q: 'Nấm mốc lan sang lát bánh mì khác chủ yếu bằng cách nào?', o: ['Bào tử bay theo không khí', 'Sợi nấm tự bò từ nhà này sang nhà khác', 'Nước trong bánh biến thành mốc', 'Vi khuẩn mang mốc đi'], a: 0, e: 'Bào tử nấm mốc khô, nhẹ, bay theo không khí. Rơi vào chỗ có thức ăn và đủ ẩm thì bào tử mọc thành sợi nấm mới.', h: 'Túi bào tử nứt ra để phát tán thứ gì?' },
    { q: 'Trong ba hộp bánh mì, hộp nào mốc trước?', o: ['Hộp rảy nước, để ở nhiệt độ phòng', 'Hộp không thêm nước, để ở nhiệt độ phòng', 'Hộp rảy nước, để trong tủ lạnh', 'Ba hộp mốc cùng lúc'], a: 0, e: 'Nấm mốc cần ẩm và ưa ấm. Lát bánh vừa ẩm vừa ở nhiệt độ phòng có đủ cả hai điều kiện nên mốc trước.', h: 'Nấm mốc cần hai điều kiện: ẩm và ấm.' },
    { q: 'Vì sao hộp 2 và hộp 3 phải được rảy cùng một lượng nước?', o: ['Để hai hộp chỉ khác nhau về nhiệt độ', 'Để hai hộp nặng bằng nhau', 'Để bánh ở hai hộp mềm như nhau khi ăn', 'Để tiết kiệm nước'], a: 0, e: 'Hai hộp đem so với nhau chỉ nên khác nhau ở một điều. Khi đó kết quả khác nhau là do điều đó gây ra.', h: 'Muốn biết ảnh hưởng của nhiệt độ thì các điều kiện khác phải giống nhau.' },
    { q: 'Để bánh mì trong tủ lạnh thì nấm mốc thay đổi thế nào?', o: ['Mọc chậm hơn nhiều', 'Mọc nhanh hơn ở ngoài', 'Chết hết ngay lập tức', 'Đổi sang màu xanh lục'], a: 0, e: 'Phần lớn nấm mốc ưa ấm. Ở nhiệt độ tủ lạnh, mốc mọc chậm hơn nhiều nhưng vẫn có thể mọc.', h: 'Lạnh làm chậm chứ không diệt được mốc.' },
    { q: 'Sợi nấm của mốc bánh mì Rhizopus có đặc điểm gì?', o: ['Là ống liền, không có vách ngăn ngang', 'Chia thành từng tế bào bởi các vách ngăn', 'Có lục lạp nên màu xanh lục', 'Có roi để bơi trong nước'], a: 0, e: 'Sợi nấm của Rhizopus không có vách ngăn: cả sợi là một ống liền chứa nhiều nhân.', h: 'Em nhớ lại đoạn sợi nấm soi ở vật kính 40×.' },
    { q: 'Nấm mốc lấy chất dinh dưỡng từ bánh mì bằng cách nào?', o: ['Tiết enzyme ra ngoài rồi hấp thụ', 'Quang hợp nhờ ánh sáng mặt trời', 'Nuốt từng mẩu bánh vào trong sợi nấm', 'Hút hơi nước từ không khí'], a: 0, e: 'Sợi nấm tiết enzyme ra ngoài để phân giải chất trong bánh, rồi hấp thụ các chất đã phân giải.', h: 'Nấm không có miệng và không có lục lạp.' },
    { q: 'Lát bánh mì mới có một đốm mốc nhỏ. Nên làm gì?', o: ['Bỏ cả lát bánh', 'Cắt bỏ chỗ mốc rồi ăn phần còn lại', 'Nướng lại rồi ăn', 'Rửa chỗ mốc bằng nước'], a: 0, e: 'Bánh mì xốp nên mốc có thể đã ăn sâu dưới bề mặt, rộng hơn phần mắt thấy. Bánh mì đã mốc thì nên bỏ cả.', h: 'Phần nhìn thấy chỉ là phần trên bề mặt của đám mốc.' }
  ];
  NL.QUIZ.VS14 = [
    { q: 'Trùng giày di chuyển bằng gì?', o: ['Lông bơi phủ khắp tế bào', 'Một roi dài ở phía trước tế bào', 'Chân giả thò ra từ tế bào', 'Hai roi ở phía trước tế bào'], a: 0, e: 'Trùng giày bơi nhờ rất nhiều lông bơi ngắn phủ khắp tế bào, vừa bơi vừa xoay quanh trục dọc.', h: 'Em nhớ lại hình phóng to: quanh tế bào có rất nhiều sợi ngắn.' },
    { q: 'Trùng biến hình di chuyển bằng gì?', o: ['Chân giả', 'Lông bơi', 'Một roi dài', 'Hai roi'], a: 0, e: 'Trùng biến hình thò ra các chân giả để bò và bắt mồi, nên hình dạng tế bào luôn thay đổi.', h: 'Sinh vật này không có hình dạng cố định.' },
    { q: 'Tảo lục đơn bào Chlamydomonas có mấy roi?', o: ['Hai', 'Một', 'Không có roi', 'Rất nhiều'], a: 0, e: 'Tảo lục đơn bào Chlamydomonas có hai roi ở phía trước tế bào.', h: 'Em nhớ lại hình phóng to của tế bào hình trứng màu lục.' },
    { q: 'Sinh vật nào vừa quang hợp được, vừa lấy được thức ăn từ bên ngoài?', o: ['Trùng roi xanh', 'Trùng giày', 'Trùng biến hình', 'Tảo lục đơn bào'], a: 0, e: 'Trùng roi xanh có lục lạp nên quang hợp được khi có ánh sáng; thiếu ánh sáng thì nó lấy thức ăn từ bên ngoài.', h: 'Sinh vật này hình thoi, màu lục, có một roi dài.' },
    { q: 'Vì sao trùng giày không quang hợp được?', o: ['Vì không có lục lạp', 'Vì bơi quá nhanh', 'Vì sống trong nước', 'Vì có nhân lớn và nhân nhỏ'], a: 0, e: 'Quang hợp diễn ra ở lục lạp. Trùng giày không có lục lạp nên phải lấy thức ăn từ bên ngoài, chủ yếu là vi khuẩn.', h: 'Tế bào trùng giày không có màu lục.' },
    { q: 'Thức ăn chủ yếu của trùng giày là gì?', o: ['Vi khuẩn', 'Ánh sáng', 'Lá cây tươi', 'Cát ở đáy ao'], a: 0, e: 'Trùng giày ăn chủ yếu vi khuẩn; thức ăn đi vào tế bào qua rãnh miệng.', h: 'Thức ăn này có rất nhiều quanh lá mục.' },
    { q: 'Trong lọ nước ao để yên cạnh đèn, trùng roi xanh tụ nhiều ở đâu?', o: ['Ở phía được chiếu sáng', 'Ở sát đáy, dưới lá mục', 'Ở phía tối nhất của lọ', 'Ở ngoài thành lọ'], a: 0, e: 'Trùng roi xanh cần ánh sáng để quang hợp và bơi về phía có ánh sáng.', h: 'Sinh vật này có lục lạp.' },
    { q: 'Vì sao không khuấy lọ nước ao trước khi hút nước ở từng chỗ?', o: ['Vì khuấy làm sinh vật tản ra khắp lọ', 'Vì khuấy làm nước trong lọ nóng lên nhiều', 'Vì khuấy làm sinh vật lớn lên', 'Vì khuấy làm nước đổi màu lục'], a: 0, e: 'Trong lọ để yên, mỗi loài tụ ở chỗ hợp với nó. Khuấy làm chúng tản ra, mỗi giọt chỉ còn ít sinh vật và không còn biết loài nào ở đâu.', h: 'Mục đích là biết loài nào sống ở chỗ nào của lọ.' },
    { q: 'Dung dịch làm chậm giúp gì khi quan sát trùng giày?', o: ['Làm trùng giày bơi chậm lại', 'Nhuộm màu cho trùng giày dễ thấy', 'Làm trùng giày to ra', 'Diệt vi khuẩn trong giọt nước'], a: 0, e: 'Nhỏ thêm dung dịch làm chậm thì trùng giày bơi chậm hẳn lại, nên em giữ được nó trong thị trường và xem được ở vật kính lớn.', h: 'Ở vật kính 40×, thị trường hẹp nên sinh vật bơi nhanh rất mau ra khỏi thị trường.' },
    { q: 'Trong bốn sinh vật đã quan sát, sinh vật nào nhỏ nhất?', o: ['Tảo lục đơn bào', 'Trùng roi xanh', 'Trùng giày', 'Trùng biến hình'], a: 0, e: 'Tảo lục đơn bào Chlamydomonas chỉ dài khoảng 5–12 µm, nhỏ hơn trùng roi xanh (35–55 µm), trùng giày (180–300 µm) và trùng biến hình (lúc bò dài 220–760 µm).', h: 'Em nhớ lại thước tỉ lệ ở góc các hình phóng to.' }
  ];
})();
