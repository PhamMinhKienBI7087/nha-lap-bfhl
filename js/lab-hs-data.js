// Cấu hình 23 thí nghiệm Lab Hóa sinh (bàn 6.1 dùng bài 2C có sẵn).
// Nội dung theo "Bản mô tả tính năng thí nghiệm Lab Hóa sinh". draft: true = số liệu mô phỏng chưa đối chiếu tài liệu.
(function () {
  // UP[mã] = phần dựng lại của một bài (xem khối "KHU 2 ĐẾN 5 · DỰNG LẠI" bên dưới); được ghép vào cấu hình trước khi đăng kí
  const UP = {};
  // Thầy Kiên chốt 27/12/2026 (00:00): nhãn «Bản dựng thử» giữ ở MỌI bài cho tới khi thầy duyệt bài đó.
  // APPROVED = các bài thầy đã duyệt (Khu 1: thầy xem và góp ý ngày 15/12, chốt ngày 16/12). Thầy duyệt thêm bài nào thì thêm mã bài vào đây.
  const APPROVED = ['HS11', 'HS12', 'HS13', 'HS14'];
  const D = cfg => {
    const u = UP[cfg.id];
    if (u) {
      ['tests', 'samples'].forEach(k => { if (u[k]) cfg[k] = u[k]; });
      if (u.seqAsk && cfg.seq) cfg.seq.ask = Object.assign(cfg.seq.ask || {}, u.seqAsk);
      if (u.seqItems && cfg.seq) cfg.seq.items = u.seqItems;
      if (u.seqScene && cfg.seq) cfg.seq.scene = u.seqScene;
      ['order', 'hook', 'predict'].forEach(k => { if (u[k]) cfg[k] = u[k]; });
      (u.partsPatch || []).forEach((q, i) => { if (cfg.parts && cfg.parts[i]) Object.assign(cfg.parts[i], q); });
    }
    cfg.draft = !APPROVED.includes(cfg.id);
    return NL.hs.define(cfg);
  };
  // màu dung dịch
  const CLR = 'rgba(205,232,250,.55)', BEN = '#3E8FD0', BRICK = '#B5482A', IOD = '#C8892C', BLK = '#2B2466', WHT = '#F3F2EA', YEL = '#E6D04A',
    RED = '#B3261E', PINK = '#EFB9B2', VIO = '#7B4FA6', LBL = '#9CC7EA', DBL = '#2F5FB3', GRN = '#3F8F5A', LGRN = '#BFD9B4', CHERRY = '#C2185B',
    ORG = '#D98A3B', EGG = 'rgba(245,240,205,.75)', OIL = '#E9C85A', BROWN = '#3A2A1E', PURP = '#5B3F9E', MILK = '#F4F1E4';
  const G10 = 'Sinh học 10';

  // ================= KHU 1 =================
  // ---- Khu 1: nguồn đối chiếu ghi ở Project doc claude/nguon-tham-khao-nha-lap-hoa-sinh-khu-1.md ----
  // Hình nhỏ trong thẻ "Sai nhanh, học nhanh": vẽ đúng hậu quả của cách làm sai
  const F = NL.hs.fs, A = NL.art, CL = '#CFE6F7', INK = '#1F4E79', EDGE = '#5C7389';
  const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="'Baloo 2',sans-serif" font-weight="800">${body}</svg>`;
  const lbl = (x, y, t, c, sz) => `<text x="${x}" y="${y}" font-size="${sz || 13}" text-anchor="middle" fill="${c || INK}">${t}</text>`;
  // ống nghiệm nhỏ: liq màu dung dịch; o.ppt kết tủa; o.top miếng bông hoặc giấy ở miệng ống; o.solid chất rắn ở đáy
  const mTube = (x, label, liq, o) => {
    o = o || {};
    return `<g transform="translate(${x},0)"><path d="M-13 22 L-13 92 A13 13 0 0 0 13 92 L13 22" fill="rgba(220,240,255,.35)" stroke="#8FB0CC" stroke-width="3"/>`
      + (liq ? `<path d="M-11 50 L-11 92 A11 11 0 0 0 11 92 L11 50 Z" fill="${liq}"/>` : '')
      + (o.solid ? `<path d="M-11 82 L-11 92 A11 11 0 0 0 11 92 L11 82 Q0 76 -11 82 Z" fill="${o.solid}" stroke="${EDGE}" stroke-width="1"/>` : '')
      + (o.ppt ? `<path d="M-11 86 L-11 92 A11 11 0 0 0 11 92 L11 86 Q0 80 -11 86 Z" fill="${o.ppt}" stroke="${EDGE}" stroke-width="1"/>` + [[-4, 72], [5, 64], [-2, 56], [4, 78]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.1" fill="${o.ppt}" stroke="${EDGE}" stroke-width=".7"/>`).join('') : '')
      + (o.top ? `<rect x="-13" y="10" width="26" height="13" rx="5" fill="${o.top}" stroke="${EDGE}" stroke-width="1.2"/>` : '')
      + (o.wet ? [[-6, 40], [5, 58], [-3, 74]].map(q => `<path d="M${q[0]} ${q[1]} q4 7 0 9 q-4 -2 0 -9 Z" fill="#5BB4EA"/>`).join('') : '')
      + lbl(0, 124, label) + (o.sub ? lbl(0, 140, o.sub, '#B3261E', 12) : '') + '</g>';
  };
  const pTubes = list => svg(130 * list.length, 146, list.map((a, i) => mTube(65 + 130 * i, a[0], a[1], a[2])).join(''));
  const beaker = (x, y, w, h, liq, lv) => `<path d="M${x} ${y} L${x} ${y + h - 6} Q${x} ${y + h} ${x + 6} ${y + h} L${x + w - 6} ${y + h} Q${x + w} ${y + h} ${x + w} ${y + h - 6} L${x + w} ${y}" fill="rgba(255,255,255,.5)" stroke="#8FB0CC" stroke-width="3"/>` + (liq ? `<rect x="${x + 3}" y="${y + h - lv}" width="${w - 6}" height="${lv - 3}" rx="3" fill="${liq}"/>` : '');
  const surfPic = () => {
    const mol = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#5BB4EA" stroke="#2B6CA8" stroke-width="1.5"/>`;
    const sur = (x, y) => `<path d="M${x} ${y - 6} l-4 -8 l8 -8 l-8 -8 l8 -8" fill="none" stroke="#C9742A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="7" fill="#F2C94C" stroke="#B8860B" stroke-width="1.5"/>`;
    let b = `<rect x="6" y="70" width="188" height="84" rx="8" fill="${CL}"/><rect x="206" y="70" width="188" height="84" rx="8" fill="${CL}"/>`;
    for (let i = 0; i < 9; i++) { b += mol(20 + i * 20, 80) + mol(30 + (i % 8) * 20, 100) + mol(20 + i * 20, 120) + mol(30 + (i % 8) * 20, 140); }
    for (let i = 0; i < 9; i++) { b += (i % 2 ? mol(220 + i * 20, 80) : sur(220 + i * 20, 78)) + mol(230 + (i % 8) * 20, 100) + mol(220 + i * 20, 120) + mol(230 + (i % 8) * 20, 140); }
    b += `<rect x="70" y="60" width="60" height="8" rx="4" fill="#66727F"/><rect x="270" y="136" width="60" height="8" rx="4" fill="#66727F" transform="rotate(-6 300 140)"/>`;
    b += lbl(100, 22, 'Nước sạch', INK, 14) + lbl(100, 40, 'khoảng 72 mN/m: ghim nổi', INK, 12) + lbl(300, 22, 'Có chất tẩy rửa', INK, 14) + lbl(300, 40, 'khoảng 30–40 mN/m: ghim chìm', INK, 12);
    b += lbl(100, 172, 'phân tử nước hút nhau mạnh', '#2B6CA8', 12) + lbl(300, 172, 'đầu ưa nước · đuôi kị nước', '#8A5A12', 12);
    return svg(400, 180, b);
  };
  const PIC = {
    surf: surfPic,
    hcl: () => pTubes([['Dịch tro + AgNO₃', CL, { ppt: '#FFFFFF', sub: 'kết tủa trắng' }], ['Chỉ HCl + AgNO₃', CL, { ppt: '#FFFFFF', sub: 'cũng kết tủa trắng' }]]),
    h2so4: () => pTubes([['Dịch tro + BaCl₂', CL, { ppt: '#FFFFFF', sub: 'kết tủa trắng' }], ['Chỉ H₂SO₄ + BaCl₂', CL, { ppt: '#FFFFFF', sub: 'cũng kết tủa trắng' }]]),
    oxAcid: () => pTubes([['Dịch tro còn HNO₃', CL, { sub: 'không kết tủa' }], ['Nước cất', CL, { sub: 'không kết tủa' }]]),
    oxBase: () => pTubes([['Dịch tro + NH₃', '#F4F4EE', { ppt: '#FFFFFF', sub: 'đục trước khi nhỏ oxalate' }]]),
    molyCold: () => pTubes([['Dịch tro, chưa ủ ấm', CL, { sub: 'chưa thấy màu vàng' }], ['Nước cất', CL, {}]]),
    wetTube: () => pTubes([['Ống còn ướt, chưa đun', '', { top: '#4E9BD8', wet: 1, solid: '#F1E7C6', sub: 'bông đã hoá xanh' }]]),
    upTube: () => svg(260, 150, `<g transform="rotate(-62 130 80)"><path d="M117 20 L117 118 A13 13 0 0 0 143 118 L143 20" fill="rgba(220,240,255,.35)" stroke="#8FB0CC" stroke-width="3"/><path d="M119 104 L119 118 A11 11 0 0 0 141 118 L141 104 Z" fill="#3A2A1E"/><path d="M122 34 q4 7 0 9 q-4 -2 0 -9 Z M134 58 q4 7 0 9 q-4 -2 0 -9 Z" fill="#5BB4EA"/><path d="M117 96 l9 6 l-7 7 l10 6 l-6 8" fill="none" stroke="#D9342B" stroke-width="3"/></g>` + lbl(70, 26, 'miệng ống', '#6C88A3', 12) + lbl(196, 138, 'nước chảy ngược, đáy ống nứt', '#B3261E', 12)),
    dryPaper: () => pTubes([['Ống trứng', '', { top: '#E46A6A', solid: '#3A2A1E', sub: 'quỳ khô vẫn đỏ' }], ['Ống đường', '', { top: '#E46A6A', solid: '#3A2A1E', sub: 'quỳ khô vẫn đỏ' }]]),
    dropPin: () => svg(220, 150, beaker(60, 30, 100, 100, 'rgba(91,180,234,.55)', 72) + `<path d="M110 6 L110 40 M103 32 L110 42 L117 32" fill="none" stroke="#D9342B" stroke-width="3"/><rect x="92" y="114" width="36" height="10" rx="5" fill="none" stroke="#4A5F73" stroke-width="2.6"/><rect x="99" y="116.5" width="24" height="5" rx="2.5" fill="none" stroke="#4A5F73" stroke-width="2"/>` + lbl(110, 146, 'ghim chìm xuống đáy', '#B3261E', 12)),
    eye: () => svg(260, 150, `<rect x="40" y="14" width="22" height="120" rx="3" fill="#F6E7B8" stroke="#C9A94E" stroke-width="2"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="40" y="${24 + i * 17}" width="${i % 2 ? 8 : 13}" height="2" fill="#7A5C12"/>`).join('') + `<rect x="84" y="14" width="12" height="120" rx="2" fill="rgba(255,255,255,.6)" stroke="#8FB0CC" stroke-width="2"/><rect x="86" y="74" width="8" height="58" fill="#2F80C9"/><path d="M40 75 L96 75" stroke="#2E9E5B" stroke-width="2" stroke-dasharray="4 3"/><path d="M40 98 L96 75 L200 32" fill="none" stroke="#D9342B" stroke-width="2" stroke-dasharray="5 4"/><ellipse cx="212" cy="28" rx="16" ry="10" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/><circle cx="208" cy="29" r="5" fill="${INK}"/>` + lbl(190, 96, 'nhìn chếch: đọc lệch vạch', '#B3261E', 12)),
    volume: () => svg(280, 150, `<path d="M140 124 L140 40" stroke="#4A5560" stroke-width="6"/><rect x="100" y="124" width="80" height="10" rx="4" fill="#4A5560"/><g transform="rotate(8 140 44)"><rect x="40" y="41" width="200" height="6" rx="3" fill="#6C7A89"/><path d="M52 47 L52 62 M228 47 L228 62" stroke="#6C7A89" stroke-width="2"/>${beaker(30, 62, 44, 44, 'rgba(232,196,84,.9)', 30)}${beaker(206, 62, 44, 44, 'rgba(91,180,234,.8)', 30)}</g>` + lbl(52, 124, 'Dầu: nhẹ hơn', '#B3261E', 12) + lbl(232, 142, 'Nước: nặng hơn', '#B3261E', 12) + lbl(140, 16, 'cùng thể tích', '#6C88A3', 12)),
    bulb: () => svg(240, 150, `<rect x="50" y="128" width="120" height="14" rx="5" fill="#4A5560"/><rect x="62" y="122" width="96" height="7" rx="3" fill="#E2574C"/>` + beaker(64, 40, 92, 82, 'rgba(91,180,234,.6)', 56) + `<rect x="104" y="4" width="12" height="112" rx="6" fill="#FFFFFF" stroke="#8FB0CC" stroke-width="2"/><rect x="107" y="24" width="6" height="90" fill="#D9342B"/><circle cx="110" cy="113" r="8" fill="#D9342B"/>` + lbl(196, 60, 'số đọc', '#B3261E', 12) + lbl(196, 76, 'cao bất thường', '#B3261E', 12) + lbl(196, 116, 'bầu chạm đáy', '#6C88A3', 12))
  };

  // Cảnh chuẩn bị dịch lọc tro (HS 1.1): hình đổi theo từng thao tác học sinh làm đúng
  const ashScene = (api, g) => {
    const E = (t, a, par) => api.el(t, a, par || g), hid = n => { n.style.transition = 'opacity .5s'; n.style.opacity = 0; return n; }, on = n => { n.style.opacity = 1; }, off = n => { n.style.opacity = 0; };
    const cap = (x, y, t) => api.text(g, x, y, t, F(15), INK, 700);
    E('ellipse', { cx: 170, cy: 478, rx: 160, ry: 10, fill: 'rgba(31,78,121,.08)' });
    const ppe = api.text(g, 62, 150, '🥽🧤', 34); ppe.style.transition = 'opacity .5s'; ppe.style.opacity = .22;
    // giá 5 ống nghiệm
    E('rect', { x: 190, y: 172, width: 132, height: 10, rx: 4, fill: '#C99A6B' });
    const tubes = [0, 1, 2, 3, 4].map(i => { const x = 208 + i * 24; const l = hid(E('path', { d: `M${x - 5} 142 L${x - 5} 164 A5 5 0 0 0 ${x + 5} 164 L${x + 5} 142 Z`, fill: 'rgba(150,205,245,.9)' })); E('path', { d: `M${x - 7} 116 L${x - 7} 164 A7 7 0 0 0 ${x + 7} 164 L${x + 7} 116`, fill: 'rgba(220,240,255,.3)', stroke: '#8FB0CC', 'stroke-width': 2.5 }); return l; });
    cap(256, 204, 'Giá ống nghiệm');
    // chén sứ đựng tro và lọ acid
    E('path', { d: 'M26 248 Q28 284 62 284 Q96 284 98 248 Z', fill: '#F6F3EC', stroke: '#B8B0A0', 'stroke-width': 3 });
    E('ellipse', { cx: 62, cy: 248, rx: 36, ry: 7, fill: '#FFFFFF', stroke: '#B8B0A0', 'stroke-width': 2.5 });
    const ash = E('ellipse', { cx: 62, cy: 249, rx: 29, ry: 5, fill: '#8A8A86', stroke: '#6F6F6B', 'stroke-width': 1.2 }); ash.style.transition = 'opacity .5s';
    cap(62, 306, 'Chén tro');
    E('rect', { x: 130, y: 232, width: 46, height: 52, rx: 9, fill: 'rgba(205,232,250,.75)', stroke: '#8FB0CC', 'stroke-width': 3 });
    E('rect', { x: 143, y: 216, width: 20, height: 18, rx: 3, fill: '#51667A' });
    E('rect', { x: 136, y: 248, width: 34, height: 20, rx: 3, fill: '#FFFFFF', stroke: '#B9C6D3', 'stroke-width': 1 });
    const acid = api.text(g, 153, 264, '?', F(15), INK, 800); cap(153, 306, 'Acid loãng');
    // bếp điện và cốc hoà tro
    E('rect', { x: 26, y: 452, width: 136, height: 20, rx: 7, fill: '#4A5560' });
    E('rect', { x: 40, y: 446, width: 108, height: 8, rx: 4, fill: '#8C959E' });
    const hot = hid(E('rect', { x: 40, y: 446, width: 108, height: 8, rx: 4, fill: '#E2574C' }));
    const liq = hid(E('path', { d: 'M51 388 L51 440 Q51 443 54 443 L134 443 Q137 443 137 440 L137 388 Z', fill: 'rgba(140,140,134,.6)' }));
    E('path', { d: 'M48 344 L48 440 Q48 446 54 446 L134 446 Q140 446 140 440 L140 344', fill: 'rgba(255,255,255,.4)', stroke: '#8FB0CC', 'stroke-width': 3.5 });
    E('rect', { x: 54, y: 352, width: 5, height: 80, rx: 2.5, fill: 'rgba(255,255,255,.75)' });
    const bub = hid(api.g(g, 0, 0)); [[70, 424], [88, 406], [106, 428], [120, 400], [82, 394], [112, 414]].forEach(q => E('circle', { cx: q[0], cy: q[1], r: 4, fill: 'rgba(255,255,255,.9)', stroke: '#8FB0CC', 'stroke-width': 1 }, bub));
    const co2 = hid(api.text(g, 94, 334, 'CO₂ ↑', F(13), '#6C88A3', 800));
    const steam = hid(E('path', { d: 'M70 336 q9 -11 0 -22 q-9 -11 0 -22 M94 336 q9 -11 0 -22 q-9 -11 0 -22 M118 336 q9 -11 0 -22 q-9 -11 0 -22', fill: 'none', stroke: '#B9C6D3', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
    cap(94, 496, 'Cốc hoà tro');
    // phễu, giấy lọc và bình tam giác hứng dịch lọc
    const filt = hid(E('path', { d: 'M236 438 L284 438 L297 462 Q298 467 293 467 L227 467 Q222 467 223 462 Z', fill: 'rgba(150,205,245,.9)' }));
    const drip = hid(E('rect', { x: 258, y: 392, width: 4, height: 46, fill: 'rgba(150,205,245,.95)' }));
    E('path', { d: 'M248 386 L272 386 L272 410 L300 462 Q302 470 294 470 L226 470 Q218 470 220 462 L248 410 Z', fill: 'rgba(255,255,255,.35)', stroke: '#8FB0CC', 'stroke-width': 3.5 });
    E('path', { d: 'M218 318 L302 318 L266 368 L266 394 L254 394 L254 368 Z', fill: 'rgba(255,255,255,.45)', stroke: '#8FB0CC', 'stroke-width': 3.5 });
    E('path', { d: 'M228 322 L292 322 L260 364 Z', fill: '#FFFDF5', stroke: '#D8CFB5', 'stroke-width': 1.5 });
    const res = hid(E('path', { d: 'M243 342 L277 342 L260 364 Z', fill: '#7E7E7A' }));
    cap(260, 496, 'Phễu và giấy lọc');
    return {
      step(k) {
        if (k === 1) on(ppe);
        if (k === 2) { acid.textContent = 'HNO₃'; off(ash); on(liq); on(bub); on(co2); }
        if (k === 3) { on(hot); on(steam); off(co2); }
        if (k === 4) { off(hot); off(steam); off(bub); off(liq); on(res); on(drip); on(filt); }
        if (k === 5) { off(drip); tubes.forEach(on); }
      }
    };
  };

  const ION = ['Cl⁻', 'SO₄²⁻', 'Ca²⁺', 'PO₄³⁻', 'Fe³⁺'];
  const IONE = [
    'Ag⁺ + Cl⁻ → AgCl↓. Kết tủa trắng là silver chloride (AgCl), không tan trong HNO₃ loãng.',
    'Ba²⁺ + SO₄²⁻ → BaSO₄↓. Kết tủa trắng là barium sulfate (BaSO₄), không tan trong acid.',
    'Ca²⁺ + C₂O₄²⁻ → CaC₂O₄↓. Kết tủa trắng là calcium oxalate (CaC₂O₄), không tan trong acetic acid.',
    'Kết tủa vàng là ammonium phosphomolybdate, tạo thành khi PO₄³⁻ gặp molybdate trong môi trường HNO₃ và được làm ấm.',
    'Fe³⁺ kết hợp với SCN⁻ tạo phức [Fe(SCN)]²⁺ tan, có màu đỏ; không có kết tủa.'];
  const ionQ = a => ({ q: 'Ống dịch tro có hiện tượng, ống nước cất thì không. Vậy trong tro có ion nào?', o: [ION[a], ION[(a + 1) % 5], ION[(a + 3) % 5]], a: 0, why: 'Em xem lại thuốc thử vừa dùng tạo kết tủa hoặc màu với ion nào.', e: IONE[a] });
  // năm lọ thuốc thử của HS 1.1, đứng theo một thứ tự cố định trên kệ ở mọi phép thử
  // Kệ năm lọ của bài 1.1: hai lọ tên dài không đứng cạnh nhau (nhãn khỏi chạm nhau trên màn hình hẹp) và thứ tự kệ khác thứ tự phép thử
  const ASH_R = [{ n: 'AgNO₃', c: CLR }, { n: 'ammonium oxalate', s: 'Ammonium|oxalate', c: CLR }, { n: 'BaCl₂', c: CLR }, { n: 'ammonium molybdate', s: 'Ammonium|molybdate', c: CLR }, { n: 'KSCN', c: CLR }];
  // câu chọn cách làm của phép thử PO₄³⁻, hỏi ngay sau khi nhỏ thuốc thử
  const MOLY_Q = {
    n: 'Điều kiện phép thử PO₄³⁻', q: 'Sau khi nhỏ ammonium molybdate, em làm gì để thấy rõ hiện tượng?', o: [
      { t: 'Ngâm ống vào cốc nước ấm khoảng 60 °C', ok: true, good: 'Ủ ấm khoảng 60 °C làm phản ứng tạo kết tủa vàng xảy ra nhanh và rõ. Ống nước cất được ủ cùng để so sánh.' },
      { t: 'Để ở nhiệt độ phòng và xem ngay', pic: PIC.molyCold, bad: 'Ống dịch tro vẫn gần như không màu. Ở nhiệt độ phòng, kết tủa vàng ammonium phosphomolybdate hình thành rất chậm.', sub: 'Phép thử này cần làm ấm thì kết tủa mới xuất hiện rõ.' }]
  };
  D({
    id: 'HS11', code: 'HS 1.1', name: 'Nhận biết ion khoáng trong tro', icon: '🍃', grade: G10 + ' · Các nguyên tố hoá học trong tế bào', draft: false,
    hook: 'Đốt rơm rạ xong, nông dân rắc tro bón ruộng. Trong nắm tro ấy còn lại những gì?',
    goal: 'Trong tro thực vật có những ion khoáng nào?',
    predict: { q: 'Tro đã cháy hết chất hữu cơ. Em đoán trong tro còn gì?', o: ['Không còn gì đáng kể', 'Chỉ còn carbon', 'Còn các muối khoáng'], a: 2 },
    seq: {
      title: 'Chuẩn bị dịch lọc tro', scene: ashScene,
      ask: { 1: {
        n: 'Acid hoà tro', q: 'Em hoà tro bằng dung dịch acid nào?', o: [
          { t: 'HNO₃ loãng', ok: true, good: 'HNO₃ hoà tan các muối khoáng trong tro mà không đưa thêm ion Cl⁻ hay SO₄²⁻ vào dịch lọc. Nhờ vậy, kết tủa xuất hiện ở các phép thử sau chắc chắn là do ion có sẵn trong tro.' },
          { t: 'HCl loãng', pic: PIC.hcl, bad: 'Em hoà tro bằng HCl rồi nhỏ AgNO₃: cả ống dịch tro lẫn ống chỉ có HCl đều kết tủa trắng. HCl đã đưa ion Cl⁻ vào nên không còn kết luận được tro có Cl⁻ hay không.', sub: 'Muốn tìm một ion thì hoá chất dùng trước đó không được chứa ion ấy.' },
          { t: 'H₂SO₄ loãng', pic: PIC.h2so4, bad: 'Em hoà tro bằng H₂SO₄ rồi nhỏ BaCl₂: ống nào cũng kết tủa trắng vì chính acid đã đưa ion SO₄²⁻ vào.', sub: 'Muốn tìm một ion thì hoá chất dùng trước đó không được chứa ion ấy.' }]
      } },
      items: ['Đeo kính bảo hộ và găng tay', 'Hoà tro bằng nước cất và acid loãng', 'Đun sôi nhẹ hỗn hợp', 'Lọc qua giấy lọc, lấy dịch trong', 'Chia dịch lọc vào các ống nghiệm'],
      wrong: 'Thứ tự chưa đúng. Phải hoà tan tro xong mới lọc, và lọc xong mới có dịch trong để chia ra các ống.',
      done: 'Tro sủi bọt khi gặp acid: đó là khí CO₂ từ muối carbonate trong tro. Dịch lọc đã sẵn sàng'
    },
    shelf: true, shelfOrder: ASH_R.map(b => b.n), param: 'Dịch lọc tro và nước cất (đối chứng) · 5 thuốc thử',
    samples: [{ n: 'Dịch lọc tro', s: 'Dịch tro', c: CLR }, { n: 'Nước cất (đối chứng)', s: 'Nước cất', c: CLR }],
    tests: [
      { n: 'Tìm Cl⁻ · Nhỏ AgNO₃', short: 'AgNO₃ (Cl⁻)', tag: 'Cl⁻', more: ['Kết tủa vàng', 'Sủi bọt khí'], reagent: { n: 'AgNO₃', c: CLR }, res: [{ t: 'Kết tủa trắng', c: CLR, ppt: '#FFFFFF', k: 3 }, { t: 'Trong suốt, không đổi', c: CLR, k: 0 }], infer: ionQ(0) },
      { n: 'Tìm SO₄²⁻ · Nhỏ BaCl₂', short: 'BaCl₂ (SO₄²⁻)', tag: 'SO₄²⁻', more: ['Dung dịch hoá xanh', 'Sủi bọt khí'], reagent: { n: 'BaCl₂', c: CLR }, res: [{ t: 'Kết tủa trắng', c: CLR, ppt: '#FFFFFF', k: 3 }, { t: 'Trong suốt, không đổi', c: CLR, k: 0 }], infer: ionQ(1) },
      {
        n: 'Tìm Ca²⁺ · Nhỏ ammonium oxalate', short: 'Oxalate (Ca²⁺)', tag: 'Ca²⁺', more: ['Kết tủa đỏ nâu', 'Dung dịch hoá vàng'], reagent: { n: 'ammonium oxalate', s: 'Ammonium|oxalate', c: CLR },
        pre: {
          n: 'Môi trường cho phép thử Ca²⁺', q: 'Dịch lọc đang có acid mạnh (HNO₃). Trước khi nhỏ ammonium oxalate, em làm gì?', o: [
            { t: 'Thêm NH₃ đến dư nhẹ, rồi acid hoá bằng acetic acid', ok: true, good: 'NH₃ trung hoà hết HNO₃; sau đó acetic acid tạo môi trường acid yếu. Trong môi trường này, phần vẩn đục do calcium kết hợp với phosphate tan trở lại, còn calcium oxalate thì không tan. Vì vậy kết tủa trắng xuất hiện sau khi nhỏ oxalate chỉ có thể là calcium oxalate.' },
            { t: 'Nhỏ oxalate ngay vào dịch lọc', pic: PIC.oxAcid, bad: 'Không thấy kết tủa. Calcium oxalate tan trong acid mạnh, nên trong dịch còn HNO₃ thì kết tủa không hình thành.', sub: 'Calcium oxalate không tan trong acetic acid, vì vậy phải đổi sang môi trường acetic acid.' },
            { t: 'Chỉ thêm NH₃ đến kiềm rồi nhỏ oxalate', pic: PIC.oxBase, bad: 'Vừa thêm NH₃ dịch lọc đã vẩn đục trắng trước cả khi nhỏ oxalate: trong môi trường kiềm, calcium kết tủa với phosphate có sẵn trong tro. Không phân biệt được kết tủa nào là do oxalate.', sub: 'Acid hoá lại bằng acetic acid sẽ hoà tan phần vẩn đục này mà không hoà tan calcium oxalate.' }]
        },
        res: [{ t: 'Kết tủa trắng', c: CLR, ppt: '#FFFFFF', k: 3 }, { t: 'Trong suốt, không đổi', c: CLR, k: 0 }], infer: ionQ(2)
      },
      {
        n: 'Tìm PO₄³⁻ · Nhỏ ammonium molybdate', short: 'Molybdate (PO₄³⁻)', tag: 'PO₄³⁻', more: ['Kết tủa trắng', 'Dung dịch hoá đỏ'], reagent: { n: 'ammonium molybdate', s: 'Ammonium|molybdate', c: CLR },
        // 27/12/2026: học sinh tự nhấc giá ống ngâm vào cốc nước ấm rồi tự lấy ra (trước đây là nút «Ủ ấm»); câu chọn cách làm hỏi ngay sau khi nhỏ thuốc thử
        bottles: ASH_R, missSay: n => `Lọ ${n} dùng cho phép thử khác. Em chọn lại lọ thuốc thử nhé`,
        flow: [
          { pour: ASH_R.find(b => b.n === 'ammonium molybdate'), to: CLR, say: 'Chọn đúng lọ thuốc thử trên kệ rồi kéo thả vào giá ống nghiệm' },
          { ask: MOLY_Q },
          { bath: 'Cốc nước ấm|khoảng 60 °C', seq: [['rgba(244,236,180,.45)', CLR], ['rgba(240,225,140,.65)', CLR], [{ c: 'rgba(240,225,140,.75)', ppt: '#E6C81E' }, CLR]], clock: ['bắt đầu ủ ấm', 'đang ủ ấm', 'đủ thời gian'], ms: 1100, say: 'Kéo cả giá ống thả vào cốc nước ấm khoảng 60 °C', outSay: 'Đủ thời gian rồi. Em kéo giá ống lên khỏi cốc nước ấm' }
        ],
        res: [{ t: 'Kết tủa vàng', c: 'rgba(240,225,140,.75)', ppt: '#E6C81E', k: 3 }, { t: 'Không màu, không kết tủa', c: CLR, k: 0 }], infer: ionQ(3)
      },
      { n: 'Tìm Fe³⁺ · Nhỏ KSCN', short: 'KSCN (Fe³⁺)', tag: 'Fe³⁺', more: ['Kết tủa trắng', 'Dung dịch hoá xanh lam'], reagent: { n: 'KSCN', c: CLR }, res: [{ t: 'Dung dịch hoá đỏ nhạt', c: '#E9A08F', k: 1 }, { t: 'Không màu', c: CLR, k: 0 }], infer: ionQ(4) }
    ],
    truth: 'dịch lọc tro cho kết tủa hoặc màu với cả 5 thuốc thử, tức trong tro còn nhiều muối khoáng.',
    sub: 'Ống nước cất không đổi nên hiện tượng là do ion trong tro, không phải do thuốc thử.',
    quiz: [
      { q: 'Ống nước cất trong mỗi phép thử có vai trò gì?', options: [{ t: 'Là đối chứng: cho thấy thuốc thử tự nó không tạo ra kết tủa hay màu', ok: true }, { t: 'Để pha loãng dịch lọc tro', why: 'Nước cất nằm ở ống riêng, không trộn vào dịch tro.' }, { t: 'Để rửa ống nhỏ giọt', why: 'Ống này cũng được nhỏ thuốc thử như ống dịch tro.' }], explain: 'Chỉ khi ống đối chứng không đổi thì hiện tượng ở ống dịch tro mới được quy cho ion trong tro.' },
      { q: 'Khi rót acid vào tro, hỗn hợp sủi bọt. Khí thoát ra là gì?', options: [{ t: 'CO₂, do muối carbonate trong tro phản ứng với acid', ok: true }, { t: 'O₂ còn sót lại từ lúc đốt', why: 'Khí O₂ không bị giữ lại trong tro.' }, { t: 'Hơi nước', why: 'Tro đã khô sau khi đốt.' }], explain: 'Khi đốt, một phần kim loại như K, Ca ở lại dưới dạng muối carbonate; gặp acid chúng giải phóng CO₂.' }],
    conclusion: 'Tro thực vật chứa các ion khoáng như Cl⁻, SO₄²⁻, Ca²⁺, PO₄³⁻, Fe³⁺. Đó là phần chất vô cơ của tế bào còn lại sau khi đốt hết chất hữu cơ.',
    note: 'Quy trình hoà tro bằng HNO₃ loãng, thử Ca²⁺ trong môi trường acetic acid và ủ ấm phép thử molybdate theo giáo trình phân tích hoá nông nghiệp (ĐH Wisconsin). Độ đậm của màu đỏ với KSCN phụ thuộc lượng sắt trong mẫu tro và chưa có số liệu đối chiếu.'
  });

  // ---- HS 1.2 trạm A: ba cốc nước nhìn ngang; học sinh tự tay dùng nhíp đặt ghim, rồi nhỏ nước rửa bát ----
  const STEEL = '#66727F', SOAP = '#7ED08A';
  // Cốc nước nhìn ngang. (x, yb) là tâm đáy cốc; m phóng to cả cốc. Trong cốc dùng toạ độ riêng: đáy ở y = 0, mặt nước ở y = -118.
  const cup = (api, g, x, yb, m) => {
    const c = api.g(g, x, yb); c._extra = ` scale(${m})`; api.place(c);
    const ys = -118, top = -178, W = 72;
    const surf = dip => dip ? `M${-W} ${ys} L-38 ${ys} C-29 ${ys} -29 ${ys + 7} -23 ${ys + 7} L23 ${ys + 7} C29 ${ys + 7} 29 ${ys} 38 ${ys} L${W} ${ys}` : `M${-W} ${ys} L${W} ${ys}`;
    const water = api.el('path', { d: '', fill: 'rgba(91,180,234,.5)' }, c), line = api.el('path', { d: '', fill: 'none', stroke: '#2B6CA8', 'stroke-width': 2.5 }, c);
    const setS = dip => { water.setAttribute('d', surf(dip) + ` L${W} -6 Q${W} -3 ${W - 4} -3 L${-W + 4} -3 Q${-W} -3 ${-W} -6 Z`); line.setAttribute('d', surf(dip)); };
    setS(false);
    const pin = api.g(c, 0, ys + 4); api.el('rect', { x: -22, y: -3, width: 44, height: 6, rx: 3, fill: STEEL }, pin); pin.style.display = 'none';
    api.el('path', { d: `M${-W - 3} ${top} L${-W - 3} -8 Q${-W - 3} 0 ${-W + 5} 0 L${W - 5} 0 Q${W + 3} 0 ${W + 3} -8 L${W + 3} ${top}`, fill: 'rgba(220,240,255,.18)', stroke: A.GLASS, 'stroke-width': 4 }, c);
    api.el('rect', { x: -W + 6, y: top + 12, width: 5, height: 150, rx: 2.5, fill: 'rgba(255,255,255,.6)' }, c);
    return {
      float() { setS(true); pin._extra = ''; api.place(pin, 0, ys + 4); pin.style.display = ''; },
      // ghim rơi từ mặt nước xuống đáy cốc; a0 là góc lúc đầu (90 = dựng đứng)
      sink(a0, cb) {
        setS(false); pin.style.display = ''; const t0 = performance.now(), y0 = ys + (a0 ? 18 : 4), y1 = -9;
        const f = now => { const k = Math.min(1, (now - t0) / 900), e = k * k; pin._extra = ` rotate(${a0 + (-5 - a0) * Math.min(1, k * 1.3)})`; api.place(pin, 6 * e, y0 + (y1 - y0) * e); if (k < 1) requestAnimationFrame(f); else if (cb) cb(); };
        requestAnimationFrame(f);
      }
    };
  };
  const pinStage = (api, g, env) => {
    const m = 1.45, xs = [200, 460, 720], yb = 482, ys = yb - 118 * m, cups = xs.map(x => cup(api, g, x, yb, m)), HX = 945, PY = 300, SY = 448;
    env.samples.forEach((s, i) => api.text(g, xs[i], yb - 178 * m - 18, s.s, F(17), INK, 800));
    const deco = api.g(g, 0, 0);
    api.text(deco, HX, PY - 94 * m - 16, 'Nhíp kẹp ghim giấy', F(16), INK, 800);
    api.el('rect', { x: HX - 62, y: SY + 54, width: 124, height: 9, rx: 4, fill: '#C99A6B' }, deco);
    const home = d => env.move(d, HX, PY, 350);
    const orient = v => d => { d._h.style.display = v ? 'none' : ''; d._v.style.display = v ? '' : 'none'; };
    const place = (i, vertical, say) => ({
      item: 'pin', to: [xs[i], ys - 40], snap: [xs[i], vertical ? ys - 36 * m : ys + 4 * m], r: 150, before: orient(vertical), say, hint: 'Kéo nhíp kẹp ghim đang sáng tới cốc nước đang được chỉ',
      run(done, d) {
        env.wait(0.4, () => {
          d._h.style.display = 'none'; d._v.style.display = 'none';
          if (vertical) cups[i].sink(90, () => { home(d); done(); });
          else { cups[i].float(); env.sound('pop'); env.wait(0.6, () => { home(d); done(); }); }
        });
      }
    });
    return {
      title: [550, 52], ext: [80, 30, 1025, 540], recExt: [80, 30, 840, 540], recTitle: 460, recHide: ['pin', 'soap'], recGone: [deco],
      vs: xs.map(x => ({ rx: x, ry: yb - 89 * m, rr: 124, tx: x, ty: yb + 44, ts: 30 })),
      items: [
        { id: 'pin', x: HX, y: PY, s: m, draw(d) {
          api.el('path', { d: 'M-10 -80 L-2.5 -5 M10 -80 L2.5 -5', fill: 'none', stroke: '#8D99A6', 'stroke-width': 5, 'stroke-linecap': 'round' }, d);
          api.el('rect', { x: -13, y: -94, width: 26, height: 18, rx: 6, fill: '#6B7682' }, d);
          d._h = api.el('rect', { x: -22, y: -3, width: 44, height: 6, rx: 3, fill: STEEL }, d);
          d._v = api.el('rect', { x: -3, y: -6, width: 6, height: 44, rx: 3, fill: STEEL }, d); d._v.style.display = 'none';
        } },
        { id: 'soap', x: HX, y: SY, s: 1.3, draw(d) { A.dropper(api, d, 0, 0, '', SOAP); api.text(d, 0, 66, 'Nước rửa bát', 16, INK, 800); } }
      ],
      steps: [
        place(0, false, 'Cốc 1: kéo nhíp tới, hạ ghim nằm ngang thật nhẹ lên mặt nước'),
        place(1, true, 'Cốc 2: kéo nhíp tới, lần này hạ ghim dựng đứng'),
        place(2, false, 'Cốc 3: kéo nhíp tới, hạ ghim nằm ngang như ở cốc 1'),
        { item: 'soap', to: [xs[2], ys - 40], snap: [xs[2] + 62, ys - 120], r: 150, say: 'Ghim ở cốc 3 đang nổi. Kéo lọ nước rửa bát tới, nhỏ 1 giọt xuống mặt nước cạnh ghim', hint: 'Kéo lọ nước rửa bát đang sáng tới cốc 3',
          run(done, d) { env.wait(0.3, () => A.drop(api, g, xs[2] + 62, ys - 62, ys, SOAP, () => { env.sound('pop'); env.wait(0.35, () => cups[2].sink(0, () => { env.move(d, HX, SY, 350); done(); })); })); } }
      ]
    };
  };

  // ---- HS 1.2 trạm B: 3 ống mao dẫn có bán kính trong 1,0; 0,5; 0,25 mm; thước chia tới 1 mm (4 đơn vị = 1 mm); kính lúp để đọc đáy mặt khum ----
  const capScene = (api, g) => {
    const y0 = 440, k = 4, xs = [225, 325, 425], w = [18, 10, 5], lab = ['1,0', '0,5', '0,25'], RU = '#7A5C12';
    api.el('rect', { x: 110, y: y0 - 70 * k - 6, width: 34, height: 70 * k + 16, rx: 4, fill: '#F6E7B8', stroke: '#C9A94E', 'stroke-width': 2 }, g);
    for (let mm = 0; mm <= 70; mm++) {
      api.el('rect', { x: 110, y: y0 - mm * k - (mm % 5 ? 0.5 : 1), width: mm % 10 === 0 ? 22 : (mm % 5 === 0 ? 15 : 8), height: mm % 5 ? 1 : 2, fill: RU }, g);
      if (mm % 10 === 0) api.text(g, 90, y0 - mm * k + 5, String(mm), F(13), RU, 700);
    }
    api.text(g, 112, y0 - 70 * k - 16, 'mm', F(13), RU, 700);
    // thân ống mao dẫn (dùng cho cả ống trong khay lẫn ống học sinh đang cầm)
    const glass = (par, i) => api.el('rect', { x: -w[i] / 2 - 3, y: y0 - 68 * k, width: w[i] + 6, height: 68 * k + 26, rx: 3, fill: 'rgba(255,255,255,.55)', stroke: '#9FB4C8', 'stroke-width': 2 }, par);
    const tubes = xs.map((x, i) => {
      const t = api.g(g, x, 0);
      glass(t, i);
      const c = api.el('rect', { x: -w[i] / 2, y: y0, width: w[i], height: 26, fill: '#2F80C9' }, t);
      // tên ống ghi dưới khay, để phía trên trống cho thao tác nhấc ống
      api.text(g, x, y0 + 56, lab[i] + ' mm', F(13), INK, 800);
      return { t, c, h: 0 };
    });
    api.text(g, 166, y0 + 56, 'r =', F(13), INK, 800);   // «r =» ghi một lần ở đầu hàng, ba nhãn chỉ còn số và đơn vị nên không chạm nhau trên màn hình hẹp
    const setH = (T, i, h) => { T.c.setAttribute('y', y0 - h * k); T.c.setAttribute('height', h * k + 26); };
    let lifted = -1;   // ống đang được nhấc khỏi khay (học sinh đang cầm)
    api.el('rect', { x: 170, y: y0, width: 310, height: 34, rx: 6, fill: 'rgba(47,128,201,.55)', stroke: '#2B6CA8', 'stroke-width': 2 }, g);
    api.el('rect', { x: 144, y: y0 - 1, width: 352, height: 2, fill: '#2B6CA8' }, g);
    api.text(g, 325, y0 + 82, 'Khay nước pha màu · mặt nước ở vạch 0', F(14), INK, 700);
    // kính lúp: phóng to 8 mm quanh mặt nước trong ống vừa cắm, mỗi mm một vạch có số
    const LX = 540, LY = 132, LW = 240, LH = 320, U = LH / 8, id = 'hsLens' + Math.round(Math.random() * 1e6);
    api.text(g, LX + LW / 2, LY - 12, 'Kính lúp · mắt nhìn ngang mặt nước', F(13), INK, 800);
    const cp = api.el('clipPath', { id }, g); api.el('rect', { x: LX, y: LY, width: LW, height: LH, rx: 14 }, cp);
    api.el('rect', { x: LX, y: LY, width: LW, height: LH, rx: 14, fill: '#FFFFFF' }, g);
    const lens = api.el('g', { 'clip-path': `url(#${id})` }, g);
    api.el('rect', { x: LX, y: LY, width: LW, height: LH, rx: 14, fill: 'none', stroke: INK, 'stroke-width': 3.5 }, g);
    const tip = api.text(g, LX + LW / 2, LY + LH / 2, 'Cắm một ống để đọc thước', F(13), '#6C88A3', 700);
    const link = api.el('path', { d: '', fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g), dot = api.el('circle', { r: 10, cx: 0, cy: 0, fill: 'none', stroke: INK, 'stroke-width': 2.5 }, g); dot.style.display = 'none';
    const draw = v => {
      lens.innerHTML = ''; tip.textContent = '';
      const c = Math.round(v), ym = LY + LH / 2, Y = mm => ym - (mm - c) * U, RW = 96;
      api.el('rect', { x: LX, y: LY, width: RW, height: LH, fill: '#F6E7B8' }, lens);
      for (let mm = c - 5; mm <= c + 5; mm++) {
        if (mm < 0) continue;
        const big = mm % 5 === 0, len = mm % 10 === 0 ? 44 : (big ? 34 : 20);
        api.el('rect', { x: LX + RW - len, y: Y(mm) - (big ? 1.5 : 1), width: len, height: big ? 3 : 2, fill: RU }, lens);
        api.el('rect', { x: LX + RW, y: Y(mm) - 0.5, width: LW - RW, height: 1, fill: 'rgba(122,92,18,.3)' }, lens);
        api.text(lens, LX + 28, Y(mm) + F(13) * 0.35, String(mm), F(big ? 15 : 13), RU, big ? 800 : 700);
      }
      const xa = LX + 138, xb = LX + 202, yv = Y(v), e = U * 0.4;
      api.el('path', { d: `M${xa} ${LY + LH + 6} L${xa} ${yv - e} Q${(xa + xb) / 2} ${yv + e} ${xb} ${yv - e} L${xb} ${LY + LH + 6} Z`, fill: '#2F80C9', opacity: .88 }, lens);
      api.el('rect', { x: xa - 6, y: LY, width: 6, height: LH, fill: '#9FB4C8' }, lens);
      api.el('rect', { x: xb, y: LY, width: 6, height: LH, fill: '#9FB4C8' }, lens);
    };
    return {
      cx: 300,
      // Mỗi lần đo, học sinh tự cắm ống (27/12/2026): ống của lần đo sắp tới được nhấc khỏi khay, sáng lên; học sinh kéo ống cắm lại vào khay
      hand(xi) {
        const T = tubes[xi]; lifted = xi; T.t.style.display = 'none'; setH(T, xi, 0);
        lens.innerHTML = ''; tip.textContent = 'Cắm ống vào khay'; dot.style.display = 'none'; link.setAttribute('d', '');
        // gốc toạ độ của ống đang cầm đặt ở chỗ ống gặp mặt nước, để bàn tay gợi ý và vòng đích nằm đúng ở khay
        return {
          at: [xs[xi], y0 - 64], to: [xs[xi], y0], r: 80,
          say: `Ống ${lab[xi]} mm đã được nhấc khỏi khay. Em kéo ống cắm lại vào khay nước rồi đọc thước qua kính lúp`,
          hint: 'Kéo ống mao dẫn đang sáng thả xuống khay nước',
          draw(d) { const q = api.g(d, 0, -y0); glass(q, xi); api.el('rect', { x: -w[xi] / 2 - 7, y: y0 - 68 * k + 6, width: w[xi] + 14, height: 16, rx: 5, fill: '#C99A6B', stroke: '#8A6A44', 'stroke-width': 1.5 }, q); }
        };
      },
      // học sinh đổi sang ống khác khi chưa cắm: ống đang cầm trở về khay với cột nước của lần đo trước
      unhand() { if (lifted < 0) return; const T = tubes[lifted]; T.t.style.display = ''; setH(T, lifted, T.h); lifted = -1; tip.textContent = 'Cắm một ống để đọc thước'; },
      // sau khi ống đã cắm vào khay: cột nước dâng dần rồi mới hiện kính lúp
      show(xi, vals) {
        const T = tubes[xi], v = vals[0], t0 = performance.now(), h0 = T.h, was = lifted === xi;
        lifted = -1; T.t.style.display = '';
        lens.innerHTML = ''; tip.textContent = was ? 'Cột nước đang dâng…' : 'Đang nhấc ống lên và cắm lại…'; dot.style.display = 'none'; link.setAttribute('d', '');
        const setH = h => { T.c.setAttribute('y', y0 - h * k); T.c.setAttribute('height', h * k + 26); };
        const f = now => {
          const u = was ? 0.5 + Math.max(0, now - t0) / 1500 : (now - t0) / 1200;
          if (u < 0.3) { api.place(T.t, xs[xi], -50 * (u / 0.3)); setH(h0 * (1 - u / 0.3)); }
          else if (u < 0.5) { api.place(T.t, xs[xi], -50 * (1 - (u - 0.3) / 0.2)); setH(0); }
          else if (u < 1) { api.place(T.t, xs[xi], 0); setH(v * (1 - Math.pow(1 - (u - 0.5) / 0.5, 2))); }
          else {
            api.place(T.t, xs[xi], 0); setH(v); T.h = v; draw(v);
            dot.style.display = ''; dot.setAttribute('cx', xs[xi]); dot.setAttribute('cy', y0 - v * k); link.setAttribute('d', `M${xs[xi] + 10} ${y0 - v * k} L${LX} ${LY + LH / 2}`); return;
          }
          requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      }
    };
  };
  D({
    id: 'HS12', code: 'HS 1.2', name: 'Tính chất của nước', icon: '💧', grade: G10 + ' · Nước và vai trò của nước', draft: false,
    hook: 'Con gọng vó chạy trên mặt ao mà không chìm. Mặt nước có gì đặc biệt?',
    goal: 'Liên kết hydrogen và tính phân cực tạo cho nước những tính chất gì?',
    predict: { q: 'Ghim giấy bằng thép thả lên mặt nước sẽ thế nào?', o: ['Chìm ngay', 'Nổi được nếu đặt nhẹ nằm ngang', 'Luôn nổi'], a: 1 },
    order: ['t0', 'p0', 't1'], paramLabel: 'Nội dung', param: 'Ba trạm: sức căng bề mặt · mao dẫn (3 ống, mỗi ống đo 3 lần) · dung môi',
    tests: [
      {
        n: 'Trạm A · Sức căng bề mặt', label: 'Trạm A', short: 'A · Sức căng bề mặt', more: ['Ghim lơ lửng giữa cốc nước'], stage: pinStage,
        pre: {
          n: 'Cách đặt ghim', q: 'Em đưa ghim giấy lên mặt nước bằng cách nào?', o: [
            { t: 'Dùng nhíp hạ ghim thật nhẹ xuống mặt nước', ok: true, good: 'Đặt thật nhẹ để không phá vỡ lớp phân tử nước ở bề mặt. Chính lớp này đỡ được chiếc ghim.' },
            { t: 'Cầm tay thả ghim từ trên cao xuống', pic: PIC.dropPin, bad: 'Ghim rơi xuyên qua mặt nước và chìm ngay. Va chạm mạnh đã phá lớp màng bề mặt trước khi nó kịp đỡ ghim.', sub: 'Sức căng bề mặt chỉ đỡ được vật nhẹ đặt thật êm.' }]
        },
        samples: [{ n: 'Đặt nhẹ, ghim nằm ngang', s: 'Nằm ngang', c: LBL }, { n: 'Đặt nhẹ, ghim dựng đứng', s: 'Dựng đứng', c: LBL }, { n: 'Ghim đang nổi, nhỏ 1 giọt nước rửa bát bên cạnh', s: 'Thêm nước rửa bát', c: LBL }],
        res: [{ t: 'Ghim nổi, mặt nước lõm quanh ghim', c: '#B7DBF3', pin: 'float', k: 3 }, { t: 'Ghim chìm xuống đáy', c: '#8FC0E4', pin: 'sunk', k: 0 }, { t: 'Ghim chìm xuống đáy', c: '#8FC0E4', pin: 'sunk', k: 0 }],
        infer: { q: 'Vì sao một giọt nước rửa bát làm ghim đang nổi bị chìm?', o: ['Chất tẩy rửa làm giảm sức căng bề mặt của nước', 'Chất tẩy rửa làm ghim nặng thêm', 'Chất tẩy rửa làm nước nhẹ đi'], a: 0, why: 'Khối lượng của ghim và khối lượng riêng của nước gần như không đổi.', e: 'Chất tẩy rửa làm sức căng bề mặt của nước giảm mạnh, nên mặt nước không còn đỡ nổi ghim.', pic: () => PIC.surf(), moreTitle: 'Vì sao chất tẩy rửa làm giảm sức căng bề mặt?', more: 'Ở mặt thoáng, mỗi phân tử nước chỉ bị các phân tử nước bên cạnh và phía dưới hút bằng liên kết hydrogen, nên lớp nước trên cùng co lại như một màng căng. Đó là sức căng bề mặt, ở nước sạch khoảng 72 mN/m. Màng này đỡ được ghim nằm ngang vì ghim tì lên một đoạn mặt nước dài; ghim dựng đứng chỉ chạm một chỗ rất nhỏ nên lực đỡ không đủ. Phân tử chất tẩy rửa có một đầu ưa nước và một đuôi kị nước. Chúng tập trung ở mặt thoáng: đầu ưa nước nằm trong nước, đuôi kị nước chĩa ra không khí, chiếm chỗ của các phân tử nước ở bề mặt.', moreSub: 'Các đuôi kị nước hút nhau yếu hơn nhiều so với liên kết hydrogen giữa các phân tử nước, nên sức căng bề mặt giảm còn khoảng 30 đến 40 mN/m, không còn đủ để đỡ trọng lượng của ghim.' }
      },
      {
        n: 'Trạm C · Nước là dung môi', label: 'Trạm C', short: 'C · Dung môi', more: ['Tan một phần, dung dịch đục'],
        // 27/12/2026: học sinh tự rót nước rồi tự khuấy bằng đũa thuỷ tinh (trước đây là nút «Khuấy»)
        flow: [
          { pour: { n: 'Nước', c: LBL }, to: [LBL, LBL, LBL, { c: LBL, layer: OIL }], say: 'Kéo lọ nước tới giá mẫu để rót nước vào cả bốn ống' },
          { tool: 'rod', n: 'Đũa|thuỷ tinh', seq: [[LBL, LBL, LBL, { c: LBL, layer: OIL }], [{ c: LBL }, { c: LBL }, LBL, { c: LBL, layer: OIL }]], clock: ['đang khuấy', 'khuấy đều rồi'], ms: 1100, say: 'Kéo đũa thuỷ tinh tới giá mẫu để khuấy đều từng ống' }
        ],
        samples: [{ n: 'Muối ăn', c: '#FFFFFF', solid: true }, { n: 'Đường', c: '#FBF6E6', solid: true }, { n: 'Ethanol', c: CLR }, { n: 'Dầu ăn', c: OIL, layer: OIL }],
        res: [{ t: 'Tan hết, dung dịch trong', c: LBL, k: 3 }, { t: 'Tan hết, dung dịch trong', c: LBL, k: 3 }, { t: 'Tan hết, dung dịch trong', c: LBL, k: 3 }, { t: 'Không tan, nổi thành lớp', c: LBL, layer: OIL, k: 0 }],
        infer: { q: 'Dầu ăn không tan trong nước vì phân tử dầu có đặc điểm gì?', o: ['Không phân cực nên không tạo được liên kết với phân tử nước', 'Quá nhỏ nên lọt qua giữa các phân tử nước', 'Mang điện tích âm nên bị nước đẩy ra'], a: 0, why: 'Em so với muối (chất ion) và đường, ethanol (chất phân cực) là các chất tan được.', e: 'Nước phân cực nên hoà tan tốt chất ion và chất phân cực; chất không phân cực như dầu bị tách thành lớp riêng.' }
      }
    ],
    parts: [{
      title: 'Trạm B · Mao dẫn', label: 'Trạm B', short: 'B · Mao dẫn', icon: '📏', verb: 'Nhấc ống lên, cắm lại và đọc', scene: capScene,
      read: { tol: 1, led: 'đọc qua kính lúp', ask: 'cột nước cao bao nhiêu mm?', say: 'Nhìn kính lúp: tìm vạch thước ngang với đáy mặt khum rồi nhập số ở bảng bên phải', hint: 'Đọc vạch ngang với đáy mặt khum trong kính lúp, nhập số ở bảng bên phải', wrong: 'Chưa khớp với thước. Em tìm vạch ngang với chỗ thấp nhất của mặt nước trong ống' },
      infoTitle: 'Vì sao cùng một ống mà ba lần đo không trùng nhau?', info: 'Thước chỉ chia tới 1 mm, nên mỗi lần đọc chỉ chính xác trong khoảng nửa vạch chia; mỗi lần nhấc ống lên rồi cắm lại, mặt khum cũng không dừng đúng y một chỗ. Không lần nào là «sai»: ta đo 3 lần rồi lấy trung bình, và dùng sai số chuẩn (SE) để biết trung bình đó đáng tin đến đâu.',
      pre: {
        n: 'Cách đọc thước', q: 'Khi đọc độ cao cột nước trên thước, em đặt mắt ở đâu?', o: [
          { t: 'Ngang với đáy mặt khum của cột nước', ok: true, good: 'Khi mắt ngang với đáy mặt khum, tia nhìn vuông góc với thước nên số đọc không bị lệch.' },
          { t: 'Nhìn chếch từ trên xuống', pic: PIC.eye, bad: 'Số đọc bị lệch so với giá trị thật vì tia nhìn không vuông góc với thước (sai số thị sai). Mỗi lần nhìn một góc khác, em lại được một số khác.', sub: 'Luôn đặt mắt ngang với vạch cần đọc.' }]
      },
      x: { n: 'Nghịch đảo bán kính 1/r', unit: '1/mm', pick: 'Chọn ống mao dẫn', col: 'Ống', noun: 'ống', values: [1, 2, 4], labels: ['r = 1,0 mm', 'r = 0,5 mm', 'r = 0,25 mm'] },
      series: [{ n: 'Nước', f: x => 14.84 * x }], y: { n: 'Độ cao cột nước', unit: 'mm', dp: 0, res: 1 }, noise: { sd: 0.29 }, reps: 3, min: 3, chart: 'line',
      say: 'Chọn một ống ở bảng bên phải. Ống được nhấc khỏi khay và sáng lên: em kéo ống cắm lại vào khay rồi đọc thước qua kính lúp, mỗi ống 3 lần',
      handHint: 'Chọn một ống ở bảng bên phải, rồi kéo ống đang sáng cắm vào khay nước',
      chartSay: 'Trục ngang là 1/r. Ba điểm gần như thẳng hàng: ống càng nhỏ, cột nước càng cao',
      unknown: { n: 'Ống thứ tư không ghi bán kính', v: 37, q: 'Dóng lên đồ thị, bán kính trong của ống này gần giá trị nào nhất?', o: ['0,8 mm', '0,4 mm', '0,2 mm'], a: 1, e: 'h ≈ 37 mm ứng với 1/r ≈ 2,5 trên đường thẳng, tức r ≈ 0,4 mm.' }
    }],
    truth: 'ghim nổi được khi đặt nhẹ nằm ngang, nhờ sức căng bề mặt của nước.',
    sub: 'Thép nặng hơn nước; ghim nổi vì các phân tử nước ở bề mặt liên kết hydrogen với nhau thành một lớp như màng căng.',
    quiz: [{ q: 'Mạch gỗ của cây rất nhỏ. Điều đó giúp gì cho việc đưa nước lên cao?', options: [{ t: 'Ống càng nhỏ thì lực mao dẫn nâng cột nước càng cao', ok: true }, { t: 'Ống nhỏ làm nước nhẹ đi', why: 'Khối lượng riêng của nước không đổi.' }, { t: 'Ống nhỏ làm nước bay hơi nhanh hơn', why: 'Em xem lại đồ thị độ cao theo 1/r.' }], explain: 'Độ cao cột nước mao dẫn tỉ lệ nghịch với bán kính ống.' }],
    conclusion: 'Nước có sức căng bề mặt, có tính mao dẫn (độ cao cột nước tỉ lệ nghịch với bán kính ống, h = 2γ/(ρgr)) và hoà tan tốt chất ion, chất phân cực nhưng không hoà tan chất không phân cực.',
    note: 'Giá trị chuẩn tính theo định luật Jurin với γ = 0,0728 N/m ở 20 °C, góc dính ướt coi bằng 0° (thuỷ tinh sạch). Mỗi lần đo là một lần nhấc ống lên rồi cắm lại; số đọc mỗi lần lệch ngẫu nhiên với độ lệch chuẩn 0,29 mm, bằng độ chia của thước ÷ √12 (cách tính độ không đảm bảo do độ phân giải của dụng cụ theo hướng dẫn GUM). Học sinh tự đọc thước chia 1 mm, số đọc được chấp nhận khi lệch không quá 1 mm. Sai số chuẩn (SE) = độ lệch chuẩn ÷ √(số lần đo). Ống thật bị bẩn sẽ cho cột nước thấp hơn.'
  });

  // Dầu đậu nành: nhiệt dung riêng tăng theo nhiệt độ (Garcia Rojas và cs. 2013): 1,918 ở 20 °C … 2,095 J/(g·K) ở 80 °C
  const cOil = T => 1.918 + (2.095 - 1.918) * (Math.max(20, Math.min(80, T)) - 20) / 60;
  const heat = (c, t, par) => { let T = 25; for (let i = 0; i < t; i++) T += par.P / (par.m * c(T)); return T; };
  // Cảnh đun: 2 cốc trên 2 bếp, nhiệt kế 20–80 °C (3 px = 1 °C)
  const heatScene = (api, g) => {
    // cốc và chất lỏng (dùng cho cả cốc trên bếp lẫn hai cốc học sinh đang cầm)
    const cup = (par, x, liq) => {
      api.el('rect', { x: x - 55, y: 290, width: 110, height: 122, rx: 8, fill: 'rgba(255,255,255,.5)', stroke: '#9FB4C8', 'stroke-width': 3 }, par);
      api.el('rect', { x: x - 52, y: 330, width: 104, height: 79, rx: 6, fill: liq }, par);
    };
    const mk = (x, name, liq) => {
      api.el('rect', { x: x - 80, y: 420, width: 160, height: 26, rx: 8, fill: '#4A5560' }, g);
      api.el('rect', { x: x - 60, y: 412, width: 120, height: 10, rx: 4, fill: '#E2574C' }, g);
      api.text(g, x, 474, name, F(16), '#1F4E79', 800);
      // cốc, nhiệt kế và số đọc nằm chung một nhóm: ẩn đi khi học sinh chưa đặt cốc lên bếp
      const cg = api.g(g, 0, 0);
      cup(cg, x, liq);
      api.el('rect', { x: x + 14, y: 170, width: 14, height: 215, rx: 7, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 2 }, cg);
      api.el('circle', { cx: x + 21, cy: 384, r: 11, fill: '#D9342B' }, cg);
      const col = api.el('rect', { x: x + 17, y: 360, width: 8, height: 20, fill: '#D9342B' }, cg);
      [20, 40, 60, 80].forEach(T => { api.el('rect', { x: x + 28, y: 360 - (T - 20) * 3, width: 36, height: 2, fill: '#6C88A3' }, cg); api.text(cg, x + 76, 365 - (T - 20) * 3, String(T), F(12), '#6C88A3', 700); });
      const tx = api.text(cg, x - 26, 250, '', F(20), '#B3261E', 800);
      const set = T => { const h = Math.max(0, Math.min(62, T - 20)) * 3; col.setAttribute('y', 360 - h); col.setAttribute('height', h + 20); tx.textContent = String(T).replace('.', ',') + ' °C'; };
      return { set, cg };
    };
    const WAT = 'rgba(91,180,234,.75)', OILC = 'rgba(232,196,84,.85)';
    const a = mk(230, 'Nước', WAT), b = mk(470, 'Dầu đậu nành', OILC);
    const cups = on => { a.cg.style.display = b.cg.style.display = on ? '' : 'none'; };
    return {
      show(xi, vals) { cups(true); a.set(vals[0]); b.set(vals[1]); },
      // Mỗi lượt đun, học sinh tự đặt hai cốc mới (cùng ở 25 °C) lên hai bếp cùng một lúc (27/12/2026, thay cho nút «Đun một lượt»)
      hand() {
        cups(false);
        return {
          // gốc toạ độ của hai cốc đang cầm đặt ở mặt bếp, để bàn tay gợi ý và vòng đích nằm đúng ở bếp
          at: [350, 412 - 150], to: [350, 412], r: 120,
          hint: 'Kéo hai cốc đang sáng thả xuống hai bếp',
          draw(d) {
            const q = api.g(d, 0, -412);
            api.el('rect', { x: -176, y: 404, width: 352, height: 10, rx: 5, fill: '#C99A6B', stroke: '#8A6A44', 'stroke-width': 1.5 }, q);
            cup(q, -120, WAT); cup(q, 120, OILC);
            api.text(q, -120, 280, 'Nước · 25 °C', F(15), '#1F4E79', 800); api.text(q, 120, 280, 'Dầu · 25 °C', F(15), '#1F4E79', 800);
          }
        };
      },
      unhand() { cups(true); }
    };
  };
  D({
    id: 'HS13', code: 'HS 1.3', name: 'Nhiệt dung riêng của nước', icon: '🌡️', grade: G10 + ' · Nước và vai trò của nước', draft: false,
    hook: 'Giữa trưa hè, cát trên bãi biển nóng bỏng chân nhưng nước biển vẫn mát. Vì sao?',
    goal: 'Cùng khối lượng, cùng nhiệt lượng nhận vào, nước hay dầu ăn nóng lên nhanh hơn?',
    predict: { q: 'Sau cùng một thời gian đun, cốc nào nóng hơn?', o: ['Cốc nước', 'Cốc dầu ăn', 'Hai cốc bằng nhau'], a: 1 },
    parts: [{
      title: 'Đun nước và dầu trên hai bếp giống nhau', icon: '🔥', mode: 'run', verb: 'Đun một lượt', scene: heatScene,
      handHint: 'Kéo hai cốc đang sáng đặt xuống hai bếp', handMore: 'Muốn đun thêm một lượt thì kéo hai cốc mới xuống bếp; hoặc bấm «Xem đồ thị» ở góc dưới',
      pre: [{
        n: 'Cách lấy mẫu', q: 'Để so sánh công bằng, em lấy nước và dầu như thế nào?', o: [
          { t: 'Cân để hai cốc có cùng khối lượng', ok: true, good: 'Nhiệt dung riêng tính cho một đơn vị khối lượng, nên hai chất phải có cùng khối lượng thì mới so sánh được.' },
          { t: 'Dùng ống đong để hai cốc có cùng thể tích', pic: PIC.volume, bad: 'Đặt hai cốc lên cân: cốc dầu nhẹ hơn cốc nước dù mực chất lỏng bằng nhau, vì dầu có khối lượng riêng nhỏ hơn. Dầu nóng nhanh hơn lúc này một phần chỉ vì có ít dầu hơn, nên không so sánh được.', sub: 'Nhiệt dung riêng tính cho một đơn vị khối lượng, vì vậy phải lấy cùng khối lượng.' }]
      }, {
        n: 'Vị trí nhiệt kế', q: 'Em đặt bầu nhiệt kế ở đâu trong cốc?', o: [
          { t: 'Lơ lửng giữa khối chất lỏng', ok: true, good: 'Bầu nhiệt kế nằm giữa khối chất lỏng mới đo đúng nhiệt độ của chất lỏng, không bị ảnh hưởng bởi đáy cốc đang nóng.' },
          { t: 'Chạm đáy cốc', pic: PIC.bulb, bad: 'Nhiệt kế chỉ cao bất thường ngay từ đầu. Đáy cốc tiếp xúc trực tiếp với bếp nên nóng hơn chất lỏng; số đọc lúc này là của đáy cốc.', sub: 'Bầu nhiệt kế phải nằm trọn trong chất lỏng và không chạm thành hay đáy cốc.' }]
      }],
      params: [{ key: 'm', n: 'Khối lượng mỗi chất', unit: 'g', values: [100, 150, 200], value: 200 }, { key: 'P', n: 'Công suất mỗi bếp', unit: 'W', values: [50, 100, 150], value: 100 }],
      x: { n: 'Thời gian đun', unit: 's', values: [0, 30, 60, 90, 120, 150, 180, 210] },
      series: [{ n: 'Nước', c: '#5BB4EA', f: (t, i, par) => heat(() => 4.18, t, par) }, { n: 'Dầu', c: '#F2994A', f: (t, i, par) => heat(cOil, t, par) }],
      limit: { f: (t, par) => heat(cOil, t, par) > 80, say: 'Dầu sắp vượt 80 °C nên tắt bếp ở đây cho an toàn' },
      y: { n: 'Nhiệt độ', unit: '°C', dp: 0, res: 1 }, noise: { sd: 0.29 }, reps: 3, maxReps: 6, verbMore: 'Đun thêm một lượt', min: 3, chart: 'line',
      infoTitle: 'Vì sao hai lượt đun không cho số đo trùng hẳn nhau?', info: 'Nhiệt kế chia tới 1 °C nên mỗi lần đọc có thể lệch ngẫu nhiên khoảng nửa độ chia. Vì vậy cùng một mốc thời gian, mỗi lượt cho số đọc hơi khác. Ta lấy trung bình các lượt; đun càng nhiều lượt thì sai số chuẩn (SE) càng nhỏ, tức trung bình càng đáng tin. Sau 3 lượt em có thể đun thêm, tối đa 6 lượt.',
      say: 'Chọn khối lượng và công suất bếp, rồi kéo hai cốc đặt lên hai bếp. Làm ít nhất 3 lượt đun',
      chartSay: 'So độ dốc hai đường: đường nào dốc hơn thì chất đó nóng lên nhanh hơn',
      calc(pts) {
        const a = pts[0], b = pts[pts.length - 1], dW = b.m[0] - a.m[0], dO = b.m[1] - a.m[1], f = v => v.toFixed(1).replace('.', ',') + ' J/(g·°C)';
        if (!(dW > 0 && dO > 0)) return null;
        const c = 4.18 * dW / dO;
        return {
          label: 'Nhiệt dung riêng của dầu (em tính)', q: `Từ ${a.x} s đến ${b.x} s: nước tăng ${dW.toFixed(1).replace('.', ',')} °C, dầu tăng ${dO.toFixed(1).replace('.', ',')} °C. Nước có c = 4,18 J/(g·°C). Vậy c của dầu khoảng bao nhiêu?`,
          o: [f(c / 2), f(c), '4,2 J/(g·°C)', f(4.18 * dO / dW)], a: 1,
          why: 'Cùng nhiệt lượng và cùng khối lượng thì chất tăng nhiệt độ nhiều hơn có nhiệt dung riêng nhỏ hơn.',
          e: 'Cùng Q và m nên c dầu = 4,18 × Δt nước / Δt dầu.'
        };
      }
    }],
    truth: 'dầu nóng lên nhanh hơn nước khoảng 2 lần.',
    sub: 'Nhiệt dung riêng của nước là 4,18 J/(g·°C), của dầu đậu nành khoảng 1,9 đến 2,1 J/(g·°C).',
    quiz: [{ q: 'Vì sao phải lấy nước và dầu cùng khối lượng chứ không phải cùng thể tích?', options: [{ t: 'Nhiệt dung riêng được tính cho một đơn vị khối lượng', ok: true }, { t: 'Vì dầu nhẹ hơn nên dễ tràn', why: 'Lí do nằm ở định nghĩa của đại lượng đang so sánh.' }, { t: 'Vì cân chính xác hơn ống đong', why: 'Dù dụng cụ nào chính xác hơn, đại lượng so sánh vẫn tính theo khối lượng.' }], explain: 'Q = m·c·Δt: muốn so c thì m và Q phải như nhau.' },
      { q: 'Nhiệt dung riêng cao của nước có ý nghĩa gì với cơ thể sinh vật?', options: [{ t: 'Giúp nhiệt độ cơ thể ít dao động khi môi trường nóng lên hay lạnh đi', ok: true }, { t: 'Giúp nước trong cơ thể bay hơi nhanh hơn', why: 'Bay hơi liên quan đến nhiệt hoá hơi, không phải nhiệt dung riêng.' }, { t: 'Giúp cơ thể nóng lên nhanh khi vận động', why: 'Nhiệt dung riêng cao làm nhiệt độ thay đổi chậm, không phải nhanh.' }], explain: 'Tế bào chứa nhiều nước nên phải nhận hoặc mất nhiều nhiệt thì nhiệt độ mới thay đổi đáng kể.' }],
    conclusion: 'Nước có nhiệt dung riêng cao: phải nhận nhiều nhiệt mới tăng 1 °C, vì phần lớn nhiệt dùng để phá liên kết hydrogen. Nhờ đó nước điều hoà nhiệt cho cơ thể và môi trường.',
    note: 'Mô hình: mỗi giây nhiệt độ tăng P/(m·c), nhiệt độ đầu 25 °C, bỏ qua thất thoát nhiệt (bếp thật sẽ cho độ tăng nhỏ hơn). Nhiệt dung riêng của dầu đậu nành theo Garcia Rojas và cs. (2013); nhiệt kế chia 1 °C, số đọc lệch ngẫu nhiên với độ lệch chuẩn 0,29 °C (độ chia ÷ √12, theo hướng dẫn GUM về độ phân giải của dụng cụ) rồi làm tròn tới 1 °C; chưa tính các nguồn dao động khác của thí nghiệm thật như thất thoát nhiệt. Sai số chuẩn (SE) = độ lệch chuẩn ÷ √(số lượt đun).'
  });

  // ---- HS 1.4: ống nghiệm khô kẹp nằm ngang trên giá sắt, miệng hơi chúc xuống; học sinh tự đưa đèn cồn tới đáy từng ống ----
  const CHAR = ['#E8C860', '#9A6A32', '#2B211C'];
  const lampItem = (api, x, y, s) => ({ id: 'lamp', x, y, s, draw(d) { const l = A.lamp(api, d, 0, 0); d.fire = l.fire; api.text(d, 0, 116, 'Đèn cồn', 17, INK, 800); } });
  // kind: 'char' đun khan rồi chuyển ống sang giá · 'water' bông tẩm CuSO₄ khan ở miệng ống · 'ammonia' giấy quỳ đỏ ẩm ở miệng ống
  const burnStage = kind => (api, g, env) => {
    const S = env.samples, isChar = kind === 'char', z = isChar ? 1.05 : 1.3, y = isChar ? 215 : 235, xs = isChar ? [105, 385] : [120, 500];
    const base = kind === 'ammonia' ? ['#EFE8D2', '#F3F1EA'] : ['#F1E7C6', '#FFFFFF'];
    const o = kind === 'water' ? { plug: '#F4F4F0' } : (kind === 'ammonia' ? { paper: '#E46A6A', gas: 'rgba(150,185,140,.9)' } : { gas: 'rgba(120,120,120,.75)' });
    const rg = api.g(g, 0, 0), rigs = xs.map((x, i) => A.hrig(api, rg, x, y, Object.assign({ z, solid: base[i] }, o)));
    rigs.forEach(r => r.show(false));
    const cap = kind === 'ammonia' ? ['Trứng khô + vôi tôi xút', 'Đường + vôi tôi xút'] : (isChar ? S.map(q => q.s) : ['Trứng khô', 'Đường']);
    xs.forEach((x, i) => api.text(rg, x + z * 60, y - z * 90, cap[i], F(15), INK, 800));
    // nhãn vật đặt ở miệng ống: hai dòng ngắn ngay dưới miệng ống, không chạm đèn cồn đang để bên phải
    // (nhãn chỉ hiện cùng lúc với ống nghiệm, sau khi học sinh chọn đúng cách chuẩn bị)
    const mlab = [];
    if (!isChar) rigs.forEach(r => (kind === 'water' ? ['Bông tẩm', 'CuSO₄ khan'] : ['Giấy quỳ', 'đỏ ẩm']).forEach((ln, k) => { const t = api.text(rg, r.mouth[0] + 62, r.mouth[1] + (42 + k * 15) * z, ln, F(15), '#5C7389', 700); t.style.display = 'none'; mlab.push(t); }));
    const table = rigs[0].table, LH = isChar ? [655, table - 94 * z - 2] : [890, table - 94 * z - 2];
    let vs, rackCap = null;
    if (isChar) {
      vs = env.vessels(S, 'tube', { cx: 835, yb: table, S: 1.5, gap: 112, lf: F(16) });
      vs.forEach(v => { v.node.style.display = 'none'; });
      rackCap = api.text(g, 835, table - 148 * 1.5 - 14, 'Giá ống nghiệm', F(16), '#5C7389', 700);
    } else {
      const at = r => (kind === 'water' ? r.plug : r.paper);
      vs = rigs.map(r => ({ rx: at(r)[0], ry: at(r)[1], rr: 44, tx: at(r)[0] + 4, ty: at(r)[1] - 52, ts: 28 }));
    }
    const last = i => i === xs.length - 1;
    const heat = i => ({
      item: 'lamp', to: [rigs[i].wick[0], rigs[i].wick[1] + 55 * z], snap: rigs[i].wick, r: 120 * z,
      say: `Kéo đèn cồn tới dưới đáy ống «${cap[i]}» để đun`, hint: 'Kéo đèn cồn đang sáng tới dưới đáy ống nghiệm đang được chỉ',
      run(done, d) {
        const r = rigs[i], t = r.tube, end = () => { if (last(i)) { d.fire(false); rigs.forEach(q => q.vapour(false)); env.move(d, LH[0], LH[1], 400); } done(); };
        d.fire(true); env.sound('bubble');
        if (isChar) {
          r.vapour(true); env.say(`«${cap[i]}»: mẫu ngả vàng…`);
          A.fade(c => t.setSolid(c), [base[i], CHAR[0]], 1400, () => { env.say(`«${cap[i]}»: …chuyển sang nâu…`); A.fade(c => t.setSolid(c), [CHAR[0], CHAR[1]], 1400, () => { env.say(`«${cap[i]}»: …rồi hoá đen`); A.fade(c => t.setSolid(c), [CHAR[1], CHAR[2]], 1400, () => { r.vapour(false); env.wait(0.5, end); }); }); });
        } else if (kind === 'water') {
          env.say(`Đun «${cap[i]}»: em nhìn thành ống gần miệng và miếng bông`);
          A.fade(c => t.setSolid(c), [base[i], CHAR[0], CHAR[1]], 3200);
          env.wait(0.9, () => { t.drops(true); A.fade(c => t.setPlug(c), ['#F4F4F0', '#A9CDEB', '#4E9BD8'], 2300, () => env.wait(0.5, end)); });
        } else {
          env.say(`Đun nóng mạnh «${cap[i]}»: em nhìn mẩu giấy quỳ ở miệng ống`); r.vapour(true);
          A.fade(c => t.setSolid(c), [base[i], i ? '#D9B978' : '#CDB58A'], 3000);
          if (i === 0) env.wait(0.9, () => A.fade(c => t.setPaper(c), ['#E46A6A', '#9A6CB0', '#4C6FD0'], 2300, () => env.wait(0.5, end)));
          else env.wait(3.4, end);
        }
      }
    });
    const steps = xs.map((_, i) => heat(i)), items = [lampItem(api, LH[0], LH[1], z)];
    if (isChar) xs.forEach((x, i) => {
      items.push({ id: 'tube' + i, x, y, s: z, hidden: true, draw(d) { A.htube(api, d, 0, 0, { solid: CHAR[2] }); } });
      steps.push({
        item: 'tube' + i, to: [vs[i].x, table - 110], snap: [vs[i].x - 70, table - 230], r: 105, before() { rigs[i].show(false); },
        say: `Tắt đèn, chờ ống nguội bớt. Dùng kẹp chuyển ống «${cap[i]}» sang giá ống nghiệm để nhìn rõ`, hint: 'Kéo ống nghiệm đang sáng sang giá ống nghiệm ở bên phải',
        run(done, d) { d.style.display = 'none'; vs[i].node.style.display = ''; vs[i].set(CHAR[2], { solid: true }); env.sound('pop'); done(); }
      });
    });
    const right = isChar ? 960 : 940, bottom = table + (isChar ? 72 : 40);
    // ghi hiện tượng: bài đun khan chỉ còn giá ống nghiệm (giá sắt đã dùng xong được cất đi); hai bài kia giữ nguyên hai giá sắt, cất đèn cồn
    return { title: [(75 + right) / 2, 52], ext: [75, 30, right, bottom], vs, items, steps, ready() { rigs.forEach(r => r.show(true)); mlab.forEach(t => { t.style.display = ''; }); }, recHide: ['lamp'], recGone: isChar ? [rg, rackCap] : [], recExt: isChar ? [705, 30, 965, bottom] : [75, 30, 790, bottom], recTitle: isChar ? 835 : 432 };
  };
  // Khẳng định C: ba ống mẫu trộn CuO có nút và ống dẫn khí, khí sục vào ba ống nước vôi trong
  const limeStage = (api, g, env) => {
    const S = env.samples, yb = 470, y = 195;
    const vs = env.vessels(S.map(q => ({ n: q.n, s: 'Nước vôi trong', c: q.c })), 'tube', { cx: 560, yb, S: 1.2, gap: 285, lf: F(14) });
    const cap = ['Trứng khô + CuO', 'Đường + CuO', 'Chỉ có CuO (đối chứng)'], sol = ['#4A4038', '#3E3E40', '#2A2A2C'];
    const rigs = vs.map((v, i) => {
      const x = v.x - 192, r = A.hrig(api, g, x, y, { L: 125, solid: sol[i], stopper: true }), m = r.mouth;
      api.text(g, x + 70, y - 90, cap[i], F(14), INK, 800);
      const dpath = `M${m[0] + 4} ${m[1] + 1} L${v.x - 30} ${m[1] + 4} Q${v.x} ${m[1] + 6} ${v.x} ${m[1] + 38} L${v.x} ${yb - 50}`;
      api.el('path', { d: dpath, fill: 'none', stroke: A.GLASS, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      api.el('path', { d: dpath, fill: 'none', stroke: 'rgba(255,255,255,.8)', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
      Object.assign(v, { tx: v.x + 44, ty: v.top + 34, ts: 26 });
      return r;
    });
    const LH = [165, yb - 96];
    return {
      title: [490, 52], ext: [60, 30, 920, yb + 62], vs, items: [lampItem(api, LH[0], LH[1], 1)], recHide: ['lamp'],
      steps: rigs.map((r, i) => ({
        item: 'lamp', to: [r.wick[0], r.wick[1] + 55], snap: r.wick, r: 115,
        say: `Kéo đèn cồn tới dưới đáy ống «${cap[i]}» để đun`, hint: 'Kéo đèn cồn đang sáng tới dưới đáy ống nghiệm đang được chỉ',
        run(done, d) {
          const v = vs[i], end = () => { if (i === rigs.length - 1) { d.fire(false); env.move(d, LH[0], LH[1], 400); } done(); };
          d.fire(true); env.sound('bubble');
          if (i < 2) {
            env.say(`Đun «${cap[i]}»: khí sinh ra sục vào ống nước vôi trong bên cạnh`); A.bubbles(api, g, v.x, yb - 56, yb - 92, 3200, 7);
            env.wait(1.3, () => v.set(CLR, { milky: true })); env.wait(2.6, () => v.set(CLR, { milky: true, ppt: '#FFFFFF' })); env.wait(3.5, end);
          } else {
            env.say('Đun ống chỉ có CuO: lúc đầu có vài bọt khí do không khí trong ống nóng lên nở ra'); A.bubbles(api, g, v.x, yb - 56, yb - 92, 900, 4);
            env.wait(3.0, end);
          }
        }
      }))
    };
  };
  D({
    id: 'HS14', code: 'HS 1.4', name: 'Nhận biết nguyên tố C, H, N', icon: '⚛️', grade: G10 + ' · Các nguyên tố hoá học trong tế bào', draft: false,
    hook: 'Miếng thịt nướng quá lửa thì cháy đen và khét. Màu đen và mùi khét ấy cho biết điều gì?',
    goal: 'Làm sao chứng minh chất hữu cơ của tế bào chứa C, H và N?',
    predict: { q: 'Mẫu nào làm giấy quỳ đỏ ẩm hoá xanh khi đun nóng với vôi tôi xút?', o: ['Cả lòng trắng trứng và đường', 'Chỉ lòng trắng trứng', 'Chỉ đường', 'Không mẫu nào'], a: 1 },
    param: 'Bột lòng trắng trứng khô và đường kính · 4 phép thử',
    samples: [{ n: 'Bột lòng trắng trứng khô', s: 'Trứng khô', c: '#F1E7C6', solid: true }, { n: 'Đường kính', s: 'Đường', c: '#FFFFFF', solid: true }],
    tests: [
      {
        n: 'Đun khan mẫu · Màu của mẫu', short: 'Đun khan', more: ['Mẫu chảy lỏng, vẫn màu trắng', 'Mẫu bay hơi hết'], stage: burnStage('char'),
        pre: {
          n: 'Chuẩn bị ống nghiệm', q: 'Em chuẩn bị ống nghiệm để đun mẫu rắn như thế nào?', o: [
            { t: 'Ống khô, kẹp nằm ngang, miệng hơi chúc xuống', ok: true, good: 'Ống khô để chắc chắn hơi nước (nếu có) là do mẫu sinh ra. Miệng ống hơi chúc xuống để nước ngưng không chảy ngược về đáy ống đang nóng làm nứt ống.' },
            { t: 'Ống vừa rửa, còn ướt', pic: PIC.wetTube, bad: 'Bông tẩm CuSO₄ khan ở miệng ống hoá xanh ngay cả khi chưa đun mẫu. Nước có sẵn trong ống làm em không còn kết luận được hơi nước có sinh ra từ mẫu hay không.', sub: 'Muốn chứng minh mẫu có H thì dụng cụ phải khô hoàn toàn.' },
            { t: 'Ống khô, miệng chếch lên cao', pic: PIC.upTube, bad: 'Hơi nước ngưng thành giọt ở miệng ống rồi chảy ngược về đáy ống đang nóng. Ống nghiệm nứt vỡ.', sub: 'Khi đun chất rắn, miệng ống luôn hơi chúc xuống và không hướng về phía người.' }]
        },
        res: [{ t: 'Mẫu chuyển vàng, nâu rồi đen', c: BROWN, solid: true, k: 3 }, { t: 'Mẫu chuyển vàng, nâu rồi đen', c: BROWN, solid: true, k: 3 }],
        infer: { q: 'Mẫu hoá đen như than gợi ý chất hữu cơ chứa nguyên tố nào?', o: ['Carbon (C)', 'Hydrogen (H)', 'Nitrogen (N)'], a: 0, why: 'Chất rắn màu đen còn lại sau khi đun khan là than.', e: 'Than là carbon. Màu đen mới là dấu hiệu gợi ý; phép thử tiếp theo với CuO và nước vôi trong sẽ khẳng định.' }
      },
      {
        n: 'Khẳng định C · CuO và nước vôi trong', short: 'CuO + nước vôi trong', more: ['Nước vôi hoá xanh lam'], stage: limeStage,
        samples: [{ n: 'Nước vôi nhận khí từ ống trứng + CuO', s: 'Trứng + CuO', c: CLR }, { n: 'Nước vôi nhận khí từ ống đường + CuO', s: 'Đường + CuO', c: CLR }, { n: 'Nước vôi nhận khí từ ống chỉ có CuO (đối chứng)', s: 'Chỉ CuO', c: CLR }],
        res: [{ t: 'Nước vôi trong vẩn đục trắng', c: CLR, milky: true, ppt: '#FFFFFF', k: 3 }, { t: 'Nước vôi trong vẩn đục trắng', c: CLR, milky: true, ppt: '#FFFFFF', k: 3 }, { t: 'Nước vôi vẫn trong', c: CLR, k: 0 }],
        infer: { q: 'Khí làm nước vôi trong vẩn đục là CO₂. Ống chỉ có CuO không tạo khí này. Vậy carbon trong CO₂ đến từ đâu?', o: ['Từ mẫu hữu cơ: mẫu chứa carbon (C)', 'Từ CuO', 'Từ nước vôi trong'], a: 0, why: 'Em so với ống đối chứng chỉ có CuO.', e: 'CuO oxi hoá carbon của mẫu thành CO₂; CO₂ gặp Ca(OH)₂ tạo CaCO₃ kết tủa trắng. Đây là bằng chứng hoá học khẳng định cả protein và đường đều chứa C.' }
      },
      {
        n: 'Tìm H · Bông tẩm CuSO₄ khan', short: 'Bông CuSO₄ khan', stage: burnStage('water'), more: ['Bông vẫn trắng', 'Bông chuyển đen'], samples: [{ n: 'Bông ở ống lòng trắng trứng', s: 'Ống trứng', c: '#F4F4F0' }, { n: 'Bông ở ống đường', s: 'Ống đường', c: '#F4F4F0' }],
        res: [{ t: 'Bông trắng chuyển xanh lam', c: '#4E9BD8', k: 3 }, { t: 'Bông trắng chuyển xanh lam', c: '#4E9BD8', k: 3 }],
        infer: { q: 'CuSO₄ khan màu trắng hoá xanh lam khi gặp nước. Hiện tượng này chứng tỏ mẫu chứa nguyên tố nào?', o: ['Hydrogen (H), vì đun mẫu sinh ra hơi nước', 'Carbon (C), vì đun mẫu sinh ra CO₂', 'Đồng (Cu), vì bông có màu xanh'], a: 0, why: 'Chất làm CuSO₄ khan đổi màu là nước. Nước gồm những nguyên tố nào?', e: 'Hơi nước (H₂O) sinh ra khi đun mẫu khô chứng tỏ trong mẫu có H.' }
      },
      {
        n: 'Tìm N · Đun nóng với vôi tôi xút', short: 'Vôi tôi xút + quỳ đỏ ẩm', stage: burnStage('ammonia'), more: ['Quỳ mất màu, hoá trắng'], samples: [{ n: 'Giấy quỳ ở ống lòng trắng trứng', s: 'Ống trứng', c: '#E46A6A' }, { n: 'Giấy quỳ ở ống đường', s: 'Ống đường', c: '#E46A6A' }],
        pre: {
          n: 'Chuẩn bị giấy quỳ', q: 'Giấy quỳ đỏ đặt ở miệng ống cần được chuẩn bị thế nào?', o: [
            { t: 'Nhúng nước cất cho ẩm', ok: true, good: 'Khí NH₃ phải tan vào nước mới tạo môi trường base làm quỳ đỏ hoá xanh, nên giấy quỳ phải ẩm.' },
            { t: 'Để khô', pic: PIC.dryPaper, bad: 'Đun xong, giấy quỳ ở cả hai ống đều không đổi màu, dù ở ống lòng trắng trứng có mùi khai. Khí NH₃ phải tan vào nước mới tạo môi trường base làm quỳ đổi màu.', sub: 'Chất chỉ thị trên giấy quỳ chỉ đổi màu trong dung dịch, nên giấy phải ẩm.' }]
        },
        res: [{ t: 'Quỳ đỏ hoá xanh', c: '#4C6FD0', k: 3 }, { t: 'Quỳ không đổi màu', c: '#E46A6A', k: 0 }],
        infer: { q: 'Khí làm quỳ ẩm hoá xanh là NH₃. Điều này chứng tỏ lòng trắng trứng (protein) chứa nguyên tố nào mà đường không có?', o: ['Nitrogen (N)', 'Oxygen (O)', 'Hydrogen (H)'], a: 0, why: 'Em so thành phần của NH₃ với kết quả ở ống đường.', e: 'Khi đun nóng mạnh với vôi tôi xút, nitrogen trong protein thoát ra dưới dạng NH₃. Đường chỉ gồm C, H, O nên không cho NH₃.' }
      }
    ],
    chartTest: 3,
    truth: 'chỉ lòng trắng trứng (protein) sinh khí NH₃ làm quỳ ẩm hoá xanh.',
    sub: 'Đường chỉ gồm C, H, O nên không cho NH₃.',
    quiz: [
      { q: 'Vì sao giấy quỳ đặt ở miệng ống phải được làm ẩm?', options: [{ t: 'Khí NH₃ phải tan vào nước mới tạo môi trường base làm quỳ đổi màu', ok: true }, { t: 'Giấy ẩm thì không bị cháy', why: 'Giấy đặt ở miệng ống, xa ngọn lửa.' }, { t: 'Nước làm khí thoát ra nhanh hơn', why: 'Hãy nghĩ tới điều kiện để chất chỉ thị đổi màu.' }], explain: 'NH₃ tan trong nước tạo dung dịch có tính base.' },
      { q: 'Đường cũng là chất hữu cơ nhưng không cho NH₃. Điều đó nói gì về thành phần nguyên tố của carbohydrate so với protein?', options: [{ t: 'Carbohydrate chỉ gồm C, H, O; protein có thêm N', ok: true }, { t: 'Carbohydrate không chứa H', why: 'Bông CuSO₄ khan ở ống đường cũng hoá xanh.' }, { t: 'Protein không chứa C', why: 'Mẫu lòng trắng trứng cũng hoá đen khi đun khan.' }], explain: 'Ba phép thử cho thấy cả hai mẫu có C và H, riêng protein có N.' }],
    conclusion: 'Mẫu hoá đen gợi ý có C, và khí CO₂ làm nước vôi trong vẩn đục khẳng định có C; hơi nước làm CuSO₄ khan hoá xanh chứng tỏ có H; khí NH₃ làm quỳ ẩm hoá xanh chứng tỏ protein có N.',
    note: 'Ba phép thử là phân tích định tính nguyên tố cơ bản: than hoá và CuO với nước vôi trong (C qua CO₂), CuSO₄ khan (H qua hơi nước), vôi tôi xút với giấy quỳ đỏ ẩm (N qua NH₃).'
  });

  // =====================================================================================================
  // HÌNH CẢNH RIÊNG (18/12/2026): quy trình có hình dụng cụ đổi theo từng bước, và phép đo cho thấy hiện tượng
  // thay cho «máy hiện số». Mỗi hàm trả về { step(k) } cho quy trình hoặc { cx, show(xi, vals) } cho phép đo.
  // =====================================================================================================
  const SC = (api, g) => {
    const E = (t, a, par) => api.el(t, a, par || g);
    const hid = n => { n.style.transition = 'opacity .5s'; n.style.opacity = 0; return n; }, on = n => { n.style.opacity = 1; }, off = n => { n.style.opacity = 0; };
    const cap = (x, y, t, par) => api.text(par || g, x, y, t, F(13), INK, 700);
    const beaker = (x, y, w, h, par) => E('path', { d: `M${x - w / 2} ${y - h} L${x - w / 2} ${y - 6} Q${x - w / 2} ${y} ${x - w / 2 + 6} ${y} L${x + w / 2 - 6} ${y} Q${x + w / 2} ${y} ${x + w / 2} ${y - 6} L${x + w / 2} ${y - h}`, fill: 'rgba(255,255,255,.4)', stroke: '#8FB0CC', 'stroke-width': 3.5 }, par);
    const liquid = (x, y, w, h, fill, par) => E('path', { d: `M${x - w / 2 + 3} ${y - h} L${x - w / 2 + 3} ${y - 6} Q${x - w / 2 + 3} ${y - 3} ${x - w / 2 + 7} ${y - 3} L${x + w / 2 - 7} ${y - 3} Q${x + w / 2 - 3} ${y - 3} ${x + w / 2 - 3} ${y - 6} L${x + w / 2 - 3} ${y - h} Z`, fill }, par);
    return { E, hid, on, off, cap, beaker, liquid };
  };
  // ---- HS 3.4: nấu xà phòng ----
  const soapScene = (api, g) => {
    const { E, hid, on, off, cap, beaker, liquid } = SC(api, g);
    E('ellipse', { cx: 170, cy: 486, rx: 160, ry: 10, fill: 'rgba(31,78,121,.08)' });
    const ppe = api.text(g, 60, 150, '🥽🧤', 34); ppe.style.transition = 'opacity .5s'; ppe.style.opacity = .22;
    // bếp điện và bát sứ
    E('rect', { x: 30, y: 452, width: 150, height: 22, rx: 7, fill: '#4A5560' }); E('rect', { x: 44, y: 446, width: 122, height: 8, rx: 4, fill: '#8C959E' });
    const hot = hid(E('rect', { x: 44, y: 446, width: 122, height: 8, rx: 4, fill: '#E2574C' }));
    const oil = hid(E('path', { d: 'M52 408 Q56 440 105 440 Q154 440 158 408 Z', fill: '#EAD27A' }));
    const mix = hid(E('path', { d: 'M52 408 Q56 440 105 440 Q154 440 158 408 Z', fill: '#F4ECCF' }));
    E('path', { d: 'M40 396 Q46 446 105 446 Q164 446 170 396 Z', fill: 'rgba(246,243,236,.55)', stroke: '#B8B0A0', 'stroke-width': 3.5 });
    const rod = hid(E('line', { x1: 150, y1: 330, x2: 96, y2: 430, stroke: '#9CC4DF', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    const steam = hid(E('path', { d: 'M76 388 q9 -11 0 -22 q-9 -11 0 -22 M105 388 q9 -11 0 -22 q-9 -11 0 -22 M134 388 q9 -11 0 -22 q-9 -11 0 -22', fill: 'none', stroke: '#B9C6D3', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
    cap(105, 498, 'Bát sứ trên bếp');
    // ba lọ hoá chất
    [['Dầu ăn', '#EAD27A', 40], ['Ethanol', 'rgba(205,232,250,.8)', 100], ['NaOH', 'rgba(205,232,250,.8)', 160]].forEach(q => { E('rect', { x: q[2] - 17, y: 236, width: 34, height: 44, rx: 7, fill: q[1], stroke: '#8FB0CC', 'stroke-width': 3 }); E('rect', { x: q[2] - 8, y: 222, width: 16, height: 15, rx: 3, fill: '#51667A' }); cap(q[2], 300, q[0]); });
    // cốc nước muối bão hoà và đĩa hứng xà phòng
    const brine = liquid(262, 446, 96, 70, 'rgba(190,225,245,.75)'); beaker(262, 446, 96, 96);
    const soap = hid(E('rect', { x: 219, y: 366, width: 86, height: 14, rx: 5, fill: '#FDFCF6', stroke: '#C9C3B0', 'stroke-width': 1.5 }));
    cap(262, 468, 'Cốc NaCl bão hoà');
    E('ellipse', { cx: 262, cy: 268, rx: 50, ry: 9, fill: '#FFFFFF', stroke: '#B9C6D3', 'stroke-width': 2.5 });
    const cake = hid(E('path', { d: 'M232 264 Q236 244 262 244 Q288 244 292 264 Z', fill: '#FDFCF6', stroke: '#C9C3B0', 'stroke-width': 1.5 }));
    cap(262, 300, 'Mặt kính đồng hồ');
    return { step(k) {
      if (k === 1) on(ppe);
      if (k === 2) on(oil);
      if (k === 3) { on(hot); on(steam); on(rod); off(oil); on(mix); }
      if (k === 4) { off(hot); off(steam); off(rod); off(mix); on(soap); }
      if (k === 5) { off(soap); on(cake); }
    } };
  };
  // ---- HS 4.1: tách chiết DNA ----
  const dnaScene = (api, g) => {
    const { E, hid, on, off, cap, beaker, liquid } = SC(api, g);
    E('ellipse', { cx: 170, cy: 486, rx: 160, ry: 10, fill: 'rgba(31,78,121,.08)' });
    // cối sứ và chày
    const liver = E('ellipse', { cx: 82, cy: 196, rx: 26, ry: 10, fill: '#8A3A2E' }); liver.style.transition = 'opacity .5s';
    const mush = hid(E('path', { d: 'M48 184 Q52 210 82 210 Q112 210 116 184 Z', fill: '#C98A78' }));
    E('path', { d: 'M38 172 Q44 220 82 220 Q120 220 126 172 Z', fill: 'rgba(246,243,236,.55)', stroke: '#B8B0A0', 'stroke-width': 3.5 });
    const pestle = hid(api.g(g, 0, 0)); E('line', { x1: 124, y1: 122, x2: 92, y2: 190, stroke: '#D9D2C3', 'stroke-width': 10, 'stroke-linecap': 'round' }, pestle);
    cap(82, 242, 'Cối và chày');
    // phễu lót vải trên cốc
    const filt = hid(liquid(82, 446, 92, 46, '#E6C9B8')); beaker(82, 446, 92, 90);
    E('path', { d: 'M40 300 L124 300 L92 342 L92 366 L72 366 L72 342 Z', fill: 'rgba(255,255,255,.45)', stroke: '#8FB0CC', 'stroke-width': 3.5 });
    E('path', { d: 'M48 304 L116 304 L84 340 Z', fill: '#FFFDF5', stroke: '#D8CFB5', 'stroke-width': 1.5 });
    const residue = hid(E('path', { d: 'M64 322 L100 322 L84 340 Z', fill: '#A85A4A' }));
    const foam = hid(api.g(g, 0, 0)); [[58, 396], [72, 392], [88, 395], [104, 393]].forEach(q => E('circle', { cx: q[0], cy: q[1], r: 5, fill: 'rgba(255,255,255,.9)', stroke: '#B9C6D3', 'stroke-width': 1 }, foam));
    const rod = hid(E('line', { x1: 120, y1: 330, x2: 78, y2: 432, stroke: '#9CC4DF', 'stroke-width': 5, 'stroke-linecap': 'round' }));
    cap(82, 468, 'Phễu lót vải, cốc dịch lọc');
    // các chất thêm vào
    const add = api.text(g, 186, 420, '', F(13), '#B3541E', 800);
    // ống nghiệm lớn
    const tl = hid(E('path', { d: 'M236 330 L236 440 A24 24 0 0 0 284 440 L284 330 Z', fill: '#E6C9B8' }));
    const eth = hid(E('rect', { x: 236, y: 262, width: 48, height: 68, fill: 'rgba(225,240,252,.9)' }));
    const dna = hid(api.g(g, 0, 0)); [0, 1, 2, 3, 4].forEach(i => E('path', { d: `M${242 + (i % 2) * 3} ${318 + i * 5} q6 -5 12 0 t12 0 t10 0`, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3, 'stroke-linecap': 'round' }, dna));
    E('path', { d: 'M234 186 L234 440 A26 26 0 0 0 286 440 L286 186', fill: 'rgba(220,240,255,.25)', stroke: '#8FB0CC', 'stroke-width': 3.5 });
    const hook = hid(api.g(g, 0, 0)); E('line', { x1: 276, y1: 150, x2: 258, y2: 322, stroke: '#9CC4DF', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, hook); E('ellipse', { cx: 259, cy: 316, rx: 12, ry: 16, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 1.2 }, hook);
    cap(260, 486, 'Ống dịch chiết');
    return { step(k) {
      if (k === 1) { on(pestle); off(liver); on(mush); }
      if (k === 2) { off(pestle); off(mush); on(filt); on(residue); }
      if (k === 3) { add.textContent = '+ nước rửa bát, muối'; on(foam); on(rod); }
      if (k === 4) { add.textContent = '+ nước ép dứa, chờ'; off(rod); }
      if (k === 5) { add.textContent = ''; off(foam); off(filt); on(tl); on(eth); on(dna); }
      if (k === 6) { off(dna); on(hook); }
    } };
  };
  // ---- HS 4.3: tiêu bản biểu bì vảy hành nhuộm methyl green – pyronin ----
  const slideScene = (api, g) => {
    const { E, hid, on, off, cap } = SC(api, g);
    // lam kính nhìn nghiêng
    E('path', { d: 'M40 196 L250 196 L290 150 L80 150 Z', fill: 'rgba(220,240,255,.55)', stroke: '#8FB0CC', 'stroke-width': 3 });
    const peel = hid(E('path', { d: 'M128 184 L206 184 L226 162 L148 162 Z', fill: 'rgba(240,236,214,.95)', stroke: '#CFC79A', 'stroke-width': 1.5 }));
    const dye = hid(E('path', { d: 'M120 188 L212 188 L236 158 L144 158 Z', fill: 'rgba(120,150,170,.55)' }));
    const pale = hid(E('path', { d: 'M128 184 L206 184 L226 162 L148 162 Z', fill: 'rgba(205,225,215,.9)', stroke: '#9FB4A8', 'stroke-width': 1.5 }));
    const tilt = hid(E('path', { d: 'M132 186 L206 186 L236 120 L162 120 Z', fill: 'rgba(200,230,250,.5)', stroke: '#7FA6C4', 'stroke-width': 2.5 }));
    const flat = hid(E('path', { d: 'M122 188 L210 188 L234 160 L146 160 Z', fill: 'rgba(200,230,250,.45)', stroke: '#7FA6C4', 'stroke-width': 2.5 }));
    cap(165, 222, 'Lam kính');
    const note = api.text(g, 165, 124, '', F(13), '#B3541E', 800);
    // thị trường kính hiển vi
    const view = hid(api.g(g, 165, 372));
    E('circle', { cx: 0, cy: 0, r: 104, fill: '#1E2A36' }, view); E('circle', { cx: 0, cy: 0, r: 96, fill: '#F6F8F4' }, view);
    const clip = E('clipPath', { id: 'hs43view' }, view); E('circle', { cx: 0, cy: 0, r: 95 }, clip);
    const cells = api.g(view, 0, 0); cells.setAttribute('clip-path', 'url(#hs43view)');
    [[-98, -70], [-20, -70], [58, -70], [-60, -22], [18, -22], [96, -22], [-98, 26], [-20, 26], [58, 26], [-60, 74], [18, 74]].forEach((q, i) => {
      E('rect', { x: q[0], y: q[1], width: 76, height: 46, rx: 5, fill: 'rgba(244,190,205,.55)', stroke: '#9AA6A0', 'stroke-width': 2 }, cells);
      const nx = q[0] + 22 + (i % 3) * 14, ny = q[1] + 23;
      E('ellipse', { cx: nx, cy: ny, rx: 11, ry: 9, fill: '#3FA07A', stroke: '#2C7A5C', 'stroke-width': 1 }, cells); E('circle', { cx: nx + 2, cy: ny - 1, r: 3.2, fill: '#D8507A' }, cells);
    });
    cap(165, 498, 'Thị trường kính hiển vi');
    return { step(k) {
      if (k === 1) on(peel);
      if (k === 2) { on(dye); note.textContent = 'Nhỏ thuốc nhuộm'; }
      if (k === 3) { off(dye); off(peel); on(pale); note.textContent = 'Rửa, thấm khô'; }
      if (k === 4) { on(flat); note.textContent = 'Hạ lamen nghiêng'; }
      if (k === 5) { note.textContent = ''; on(view); }
    } };
  };
  // ---- đĩa sứ thử iodine: màu của từng giọt theo mức 5 (xanh tím) → 1 (vàng nâu của iodine) ----
  const LV = { 5: '#2B2466', 4: '#5A3E8C', 3: '#8E4A6A', 2: '#B8703A', 1: '#D9A441' }, IODY = '#D9A441';
  const scaleBar = (api, g, x, y) => { api.text(g, x, y - 26, 'Thang màu của giọt thử iodine', F(13), INK, 800); [5, 4, 3, 2, 1].forEach((v, i) => { api.el('circle', { cx: x - 96 + i * 48, cy: y, r: 15, fill: LV[v], stroke: '#D5DEE8', 'stroke-width': 3 }, g); api.text(g, x - 96 + i * 48, y + 34, String(v), F(14), INK, 800); }); };
  // HS 2.3: hai hàng giếng (ống A có acid, ống B đối chứng), mỗi cột một mốc thời gian
  const spotLevels = times => (api, g) => {
    const x0 = 96, dx = 62, yA = 250, yB = 320, n = times.length;
    api.el('rect', { x: x0 - 44, y: yA - 44, width: dx * (n - 1) + 88, height: yB - yA + 88, rx: 18, fill: '#FFFFFF', stroke: '#D5DEE8', 'stroke-width': 3 }, g);
    api.text(g, x0 - 82, yA + 5, 'Ống A', F(14), INK, 800); api.text(g, x0 - 82, yB + 5, 'Ống B', F(14), INK, 800);
    const w = [yA, yB].map(y => times.map((t, i) => api.el('circle', { cx: x0 + i * dx, cy: y, r: 22, fill: '#F1F4F7', stroke: '#D5DEE8', 'stroke-width': 3 }, g)));
    times.forEach((t, i) => api.text(g, x0 + i * dx, yA - 56, t + (i ? '' : ' phút'), F(13), INK, 800));
    const ring = api.el('circle', { cx: 0, cy: yA, r: 29, fill: 'none', stroke: '#F2B01E', 'stroke-width': 4, 'stroke-dasharray': '7 6', opacity: 0 }, g);
    scaleBar(api, g, x0 + dx * (n - 1) / 2, 452);
    return { cx: x0 + dx * (n - 1) / 2 - 20, show(xi, vals) { w[0][xi].setAttribute('fill', LV[Math.round(vals[0])] || LV[1]); w[1][xi].setAttribute('fill', LV[5]); ring.setAttribute('cx', x0 + xi * dx); ring.setAttribute('opacity', 1); } };
  };
  // HS 6.1, 6.2: mỗi lượt đo là một dãy giếng trên đĩa sứ. Mỗi giếng có sẵn iodine pha HCl loãng (acid dừng phản ứng ngay trong giếng);
  // cứ mỗi «step» học sinh nhỏ một giọt hỗn hợp vào một giếng rồi tìm giọt đầu tiên giữ màu vàng nâu (điểm mất màu).
  // Lượt đo chỉ bắt đầu khi học sinh kéo ống nhỏ giọt tới đĩa (27/12/2026: không còn nút bấm làm thay thao tác).
  // stepOf(xi) = nhịp lấy mẫu; opt.fmt = cách ghi mốc thời gian dưới mỗi giếng; opt.note = dòng ghi đơn vị của các mốc.
  const tfmt = s => s + ' s', tmin = t => String(t).replace('.', ',');
  const spotTimes = (stepOf, opt) => (api, g) => {
    opt = opt || {};
    const fmt = opt.fmt || tfmt, box = api.g(g, 0, 0), cx = 330, IDLE = 'Kéo ống nhỏ giọt đang sáng tới đĩa sứ để lấy mẫu';
    api.el('rect', { x: 40, y: 150, width: 580, height: 236, rx: 18, fill: '#FFFFFF', stroke: '#D5DEE8', 'stroke-width': 3 }, g); g.appendChild(box);
    const idle = api.text(g, cx, 274, IDLE, F(13), '#6C88A3', 700);
    if (opt.note) api.text(g, cx, 410, opt.note, F(13), INK, 700);
    scaleBar(api, g, cx, 462);
    let run = 0;
    return { cx,
      hand() {
        run++; box.innerHTML = ''; idle.textContent = IDLE;
        // ống nhỏ giọt chờ ở sát mép phải của đĩa (bên trái là tên trạm và dòng hướng dẫn, trên điện thoại chữ to sẽ bị che)
        return { at: [642, 150], to: [cx, 268], snap: [86, 190], r: 240, s: 0.62, hint: 'Kéo ống nhỏ giọt đang sáng thả vào đĩa sứ',
          draw(d) { const q = A.pipette(api, d, 0, 0, { bulb: '#E5534B' }); q.fill('rgba(236,238,228,.95)'); } };
      },
      show(xi, vals) {
        idle.textContent = ''; box.innerHTML = ''; const me = ++run;
        const v = vals[0], st = stepOf(xi), want = Math.ceil(v / st - 1e-9) * st, n = Math.min(16, Math.max(5, Math.round(want / st) + 1)), first = Math.max(1, Math.round(want / st) + 1 - n + 1);
        for (let j = 0; j < n; j++) {
          const t = +((first + j) * st).toFixed(4), col = t >= v - 1e-9 ? IODY : t >= 0.8 * v ? LV[3] : t >= 0.55 * v ? LV[4] : LV[5], x = 86 + (j % 8) * 70, y = 214 + Math.floor(j / 8) * 106;
          // giếng chưa có giọt vẽ thật nhạt; giọt hỗn hợp rơi vào lần lượt theo nhịp lấy mẫu rồi mới hiện màu
          const c = api.el('circle', { cx: x, cy: y, r: 24, fill: '#F4F1E6', stroke: '#D5DEE8', 'stroke-width': 3 }, box); api.text(box, x, y + 46, fmt(t), F(13), INK, 800);
          api.wait(0.07 * (j + 1), () => { if (me === run && c.isConnected) c.setAttribute('fill', col); });
        }
      } };
  };
  // ---- Khu 6 (27/12/2026): cảnh «mỗi ống đứng trong một cốc nước riêng» cho các phép thử định tính ----
  // Mỗi ống ở một điều kiện. Học sinh kéo từng lọ tới nhỏ vào đúng ống, đồng hồ tua nhanh thời gian chờ, cuối cùng nhỏ iodine.
  // o = { baths: [{ n: 'Nước đá · khoảng 0 °C', cold }], base: màu dung dịch có sẵn trong ống,
  //       bottles: [{ id, n: 'Amylase|nước bọt pha loãng', c }], steps: [{ b: mã lọ, only: [chỉ số ống], to: [màu từng ống sau khi nhỏ; null = giữ], say, hint, clock: [...], ms }] }
  // 28/12/2026: baths[i].air = ống để ở nhiệt độ phòng trên giá gỗ nhỏ (không ngâm nước); baths[i].hot = cốc nước nóng; lv0 = mức dung dịch lúc đầu, steps[k].lv = mức sau bước đó (vẽ đúng lượng đã cho vào).
  // Tên lọ trong câu gợi ý: chỉ hạ chữ cái đầu của tên thường (Amylase, Nước cất); công thức hoá học (NaCl, CuSO₄) giữ nguyên chữ hoa.
  const lcName = n => ([...n].filter(ch => ch !== ch.toLowerCase()).length <= 1 ? n.charAt(0).toLowerCase() + n.slice(1) : n);
  const tubesStage = o => (api, g, env) => {
    const n = o.baths.length, xs = n === 2 ? [290, 610] : n === 3 ? [200, 460, 720] : [150, 350, 550, 750], bw = n === 4 ? 156 : 196, bh = 178, yb = 462, ty = yb - 22, K = 0.44;
    const two = o.bottles.length > 3, HX = two ? [900, 1032] : [960], right = two ? 1104 : 1056, LH = F(17) + 2;
    const tubes = xs.map((x, i) => {
      const b = o.baths[i], L = x - bw / 2, R = x + bw / 2, hw = 62, WD = '#DDBF93', WE = '#9C7848';
      if (b.air) {
        // ống để ở nhiệt độ phòng (28/12/2026): không ngâm nước, đứng trên giá gỗ nhỏ có tấm đáy, hai tấm bên và tấm trên đục lỗ
        api.el('rect', { x: x - hw - 8, y: yb - 14, width: 2 * hw + 16, height: 14, rx: 3, fill: WD, stroke: WE, 'stroke-width': 2.5 }, g);
        [x - hw, x + hw - 12].forEach(px => api.el('rect', { x: px, y: yb - 152, width: 12, height: 138, fill: WD, stroke: WE, 'stroke-width': 2.5 }, g));
      } else {
        api.el('path', { d: `M${L} ${yb - bh} L${L} ${yb - 10} Q${L} ${yb} ${L + 10} ${yb} L${R - 10} ${yb} Q${R} ${yb} ${R} ${yb - 10} L${R} ${yb - bh}`, fill: 'rgba(255,255,255,.42)', stroke: A.GLASS, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
        api.el('rect', { x: L + 4, y: yb - bh + 44, width: bw - 8, height: bh - 48, rx: 7, fill: b.cold ? 'rgba(120,190,245,.5)' : b.hot ? 'rgba(236,112,72,.34)' : 'rgba(244,170,104,.26)' }, g);
        if (b.cold) [[-0.33, -104, 12], [0.31, -114, -9], [-0.22, -62, 22], [0.23, -56, 8], [-0.36, -28, -14], [0.36, -24, 10]].forEach(q => { const cx0 = x + q[0] * bw, cy0 = yb + q[1]; api.el('rect', { x: cx0 - 13, y: cy0 - 13, width: 26, height: 26, rx: 5, fill: 'rgba(255,255,255,.88)', stroke: '#9CC7EA', 'stroke-width': 2, transform: `rotate(${q[2]} ${cx0} ${cy0})` }, g); });
        // cốc nước nóng: vài làn hơi bốc lên trên miệng cốc
        if (b.hot) [-0.3, 0.3].forEach(k => api.el('path', { d: `M${x + k * bw} ${yb - bh - 8} q-9 -12 0 -24 q9 -12 0 -24`, fill: 'none', stroke: 'rgba(150,160,175,.75)', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g));
      }
      const t = A.tube(api, g, x, ty, { h: 212, w: 38 }); t._c = (o.bases && o.bases[i]) || o.base || 'rgba(236,238,228,.92)'; t._lv = o.lv0 || K; t.fill(t._c, t._lv);
      if (b.air) api.el('rect', { x: x - hw - 8, y: yb - 162, width: 2 * hw + 16, height: 12, rx: 3, fill: WD, stroke: WE, 'stroke-width': 2.5 }, g);
      api.text(g, x, yb + 32, env.samples[i].lab || env.samples[i].s || env.samples[i].n, F(20), INK, 800);
      api.text(g, x, yb + 60, b.n, F(17), '#4A6078', 700);
      return t;
    });
    const cxm = (xs[0] + xs[n - 1]) / 2, clockLab = api.text(g, cxm, 98, '', F(20), '#B3541E', 800), home = {};
    // chỗ đứng của các lọ: mỗi lọ chiếm từ nắp (−45) tới hết dòng nhãn cuối, tính theo cỡ chữ thật (điện thoại chữ to hơn) để nhãn lọ trên không chạm lọ dưới
    const tall = b => (62 + (b.n.split('|').length - 1) * LH + 8) * 1.15, rows = two ? Math.ceil(o.bottles.length / 2) : o.bottles.length;
    const rowH = r => Math.max.apply(null, o.bottles.filter((_, i) => (two ? Math.floor(i / 2) : i) === r).map(tall)), ys = [];
    for (let r = 0, y = 100; r < rows; r++) { ys.push(y); y += rowH(r) + 45 + 10; }
    const items = o.bottles.map((b, i) => {
      const x = HX[two ? i % 2 : 0], y = ys[two ? Math.floor(i / 2) : i]; home[b.id] = [x, y];
      return { id: b.id, x, y, s: 1.15, draw(d) { A.dropper(api, d, 0, 0, '', b.c); b.n.split('|').forEach((ln, j) => api.text(d, 0, 62 + j * LH, ln, F(17), INK, 800)); } };
    });
    const steps = o.steps.map(s => {
      const list = s.only || xs.map((_, i) => i), b = o.bottles.find(q => q.id === s.b);
      return { item: s.b, to: [xs[list[0]], 250], snap: [xs[list[0]], 172], r: 200, say: s.say, hint: s.hint || `Kéo lọ ${lcName(b.n.split('|')[0])} đang sáng tới ống nghiệm`,
        run(done, d) {
          let j = 0;
          const after = () => {
            if (!s.clock) { done(); return; }
            let c = 0; const tick = () => { if (c >= s.clock.length) { clockLab.textContent = ''; done(); return; } clockLab.textContent = '⏱ ' + s.clock[c]; c++; env.wait((s.ms || 750) / 1000, tick); }; tick();
          };
          const one = () => {
            if (j >= list.length) { env.move(d, home[s.b][0], home[s.b][1], 350); env.wait(0.42, after); return; }
            const i = list[j];
            env.move(d, xs[i], 172, 220, () => A.drop(api, g, xs[i], 226, ty - 100, b.c, () => { const col = s.to ? s.to[i] : null, T = tubes[i]; if (col) T._c = col; if (s.lv) T._lv = s.lv; else if (col && !o.lv0) T._lv = K + 0.03; if (col || s.lv) T.fill(T._c, T._lv); env.sound('pop'); j++; env.wait(0.16, one); }));
          };
          env.wait(0.2, one);
        } };
    });
    return { title: [(xs[0] - bw / 2 - 34 + right) / 2, 52], ext: [xs[0] - bw / 2 - 34, 12, right, yb + 80], recExt: [xs[0] - bw / 2 - 34, 12, xs[n - 1] + bw / 2 + 34, yb + 80], recTitle: cxm, recHide: o.bottles.map(b => b.id),
      vs: xs.map(x => ({ rx: x, ry: yb - 96, rr: bw / 2 + 4, tx: x + bw / 2 - 20, ty: yb - bh - 6, ts: 30 })), items, steps };
  };
  // ---- HS 6.4: ba cốc dung dịch giặt ở 40 °C, mỗi cốc một mảnh vải có vết lòng trắng trứng ----
  // Học sinh thả vải vào cốc, chờ 30 phút (đồng hồ tua nhanh), gắp vải ra rồi so với hai mảnh đối chiếu (vết chưa giặt, vải sạch).
  // o = { end: [độ đậm của vết sau khi giặt ở từng cốc; 0,92 = còn nguyên], notes: [dòng ghi dưới từng cốc] }
  // 28/12/2026: thêm o.say (lời của bước thả vải), o.water (màu nước từng cốc), o.hot (cốc nào là nước nóng thì vẽ hơi bốc lên) để dùng cho trạm so sánh ba nhiệt độ nước giặt.
  const washStage = o => (api, g, env) => {
    const xs = [200, 460, 720], bw = 200, bh = 150, yb = 462, HX = 955, OP0 = 0.92, up = yb - bh - 46;
    const swatch = (par, x, y, op, w) => {
      const q = api.g(par, x, y); api.el('rect', { x: -w / 2, y: -w * 0.36, width: w, height: w * 0.72, rx: 5, fill: '#FDFDFB', stroke: '#B9C6D3', 'stroke-width': 2.5 }, q);
      q._st = api.el('ellipse', { cx: 0, cy: 0, rx: w * 0.27, ry: w * 0.19, fill: '#C9A04A', opacity: op }, q); return q;
    };
    api.text(g, 190, 120, 'Hai mảnh đối chiếu:', F(18), INK, 800);
    swatch(g, 400, 112, OP0, 88); api.text(g, 400, 168, 'Vết chưa giặt', F(17), INK, 700);
    swatch(g, 600, 112, 0, 88); api.text(g, 600, 168, 'Vải sạch', F(17), INK, 700);
    const clockLab = api.text(g, 460, 212, '', F(20), '#B3541E', 800);
    const cloth = xs.map((x, i) => {
      const L = x - bw / 2, R = x + bw / 2;
      api.el('path', { d: `M${L} ${yb - bh} L${L} ${yb - 10} Q${L} ${yb} ${L + 10} ${yb} L${R - 10} ${yb} Q${R} ${yb} ${R} ${yb - 10} L${R} ${yb - bh}`, fill: 'rgba(255,255,255,.42)', stroke: A.GLASS, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      api.el('rect', { x: L + 4, y: yb - bh + 34, width: bw - 8, height: bh - 38, rx: 7, fill: (o.water && o.water[i]) || 'rgba(160,205,240,.5)' }, g);
      if (o.hot && o.hot[i]) [-0.47, 0.47].forEach(k => api.el('path', { d: `M${x + k * bw} ${yb - bh - 6} q-8 -10 0 -20 q8 -10 0 -20`, fill: 'none', stroke: 'rgba(150,160,175,.75)', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g));
      [-0.36, -0.2, -0.04, 0.13, 0.3, 0.4].forEach((k, j) => api.el('circle', { cx: x + k * bw, cy: yb - bh + 32 - (j % 2) * 5, r: 7 + (j % 3) * 2, fill: 'rgba(255,255,255,.85)', stroke: '#B9D3E8', 'stroke-width': 1.5 }, g));
      const sw = swatch(g, x, yb - 58, OP0, 96); sw.style.display = 'none';
      api.text(g, x, yb + 32, env.samples[i].lab || env.samples[i].s, F(20), INK, 800);
      o.notes[i].split('|').forEach((ln, j) => api.text(g, x, yb + 60 + j * F(19), ln, F(17), '#4A6078', 700));
      return sw;
    });
    const fade = (k, N) => cloth.forEach((sw, i) => sw._st.setAttribute('opacity', OP0 - (OP0 - o.end[i]) * k / N));
    return {
      title: [520, 52], ext: [66, 12, 1050, yb + 104], recExt: [66, 12, 854, yb + 104], recTitle: 460, recHide: ['vai', 'kep'],
      vs: xs.map(x => ({ rx: x, ry: up, rr: 66, tx: x + 76, ty: up - 26, ts: 28 })),
      items: [
        { id: 'vai', x: HX, y: 200, s: 1, draw(d) {
          api.el('rect', { x: -66, y: -34, width: 132, height: 60, rx: 8, fill: '#E9EEF3', stroke: '#9FB4C8', 'stroke-width': 3 }, d);
          [-40, 0, 40].forEach(x => { api.el('rect', { x: x - 16, y: -22, width: 32, height: 26, rx: 3, fill: '#FDFDFB', stroke: '#B9C6D3', 'stroke-width': 1.5 }, d); api.el('ellipse', { cx: x, cy: -9, rx: 9, ry: 6, fill: '#C9A04A', opacity: OP0 }, d); });
          api.text(d, 0, 52, 'Ba mảnh vải có', F(18), INK, 800); api.text(d, 0, 54 + F(18) + 2, 'vết trứng', F(18), INK, 800);
        } },
        { id: 'kep', x: HX, y: 380, s: 1, draw(d) {
          api.el('path', { d: 'M-9 -44 L-3 26 M9 -44 L3 26', fill: 'none', stroke: '#8D99A6', 'stroke-width': 6, 'stroke-linecap': 'round' }, d);
          api.el('rect', { x: -13, y: -58, width: 26, height: 18, rx: 6, fill: '#6B7682' }, d);
          api.text(d, 0, 54, 'Kẹp gắp', F(18), INK, 800);
        } }
      ],
      steps: [
        { item: 'vai', to: [460, yb - 100], snap: [460, yb - bh - 60], r: 340, say: o.say || 'Ba cốc dung dịch giặt đều ở 40 °C. Kéo khay vải tới: thả vào mỗi cốc một mảnh vải có vết trứng', hint: 'Kéo khay vải đang sáng thả vào các cốc',
          run(done, d) {
            env.wait(0.25, () => {
              d.style.display = 'none'; cloth.forEach(sw => { sw.style.display = ''; }); env.sound('pop');
              const C = ['phút 5', 'phút 10', 'phút 15', 'phút 20', 'phút 25', 'phút 30']; let c = 0;
              const tick = () => { if (c >= C.length) { clockLab.textContent = ''; done(); return; } clockLab.textContent = '⏱ ' + C[c] + ' · khuấy nhẹ'; c++; fade(c, C.length); env.wait(0.75, tick); };
              env.wait(0.4, tick);
            });
          } },
        { item: 'kep', to: [460, yb - 100], snap: [460, yb - bh - 30], r: 340, say: 'Đã đủ 30 phút. Kéo kẹp gắp tới: gắp ba mảnh vải ra rồi so với hai mảnh đối chiếu', hint: 'Kéo kẹp gắp đang sáng tới các cốc',
          run(done, d) {
            let j = 0;
            const one = () => { if (j >= xs.length) { env.move(d, HX, 380, 350); env.wait(0.4, done); return; } const i = j++; env.move(d, xs[i], up - 40, 200, () => { env.sound('pop'); api.tween(cloth[i], xs[i], up, 380, one); }); };
            env.wait(0.2, one);
          } }
      ]
    };
  };
  const meltScene = (api, g) => {
    // Trục nhiệt độ tự co về 16 °C quanh vùng chuyển tiếp (như máy tự chọn thang), mỗi vạch dọc 1 °C, ghi số 2 °C một lần
    const X0 = 86, Y0 = 430, PW = 30, H = 240, SPAN = 16, Y = p => Y0 - p * H / 100;
    api.el('rect', { x: X0 - 62, y: Y0 - H - 36, width: SPAN * PW + 96, height: H + 100, rx: 16, fill: '#FFFFFF', stroke: '#D5DEE8', 'stroke-width': 3 }, g);
    [0, 50, 100].forEach(p => { api.el('line', { x1: X0, y1: Y(p), x2: X0 + SPAN * PW, y2: Y(p), stroke: p === 50 ? '#E2574C' : '#9FB4C8', 'stroke-width': p === 50 ? 2.4 : 1.4, 'stroke-dasharray': p === 50 ? '9 6' : '' }, g); api.text(g, X0 - 30, Y(p) + 5, p + '%', F(14), p === 50 ? '#E2574C' : INK, 800); });
    api.text(g, X0 + SPAN * PW / 2, Y0 + 50, 'Nhiệt độ (°C) · mỗi vạch dọc là 1 °C', F(13), '#6C88A3', 700);
    api.text(g, X0 + SPAN * PW / 2, Y0 - H - 13, 'Mức tăng độ hấp thụ ở 260 nm (% của mức tăng tối đa)', F(13), '#6C88A3', 700);
    const ax = api.g(g, 0, 0), path = api.el('path', { d: '', fill: 'none', stroke: '#2F80C9', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, g);
    const axis = T0 => { ax.innerHTML = ''; for (let k = 0; k <= SPAN; k++) { const T = T0 + k, big = T % 2 === 0; api.el('line', { x1: X0 + k * PW, y1: Y(0), x2: X0 + k * PW, y2: Y(100), stroke: big ? '#9FB4C8' : '#DCE4EC', 'stroke-width': big ? 1.6 : 1.1 }, ax); if (big) api.text(ax, X0 + k * PW, Y0 + 24, String(T), F(15), INK, 800); } };
    axis(76);
    return { cx: X0 + SPAN * PW / 2, show(xi, vals) {
      const tm = vals[0], T0 = Math.round(tm) - SPAN / 2; axis(T0); let d = '';
      for (let T = T0; T <= T0 + SPAN + 1e-9; T += 0.2) d += (d ? ' L' : 'M') + (X0 + (T - T0) * PW).toFixed(1) + ' ' + Y(100 / (1 + Math.exp(-(T - tm) / 1.1))).toFixed(1);
      path.setAttribute('d', d);
    } };
  };
  // ---- HS 6.4: sáu mảnh vải có vết lòng trắng trứng; vết nhạt dần theo mức sạch 0..4 ----
  const clothScene = (api, g) => {
    const xs = [200, 360, 520], ys = [212, 322], cols = ['Nước lạnh · 20 °C', 'Nước ấm · 40 °C', 'Nước nóng · 70 °C'], rows = ['Có enzyme', 'Không enzyme'];
    cols.forEach((c, i) => api.text(g, xs[i], 150, c, F(14), INK, 800)); rows.forEach((r, j) => api.text(g, 74, ys[j] + 5, r, F(13), INK, 800));
    const stain = ys.map(y => xs.map(x => { api.el('rect', { x: x - 58, y: y - 42, width: 116, height: 84, rx: 6, fill: '#FDFDFB', stroke: '#B9C6D3', 'stroke-width': 3 }, g); const s = api.el('ellipse', { cx: x, cy: y, rx: 34, ry: 24, fill: '#C9A04A', opacity: .92 }, g); s.style.transition = 'opacity .8s'; return s; }));
    const OP = [0.92, 0.7, 0.46, 0.22, 0.04];
    api.text(g, 330, 420, 'Thang mức sạch: 0 (vết còn nguyên) đến 4 (hết vết)', F(13), INK, 800);
    OP.forEach((o, i) => { api.el('rect', { x: 194 + i * 58, y: 436, width: 44, height: 34, rx: 4, fill: '#FDFDFB', stroke: '#B9C6D3', 'stroke-width': 2 }, g); api.el('ellipse', { cx: 216 + i * 58, cy: 453, rx: 13, ry: 9, fill: '#C9A04A', opacity: o }, g); api.text(g, 216 + i * 58, 490, String(i), F(13), INK, 800); });
    return { cx: 330, show(xi, vals) { vals.forEach((v, j) => stain[j][xi].setAttribute('opacity', OP[Math.max(0, Math.min(4, Math.round(v)))])); } };
  };

  // =====================================================================================================
  // KHU 2 ĐẾN 5 · DỰNG LẠI THEO BẢN MÔ TẢ 8 MỤC (16/12/2026)
  // Mỗi phép thử định tính là một chuỗi bước học sinh tự tay kéo thả (flow), có câu chọn cách làm hỏi đúng bước (pre),
  // hiện tượng đổi dần từng giai đoạn (seq) và thẻ giải thích cơ chế sau câu kết luận (infer.more).
  // Các khối UP.* dưới đây thay cho phần tests/samples cũ của cấu hình cùng mã ở phía sau.
  // =====================================================================================================
  const BATH = 'Nồi cách thuỷ|đang sôi', GRN2 = '#5FA36B', YEL2 = '#D6C04A';
  const brick = { c: BRICK, ppt: '#9C3A20' }, MK = (c) => ({ c: c || '#F6F5EA', milky: true });
  const STOP = { tool: 'stopper', n: 'Nút|cao su', anim: 'shake' };
  const benSeq = red => [red.map(r => r ? GRN2 : BEN), red.map(r => r ? YEL2 : BEN), red.map(r => r ? ORG : BEN), red.map(r => r ? brick : BEN)];
  const benClock = ['bắt đầu đun', 'đang đun', 'đang đun', 'đủ 5 phút'];
  const NEUT = {
    n: 'Trước khi thử Benedict', q: 'Mẫu vừa đun với HCl còn acid. Trước khi thử Benedict, em làm gì?', o: [
      { t: 'Trung hoà bằng NaHCO₃ tới khi hết sủi bọt', ok: true, good: 'Thuốc thử Benedict chỉ hoạt động trong môi trường kiềm. NaHCO₃ phản ứng với acid còn dư, giải phóng khí CO₂; hết sủi bọt nghĩa là acid đã hết.' },
      { t: 'Thử Benedict ngay', bad: 'Vừa rót Benedict vào, ống sủi bọt: acid còn dư phản ứng với sodium carbonate, chất tạo môi trường kiềm của thuốc thử. Thuốc thử mất dần tính kiềm nên kết quả không còn tin được: ống có thể vẫn xanh lam dù đường khử đã được tạo ra (âm tính giả).', sub: 'Phải trung hoà acid trước khi thử Benedict.' },
      { t: 'Thêm HCl cho phản ứng mạnh hơn', bad: 'Càng nhiều acid thì chất kiềm của thuốc thử Benedict càng bị trung hoà hết. Phản ứng khử Cu²⁺ cần môi trường kiềm nên ống giữ màu xanh lam dù đã có đường khử.', sub: 'Phải trung hoà acid trước khi thử Benedict.' }]
  };
  // Câu chọn cách làm, mỗi câu được hỏi đúng tại bước thao tác mà nó thuộc về (bước { ask } trong flow)
  const Q21A = {
          n: 'Điều kiện phản ứng', q: 'Sau khi thêm thuốc thử Benedict vào các ống, em làm gì?', o: [
            { t: 'Đun cách thuỷ cả giá ống trong nồi nước sôi', ok: true, good: 'Phản ứng khử ion Cu²⁺ của thuốc thử Benedict chỉ xảy ra rõ khi đun nóng. Đun cách thuỷ cả giá để mọi ống được đun như nhau.' },
            { t: 'Để ở nhiệt độ phòng rồi quan sát', bad: 'Chờ mãi, cả 7 ống vẫn xanh lam, kể cả ống glucose. Ở nhiệt độ phòng phản ứng gần như không xảy ra.', sub: 'Phép thử Benedict cần đun nóng.' }]
        };
  const Q24 = {
          n: 'Thời điểm đọc', q: 'Em sắp đun cả giá ống trong nồi cách thuỷ. Em sẽ đọc màu lúc nào?', o: [
            { t: 'Đúng mốc 1 phút, đọc mọi ống cùng lúc', ok: true, good: 'Phép thử Seliwanoff phân biệt hai loại đường bằng tốc độ lên màu, nên mọi ống phải được đun cùng thời gian và đọc cùng một lúc.' },
            { t: 'Chờ thật lâu cho màu đậm hẳn', bad: 'Đun lâu, ống glucose cũng chuyển hồng. Em không còn phân biệt được ống nào là ketose.', sub: 'Phép thử dựa vào tốc độ phản ứng, không dựa vào việc có hay không có màu.' },
            { t: 'Đọc từng ống ngay khi thấy đổi màu', bad: 'Mỗi ống được đọc ở một thời điểm khác nhau nên không so sánh được với nhau.', sub: 'Mọi ống phải đọc cùng một mốc thời gian.' }]
        };
  const Q31A = {
        n: 'Dung môi', q: 'Em thêm chất nào vào mẫu trước?', o: [
          { t: 'Ethanol', ok: true, good: 'Lipid tan trong ethanol. Hoà tan lipid của mẫu vào ethanol trước thì khi gặp nước lipid mới tách ra thành các giọt rất nhỏ.' },
          { t: 'Nước', bad: 'Hai giọt dầu nổi thành váng trên mặt nước, không tan và không làm nước đục đều. Em không so sánh được giữa các mẫu.', sub: 'Lipid không tan trong nước, phải hoà tan trong ethanol trước.' }]
      };
  const Q31B = {
        n: 'Cách gạn', q: 'Sau khi lắc và để lắng, em rót gì sang ống nước cất?', o: [
          { t: 'Chỉ phần ethanol trong ở phía trên', ok: true, good: 'Phần ethanol trong đã hoà tan lipid của mẫu. Cặn rắn bị để lại nên nếu nước đục thì chắc chắn là do lipid.' },
          { t: 'Rót cả cặn', bad: 'Ống lạc đục vì cặn lạc lơ lửng. Em không phân biệt được đục do cặn với đục do lipid.', sub: 'Chỉ gạn phần trong.' }]
      };
  const Q32 = {
        n: 'Thời điểm soi đèn', q: 'Em soi tờ giấy trước đèn khi nào?', o: [
          { t: 'Sau khi sấy cho giấy khô hẳn', ok: true, good: 'Phải chờ những chất bay hơi được (nước, ethanol) bay hết. Khi đó vết nào còn trong mờ mới là vết của chất không bay hơi.' },
          { t: 'Ngay sau khi nhỏ mẫu', bad: 'Cả 6 ô đều trong mờ, kể cả ô nước. Khi còn ướt, nước cũng lấp khe giữa các sợi giấy giống như dầu.', sub: 'Phải chờ giấy khô rồi mới soi.' }]
      };
  const Q33 = {
        n: 'Thời điểm đọc', q: 'Sau khi lắc, em đọc kết quả khi nào?', o: [
          { t: 'Chờ hai lớp tách hẳn rồi mới đọc', ok: true, good: 'Phải chờ dầu và nước tách lớp trở lại thì mới thấy thuốc nhuộm nằm ở lớp nào.' },
          { t: 'Đọc ngay sau khi lắc', bad: 'Cả ống có màu hồng đục. Em không biết thuốc nhuộm nằm trong dầu hay trong nước.', sub: 'Chờ tách lớp rồi mới đọc.' }]
      };
  const Q52 = {
          n: 'Ống đối chứng', q: 'Ống 3 vừa được thêm ethanol và đã vẩn đục. Cần thêm ống nào để chắc rằng ống 3 đục là do ethanol, không phải do bị pha loãng?', o: [
            { t: 'Ống 4: thêm nước cất cùng thể tích', ok: true, good: 'Ống 4 cũng bị pha loãng như ống 3 nhưng không có ethanol. Đối chứng chỉ được khác mẫu thử ở đúng một yếu tố.' },
            { t: 'Không cần, đã có ống 5 để nguyên', bad: 'Ống 3 đục, ống 5 trong. Nhưng ống 3 khác ống 5 ở hai điểm: có ethanol và bị pha loãng. Em không biết điểm nào gây đục.', sub: 'Cần một ống chỉ bị pha loãng bằng nước cất.' }]
        };
  const Q53A = {
        n: 'Cách cầm ống', q: 'Em cầm các ống nghiệm bằng gì?', o: [
          { t: 'Đeo găng tay hoặc dùng kẹp gỗ', ok: true, good: 'Mồ hôi tay có amino acid. Giữ cho tay trần không chạm vào miệng ống thì kết quả mới tin được.' },
          { t: 'Tay trần, chạm cả vào miệng ống', bad: 'Sau khi đun, ống nước cất cũng lên màu tím nhạt. Amino acid trong mồ hôi tay đã rơi vào ống: dương tính giả.', sub: 'Đây cũng là lí do ninhydrin làm hiện được dấu vân tay trên giấy.' }]
      };
  const Q53B = {
        n: 'Điều kiện phản ứng', q: 'Sau khi thêm ninhydrin, em làm gì?', o: [
          { t: 'Đun cách thuỷ cả giá ống', ok: true, good: 'Phản ứng của ninhydrin với nhóm amino cần đun nóng mới xảy ra rõ.' },
          { t: 'Để ở nhiệt độ phòng rồi quan sát', bad: 'Hết thời gian chờ, không ống nào lên màu.', sub: 'Phép thử ninhydrin cần đun nóng.' }]
      };
  const Q54 = {
          n: 'Lượng muối', q: 'Em vừa thêm một ít dung dịch muối vào ống A mà chưa thấy tủa. Em làm gì tiếp?', o: [
            { t: 'Thêm muối tiếp, lắc nhẹ sau mỗi lần', ok: true, good: 'Protein chỉ kết tủa khi nồng độ muối đủ cao. Thêm từ từ và lắc nhẹ để muối trộn đều mà không tạo bọt.' },
            { t: 'Dừng lại: muối không làm tủa protein', bad: 'Em dừng quá sớm. Ở ống thêm đủ muối, dung dịch vẩn đục dần rồi xuất hiện tủa trắng bông.', sub: 'Cần nồng độ muối đủ cao.' }]
        };
  UP.HS21 = {
    tests: [
      {
        n: 'Phần A · Đun với thuốc thử Benedict', short: 'A · Benedict', more: ['Xanh lục', 'Vàng cam'], decoy: [{ n: 'Lugol', c: IOD }],
        flow: [
          { pour: { n: 'Benedict', c: BEN }, to: BEN, say: 'Chọn đúng lọ thuốc thử Benedict trên kệ rồi kéo thả vào giá ống' },
          { ask: Q21A },
          { bath: BATH, seq: benSeq([1, 1, 1, 1, 0, 0, 0]), clock: benClock }
        ],
        res: [1, 1, 1, 1, 0, 0, 0].map(r => r ? { t: 'Kết tủa đỏ gạch', c: BRICK, ppt: '#9C3A20', k: 4 } : { t: 'Giữ màu xanh lam', c: BEN, k: 0 }),
        infer: {
          q: 'Glucose, fructose, galactose, maltose cho kết tủa đỏ gạch; sucrose và hồ tinh bột thì không. Bốn đường đầu có điểm gì chung?', o: ['Đều còn nhóm khử tự do (đường khử)', 'Đều là đường đơn', 'Đều có vị ngọt'], a: 0, whys: ['', 'Maltose là đường đôi nhưng vẫn cho kết tủa đỏ gạch.', 'Sucrose cũng ngọt nhưng ống sucrose giữ màu xanh lam.'],
          why: 'Maltose là đường đôi; sucrose cũng ngọt nhưng không đổi màu.', e: 'Bốn đường này là đường khử: phân tử còn nhóm khử tự do nên khử được Cu²⁺.',
          moreTitle: 'Vì sao sucrose và tinh bột không khử được Benedict?',
          more: 'Đường khử còn một nhóm –OH hemiacetal tự do (ở ketose là hemiketal) nên mở vòng được và lộ nhóm khử. Khi đun trong kiềm, nhóm này khử Cu²⁺ (xanh lam) thành Cu₂O, kết tủa đỏ gạch. Fructose là ketose nhưng trong môi trường kiềm chuyển hoá qua lại với dạng aldose nên vẫn dương tính.',
          moreSub: 'Ở sucrose, hai carbon mang nhóm khử của glucose và fructose đã liên kết với nhau nên không còn nhóm khử tự do. Tinh bột chỉ có một đầu khử trên cả mạch rất dài nên không đổi màu. Màu lục, vàng, cam là do lượng Cu₂O còn ít lẫn với màu xanh lam.'
        }
      },
      {
        n: 'Phần B · Thuỷ phân sucrose', short: 'B · Thuỷ phân', more: ['Xanh lục'],
        samples: [{ n: 'Ống A: sucrose + HCl', s: 'A · có HCl', c: CLR }, { n: 'Ống B: sucrose + nước cất (đối chứng)', s: 'B · đối chứng', c: CLR }],
        flow: [
          { pour: { n: 'HCl loãng', s: 'HCl', c: CLR }, only: [0], to: CLR, say: 'Kéo lọ HCl tới ống A' },
          { info: { k: 'Vì sao thêm HCl thì sucrose bị thuỷ phân?', t: 'Phân tử sucrose gồm một gốc glucose nối với một gốc fructose bằng liên kết glycoside. Nước cắt được liên kết này, nhưng nếu chỉ có nước thì phản ứng xảy ra rất chậm. Ion H⁺ của acid là chất xúc tác: H⁺ gắn vào nguyên tử oxygen của liên kết glycoside, làm liên kết này yếu đi và dễ bị phân tử nước cắt khi đun nóng.', sub: 'Sucrose + H₂O → glucose + fructose (xúc tác H⁺, đun nóng). Acid không bị tiêu hao, nên sau khi đun trong ống A vẫn còn acid. Ống B không có acid, dùng để so sánh.' } },
          { pour: { n: 'Nước cất', c: CLR }, only: [1], to: CLR, say: 'Kéo lọ nước cất tới ống B: ống này làm đối chứng, không có acid' },
          { bath: BATH, seq: [[CLR, CLR], [CLR, CLR]], clock: ['đang đun', 'đủ thời gian'], say: 'Em nhấc giá ống lên rồi kéo thả cả giá vào nồi cách thuỷ để đun hai ống như nhau' },
          { ask: NEUT },
          { tool: 'spoon', n: 'Thìa|NaHCO₃', seq: [[{ c: CLR, fizz: 3 }, CLR], [{ c: CLR, fizz: 3 }, CLR], [{ c: CLR, fizz: 2 }, CLR], [{ c: CLR, fizz: 1 }, CLR], [CLR, CLR]], ms: 900, clock: ['ống A sủi bọt mạnh', 'thêm NaHCO₃: ống A vẫn sủi bọt', 'bọt ở ống A ít dần', 'bọt ở ống A ít dần', 'ống A hết sủi bọt'], say: 'Kéo thìa NaHCO₃ tới giá ống: em cho vào cả hai ống, thêm từng ít một cho tới khi ống A hết sủi bọt', toast: 'Ống A sủi bọt khí CO₂ vì còn acid; ống B không có acid nên không sủi bọt. Hai ống được xử lí giống hệt nhau, chỉ khác ở chỗ có acid hay không' },
          { pour: { n: 'Benedict', c: BEN }, to: BEN, say: 'Kéo lọ Benedict tới cả hai ống' },
          { bath: BATH, seq: benSeq([1, 0]), clock: benClock }
        ],
        res: [{ t: 'Kết tủa đỏ gạch', c: BRICK, ppt: '#9C3A20', k: 4 }, { t: 'Giữ màu xanh lam', c: BEN, k: 0 }],
        infer: { q: 'Ống A cho kết tủa đỏ gạch, ống B thì không. Điều gì đã xảy ra với sucrose ở ống A?', o: ['Acid đã thuỷ phân sucrose thành glucose và fructose', 'Sucrose bị đun nóng nên tự thành đường khử', 'NaHCO₃ phản ứng với Benedict tạo màu đỏ'], a: 0, whys: ['', 'Ống B cũng được đun như ống A nhưng không có acid và vẫn xanh lam.', 'Ống B cũng được thêm NaHCO₃ và Benedict như ống A nhưng vẫn xanh lam; NaHCO₃ chỉ trung hoà acid còn dư.'], why: 'Ống B cũng được đun như ống A nhưng không có acid và vẫn xanh lam.', e: 'Acid xúc tác cắt liên kết glycoside của sucrose, giải phóng glucose và fructose là hai đường khử. Ống B được đun, thêm NaHCO₃ và Benedict y như ống A, chỉ thiếu acid, và vẫn xanh lam: chỉ đun nóng thì sucrose chưa bị thuỷ phân.' }
      }
    ]
  };
  UP.HS22 = {
    tests: [
      {
        n: 'Phần A · Nhỏ dung dịch iodine (Lugol)', short: 'A · Nhỏ iodine', vessel: 'well', decoy: [{ n: 'Benedict', c: BEN }],
        samples: [{ n: 'Hồ tinh bột', s: 'Tinh bột', art: 'paste' }, { n: 'Lát khoai tây', s: 'Khoai tây', art: 'slice' }, { n: 'Cơm', art: 'rice' }, { n: 'Bột mì', art: 'flour' }, { n: 'Dung dịch glucose', s: 'Glucose', art: 'sol' }, { n: 'Dung dịch sucrose', s: 'Sucrose', art: 'sol' }, { n: 'Bông (cellulose)', s: 'Bông', art: 'cotton' }, { n: 'Nước cất', art: 'sol' }],
        pre: {
          n: 'Mẫu đối chứng', q: 'Để tin được kết quả, trên đĩa cần có những giếng đối chứng nào?', o: [
            { t: 'Một giếng nước cất và một giếng hồ tinh bột', ok: true, good: 'Giếng nước cất cho biết màu của riêng dung dịch iodine (đối chứng âm). Giếng hồ tinh bột cho biết màu khi chắc chắn có tinh bột (đối chứng dương).' },
            { t: 'Không cần, chỉ cần các mẫu thực phẩm', bad: 'Nhỏ iodine xong, em thấy có giếng vàng nâu, có giếng sẫm màu, nhưng không có gì để so: không biết màu vàng nâu là của iodine hay của mẫu.', sub: 'Luôn làm kèm đối chứng âm và đối chứng dương.' }]
        },
        flow: [{ pour: { n: 'Lugol', c: IOD }, to: [BLK, BLK, BLK, BLK, IOD, IOD, IOD, IOD], say: 'Chọn đúng lọ Lugol rồi kéo thả vào đĩa: lọ nhỏ một giọt lên từng giếng' }],
        res: [BLK, BLK, BLK, BLK].map(c => ({ t: 'Xanh tím', c, k: 4 })).concat([IOD, IOD, IOD, IOD].map(c => ({ t: 'Vàng nâu (màu của iodine)', c, k: 0 }))),
        infer: {
          q: 'Bông (cellulose) cũng cấu tạo từ glucose như tinh bột nhưng không cho màu xanh tím. Vì sao?', o: ['Mạch cellulose thẳng, không cuộn xoắn để giữ iodine', 'Cellulose không chứa glucose', 'Bông hút hết iodine vào trong'], a: 0, whys: ['', 'Cellulose và tinh bột đều là chuỗi glucose; khác nhau ở cách các gốc glucose nối với nhau.', 'Giọt iodine trên bông vẫn giữ nguyên màu vàng nâu, không mất đi.'], why: 'Cellulose và tinh bột đều là chuỗi glucose; khác nhau ở cách các gốc glucose nối với nhau.',
          e: 'Màu xanh tím chỉ xuất hiện khi iodine nằm được trong lòng vòng xoắn của mạch amylose.',
          moreTitle: 'Vì sao iodine cho màu xanh tím với tinh bột?',
          more: 'Mạch amylose của tinh bột cuộn thành vòng xoắn. Iodine cùng với ion iodide của dung dịch Lugol xếp thành chuỗi trong lòng vòng xoắn; chuỗi này hấp thụ ánh sáng mạnh nên có màu xanh tím. Thành phần chính xác của chuỗi iodine vẫn đang được nghiên cứu.',
          moreSub: 'Glucose và sucrose là phân tử nhỏ, không có vòng xoắn. Cellulose là mạch thẳng do liên kết β-1,4 nên cũng không tạo được lòng xoắn giữ iodine.'
        }
      },
      {
        n: 'Phần B · Làm nóng rồi để nguội', short: 'B · Nóng rồi nguội', more: ['Vẫn không màu', 'Chuyển đỏ gạch'],
        samples: [{ n: 'Ống hồ tinh bột + iodine', s: 'Tinh bột + iodine', c: BLK }],
        flow: [
          { bath: 'Cốc nước|đang sôi', seq: [['#5A548F'], ['#9A95B5'], ['#CFC9C0'], ['#E8DDB0']], clock: ['đang nóng lên', 'đang nóng lên', 'đang nóng lên', 'đã nóng'], ms: 800, say: 'Em nhấc ống nghiệm lên rồi kéo thả vào cốc nước đang sôi', outSay: 'Em kéo ống nghiệm lên khỏi cốc nước sôi để quan sát' },
          { see: { n: 'khi còn nóng', q: 'Ống vừa lấy ra khỏi cốc nước sôi. Em thấy màu của ống thế nào? Chọn ở bảng bên phải', res: 'Mất màu xanh tím', more: ['Xanh tím đậm hơn', 'Chuyển đỏ gạch'] } },
          { ask: {
            n: 'Kiểm tra tinh bột', q: 'Màu xanh tím đã mất khi ống nóng lên. Tinh bột đã bị phân huỷ chưa? Em làm gì để kiểm tra?', o: [
              { t: 'Để ống nguội tự nhiên rồi quan sát màu', ok: true, good: 'Nếu tinh bột còn nguyên thì khi nguội màu sẽ trở lại. Em chỉ cần để ống trên giá ở nhiệt độ phòng; đồng hồ trên màn hình sẽ tua nhanh để em không phải chờ lâu.' },
              { t: 'Giữ ống trong nước sôi thêm cho chắc', bad: 'Ống vẫn không màu và em vẫn chưa biết tinh bột còn hay mất. Đun càng lâu thì iodine càng thoát dần khỏi dung dịch; khi đó để nguội màu cũng có thể không trở lại.', sub: 'Muốn biết một thay đổi có thuận nghịch không, hãy đưa mẫu về điều kiện ban đầu.' }]
          } },
          { wait: 'Ống nghiệm để yên trên giá ở nhiệt độ phòng. Đồng hồ đang tua nhanh: em theo dõi màu của ống', seq: [['#E8DDB0'], ['#CFC9C0'], ['#9A95B5'], ['#5A548F'], [BLK]], clock: ['⏩ tua nhanh · ống còn nóng', '⏩ tua nhanh · ống nguội dần', '⏩ tua nhanh · ống nguội dần', '⏩ tua nhanh · ống gần nguội', 'ống đã nguội bằng nhiệt độ phòng'], ms: 1200 }
        ],
        res: [{ t: 'Xanh tím trở lại', c: BLK, k: 4 }],
        infer: { q: 'Màu xanh tím trở lại khi nguội chứng tỏ điều gì?', o: ['Tinh bột còn nguyên; nóng chỉ làm vòng xoắn duỗi ra tạm thời', 'Tinh bột đã biến thành đường rồi biến trở lại', 'Iodine đã bay hơi hết rồi quay lại'], a: 0, whys: ['', 'Nếu tinh bột đã bị cắt thành đường thì màu không thể trở lại.', 'Nếu iodine đã bay hơi hết thì khi nguội không còn iodine để lên màu.'], why: 'Nếu tinh bột đã bị cắt thành đường thì màu không thể trở lại.', e: 'Khi nóng, vòng xoắn amylose duỗi ra, iodine thoát khỏi lòng xoắn nên mất màu; khi nguội, mạch xoắn lại và màu trở lại. Tinh bột không bị phân huỷ.' }
      }
    ]
  };
  const SELI = { n: 'Seliwanoff', c: CLR };
  UP.HS24 = {
    tests: [
      {
        n: 'Seliwanoff · Đọc sau 1 phút đun', short: 'Sau 1 phút', more: ['Hồng nhạt', 'Xanh lam'], decoy: [{ n: 'Benedict', c: BEN }],
        flow: [
          { pour: SELI, to: CLR, say: 'Chọn đúng lọ thuốc thử Seliwanoff rồi kéo thả vào giá ống' },
          { ask: Q24 },
          { bath: BATH, seq: [[CLR, '#F6D5DC', CLR, CLR], [CLR, '#E88AA8', '#F2C3CF', CLR], [CLR, CHERRY, '#D2456E', CLR]], clock: ['bắt đầu đun', 'đang đun', 'đủ 1 phút'], outSay: 'Đủ 1 phút rồi. Em kéo giá ống lên khỏi nồi để đọc màu' }
        ],
        res: [{ t: 'Không màu', c: CLR, k: 0 }, { t: 'Đỏ anh đào', c: CHERRY, k: 4 }, { t: 'Đỏ', c: '#D2456E', k: 3 }, { t: 'Không màu', c: CLR, k: 0 }]
      },
      {
        n: 'Seliwanoff · Đun tiếp, đọc sau 5 phút', short: 'Sau 5 phút', more: ['Xanh lam'],
        samples: [{ n: 'Glucose', c: CLR }, { n: 'Fructose', c: CHERRY }, { n: 'Sucrose', c: '#D2456E' }, { n: 'Nước cất', c: CLR }],
        flow: [{ bath: BATH, seq: [['#FAE6EA', '#A8154F', '#B02A5C', CLR], [PINK, '#8E1243', '#8E1243', CLR]], clock: ['đun tiếp', 'đủ 5 phút'], say: 'Em nhấc giá ống lên rồi kéo thả lại vào nồi cách thuỷ để đun tiếp' }],
        res: [{ t: 'Hồng nhạt', c: PINK, k: 1 }, { t: 'Đỏ sẫm', c: '#8E1243', k: 4 }, { t: 'Đỏ sẫm', c: '#8E1243', k: 4 }, { t: 'Không màu', c: CLR, k: 0 }],
        infer: {
          q: 'Sau 5 phút, ống glucose cũng hồng. Vì sao phép thử vẫn phân biệt được glucose với fructose?', o: ['Vì sau 1 phút chỉ ketose kịp lên màu: phép thử dựa vào tốc độ phản ứng', 'Vì glucose không bao giờ lên màu', 'Vì fructose có màu đỏ sẵn'], a: 0, whys: ['', 'Ở cột sau 5 phút, ống glucose đã chuyển hồng nhạt.', 'Lúc mới thêm thuốc thử, ống fructose không màu; màu đỏ chỉ xuất hiện khi đun.'], why: 'Em so hai cột kết quả: sau 1 phút và sau 5 phút.', e: 'Ketose lên màu nhanh, aldose lên màu rất chậm; đọc đúng mốc 1 phút thì hai loại đường tách bạch.',
          moreTitle: 'Vì sao ketose lên màu nhanh hơn aldose?',
          more: 'Trong acid nóng, đường 6 carbon bị tách nước thành hydroxymethylfurfural; chất này ngưng tụ với resorcinol trong thuốc thử tạo sản phẩm màu đỏ. Ketose (fructose) bị tách nước nhanh hơn nhiều so với aldose (glucose), nên lên màu sớm.',
          moreSub: 'Sucrose cho màu đỏ vì acid trong thuốc thử thuỷ phân sucrose, giải phóng fructose.'
        }
      }
    ]
  };
  UP.HS31 = {
    tests: [{
      n: 'Phép thử nhũ tương', short: 'Nhũ tương', more: ['Đục nhẹ', 'Tách thành hai lớp'],
      pre: Q31A,
      flow: [
        { pour: { n: 'Ethanol', c: CLR }, to: [{ c: CLR, ppt: '#E3C85A' }, { c: CLR, ppt: '#C9A66B' }, CLR, CLR], say: 'Mỗi ống chỉ có một ít mẫu (2 giọt chất lỏng hoặc một thìa nhỏ lạc giã). Kéo lọ ethanol tới giá ống mẫu' },
        Object.assign({}, STOP, { to: ['#F6F4E2', '#E2D3AE', CLR, CLR], say: 'Kéo nút cao su tới giá ống: em đậy nút rồi lắc mạnh tới khi dầu tan hết vào ethanol' }),
        { wait: 'Để lắng: cặn lạc lắng dần xuống đáy, phần ethanol ở trên trong lại', seq: [[null, { c: '#EFE9D2', ppt: '#C9A66B' }, null, null]], ms: 1200 },
        { ask: Q31B },
        { tool: 'tubes', n: 'Giá ống|nước cất', toast: 'Trên giá bây giờ là 4 ống nước cất, mỗi ống đã nhận phần ethanol trong của mẫu cùng nhãn', seq: [['#F3F2E6', { c: '#F3F2E6' }, CLR, CLR], [MK('#F5F3EC'), MK('#F5F3EC'), CLR, CLR]], ms: 1000, say: 'Kéo giá ống nước cất tới: em gạn phần ethanol trong của mỗi ống mẫu sang một ống nước cất cùng nhãn' }
      ],
      res: [{ t: 'Trắng đục như sữa', c: '#F5F3EC', milky: true, k: 4 }, { t: 'Trắng đục như sữa', c: '#F5F3EC', milky: true, k: 4 }, { t: 'Trong suốt', c: CLR, k: 0 }, { t: 'Trong suốt', c: CLR, k: 0 }],
      infer: {
        q: 'Vì sao ống nước trở nên trắng đục khi rót phần ethanol của ống dầu ăn và ống lạc vào?', o: ['Lipid tách ra thành vô số giọt rất nhỏ lơ lửng trong nước', 'Lipid phản ứng với nước tạo kết tủa trắng', 'Ethanol có màu trắng'], a: 0, whys: ['', 'Không có chất mới nào sinh ra: lipid chỉ tách khỏi dung môi thành những giọt rất nhỏ.', 'Ống nước cất và ống nước đường cũng nhận ethanol nhưng vẫn trong.'], why: 'Ống nước cất và ống nước đường cũng có ethanol nhưng vẫn trong.', e: 'Đây là hiện tượng vật lí: lipid không tan trong nước nên tách thành các giọt rất nhỏ, tạo nhũ tương.',
        moreTitle: 'Nhũ tương hình thành như thế nào?',
        more: 'Phân tử lipid phần lớn là mạch hydrocarbon không phân cực nên tan trong ethanol, không tan trong nước. Khi rót vào nước, ethanol hoà vào nước; lipid không còn dung môi nên tách ra thành vô số giọt rất nhỏ lơ lửng. Hệ đó gọi là nhũ tương.',
        moreSub: 'Các giọt nhỏ tán xạ ánh sáng theo mọi hướng nên ống nước trông trắng đục. Không có phản ứng hoá học nào xảy ra.'
      }
    }]
  };
  const PAPER = '#F4F4EE', WET = '#C9C3A8';
  UP.HS32 = {
    tests: [{
      n: 'Vết mờ trên giấy', short: 'Vết mờ', vessel: 'pad', more: ['Vết sẫm màu, không trong', 'Vết chuyển xanh tím'],
      samples: ['Dầu ăn', 'Bơ', 'Mỡ lợn', 'Hạt lạc', 'Nước', 'Ethanol'].map((n, i) => ({ n, s: i === 3 ? 'Lạc' : n, c: PAPER })),
      flow: [
        { tool: 'pipette', n: 'Ống|nhỏ giọt', to: WET, say: 'Kéo ống nhỏ giọt tới tờ giấy: em nhỏ từng mẫu lỏng lên đúng ô, chà bơ, mỡ lợn và hạt lạc lên ô của chúng', toast: 'Cả 6 ô đều có vết ướt sẫm màu' },
        { ask: Q32 },
        { tool: 'dryer', n: 'Máy sấy', seq: [[null, null, null, null, '#D6D1BC', '#ECEAE0'], [null, null, null, null, '#E6E3D6', PAPER], [null, null, null, null, PAPER, PAPER]], ms: 900, say: 'Kéo máy sấy tới tờ giấy để sấy khô' },
        { tool: 'light', n: 'Hộp đèn', to: ['#FFF3B8', '#FFF3B8', '#FFF3B8', '#FFF3B8', PAPER, PAPER], say: 'Kéo hộp đèn tới sau tờ giấy để soi' }
      ],
      res: ['#FFF3B8', '#FFF3B8', '#FFF3B8', '#FFF3B8'].map(c => ({ t: 'Vết trong mờ, ánh sáng xuyên qua', c, k: 4 })).concat([{ t: 'Không còn vết', c: PAPER, k: 0 }, { t: 'Không còn vết', c: PAPER, k: 0 }]),
      infer: {
        q: 'Vì sao vết dầu, bơ, mỡ lợn, lạc không mất đi sau khi sấy, còn vết nước và ethanol thì mất?', o: ['Lipid không bay hơi ở nhiệt độ thường nên vẫn nằm trong giấy', 'Lipid phản ứng với giấy tạo chất mới', 'Máy sấy không thổi tới các ô đó'], a: 0, whys: ['', 'Không có chất mới sinh ra: dầu chỉ thấm vào khe giữa các sợi giấy.', 'Cả 6 ô đều được sấy như nhau.'], why: 'Cả 6 ô đều được sấy như nhau.', e: 'Nước và ethanol bay hơi hết; lipid ở lại trong các khe giữa những sợi giấy.',
        moreTitle: 'Vì sao chỗ thấm dầu lại trong mờ?',
        more: 'Giấy gồm các sợi cellulose xen với những khe đầy không khí. Ánh sáng bị đổi hướng nhiều lần ở ranh giới giữa sợi và không khí nên giấy trắng đục. Chất lỏng thấm vào thay chỗ không khí trong các khe; ánh sáng đi từ sợi sang chất lỏng ít bị đổi hướng hơn nên đi qua giấy nhiều hơn: vết trong mờ.',
        moreSub: 'Nước và ethanol bay hơi, không khí trở lại các khe nên vết mất. Lipid không bay hơi ở nhiệt độ thường nên vết còn mãi. Dầu có chiết suất gần với sợi giấy hơn nhiều so với không khí, vì vậy chỗ thấm dầu ít tán xạ ánh sáng.'
      }
    }]
  };
  UP.HS33 = {
    samples: [{ n: 'Ống 1: dầu ăn + nước', s: 'Dầu + nước', c: CLR, layer: OIL }, { n: 'Ống 2: nước cất (đối chứng)', s: 'Nước cất', c: CLR }],
    tests: [{
      n: 'Nhỏ Sudan III, lắc rồi để yên', short: 'Sudan III', more: ['Lớp nước ở dưới đỏ cam, lớp dầu không màu', 'Cả ống không màu'], decoy: [{ n: 'Lugol', c: IOD }],
      flow: [
        { pour: { n: 'Sudan III', s: 'Sudan III', c: RED }, to: [{ c: CLR, layer: '#C8452F' }, { c: CLR, layer: '#C8452F' }], say: 'Chọn đúng lọ Sudan III rồi kéo thả vào giá ống' },
        Object.assign({}, STOP, { to: ['#F1B8AE', '#F2C4A6'], say: 'Kéo nút cao su tới giá ống: em đậy nút rồi lắc đều' }),
        { ask: Q33 },
        { wait: 'Để yên: các giọt dầu đã nhuộm đỏ nổi dần lên và gộp lại thành lớp', seq: [[{ c: '#F3D5CE', layer: '#E88A5A' }, null], [{ c: '#EEF2F6', layer: '#E0703A' }, '#F2C4A6']], clock: ['đang tách lớp', 'đã tách lớp'], ms: 1300 }
      ],
      res: [{ t: 'Lớp dầu ở trên đỏ cam, lớp nước gần không màu', c: '#EEF2F6', layer: '#E0703A', k: 4 }, { t: 'Chỉ một lớp, cả ống đỏ cam nhạt', c: '#F2C4A6', k: 0 }],
      infer: {
        q: 'Sudan III làm lớp dầu có màu bằng cách nào?', o: ['Hoà tan vào dầu vì cùng không phân cực', 'Phản ứng hoá học với dầu tạo chất mới màu đỏ', 'Bám lên thành ống nghiệm'], a: 0, whys: ['', 'Không có chất mới sinh ra: thuốc nhuộm chỉ tan vào dầu.', 'Màu nằm trong cả lớp dầu, không chỉ ở thành ống.'], why: 'Màu nằm trong lớp dầu, không ở thành ống; và không có chất mới sinh ra.', e: 'Sudan III không phân cực nên tan trong lipid và gần như không tan trong nước.',
        moreTitle: 'Vì sao thuốc nhuộm chỉ vào lớp dầu?',
        more: 'Sudan III là phân tử không phân cực, nên tan trong lipid (cũng không phân cực) và gần như không tan trong nước (phân cực). Lipid có màu là do thuốc nhuộm hoà tan vào đó. Đây là sự hoà tan, không tạo ra chất mới.',
        moreSub: 'Dầu có khối lượng riêng nhỏ hơn nước nên lớp dầu đã nhuộm nổi lên trên. Ở ống nước cất không có dầu để thuốc nhuộm tan vào: thuốc nhuộm phân tán thành những hạt rất nhỏ, cả ống có màu đỏ cam nhạt và không tách lớp.'
      }
    }]
  };
  UP.HS34 = {
    seqScene: soapScene,
    seqItems: ['Đeo kính bảo hộ và găng tay', 'Cho dầu ăn, ethanol và dung dịch NaOH vào bát sứ', 'Đun nhẹ trên bếp điện và khuấy hỗn hợp', 'Tách xà phòng khỏi hỗn hợp', 'Vớt lớp rắn trắng nổi lên'],
    seqAsk: {
      2: {
        n: 'Thời điểm ngừng đun', q: 'Em đun và khuấy hỗn hợp tới khi nào thì dừng?', o: [
          { t: 'Khi hết váng dầu, hỗn hợp sánh và đồng nhất', ok: true, good: 'Hết váng dầu nghĩa là dầu đã phản ứng hết với kiềm. Khuấy liên tục để dầu và dung dịch kiềm luôn tiếp xúc nhau. Em dùng bếp điện, không dùng ngọn lửa trần, vì hơi ethanol dễ bắt lửa.' },
          { t: 'Ngay khi hỗn hợp vừa nóng lên', bad: 'Sản phẩm còn lẫn nhiều dầu. Khi lắc với nước, ống gần như không có bọt.', sub: 'Phải đun tới khi hết váng dầu.' }]
      },
      3: {
        n: 'Cách tách xà phòng', q: 'Em tách xà phòng khỏi hỗn hợp bằng cách nào?', o: [
          { t: 'Rót vào dung dịch NaCl bão hoà', ok: true, good: 'Xà phòng tan kém trong nước muối đậm đặc nên tách ra và nổi lên; glycerol ở lại trong dung dịch.' },
          { t: 'Rót vào nước cất', bad: 'Xà phòng tan vào nước, không có lớp rắn nào nổi lên để vớt.', sub: 'Cần dung dịch muối đậm đặc để xà phòng tách ra.' }]
      }
    },
    tests: [{
      n: 'Thử sản phẩm: lắc với nước', short: 'Lắc với nước', more: ['Kết tủa đỏ gạch'],
      samples: [{ n: 'Ống 1: sản phẩm vừa vớt', s: 'Sản phẩm', c: WHT, solid: true }, { n: 'Ống 2: dầu ăn chưa xử lí (đối chứng)', s: 'Dầu ăn', c: OIL }],
      flow: [
        { pour: { n: 'Nước cất', c: CLR }, to: [{ c: CLR, ppt: WHT }, { c: CLR, layer: OIL }], say: 'Kéo lọ nước cất tới hai ống' },
        Object.assign({}, STOP, { to: [MK('#F6F8FA'), '#EFE7B8'], say: 'Kéo nút cao su tới giá ống: em đậy nút rồi lắc mạnh hai ống' }),
        { wait: 'Để yên một lúc rồi quan sát', seq: [[null, { c: CLR, layer: OIL }]], ms: 1200 }
      ],
      res: [{ t: 'Bọt dày, bền', c: '#F6F8FA', milky: true, k: 4 }, { t: 'Không bọt, dầu và nước tách lớp lại', c: CLR, layer: OIL, k: 0 }],
      infer: {
        q: 'Vì sao sản phẩm sau khi đun với NaOH tạo bọt còn dầu ăn thì không?', o: ['Dầu đã bị thuỷ phân thành xà phòng: muối sodium của acid béo', 'Vì trong sản phẩm còn NaOH', 'Vì sản phẩm nhẹ hơn dầu'], a: 0, whys: ['', 'NaOH không phải chất tạo bọt; chất tạo bọt là xà phòng mới sinh ra từ dầu.', 'Nhẹ hay nặng không quyết định việc tạo bọt: dầu ăn cũng nhẹ hơn nước mà không tạo bọt.'], why: 'Chất tạo bọt là chất mới sinh ra từ dầu.', e: 'Triglyceride + 3 NaOH → glycerol + 3 muối sodium của acid béo (xà phòng).',
        moreTitle: 'Xà phòng hình thành và hoạt động thế nào?',
        more: 'Triglyceride gồm một glycerol liên kết với ba acid béo bằng ba liên kết ester. Khi đun với kiềm, cả ba liên kết bị cắt, tạo glycerol và ba muối sodium của acid béo; muối đó là xà phòng. Ethanol giúp dầu và dung dịch kiềm trộn lẫn vào nhau.',
        moreSub: 'Phân tử xà phòng có đầu –COO⁻ ưa nước và đuôi hydrocarbon kị nước. Đuôi cắm vào giọt dầu, đầu quay ra nước, nên xà phòng tạo bọt và kéo được dầu mỡ vào nước.'
      }
    }]
  };
  const DNA0 = '#E6C9B8', ETL = 'rgba(240,247,255,.92)';
  UP.HS41 = {
    seqScene: dnaScene,
    seqItems: ['Nghiền gan với nước lạnh', 'Lọc lấy dịch qua vải', 'Thêm nước rửa bát và muối, khuấy, để yên 5–10 phút', 'Thêm nước ép dứa, khuấy nhẹ, để yên 10 phút', 'Rót ethanol lạnh vào ống dịch chiết', 'Dùng que xoay nhẹ để cuộn sợi tủa'],
    seqAsk: {
      2: {
        n: 'Cách khuấy', q: 'Sau khi thêm nước rửa bát và muối, em khuấy thế nào?', o: [
          { t: 'Khuấy chậm, theo một chiều', ok: true, good: 'DNA là phân tử rất dài. Khuấy nhẹ để DNA được giải phóng mà không bị đứt gãy.' },
          { t: 'Khuấy thật mạnh cho nhanh tan', bad: 'Tới bước cuối, kết tủa vụn nát, không cuộn được vào que. Lực khuấy mạnh đã làm các phân tử DNA đứt thành đoạn ngắn.', sub: 'Khuấy chậm, theo một chiều.' }]
      },
      4: {
        n: 'Cách rót ethanol', q: 'Em rót ethanol lạnh vào ống dịch chiết như thế nào?', o: [
          { t: 'Nghiêng ống, rót chậm cho chảy dọc thành ống', ok: true, good: 'Rót nhẹ để ethanol nằm thành một lớp riêng phía trên. DNA kết tủa rõ nhất ở mặt phân cách giữa dịch chiết và ethanol.' },
          { t: 'Rót thẳng vào giữa ống rồi lắc đều', bad: 'Hai lớp trộn lẫn vào nhau, kết tủa phân tán khắp ống, không thấy sợi nào.', sub: 'Rót nhẹ dọc thành ống, không lắc.' },
          { t: 'Dùng lọ ethanol để ngoài (ấm) cho tiện', bad: 'Sợi tủa hiện ra chậm và khó thấy hơn. Ethanol đã làm lạnh giúp DNA tụ lại và hiện ra nhanh hơn.', sub: 'Dùng ethanol đã làm lạnh trong khay đá.' }]
      }
    },
    tests: [{
      n: 'Đổi một yếu tố của quy trình', short: 'Đổi một yếu tố', more: ['Dung dịch hoá xanh lam'], decoy: [{ n: 'Ethanol ấm', s: 'Ethanol|để ngoài', c: CLR }],
      samples: [{ n: 'Đúng quy trình', s: 'Đúng', c: DNA0 }, { n: 'Không dùng nước rửa bát', s: 'Không xà phòng', c: DNA0 }, { n: 'Không dùng muối', s: 'Không muối', c: DNA0 }, { n: 'Khuấy mạnh', s: 'Khuấy mạnh', c: DNA0 }],
      flow: [
        { pour: { n: 'Ethanol lạnh', s: 'Ethanol|lạnh', c: CLR }, to: { c: DNA0, layer: ETL }, say: 'Chọn lọ ethanol lạnh rồi kéo thả vào giá ống: ethanol chảy dọc thành từng ống' },
        { info: { k: 'Vì sao ethanol làm DNA hiện ra?', t: 'DNA tan trong nước nhưng không tan trong ethanol. Ethanol hút nước mạnh hơn DNA, nên ở chỗ dịch chiết gặp ethanol, các phân tử DNA bị đẩy sát lại gần nhau và kết tụ thành chất màu trắng đục.', sub: 'Ethanol nhẹ hơn nước nên nằm thành một lớp trong suốt phía trên. DNA kết tủa ở mặt phân cách rồi nổi dần lên lớp ethanol. DNA đã kết tủa rất dễ gãy, nên khi vớt phải thật nhẹ tay.' } },
        { wait: 'Chờ: sợi trắng đục xuất hiện dần ở mặt phân cách giữa hai lớp', seq: [[{ c: DNA0, layer: ETL, fib: 1 }, null, null, { c: DNA0, layer: ETL, fib: 'bits' }], [{ c: DNA0, layer: ETL, fib: 3 }, { c: DNA0, layer: ETL }, { c: DNA0, layer: ETL, fib: 1 }, { c: DNA0, layer: ETL, fib: 'bits' }]], ms: 1300 },
        { tool: 'hook', n: 'Que móc', to: [{ c: DNA0, layer: ETL, rod: true }, { c: DNA0, layer: ETL }, { c: DNA0, layer: ETL, fib: 1 }, { c: DNA0, layer: ETL, fib: 'bits' }], say: 'Kéo que móc tới giá ống: em xoay nhẹ que trong từng ống để cuộn sợi' }
      ],
      res: [{ t: 'Nhiều sợi trắng dài, cuộn được vào que', c: DNA0, layer: ETL, rod: true, k: 4 }, { t: 'Gần như không có kết tủa', c: DNA0, layer: ETL, k: 1 }, { t: 'Ít sợi, thưa', c: DNA0, layer: ETL, fib: 1, k: 2 }, { t: 'Kết tủa vụn, không thành sợi', c: DNA0, layer: ETL, fib: 'bits', k: 2 }],
      infer: {
        q: 'Ống không dùng nước rửa bát gần như không có kết tủa. Vì sao?', o: ['Màng tế bào và màng nhân chưa bị phá nên DNA chưa được giải phóng', 'Nước rửa bát là chất làm DNA kết tủa', 'Thiếu nước rửa bát thì ethanol không tan'], a: 0, whys: ['', 'Chất làm DNA kết tủa là ethanol. Cả bốn ống đều được rót ethanol, nhưng chỉ ống này gần như không có tủa.', 'Ethanol trộn lẫn được với nước ở mọi tỉ lệ, có hay không có nước rửa bát cũng vậy.'], why: 'Chất làm DNA kết tủa là ethanol, có ở cả bốn ống.', e: 'Chất tẩy rửa hoà tan lipid của màng tế bào và màng nhân; không có nó, DNA vẫn nằm trong nhân.',
        moreTitle: 'Mỗi chất trong quy trình làm gì?',
        more: 'Nghiền phá vỡ mô. Chất tẩy rửa hoà tan lipid của màng tế bào và màng nhân nên DNA được giải phóng vào dịch. DNA mang điện âm ở các nhóm phosphate nên các phân tử đẩy nhau; ion Na⁺ của muối che bớt điện tích đó, giúp chúng tụ lại thành sợi dễ thấy hơn. Enzyme protease trong nước ép dứa phân giải protein, trong đó có protein liên kết với DNA.',
        moreSub: 'DNA tan trong nước nhưng không tan trong ethanol, nên kết tủa thành sợi ở nơi dịch chiết gặp ethanol. Sợi thu được là DNA còn lẫn RNA và protein, chưa tinh khiết.'
      }
    }]
  };
  UP.HS42 = {
    tests: [
      {
        n: 'Đun với thuốc thử diphenylamine', short: 'Diphenylamine', more: ['Xanh lục', 'Đỏ gạch'], decoy: [{ n: 'orcinol', s: 'Orcinol', c: '#EFE6B0' }],
        flow: [{ pour: { n: 'diphenylamine', s: 'Diphenyl-|amine', c: CLR }, to: CLR, say: 'Chọn đúng lọ diphenylamine rồi kéo thả vào giá ống' },
          { info: { k: 'Thuốc thử diphenylamine có gì, vì sao phải đun?', t: 'Thuốc thử diphenylamine được pha trong acetic acid đậm đặc có thêm sulfuric acid. Khi đun trong acid, đường deoxyribose của DNA biến đổi thành một aldehyde; aldehyde này ngưng tụ với diphenylamine tạo sản phẩm màu xanh lam.', sub: 'Thuốc thử chứa acid đậm đặc: em đeo kính bảo hộ và găng tay, đun cách thuỷ trong tủ hút. Quy trình tham khảo đun 20 phút trong nước sôi.' } },
          { bath: BATH, seq: [['#DCE6F5', CLR, CLR], ['#8FAEDD', CLR, CLR], [DBL, CLR, CLR]], clock: ['bắt đầu đun', 'đun được 10 phút', 'đủ 20 phút'] }],
        res: [{ t: 'Xanh lam', c: DBL, k: 4 }, { t: 'Không màu', c: CLR, k: 0 }, { t: 'Không màu', c: CLR, k: 0 }]
      },
      {
        n: 'Đun với thuốc thử orcinol', short: 'Orcinol', more: ['Xanh lam', 'Đỏ gạch'], decoy: [{ n: 'diphenylamine', s: 'Diphenyl-|amine', c: CLR }],
        flow: [{ pour: { n: 'orcinol', s: 'Orcinol', c: '#EFE6B0' }, to: '#EFE6B0', say: 'Chọn đúng lọ orcinol rồi kéo thả vào giá ống' },
          { info: { k: 'Thuốc thử orcinol có gì, vì sao phải đun?', t: 'Thuốc thử orcinol (còn gọi là thuốc thử Bial) gồm orcinol và một ít FeCl₃ pha trong HCl đậm đặc, nên có sẵn màu vàng nhạt. Khi đun trong acid, đường pentose của nucleic acid biến đổi thành các dẫn xuất furfural; chúng ngưng tụ với orcinol tạo sản phẩm màu xanh lục.', sub: 'DNA cũng có đường pentose (deoxyribose) nên cũng lên màu với orcinol. Vì vậy một mình phép thử orcinol chưa khẳng định được mẫu là RNA; phải làm cả hai phép thử.' } },
          { bath: BATH, seq: [['#EAE6B4', '#D5DFA6', '#EFE6B0'], ['#D5DDB2', '#8DB98A', '#EFE6B0'], [LGRN, GRN, '#EFE6B0']], clock: ['bắt đầu đun', 'đun được 10 phút', 'đủ 20 phút'] }],
        res: [{ t: 'Xanh lục rất nhạt', c: LGRN, k: 1 }, { t: 'Xanh lục', c: GRN, k: 4 }, { t: 'Vàng nhạt (màu của thuốc thử)', c: '#EFE6B0', k: 0 }],
        infer: {
          q: 'Hai thuốc thử này phân biệt được DNA với RNA là nhờ nhận biết thành phần nào của nucleotide?', o: ['Đường: deoxyribose ở DNA, ribose ở RNA', 'Nhóm phosphate', 'Nitrogenous base'], a: 0, whys: ['', 'DNA và RNA đều có nhóm phosphate như nhau, nên phosphate không giúp phân biệt được hai loại.', 'Cả DNA và RNA đều có base A, G, C; hai thuốc thử này phản ứng với sản phẩm tạo ra từ đường khi đun trong acid.'], why: 'DNA và RNA đều có nhóm phosphate; hai thuốc thử lại cho màu khác nhau với hai loại nucleic acid.', e: 'Diphenylamine cho màu xanh lam với deoxyribose; orcinol cho màu xanh lục với ribose.',
          moreTitle: 'Hai thuốc thử nhận ra hai loại đường như thế nào?',
          more: 'DNA và RNA khác nhau ở đường: deoxyribose thiếu một nhóm –OH ở carbon số 2 so với ribose. Khi đun trong acid, deoxyribose của DNA biến đổi thành một aldehyde, chất này phản ứng với diphenylamine cho màu xanh lam; ribose còn nhóm –OH đó nên không tạo được aldehyde này, RNA không cho màu xanh lam.',
          moreSub: 'Cũng trong acid nóng, đường pentose bị tách nước thành dẫn xuất furfural, chất này phản ứng với orcinol cho màu xanh lục. Ống nước cất giữ màu vàng nhạt: đó là màu của chính thuốc thử, không phải dương tính. Ở web, ống DNA được vẽ nhạt hơn ống RNA; mức nhạt đó là hình minh hoạ.'
        }
      }
    ]
  };
  UP.HS43 = {
    seqScene: slideScene,
    seqItems: ['Bóc lớp biểu bì vảy hành, trải lên lam kính', 'Nhỏ thuốc nhuộm methyl green – pyronin', 'Rửa bằng nước cất và thấm khô', 'Đậy lamen', 'Soi dưới kính hiển vi'],
    seqAsk: {
      3: {
        n: 'Cách đậy lamen', q: 'Em đậy lamen lên giọt nước trên lam kính như thế nào?', o: [
          { t: 'Chạm một cạnh lamen xuống lam rồi hạ nghiêng từ từ', ok: true, good: 'Hạ nghiêng để nước đẩy không khí ra một phía, không tạo bọt khí dưới lamen.' },
          { t: 'Thả lamen thẳng từ trên xuống', bad: 'Khi soi, em thấy nhiều hình tròn viền đen che mất tế bào: đó là bọt khí bị giữ lại dưới lamen.', sub: 'Luôn hạ lamen nghiêng.' }]
      },
      4: {
        n: 'Chọn vật kính', q: 'Em bắt đầu soi bằng vật kính nào?', o: [
          { t: 'Vật kính nhỏ trước, rồi mới chuyển sang vật kính lớn', ok: true, good: 'Vật kính nhỏ có thị trường rộng nên dễ tìm thấy mẫu. Tìm được vùng cần xem rồi mới chuyển sang vật kính lớn.' },
          { t: 'Vật kính lớn ngay', bad: 'Thị trường mờ và hẹp, em không tìm thấy mẫu.', sub: 'Luôn bắt đầu từ vật kính nhỏ.' }]
      }
    },
    tests: [
      {
        n: 'Lam A · Ủ với nước cất rồi nhuộm', short: 'Lam A', vessel: 'cell', more: ['Xanh lam đậm'],
        pre: {
          n: 'Vai trò lam A', q: 'Lam B sẽ được ủ với enzyme RNase trước khi nhuộm. Lam A cần được xử lí thế nào?', o: [
            { t: 'Ủ với nước cất trong cùng thời gian, rồi nhuộm như lam B', ok: true, good: 'Hai lam chỉ khác nhau ở chỗ có RNase hay không. Khi đó khác biệt về màu giữa hai lam mới quy được cho RNase.' },
            { t: 'Nhuộm ngay, không cần ủ', bad: 'Nếu lam B nhạt màu hơn lam A, em không biết đó là do RNase hay chỉ do lam B bị ngâm lâu hơn trong dung dịch.', sub: 'Đối chứng chỉ được khác mẫu thử ở đúng một yếu tố.' }]
        },
        flow: [{ tool: 'scope', n: 'Kính|hiển vi', to: ['#35A088', '#D8507A', '#F0AFC2', '#FFFFFF'], say: 'Kéo kính hiển vi tới tiêu bản lam A để soi' },
          { info: { k: 'Vì sao mỗi vùng của tế bào bắt một màu?', t: 'Dung dịch nhuộm có hai chất màu. Methyl green gắn với DNA và cho màu xanh lục; pyronin gắn với RNA và cho màu hồng đỏ. Vùng nào xanh lục là vùng có nhiều DNA, vùng nào hồng đỏ là vùng có nhiều RNA.', sub: 'Không bào chứa chủ yếu là nước và chất tan, không có nucleic acid, nên không bắt màu.' } }],
        res: [{ t: 'Xanh lục', c: '#35A088', k: 4 }, { t: 'Hồng đỏ', c: '#D8507A', k: 4 }, { t: 'Hồng đỏ nhạt', c: '#F0AFC2', k: 2 }, { t: 'Không màu', c: '#FFFFFF', k: 0 }]
      },
      {
        n: 'Lam B · Ủ với RNase rồi nhuộm', short: 'Lam B', vessel: 'cell', more: ['Hồng đỏ'],
        pre: {
          n: 'Vai trò lam B', q: 'Lam B được ủ với enzyme RNase trước khi nhuộm; lam A được ủ với nước cất trong cùng thời gian. Lam B dùng để làm gì?', o: [
            { t: 'Làm đối chứng: vùng nào mất màu thì màu đó là của RNA', ok: true, good: 'RNase phân giải RNA. So lam B với lam A sẽ biết màu nào là của RNA.' },
            { t: 'Để màu nhuộm đậm hơn', bad: 'Soi lam B, màu hồng đỏ không đậm lên mà gần như biến mất.', sub: 'RNase phân giải RNA; lam B là tiêu bản đối chứng.' }]
        },
        flow: [{ tool: 'scope', n: 'Kính|hiển vi', to: ['#35A088', '#CFE3DA', '#F1EEEF', '#FFFFFF'], say: 'Kéo kính hiển vi tới tiêu bản lam B để soi' }],
        res: [{ t: 'Xanh lục', c: '#35A088', k: 4 }, { t: 'Mất màu hồng đỏ', c: '#CFE3DA', k: 0 }, { t: 'Gần như không màu', c: '#F1EEEF', k: 0 }, { t: 'Không màu', c: '#FFFFFF', k: 0 }],
        infer: {
          q: 'Ở lam B, màu hồng đỏ của nhân con và tế bào chất gần như mất, còn nhân vẫn xanh lục. Kết luận nào đúng?', o: ['Màu hồng đỏ là của RNA; RNA có ở nhân con và tế bào chất', 'RNase làm hỏng thuốc nhuộm', 'DNA bị RNase phân giải'], a: 0, whys: ['', 'Nếu thuốc nhuộm bị hỏng thì nhân cũng không bắt màu; nhưng nhân ở lam B vẫn xanh lục như ở lam A.', 'Nếu DNA bị phân giải thì nhân phải mất màu xanh lục; nhưng nhân ở lam B vẫn xanh lục.'], why: 'Nhân vẫn bắt màu xanh lục bình thường ở lam B.', e: 'Bỏ RNA đi thì màu của RNA mất theo: đó là bằng chứng màu hồng đỏ thuộc về RNA.',
          moreTitle: 'DNA và RNA nằm ở đâu trong tế bào?',
          more: 'Hỗn hợp thuốc nhuộm gồm hai chất: methyl green gắn chọn lọc với DNA cho màu xanh lục, pyronin gắn với RNA cho màu hồng đỏ. DNA tập trung trong nhân. RNA có nhiều ở nhân con, nơi tổng hợp rRNA, và ở tế bào chất, nơi có ribosome, mRNA và tRNA.',
          moreSub: 'Ở lam B, RNase đã phân giải RNA nên màu hồng đỏ mất, còn màu xanh lục của DNA giữ nguyên.'
        }
      }
    ]
  };
  const NAOH = { n: 'NaOH loãng', s: 'NaOH', c: CLR }, CUSO = { n: 'CuSO₄ loãng', s: 'CuSO₄', c: LBL };
  const BIU_ORDER = {
    n: 'Thứ tự hoá chất', q: 'Phép thử Biuret dùng NaOH và CuSO₄. Em cho hoá chất vào mẫu thế nào?', o: [
      { t: 'NaOH trước, rồi nhỏ vài giọt CuSO₄', ok: true, good: 'Phức màu tím chỉ tạo thành trong môi trường kiềm, nên phải có NaOH trước. CuSO₄ chỉ cần vài giọt.' },
      { t: 'Chỉ cần nhỏ CuSO₄', bad: 'Không ống nào lên màu tím, kể cả ống lòng trắng trứng. Thiếu môi trường kiềm thì ion Cu²⁺ không tạo được phức màu tím với protein.', sub: 'Phải thêm NaOH trước.' },
      { t: 'NaOH trước, rồi rót thật nhiều CuSO₄', bad: 'Các ống xanh lam đậm và có tủa xanh, không còn thấy màu tím. Cu²⁺ dư tạo Cu(OH)₂ màu xanh che mất màu tím.', sub: 'CuSO₄ chỉ cần vài giọt.' }]
  };
  UP.HS51 = {
    tests: [{
      n: 'Phản ứng Biuret', short: 'Biuret', more: ['Đỏ gạch', 'Vàng'],
      pre: BIU_ORDER,
      flow: [
        { pour: NAOH, to: null, say: 'Kéo lọ NaOH tới giá ống trước' },
        { pour: CUSO, to: [EGG, MILK, '#EFE8D2', LBL, LBL, LBL], say: 'Kéo lọ CuSO₄ tới giá ống: mỗi ống chỉ vài giọt' },
        { wait: 'Em lắc nhẹ giá ống: màu hiện dần', seq: [['#D5C9E4', '#DDD3E6', '#D9CDE2', LBL, LBL, LBL], ['#A98AC9', '#B49CCF', '#AE93CB', LBL, LBL, LBL], [VIO, VIO, VIO, LBL, LBL, LBL]], ms: 900 }
      ],
      res: [VIO, VIO, VIO].map(c => ({ t: 'Tím', c, k: 4 })).concat([LBL, LBL, LBL].map(c => ({ t: 'Xanh lam nhạt', c, k: 0 }))),
      infer: {
        q: 'Glycine là amino acid, đơn phân của protein, nhưng ống glycine không lên màu tím. Vậy phép thử Biuret nhận biết cấu trúc nào?', o: ['Liên kết peptide giữa các amino acid', 'Nhóm amino tự do', 'Nhóm carboxyl'], a: 0, whys: ['', 'Glycine tự do có nhóm amino tự do nhưng ống glycine vẫn không lên màu tím.', 'Glycine tự do có nhóm carboxyl nhưng ống glycine vẫn không lên màu tím.'], why: 'Glycine tự do có cả nhóm amino và nhóm carboxyl nhưng vẫn không lên màu tím.', e: 'Biuret nhận biết liên kết peptide; amino acid tự do không có liên kết này.',
        moreTitle: 'Màu tím của phản ứng Biuret từ đâu ra?',
        more: 'Trong môi trường kiềm, ion Cu²⁺ liên kết với các nguyên tử nitrogen của những liên kết peptide nằm kề nhau, tạo phức màu tím. Phải có từ hai liên kết peptide trở lên mới tạo được phức đó.',
        moreSub: 'Amino acid tự do không có liên kết peptide nên ống glycine giữ màu xanh lam của Cu²⁺. Vì vậy Biuret nhận biết protein và các chuỗi peptide đủ dài, không nhận biết từng amino acid.'
      }
    }]
  };
  const CLOT = { c: '#FAFAF5', clot: true }, PPT2 = { c: '#F4F3EA', flake: true }, HOT2 = { c: '#FAFAF5', clot: true, hot: 2 }, HOT1 = { c: '#FAFAF5', clot: true, hot: 1 };
  UP.HS52 = {
    tests: [
      {
        n: 'Xử lí 5 ống lòng trắng trứng', short: 'Xử lí', more: ['Chuyển tím'],
        flow: [
          { tool: 'hot', n: 'Cốc|nước sôi', only: [0], seq: [[{ c: '#F3F1DC', hot: 1 }], [{ c: '#F6F5E8', milky: true, hot: 2 }], [HOT2]], ms: 900, say: 'Kéo cốc nước sôi tới ống 1 để đun nóng ống này' },
          { info: { k: 'Vì sao đun nóng thì lòng trắng trứng đông lại?', t: 'Cấu trúc không gian của protein được giữ bằng các liên kết yếu như liên kết hydrogen và tương tác kị nước. Nhiệt độ cao làm các phân tử dao động mạnh, các liên kết yếu đó bị phá và chuỗi polypeptide duỗi ra.', sub: 'Các vùng kị nước lộ ra ngoài rồi dính vào nhau, nên dung dịch đục dần và đông thành khối trắng.' } },
          { pour: { n: 'HCl đặc', s: 'HCl đặc', c: CLR }, only: [1], to: [null, PPT2], say: 'Kéo lọ HCl đặc tới ống 2: chỉ nhỏ vài giọt' },
          { info: { k: 'Vì sao thêm acid thì lòng trắng trứng kết tủa?', t: 'Ion H⁺ làm đổi điện tích của các gốc amino acid, nên các liên kết ion đang giữ cấu trúc không gian bị phá. Protein mất cấu trúc không gian, các phân tử kết vón lại thành tủa trắng.', sub: 'HCl đặc là acid mạnh: chỉ nhỏ vài giọt, đeo kính bảo hộ và găng tay.' } },
          { pour: { n: 'Ethanol 96%', s: 'Ethanol|96%', c: CLR }, only: [2], to: [null, null, PPT2], say: 'Ống 3 và ống 4 đã hoà tan sẵn một ít NaCl. Kéo lọ ethanol 96% tới ống 3' },
          { ask: Q52 },
          { pour: { n: 'Nước cất', c: CLR }, only: [3], to: [null, null, null, EGG], say: 'Kéo lọ nước cất tới ống 4, cùng thể tích với ethanol ở ống 3' },
          { info: { k: 'Vì sao ethanol làm lòng trắng trứng kết tủa?', t: 'Phân tử protein tan được trong nước là nhờ có một lớp nước bao quanh. Ethanol phá lớp nước đó nên độ tan của protein giảm: các phân tử protein dính vào nhau và kết tủa.', sub: 'Ống 4 chỉ thêm nước cất cùng thể tích mà vẫn trong: vậy ống 3 đục là do ethanol, không phải do bị pha loãng.' } }
        ],
        res: [{ t: 'Đục dần rồi đông trắng', c: '#FAFAF5', clot: true, k: 4 }, { t: 'Vẩn rồi tủa trắng', c: '#F4F3EA', flake: true, k: 3 }, { t: 'Vẩn rồi tủa trắng', c: '#F4F3EA', flake: true, k: 3 }, { t: 'Vẫn trong', c: EGG, k: 0 }, { t: 'Vẫn trong', c: EGG, k: 0 }]
      },
      {
        // 28/12/2026: ống ethanol theo lần làm thật trong báo cáo thực hành Hóa sinh số 5 của thầy Kiên (thí nghiệm 5): lòng trắng trứng 1% có NaCl + ethanol 96%, lắc 3 phút, gạn bỏ dịch trong,
        // thêm nước cất thì tủa tan trở lại, dung dịch trong lại nhưng còn hơi trắng. Ống HCl không còn ở phép thử này: chưa có nguồn hay lần làm thật nào cho biết tủa do HCl đặc có tan lại khi thêm nước không.
        n: 'Kiểm tra tính thuận nghịch', short: 'Thuận nghịch', more: ['Tủa không tan lại', 'Chuyển tím'],
        samples: [{ n: 'Ống 1 đã đun', s: 'Đã đun', c: '#FAFAF5', clot: true, hot: 2 }, { n: 'Ống 3: tủa do ethanol, đã gạn bỏ phần dịch trong', s: 'Tủa do ethanol', c: '#F4F3EA', flake: true }],
        pre: {
          n: 'Cách kiểm tra', q: 'Làm gì để biết lòng trắng trứng đã đông hoặc đã tủa có trở lại như cũ được không?', o: [
            { t: 'Đưa các ống về điều kiện ban đầu: để ống 1 nguội, pha loãng ống 3 bằng nước cất', ok: true, good: 'Bỏ tác nhân đi mà khối đông hay tủa không tan lại thì sự thay đổi đó là không thuận nghịch. Nếu tủa tan lại thì sự kết tủa đó thuận nghịch.' },
            { t: 'Đun tiếp cả hai ống', bad: 'Cả hai ống càng đông đặc hơn; em vẫn chưa biết bỏ tác nhân đi thì protein có trở lại không.', sub: 'Phải đưa mẫu về điều kiện ban đầu.' }]
        },
        flow: [
          { wait: 'Ống 1 để yên trên giá cho nguội tự nhiên. Đồng hồ đang tua nhanh…', only: [0], seq: [[HOT2], [HOT1], [HOT1], [CLOT]], clock: ['⏩ tua nhanh · ống còn nóng', '⏩ tua nhanh · ống nguội dần', '⏩ tua nhanh · ống còn ấm', 'ống đã nguội bằng nhiệt độ phòng'], ms: 1150, toast: 'Ống 1 đã nguội hẳn mà khối đông vẫn trắng đục, không trong trở lại' },
          { pour: { n: 'Nước cất', c: CLR }, only: [1], to: [null, '#F1F2E6'], say: 'Kéo lọ nước cất tới ống 3: thêm vài mL nước rồi lắc nhẹ', toast: 'Tủa ở ống 3 tan dần, dung dịch trong trở lại nhưng còn hơi trắng' }
        ],
        res: [{ t: 'Khối đông không trong lại', c: '#FAFAF5', clot: true, k: 4 }, { t: 'Tủa tan gần hết, dung dịch trong trở lại', c: '#F1F2E6', k: 0 }],
        infer: {
          q: 'Khối đông do đun nóng không trong lại; tủa do ethanol tan lại gần hết khi thêm nước. Điều đó cho biết gì?', o: ['Biến tính do nhiệt không thuận nghịch; tủa do ethanol phần lớn tan lại được', 'Khối đông do nhiệt và tủa do ethanol đều không tan lại được', 'Cả hai cách xử lí đều không làm thay đổi protein'], a: 0,
          whys: ['', 'Tủa do ethanol đã tan lại gần hết khi thêm nước.', 'Một ống đã đông trắng, một ống đã tủa trắng: cả hai cách xử lí đều làm protein thay đổi.'],
          why: 'Em so hai ống sau khi đã bỏ tác nhân: ống 1 vẫn đông trắng, ống 3 trong trở lại.',
          e: 'Đun nóng phá cấu trúc không gian của protein trong lòng trắng trứng; các phân tử kết vón lại và không tan trở lại. Ethanol làm giảm độ tan của protein vì phá lớp nước bao quanh phân tử; khi thêm nước, nồng độ ethanol giảm, lớp nước được tạo lại và phần lớn protein tan trở lại.',
          moreTitle: 'Kết quả của một lần làm thật', more: 'Trong một buổi thực hành, 1 mL lòng trắng trứng 1% có pha NaCl được lắc 3 phút với 2 mL ethanol 96%: xuất hiện tủa trắng. Gạn bỏ dịch trong rồi thêm nước cất thì tủa tan dần, dung dịch trong trở lại nhưng vẫn còn sắc trắng.',
          moreSub: 'Tan trở lại chưa chứng tỏ protein đã lấy lại cấu trúc ban đầu: dung dịch vẫn còn sắc trắng. Cũng trong buổi đó, tủa do trichloroacetic acid 10% không tan lại khi thêm nước.'
        }
      },
      {
        n: 'Thử Biuret với ống đã đông', short: 'Biuret', more: ['Xanh lam nhạt', 'Đỏ gạch'],
        samples: [{ n: 'Ống 1 đã đun (đã đông)', s: 'Đã đun', c: '#FAFAF5', clot: true }, { n: 'Ống 5 không xử lí', s: 'Để nguyên', c: EGG }],
        pre: {
          n: 'Protein đã đông', q: 'Lòng trắng trứng đã đông có còn là protein không?', o: [
            { t: 'Còn: liên kết peptide chưa bị cắt, thử Biuret vẫn sẽ tím', ok: true, good: 'Biến tính chỉ phá cấu trúc không gian. Em làm phép thử Biuret để kiểm tra.' },
            { t: 'Không: protein đã bị phân huỷ thành amino acid', bad: 'Em thử Biuret với ống đã đông: ống vẫn chuyển tím. Amino acid tự do không cho màu tím, vậy protein chưa bị phân huỷ thành amino acid.', sub: 'Biến tính khác với thuỷ phân: liên kết peptide vẫn còn nguyên.' }]
        },
        flow: [
          { pour: NAOH, to: null, say: 'Kéo lọ NaOH tới hai ống trước' },
          { pour: CUSO, to: [null, null], say: 'Kéo lọ CuSO₄ tới hai ống: mỗi ống vài giọt' },
          { wait: 'Em lắc nhẹ: màu hiện dần', seq: [[{ c: '#C9B3DD', clot: true, mc: '#D9CBE8', lc: '#E6DCF0' }, '#BBA3D4'], [{ c: '#9B78BF', clot: true, mc: '#B79ACF', lc: '#C9B3DD' }, VIO]], ms: 900 }
        ],
        res: [{ t: 'Tím', c: '#9B78BF', clot: true, mc: '#B79ACF', lc: '#C9B3DD', k: 4 }, { t: 'Tím', c: VIO, k: 4 }],
        infer: {
          q: 'Ống đã đông vẫn cho màu tím với Biuret. Biến tính đã phá phần nào của protein?', o: ['Cấu trúc không gian (bậc 2, 3, 4); trình tự amino acid còn nguyên', 'Toàn bộ liên kết peptide', 'Không phá gì cả'], a: 0, whys: ['', 'Nếu liên kết peptide bị phá hết thì ống đã đông không còn cho màu tím với Biuret; nhưng ống vẫn tím.', 'Ống đã chuyển từ trong sang đông trắng, nghĩa là cấu trúc của protein đã thay đổi.'], why: 'Ống đã đông trắng nên cấu trúc đã thay đổi; nhưng Biuret vẫn tím nên liên kết peptide còn.', e: 'Biến tính làm mất cấu trúc không gian nhưng không cắt liên kết peptide.',
          moreTitle: 'Nhiệt, acid và ethanol làm gì với protein?',
          more: 'Cấu trúc không gian của protein được giữ bởi các liên kết yếu: liên kết hydrogen, liên kết ion, tương tác kị nước. Nhiệt độ cao làm các phân tử dao động mạnh, phá liên kết yếu. Acid làm đổi điện tích của các gốc amino acid, phá liên kết ion. Ethanol phá lớp nước bao quanh phân tử protein nên protein kết tủa.',
          moreSub: 'Chuỗi polypeptide duỗi ra, các vùng kị nước lộ ra ngoài và dính vào nhau, nên dung dịch đục rồi đông tụ. Liên kết peptide không bị cắt, vì vậy biến tính khác với thuỷ phân.'
        }
      }
    ]
  };
  UP.HS53 = {
    tests: [{
      n: 'Đun với ninhydrin', short: 'Ninhydrin', more: ['Đỏ gạch', 'Xanh lam'], decoy: [{ n: 'Benedict', c: BEN }],
      pre: Q53A,
      flow: [
        { pour: { n: 'ninhydrin', s: 'Ninhydrin', c: CLR }, to: null, say: 'Chọn đúng lọ ninhydrin rồi kéo thả vào giá ống' },
        { ask: Q53B },
        { bath: BATH, seq: [['#EDE6F3', '#F1EBC0', '#E3D3EC', CLR, CLR], ['#D9CCE6', '#EBDD7A', '#9B7BC9', CLR, CLR], ['#B9A7D9', YEL, PURP, CLR, CLR]], clock: ['bắt đầu đun', 'đang đun', 'đủ thời gian'] }
      ],
      // 28/12/2026: mức màu của ống glycine 0,02% (nhạt) và ống lòng trắng trứng 1% (đậm) theo lần làm thật trong báo cáo thực hành Hóa sinh số 5 của thầy Kiên (thí nghiệm 2: 10 giọt ninhydrin 0,1%, đun 1–2 phút).
      res: [{ t: 'Xanh tím nhạt', c: '#B9A7D9', k: 2 }, { t: 'Vàng', c: YEL, k: 3 }, { t: 'Xanh tím đậm', c: PURP, k: 4 }, { t: 'Không màu', c: CLR, k: 0 }, { t: 'Không màu', c: CLR, k: 0 }],
      infer: {
        q: 'Glycine (không có liên kết peptide) và lòng trắng trứng đều lên màu xanh tím; glucose và nước cất không lên màu. Ninhydrin nhận biết nhóm nào?', o: ['Nhóm amino tự do', 'Liên kết peptide', 'Nhóm –OH'], a: 0, whys: ['', 'Glycine là một amino acid đơn lẻ, không có liên kết peptide nào, mà vẫn lên màu xanh tím.', 'Glucose có nhiều nhóm –OH nhưng ống glucose không lên màu.'], why: 'Glycine không có liên kết peptide mà vẫn lên màu; glucose có nhiều nhóm –OH mà không lên màu.', e: 'Ninhydrin phản ứng với nhóm amino tự do. Amino acid nào cũng có nhóm này; protein còn nhóm amino tự do ở đầu chuỗi và ở gốc lysine.',
        moreTitle: 'Vì sao proline cho màu vàng, còn protein cũng lên màu?',
        more: 'Khi đun, ninhydrin phản ứng với nhóm amino tự do của amino acid. Nitrogen của nhóm amino nối hai phân tử ninhydrin thành một hợp chất màu xanh tím. Ở proline, nitrogen đã nằm trong vòng (amine bậc hai) nên phản ứng đi theo hướng khác và cho sản phẩm màu vàng.',
        moreSub: 'Trong protein, hầu hết nhóm amino đã tham gia liên kết peptide; ninhydrin phản ứng với các nhóm amino còn tự do. Màu đậm hay nhạt tuỳ lượng nhóm amino tự do có trong ống: trong một lần làm thật, dung dịch lòng trắng trứng 1% cho màu đậm hơn dung dịch glycine 0,02%.'
      }
    }]
  };
  const SALT = { n: '(NH₄)₂SO₄ bão hoà', s: '(NH₄)₂SO₄|bão hoà', c: CLR };
  UP.HS54 = {
    tests: [
      {
        n: 'Gây tủa bằng muối và bằng nhiệt', short: 'Gây tủa', more: ['Chuyển tím'],
        flow: [
          { pour: SALT, only: [0], to: [EGG], say: 'Kéo lọ (NH₄)₂SO₄ bão hoà tới ống A', toast: 'Ống A vẫn trong: nồng độ muối chưa đủ cao' },
          { ask: Q54 },
          { pour: SALT, only: [0], to: [{ c: '#F5F3E2' }], say: 'Kéo lọ muối tới ống A lần nữa' },
          { pour: SALT, only: [0], to: [PPT2], say: 'Kéo lọ muối tới ống A thêm một lần' },
          { info: { k: 'Vì sao thêm nhiều muối thì protein kết tủa?', t: 'Trong dung dịch, mỗi phân tử protein được một lớp phân tử nước bao quanh nên không dính vào nhau. Khi nồng độ muối đủ cao, các ion của muối giữ lấy phần lớn nước; protein mất lớp nước bao quanh, tụ lại và kết tủa.', sub: 'Mỗi loại protein kết tủa ở một nồng độ muối riêng. Với lòng trắng trứng, khi (NH₄)₂SO₄ đạt khoảng một nửa độ bão hoà thì nhóm globulin kết tủa trước; albumin cần nồng độ muối cao hơn.' } },
          { tool: 'hot', n: 'Cốc|nước sôi', only: [1], seq: [[null, { c: '#F3F1DC', hot: 1 }], [null, { c: '#F6F5E8', milky: true, hot: 2 }], [null, HOT2]], ms: 900, say: 'Kéo cốc nước sôi tới ống B để đun nóng ống này', toast: 'Ống B đông trắng vì nhiệt làm protein biến tính, như ở bài 5.2' }
        ],
        res: [{ t: 'Vẩn đục rồi tủa trắng bông', c: '#F4F3EA', flake: true, k: 3 }, { t: 'Đục rồi đông trắng', c: '#FAFAF5', clot: true, k: 4 }, { t: 'Vẫn trong', c: EGG, k: 0 }]
      },
      {
        n: 'Thêm nước cất vào cả ba ống', short: 'Thêm nước', more: ['Chuyển tím'],
        samples: [{ n: 'Ống A: đã tủa do muối', s: 'A · muối', c: '#F4F3EA', flake: true }, { n: 'Ống B: đã đông do nhiệt (đã nguội)', s: 'B · đun', c: '#FAFAF5', clot: true }, { n: 'Ống C: để nguyên', s: 'C · để nguyên', c: EGG }],
        pre: {
          n: 'Cách kiểm tra', q: 'Làm gì để biết protein trong tủa có còn nguyên cấu trúc không?', o: [
            { t: 'Pha loãng bằng nước cất xem tủa có tan lại không', ok: true, good: 'Nếu cấu trúc còn nguyên, khi nồng độ muối giảm protein sẽ tan trở lại.' },
            { t: 'Đun cả hai ống', bad: 'Đun xong, cả hai ống đều đông trắng: nhiệt đã làm biến tính protein ở cả hai, nên không còn so sánh được.', sub: 'Chỉ cần pha loãng bằng nước cất.' }]
        },
        flow: [{ pour: { n: 'Nước cất', c: CLR }, to: [{ c: '#F5F3E2', milky: true, mc: 'rgba(246,244,230,.8)' }, CLOT, EGG], say: 'Kéo lọ nước cất tới cả ba ống: mỗi ống cùng một lượng nước', toast: 'Ống C cũng được thêm nước như hai ống kia, để ba ống chỉ khác nhau ở cách xử lí trước đó' }, Object.assign({}, STOP, { n: 'Lắc nhẹ', s: 'Nút|cao su', to: [EGG, CLOT, EGG], say: 'Kéo nút cao su tới giá ống: em đậy nút rồi lắc nhẹ' })],
        res: [{ t: 'Tủa tan, trong trở lại', c: EGG, k: 0 }, { t: 'Khối đông không tan', c: '#FAFAF5', clot: true, k: 4 }, { t: 'Vẫn trong', c: EGG, k: 0 }]
      },
      {
        n: 'Thêm muối lần nữa vào ống A', short: 'Thêm muối lại', more: ['Vẫn trong', 'Chuyển tím'],
        samples: [{ n: 'Ống A: đã trong trở lại', s: 'Ống A', c: EGG }],
        flow: [{ pour: SALT, to: [{ c: '#F5F3E2' }], say: 'Kéo lọ (NH₄)₂SO₄ bão hoà tới ống A' }, { pour: SALT, to: [PPT2], say: 'Kéo lọ muối tới ống A lần nữa' }],
        res: [{ t: 'Tủa trắng xuất hiện lại', c: '#F4F3EA', flake: true, k: 3 }],
        infer: {
          q: 'Tủa do muối tan lại khi pha loãng và tủa lại khi thêm muối; tủa do nhiệt thì không tan lại. Điều đó cho biết gì?', o: ['Muối không phá cấu trúc không gian của protein; nhiệt thì phá', 'Muối phá cấu trúc mạnh hơn nhiệt', 'Hai cách đều phá liên kết peptide'], a: 0, whys: ['', 'Tủa do muối tan lại được khi pha loãng, còn khối đông do nhiệt thì không: nhiệt mới là tác nhân phá cấu trúc.', 'Nếu liên kết peptide bị phá thì protein đã thành amino acid và không thể tủa lại khi thêm muối lần nữa.'], why: 'Protein tan lại được nghĩa là cấu trúc của nó chưa bị hỏng.', e: 'Kết tủa bằng muối là thuận nghịch; biến tính bằng nhiệt là không thuận nghịch.',
          moreTitle: 'Vì sao muối làm protein kết tủa mà không làm hỏng protein?',
          more: 'Trong dung dịch, mỗi phân tử protein được một lớp phân tử nước bao quanh, nhờ đó không dính vào nhau. Ở nồng độ muối cao, các ion của muối giữ lấy phần lớn nước. Protein mất lớp nước bao quanh, các phân tử tụ lại và kết tủa.',
          moreSub: 'Cấu trúc không gian của protein không bị phá, nên khi pha loãng protein lấy lại lớp nước và tan trở lại. Nhiệt thì phá các liên kết yếu giữ cấu trúc không gian, nên không trở lại được. Vì vậy muốn tách một enzyme mà giữ hoạt tính, người ta kết tủa bằng muối.'
        }
      }
    ]
  };
  // ---- các bài định lượng: thêm câu chọn cách làm hỏi đúng bước, cho đo thêm lượt, thẻ giải thích vì sao các lần đo khác nhau ----
  const WHY = 'Mỗi lần đo là một lần pha và trộn mới: lượng enzyme lấy bằng pipette và thời điểm lấy mẫu không lần nào giống hệt lần nào, nên thời gian mất màu khác nhau. Không lần nào là «sai»: ta đo ít nhất 3 lần rồi lấy trung bình, và dùng sai số chuẩn (SE) để biết trung bình đó đáng tin đến đâu. Em có thể đo thêm để SE nhỏ đi.';
  UP.HS23 = {
    partsPatch: [{
      pre: {
        n: 'Ống đối chứng', q: 'Ống A chứa hồ tinh bột và HCl. Ống đối chứng B nên chứa gì để biết vai trò của acid?', o: [
          { t: 'Hồ tinh bột + nước cất, đun cùng nồi với ống A', ok: true, good: 'Hai ống chỉ khác nhau ở acid. Nếu ống B không đổi màu thì thay đổi ở ống A là do acid chứ không phải do nhiệt.' },
          { t: 'Hồ tinh bột + HCl, để ngoài nồi', bad: 'Ống để ngoài khác ống A ở nhiệt độ chứ không khác ở acid. Em sẽ biết vai trò của nhiệt, nhưng vẫn chưa biết vai trò của acid.', sub: 'Đối chứng chỉ được khác mẫu thử ở đúng yếu tố đang khảo sát.' },
          { t: 'Nước cất + HCl', bad: 'Ống này không có tinh bột nên giọt thử với iodine luôn vàng. Nó không cho biết tinh bột có tự biến đổi khi đun hay không.', sub: 'Ống đối chứng phải có tinh bột.' }]
      },
      title: 'Thử iodine theo thời gian đun', verb: 'Lấy một giọt từ mỗi ống', scene: spotLevels([0, 2, 4, 6, 8, 10, 12, 14]),
      series: [{ n: 'Ống A (có acid)', c: '#B36AE2', f: t => [5, 5, 4, 4, 3, 2, 1, 1][Math.round(t / 2)] }],
      y: { n: 'Mức màu của ống A (thang 1 đến 5)', unit: '', dp: 0, res: 1, min: 1, max: 5 },   // trục khớp thang màu 1–5 (trước đây vẽ tới 8)
      read: { tol: 0.4, expect: v => Math.round(v), led: 'so màu giọt của ống A với thang màu', ask: 'giọt của ống A ứng với mức màu nào (từ 1 đến 5)?', say: 'So màu giọt vừa nhỏ của ống A (hàng trên, ô đang khoanh) với thang màu ở dưới rồi nhập mức màu', hint: 'Tìm trên thang màu ô giống màu giọt của ống A nhất, nhập số ghi dưới ô đó', wrong: 'Chưa khớp. Em so lại màu giọt của ống A với thang màu' },
      say: 'Chọn từng mốc thời gian rồi lấy một giọt từ mỗi ống nhỏ vào giếng có iodine. Các mốc thời gian là số minh hoạ',
      chartSay: 'Mức màu của ống A giảm từ 5 (xanh tím) về 1 (vàng nâu). Trên đĩa, hàng ống B (không acid) vẫn xanh tím ở mọi mốc'
    }],
    order: ['p0', 't0'],
    tests: [{
      n: 'Mẫu từ ống A: thử Benedict', short: 'Benedict', more: ['Xanh lục'], pre: NEUT,
      samples: [{ n: 'Mẫu lấy ở phút 0', s: 'Phút 0', c: MILK }, { n: 'Mẫu lấy ở giữa quá trình', s: 'Giữa chừng', c: CLR }, { n: 'Mẫu lấy ở cuối', s: 'Cuối', c: CLR }],
      flow: [
        { tool: 'spoon', n: 'Thìa|NaHCO₃', seq: [3, 3, 2, 1].map(f => [{ c: MILK, fizz: f }, { c: CLR, fizz: f }, { c: CLR, fizz: f }]).concat([[MILK, CLR, CLR]]), ms: 900, clock: ['ba mẫu sủi bọt mạnh', 'thêm NaHCO₃: vẫn sủi bọt', 'bọt ít dần', 'bọt ít dần', 'hết sủi bọt'], say: 'Kéo thìa NaHCO₃ tới giá ống: em thêm từng ít một cho tới khi cả ba mẫu hết sủi bọt', toast: 'Ba mẫu sủi bọt khí CO₂ rồi hết sủi: acid đã được trung hoà' },
        { pour: { n: 'Benedict', c: BEN }, to: BEN, say: 'Kéo lọ Benedict tới giá ống' },
        { bath: BATH, seq: [[BEN, GRN2, GRN2], [BEN, YEL2, ORG], [BEN, ORG, brick]], clock: ['bắt đầu đun', 'đang đun', 'đủ 5 phút'] }
      ],
      res: [{ t: 'Giữ màu xanh lam', c: BEN, k: 0 }, { t: 'Vàng cam', c: ORG, k: 2 }, { t: 'Kết tủa đỏ gạch', c: BRICK, ppt: '#9C3A20', k: 4 }],
      infer: {
        q: 'Càng đun lâu với acid, giọt thử iodine càng nhạt còn phản ứng Benedict càng mạnh. Vì sao?', o: ['Mạch tinh bột bị cắt ngắn dần, tạo thêm ngày càng nhiều đầu khử', 'Iodine bay hơi dần, Benedict đặc dần', 'Acid phản ứng trực tiếp với iodine và Benedict'], a: 0, whys: ['', 'Ống B cũng được đun cùng nồi nhưng giọt thử vẫn xanh tím.', 'Ở phút 0, ống A đã có acid mà giọt thử vẫn xanh tím và mẫu thử Benedict vẫn xanh lam.'], why: 'Ống B cũng được đun nhưng giọt thử vẫn xanh tím.', e: 'Acid xúc tác cắt mạch tinh bột thành dextrin, rồi maltose và glucose.',
        moreTitle: 'Chuyện gì xảy ra với mạch tinh bột?',
        more: 'Ion H⁺ xúc tác cắt liên kết α-1,4-glycoside bằng nước. Mạch tinh bột ngắn dần thành các dextrin, rồi maltose và glucose. Mạch càng ngắn thì vòng xoắn giữ iodine càng ngắn: dextrin dài cho màu tím, dextrin ngắn hơn cho nâu đỏ, dextrin rất ngắn, maltose và glucose không cho màu.',
        moreSub: 'Mỗi liên kết bị cắt tạo thêm một đầu khử, nên phản ứng Benedict mạnh dần. Ống B cho thấy chỉ đun nóng, không có acid, thì trong thời gian này tinh bột chưa bị thuỷ phân đáng kể.'
      }
    }]
  };
  UP.HS44 = {
    partsPatch: [{
      title: 'Đo Tm của 4 mẫu DNA chuẩn', verb: 'Đun mẫu, ghi đường cong', scene: meltScene,
      x: { n: '% G–C của mẫu', unit: '%', values: [26.5, 42, 50, 66], labels: ['C. perfringens · 26,5%', 'Tuyến ức bê · 42%', 'E. coli · 50%', 'P. aeruginosa · 66%'], min: 20, max: 80, noun: 'mẫu' },
      y: { n: 'Tm', unit: '°C', dp: 1, res: 0.1, min: 70, max: 110 },
      read: { tol: 0.5, led: 'đọc Tm trên đường cong', ask: 'đường cong cắt vạch 50% ở bao nhiêu °C?', say: 'Tm là nhiệt độ tại đó độ hấp thụ đã tăng được một nửa: tìm chỗ đường cong cắt vạch đỏ 50% rồi nhập nhiệt độ', hint: 'Dóng từ giao điểm của đường cong với vạch đỏ 50% xuống trục nhiệt độ; mỗi vạch dọc là 1 °C', wrong: 'Chưa khớp với đường cong. Em dóng lại từ giao điểm với vạch 50%; mỗi vạch dọc là 1 °C' },
      say: 'Chọn một mẫu DNA ở bảng bên phải rồi bấm nút: máy đun mẫu trong đệm saline–citrate và vẽ đường cong nóng chảy. Mỗi mẫu đo 3 lần',
      maxReps: 5, infoTitle: 'Vì sao ba lần đo Tm của cùng một mẫu không trùng nhau?', info: 'Mỗi lần đo là một lần đun lại mẫu từ đầu và dựng lại cả đường cong. Tm giữa các lần lệch nhau vài phần mười độ; bài báo gốc (Marmur và Doty, 1962) nêu độ lệch chuẩn khi đo lặp lại là 0,4 °C, và web dùng đúng mức đó. Ta lấy trung bình và dùng sai số chuẩn (SE) để biết trung bình đáng tin đến đâu.',
      pre: [{
        n: 'Chuẩn máy', q: 'Trước khi đo mẫu DNA đầu tiên, em làm gì với máy quang phổ?', o: [
          { t: 'Đo mẫu trắng (dung dịch đệm) rồi đặt về 0', ok: true, good: 'Mẫu trắng cho biết phần ánh sáng do cuvette và dung dịch đệm hấp thụ. Đặt về 0 để số đo sau đó chỉ còn là của DNA.' },
          { t: 'Đo mẫu DNA ngay', bad: 'Mọi số đo A260 đều lệch lên cùng một lượng, vì máy tính cả phần hấp thụ của cuvette và dung dịch đệm.', sub: 'Luôn chuẩn máy bằng mẫu trắng.' }]
      }, {
        n: 'Cách cầm cuvette', q: 'Em cầm cuvette ở mặt nào?', o: [
          { t: 'Hai mặt nhám', ok: true, good: 'Tia sáng đi qua hai mặt trong suốt. Giữ hai mặt đó sạch thì số đo mới đúng.' },
          { t: 'Hai mặt trong suốt', bad: 'Số đo nhảy lung tung. Dấu vân tay nằm ngay trên đường đi của tia sáng và hấp thụ một phần ánh sáng.', sub: 'Chỉ cầm cuvette ở mặt nhám.' }]
      }]
    }]
  };
  // ================= KHU 2 =================
  const SUG = [{ n: 'Glucose', c: CLR }, { n: 'Fructose', c: CLR }, { n: 'Galactose', c: CLR }, { n: 'Maltose', c: CLR }, { n: 'Sucrose', c: CLR }, { n: 'Hồ tinh bột', s: 'Tinh bột', c: MILK }, { n: 'Nước cất', c: CLR }];
  D({
    id: 'HS21', code: 'HS 2.1', name: 'Nhận biết đường khử và phản ứng thuỷ phân', icon: '🍬', grade: G10 + ' · Thực hành nhận biết một số phân tử sinh học',
    hook: 'Trước khi có que thử, người ta tìm đường trong nước tiểu bằng chính phản ứng em sắp làm.',
    goal: 'Loại đường nào khử được thuốc thử Benedict? Vì sao sucrose chỉ cho phản ứng sau khi bị thuỷ phân?',
    predict: { q: 'Nhóm nào sẽ KHÔNG đổi màu khi đun với Benedict?', o: ['Glucose và fructose', 'Sucrose, hồ tinh bột và nước cất', 'Chỉ nước cất'], a: 1 },
    samples: SUG,
    tests: [
      { n: 'Đun với thuốc thử Benedict', reagent: { n: 'Benedict', c: BEN }, heat: true, res: [{ t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Giữ màu xanh lam', c: BEN, k: 0 }, { t: 'Giữ màu xanh lam', c: BEN, k: 0 }, { t: 'Giữ màu xanh lam', c: BEN, k: 0 }] },
      { n: 'Sucrose đun với HCl, trung hoà bằng NaHCO₃, rồi thử Benedict', reagent: { n: 'Benedict', c: BEN }, heat: true, samples: [{ n: 'Sucrose đã thuỷ phân', s: 'Đã thuỷ phân', c: CLR }, { n: 'Sucrose chưa xử lí', s: 'Chưa xử lí', c: CLR }], res: [{ t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Giữ màu xanh lam', c: BEN, k: 0 }] }
    ],
    unknown: { n: 'Mẫu lạ X sau khi đun với Benedict, đặt cạnh hai ống chuẩn', short: 'Mẫu lạ · Benedict', q: 'Mẫu lạ có đường khử không?', labels: ['Mẫu lạ'], pool: [
      { label: 'Có nhiều đường khử', r: [{ c: BRICK, ppt: '#9C3A20' }], why: 'Ống mẫu lạ cho kết tủa đỏ gạch như ống chuẩn glucose: trong mẫu có nhiều đường khử, đã khử Cu²⁺ (xanh lam) của thuốc thử thành Cu₂O (đỏ gạch).' },
      { label: 'Có ít đường khử', r: [{ c: '#A7B04A', t: 'Vàng lục', stop: 1 }], why: 'Màu vàng lục nằm giữa xanh lam của ống chuẩn nước cất và đỏ gạch của ống chuẩn glucose: chỉ một phần Cu²⁺ bị khử thành Cu₂O, tức là lượng đường khử trong mẫu thấp.' },
      { label: 'Không có đường khử', r: [{ c: BEN }], why: 'Ống mẫu lạ giữ màu xanh lam như ống chuẩn nước cất: trong mẫu không có chất nào khử được Cu²⁺ của thuốc thử.' }] },
    truth: 'sucrose, hồ tinh bột và nước cất giữ màu xanh lam.',
    sub: 'Sucrose không còn nhóm khử tự do; sau khi thuỷ phân thành glucose và fructose thì cho kết tủa đỏ gạch.',
    quiz: [{ q: 'Fructose là ketose nhưng vẫn cho kết tủa đỏ gạch. Giải thích nào đúng?', options: [{ t: 'Trong môi trường kiềm, fructose chuyển thành dạng có nhóm aldehyde', ok: true }, { t: 'Fructose bị thuỷ phân thành glucose', why: 'Fructose là đường đơn, không thuỷ phân được nữa.' }, { t: 'Benedict phản ứng với mọi loại đường', why: 'Sucrose là đường nhưng không phản ứng.' }], explain: 'Thuốc thử Benedict có tính kiềm, làm ketose đồng phân hoá thành aldose.' }],
    conclusion: 'Glucose, fructose, galactose, maltose là đường khử. Sucrose và tinh bột không khử; sucrose bị acid thuỷ phân thành glucose và fructose.'
  });

  D({
    id: 'HS22', code: 'HS 2.2', name: 'Nhận biết tinh bột', icon: '🥔', grade: G10 + ' · Carbohydrate',
    hook: 'Nhỏ thuốc sát trùng iodine lên lát khoai tây, chỗ đó chuyển xanh tím ngay.',
    goal: 'Mẫu nào chứa tinh bột, và vì sao iodine đổi màu khi gặp tinh bột?',
    predict: { q: 'Bông là cellulose, cũng cấu tạo từ glucose như tinh bột. Nhỏ iodine lên bông sẽ có màu gì?', o: ['Xanh tím', 'Giữ màu vàng nâu', 'Đỏ gạch'], a: 1 },
    tests: [
      { n: 'Nhỏ dung dịch iodine', vessel: 'well', reagent: { n: 'iodine', s: 'Iodine', c: IOD }, samples: [{ n: 'Hồ tinh bột', s: 'Tinh bột', art: 'paste' }, { n: 'Lát khoai tây', s: 'Khoai tây', art: 'slice' }, { n: 'Cơm', art: 'rice' }, { n: 'Bột mì', art: 'flour' }, { n: 'Dung dịch glucose', s: 'Glucose', art: 'sol' }, { n: 'Dung dịch sucrose', s: 'Sucrose', art: 'sol' }, { n: 'Bông (cellulose)', s: 'Bông', art: 'cotton' }, { n: 'Nước cất', art: 'sol' }], res: [BLK, BLK, BLK, BLK].map(c => ({ t: 'Xanh tím', c, k: 4 })).concat([IOD, IOD, IOD, IOD].map(c => ({ t: 'Vàng nâu', c, k: 0 }))) },
      { n: 'Hồ tinh bột đã nhỏ iodine: đun nóng rồi để nguội', action: '🔥 Đun rồi làm nguội', samples: [{ n: 'Ống đang nóng', s: 'Đang nóng', c: BLK }, { n: 'Ống đã nguội', s: 'Đã nguội', c: BLK }], res: [{ t: 'Mất màu xanh tím', c: '#E8DDB0', k: 0 }, { t: 'Xanh tím trở lại', c: BLK, k: 4 }] }
    ],
    unknown: { n: 'Mẫu thực phẩm lạ sau khi nhỏ iodine, đặt cạnh hai giếng chuẩn', short: 'Mẫu lạ · Nhỏ iodine', vessel: 'well', art: 'flour', q: 'Mẫu thực phẩm lạ có tinh bột không?', labels: ['Mẫu lạ'], pool: [
      { label: 'Có tinh bột', r: [{ c: BLK }], why: 'Giọt iodine trên mẫu lạ chuyển xanh tím như ở giếng chuẩn hồ tinh bột: trong mẫu có tinh bột.' },
      { label: 'Không có tinh bột', r: [{ c: IOD }], why: 'Giọt iodine trên mẫu lạ giữ màu vàng nâu như ở giếng chuẩn nước cất: đó là màu của riêng iodine, mẫu không có tinh bột.' }] },
    truth: 'bông giữ màu vàng nâu của iodine.',
    sub: 'Mạch cellulose thẳng, không có vòng xoắn để giữ iodine như amylose của tinh bột.',
    quiz: [{ q: 'Vì sao đun nóng thì mất màu xanh tím, để nguội màu lại trở lại?', options: [{ t: 'Nóng làm vòng xoắn amylose duỗi ra, nguội thì xoắn lại và giữ iodine như cũ', ok: true }, { t: 'Nóng làm tinh bột biến thành đường', why: 'Nếu vậy thì khi nguội màu không thể trở lại.' }, { t: 'Iodine bay hơi hết khi nóng', why: 'Nếu bay hết thì khi nguội không còn iodine để lên màu.' }], explain: 'Màu xanh tím là do iodine nằm trong lòng vòng xoắn, không phải một chất mới bền.' }],
    conclusion: 'Tinh bột làm dung dịch iodine chuyển xanh tím. Glucose, sucrose, cellulose không cho màu này.'
  });

  D({
    id: 'HS23', code: 'HS 2.3', name: 'Thuỷ phân tinh bột', icon: '⏱️', grade: G10 + ' · Carbohydrate',
    hook: 'Năm 1811, nhà hoá học Kirchhoff đun tinh bột khoai tây với acid sulfuric loãng và thu được một thứ si-rô ngọt. Tinh bột đã biến thành gì?',
    goal: 'Tinh bột biến đổi thế nào theo thời gian khi bị đun với acid?',
    predict: { q: 'Càng đun lâu với acid, màu của giọt thử với iodine sẽ thế nào?', o: ['Đậm dần', 'Nhạt dần về vàng', 'Không đổi'], a: 1 },
    parts: [{
      title: 'Lấy mẫu thử iodine theo thời gian đun', icon: '🧪', verb: 'Lấy mẫu thử iodine', x: { n: 'Thời gian đun', unit: 'phút', values: [0, 2, 4, 6, 8, 10, 12, 14] },
      series: [{ n: 'Ống A (có acid)', c: '#B36AE2', f: t => [5, 5, 4, 4, 3, 2, 1, 1][Math.round(t / 2)] }, { n: 'Ống B (không acid)', c: '#5BB4EA', f: () => 5 }],
      y: { n: 'Mức màu iodine', unit: '5 xanh tím → 1 vàng', dp: 0, res: 1 }, reps: 1, min: 6, chart: 'line',
      say: 'Chọn từng mốc thời gian rồi lấy mẫu từ hai ống (A | B)', chartSay: 'Mức 5 là xanh tím (còn nguyên tinh bột), mức 1 là vàng (hết tinh bột)'
    }],
    tests: [{ n: 'Mẫu từ ống A: trung hoà rồi đun với Benedict', reagent: { n: 'Benedict', c: BEN }, heat: true, samples: [{ n: 'Phút 0', c: MILK }, { n: 'Phút 6', c: CLR }, { n: 'Phút 14', c: CLR }], res: [{ t: 'Giữ màu xanh lam', c: BEN, k: 0 }, { t: 'Vàng cam', c: ORG, k: 2 }, { t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }] }],
    truth: 'màu nhạt dần từ xanh tím về vàng, tức tinh bột bị cắt ngắn dần.',
    sub: 'Ống B không có acid vẫn xanh tím: chỉ nhiệt thôi thì chưa đủ để thuỷ phân trong thời gian này.',
    quiz: [{ q: 'Các màu tím đỏ, nâu đỏ ở giữa quá trình là của chất nào?', options: [{ t: 'Dextrin: các mạch tinh bột đã bị cắt ngắn', ok: true }, { t: 'Glucose', why: 'Glucose không cho màu với iodine.' }, { t: 'Acid HCl', why: 'Acid là chất xúc tác, không tạo màu với iodine.' }], explain: 'Mạch càng ngắn thì màu với iodine càng nhạt, cuối cùng mất hẳn.' }],
    conclusion: 'Acid xúc tác thuỷ phân tinh bột qua các dextrin tới maltose và glucose: màu với iodine nhạt dần, phản ứng Benedict mạnh dần.'
  });

  D({
    id: 'HS24', code: 'HS 2.4', name: 'Phân biệt glucose và fructose', icon: '🍯', grade: G10 + ' · Carbohydrate',
    hook: 'Mật ong và nước đường glucose đều ngọt, đều khử được Benedict. Làm sao phân biệt?',
    goal: 'Phép thử nào phân biệt được đường aldose với đường ketose?',
    predict: { q: 'Ống nào đổi màu đỏ sớm nhất khi đun với thuốc thử Seliwanoff?', o: ['Glucose', 'Fructose', 'Cả hai cùng lúc'], a: 1 },
    samples: [{ n: 'Glucose', c: CLR }, { n: 'Fructose', c: CLR }, { n: 'Sucrose', c: CLR }, { n: 'Nước cất', c: CLR }],
    tests: [
      { n: 'Seliwanoff: đọc sau 1 phút đun', reagent: { n: 'Seliwanoff', s: 'Seliwan.', c: CLR }, heat: true, res: [{ t: 'Không màu', c: CLR, k: 0 }, { t: 'Đỏ anh đào', c: CHERRY, k: 4 }, { t: 'Đỏ', c: '#D2456E', k: 3 }, { t: 'Không màu', c: CLR, k: 0 }] },
      { n: 'Seliwanoff: đun kéo dài', action: '🔥 Đun tiếp', res: [{ t: 'Hồng nhạt', c: PINK, k: 1 }, { t: 'Đỏ sẫm', c: '#8E1243', k: 4 }, { t: 'Đỏ sẫm', c: '#8E1243', k: 4 }, { t: 'Không màu', c: CLR, k: 0 }] }
    ],
    unknown: { n: 'Mẫu lạ đọc sau 1 phút đun', short: 'Mẫu lạ · Seliwanoff', q: 'Mẫu lạ là một dung dịch đường. Mẫu chứa loại đường nào?', labels: ['Mẫu lạ'], pool: [
      { label: 'Có fructose (như mật ong)', r: [{ c: CHERRY }], why: 'Sau 1 phút đun, ống mẫu lạ đã đỏ anh đào như ống chuẩn fructose: mẫu có đường ketose (fructose).' },
      { label: 'Chỉ có glucose', r: [{ c: CLR }], why: 'Sau 1 phút đun, ống mẫu lạ vẫn không màu như ống chuẩn nước cất: mẫu không có ketose. Glucose là aldose nên chưa kịp lên màu ở mốc 1 phút.' }] },
    truth: 'fructose (ketose) lên màu đỏ anh đào nhanh nhất.',
    sub: 'Glucose chỉ hồng nhạt khi đun lâu, nên phải đọc kết quả đúng mốc thời gian.',
    quiz: [{ q: 'Vì sao sucrose cũng cho màu đỏ với Seliwanoff?', options: [{ t: 'Acid trong thuốc thử thuỷ phân sucrose, giải phóng fructose', ok: true }, { t: 'Sucrose là một ketose', why: 'Sucrose là đường đôi gồm glucose và fructose.' }, { t: 'Thuốc thử phản ứng với mọi loại đường như nhau', why: 'Glucose ở mốc 1 phút không lên màu.' }], explain: 'Thuốc thử chứa HCl; khi đun, sucrose bị thuỷ phân ra fructose.' }],
    conclusion: 'Ketose (fructose) phản ứng với Seliwanoff nhanh hơn nhiều so với aldose (glucose). Phép thử dựa vào tốc độ nên phải đọc đúng thời điểm.'
  });

  // ================= KHU 3 =================
  D({
    id: 'HS31', code: 'HS 3.1', name: 'Phép thử nhũ tương', icon: '🥛', grade: G10 + ' · Thực hành nhận biết một số phân tử sinh học',
    hook: 'Dầu ăn không tan trong nước. Vậy làm thế nào để biết một mẫu thức ăn có chất béo hay không?',
    goal: 'Mẫu thực phẩm nào chứa lipid?',
    predict: { q: 'Nhóm nào làm nước đục trắng khi rót phần ethanol vào?', o: ['Dầu ăn và lạc', 'Nước đường và nước cất', 'Tất cả các mẫu'], a: 0 },
    samples: [{ n: 'Dầu ăn', c: OIL, lv: 0.07 }, { n: 'Lạc giã nhỏ', s: 'Lạc', c: '#C9A66B', solid: true }, { n: 'Nước đường', c: CLR, lv: 0.07 }, { n: 'Nước cất', c: CLR, lv: 0.07 }],
    tests: [{ n: 'Lắc với ethanol, gạn phần trong rót vào nước', reagent: { n: 'Ethanol', c: CLR }, action: '💧 Rót vào nước', mid: CLR, res: [{ t: 'Trắng đục như sữa', c: '#F5F3EC', k: 4 }, { t: 'Trắng đục như sữa', c: '#F5F3EC', k: 4 }, { t: 'Trong suốt', c: CLR, k: 0 }, { t: 'Trong suốt', c: CLR, k: 0 }] }],
    unknown: { n: 'Mẫu lạ sau khi rót vào nước', short: 'Mẫu lạ · Nhũ tương', x: { c: '#E7DFC6', lv: 0.07, solid: false }, q: 'Mẫu thực phẩm lạ có lipid không?', labels: ['Mẫu lạ'], pool: [
      { label: 'Có lipid', r: [{ c: '#F5F3EC' }], why: 'Ống nước nhận phần ethanol của mẫu lạ trở nên trắng đục như ở ống chuẩn dầu ăn: lipid tan trong ethanol đã tách thành các giọt rất nhỏ lơ lửng khi gặp nước.' },
      { label: 'Không có lipid', r: [{ c: CLR }], why: 'Ống nước nhận phần ethanol của mẫu lạ vẫn trong suốt như ở ống chuẩn nước cất: không có lipid tách ra thành nhũ tương.' }] },
    truth: 'dầu ăn và lạc làm nước đục trắng.',
    sub: 'Lipid tan trong ethanol nhưng không tan trong nước, nên khi gặp nước tách thành các giọt rất nhỏ lơ lửng.',
    quiz: [{ q: 'Vì sao nước trở nên trắng đục?', options: [{ t: 'Các giọt lipid rất nhỏ lơ lửng trong nước tán xạ ánh sáng', ok: true }, { t: 'Lipid phản ứng với nước tạo chất kết tủa trắng', why: 'Không có phản ứng hoá học nào ở đây.' }, { t: 'Ethanol có màu trắng', why: 'Ethanol trong suốt; ống nước cất vẫn trong.' }], explain: 'Đây là nhũ tương: lipid phân tán thành giọt nhỏ trong nước.' }],
    conclusion: 'Mẫu có lipid tạo nhũ tương trắng đục khi dịch chiết ethanol được rót vào nước.'
  });

  D({
    id: 'HS32', code: 'HS 3.2', name: 'Vết trong mờ', icon: '📄', grade: G10 + ' · Lipid',
    hook: 'Tờ giấy gói bánh rán có những vệt trong, soi lên đèn nhìn xuyên qua được.',
    goal: 'Vì sao lipid để lại vết trong mờ trên giấy còn nước thì không?',
    predict: { q: 'Sau khi sấy khô, những ô nào còn vết trong mờ?', o: ['Dầu ăn, bơ, mỡ lợn, lạc', 'Nước và ethanol', 'Tất cả các ô'], a: 0 },
    tests: [{ n: 'Nhỏ mẫu lên giấy, sấy khô rồi soi trước đèn', vessel: 'well', action: '💨 Sấy khô và soi đèn', samples: [{ n: 'Dầu ăn', c: '#D8D2B8' }, { n: 'Bơ', c: '#D8D2B8' }, { n: 'Mỡ lợn', c: '#D8D2B8' }, { n: 'Hạt lạc', s: 'Lạc', c: '#D8D2B8' }, { n: 'Nước', c: '#D8D2B8' }, { n: 'Ethanol', c: '#D8D2B8' }], res: [{ t: 'Vết trong mờ', c: '#FFF6C9', k: 4 }, { t: 'Vết trong mờ', c: '#FFF6C9', k: 4 }, { t: 'Vết trong mờ', c: '#FFF6C9', k: 4 }, { t: 'Vết trong mờ', c: '#FFF6C9', k: 4 }, { t: 'Không còn vết', c: '#F4F4F0', k: 0 }, { t: 'Không còn vết', c: '#F4F4F0', k: 0 }] }],
    truth: 'chỉ dầu ăn, bơ, mỡ lợn và lạc để lại vết trong mờ.',
    sub: 'Khi còn ướt, vết nước và vết ethanol cũng trong mờ; hai vết này mất đi khi giấy khô.',
    quiz: [{ q: 'Vì sao phải chờ giấy khô rồi mới soi đèn?', options: [{ t: 'Khi còn ướt, vết nước cũng trong mờ nên dễ kết luận nhầm', ok: true }, { t: 'Giấy ướt dễ rách', why: 'Giấy ướt đúng là dễ rách, nhưng lí do chính là khi còn ướt vết nước cũng trong mờ như vết dầu.' }, { t: 'Lipid chỉ xuất hiện khi khô', why: 'Lipid có sẵn trong mẫu từ đầu.' }], explain: 'Nước bay hơi hết, còn lipid không bay hơi nên vết vẫn ở lại.' }],
    conclusion: 'Lipid không bay hơi, lấp khe giữa các sợi giấy nên ánh sáng đi qua nhiều hơn: vết trong mờ không mất đi.'
  });

  D({
    id: 'HS33', code: 'HS 3.3', name: 'Nhận biết lipid bằng Sudan III', icon: '🔴', grade: G10 + ' · Lipid',
    hook: 'Muốn nhìn thấy giọt mỡ trong tế bào dưới kính hiển vi, người ta nhuộm bằng gì?',
    goal: 'Thuốc nhuộm Sudan III đi vào lớp dầu hay lớp nước, và vì sao?',
    predict: { q: 'Sau khi lắc và để yên, lớp nào trong ống dầu + nước có màu đỏ?', o: ['Lớp trên (dầu)', 'Lớp dưới (nước)', 'Cả hai lớp'], a: 0 },
    samples: [{ n: 'Dầu ăn + nước', s: 'Dầu + nước', c: '#DCD68F' }, { n: 'Nước cất (đối chứng)', s: 'Nước cất', c: CLR }],
    tests: [{ n: 'Nhỏ Sudan III, lắc rồi để yên', reagent: { n: 'Sudan III', s: 'Sudan III', c: RED }, action: '⏳ Lắc và để yên', mid: PINK, res: [{ t: 'Lớp dầu ở trên đỏ cam', c: '#E0703A', k: 4 }, { t: 'Chỉ một lớp, đỏ cam nhạt', c: '#F2C4A6', k: 0 }] }],
    truth: 'lớp dầu ở trên bắt màu đỏ cam.',
    sub: 'Sudan III không phân cực nên tan trong lipid; dầu nhẹ hơn nước nên nổi lên trên. Ống nước cất không có dầu nên chỉ có một lớp màu nhạt.',
    quiz: [{ q: 'Sudan III làm lipid có màu bằng cách nào?', options: [{ t: 'Hoà tan vào lipid vì cùng không phân cực', ok: true }, { t: 'Phản ứng hoá học với lipid tạo chất mới màu đỏ', why: 'Đây là hiện tượng hoà tan, không tạo chất mới.' }, { t: 'Bám lên thành ống nghiệm', why: 'Màu nằm trong lớp dầu chứ không ở thành ống.' }], explain: 'Chất không phân cực tan tốt trong dung môi không phân cực.' }],
    conclusion: 'Sudan III tan trong lipid nên lớp dầu, mỡ bắt màu đỏ cam; lớp nước hầu như không bắt màu.'
  });

  D({
    id: 'HS34', code: 'HS 3.4', name: 'Phản ứng xà phòng hoá', icon: '🧼', grade: G10 + ' · Lipid',
    hook: 'Ngày xưa người ta nấu xà phòng từ mỡ động vật và nước tro bếp.',
    goal: 'Chất béo cấu tạo từ những thành phần nào, và làm sao tách chúng ra?',
    predict: { q: 'Lắc với nước, ống nào tạo bọt bền?', o: ['Dầu ăn chưa xử lí', 'Sản phẩm sau khi đun dầu với NaOH', 'Cả hai ống'], a: 1 },
    seq: { title: 'Nấu xà phòng từ dầu ăn', items: ['Đeo kính bảo hộ và găng tay', 'Cho dầu ăn, ethanol và dung dịch NaOH vào bát sứ', 'Đun nhẹ và khuấy đến khi hết váng dầu', 'Rót hỗn hợp vào dung dịch NaCl bão hoà', 'Vớt lớp rắn trắng nổi lên'], wrong: 'Làm sai thứ tự: hoá chất ăn da có thể bắn vào người, hoặc dầu chưa phản ứng hết nên không thu được xà phòng.' },
    tests: [{ n: 'Lắc với nước', reagent: { n: 'Nước', c: LBL }, action: '🫧 Lắc', mid: LBL, samples: [{ n: 'Sản phẩm sau khi đun', s: 'Sản phẩm', c: WHT }, { n: 'Dầu ăn chưa xử lí', s: 'Dầu ăn', c: OIL }], res: [{ t: 'Bọt dày, bền', c: '#F6F8FA', k: 4 }, { t: 'Không bọt, tách lớp lại', c: '#DCD68F', k: 0 }] }],
    truth: 'chỉ sản phẩm sau khi đun với NaOH tạo bọt bền.',
    sub: 'Dầu ăn đã bị thuỷ phân thành glycerol và muối sodium của acid béo, tức xà phòng.',
    quiz: [{ q: 'Một phân tử triglyceride cần bao nhiêu phân tử NaOH để xà phòng hoá hoàn toàn?', options: [{ t: '3, vì có 3 liên kết ester', ok: true }, { t: '1, vì có 1 phân tử glycerol', why: 'Mỗi gốc acid béo gắn với glycerol bằng một liên kết ester riêng.' }, { t: '2', why: 'Triglyceride có ba gốc acid béo.' }], explain: 'Triglyceride gồm 1 glycerol liên kết với 3 acid béo.' }],
    conclusion: 'Triglyceride + 3 NaOH → glycerol + 3 muối sodium của acid béo. Xà phòng có đầu ưa nước và đuôi kị nước nên tạo bọt và rửa được dầu mỡ.'
  });

  // ================= KHU 4 =================
  D({
    id: 'HS41', code: 'HS 4.1', name: 'Tách chiết DNA', icon: '🧬', grade: G10 + ' · Nucleic acid; Sinh học 12 · Thực hành tách chiết DNA',
    hook: 'Chỉ với nước rửa bát, muối và cồn trong bếp, em có thể nhìn thấy DNA bằng mắt thường.',
    goal: 'Mỗi bước trong quy trình tách chiết DNA có tác dụng gì?',
    predict: { q: 'Nước rửa bát được thêm vào để làm gì?', o: ['Phá màng tế bào và màng nhân', 'Làm DNA kết tủa', 'Làm sạch gan'], a: 0 },
    seq: { title: 'Tách DNA từ gan gà', items: ['Nghiền gan với nước cất', 'Lọc lấy dịch qua vải', 'Thêm nước rửa bát và muối, khuấy nhẹ', 'Thêm nước ép dứa, khuấy nhẹ rồi chờ', 'Rót ethanol lạnh chảy dọc thành ống', 'Dùng que xoay nhẹ để cuộn sợi tủa'], wrong: 'Sai thứ tự nên DNA chưa được giải phóng hoặc chưa được làm sạch: không thu được sợi tủa.' },
    tests: [{ n: 'So sánh khi đổi một yếu tố của quy trình', reagent: { n: 'Ethanol', c: CLR }, samples: [{ n: 'Đúng quy trình', s: 'Đúng', c: '#E6C9B8' }, { n: 'Không dùng nước rửa bát', s: 'Không xà phòng', c: '#E6C9B8' }, { n: 'Không dùng muối', s: 'Không muối', c: '#E6C9B8' }, { n: 'Dùng ethanol ấm', s: 'Cồn ấm', c: '#E6C9B8' }, { n: 'Khuấy mạnh', s: 'Khuấy mạnh', c: '#E6C9B8' }], res: [{ t: 'Nhiều sợi trắng dài', c: '#FBFAF4', k: 4 }, { t: 'Rất ít tủa', c: '#E9D3C6', k: 1 }, { t: 'Ít tủa', c: '#EEDCD0', k: 2 }, { t: 'Ít tủa', c: '#EEDCD0', k: 2 }, { t: 'Tủa vụn, không thành sợi', c: '#F1E6DE', k: 2 }] }],
    truth: 'nước rửa bát phá màng tế bào và màng nhân (lipid) để giải phóng DNA.',
    sub: 'Muối trung hoà điện tích âm của DNA; ethanol lạnh làm DNA kết tủa.',
    quiz: [{ q: 'Vì sao phải khuấy nhẹ theo một chiều?', options: [{ t: 'DNA là phân tử rất dài, khuấy mạnh làm đứt gãy', ok: true }, { t: 'Để nước rửa bát không tạo bọt', why: 'Bọt không phải lí do chính.' }, { t: 'Để ethanol không bay hơi', why: 'Lúc khuấy chưa cho ethanol.' }], explain: 'DNA đứt thành đoạn ngắn thì không cuộn được thành sợi.' }],
    conclusion: 'Chất tẩy rửa phá màng, muối giúp DNA tụ lại, protease phân giải protein, ethanol lạnh làm DNA kết tủa thành sợi trắng. Sợi thu được còn lẫn RNA và protein.'
  });

  D({
    id: 'HS42', code: 'HS 4.2', name: 'Phân biệt DNA và RNA', icon: '🧪', grade: G10 + ' · Nucleic acid',
    hook: 'Hai ống dung dịch không màu, một chứa DNA, một chứa RNA. Làm sao biết ống nào là ống nào?',
    goal: 'Dựa vào thành phần nào để phân biệt DNA với RNA bằng phản ứng hoá học?',
    predict: { q: 'Thuốc thử diphenylamine và orcinol phân biệt DNA với RNA nhờ nhận biết phần nào của nucleotide?', o: ['Nhóm phosphate', 'Đường', 'Nitrogenous base'], a: 1 },
    samples: [{ n: 'DNA', c: CLR }, { n: 'RNA', c: CLR }, { n: 'Nước cất', c: CLR }],
    tests: [
      { n: 'Đun với thuốc thử diphenylamine', reagent: { n: 'diphenylamine', s: 'Diphenyl.', c: CLR }, heat: true, res: [{ t: 'Xanh lam', c: DBL, k: 4 }, { t: 'Không màu', c: CLR, k: 0 }, { t: 'Không màu', c: CLR, k: 0 }] },
      { n: 'Đun với thuốc thử orcinol', reagent: { n: 'orcinol', s: 'Orcinol', c: '#EFE6B0' }, heat: true, res: [{ t: 'Xanh lục rất nhạt', c: LGRN, k: 1 }, { t: 'Xanh lục', c: GRN, k: 4 }, { t: 'Vàng nhạt', c: '#EFE6B0', k: 0 }] }
    ],
    unknown: { n: 'Mẫu lạ với hai thuốc thử, đặt cạnh các ống chuẩn', short: 'Mẫu lạ · Hai thuốc thử', q: 'Mẫu lạ chứa loại nucleic acid nào?', tests: [0, 1], labels: ['Mẫu lạ + diphenylamine', 'Mẫu lạ + orcinol'], pool: [
      { label: 'DNA', r: [{ c: DBL }, { c: LGRN }], why: 'Với diphenylamine, ống mẫu lạ cho màu xanh lam như ống chuẩn DNA; với orcinol chỉ xanh lục rất nhạt. Mẫu chứa đường deoxyribose, tức là DNA.' },
      { label: 'RNA', r: [{ c: CLR }, { c: GRN }], why: 'Với diphenylamine, ống mẫu lạ không màu như ống chuẩn nước cất; với orcinol cho màu xanh lục như ống chuẩn RNA. Mẫu chứa đường ribose, tức là RNA.' }] },
    truth: 'hai thuốc thử nhận biết đường: deoxyribose của DNA và ribose của RNA.',
    sub: 'Diphenylamine cho màu xanh lam với deoxyribose; orcinol cho màu xanh lục với ribose.',
    quiz: [{ q: 'Vì sao phải làm cả hai phép thử mới kết luận được mẫu lạ?', options: [{ t: 'DNA cũng lên màu với orcinol, nên một phép thử chưa đủ loại trừ', ok: true }, { t: 'Vì mỗi thuốc thử chỉ dùng được một lần', why: 'Số lần dùng không liên quan.' }, { t: 'Vì hai thuốc thử phải trộn với nhau mới lên màu', why: 'Hai phép thử làm ở hai ống riêng.' }], explain: 'Phải đối chiếu cả hai kết quả với ống chuẩn và ống nước cất.' }],
    conclusion: 'DNA chứa deoxyribose (xanh lam với diphenylamine); RNA chứa ribose (xanh lục với orcinol).'
  });

  D({
    id: 'HS43', code: 'HS 4.3', name: 'Phân biệt DNA và RNA trong tế bào', icon: '🔬', grade: G10 + ' · Nucleic acid; Tế bào nhân thực',
    hook: 'DNA ở trong nhân, điều đó ai cũng thuộc. Nhưng RNA nằm ở đâu thì phải nhuộm mới thấy.',
    goal: 'Trong tế bào, DNA và RNA phân bố ở những vị trí nào?',
    predict: { q: 'Sau khi nhuộm, vùng nào có màu của RNA (hồng đỏ)?', o: ['Chỉ trong nhân', 'Chỉ ở tế bào chất', 'Nhân con và tế bào chất'], a: 2 },
    seq: { title: 'Làm tiêu bản biểu bì vảy hành', items: ['Bóc lớp biểu bì vảy hành, trải lên lam kính', 'Nhỏ thuốc nhuộm methyl green – pyronin', 'Rửa bằng nước cất và thấm khô', 'Đậy lamen nghiêng 45° rồi hạ từ từ', 'Soi vật kính nhỏ trước, vật kính lớn sau'], wrong: 'Sai thứ tự nên tiêu bản bị bọt khí hoặc nền quá đậm: không phân biệt được các vùng của tế bào.' },
    samples: [{ n: 'Chất nhiễm sắc trong nhân', s: 'Nhân' }, { n: 'Nhân con', s: 'Nhân con' }, { n: 'Tế bào chất', s: 'Tế bào chất' }, { n: 'Không bào', s: 'Không bào' }],
    tests: [
      { n: 'Lam A: nhuộm trực tiếp', vessel: 'well', action: '🔬 Soi kính', res: [{ t: 'Xanh lục', c: '#3FA07A', k: 4 }, { t: 'Hồng đỏ', c: '#D8507A', k: 4 }, { t: 'Hồng đỏ nhạt', c: '#F0AFC2', k: 2 }, { t: 'Không màu', c: '#F1F4F7', k: 0 }] },
      { n: 'Lam B: xử lí RNase trước khi nhuộm', vessel: 'well', action: '🔬 Soi kính', res: [{ t: 'Xanh lục', c: '#3FA07A', k: 4 }, { t: 'Mất màu hồng đỏ', c: '#E9EEF2', k: 0 }, { t: 'Gần như không màu', c: '#F3F0F2', k: 0 }, { t: 'Không màu', c: '#F1F4F7', k: 0 }] }
    ],
    truth: 'nhân con và tế bào chất bắt màu hồng đỏ của pyronin.',
    sub: 'Nhân con tổng hợp rRNA; tế bào chất có ribosome, mRNA và tRNA.',
    quiz: [{ q: 'Lam B chứng minh được điều gì?', options: [{ t: 'Màu hồng đỏ là của RNA, vì enzyme phân giải RNA làm mất màu đó', ok: true }, { t: 'RNase làm hỏng thuốc nhuộm', why: 'Nhân vẫn bắt màu xanh lục bình thường.' }, { t: 'DNA bị RNase phân giải', why: 'Màu xanh lục của nhân không đổi.' }], explain: 'Đây là tiêu bản đối chứng: bỏ RNA đi thì màu của RNA mất theo.' }],
    conclusion: 'Methyl green gắn với DNA (nhân xanh lục); pyronin gắn với RNA (nhân con và tế bào chất hồng đỏ). RNA có cả trong nhân lẫn tế bào chất.'
  });

  // Marmur và Doty (1962): Tm đo trong NaCl 0,15 M + sodium citrate 0,015 M; độ lệch chuẩn Tm ± 0,4 °C
  const TM = { 26.5: 80.5, 42: 87, 50: 90.5, 66: 97 };
  D({
    id: 'HS44', code: 'HS 4.4', name: 'Nhiệt độ nóng chảy của DNA', icon: '📈', grade: G10 + ' · Nucleic acid', draft: false,
    hook: 'Trong máy PCR, bước đầu tiên là đun DNA lên khoảng 95 °C. Vì sao phải nóng đến thế?',
    goal: 'Tỉ lệ cặp G–C ảnh hưởng thế nào đến nhiệt độ làm tách hai mạch DNA?',
    predict: { q: 'DNA nhiều cặp G–C sẽ tách mạch ở nhiệt độ thế nào so với DNA nhiều cặp A–T?', o: ['Cao hơn', 'Thấp hơn', 'Như nhau'], a: 0 },
    parts: [{
      title: 'Đo Tm của 4 mẫu DNA chuẩn (đệm saline–citrate)', icon: '🧬', verb: 'Đo Tm', x: { n: '% G–C của mẫu', unit: '%', values: [26.5, 42, 50, 66], labels: ['Clostridium perfringens · 26,5%', 'Tuyến ức bê · 42%', 'E. coli · 50%', 'Pseudomonas aeruginosa · 66%'] },
      series: [{ n: 'Tm', f: x => TM[x] }], y: { n: 'Tm', unit: '°C', dp: 1, res: 0.1 }, noise: { sd: 0.4 }, reps: 3, min: 4, chart: 'line',
      chartSay: 'Các điểm nằm gần một đường thẳng: Tm tăng đều theo % G–C',
      unknown: { n: 'Mẫu lạ (Serratia marcescens)', v: 93.5, q: 'Dóng lên đường chuẩn, % G–C của mẫu gần giá trị nào nhất?', o: ['Khoảng 35%', 'Khoảng 57%', 'Khoảng 75%'], a: 1, e: 'Trên đường chuẩn vẽ từ 4 mẫu, Tm 93,5 °C ứng với khoảng 57% G–C. Tính theo công thức của Marmur và Doty thì được (93,5 − 69,3) ÷ 0,41 ≈ 59%; hai cách lệch nhau vài phần trăm là bình thường.' }
    }],
    truth: 'DNA càng nhiều G–C thì Tm càng cao.',
    sub: 'Cặp G–C có 3 liên kết hydrogen, cặp A–T có 2; tương tác xếp chồng của G–C cũng mạnh hơn.',
    quiz: [{ q: 'Khi DNA "nóng chảy", liên kết nào bị phá vỡ?', options: [{ t: 'Liên kết hydrogen giữa hai mạch', ok: true }, { t: 'Liên kết phosphodiester trong mỗi mạch', why: 'Mỗi mạch vẫn nguyên vẹn, chỉ hai mạch rời nhau.' }, { t: 'Liên kết giữa đường và base', why: 'Nucleotide không bị phá huỷ.' }], explain: 'Biến tính DNA là tách hai mạch đơn, không cắt mạch.' }],
    conclusion: 'Tm tăng tuyến tính theo % G–C. Trong đệm saline–citrate, Marmur và Doty (1962) đưa ra Tm = 69,3 + 0,41 × (% G–C).',
    note: 'Tm và % G–C của các mẫu lấy từ bảng của Marmur và Doty (1962); sai số mô phỏng ± 0,4 °C đúng bằng độ lệch chuẩn bài báo nêu. Bản này chưa có bước dựng đường cong A260 theo nhiệt độ.'
  });

  // ================= KHU 5 =================
  D({
    id: 'HS51', code: 'HS 5.1', name: 'Phản ứng Biuret', icon: '🥚', grade: G10 + ' · Thực hành nhận biết một số phân tử sinh học',
    hook: 'Sữa thật hay nước pha màu trắng? Một phép thử đổi màu cho biết trong cốc có protein hay không.',
    goal: 'Mẫu nào chứa protein, và phép thử Biuret nhận biết cấu trúc nào của protein?',
    predict: { q: 'Glycine là amino acid, đơn phân của protein. Ống glycine sẽ có màu gì?', o: ['Tím', 'Giữ xanh lam nhạt', 'Đỏ gạch'], a: 1 },
    samples: [{ n: 'Lòng trắng trứng', s: 'Trứng', c: EGG }, { n: 'Sữa', c: MILK }, { n: 'Nước đậu nành', s: 'Đậu nành', c: '#EFE8D2' }, { n: 'Glycine', c: CLR }, { n: 'Nước đường', c: CLR }, { n: 'Nước cất', c: CLR }],
    tests: [{ n: 'Thêm NaOH rồi nhỏ vài giọt CuSO₄ (Biuret)', reagent: { n: 'Biuret', c: LBL }, res: [{ t: 'Tím', c: VIO, k: 4 }, { t: 'Tím', c: VIO, k: 4 }, { t: 'Tím', c: VIO, k: 4 }, { t: 'Xanh lam nhạt', c: LBL, k: 0 }, { t: 'Xanh lam nhạt', c: LBL, k: 0 }, { t: 'Xanh lam nhạt', c: LBL, k: 0 }] }],
    unknown: { n: 'Mẫu lạ với thuốc thử Biuret', short: 'Mẫu lạ · Biuret', x: { c: '#EFEBDD' }, q: 'Mẫu thực phẩm lạ có protein không?', labels: ['Mẫu lạ'], pool: [
      { label: 'Có protein', r: [{ c: VIO }], why: 'Ống mẫu lạ chuyển tím như ống chuẩn lòng trắng trứng: mẫu có các liên kết peptide, tức là có protein.' },
      { label: 'Không có protein', r: [{ c: LBL }], why: 'Ống mẫu lạ giữ màu xanh lam nhạt của CuSO₄ như ống chuẩn nước cất: phép thử Biuret không phát hiện protein trong mẫu.' }] },
    truth: 'ống glycine giữ màu xanh lam nhạt.',
    sub: 'Biuret nhận biết liên kết peptide; amino acid tự do không có liên kết này.',
    quiz: [{ q: 'Phản ứng Biuret cho màu tím khi mẫu có cấu trúc nào?', options: [{ t: 'Từ hai liên kết peptide trở lên', ok: true }, { t: 'Nhóm amino tự do', why: 'Glycine có nhóm amino nhưng không lên màu tím.' }, { t: 'Nhóm –OH của đường', why: 'Nước đường không lên màu tím.' }], explain: 'Ion Cu²⁺ trong môi trường kiềm tạo phức màu tím với các liên kết peptide.' }],
    conclusion: 'Protein cho màu tím với thuốc thử Biuret vì có nhiều liên kết peptide; amino acid tự do và đường thì không.'
  });

  D({
    id: 'HS52', code: 'HS 5.2', name: 'Biến tính protein', icon: '🍳', grade: G10 + ' · Protein',
    hook: 'Trứng luộc chín không thể trở lại như trứng sống. Nhỏ cồn vào lòng trắng trứng, chỗ đó cũng trắng đục lại. Hai chuyện này giống và khác nhau ở điểm nào?',
    goal: 'Những tác nhân nào làm protein mất cấu trúc không gian, và có trở lại như cũ được không?',
    predict: { q: 'Ống lòng trắng trứng đã đun nóng, khi để nguội có trong trở lại không?', o: ['Có', 'Không', 'Chỉ một phần'], a: 1 },
    samples: [{ n: 'Ống 1: đun nóng', s: 'Đun nóng', c: EGG }, { n: 'Ống 2: thêm HCl', s: 'Thêm HCl', c: EGG }, { n: 'Ống 3: thêm ethanol', s: 'Thêm ethanol', c: EGG }, { n: 'Ống 4: thêm nước cất', s: 'Thêm nước', c: EGG }, { n: 'Ống 5: không xử lí', s: 'Để nguyên', c: EGG }],
    tests: [
      { n: 'Xử lí 5 ống lòng trắng trứng pha loãng', action: '▶ Xử lí', res: [{ t: 'Đông trắng', c: '#FAFAF5', k: 4 }, { t: 'Tủa trắng', c: '#F4F3EA', k: 3 }, { t: 'Tủa trắng', c: '#F4F3EA', k: 3 }, { t: 'Vẫn trong', c: EGG, k: 0 }, { t: 'Vẫn trong', c: EGG, k: 0 }] },
      { n: 'Kiểm tra thuận nghịch: làm nguội, thêm nước cất', action: '❄ Làm nguội, thêm nước', samples: [{ n: 'Ống 1 đã đun', s: 'Đã đun', c: '#FAFAF5' }, { n: 'Ống 3 đã thêm ethanol', s: 'Đã thêm cồn', c: '#F4F3EA' }], res: [{ t: 'Khối đông không trong lại', c: '#FAFAF5', k: 4 }, { t: 'Tủa tan gần hết, dung dịch trong trở lại', c: '#F1F2E6', k: 0 }] },
      { n: 'Thử Biuret', reagent: { n: 'Biuret', c: LBL }, samples: [{ n: 'Ống 1 đã đun', s: 'Đã đun', c: '#FAFAF5' }, { n: 'Ống 5 không xử lí', s: 'Để nguyên', c: EGG }], res: [{ t: 'Tím', c: VIO, k: 4 }, { t: 'Tím', c: VIO, k: 4 }] }
    ],
    truth: 'lòng trắng trứng đã đông vì nhiệt không trong trở lại.',
    sub: 'Nhiệt và acid mạnh phá các liên kết yếu giữ cấu trúc không gian; chuỗi polypeptide duỗi ra và kết vón. Ethanol phá lớp nước bao quanh protein nên protein kết tủa.',
    quiz: [{ q: 'Ống đã đun vẫn cho màu tím với Biuret. Điều đó chứng tỏ gì?', options: [{ t: 'Liên kết peptide (cấu trúc bậc 1) vẫn còn nguyên', ok: true }, { t: 'Protein đã bị phân giải thành amino acid', why: 'Amino acid tự do không cho màu tím với Biuret.' }, { t: 'Protein không hề thay đổi', why: 'Ống đã đông trắng: cấu trúc không gian đã thay đổi.' }], explain: 'Biến tính phá cấu trúc bậc 2, 3, 4 nhưng không cắt liên kết peptide.' }],
    conclusion: 'Nhiệt độ cao và acid mạnh làm protein biến tính: mất cấu trúc không gian nhưng giữ nguyên trình tự amino acid. Với lòng trắng trứng, biến tính do nhiệt không thuận nghịch. Ethanol làm protein kết tủa; trong thời gian ngắn, tủa này tan lại gần hết khi thêm nước.',
    note: 'Kết quả «tủa do ethanol tan lại gần hết khi thêm nước» là quan sát thật của một buổi thực hành Hóa sinh tại Trường ĐHSP Hà Nội (lòng trắng trứng 1% có NaCl, ethanol 96%, lắc 3 phút, gạn bỏ dịch trong rồi thêm nước).'
  });

  D({
    id: 'HS53', code: 'HS 5.3', name: 'Phản ứng nhận biết amino acid', icon: '🟣', grade: G10 + ' · Protein',
    hook: 'Dấu vân tay vô hình trên giấy hiện lên màu tím khi phun một loại thuốc thử. Thứ gì trong mồ hôi đã phản ứng?',
    goal: 'Ninhydrin nhận biết nhóm chức nào của amino acid?',
    predict: { q: 'Proline cũng là amino acid. Màu của ống proline so với ống glycine sẽ thế nào?', o: ['Giống nhau', 'Khác màu', 'Proline không lên màu'], a: 1 },
    samples: [{ n: 'Glycine 0,02%', c: CLR }, { n: 'Proline', c: CLR }, { n: 'Lòng trắng trứng 1%', s: 'Trứng 1%', c: EGG }, { n: 'Glucose', c: CLR }, { n: 'Nước cất', c: CLR }],
    tests: [{ n: 'Đun với ninhydrin', reagent: { n: 'ninhydrin', s: 'Ninhydrin', c: CLR }, heat: true, res: [{ t: 'Xanh tím nhạt', c: '#B9A7D9', k: 2 }, { t: 'Vàng', c: YEL, k: 3 }, { t: 'Xanh tím đậm', c: PURP, k: 4 }, { t: 'Không màu', c: CLR, k: 0 }, { t: 'Không màu', c: CLR, k: 0 }] }],
    truth: 'proline cho màu vàng, khác màu xanh tím của glycine.',
    sub: 'Proline có nhóm amine bậc hai nằm trong vòng nên sản phẩm với ninhydrin có màu khác.',
    quiz: [{ q: 'Vì sao dung dịch lòng trắng trứng cũng lên màu với ninhydrin?', options: [{ t: 'Protein còn nhóm amino tự do (đầu chuỗi và gốc lysine)', ok: true }, { t: 'Protein không chứa amino acid', why: 'Protein cấu tạo từ amino acid.' }, { t: 'Ninhydrin nhận biết liên kết peptide', why: 'Glycine không có liên kết peptide mà vẫn lên màu.' }], explain: 'Phần lớn nhóm amino đã tham gia liên kết peptide, nhưng vẫn còn nhóm amino tự do để phản ứng với ninhydrin.' }],
    conclusion: 'Ninhydrin phản ứng với nhóm amino tự do: amino acid cho màu xanh tím, riêng proline cho màu vàng; protein cũng lên màu vì còn nhóm amino tự do.',
    note: 'Mức màu của ống glycine 0,02% (nhạt) và ống lòng trắng trứng 1% (đậm) là quan sát thật của một buổi thực hành Hóa sinh tại Trường ĐHSP Hà Nội (10 giọt ninhydrin 0,1%, đun 1 đến 2 phút). Màu vàng của proline lấy theo tài liệu.'
  });

  D({
    id: 'HS54', code: 'HS 5.4', name: 'Kết tủa protein bằng muối', icon: '🧂', grade: G10 + ' · Protein',
    hook: 'Muốn lấy riêng một loại protein ra khỏi dung dịch mà không làm hỏng nó, nhà hoá sinh dùng muối.',
    goal: 'Kết tủa protein bằng muối khác với biến tính bằng nhiệt ở điểm nào?',
    predict: { q: 'Tủa do muối và tủa do nhiệt, loại nào tan lại khi thêm nước?', o: ['Cả hai', 'Chỉ tủa do muối', 'Chỉ tủa do nhiệt', 'Không loại nào'], a: 1 },
    samples: [{ n: 'Ống A: thêm (NH₄)₂SO₄ bão hoà', s: 'A · muối', c: EGG }, { n: 'Ống B: đun nóng', s: 'B · đun', c: EGG }, { n: 'Ống C: để nguyên', s: 'C · để nguyên', c: EGG }],
    tests: [
      { n: 'Gây tủa', action: '▶ Xử lí', res: [{ t: 'Tủa trắng', c: '#F4F3EA', k: 3 }, { t: 'Đông trắng', c: '#FAFAF5', k: 4 }, { t: 'Vẫn trong', c: EGG, k: 0 }] },
      { n: 'Thêm nước cất và lắc', reagent: { n: 'Nước cất', s: 'Nước cất', c: CLR }, res: [{ t: 'Tủa tan, trong trở lại', c: EGG, k: 0 }, { t: 'Tủa không tan', c: '#FAFAF5', k: 4 }, { t: 'Vẫn trong', c: EGG, k: 0 }] }
    ],
    chartTest: 1,
    truth: 'chỉ tủa do muối tan lại khi thêm nước.',
    sub: 'Muối nồng độ cao lấy mất lớp nước quanh protein nhưng không phá cấu trúc không gian.',
    quiz: [{ q: 'Muốn giữ hoạt tính của một enzyme khi tách nó khỏi dung dịch, nên dùng cách nào?', options: [{ t: 'Kết tủa bằng muối rồi hoà tan lại', ok: true }, { t: 'Đun sôi cho đông lại', why: 'Nhiệt làm enzyme biến tính, mất hoạt tính.' }, { t: 'Thêm acid mạnh', why: 'Acid mạnh cũng làm biến tính.' }], explain: 'Kết tủa bằng muối là thuận nghịch: protein vẫn giữ cấu trúc và chức năng.' }],
    conclusion: 'Kết tủa bằng muối là thuận nghịch vì cấu trúc không gian còn nguyên; biến tính bằng nhiệt là không thuận nghịch.',
    note: 'Hiện tượng «tủa do (NH₄)₂SO₄ bão hoà tan hết khi thêm nước cất» trùng với quan sát thật của một buổi thực hành Hóa sinh tại Trường ĐHSP Hà Nội (1 mL lòng trắng trứng, 1 mL dung dịch (NH₄)₂SO₄ bão hoà).'
  });

  // ================= KHU 6 =================
  // ================= KHU 6 · các bài enzyme (dựng lại 27/12/2026 theo quyết định của thầy lúc 00:00) =================
  // Nguồn và mức đã đọc: Project doc claude/nguon-tham-khao-nha-lap-hoa-sinh-khu-4-5-6.md, mục «Khu 6 · bổ sung 27/12/2026».
  // Mốc chung của Khu 6: hỗn hợp theo quy trình «điểm mất màu» của ĐH Khoa học Sự sống Lublin (5 mL hồ tinh bột 1% + 2 mL NaCl 1% + 2 mL đệm phosphate pH 6,6 + 1 mL nước bọt pha loãng 1:100, ở 37 °C).
  // Quy trình yêu cầu chọn độ pha loãng để điểm mất màu rơi vào 3–15 phút; web đặt mốc này ở 4 phút. Web lấy mẫu 30 giây một lần (quy trình gốc: 1 phút) để số đọc mịn hơn.
  const T37 = 4, STEP = 0.5, KM = 1.6;
  // Tỉ số tốc độ 37 °C ÷ 20 °C của amylase nước bọt người = 3,2 (Freitas và cs., 2025, đo ở 5 phòng thí nghiệm). Các mức 25 và 30 °C là NỘI SUY theo Arrhenius giữa hai mốc đo đó.
  const KT = Math.log(3.2) / (1 / 293.15 - 1 / 310.15), tAmy = c => T37 * Math.exp(KT * (1 / (273.15 + c) - 1 / 310.15));
  // Phần B của bài 6.2: thời gian tới điểm mất màu = lượng tinh bột phải cắt ÷ tốc độ Michaelis–Menten, tức tỉ lệ với (Km + S). Km = 1,6 mg/mL (Tatah và Otitoju, 2015). Lượng enzyme bằng một nửa mốc chung.
  const tSub = s => 2 * T37 * (KM + s) / (KM + 5);
  const SPOT = spotTimes(() => STEP, { fmt: tmin, note: 'Số dưới mỗi giếng: số phút kể từ lúc trộn amylase (30 giây lấy mẫu một lần)' });
  const SPOT_READ = { tol: 0, expect: v => Math.ceil(v / STEP - 1e-9) * STEP, led: 'tìm giọt đầu tiên giữ màu vàng nâu', ask: 'giọt đầu tiên giữ màu vàng nâu là ở phút thứ mấy?',
    say: 'Tìm giọt đầu tiên giữ màu vàng nâu của iodine (hết tinh bột), rồi nhập số phút ghi dưới giọt đó',
    hint: 'Giọt vàng nâu đầu tiên giống mức 1 của thang màu; nhập số phút ghi dưới giọt đó', wrong: 'Chưa đúng giọt. Em tìm giọt đầu tiên có màu vàng nâu như mức 1 của thang màu rồi đọc số phút ghi dưới giọt' };
  const WHY6 = 'Mỗi lần đo là một lần pha và trộn mới: lượng enzyme lấy bằng pipette và thời điểm lấy mẫu không lần nào giống hệt lần nào, nên thời gian tới điểm mất màu khác nhau. Trong một phép thử ở 13 phòng thí nghiệm (Freitas và cs., 2025), các lần đo lặp hoạt tính amylase nước bọt trong cùng một phòng lệch nhau trung bình 12,5%; web dùng đúng mức đó. Em lấy mẫu 30 giây một lần nên số đọc được luôn là bội của 0,5 phút. Không lần nào là «sai»: ta đo 3 lần rồi lấy trung bình, và dùng sai số chuẩn (SE) để biết trung bình đó đáng tin đến đâu.';
  const Q_HCL = {
    n: 'Iodine trong giếng', q: 'Mỗi giếng trên đĩa sứ có sẵn iodine pha HCl loãng. HCl ở đó để làm gì?', o: [
      { t: 'Làm amylase ngừng hoạt động ngay, để màu của giọt ứng đúng với lúc lấy mẫu', ok: true, good: 'Acid mạnh làm amylase mất hoạt tính tức thì. Nhờ vậy phản ứng trong giọt dừng lại đúng lúc giọt rơi vào giếng, và màu em thấy cho biết lượng tinh bột còn lại ở đúng thời điểm đó.' },
      { t: 'Làm màu của iodine đậm hơn', bad: 'Các giọt lấy sớm cũng nhạt dần như giọt lấy muộn: không có acid, amylase vẫn tiếp tục cắt tinh bột ngay trong giếng, nên em không còn biết phản ứng mất màu ở phút nào.', sub: 'HCl dùng để dừng phản ứng, không phải để tạo màu.' }]
  };
  const AMY = { id: 'amy', n: 'Amylase', c: 'rgba(236,240,244,.92)' }, IODB = { id: 'iod', n: 'Iodine', c: IOD }, YB = '#E3C27A';
  const WARM = { n: 'Nước ấm · 37 °C' }, TEN = ['phút 2', 'phút 4', 'phút 6', 'phút 8', 'phút 10'];
  // 28/12/2026: màu quan sát thật trong báo cáo thực hành Hóa sinh số 7 của thầy Kiên. DBRN = «nâu đậm» (ống nước đá sau 10 phút), RBRN = «nâu đỏ đậm» (ống nước cất sau 2 phút); xanh tím đậm dùng LV[5].
  const DBRN = '#6E4526', RBRN = '#7A3A2A', CUB = 'rgba(96,170,232,.78)', CUT = 'rgba(160,205,240,.85)', CUM = 'rgba(176,208,232,.92)', MIX = 'rgba(236,238,228,.92)';
  const AIR = { n: 'Nhiệt độ phòng', air: true }, STARCH = { id: 'tb', n: 'Hồ tinh bột|0,5%', c: 'rgba(240,240,232,.96)' };

  D({
    id: 'HS61', code: 'HS 6.1', name: 'Yếu tố ảnh hưởng đến amylase', icon: '🍚', grade: G10 + ' · Enzyme',
    hook: 'Nhai cơm thật lâu thấy ngọt dần: amylase trong nước bọt đang cắt tinh bột. Nếu miệng đang ngậm nước đá, hay vừa uống nước chanh, enzyme ấy còn làm việc như thế không?',
    goal: 'Nhiệt độ và độ pH ảnh hưởng thế nào tới tốc độ amylase nước bọt phân giải tinh bột?',
    predict: { q: 'Ba ống tinh bột có amylase: ống 1 ngâm trong nước đá, ống 2 để ở nhiệt độ phòng, ống 3 ngâm trong nước nóng 70 °C. Sau 10 phút, ống nào hết tinh bột?', o: ['Cả ba ống', 'Chỉ ống 2', 'Ống 2 và ống 3', 'Ống 1 và ống 2'], a: 1 },
    order: ['t0', 'p0', 't1'], chartPart: 0, paramLabel: 'Nội dung', param: 'Ba trạm: lạnh, ấm và nóng · đo theo nhiệt độ (4 mức, mỗi mức 3 lần) · độ pH',
    tests: [
      {
        // 28/12/2026: màu của ba ống là kết quả quan sát thật trong báo cáo thực hành Hóa sinh số 7 của thầy Kiên (thí nghiệm 1): nhiệt độ phòng, nước đá, 70 °C; ủ 10 phút; 3 giọt Lugol.
        n: 'Trạm A · Nước đá, nhiệt độ phòng và 70 °C', label: 'Trạm A', short: 'A · Lạnh, ấm, nóng', more: ['Kết tủa đỏ gạch'],
        stage: tubesStage({
          baths: [{ n: 'Nước đá · khoảng 0 °C', cold: true }, AIR, { n: 'Nước nóng · 70 °C', hot: true }],
          bottles: [{ id: 'a0', n: 'Amylase|nước đá', c: AMY.c }, { id: 'a1', n: 'Amylase|để phòng', c: AMY.c }, { id: 'a2', n: 'Amylase|ở 70 °C', c: AMY.c }, IODB],
          steps: [
            { b: 'a0', only: [0], say: 'Tinh bột và amylase đã để 5 phút ở từng nhiệt độ. Kéo lọ amylase ngâm nước đá tới, nhỏ vào ống 1' },
            { b: 'a1', only: [1], say: 'Kéo lọ amylase để ở nhiệt độ phòng tới: nhỏ vào ống 2' },
            { b: 'a2', only: [2], say: 'Kéo lọ amylase ngâm ở 70 °C tới: nhỏ vào ống 3. Sau đó đồng hồ chạy 10 phút (tua nhanh)', clock: TEN },
            { b: 'iod', to: [DBRN, YB, LV[5]], say: 'Đã đủ 10 phút. Kéo lọ iodine tới: nhỏ 3 giọt vào mỗi ống' }
          ]
        }),
        samples: [{ n: 'Ống 1 · trong nước đá', s: 'Ống 1 · nước đá', lab: 'Ống 1' }, { n: 'Ống 2 · ở nhiệt độ phòng', s: 'Ống 2 · nhiệt độ phòng', lab: 'Ống 2' }, { n: 'Ống 3 · trong nước nóng 70 °C', s: 'Ống 3 · 70 °C', lab: 'Ống 3' }],
        res: [{ t: 'Nâu đậm', c: DBRN, k: 1 }, { t: 'Vàng nâu (màu của iodine)', c: IODY, k: 3 }, { t: 'Xanh tím đậm', c: LV[5], k: 0 }],
        pre: {
          n: 'Để ở từng nhiệt độ trước khi trộn', q: 'Trước khi trộn, ống hồ tinh bột và lọ amylase đều được để 5 phút ở nhiệt độ cần thử. Để làm gì?', o: [
            { t: 'Để enzyme và tinh bột đạt đúng nhiệt độ cần thử trước khi phản ứng bắt đầu', ok: true, good: 'Nếu chưa kịp lạnh hoặc chưa kịp nóng mà đã trộn, phần đầu của phản ứng diễn ra ở một nhiệt độ khác với nhiệt độ cần thử, và kết quả của ba ống không còn so sánh được.' },
            { t: 'Để tinh bột tan hết', bad: 'Hồ tinh bột đã được nấu chín từ trước, để thêm không làm nó tan hơn. Trong khi đó amylase còn ấm nhỏ vào ống nước đá vẫn làm việc nhanh trong ít phút đầu, làm sai kết quả của ống lạnh.', sub: 'Để trước là để cân bằng nhiệt độ.' }]
        },
        infer: { q: 'Sau 10 phút, ống 1 (nước đá) cho màu nâu đậm còn ống 3 (70 °C) cho màu xanh tím đậm. Hai ống khác nhau ở điểm nào?', o: ['Ống 1: enzyme vẫn cắt tinh bột nhưng chậm; ống 3: enzyme đã biến tính, tinh bột còn nguyên', 'Ở cả hai ống enzyme đều đã biến tính', 'Ống 1: enzyme đã biến tính; ống 3: enzyme chỉ làm việc chậm'], a: 0,
          why: 'Màu nâu là màu của tinh bột đã bị cắt thành các đoạn ngắn hơn; màu xanh tím đậm là tinh bột còn nguyên.',
          e: 'Trong nước đá amylase vẫn cắt tinh bột nhưng chậm: sau 10 phút tinh bột mới bị cắt thành các đoạn ngắn hơn (dextrin), cho màu nâu khi nhỏ iodine. Lạnh chỉ làm phản ứng chậm lại chứ không làm hỏng enzyme. Ở 70 °C cấu trúc không gian của amylase bị phá vỡ (biến tính), enzyme mất hoạt tính nên tinh bột gần như còn nguyên.' }
      },
      {
        // 28/12/2026: ba mức pH và màu của ba ống theo báo cáo thực hành Hóa sinh số 7 của thầy Kiên (thí nghiệm 2): đệm pH 4,0; 7,0; 8,0; enzyme để trong đệm 5 phút; phản ứng 10 phút ở nhiệt độ phòng.
        n: 'Trạm C · Độ pH', label: 'Trạm C', short: 'C · Độ pH', more: ['Tím đỏ', 'Kết tủa đỏ gạch'],
        stage: tubesStage({
          baths: [{ n: 'Đệm pH 4,0', air: true }, { n: 'Đệm pH 7,0', air: true }, { n: 'Đệm pH 8,0', air: true }], base: 'rgba(214,232,247,.78)', bottles: [AMY, STARCH, IODB],
          steps: [
            { b: 'amy', say: 'Ba ống có sẵn dung dịch đệm pH 4,0; 7,0; 8,0. Kéo lọ amylase tới, nhỏ vào cả ba ống rồi để yên 5 phút', clock: ['phút 1', 'phút 3', 'phút 5'] },
            { b: 'tb', to: [MIX, MIX, MIX], say: 'Kéo lọ hồ tinh bột 0,5% tới, nhỏ vào cả ba ống. Sau đó đồng hồ chạy 10 phút (tua nhanh)', clock: TEN },
            { b: 'iod', to: [LV[5], YB, YB], say: 'Đã đủ 10 phút ở nhiệt độ phòng. Kéo lọ iodine tới: nhỏ 3 giọt vào mỗi ống' }
          ]
        }),
        samples: [{ n: 'Ống 1 · đệm pH 4,0', s: 'Ống 1 · pH 4,0', lab: 'Ống 1' }, { n: 'Ống 2 · đệm pH 7,0', s: 'Ống 2 · pH 7,0', lab: 'Ống 2' }, { n: 'Ống 3 · đệm pH 8,0', s: 'Ống 3 · pH 8,0', lab: 'Ống 3' }],
        res: [{ t: 'Xanh tím đậm', c: LV[5], k: 0 }, { t: 'Vàng nâu (màu của iodine)', c: IODY, k: 3 }, { t: 'Vàng nâu (màu của iodine)', c: IODY, k: 3 }],
        pre: {
          n: 'Để enzyme trong dung dịch đệm', q: 'Amylase được nhỏ vào dung dịch đệm và để yên 5 phút rồi mới cho hồ tinh bột vào. Để làm gì?', o: [
            { t: 'Để enzyme ở đúng độ pH cần thử trước khi gặp tinh bột', ok: true, good: 'Enzyme cần một lúc để chịu tác động của độ pH mới. Nếu cho tinh bột vào ngay, phần đầu của phản ứng diễn ra khi enzyme chưa kịp thay đổi theo độ pH của ống, và ba ống khó so sánh với nhau.' },
            { t: 'Để dung dịch đệm kịp đổi màu', bad: 'Dung dịch đệm không màu và không đổi màu. Việc của nó là giữ cho độ pH trong ống không thay đổi suốt thời gian phản ứng.', sub: 'Để yên là để enzyme chịu tác động của độ pH cần thử.' }]
        },
        infer: { q: 'Ống pH 4,0 vẫn xanh tím đậm, còn ống pH 7,0 và ống pH 8,0 đều giữ màu vàng nâu của iodine. Kết quả cho biết điều gì?', o: ['Amylase nước bọt cắt hết tinh bột ở pH 7,0 và pH 8,0, nhưng gần như không hoạt động ở pH 4,0', 'Acid ở ống pH 4,0 đã biến hết tinh bột thành đường', 'Amylase nước bọt hoạt động mạnh nhất trong môi trường acid'], a: 0,
          why: 'Màu xanh tím đậm cho biết tinh bột còn nguyên; màu vàng nâu cho biết tinh bột đã hết.',
          e: 'Amylase nước bọt hoạt động tốt ở pH trung tính và kiềm nhẹ, mạnh nhất quanh pH 6,8 đến 7,0. Ở pH 4,0 enzyme gần như không hoạt động nên tinh bột còn nguyên. Vì thế xuống tới dạ dày, nơi dịch vị rất acid, amylase nước bọt gần như ngừng cắt tinh bột.',
          moreTitle: 'Số đo thật: amylase nước bọt và acid', more: 'Trong một phép thử mô phỏng tiêu hoá bánh mì, khi pH luôn dưới 3,5 (ăn cùng nước chanh) thì amylase nước bọt ngừng cắt tinh bột (Freitas và Le Feunteun, 2018). Giữ ở pH 3 và 37 °C trong 60 phút, amylase nước bọt tinh sạch chỉ còn khoảng 6% hoạt tính; nếu trong dung dịch có sẵn tinh bột 1% thì còn khoảng 56% (Rosenblum và cs., 1988).', moreSub: 'pH tối ưu của amylase nước bọt: khoảng 6,8 khi có ion Cl⁻ (Ericsson, 1951); 7,0 (Rudeekulthamrong và Kaulpiboon, 2012).' }
      }
    ],
    parts: [{
      title: 'Trạm B · Đo thời gian tới điểm mất màu', label: 'Trạm B', short: 'B · Đo theo nhiệt độ', icon: '⏱️', verb: 'Lấy mẫu', scene: SPOT,
      x: { n: 'Nhiệt độ', unit: '°C', values: [20, 25, 30, 37], noun: 'mức nhiệt độ', min: 20, max: 40 },
      series: [{ n: 'Thời gian tới điểm mất màu', f: tAmy }], y: { n: 'Thời gian tới điểm mất màu', unit: 'phút', dp: 0, res: STEP }, noise: { cv: 0.125 }, reps: 3, min: 4, chart: 'line',
      plot: { n: 'Tốc độ so với ở 37 °C (%)', base: 3, f: (v, ref) => 100 * (ref || T37) / v, dp: 0, min: 0, max: 120 },
      read: SPOT_READ, handHint: 'Chọn một mức nhiệt độ ở bảng bên phải, rồi kéo ống nhỏ giọt đang sáng tới đĩa sứ',
      say: 'Chọn một mức nhiệt độ ở bảng bên phải, rồi kéo ống nhỏ giọt tới đĩa sứ để lấy mẫu. Mỗi mức đo 3 lần',
      chartSay: 'Tốc độ ở 37 °C là 100%. Càng lạnh, amylase cắt tinh bột càng chậm: ở 20 °C chỉ còn khoảng một phần ba',
      pre: Q_HCL, infoTitle: 'Vì sao ba lần đo không trùng nhau?', info: WHY6
    }],
    truth: 'chỉ ống 2 (để ở nhiệt độ phòng) hết tinh bột.',
    sub: 'Ống trong nước đá phản ứng chậm nên tinh bột mới bị cắt một phần (màu nâu đậm); ở 70 °C amylase đã biến tính nên tinh bột còn nguyên (xanh tím đậm).',
    quiz: [{ q: 'Vì sao ống tinh bột có amylase ngâm trong nước đá cho màu nâu đậm với iodine sau 10 phút?', options: [{ t: 'Ở nhiệt độ thấp enzyme hoạt động chậm nên tinh bột mới bị cắt một phần', ok: true }, { t: 'Enzyme đã biến tính vì lạnh', why: 'Lạnh không làm hỏng enzyme; tinh bột vẫn bị cắt dần, chỉ là chậm.' }, { t: 'Nước đá phản ứng với iodine', why: 'Nước đá không tham gia phản ứng màu.' }], explain: 'Nhiệt độ thấp làm phản ứng chậm lại nhưng không làm enzyme biến tính.' }],
    conclusion: 'Amylase nước bọt cắt tinh bột nhanh ở nhiệt độ ấm và pH trung tính đến kiềm nhẹ. Lạnh làm phản ứng chậm lại nhưng không làm hỏng enzyme; ở 70 °C enzyme bị biến tính; trong môi trường acid (pH 4,0) enzyme gần như không hoạt động.',
    note: 'Màu của các ống ở Trạm A và Trạm C là kết quả quan sát thật của một buổi thực hành Hóa sinh tại Trường ĐHSP Hà Nội. Trạm B: tỉ số tốc độ giữa 37 °C và 20 °C (3,2 lần) và mức lệch giữa các lần đo (12,5%) là số đo của Freitas và cs. (2025); hai mức 25 và 30 °C là nội suy; mốc 4 phút ở 37 °C là lựa chọn độ pha loãng theo quy trình của ĐH Khoa học Sự sống Lublin.'
  });

  D({
    id: 'HS62', code: 'HS 6.2', name: 'Enzyme và cơ chất', icon: '⚗️', grade: G10 + ' · Enzyme',
    hook: 'Thêm thợ thì xây nhà nhanh hơn. Nhưng nếu gạch chuyển đến không kịp thì thêm thợ có ích gì?',
    goal: 'Tốc độ phản ứng thay đổi thế nào khi tăng nồng độ enzyme, và khi tăng nồng độ cơ chất?',
    predict: { q: 'Tăng mãi lượng tinh bột trong khi giữ nguyên lượng amylase, tốc độ phản ứng sẽ thế nào?', o: ['Tăng mãi', 'Tăng rồi chững lại', 'Giảm dần'], a: 1 },
    parts: [
      {
        title: 'Phần A: đổi nồng độ enzyme, tinh bột dư', short: 'Phần A', verb: 'Lấy mẫu', scene: SPOT, x: { n: 'Nồng độ amylase', unit: '%', values: [20, 40, 60, 80, 100], noun: 'nồng độ', min: 0, max: 100 },
        series: [{ n: 'Thời gian tới điểm mất màu', f: x => T37 * 100 / x }], y: { n: 'Thời gian tới điểm mất màu', unit: 'phút', dp: 0, res: STEP }, noise: { cv: 0.125 }, reps: 3, min: 4, chart: 'line',
        plot: { n: 'Tốc độ tương đối (100 ÷ thời gian)', f: v => 100 / v, dp: 1 }, chartSay: 'Tốc độ = 100 ÷ thời gian tới điểm mất màu. Tốc độ tăng gần như tỉ lệ thuận với nồng độ enzyme',
        read: SPOT_READ, handHint: 'Chọn một nồng độ enzyme ở bảng bên phải, rồi kéo ống nhỏ giọt đang sáng tới đĩa sứ',
        say: 'Chọn một nồng độ enzyme ở bảng bên phải, rồi kéo ống nhỏ giọt tới đĩa sứ để lấy mẫu. Mỗi nồng độ đo 3 lần',
        infoTitle: 'Vì sao ba lần đo không trùng nhau?', info: WHY6,
        pre: [{
          n: 'Lượng cơ chất ở phần A', q: 'Ở phần A em đổi nồng độ enzyme. Lượng tinh bột trong các ống cần thế nào?', o: [
            { t: 'Dư và như nhau ở mọi ống', ok: true, good: 'Chỉ khi cơ chất dư thì tốc độ mới phụ thuộc vào lượng enzyme. Lượng tinh bột như nhau để chỉ có một yếu tố thay đổi.' },
            { t: 'Càng ít càng tốt cho nhanh hết', bad: 'Đồ thị cong xuống ở nồng độ enzyme cao: thêm enzyme mà tốc độ không tăng tương ứng, vì không đủ tinh bột cho enzyme làm việc.', sub: 'Cơ chất phải dư.' }]
        }, Q_HCL]
      },
      {
        title: 'Phần B: đổi nồng độ tinh bột, enzyme giữ nguyên', short: 'Phần B', verb: 'Lấy mẫu', scene: SPOT, x: { n: 'Nồng độ tinh bột', unit: 'mg/mL', values: [0.5, 1, 2, 4, 8, 16], noun: 'nồng độ', min: 0, max: 16 },
        series: [{ n: 'Thời gian tới điểm mất màu', c: '#3FB37F', f: tSub }], y: { n: 'Thời gian tới điểm mất màu', unit: 'phút', dp: 0, res: STEP }, noise: { cv: 0.125 }, reps: 3, min: 5, chart: 'line',
        plot: { n: 'Tốc độ trung bình (mg/mL tinh bột mỗi phút)', f: (v, ref, x) => x / v, dp: 2 }, chartSay: 'Tốc độ trung bình = nồng độ tinh bột ÷ thời gian. Đường cong tăng nhanh rồi chững dần: enzyme bão hoà cơ chất',
        read: SPOT_READ, handHint: 'Chọn một nồng độ tinh bột ở bảng bên phải, rồi kéo ống nhỏ giọt đang sáng tới đĩa sứ',
        say: 'Chọn một nồng độ tinh bột, rồi kéo ống nhỏ giọt tới đĩa sứ để lấy mẫu. Mỗi nồng độ đo 3 lần',
        infoTitle: 'Vì sao ống nhiều tinh bột lại lâu mất màu hơn?', info: 'Ống có nhiều tinh bột hơn thì enzyme phải cắt nhiều hơn mới hết, nên thời gian tới điểm mất màu dài hơn. Muốn so sánh tốc độ, ta lấy lượng tinh bột đã bị cắt chia cho thời gian: tốc độ trung bình = nồng độ tinh bột ÷ thời gian tới điểm mất màu. ' + WHY6,
        pre: {
          n: 'Lượng enzyme ở phần B', q: 'Ở phần B em đổi nồng độ tinh bột. Lượng amylase trong các ống cần thế nào?', o: [
            { t: 'Như nhau ở mọi ống', ok: true, good: 'Chỉ nồng độ tinh bột được thay đổi. Lượng enzyme như nhau thì khác biệt về tốc độ giữa các ống mới quy được cho nồng độ cơ chất.' },
            { t: 'Ống nhiều tinh bột thì cho nhiều amylase hơn', bad: 'Tốc độ ở các ống nhiều tinh bột tăng mãi, không thấy mức trần: em đã đổi hai yếu tố cùng lúc nên không biết tốc độ tăng là nhờ cơ chất hay nhờ enzyme.', sub: 'Mỗi lần chỉ đổi một yếu tố.' }]
        }
      }
    ],
    chartPart: 1,
    truth: 'tốc độ tăng rồi chững lại.',
    sub: 'Khi mọi trung tâm hoạt động đều đã gắn cơ chất, thêm cơ chất không làm tăng tốc độ nữa.',
    quiz: [{ q: 'Khi enzyme đã bão hoà cơ chất, muốn tăng tốc độ phản ứng thì nên làm gì?', options: [{ t: 'Thêm enzyme', ok: true }, { t: 'Thêm cơ chất', why: 'Đồ thị phần B cho thấy thêm cơ chất không còn tác dụng.' }, { t: 'Pha loãng hỗn hợp', why: 'Pha loãng làm giảm cả enzyme lẫn cơ chất.' }], explain: 'Khi cơ chất dư, tốc độ tỉ lệ thuận với lượng enzyme (phần A).' }],
    conclusion: 'Cơ chất dư: tốc độ tỉ lệ thuận với nồng độ enzyme. Enzyme giữ nguyên: tốc độ tăng theo nồng độ cơ chất rồi đạt cực đại, theo v = Vmax·[S] / (Km + [S]).',
    note: 'Phần A: khi cơ chất dư, tốc độ tỉ lệ với lượng enzyme; mức lệch 12,5% giữa các lần đo là số đo của Freitas và cs. (2025). Phần B dùng Km = 1,6 mg/mL, đo trên amylase nước bọt người đã cố định trên hạt alginate (Tatah và Otitoju, 2015); thời gian tới điểm mất màu được tính từ Km đó, chưa có bộ số đo trực tiếp.'
  });

  D({
    id: 'HS63', code: 'HS 6.3', name: 'Chất ức chế, chất hoạt hoá', icon: '🚦', grade: G10 + ' · Enzyme',
    hook: 'Amylase nước bọt hoạt động mạnh hơn khi có một loại ion của muối ăn, và gần như ngừng lại khi gặp ion của một kim loại nặng. Đó là những ion nào?',
    goal: 'Ion nào làm amylase hoạt động mạnh lên, ion nào kìm hãm amylase?',
    predict: { q: 'Bốn ống amylase được thêm lần lượt nước cất, NaCl, Na₂SO₄, CuSO₄ rồi mới cho hồ tinh bột vào. Sau 2 phút, ống nào hết tinh bột?', o: ['Ống thêm nước cất', 'Ống thêm NaCl', 'Ống thêm Na₂SO₄', 'Ống thêm CuSO₄'], a: 1 },
    param: 'Bốn ống ở nhiệt độ phòng · amylase để với chất thêm vào 5 phút · thử iodine sau 2 phút phản ứng',
    tests: [{
      // 28/12/2026 (thầy chốt 21:09: giữ ống CuSO₄ và ống Na₂SO₄). Quy trình và màu của ba ống nước cất, NaCl 1%, CuSO₄ 1% theo báo cáo thực hành Hóa sinh số 7 của thầy Kiên (thí nghiệm 3):
      // 0,5 mL amylase + 1 mL chất thêm vào, để 5–10 phút; + 1 mL hồ tinh bột 0,5%, 2 phút ở nhiệt độ phòng; 3 giọt Lugol. Ống Na₂SO₄ chưa có lần làm thật: suy từ tài liệu (sulfate không ảnh hưởng; Na⁺ không hoạt hoá).
      n: 'Thêm nước cất, NaCl, Na₂SO₄, CuSO₄ vào bốn ống amylase', short: 'Chất thêm vào', more: ['Kết tủa đỏ gạch'],
      stage: tubesStage({
        baths: [{ n: 'Nước cất', air: true }, { n: 'NaCl 1%', air: true }, { n: 'Na₂SO₄ 1%', air: true }, { n: 'CuSO₄ 1%', air: true }], base: 'rgba(236,240,244,.92)', lv0: 0.17,
        bottles: [{ id: 'h2o', n: 'Nước cất', c: CLR }, { id: 'nacl', n: 'NaCl|1%', c: CLR }, { id: 'so4', n: 'Na₂SO₄|1%', c: CLR }, { id: 'cu', n: 'CuSO₄|1%', c: CUB }, STARCH, IODB],
        steps: [
          { b: 'h2o', only: [0], lv: 0.33, say: 'Bốn ống đều có sẵn 0,5 mL amylase pha loãng. Kéo lọ nước cất tới, nhỏ vào ống 1' },
          { b: 'nacl', only: [1], lv: 0.33, say: 'Kéo lọ NaCl 1% tới: nhỏ vào ống 2' },
          { b: 'so4', only: [2], lv: 0.33, say: 'Kéo lọ Na₂SO₄ 1% tới: nhỏ vào ống 3' },
          { b: 'cu', only: [3], lv: 0.33, to: [null, null, null, CUT], say: 'Kéo lọ CuSO₄ 1% tới: nhỏ vào ống 4. Rồi lắc đều, để yên 5 phút (tua nhanh)', clock: ['phút 1', 'phút 3', 'phút 5'] },
          { b: 'tb', lv: 0.47, to: [MIX, MIX, MIX, CUM], say: 'Kéo lọ hồ tinh bột 0,5% tới, nhỏ vào cả bốn ống. Rồi đồng hồ chạy 2 phút', clock: ['phút 1', 'phút 2'], ms: 950 },
          { b: 'iod', lv: 0.49, to: [RBRN, YB, RBRN, LV[5]], say: 'Đã đủ 2 phút. Kéo lọ iodine tới: nhỏ 3 giọt vào mỗi ống' }
        ]
      }),
      samples: [{ n: 'Ống 1 · thêm nước cất', s: 'Ống 1 · nước cất', lab: 'Ống 1' }, { n: 'Ống 2 · thêm NaCl 1%', s: 'Ống 2 · NaCl', lab: 'Ống 2' }, { n: 'Ống 3 · thêm Na₂SO₄ 1%', s: 'Ống 3 · Na₂SO₄', lab: 'Ống 3' }, { n: 'Ống 4 · thêm CuSO₄ 1%', s: 'Ống 4 · CuSO₄', lab: 'Ống 4' }],
      res: [{ t: 'Nâu đỏ đậm', c: RBRN, k: 1 }, { t: 'Vàng nâu (màu của iodine)', c: IODY, k: 3 }, { t: 'Nâu đỏ đậm', c: RBRN, k: 1 }, { t: 'Xanh tím đậm', c: LV[5], k: 0 }],
      pre: [{
        n: 'Vai trò của ống Na₂SO₄', q: 'NaCl có hai ion là Na⁺ và Cl⁻; CuSO₄ có hai ion là Cu²⁺ và SO₄²⁻. Thêm một ống Na₂SO₄ để làm gì?', o: [
          { t: 'Để biết Na⁺ và SO₄²⁻ có gây tác dụng hay không, từ đó quy tác dụng cho Cl⁻ và Cu²⁺', ok: true, good: 'Mỗi muối đưa vào ống hai loại ion. Nếu ống Na₂SO₄ cho kết quả giống ống nước cất thì Na⁺ và SO₄²⁻ không gây tác dụng; khi đó khác biệt ở ống NaCl là do Cl⁻, ở ống CuSO₄ là do Cu²⁺.' },
          { t: 'Để phản ứng ở các ống xảy ra nhanh hơn', bad: 'Ống Na₂SO₄ không làm các ống khác nhanh lên. Thiếu ống này, khi ống NaCl phản ứng nhanh hơn em không biết đó là nhờ Na⁺ hay nhờ Cl⁻.', sub: 'Na₂SO₄ là ống đối chứng cho hai ion Na⁺ và SO₄²⁻.' }]
      }, {
        n: 'Để yên trước khi cho tinh bột', q: 'Amylase được để với chất thêm vào 5 phút rồi mới cho hồ tinh bột. Để làm gì?', o: [
          { t: 'Để các ion kịp tác động lên enzyme trước khi phản ứng bắt đầu', ok: true, good: 'Nếu cho tinh bột vào ngay, phần đầu của phản ứng diễn ra khi ion chưa kịp gắn vào enzyme, và khác biệt giữa các ống sẽ kém rõ.' },
          { t: 'Để amylase tự cắt hết tinh bột có sẵn trong ống', bad: 'Lúc này trong ống chưa có tinh bột: hồ tinh bột chỉ được cho vào sau 5 phút. Khoảng thời gian chờ là dành cho các ion tác động lên enzyme.', sub: 'Chờ để chất thêm vào kịp tác động lên enzyme.' }]
      }],
      infer: { q: 'Sau 2 phút: ống NaCl hết tinh bột; ống nước cất và ống Na₂SO₄ cùng nâu đỏ đậm; ống CuSO₄ xanh tím đậm. Kết quả cho biết điều gì?', o: ['Cl⁻ là chất hoạt hoá, Cu²⁺ là chất ức chế amylase; Na⁺ và SO₄²⁻ không gây tác dụng rõ', 'Na⁺ là chất hoạt hoá, SO₄²⁻ là chất ức chế amylase', 'Cả bốn chất thêm vào đều là chất ức chế amylase'], a: 0,
        whys: ['', 'Ống Na₂SO₄ có cả Na⁺ và SO₄²⁻ mà kết quả giống hệt ống nước cất: hai ion này không gây tác dụng rõ.', 'Ống NaCl hết tinh bột sớm hơn cả ống nước cất: NaCl làm enzyme hoạt động mạnh lên chứ không kìm hãm.'],
        why: 'Em so từng ống với ống nước cất, và nhớ rằng ống Na₂SO₄ có cả Na⁺ lẫn SO₄²⁻.',
        e: 'Chỉ thêm nước cất, amylase vẫn cắt tinh bột nhưng sau 2 phút mới cắt được một phần (nâu đỏ đậm). Có NaCl thì tinh bột hết: Cl⁻ là chất hoạt hoá. Có CuSO₄ thì tinh bột còn nguyên: Cu²⁺ là chất ức chế. Ống Na₂SO₄ giống ống nước cất nên Na⁺ và SO₄²⁻ không phải là nguyên nhân.',
        moreTitle: 'Số đo thật: ion Cl⁻ và ion Cu²⁺', more: 'NaCl 0,05 M đủ để hoạt hoá amylase nước bọt (Ericsson, 1951). Ion Cl⁻ là chất điều hoà của amylase nước bọt và amylase tuyến tuỵ (Feller và cs., 1996); ở amylase tuyến tuỵ lợn, mỗi phân tử enzyme có một vị trí gắn Cl⁻ và Cl⁻ làm tốc độ xúc tác tăng khoảng 30 lần (Levitzki và Steer, 1974). Ion Cu²⁺ gắn vào phân tử amylase nước bọt (Agarwal và Henkin, 1987) và làm enzyme mất hoạt tính (Ericsson, 1951).',
        moreSub: 'Thuốc acarbose cho người bệnh đái tháo đường cũng là một chất ức chế amylase: hằng số ức chế đo trên amylase nước bọt người là 1,27 µM (Yoon và Robyt, 2003).' }
    }],
    truth: 'chỉ ống thêm NaCl hết tinh bột sau 2 phút.',
    sub: 'Ion Cl⁻ làm amylase hoạt động mạnh lên; ion Cu²⁺ kìm hãm amylase. Ống Na₂SO₄ giống ống nước cất nên tác dụng không phải của Na⁺ hay SO₄²⁻.',
    quiz: [{ q: 'Ống Na₂SO₄ có vai trò gì trong thí nghiệm với amylase?', options: [{ t: 'Cho thấy Na⁺ và SO₄²⁻ không gây tác dụng, để quy tác dụng cho Cl⁻ và Cu²⁺', ok: true }, { t: 'Làm tăng tốc độ phản ứng', why: 'Ống này cho kết quả như ống nước cất.' }, { t: 'Trung hoà acid trong ống', why: 'Na₂SO₄ là muối trung tính.' }], explain: 'Mỗi muối gồm hai ion; cần ống đối chứng để biết ion nào gây tác dụng.' }],
    conclusion: 'Ion Cl⁻ là chất hoạt hoá của amylase nước bọt; ion Cu²⁺ là chất ức chế. Na⁺ và SO₄²⁻ không gây tác dụng rõ.',
    note: 'Màu của ống nước cất, ống NaCl 1% và ống CuSO₄ 1% là kết quả quan sát thật của một buổi thực hành Hóa sinh tại Trường ĐHSP Hà Nội. Ống Na₂SO₄ chưa có lần làm thật: kết quả được suy từ tài liệu (ion sulfate không ảnh hưởng tới amylase nước bọt; ion Na⁺ không hoạt hoá enzyme này).'
  });

  D({
    id: 'HS64', code: 'HS 6.4', name: 'Enzyme trong bột giặt', icon: '🧺', grade: 'Chuyên đề Sinh học 10 · Công nghệ enzyme',
    hook: 'Nhiều loại bột giặt được thêm enzyme protease. Chúng giúp gì khi giặt một vết lòng trắng trứng đã khô?',
    goal: 'Enzyme trong bột giặt làm gì với vết bẩn protein, và làm việc tốt nhất ở nước lạnh, nước ấm hay nước nóng?',
    predict: { q: 'Ba cốc giặt ở 40 °C: cốc 1 bột giặt có enzyme; cốc 2 bột giặt có enzyme nhưng dung dịch đã bị giữ ở 70 °C trong 1 giờ; cốc 3 bột giặt không có enzyme. Cốc nào làm sạch vết lòng trắng trứng?', o: ['Cả ba cốc', 'Chỉ cốc 1', 'Cốc 1 và cốc 2', 'Không cốc nào'], a: 1 },
    paramLabel: 'Nội dung', param: 'Hai trạm: ba cốc ở 40 °C · ba cốc có enzyme ở 20, 40, 70 °C · ngâm 30 phút',
    tests: [{
      n: 'Trạm A · Có enzyme, enzyme đã qua 70 °C, không enzyme', label: 'Trạm A', short: 'A · Có và không có enzyme', more: ['Vết trứng chuyển màu xanh tím', 'Vải bị thủng'],
      stage: washStage({ end: [0.05, 0.88, 0.84], notes: ['Bột giặt|có enzyme', 'Có enzyme, đã giữ|70 °C trong 1 giờ', 'Bột giặt|không enzyme'] }),
      samples: [{ n: 'Cốc 1 · bột giặt có enzyme', s: 'Cốc 1 · có enzyme', lab: 'Cốc 1' }, { n: 'Cốc 2 · bột giặt có enzyme, dung dịch đã giữ ở 70 °C trong 1 giờ', s: 'Cốc 2 · enzyme đã qua 70 °C', lab: 'Cốc 2' }, { n: 'Cốc 3 · bột giặt không có enzyme', s: 'Cốc 3 · không enzyme', lab: 'Cốc 3' }],
      res: [{ t: 'Vết trứng gần như biến mất', c: '#FDFDFB', k: 3 }, { t: 'Vết trứng còn rõ', c: '#C9A04A', k: 0 }, { t: 'Vết trứng còn rõ', c: '#C9A04A', k: 0 }],
      pre: {
        n: 'Biến giữ nguyên', q: 'Để so sánh được ba cốc, những gì phải giống nhau ở mọi cốc?', o: [
          { t: 'Lượng bột giặt, thể tích nước, nhiệt độ giặt, cỡ vết bẩn và thời gian ngâm', ok: true, good: 'Mỗi cặp cốc đem so chỉ được khác nhau ở một yếu tố: có enzyme hay không, enzyme đã bị giữ nóng hay chưa. Mọi thứ khác giữ nguyên thì khác biệt về độ sạch mới quy được cho yếu tố đó.' },
          { t: 'Chỉ cần cùng loại vải', bad: 'Cốc nhiều bột giặt hơn, ngâm lâu hơn thì sạch hơn. Em không biết vết sạch là nhờ enzyme hay nhờ nhiều bột giặt.', sub: 'Phải giữ nguyên mọi yếu tố không khảo sát.' }]
      },
      infer: { q: 'Cốc 2 cũng có enzyme như cốc 1 nhưng vết trứng còn rõ. Vì sao?', o: ['Giữ ở 70 °C trong 1 giờ đã làm protease biến tính, để nguội cũng không hoạt động lại', 'Protease chỉ hoạt động được khi nước đang ở 70 °C', 'Nước nóng đã làm bột giặt bay hơi hết'], a: 0,
        why: 'Cốc 1 và cốc 2 chỉ khác nhau ở chỗ dung dịch của cốc 2 đã bị giữ nóng trước khi giặt.',
        e: 'Protease là protein. Giữ lâu ở 70 °C làm cấu trúc không gian của nó bị phá vỡ không thuận nghịch, nên đưa về 40 °C enzyme cũng không cắt được protein của vết trứng nữa. Cốc 3 không có protease: chất tẩy rửa không cắt được mạch protein, nên vết trứng đã khô khó trôi hơn hẳn.',
        moreTitle: 'Số đo thật: protease của bột giặt và nhiệt độ', more: 'Protease dùng phổ biến trong bột giặt là các subtilisin của vi khuẩn Bacillus. Trong một phép đo, subtilisin Carlsberg mất hết hoạt tính sau 1 giờ ở 70 °C, trong khi một protease chịu nhiệt khác vẫn giữ được 93% (Ding và cs., 2020).',
        moreSub: 'Protease cắt protein của vết bẩn thành các đoạn ngắn tan trong nước, nên vết trứng, vết máu, vết sữa trôi đi ngay ở nước ấm.' }
    }, {
      // 28/12/2026 (thầy chốt 21:09: «để những mức sạch này cũng được, theo các nhiệt độ thế cũng được»): đưa lại phần so sánh theo nhiệt độ nước giặt của bản trước 27/12.
      // Ba mức nhiệt độ theo hoạt động «Which laundry enzymes work best?» (Science in School, 2019); mức sạch ở từng nhiệt độ là MỨC MINH HOẠ theo nguyên lí, chưa có số đo.
      n: 'Trạm B · Nước lạnh, nước ấm và nước nóng', label: 'Trạm B', short: 'B · Nhiệt độ nước giặt', more: ['Vết trứng chuyển màu xanh tím'],
      stage: washStage({ end: [0.5, 0.05, 0.8], notes: ['Có enzyme|nước lạnh 20 °C', 'Có enzyme|nước ấm 40 °C', 'Có enzyme|nước nóng 70 °C'], water: ['rgba(132,196,246,.58)', 'rgba(160,205,240,.5)', 'rgba(238,150,112,.42)'], hot: [0, 0, 1],
        say: 'Ba cốc đều pha bột giặt có enzyme, ở 20 °C, 40 °C và 70 °C. Kéo khay vải tới: thả vào mỗi cốc một mảnh vải' }),
      samples: [{ n: 'Cốc 1 · bột giặt có enzyme, nước lạnh 20 °C', s: 'Cốc 1 · 20 °C', lab: 'Cốc 1' }, { n: 'Cốc 2 · bột giặt có enzyme, nước ấm 40 °C', s: 'Cốc 2 · 40 °C', lab: 'Cốc 2' }, { n: 'Cốc 3 · bột giặt có enzyme, nước nóng 70 °C', s: 'Cốc 3 · 70 °C', lab: 'Cốc 3' }],
      res: [{ t: 'Vết trứng mờ đi một phần', c: '#E4CF9C', k: 2 }, { t: 'Vết trứng gần như biến mất', c: '#FDFDFB', k: 3 }, { t: 'Vết trứng còn rõ', c: '#C9A04A', k: 0 }],
      pre: {
        n: 'Yếu tố thay đổi', q: 'Ở trạm này cả ba cốc đều dùng bột giặt có enzyme. Ba cốc chỉ được khác nhau ở điểm nào?', o: [
          { t: 'Nhiệt độ của nước giặt', ok: true, good: 'Lượng bột giặt, thể tích nước, cỡ vết bẩn và thời gian ngâm đều như nhau; chỉ nhiệt độ nước khác nhau. Khi đó khác biệt về độ sạch mới quy được cho nhiệt độ.' },
          { t: 'Nhiệt độ của nước giặt và lượng bột giặt', bad: 'Cốc nước ấm lại được cho nhiều bột giặt hơn thì sạch hơn hẳn. Em không biết đó là nhờ nước ấm hay nhờ nhiều bột giặt.', sub: 'Mỗi lần chỉ đổi một yếu tố.' }]
      },
      infer: { q: 'Cùng bột giặt có enzyme: ở 40 °C vết trứng gần như biến mất, ở 20 °C chỉ mờ đi một phần, ở 70 °C còn rõ. Vì sao?', o: ['Enzyme làm việc chậm ở nước lạnh, mạnh ở nước ấm và bị biến tính ở nước quá nóng', 'Nước càng nóng thì enzyme làm việc càng mạnh', 'Nhiệt độ không ảnh hưởng tới enzyme trong bột giặt'], a: 0,
        whys: ['', 'Nếu vậy cốc 70 °C phải sạch nhất; nhưng ở cốc này vết trứng còn rõ.', 'Ba cốc cho ba kết quả khác nhau dù chỉ khác nhau ở nhiệt độ nước.'],
        why: 'Ba cốc chỉ khác nhau ở nhiệt độ nước mà kết quả khác hẳn nhau.',
        e: 'Protease là protein và là chất xúc tác. Ở nước lạnh các phân tử chuyển động chậm nên enzyme cắt protein của vết bẩn chậm; ở nước ấm enzyme làm việc mạnh. Trong nước quá nóng, enzyme bị biến tính dần và mất tác dụng.' }
    }],
    truth: 'chỉ cốc 1 (enzyme chưa bị giữ nóng) làm sạch vết trứng.',
    sub: 'Giữ ở 70 °C trong 1 giờ làm protease biến tính; bột giặt không có enzyme không phân giải được protein của vết bẩn.',
    quiz: [{ q: 'Vì sao không nên giặt đồ len, lụa bằng bột giặt có protease?', options: [{ t: 'Len và lụa là sợi protein nên bị enzyme phân giải', ok: true }, { t: 'Len và lụa không thấm nước', why: 'Chúng vẫn thấm nước bình thường.' }, { t: 'Protease làm phai màu thuốc nhuộm', why: 'Enzyme này tác động lên protein, không phải thuốc nhuộm.' }], explain: 'Protease cắt liên kết peptide của mọi protein, kể cả sợi vải.' }],
    conclusion: 'Protease trong bột giặt cắt protein của vết bẩn thành các đoạn ngắn tan trong nước; enzyme làm việc tốt ở nước ấm, chậm ở nước lạnh và mất tác dụng trong nước quá nóng.',
    note: 'Trạm A: kết quả «mất hết hoạt tính sau 1 giờ ở 70 °C» là số đo trên subtilisin Carlsberg (Ding và cs., 2020). Trạm B: ba mức 20, 40 và 70 °C lấy theo hoạt động «Which laundry enzymes work best?» (Science in School, 2019). Mức mờ của vết trứng ở từng cốc là hình minh hoạ theo nguyên lí, chưa có số đo độ sạch.'
  });
})();
