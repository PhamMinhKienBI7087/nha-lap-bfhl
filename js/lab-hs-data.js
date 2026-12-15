// Cấu hình 23 thí nghiệm Lab Hóa sinh (bàn 6.1 dùng bài 2C có sẵn).
// Nội dung theo "Bản mô tả tính năng thí nghiệm Lab Hóa sinh". draft: true = số liệu mô phỏng chưa đối chiếu tài liệu.
(function () {
  const D = NL.hs.define;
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
    const cap = (x, y, t) => api.text(g, x, y, t, F(13), INK, 700);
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
    const acid = api.text(g, 153, 263, '?', 12, INK, 800); cap(153, 306, 'Acid loãng');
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
    shelf: true, param: 'Dịch lọc tro và nước cất (đối chứng) · 5 thuốc thử',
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
        n: 'Tìm PO₄³⁻ · Nhỏ ammonium molybdate', short: 'Molybdate (PO₄³⁻)', tag: 'PO₄³⁻', more: ['Kết tủa trắng', 'Dung dịch hoá đỏ'], bath: 'Cốc nước ấm khoảng 60 °C', reagent: { n: 'ammonium molybdate', s: 'Ammonium|molybdate', c: CLR }, action: '♨️ Ủ ấm', actionSay: 'Chạm nút để ngâm hai ống vào cốc nước ấm khoảng 60 °C',
        pre: {
          n: 'Điều kiện phép thử PO₄³⁻', q: 'Sau khi nhỏ ammonium molybdate, em làm gì để thấy rõ hiện tượng?', o: [
            { t: 'Ngâm ống vào cốc nước ấm khoảng 60 °C', ok: true, good: 'Ủ ấm khoảng 60 °C làm phản ứng tạo kết tủa vàng xảy ra nhanh và rõ. Ống nước cất được ủ cùng để so sánh.' },
            { t: 'Để ở nhiệt độ phòng và xem ngay', pic: PIC.molyCold, bad: 'Ống dịch tro vẫn gần như không màu. Ở nhiệt độ phòng, kết tủa vàng ammonium phosphomolybdate hình thành rất chậm.', sub: 'Phép thử này cần làm ấm thì kết tủa mới xuất hiện rõ.' }]
        },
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
    api.text(deco, HX, PY - 94 * m - 16, 'Nhíp kẹp ghim giấy', F(14), INK, 800);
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
        { id: 'soap', x: HX, y: SY, s: 1.3, draw(d) { A.dropper(api, d, 0, 0, '', SOAP); api.text(d, 0, 64, 'Nước rửa bát', 14, INK, 800); } }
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
    api.text(g, 325, y0 - 68 * k - 14 - F(14) * 1.3, 'Bán kính trong của ống (mm)', F(13), '#6C88A3', 700);
    const tubes = xs.map((x, i) => {
      const t = api.g(g, x, 0);
      api.el('rect', { x: -w[i] / 2 - 3, y: y0 - 68 * k, width: w[i] + 6, height: 68 * k + 26, rx: 3, fill: 'rgba(255,255,255,.55)', stroke: '#9FB4C8', 'stroke-width': 2 }, t);
      const c = api.el('rect', { x: -w[i] / 2, y: y0, width: w[i], height: 26, fill: '#2F80C9' }, t);
      api.text(g, x, y0 - 68 * k - 14, lab[i], F(14), INK, 800);
      return { t, c, h: 0 };
    });
    api.el('rect', { x: 170, y: y0, width: 310, height: 34, rx: 6, fill: 'rgba(47,128,201,.55)', stroke: '#2B6CA8', 'stroke-width': 2 }, g);
    api.el('rect', { x: 144, y: y0 - 1, width: 352, height: 2, fill: '#2B6CA8' }, g);
    api.text(g, 325, y0 + 60, 'Khay nước pha màu · mặt nước ở vạch 0', F(14), INK, 700);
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
      // mỗi lần đo: nhấc ống lên khỏi khay, cắm lại, chờ cột nước dâng rồi mới hiện kính lúp
      show(xi, vals) {
        const T = tubes[xi], v = vals[0], t0 = performance.now(), h0 = T.h;
        lens.innerHTML = ''; tip.textContent = 'Đang nhấc ống lên và cắm lại…'; dot.style.display = 'none'; link.setAttribute('d', '');
        const setH = h => { T.c.setAttribute('y', y0 - h * k); T.c.setAttribute('height', h * k + 26); };
        const f = now => {
          const u = (now - t0) / 1200;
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
        n: 'Trạm C · Nước là dung môi', label: 'Trạm C', short: 'C · Dung môi', more: ['Tan một phần, dung dịch đục'], reagent: { n: 'Nước', c: LBL }, action: '🥄 Khuấy', actionSay: 'Chạm nút để khuấy đều bốn cốc',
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
      say: 'Chọn một ống rồi bấm nút để nhấc ống lên và cắm lại. Em đọc thước qua kính lúp, mỗi ống 3 lần',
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
    const mk = (x, name, liq) => {
      api.el('rect', { x: x - 80, y: 420, width: 160, height: 26, rx: 8, fill: '#4A5560' }, g);
      api.el('rect', { x: x - 60, y: 412, width: 120, height: 10, rx: 4, fill: '#E2574C' }, g);
      api.el('rect', { x: x - 55, y: 290, width: 110, height: 122, rx: 8, fill: 'rgba(255,255,255,.5)', stroke: '#9FB4C8', 'stroke-width': 3 }, g);
      api.el('rect', { x: x - 52, y: 330, width: 104, height: 79, rx: 6, fill: liq }, g);
      api.el('rect', { x: x + 14, y: 170, width: 14, height: 215, rx: 7, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 2 }, g);
      api.el('circle', { cx: x + 21, cy: 384, r: 11, fill: '#D9342B' }, g);
      const col = api.el('rect', { x: x + 17, y: 360, width: 8, height: 20, fill: '#D9342B' }, g);
      [20, 40, 60, 80].forEach(T => { api.el('rect', { x: x + 28, y: 360 - (T - 20) * 3, width: 36, height: 2, fill: '#6C88A3' }, g); api.text(g, x + 76, 365 - (T - 20) * 3, String(T), F(12), '#6C88A3', 700); });
      api.text(g, x, 474, name, F(16), '#1F4E79', 800);
      const tx = api.text(g, x - 26, 250, '', F(20), '#B3261E', 800);
      return T => { const h = Math.max(0, Math.min(62, T - 20)) * 3; col.setAttribute('y', 360 - h); col.setAttribute('height', h + 20); tx.textContent = String(T).replace('.', ',') + ' °C'; };
    };
    const a = mk(230, 'Nước', 'rgba(91,180,234,.75)'), b = mk(470, 'Dầu đậu nành', 'rgba(232,196,84,.85)');
    return { show(xi, vals) { a(vals[0]); b(vals[1]); } };
  };
  D({
    id: 'HS13', code: 'HS 1.3', name: 'Nhiệt dung riêng của nước', icon: '🌡️', grade: G10 + ' · Nước và vai trò của nước', draft: false,
    hook: 'Giữa trưa hè, cát trên bãi biển nóng bỏng chân nhưng nước biển vẫn mát. Vì sao?',
    goal: 'Cùng khối lượng, cùng nhiệt lượng nhận vào, nước hay dầu ăn nóng lên nhanh hơn?',
    predict: { q: 'Sau cùng một thời gian đun, cốc nào nóng hơn?', o: ['Cốc nước', 'Cốc dầu ăn', 'Hai cốc bằng nhau'], a: 1 },
    parts: [{
      title: 'Đun nước và dầu trên hai bếp giống nhau', icon: '🔥', mode: 'run', verb: 'Đun một lượt', scene: heatScene,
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
      say: 'Chọn khối lượng và công suất bếp rồi bấm «Đun một lượt». Làm ít nhất 3 lượt',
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
  const lampItem = (api, x, y, s) => ({ id: 'lamp', x, y, s, draw(d) { const l = A.lamp(api, d, 0, 0); d.fire = l.fire; api.text(d, 0, 114, 'Đèn cồn', 14, INK, 800); } });
  // kind: 'char' đun khan rồi chuyển ống sang giá · 'water' bông tẩm CuSO₄ khan ở miệng ống · 'ammonia' giấy quỳ đỏ ẩm ở miệng ống
  const burnStage = kind => (api, g, env) => {
    const S = env.samples, isChar = kind === 'char', z = isChar ? 1.05 : 1.3, y = isChar ? 215 : 235, xs = isChar ? [105, 385] : [120, 500];
    const base = kind === 'ammonia' ? ['#EFE8D2', '#F3F1EA'] : ['#F1E7C6', '#FFFFFF'];
    const o = kind === 'water' ? { plug: '#F4F4F0' } : (kind === 'ammonia' ? { paper: '#E46A6A', gas: 'rgba(150,185,140,.9)' } : { gas: 'rgba(120,120,120,.75)' });
    const rg = api.g(g, 0, 0), rigs = xs.map((x, i) => A.hrig(api, rg, x, y, Object.assign({ z, solid: base[i] }, o)));
    rigs.forEach(r => r.show(false));
    const cap = kind === 'ammonia' ? ['Trứng khô + vôi tôi xút', 'Đường + vôi tôi xút'] : (isChar ? S.map(q => q.s) : ['Trứng khô', 'Đường']);
    xs.forEach((x, i) => api.text(rg, x + z * 60, y - z * 90, cap[i], F(15), INK, 800));
    if (!isChar) rigs.forEach(r => { const t = kind === 'water' ? 'Bông tẩm CuSO₄ khan' : 'Giấy quỳ đỏ ẩm'; api.text(rg, r.mouth[0] + 30 + t.length * F(12) * 0.29, r.mouth[1] + 44 * z, t, F(12), '#6C88A3', 700); });
    const table = rigs[0].table, LH = isChar ? [655, table - 94 * z - 2] : [865, table - 94 * z - 2];
    let vs, rackCap = null;
    if (isChar) {
      vs = env.vessels(S, 'tube', { cx: 835, yb: table, S: 1.5, gap: 112, lf: F(16) });
      vs.forEach(v => { v.node.style.display = 'none'; });
      rackCap = api.text(g, 835, table - 148 * 1.5 - 14, 'Giá ống nghiệm', F(13), '#6C88A3', 700);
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
    return { title: [(75 + right) / 2, 52], ext: [75, 30, right, bottom], vs, items, steps, ready() { rigs.forEach(r => r.show(true)); }, recHide: ['lamp'], recGone: isChar ? [rg, rackCap] : [], recExt: isChar ? [705, 30, 965, bottom] : [75, 30, 790, bottom], recTitle: isChar ? 835 : 432 };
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

  // ================= KHU 2 =================
  const SUG = [{ n: 'Glucose', c: CLR }, { n: 'Fructose', c: CLR }, { n: 'Galactose', c: CLR }, { n: 'Maltose', c: CLR }, { n: 'Sucrose', c: CLR }, { n: 'Hồ tinh bột', s: 'Tinh bột', c: MILK }, { n: 'Nước cất', c: CLR }];
  D({
    id: 'HS21', code: 'HS 2.1', name: 'Nhận biết đường khử và phản ứng thuỷ phân', icon: '🍬', grade: G10 + ' · Thực hành nhận biết một số phân tử sinh học',
    hook: 'Que thử đường trong nước tiểu ngày trước dựa vào đúng phản ứng em sắp làm.',
    goal: 'Loại đường nào khử được thuốc thử Benedict? Vì sao sucrose chỉ cho phản ứng sau khi bị thuỷ phân?',
    predict: { q: 'Nhóm nào sẽ KHÔNG đổi màu khi đun với Benedict?', o: ['Glucose và fructose', 'Sucrose, hồ tinh bột và nước cất', 'Chỉ nước cất'], a: 1 },
    samples: SUG,
    tests: [
      { n: 'Đun với thuốc thử Benedict', reagent: { n: 'Benedict', c: BEN }, heat: true, res: [{ t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Giữ màu xanh lam', c: BEN, k: 0 }, { t: 'Giữ màu xanh lam', c: BEN, k: 0 }, { t: 'Giữ màu xanh lam', c: BEN, k: 0 }] },
      { n: 'Sucrose đun với HCl, trung hoà bằng NaHCO₃, rồi thử Benedict', reagent: { n: 'Benedict', c: BEN }, heat: true, samples: [{ n: 'Sucrose đã thuỷ phân', s: 'Đã thuỷ phân', c: CLR }, { n: 'Sucrose chưa xử lí', s: 'Chưa xử lí', c: CLR }], res: [{ t: 'Kết tủa đỏ gạch', c: BRICK, k: 4 }, { t: 'Giữ màu xanh lam', c: BEN, k: 0 }] }
    ],
    unknown: { n: 'Mẫu lạ X đã đun với Benedict', q: 'Mẫu X có đường khử không?', labels: ['Mẫu X'], pool: [{ label: 'Có đường khử', r: [{ c: BRICK }] }, { label: 'Có ít đường khử', r: [{ c: '#A7B04A' }], why: 'Màu vàng lục cho biết lượng đường khử thấp.' }, { label: 'Không có đường khử', r: [{ c: BEN }] }] },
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
      { n: 'Nhỏ dung dịch iodine', vessel: 'well', reagent: { n: 'iodine', s: 'Iodine', c: IOD }, samples: [{ n: 'Hồ tinh bột', s: 'Tinh bột' }, { n: 'Khoai tây' }, { n: 'Cơm' }, { n: 'Bột mì' }, { n: 'Glucose' }, { n: 'Sucrose' }, { n: 'Bông (cellulose)', s: 'Bông' }, { n: 'Nước cất' }], res: [BLK, BLK, BLK, BLK].map(c => ({ t: 'Xanh tím', c, k: 4 })).concat([IOD, IOD, IOD, IOD].map(c => ({ t: 'Vàng nâu', c, k: 0 }))) },
      { n: 'Hồ tinh bột đã nhỏ iodine: đun nóng rồi để nguội', action: '🔥 Đun rồi làm nguội', samples: [{ n: 'Ống đang nóng', s: 'Đang nóng', c: BLK }, { n: 'Ống đã nguội', s: 'Đã nguội', c: BLK }], res: [{ t: 'Mất màu xanh tím', c: '#E8DDB0', k: 0 }, { t: 'Xanh tím trở lại', c: BLK, k: 4 }] }
    ],
    unknown: { n: 'Mẫu thực phẩm lạ đã nhỏ iodine', vessel: 'well', q: 'Mẫu này có tinh bột không?', labels: ['Mẫu lạ'], pool: [{ label: 'Có tinh bột', r: [{ c: BLK }] }, { label: 'Không có tinh bột', r: [{ c: IOD }] }] },
    truth: 'bông giữ màu vàng nâu của iodine.',
    sub: 'Mạch cellulose thẳng, không có vòng xoắn để giữ iodine như amylose của tinh bột.',
    quiz: [{ q: 'Vì sao đun nóng thì mất màu xanh tím, để nguội màu lại trở lại?', options: [{ t: 'Nóng làm vòng xoắn amylose duỗi ra, nguội thì xoắn lại và giữ iodine như cũ', ok: true }, { t: 'Nóng làm tinh bột biến thành đường', why: 'Nếu vậy thì khi nguội màu không thể trở lại.' }, { t: 'Iodine bay hơi hết khi nóng', why: 'Nếu bay hết thì khi nguội không còn iodine để lên màu.' }], explain: 'Màu xanh tím là do iodine nằm trong lòng vòng xoắn, không phải một chất mới bền.' }],
    conclusion: 'Tinh bột làm dung dịch iodine chuyển xanh tím. Glucose, sucrose, cellulose không cho màu này.'
  });

  D({
    id: 'HS23', code: 'HS 2.3', name: 'Thuỷ phân tinh bột', icon: '⏱️', grade: G10 + ' · Carbohydrate',
    hook: 'Từ bột sắn, nhà máy làm ra đường glucose và mạch nha. Bằng cách nào?',
    goal: 'Tinh bột biến đổi thế nào theo thời gian khi bị đun với acid?',
    predict: { q: 'Càng đun lâu với acid, màu của giọt thử với iodine sẽ thế nào?', o: ['Đậm dần', 'Nhạt dần về vàng', 'Không đổi'], a: 1 },
    parts: [{
      title: 'Lấy mẫu thử iodine theo thời gian đun', icon: '🧪', verb: 'Lấy mẫu thử iodine', x: { n: 'Thời gian đun', unit: 'phút', values: [0, 2, 4, 6, 8, 10, 12, 14] },
      series: [{ n: 'Ống A (có acid)', c: '#B36AE2', f: t => 1 + Math.round(4 * Math.exp(-0.3 * t)) }, { n: 'Ống B (không acid)', c: '#5BB4EA', f: () => 5 }],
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
      { n: 'Seliwanoff: đọc ở mốc thời gian chuẩn', reagent: { n: 'Seliwanoff', s: 'Seliwan.', c: CLR }, heat: true, res: [{ t: 'Không màu', c: CLR, k: 0 }, { t: 'Đỏ anh đào', c: CHERRY, k: 4 }, { t: 'Đỏ', c: '#D2456E', k: 3 }, { t: 'Không màu', c: CLR, k: 0 }] },
      { n: 'Seliwanoff: đun kéo dài', action: '🔥 Đun tiếp', res: [{ t: 'Hồng nhạt', c: PINK, k: 1 }, { t: 'Đỏ sẫm', c: '#8E1243', k: 4 }, { t: 'Đỏ sẫm', c: '#8E1243', k: 4 }, { t: 'Không màu', c: CLR, k: 0 }] }
    ],
    unknown: { n: 'Mẫu lạ đọc ở mốc thời gian chuẩn', q: 'Mẫu lạ chứa loại đường nào?', labels: ['Mẫu lạ'], pool: [{ label: 'Có fructose (như mật ong)', r: [{ c: CHERRY }] }, { label: 'Chỉ có glucose', r: [{ c: CLR }] }] },
    truth: 'fructose (ketose) lên màu đỏ anh đào nhanh nhất.',
    sub: 'Glucose chỉ hồng nhạt khi đun lâu, nên phải đọc kết quả đúng mốc thời gian.',
    quiz: [{ q: 'Vì sao sucrose cũng cho màu đỏ với Seliwanoff?', options: [{ t: 'Acid trong thuốc thử thuỷ phân sucrose, giải phóng fructose', ok: true }, { t: 'Sucrose là một ketose', why: 'Sucrose là đường đôi gồm glucose và fructose.' }, { t: 'Thuốc thử phản ứng với mọi loại đường như nhau', why: 'Glucose ở mốc chuẩn không lên màu.' }], explain: 'Thuốc thử chứa HCl; khi đun, sucrose bị thuỷ phân ra fructose.' }],
    conclusion: 'Ketose (fructose) phản ứng với Seliwanoff nhanh hơn nhiều so với aldose (glucose). Phép thử dựa vào tốc độ nên phải đọc đúng thời điểm.'
  });

  // ================= KHU 3 =================
  D({
    id: 'HS31', code: 'HS 3.1', name: 'Phản ứng nhũ tương hoá lipid', icon: '🥛', grade: G10 + ' · Thực hành nhận biết một số phân tử sinh học',
    hook: 'Rượu thuốc ngâm lâu, rót vào nước bỗng đục như sữa. Chuyện gì xảy ra?',
    goal: 'Mẫu thực phẩm nào chứa lipid?',
    predict: { q: 'Nhóm nào làm nước đục trắng khi rót phần ethanol vào?', o: ['Dầu ăn, lạc, sữa', 'Nước đường và nước cất', 'Tất cả các mẫu'], a: 0 },
    samples: [{ n: 'Dầu ăn', c: OIL }, { n: 'Lạc giã nhỏ', s: 'Lạc', c: '#E6D2A8' }, { n: 'Sữa nguyên kem', s: 'Sữa', c: MILK }, { n: 'Nước đường', c: CLR }, { n: 'Nước cất', c: CLR }],
    tests: [{ n: 'Lắc với ethanol, gạn phần trong rót vào nước', reagent: { n: 'Ethanol', c: CLR }, action: '💧 Rót vào nước', mid: CLR, res: [{ t: 'Trắng đục như sữa', c: '#F5F3EC', k: 4 }, { t: 'Trắng đục như sữa', c: '#F5F3EC', k: 4 }, { t: 'Trắng đục như sữa', c: '#F5F3EC', k: 3 }, { t: 'Trong suốt', c: CLR, k: 0 }, { t: 'Trong suốt', c: CLR, k: 0 }] }],
    unknown: { n: 'Mẫu lạ sau khi rót vào nước', q: 'Mẫu lạ có lipid không?', labels: ['Mẫu lạ'], pool: [{ label: 'Có lipid', r: [{ c: '#F5F3EC' }] }, { label: 'Không có lipid', r: [{ c: CLR }] }] },
    truth: 'dầu ăn, lạc và sữa làm nước đục trắng.',
    sub: 'Lipid tan trong ethanol nhưng không tan trong nước, nên khi gặp nước tách thành các giọt rất nhỏ lơ lửng.',
    quiz: [{ q: 'Vì sao nước trở nên trắng đục?', options: [{ t: 'Các giọt lipid rất nhỏ lơ lửng trong nước tán xạ ánh sáng', ok: true }, { t: 'Lipid phản ứng với nước tạo chất kết tủa trắng', why: 'Không có phản ứng hoá học nào ở đây.' }, { t: 'Ethanol có màu trắng', why: 'Ethanol trong suốt; ống nước cất vẫn trong.' }], explain: 'Đây là nhũ tương: lipid phân tán thành giọt nhỏ trong nước.' }],
    conclusion: 'Mẫu có lipid tạo nhũ tương trắng đục khi dịch chiết ethanol được rót vào nước.'
  });

  D({
    id: 'HS32', code: 'HS 3.2', name: 'Vết trong mờ', icon: '📄', grade: G10 + ' · Lipid',
    hook: 'Tờ giấy gói bánh rán có những vệt trong, soi lên đèn nhìn xuyên qua được.',
    goal: 'Vì sao lipid để lại vết trong mờ trên giấy còn nước thì không?',
    predict: { q: 'Sau khi sấy khô, những ô nào còn vết trong mờ?', o: ['Dầu ăn, bơ, lạc', 'Nước và ethanol', 'Tất cả các ô'], a: 0 },
    tests: [{ n: 'Nhỏ mẫu lên giấy, sấy khô rồi soi trước đèn', vessel: 'well', action: '💨 Sấy khô và soi đèn', samples: [{ n: 'Dầu ăn', c: '#D8D2B8' }, { n: 'Bơ', c: '#D8D2B8' }, { n: 'Hạt lạc', s: 'Lạc', c: '#D8D2B8' }, { n: 'Nước', c: '#D8D2B8' }, { n: 'Ethanol', c: '#D8D2B8' }, { n: 'Nước đường', c: '#D8D2B8' }], res: [{ t: 'Vết trong mờ', c: '#FFF6C9', k: 4 }, { t: 'Vết trong mờ', c: '#FFF6C9', k: 4 }, { t: 'Vết trong mờ', c: '#FFF6C9', k: 4 }, { t: 'Không còn vết', c: '#F4F4F0', k: 0 }, { t: 'Không còn vết', c: '#F4F4F0', k: 0 }, { t: 'Vết đục, không trong', c: '#D9D5CB', k: 1 }] }],
    truth: 'chỉ dầu ăn, bơ và lạc để lại vết trong mờ.',
    sub: 'Nước đường khô để lại vết đục do đường kết tinh, không phải vết trong mờ.',
    quiz: [{ q: 'Vì sao phải chờ giấy khô rồi mới soi đèn?', options: [{ t: 'Khi còn ướt, vết nước cũng trong mờ nên dễ kết luận nhầm', ok: true }, { t: 'Giấy ướt dễ rách', why: 'Lí do liên quan tới việc phân biệt nước với lipid.' }, { t: 'Lipid chỉ xuất hiện khi khô', why: 'Lipid có sẵn trong mẫu từ đầu.' }], explain: 'Nước bay hơi hết, còn lipid không bay hơi nên vết vẫn ở lại.' }],
    conclusion: 'Lipid không bay hơi, lấp khe giữa các sợi giấy nên ánh sáng đi qua nhiều hơn: vết trong mờ không mất đi.'
  });

  D({
    id: 'HS33', code: 'HS 3.3', name: 'Nhận biết lipid bằng Sudan III', icon: '🔴', grade: G10 + ' · Lipid',
    hook: 'Muốn nhìn thấy giọt mỡ trong tế bào dưới kính hiển vi, người ta nhuộm bằng gì?',
    goal: 'Thuốc nhuộm Sudan III đi vào lớp dầu hay lớp nước, và vì sao?',
    predict: { q: 'Sau khi lắc và để yên, lớp nào trong ống dầu + nước có màu đỏ?', o: ['Lớp trên (dầu)', 'Lớp dưới (nước)', 'Cả hai lớp'], a: 0 },
    samples: [{ n: 'Dầu ăn + nước', s: 'Dầu + nước', c: '#DCD68F' }, { n: 'Sữa nguyên kem', s: 'Sữa', c: MILK }, { n: 'Nước cất', c: CLR }],
    tests: [{ n: 'Nhỏ Sudan III, lắc rồi để yên', reagent: { n: 'Sudan III', s: 'Sudan III', c: RED }, action: '⏳ Lắc và để yên', mid: PINK, res: [{ t: 'Lớp dầu ở trên đỏ cam', c: '#E0703A', k: 4 }, { t: 'Hồng, có váng đỏ nổi', c: '#F1B6A6', k: 2 }, { t: 'Nước không nhuộm đều', c: '#E7D9D6', k: 0 }] }],
    truth: 'lớp dầu ở trên bắt màu đỏ cam.',
    sub: 'Sudan III không phân cực nên tan trong lipid; dầu nhẹ hơn nước nên nổi lên trên.',
    quiz: [{ q: 'Sudan III làm lipid có màu bằng cách nào?', options: [{ t: 'Hoà tan vào lipid vì cùng không phân cực', ok: true }, { t: 'Phản ứng hoá học với lipid tạo chất mới màu đỏ', why: 'Đây là hiện tượng hoà tan, không tạo chất mới.' }, { t: 'Bám lên thành ống nghiệm', why: 'Màu nằm trong lớp dầu chứ không ở thành ống.' }], explain: 'Chất không phân cực tan tốt trong dung môi không phân cực.' }],
    conclusion: 'Sudan III tan trong lipid nên lớp dầu, mỡ bắt màu đỏ cam; lớp nước hầu như không bắt màu.'
  });

  D({
    id: 'HS34', code: 'HS 3.4', name: 'Phản ứng xà phòng hoá', icon: '🧼', grade: G10 + ' · Lipid',
    hook: 'Ngày xưa các cụ nấu xà phòng từ mỡ lợn và nước tro bếp.',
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
    predict: { q: 'Hai thuốc thử này nhận biết phần nào của nucleotide?', o: ['Nhóm phosphate', 'Đường', 'Nitrogenous base'], a: 1 },
    samples: [{ n: 'DNA', c: CLR }, { n: 'RNA', c: CLR }, { n: 'Nước cất', c: CLR }],
    tests: [
      { n: 'Đun với thuốc thử diphenylamine', reagent: { n: 'diphenylamine', s: 'Diphenyl.', c: CLR }, heat: true, res: [{ t: 'Xanh lam', c: DBL, k: 4 }, { t: 'Không màu', c: CLR, k: 0 }, { t: 'Không màu', c: CLR, k: 0 }] },
      { n: 'Đun với thuốc thử orcinol', reagent: { n: 'orcinol', s: 'Orcinol', c: '#EFE6B0' }, heat: true, res: [{ t: 'Xanh lục rất nhạt', c: LGRN, k: 1 }, { t: 'Xanh lục', c: GRN, k: 4 }, { t: 'Vàng nhạt', c: '#EFE6B0', k: 0 }] }
    ],
    unknown: { n: 'Mẫu lạ X với hai thuốc thử', q: 'Mẫu X chứa loại nucleic acid nào?', tests: [0, 1], labels: ['Diphenylamine', 'Orcinol'], pool: [{ label: 'DNA', r: [{ c: DBL }, { c: LGRN }] }, { label: 'RNA', r: [{ c: CLR }, { c: GRN }] }] },
    truth: 'hai thuốc thử nhận biết đường: deoxyribose của DNA và ribose của RNA.',
    sub: 'Diphenylamine cho màu xanh lam với deoxyribose; orcinol cho màu xanh lục với ribose.',
    quiz: [{ q: 'Vì sao phải làm cả hai phép thử mới kết luận được mẫu lạ?', options: [{ t: 'DNA cũng lên màu nhẹ với orcinol, nên một phép thử chưa đủ loại trừ', ok: true }, { t: 'Vì mỗi thuốc thử chỉ dùng được một lần', why: 'Số lần dùng không liên quan.' }, { t: 'Vì hai thuốc thử phải trộn với nhau mới lên màu', why: 'Hai phép thử làm ở hai ống riêng.' }], explain: 'Phải đối chiếu cả hai kết quả với ống chuẩn và ống nước cất.' }],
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
    hook: 'Vi khuẩn sống ở suối nước nóng giữ cho DNA không bị tách mạch bằng cách nào?',
    goal: 'Tỉ lệ cặp G–C ảnh hưởng thế nào đến nhiệt độ làm tách hai mạch DNA?',
    predict: { q: 'DNA nhiều cặp G–C sẽ tách mạch ở nhiệt độ thế nào so với DNA nhiều cặp A–T?', o: ['Cao hơn', 'Thấp hơn', 'Như nhau'], a: 0 },
    parts: [{
      title: 'Đo Tm của 4 mẫu DNA chuẩn (đệm saline–citrate)', icon: '🧬', verb: 'Đo Tm', x: { n: '% G–C của mẫu', unit: '%', values: [26.5, 42, 50, 66], labels: ['Clostridium perfringens · 26,5%', 'Tuyến ức bê · 42%', 'E. coli · 50%', 'Pseudomonas aeruginosa · 66%'] },
      series: [{ n: 'Tm', f: x => TM[x] }], y: { n: 'Tm', unit: '°C', dp: 1, res: 0.1 }, noise: { sd: 0.4 }, reps: 3, min: 4, chart: 'line',
      chartSay: 'Các điểm nằm gần một đường thẳng: Tm tăng đều theo % G–C',
      unknown: { n: 'Mẫu lạ (Serratia marcescens)', v: 93.5, q: 'Dóng lên đường chuẩn, % G–C của mẫu gần giá trị nào nhất?', o: ['Khoảng 35%', 'Khoảng 57%', 'Khoảng 75%'], a: 1, e: 'Tm khoảng 93,5 °C ứng với khoảng 57% G–C trên đường chuẩn.' }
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
    unknown: { n: 'Mẫu lạ với thuốc thử Biuret', q: 'Mẫu lạ có protein không?', labels: ['Mẫu lạ'], pool: [{ label: 'Có protein', r: [{ c: VIO }] }, { label: 'Không có protein', r: [{ c: LBL }] }] },
    truth: 'ống glycine giữ màu xanh lam nhạt.',
    sub: 'Biuret nhận biết liên kết peptide; amino acid tự do không có liên kết này.',
    quiz: [{ q: 'Phản ứng Biuret cho màu tím khi mẫu có cấu trúc nào?', options: [{ t: 'Từ hai liên kết peptide trở lên', ok: true }, { t: 'Nhóm amino tự do', why: 'Glycine có nhóm amino nhưng không lên màu tím.' }, { t: 'Nhóm –OH của đường', why: 'Nước đường không lên màu tím.' }], explain: 'Ion Cu²⁺ trong môi trường kiềm tạo phức màu tím với các liên kết peptide.' }],
    conclusion: 'Protein cho màu tím với thuốc thử Biuret vì có nhiều liên kết peptide; amino acid tự do và đường thì không.'
  });

  D({
    id: 'HS52', code: 'HS 5.2', name: 'Biến tính protein', icon: '🍳', grade: G10 + ' · Protein',
    hook: 'Trứng đã luộc chín thì không thể sống lại. Vắt chanh vào sữa, sữa vón cục. Hai chuyện này giống nhau ở điểm nào?',
    goal: 'Những tác nhân nào làm protein mất cấu trúc không gian, và có trở lại như cũ được không?',
    predict: { q: 'Ống lòng trắng trứng đã đun nóng, khi để nguội có trong trở lại không?', o: ['Có', 'Không', 'Chỉ một phần'], a: 1 },
    samples: [{ n: 'Ống 1: đun nóng', s: 'Đun nóng', c: EGG }, { n: 'Ống 2: thêm HCl', s: 'Thêm HCl', c: EGG }, { n: 'Ống 3: thêm ethanol', s: 'Thêm ethanol', c: EGG }, { n: 'Ống 4: thêm nước cất', s: 'Thêm nước', c: EGG }, { n: 'Ống 5: không xử lí', s: 'Để nguyên', c: EGG }],
    tests: [
      { n: 'Xử lí 5 ống lòng trắng trứng pha loãng', action: '▶ Xử lí', res: [{ t: 'Đông trắng', c: '#FAFAF5', k: 4 }, { t: 'Tủa trắng', c: '#F4F3EA', k: 3 }, { t: 'Tủa trắng', c: '#F4F3EA', k: 3 }, { t: 'Vẫn trong', c: EGG, k: 0 }, { t: 'Vẫn trong', c: EGG, k: 0 }] },
      { n: 'Kiểm tra thuận nghịch: làm nguội, thêm nước cất', action: '❄ Làm nguội, thêm nước', samples: [{ n: 'Ống 1 đã đun', s: 'Đã đun', c: '#FAFAF5' }, { n: 'Ống 2 đã thêm HCl', s: 'Đã thêm HCl', c: '#F4F3EA' }, { n: 'Ống 3 đã thêm ethanol', s: 'Đã thêm cồn', c: '#F4F3EA' }], res: [{ t: 'Tủa không tan lại', c: '#FAFAF5', k: 4 }, { t: 'Tủa không tan lại', c: '#F4F3EA', k: 4 }, { t: 'Tủa không tan lại', c: '#F4F3EA', k: 4 }] },
      { n: 'Thử Biuret', reagent: { n: 'Biuret', c: LBL }, samples: [{ n: 'Ống 1 đã đun', s: 'Đã đun', c: '#FAFAF5' }, { n: 'Ống 5 không xử lí', s: 'Để nguyên', c: EGG }], res: [{ t: 'Tím', c: VIO, k: 4 }, { t: 'Tím', c: VIO, k: 4 }] }
    ],
    truth: 'lòng trắng trứng đã đông vì nhiệt không trong trở lại.',
    sub: 'Nhiệt, acid, ethanol phá các liên kết yếu giữ cấu trúc không gian; chuỗi polypeptide duỗi ra và kết vón.',
    quiz: [{ q: 'Ống đã đun vẫn cho màu tím với Biuret. Điều đó chứng tỏ gì?', options: [{ t: 'Liên kết peptide (cấu trúc bậc 1) vẫn còn nguyên', ok: true }, { t: 'Protein đã bị phân giải thành amino acid', why: 'Amino acid tự do không cho màu tím với Biuret.' }, { t: 'Protein không hề thay đổi', why: 'Ống đã đông trắng: cấu trúc không gian đã thay đổi.' }], explain: 'Biến tính phá cấu trúc bậc 2, 3, 4 nhưng không cắt liên kết peptide.' }],
    conclusion: 'Nhiệt độ cao, acid, ethanol làm protein biến tính: mất cấu trúc không gian nhưng giữ nguyên trình tự amino acid. Với lòng trắng trứng, biến tính do nhiệt không thuận nghịch.'
  });

  D({
    id: 'HS53', code: 'HS 5.3', name: 'Phản ứng nhận biết amino acid', icon: '🟣', grade: G10 + ' · Protein',
    hook: 'Dấu vân tay vô hình trên giấy hiện lên màu tím khi phun một loại thuốc thử. Thứ gì trong mồ hôi đã phản ứng?',
    goal: 'Ninhydrin nhận biết nhóm chức nào của amino acid?',
    predict: { q: 'Proline cũng là amino acid. Màu của ống proline so với ống glycine sẽ thế nào?', o: ['Giống nhau', 'Khác màu', 'Proline không lên màu'], a: 1 },
    samples: [{ n: 'Glycine', c: CLR }, { n: 'Proline', c: CLR }, { n: 'Lòng trắng trứng', s: 'Trứng', c: EGG }, { n: 'Glucose', c: CLR }, { n: 'Nước cất', c: CLR }],
    tests: [{ n: 'Đun với ninhydrin', reagent: { n: 'ninhydrin', s: 'Ninhydrin', c: CLR }, heat: true, res: [{ t: 'Tím xanh', c: PURP, k: 4 }, { t: 'Vàng', c: YEL, k: 3 }, { t: 'Tím nhạt', c: '#B9A7D9', k: 1 }, { t: 'Không màu', c: CLR, k: 0 }, { t: 'Không màu', c: CLR, k: 0 }] }],
    truth: 'proline cho màu vàng, khác màu tím xanh của glycine.',
    sub: 'Proline có nhóm amine bậc hai nằm trong vòng nên sản phẩm với ninhydrin có màu khác.',
    quiz: [{ q: 'Vì sao lòng trắng trứng chỉ lên màu tím nhạt?', options: [{ t: 'Protein chỉ còn ít nhóm amino tự do (đầu chuỗi và gốc lysine)', ok: true }, { t: 'Protein không chứa amino acid', why: 'Protein cấu tạo từ amino acid.' }, { t: 'Ninhydrin không tan trong lòng trắng trứng', why: 'Dung dịch vẫn lên màu, chỉ là nhạt.' }], explain: 'Phần lớn nhóm amino đã tham gia liên kết peptide.' }],
    conclusion: 'Ninhydrin phản ứng với nhóm amino tự do: amino acid cho màu tím xanh, riêng proline cho màu vàng.'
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
    conclusion: 'Kết tủa bằng muối là thuận nghịch vì cấu trúc không gian còn nguyên; biến tính bằng nhiệt là không thuận nghịch.'
  });

  // ================= KHU 6 =================
  D({
    id: 'HS62', code: 'HS 6.2', name: 'Enzyme và cơ chất', icon: '⚗️', grade: G10 + ' · Enzyme',
    hook: 'Thêm thợ thì xây nhà nhanh hơn. Nhưng nếu gạch chuyển đến không kịp thì thêm thợ có ích gì?',
    goal: 'Tốc độ phản ứng thay đổi thế nào khi tăng nồng độ enzyme, và khi tăng nồng độ cơ chất?',
    predict: { q: 'Tăng mãi lượng tinh bột trong khi giữ nguyên lượng amylase, tốc độ phản ứng sẽ thế nào?', o: ['Tăng mãi', 'Tăng rồi chững lại', 'Giảm dần'], a: 1 },
    parts: [
      {
        title: 'Phần A: đổi nồng độ enzyme, tinh bột dư', verb: 'Đo thời gian mất màu', x: { n: 'Nồng độ amylase', unit: '%', values: [20, 40, 60, 80, 100] },
        series: [{ n: 'Thời gian mất màu', f: x => 6000 / x }], y: { n: 'Thời gian mất màu iodine', unit: 's', dp: 0, res: 5 }, noise: { cv: 0.12 }, reps: 3, min: 4, chart: 'line',
        plot: { n: 'Tốc độ tương đối (1000 / thời gian)', f: v => 1000 / v, dp: 1 }, chartSay: 'Tốc độ = 1000 / thời gian mất màu. Các điểm gần một đường thẳng qua gốc'
      },
      {
        title: 'Phần B: đổi nồng độ tinh bột, enzyme cố định', verb: 'Đo lượng đường khử', x: { n: 'Nồng độ tinh bột', unit: 'mg/mL', values: [0.5, 1, 2, 4, 8, 16] },
        series: [{ n: 'Tốc độ', c: '#3FB37F', f: s => 100 * s / (2 + s) }], y: { n: 'Tốc độ phản ứng', unit: 'đơn vị tương đối', dp: 0, res: 1 }, noise: { cv: 0.12 }, reps: 3, min: 5, chart: 'line',
        chartSay: 'Đường cong tăng nhanh rồi tiến tới mức trần: enzyme đã bão hoà cơ chất'
      }
    ],
    chartPart: 1,
    truth: 'tốc độ tăng rồi chững lại.',
    sub: 'Khi mọi trung tâm hoạt động đều đã gắn cơ chất, thêm cơ chất không làm tăng tốc độ nữa.',
    quiz: [{ q: 'Khi enzyme đã bão hoà cơ chất, muốn tăng tốc độ phản ứng thì nên làm gì?', options: [{ t: 'Thêm enzyme', ok: true }, { t: 'Thêm cơ chất', why: 'Đồ thị phần B cho thấy thêm cơ chất không còn tác dụng.' }, { t: 'Pha loãng hỗn hợp', why: 'Pha loãng làm giảm cả enzyme lẫn cơ chất.' }], explain: 'Khi cơ chất dư, tốc độ tỉ lệ thuận với lượng enzyme (phần A).' }],
    conclusion: 'Cơ chất dư: tốc độ tỉ lệ thuận với nồng độ enzyme. Enzyme cố định: tốc độ tăng theo nồng độ cơ chất rồi đạt cực đại, theo v = Vmax·[S] / (Km + [S]).'
  });

  D({
    id: 'HS63', code: 'HS 6.3', name: 'Chất ức chế, chất hoạt hoá', icon: '🚦', grade: G10 + ' · Enzyme',
    hook: 'Nước bọt có vị hơi mặn. Chút muối ấy có giúp gì cho amylase không?',
    goal: 'Ion nào làm amylase hoạt động mạnh lên, ion nào kìm hãm?',
    predict: { q: 'Ống nào mất màu xanh tím sớm nhất?', o: ['Nước cất', 'NaCl', 'Na₂SO₄', 'CuSO₄'], a: 1 },
    parts: [{
      title: 'Thêm 4 chất khác nhau vào ống tinh bột + amylase', verb: 'Đo thời gian mất màu', x: { n: 'Chất thêm vào', values: [0, 1, 2, 3], labels: ['Nước cất', 'NaCl', 'Na₂SO₄', 'CuSO₄'] },
      series: [{ n: 'Thời gian', f: (x, i) => [180, 90, 180, 900][i] }], y: { n: 'Thời gian mất màu iodine', unit: 's', dp: 0, res: 5 }, noise: { cv: 0.12 }, reps: 3, min: 4, chart: 'bar',
      plot: { n: 'Tốc độ so với ống nước cất (%)', f: v => 18000 / v, dp: 0 }, chartSay: 'Cột cao hơn 100% là được hoạt hoá, thấp hơn 100% là bị ức chế'
    }],
    truth: 'ống NaCl mất màu sớm nhất.',
    sub: 'Ống Na₂SO₄ giống ống nước cất, nên tác dụng là của Cl⁻ chứ không phải của Na⁺; Cu²⁺ kìm hãm enzyme.',
    quiz: [{ q: 'Ống Na₂SO₄ có vai trò gì trong thí nghiệm?', options: [{ t: 'Chứng minh Na⁺ và SO₄²⁻ không gây tác dụng, để quy tác dụng cho Cl⁻ và Cu²⁺', ok: true }, { t: 'Làm tăng tốc độ phản ứng', why: 'Ống này cho kết quả như ống nước cất.' }, { t: 'Trung hoà acid trong ống', why: 'Na₂SO₄ là muối trung tính.' }], explain: 'Mỗi muối gồm hai ion; cần đối chứng để biết ion nào gây tác dụng.' }],
    conclusion: 'Cl⁻ là chất hoạt hoá của amylase; Cu²⁺ là chất ức chế. Na⁺ và SO₄²⁻ không ảnh hưởng đáng kể.',
    note: 'Dùng amylase đã loại Cl⁻. Mức hoạt hoá và ức chế là số tạm đặt.'
  });

  D({
    id: 'HS64', code: 'HS 6.4', name: 'Enzyme trong bột giặt', icon: '🧺', grade: 'Chuyên đề Sinh học 10 · Công nghệ enzyme',
    hook: 'Trên túi bột giặt ghi "có enzyme, giặt tốt nhất ở nước ấm". Vì sao không phải nước thật nóng?',
    goal: 'Bột giặt có enzyme làm sạch vết bẩn protein tốt nhất ở điều kiện nào?',
    predict: { q: 'Cốc nào giặt sạch vết lòng trắng trứng nhất?', o: ['Có enzyme, nước lạnh', 'Có enzyme, nước ấm', 'Có enzyme, nước nóng', 'Không enzyme, nước nóng'], a: 1 },
    parts: [{
      title: 'Ngâm vải có vết lòng trắng trứng trong 6 cốc', icon: '🧺', verb: 'Ngâm và so vết bẩn', x: { n: 'Nhiệt độ nước', values: [0, 1, 2], labels: ['Nước lạnh', 'Nước ấm', 'Nước nóng'] },
      series: [{ n: 'Có enzyme', c: '#3FB37F', f: (x, i) => [2, 4, 1][i] }, { n: 'Không enzyme', c: '#9FB4C8', f: (x, i) => [1, 1, 1][i] }],
      y: { n: 'Mức sạch', unit: '0 đến 4', dp: 0, res: 1 }, reps: 1, min: 3, chart: 'bar', say: 'Chọn từng mức nhiệt độ rồi ngâm hai mảnh vải (có enzyme | không enzyme)'
    }],
    truth: 'bột giặt có enzyme trong nước ấm giặt sạch nhất.',
    sub: 'Nước quá nóng làm protease biến tính, đồng thời làm protein của vết trứng đông lại và bám chặt vào vải.',
    quiz: [{ q: 'Vì sao không nên giặt đồ len, lụa bằng bột giặt có protease?', options: [{ t: 'Len và lụa là sợi protein nên bị enzyme phân giải', ok: true }, { t: 'Len và lụa không thấm nước', why: 'Chúng vẫn thấm nước bình thường.' }, { t: 'Protease làm phai màu thuốc nhuộm', why: 'Enzyme này tác động lên protein, không phải thuốc nhuộm.' }], explain: 'Protease cắt liên kết peptide của mọi protein, kể cả sợi vải.' }],
    conclusion: 'Protease trong bột giặt cắt protein của vết bẩn thành các đoạn ngắn tan trong nước; hoạt động tốt nhất ở nước ấm, mất tác dụng trong nước quá nóng.'
  });
})();
