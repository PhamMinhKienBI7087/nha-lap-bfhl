// Thí nghiệm 2A: đếm bọt khí của cành rong.
// Mỗi lần làm, em khảo sát MỘT yếu tố (khoảng cách đèn, nhiệt độ nước hoặc NaHCO₃); hai yếu tố còn lại em tự chọn giá trị rồi giữ nguyên.
// Mỗi giá trị được đo lặp lại 3 lần rồi lấy trung bình; đo từ 3 đến 6 giá trị để thấy quy luật.
(function () {
  let st;                          // trạng thái riêng của lần làm này

  // ----- Hình vẽ: bàn thí nghiệm ĐÚNG TỈ LỆ (phía dưới) + khung phóng to 3 lần cốc thí nghiệm (phía trên) -----
  const U = 6;                     // trên bàn: 6 đơn vị vẽ = 1 cm
  const TABLE = 452;               // mặt bàn
  const PX = 70;                   // cành rong trên bàn = vạch 0 của thước
  const LX = cm => PX + cm * U;    // mặt trước bóng đèn, cách cành rong đúng số cm trên thước
  const FY = 328;                  // khung phóng to (18 đơn vị = 1 cm): đáy cốc
  const BX = 105;                  // khung phóng to: tâm cốc
  const JX = 300, FX0 = 425, RX = 560; // khay dụng cụ trong khung: lọ rong, phễu, giá ống nghiệm
  const TL = 198;                  // ống nghiệm dài 11 cm
  const CONE = 90;                 // phễu: nón cao 5 cm, cuống cao 4 cm
  const FUN_Y = FY - 87;           // tâm phễu khi đã úp trong cốc (miệng phễu cách đáy 6 đơn vị)
  const TUBE_ON = FY - 6 - CONE;   // miệng ống nghiệm khi úp lên cuống phễu (ngang vai phễu)
  const TUBE_RACK = FY - 6 - TL;   // miệng ống nghiệm khi cắm trong giá, miệng hướng lên

  // ----- Mô hình: số bọt trong 15 giây -----
  // ánh sáng: tăng theo cường độ sáng rồi chững lại; nhiệt độ: tối ưu khoảng 30 °C, từ 45 °C trở lên enzyme biến tính (fT = 0)
  function fT(T) { if (T <= 0 || T >= 45) return 0; const x = T / 30; let f = x * Math.exp(1 - x); if (T > 35) f *= (45 - T) / 10; return f; }
  // NaHCO₃ cung cấp CO₂ cho quang hợp: đường cong bão hoà (Michaelis–Menten) dựng từ số đo trên chính rong đuôi chó
  // (Ceratophyllum demersum): Km(CO₂) biểu kiến 95 µM ở pH 8, 30 °C; quang hợp bão hoà khi CO₂ tự do khoảng 0,5 mM, ứng với
  // NaHCO₃ khoảng 35 mM (Van, Haller & Bowes 1976, Plant Physiology 58: 761–768, doi 10.1104/pp.58.6.761).
  // Quy đổi: CO₂ tự do = 0,5/35 = 1,43% lượng NaHCO₃ ở pH 8, nên Km ứng với 6,65 mM NaHCO₃ = 0,056 g/100 ml.
  // CHỐT 13/12/2026: đường Michaelis–Menten thuần C / (Km + C), không cộng mức nền tự đặt. Hằng số duy nhất (Km) lấy từ bài báo trên.
  // Nước không thêm NaHCO₃ (0%) coi như không có nguồn CO₂ nên không có bọt.
  // Học sinh chỉ thấy hiện tượng (số bọt), không thấy công thức này.
  const C_KM = 0.056;              // % NaHCO₃ cho một nửa tốc độ tối đa
  const C_MAX = 1, C_DEF = 0.3;    // thanh trượt 0–1%; mặc định 0,3% (35 mM, mức bão hoà theo bài báo)
  function gC(C) { return C / (C_KM + C); }
  function rate() { const I = Math.pow(10 / st.d, 2); return 40 * I / (I + 0.35) * fT(st.T) * gC(st.C); }
  // Sai số ngẫu nhiên giữa các lần đo lặp: mỗi lần lệch quanh giá trị của công thức, độ lệch chuẩn bằng 8% giá trị đó
  // (ví dụ quanh 26 bọt thì hay gặp 23–28 bọt). Tốc độ bằng 0 thì luôn 0 bọt.
  const CV = 0.08;
  function gauss() { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
  function drawCount(r) { if (r <= 0) return 0; const x = Math.max(0, r * (1 + CV * gauss())); return Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0); }

  const DUR = 15;                  // mỗi lần đếm 15 giây
  const REPS = 3;                  // mỗi giá trị đo lặp 3 lần rồi lấy trung bình
  const MIN_SETS = 3, MAX_SETS = 6; // đo ít nhất 3 giá trị (nên 4), nhiều nhất 6
  const S_PICK = 4, S_SET = 5, S_COUNT = 6, S_REC = 7, S_GAS = 8, S_CHART = 9; // thứ tự các bước trong mảng steps
  // Bài rút gọn thời gian. Quy trình thật (Practical Biology, Nuffield/RSB): chờ 2 phút sau khi đổi điều kiện, đếm 1 phút, đo lặp lại.
  const METHOD = 'Ngoài thực tế: sau khi đổi điều kiện, chờ khoảng 2 phút cho rong ổn định, mỗi lần đếm 1 phút. Ở đây mỗi lần đếm rút gọn còn 15 giây.';

  const FACT = {
    d: { name: 'Khoảng cách đèn', low: 'khoảng cách đèn', short: 'Đèn', unit: 'cm', min: 10, max: 100, step: 1, fmt: v => `${v} cm`, fix: v => `đèn cách rong ${v} cm`, axis: 'Khoảng cách từ cành rong tới đèn (cm)', xMax: 100 },
    T: { name: 'Nhiệt độ nước', low: 'nhiệt độ nước', short: 'Nhiệt độ', unit: '°C', min: 0, max: 60, step: 1, fmt: v => `${v} °C`, fix: v => `nước ${v} °C`, axis: 'Nhiệt độ nước (°C)', xMax: 60 },
    C: { name: 'NaHCO₃ (nguồn CO₂)', low: 'nồng độ NaHCO₃', short: 'NaHCO₃', unit: '%', min: 0, max: C_MAX, step: 0.05, fmt: v => `${v}%`, fix: v => `NaHCO₃ ${v}%`, axis: 'Nồng độ NaHCO₃ (%)', xMax: 1 }
  };
  const KEYS = ['d', 'T', 'C'];
  const fixedTxt = () => KEYS.filter(k => k !== st.f).map(k => FACT[k].fix(st[k])).join(', ');
  // Câu dự đoán theo yếu tố em chọn
  const PRED = {
    d: { q: 'Đèn càng gần cốc nước thì bọt khí sẽ…?', options: ['Nhiều hơn', 'Ít hơn', 'Không thay đổi'], right: 'Nhiều hơn' },
    T: { q: 'Nước ấm dần lên, từ rất lạnh tới rất nóng, thì số bọt khí sẽ…?', options: ['Tăng mãi', 'Tăng rồi lại giảm', 'Giảm dần'], right: 'Tăng rồi lại giảm' },
    C: { q: 'Hoà thêm NaHCO₃ vào nước thì bọt khí sẽ…?', options: ['Nhiều hơn', 'Ít hơn', 'Không thay đổi'], right: 'Nhiều hơn' }
  };
  const WHY = {
    d: 'trong một giới hạn, ánh sáng càng mạnh (đèn càng gần) thì quang hợp càng mạnh, nhưng tăng chậm dần',
    T: 'quang hợp mạnh nhất ở nhiệt độ thích hợp (trong bài này khoảng 25–35 °C); nước lạnh thì enzyme hoạt động chậm; từ 45 °C trở lên enzyme bị biến tính nên quang hợp dừng',
    C: 'NaHCO₃ cung cấp CO₂ cho quang hợp; có thêm CO₂ thì quang hợp mạnh hơn, nhưng tăng chậm dần và khi CO₂ đã đủ thì gần như không tăng nữa (bão hoà CO₂)'
  };

  // Cành rong vẽ dốc ngược: ngọn ở dưới, đầu cắt vát hướng lên (bọt khí giàu O₂ thoát ra từ vết cắt)
  function drawElodea(api, g) {
    const el = api.el;
    const stemD = 'M0 0 C 3 -20, -4 -45, 1 -70 C 4 -85, -2 -95, 0 -100';
    el('path', { d: stemD, stroke: '#1F6E3C', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('path', { d: stemD, stroke: '#5DBB7A', 'stroke-width': 1.2, fill: 'none', opacity: .7 }, g);
    const sx = y => { const t = -y / 100; return 3 * Math.sin(t * Math.PI) * (t < 0.7 ? 1 : -1) * 0.6; }; // thân hơi cong
    // các đốt: mỗi đốt một vòng 8–10 lá sợi xẻ đôi; càng về ngọn (y gần 0) càng dày, lá ngắn
    for (let k = 0; k < 9; k++) {
      const y = -8 - k * 11, n = k < 3 ? 10 : 8, len = k < 3 ? 14 + k * 3 : 22 + (k % 2) * 3, cx = sx(y);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k * 0.4, dx = Math.cos(a), dy = Math.sin(a) * 0.45 + 0.55; // lá xuôi về phía ngọn; cành đặt ngược nên ngọn ở dưới, lá chĩa xuống
        const x1 = cx + dx * len, y1 = y + dy * len, mx = cx + dx * len * 0.55, my = y + dy * len * 0.55;
        const col = i % 3 === 0 ? '#2E9E5B' : i % 3 === 1 ? '#49B873' : '#7FD39A';
        el('path', { d: `M${cx} ${y} Q${mx + dy * 3} ${my - dx * 3} ${x1} ${y1}`, stroke: col, 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round' }, g);
        // lá xẻ nhánh: nhánh phụ ở giữa lá
        el('path', { d: `M${mx} ${my} l${dx * len * 0.35 - dy * 5} ${dy * len * 0.35 + dx * 5}`, stroke: col, 'stroke-width': 1.2, fill: 'none', 'stroke-linecap': 'round' }, g);
      }
      el('circle', { cx, cy: y, r: 2, fill: '#1F6E3C' }, g);
    }
    // đầu cắt vát ở trên
    el('path', { d: 'M-3 -100 L4 -104', stroke: '#E8F5E9', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M-3 -101 L4 -105', stroke: '#1F6E3C', 'stroke-width': 1, 'stroke-linecap': 'round' }, g);
  }

  function build(api) {
    const L = api.svg, el = api.el;
    st = { f: 'd', d: 25, T: 25, C: C_DEF, auto: true, speed: 1, sets: [], cur: null, lampOn: false };
    const textL = (p, x, y, s, size, col, w) => { const t = api.text(p, x, y, s, size, col, w); t.setAttribute('text-anchor', 'start'); return t; };
    const defs = el('defs', {}, L);
    const lg = el('linearGradient', { id: 'lightGrad', x1: '1', y1: '0', x2: '0', y2: '0' }, defs);
    el('stop', { offset: '0', 'stop-color': '#FFE680', 'stop-opacity': '.9' }, lg);
    el('stop', { offset: '1', 'stop-color': '#FFE680', 'stop-opacity': '0' }, lg);

    // ===== Khung phóng to 3 lần: nơi em lắp dụng cụ và đếm bọt =====
    const panel = api.g(L, 0, 0);
    el('rect', { x: 10, y: 6, width: 610, height: 332, rx: 18, fill: 'rgba(255,255,255,.62)', stroke: '#9CC7E3', 'stroke-width': 2.5 }, panel);
    el('rect', { x: 18, y: FY, width: 594, height: 6, rx: 3, fill: '#D9C49A' }, panel); // mặt kệ
    textL(panel, 150, 28, '🔍 Phóng to 3 lần: cốc nước có NaHCO₃', 14, '#6C88A3', 800);
    // hai nét đứt nối cốc nhỏ trên bàn với khung phóng to
    el('path', { d: `M${PX - 25.5} ${TABLE - 74} L${PX - 25.5} 338 M${PX + 25.5} ${TABLE - 74} L${PX + 25.5} 338`, stroke: '#9CC7E3', 'stroke-width': 1.5, 'stroke-dasharray': '4 4', fill: 'none' }, panel);

    // ánh sáng đi vào cốc từ phía đèn (bên phải)
    st.lightZ = el('polygon', { points: `${BX + 128},${FY - 214} ${BX + 128},${FY - 8} ${BX - 72},${FY - 8} ${BX - 72},${FY - 188}`, fill: 'url(#lightGrad)', opacity: 0 }, L);
    st.lightLbl = api.g(L, BX + 112, FY - 232);
    api.text(st.lightLbl, 0, 0, 'Ánh sáng từ đèn', 11, '#B8860B', 700);
    el('path', { d: 'M22 10 L-22 10 M-14 5 L-22 10 L-14 15', stroke: '#E0B030', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, st.lightLbl);
    st.lightLbl.setAttribute('opacity', 0);

    // cốc nước (đường kính 8,5 cm, cao 12 cm)
    const bk = api.g(L, BX, 0);
    el('rect', { x: -73, y: FY - 189, width: 146, height: 186, rx: 8, fill: 'rgba(150,210,245,.55)' }, bk);
    el('path', { d: `M-76.5 ${FY - 216} L-76.5 ${FY - 12} Q-76.5 ${FY} -64 ${FY} L64 ${FY} Q76.5 ${FY} 76.5 ${FY - 12} L76.5 ${FY - 216}`, fill: 'none', stroke: '#9CC7E3', 'stroke-width': 5, 'stroke-linecap': 'round' }, bk);
    el('rect', { x: -62, y: FY - 180, width: 9, height: 150, rx: 4.5, fill: 'rgba(255,255,255,.6)' }, bk);
    st.beaker = bk;

    // cành rong đuôi chó (Ceratophyllum demersum) trong lọ ở khay dụng cụ
    const jar = api.g(L, JX, 0);
    el('rect', { x: -40, y: FY - 72, width: 80, height: 72, rx: 10, fill: 'rgba(150,210,245,.5)', stroke: '#9CC7E3', 'stroke-width': 4 }, jar);
    api.text(jar, 0, FY - 108, 'Cành rong', 14, '#6C88A3', 700);
    st.jar = jar;
    const rong = api.g(L, JX, FY - 7);
    rong._extra = ' scale(.82)'; api.place(rong); // cành dài khoảng 4,5 cm, nằm gọn trong nón phễu
    st.rong = rong; drawElodea(api, rong);

    // phễu thủy tinh (SGK Sinh học 11, Bài 5): lúc đầu để ở khay; đặt rong vào cốc trước rồi mới úp phễu lên. Gốc toạ độ ở giữa thân phễu.
    st.funnel = api.g(L, FX0, FY - 81);
    el('path', { d: 'M-63 81 L-10 -9 L-10 -81 L10 -81 L10 -9 L63 81 Z', fill: 'rgba(225,240,250,.35)', stroke: '#8FBBD8', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, st.funnel);
    el('line', { x1: -6, y1: -75, x2: -6, y2: -12, stroke: 'rgba(255,255,255,.7)', 'stroke-width': 2 }, st.funnel);
    st.funnelLbl = api.text(st.funnel, 0, -92, 'Phễu', 14, '#6C88A3', 700);

    // ống nghiệm đầy nước trong giá: miệng hướng lên, đáy tròn ở dưới. Khi dùng mới bịt miệng, úp ngược lên cuống phễu.
    // Hình ống vẽ sẵn ở tư thế úp (miệng ở gốc toạ độ, đáy tròn phía trên); trong giá thì xoay 180° để miệng hướng lên.
    const rack = api.g(L, RX, 0);
    el('rect', { x: -40, y: FY - 34, width: 80, height: 34, rx: 6, fill: '#C99A6B' }, rack);
    st.tubeLbl = api.text(rack, 0, TUBE_RACK - 12, 'Ống nghiệm', 14, '#6C88A3', 700);
    const tube = api.g(L, RX, TUBE_RACK);
    el('path', { d: `M-16 -2 L-16 ${-(TL - 18)} A16 16 0 0 1 16 ${-(TL - 18)} L16 -2 Z`, fill: 'rgba(150,210,245,.55)' }, tube); // nước đầy ống
    el('path', { d: `M-18 0 L-18 ${-(TL - 18)} A18 18 0 0 1 18 ${-(TL - 18)} L18 0`, fill: 'none', stroke: '#8FBBD8', 'stroke-width': 4 }, tube);
    el('rect', { x: -11, y: -(TL - 14), width: 5, height: TL - 40, rx: 2.5, fill: 'rgba(255,255,255,.7)' }, tube);
    st.gas = el('rect', { x: -14, y: -(TL - 5), width: 28, height: 0, rx: 11, fill: 'rgba(255,255,255,.95)' }, tube);
    tube._extra = ' rotate(180)'; api.place(tube);
    st.tube = tube;

    // ===== Bàn thí nghiệm vẽ đúng tỉ lệ: 1 cm = 6 đơn vị, vạch 0 của thước nằm ngay dưới cành rong =====
    const bench = api.g(L, 0, 0);
    el('rect', { x: PX - 10, y: 466, width: 100 * U + 20, height: 24, rx: 6, fill: '#FFF3C9', stroke: '#E2C779', 'stroke-width': 2 }, bench);
    for (let cm = 0; cm <= 100; cm += 5) {
      const x = LX(cm);
      el('line', { x1: x, y1: 466, x2: x, y2: cm % 10 ? 471 : 475, stroke: '#8A6D1E', 'stroke-width': cm % 10 ? 1.5 : 2 }, bench);
      if (cm % 10 === 0) api.text(bench, x, 487, cm + '', 11, '#8A6D1E', 700);
    }
    api.text(bench, LX(100) + 24, 484, 'cm', 12, '#8A6D1E', 700);
    api.text(bench, LX(50), 507, 'Khoảng cách từ cành rong (vạch 0) tới bóng đèn · bàn thí nghiệm vẽ đúng tỉ lệ', 11, '#8A6D1E', 700);

    // chùm sáng trên bàn (vẽ trước cốc và bình chắn nhiệt)
    st.lightB = el('polygon', { points: '', fill: '#FFE680', opacity: 0 }, L);

    // cốc thí nghiệm nhỏ, đúng tỉ lệ: cốc 8,5 × 12 cm, phễu rộng 7 cm, ống nghiệm 2 × 11 cm
    const mini = api.g(L, PX, 0);
    el('rect', { x: -24, y: TABLE - 63, width: 48, height: 62, rx: 3, fill: 'rgba(150,210,245,.6)' }, mini);
    el('path', { d: `M-25.5 ${TABLE - 72} L-25.5 ${TABLE} L25.5 ${TABLE} L25.5 ${TABLE - 72}`, fill: 'none', stroke: '#9CC7E3', 'stroke-width': 2, 'stroke-linejoin': 'round' }, mini);
    st.mRong = el('path', { d: `M0 ${TABLE - 3} L0 ${TABLE - 28}`, stroke: '#2E9E5B', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, mini);
    st.mFunnel = el('path', { d: `M-21 ${TABLE - 2} L-3.3 ${TABLE - 32} L-3.3 ${TABLE - 56} L3.3 ${TABLE - 56} L3.3 ${TABLE - 32} L21 ${TABLE - 2} Z`, fill: 'rgba(225,240,250,.35)', stroke: '#8FBBD8', 'stroke-width': 1.5, 'stroke-linejoin': 'round', opacity: 0 }, mini);
    st.mTube = el('path', { d: `M-6 ${TABLE - 32} L-6 ${TABLE - 92} A6 6 0 0 1 6 ${TABLE - 92} L6 ${TABLE - 32}`, fill: 'rgba(150,210,245,.5)', stroke: '#8FBBD8', 'stroke-width': 1.5, opacity: 0 }, mini);

    // bình nước chắn nhiệt dày 4 cm, đặt cách cành rong 5–9 cm: hấp thụ bớt tia nhiệt để nước trong cốc không nóng lên
    const shield = api.g(L, PX + 7 * U, 0);
    el('rect', { x: -12, y: TABLE - 78, width: 24, height: 78, rx: 4, fill: 'rgba(150,210,245,.5)', stroke: '#9CC7E3', 'stroke-width': 2 }, shield);
    el('rect', { x: -8, y: TABLE - 72, width: 3, height: 62, rx: 1.5, fill: 'rgba(255,255,255,.6)' }, shield);
    api.text(shield, 9, TABLE - 84, 'Chắn nhiệt', 10, '#6C88A3', 700);

    // đèn: gốc toạ độ ở mặt trước bóng đèn. Chao đèn sâu 7 cm, miệng cao 8 cm; tâm bóng cao 6 cm so với mặt bàn.
    const lamp = api.g(L, LX(st.d), 0);
    el('path', { d: `M4 ${TABLE - 60} L44 ${TABLE - 48} L44 ${TABLE - 24} L4 ${TABLE - 12} Z`, fill: '#2F80C0' }, lamp);
    st.bulb = el('ellipse', { cx: 5, cy: TABLE - 36, rx: 5, ry: 22, fill: '#DDD' }, lamp);
    el('rect', { x: 34, y: TABLE - 26, width: 5, height: 22, fill: '#6B7B8B' }, lamp);
    el('rect', { x: 16, y: TABLE - 6, width: 42, height: 6, rx: 3, fill: '#4A5A6A' }, lamp);
    api.text(lamp, 27, TABLE - 32, 'Đèn', 11, '#fff', 800);
    const sw = api.g(lamp, 35, TABLE - 80);
    el('circle', { cx: 0, cy: 0, r: 12, fill: '#E5534B', stroke: '#fff', 'stroke-width': 3 }, sw);
    api.text(sw, 0, 5, '⏻', 13, '#fff', 800);
    st.lamp = lamp; st.sw = sw;
  }

  function updateLight() {
    const lx = st.lamp._x, k = 0.2 + 0.7 * (10 / st.d); // độ đậm chỉ phụ thuộc khoảng cách đèn
    st.lightB.setAttribute('points', `${lx},${TABLE - 56} ${lx},${TABLE - 16} ${PX + 25},${TABLE - 3} ${PX + 25},${TABLE - 70}`);
    st.lightB.setAttribute('opacity', st.lampOn ? k * 0.6 : 0);
    st.lightZ.setAttribute('opacity', st.lampOn ? k : 0);
    st.lightLbl.setAttribute('opacity', st.lampOn ? 1 : 0);
    st.bulb.setAttribute('fill', st.lampOn ? '#FFE680' : '#DDD');
  }

  // Bảng bên phải: mỗi hàng là một giá trị của yếu tố khảo sát, ba lần đo và trung bình
  function sideCards(api) {
    const side = api.side, F = FACT[st.f];
    if (!st.tableCard) { st.tableCard = document.createElement('div'); st.tableCard.className = 'data-card'; side.appendChild(st.tableCard); }
    const all = st.sets.concat(st.cur && st.cur.reps.length ? [st.cur] : []);
    const cell = (s, i) => !s.reps[i] ? '' : s.auto ? s.reps[i].real : `${s.reps[i].real}<small style="opacity:.6;font-size:11px"> (em ${s.reps[i].em})</small>`;
    const rows = all.map(s => `<tr><td>${F.fmt(s.v)}</td><td>${cell(s, 0)}</td><td>${cell(s, 1)}</td><td>${cell(s, 2)}</td><td>${s.mean === undefined ? '' : '<b>' + s.mean + '</b>'}</td></tr>`).join('') || '<tr><td colspan="5">Chưa có số liệu</td></tr>';
    st.tableCard.innerHTML = `<table><tr><th>${F.short}</th><th>Lần 1</th><th>Lần 2</th><th>Lần 3</th><th>TB</th></tr>${rows}</table>`;
  }
  // Thẻ thanh trượt có bề rộng cố định; nếu thẻ có thể hiện cảnh báo thì luôn chừa sẵn hai dòng cho nó.
  // Nhờ vậy chữ cảnh báo hiện hay ẩn không làm thẻ co giãn, thanh trượt không nhảy khỏi tay khi đang kéo.
  function steady(ctl, reserve) {
    ctl.card.style.width = 'min(300px, 46vw)'; ctl.card.style.boxSizing = 'border-box';
    if (reserve) { const w = ctl.card.querySelector('.warn-line'); w.style.display = 'block'; w.style.minHeight = '36px'; w.style.lineHeight = '18px'; }
    return ctl;
  }
  const tWarn = v => v >= 45 ? 'Quá nóng: enzyme bị biến tính, rong ngừng quang hợp' : v <= 0 ? 'Nước 0 °C: quang hợp gần như dừng' : v < 5 ? 'Nước lạnh: enzyme hoạt động chậm, quang hợp yếu hẳn' : '';

  const steps = [
    {
      label: 'Chuẩn bị 1/4', text: 'Đặt cành rong vào cốc nước, đầu cắt vát hướng lên', hint: 'Giữ cành rong đang sáng, kéo thả vào giữa cốc nước trong khung phóng to',
      enter(api) {
        api.setOn(st.rong, true);
        api.draggable(st.rong, { target: { x: BX, y: FY - 8, r: 110 }, onDrop: () => { st.mRong.setAttribute('opacity', 1); st.jar.setAttribute('opacity', 0); api.done(); } }); // lấy rong ra thì cất lọ đi
      }
    },
    {
      label: 'Chuẩn bị 2/4', text: 'Úp phễu thủy tinh trùm lên cành rong, cuống phễu hướng lên', hint: 'Kéo phễu đang sáng vào cốc, úp trùm lên cành rong',
      enter(api) {
        api.setOn(st.funnel, true);
        api.draggable(st.funnel, {
          target: { x: BX, y: FUN_Y, r: 120 }, onDrop: () => {
            st.funnelLbl.remove(); st.mFunnel.setAttribute('opacity', 1);
            api.done();
          }
        });
      }
    },
    {
      label: 'Chuẩn bị 3/4', text: 'Bịt miệng ống nghiệm đầy nước, úp ngược vào cốc rồi trùm lên cuống phễu', hint: 'Kéo ống nghiệm đang sáng vào cốc, trùm lên cuống phễu. Ống phải đầy nước, không lọt bọt khí',
      enter(api) {
        api.setOn(st.tube, true);
        api.draggable(st.tube, { target: { x: BX, y: TUBE_ON, r: 150 }, onDrop: () => { st.tube._extra = ''; api.place(st.tube); st.tubeLbl.setAttribute('opacity', 0); st.mTube.setAttribute('opacity', 1); api.done(); } });
      }
    },
    {
      label: 'Chuẩn bị 4/4', text: 'Bật đèn', hint: 'Chạm vào nút đỏ phía trên đèn, ở bàn thí nghiệm bên dưới',
      enter(api) {
        api.setOn(st.sw, true);
        api.tapable(st.sw, () => { st.lampOn = true; NL.audio.play('hum'); updateLight(); api.done(); });
      }
    },
    {
      label: 'Lập kế hoạch', text: 'Em chọn yếu tố muốn khảo sát. Hai yếu tố còn lại em tự chọn giá trị rồi giữ nguyên suốt thí nghiệm', hint: 'Chọn yếu tố khảo sát rồi kéo ba thanh trượt: thanh viền xanh là giá trị đầu tiên của yếu tố sẽ thay đổi, hai thanh "Giữ nguyên" sẽ bị khoá sau bước này',
      enter(api) {
        // Học sinh là người làm thí nghiệm: tự chọn yếu tố thay đổi và tự đặt giá trị cho hai yếu tố giữ nguyên.
        // Sau bước này hai giá trị giữ nguyên bị khoá, không đổi được nữa cho tới khi làm lại bài.
        const clear = () => { (st.fixCtls || []).forEach(c => c.remove()); st.fixCtls = []; };
        const draw = () => {
          clear();
          // Luôn hiện đủ ba thanh trượt: yếu tố khảo sát (em chọn giá trị đầu tiên) và hai yếu tố giữ nguyên.
          st.fixCtls = KEYS.map(k => {
            const F = FACT[k], vary = k === st.f;
            const c = steady(api.slider({
              label: vary ? `Thay đổi: ${F.low}` : `Giữ nguyên: ${F.low}`, min: F.min, max: F.max, step: F.step, value: st[k], unit: F.unit, onInput(v, ctl) {
                st[k] = v;
                if (k === 'd') api.tween(st.lamp, LX(v), 0, 60, updateLight); else updateLight();
                if (k === 'C') ctl.warn(v === 0 && k !== st.f ? 'Không có NaHCO₃: rong thiếu CO₂, mọi lần đo sẽ không có bọt' : '');
                if (k === 'T') {
                  ctl.warn(v >= 45 && k !== st.f ? 'Quá nóng: rong ngừng quang hợp, mọi lần đo sẽ không có bọt' : tWarn(v));
                  if (v >= 45 && !st.tWarned) { st.tWarned = true; api.card({ kicker: '⚠️ Cảnh báo khoa học', text: 'Từ 45 °C trở lên, enzyme tham gia quang hợp bị biến tính nên rong không thải O₂ nữa.' }); }
                }
              }
            }), k !== 'd');
            if (vary) c.card.style.outline = '3px solid #5BB4EA';
            return c;
          });
        };
        st.pick = api.choices({
          label: 'Yếu tố khảo sát (sẽ thay đổi)', value: st.f, onPick(v) { st.f = v; draw(); },
          items: [{ t: '💡 Khoảng cách đèn', v: 'd' }, { t: '🌡 Nhiệt độ nước', v: 'T' }, { t: '🫧 NaHCO₃ (nguồn CO₂)', v: 'C' }]
        });
        draw();
        api.done('Chọn xong ➜');
      },
      onNext(api) {
        st.pick.remove(); st.pick = null; (st.fixCtls || []).forEach(c => c.remove()); st.fixCtls = [];
        const P = PRED[st.f];
        api.ask({ predict: true, q: P.q, options: P.options.map(t => ({ t })) }, () => api.goto(S_SET));
      }
    },
    {
      label: () => `Giá trị ${st.sets.length + 1}`,
      get text() { return `Chọn giá trị thứ ${st.sets.length + 1} của ${FACT[st.f].low}. Mỗi giá trị sẽ được đo ${REPS} lần rồi lấy trung bình`; },
      hint: 'Kéo thanh trượt ở bên phải. Chọn các giá trị cách xa nhau để dễ thấy quy luật',
      enter(api) {
        sideCards(api);
        // Lần đo trước nước từ 45 °C trở lên: enzyme đã biến tính, phải thay cành rong mới rồi mới đo tiếp
        if (st.cooked) {
          const hot = st.cooked; st.cooked = 0; st.T = 25; // cành mới, nước mới ở 25 °C
          api.card({ kicker: '🥵 Cành rong đã hỏng vì nóng', text: `Giá trị vừa đo có nước nóng ${hot} °C. Enzyme đã biến tính thì thường không hồi phục khi nước nguội lại, nên cành rong này không dùng tiếp được.`, sub: 'Em được phát một cành rong mới, cốc được thay nước 25 °C để đo tiếp.', btn: 'Thay cành rong mới ➜' });
        }
        const F = FACT[st.f];
        const check = () => {
          const dup = st.sets.some(s => s.v === st[st.f]);
          st.ctls[0].warn(dup ? `Giá trị này em đã đo đủ ${REPS} lần. Kéo sang giá trị khác nhé` : st.f === 'T' ? tWarn(st.T) : '');
          if (dup) api.hideNext(); else api.done(`Đo ${REPS} lần ➜`);
        };
        const done = st.sets.map(x => F.fmt(x.v)).join(', ');
        const fixed = api.panel(`<div>Giữ nguyên (em đã chọn)</div><div style="font-size:14px;font-weight:700;color:#6C88A3">${fixedTxt()}</div>` + (done ? `<div style="font-size:14px;font-weight:700;color:#6C88A3">Đã đo: ${done}</div>` : ''));
        fixed.style.width = 'min(300px, 46vw)'; fixed.style.boxSizing = 'border-box';
        st.ctls = null;
        const ctls = [
          steady(api.slider({
            label: F.name, min: F.min, max: F.max, step: F.step, value: st[st.f], unit: F.unit, onInput(v) {
              st[st.f] = v;
              if (st.f === 'd') api.tween(st.lamp, LX(v), 0, 60, updateLight); else updateLight();
              if (st.f === 'T' && v >= 45 && !st.tWarned) { st.tWarned = true; api.card({ kicker: '⚠️ Cảnh báo khoa học', text: 'Từ 45 °C trở lên, enzyme tham gia quang hợp bị biến tính nên rong không thải O₂ nữa.' }); }
              st.ctls && check();
            }
          }), true),
          { remove() { fixed.remove(); } },
          api.choices({ label: 'Cách đếm', items: [{ t: '🤖 Máy đếm', v: true }, { t: '👆 Tự đếm (thử thách)', v: false }], value: st.auto, onPick(v) { st.auto = v; } }),
          api.choices({ label: 'Tốc độ khi máy đếm', items: [{ t: 'Bình thường', v: 1 }, { t: '⏩ Nhanh gấp 3', v: 3 }], value: st.speed, onPick(v) { st.speed = v; } })
        ];
        ctls[0].card.parentNode.insertBefore(ctls[0].card, fixed); // thanh trượt nằm trên dòng "Giữ nguyên"
        st.ctls = ctls; check();
      },
      onNext(api) {
        (st.ctls || []).forEach(c => c.remove()); st.ctls = null;
        st.cur = { v: st[st.f], d: st.d, T: st.T, C: st.C, auto: st.auto, reps: [] };
        api.goto(S_COUNT);
      }
    },
    {
      label: () => `Giá trị ${st.sets.length + 1} · lần đo ${st.cur.reps.length + 1}/${REPS}`,
      get text() { return (st.auto ? 'Máy đang đếm bọt khí trong 15 giây' : 'Chạm vào từng bọt khí để đếm!') + `. Đo ${REPS} lần liên tiếp ở ${FACT[st.f].fmt(st.cur.v)}`; },
      get hint() { return (st.auto ? 'Quan sát bọt khí nổi lên trong khung phóng to. ' : 'Mỗi bọt khí nổi lên trong ống, chạm vào là được tính. Hết 15 giây thì dừng. ') + METHOD; },
      enter(api) { runCount(api); }
    },
    {
      label: () => `Giá trị ${st.sets.length}`,
      text: '', hint: 'Bấm nút ở góc dưới để đi tiếp',
      enter(api) {
        sideCards(api);
        const n = st.sets.length, s = st.sets[n - 1], F = FACT[st.f], need = MIN_SETS - n;
        document.getElementById('stepText').textContent = `Ở ${F.fmt(s.v)}: ba lần đo được ${s.reps.map(r => r.real).join(', ')} bọt, trung bình ${s.mean} bọt. `
          + (need > 0 ? `Đo thêm ${need} giá trị khác nữa để thấy quy luật` : n < MAX_SETS ? 'Em có thể đo thêm giá trị (nên có khoảng 4 giá trị) hoặc sang bước thử khí' : `Đã đo ${MAX_SETS} giá trị`);
        if (need <= 0 && n < MAX_SETS) st.moreCtl = api.choices({
          label: 'Muốn thấy quy luật rõ hơn?', items: [{ t: '➕ Đo thêm một giá trị', v: 'more' }],
          onPick() { st.moreCtl.remove(); st.moreCtl = null; api.goto(S_SET); }
        });
        api.done(need > 0 ? 'Chọn giá trị khác ➜' : 'Thử khí trong ống ➜', true); // chờ em đọc trung bình rồi tự bấm
      },
      onNext(api) { if (st.moreCtl) { st.moreCtl.remove(); st.moreCtl = null; } api.goto(st.sets.length < MIN_SETS ? S_SET : S_GAS); }
    },
    {
      label: 'Thử khí', text: 'Khí thu được trong ống nghiệm là gì?', hint: 'Chạm vào que đóm đang sáng để đưa đầu tàn đỏ vào miệng ống nghiệm',
      enter(api) {
        const L = api.svg, el = api.el, best = Math.max(0, ...st.sets.map(s => Math.max(...s.reps.map(r => r.real))));
        // Mọi lần đo rong gần như không tạo bọt (nhiều nhất 1 bọt): không thu được khí, không thử que đóm được
        if (best <= 1) {
          api.card({
            kicker: '🫧 Chưa có khí để thử', text: 'Trong các lần đo của em, cành rong gần như không tạo bọt nên ống nghiệm không thu được khí để thử bằng que đóm.',
            sub: 'Muốn thử khí, phải để rong quang hợp ở điều kiện thuận lợi đủ lâu để khí đẩy nước khỏi phần trên của ống nghiệm.', btn: 'Xem đồ thị ➜'
          }, () => api.goto(S_CHART));
          return;
        }
        // Các lần đếm 15 giây chỉ thu được rất ít khí: phải để bộ thí nghiệm dưới đèn lâu hơn nhiều (ở đây tua nhanh)
        api.say('Các lần đếm 15 giây chỉ thu được rất ít khí. Để đủ khí thử, phải để rong quang hợp dưới đèn lâu hơn nhiều (ở đây tua nhanh)');
        const h0 = st.gasH || 0; let t = 0;
        api.loop(dt => {
          t += dt; const k = Math.min(1, t / 1.6);
          st.gasH = h0 + (80 - h0) * k; st.gas.setAttribute('height', st.gasH);
          if (k < 1) return;
          api.wait(0.9, () => {
            api.say('Bịt miệng ống dưới nước, nhấc ống ra, lật miệng ống lên trên rồi đưa đầu tàn đỏ của que đóm vào miệng ống');
            // ống trở về giá, miệng hướng lên: khí nằm sát miệng ống, nước ở dưới
            st.gas.setAttribute('y', -st.gasH); st.tube._extra = ' rotate(180)'; api.tween(st.tube, RX, TUBE_RACK, 700);
            st.mTube.setAttribute('opacity', 0);
            const q = api.g(L, FX0, FY - 30);
            el('rect', { x: -4, y: -140, width: 8, height: 140, rx: 3, fill: '#C99A6B' }, q); // thân que: tay cầm ở trên
            el('ellipse', { cx: 0, cy: 3, rx: 5, ry: 8, fill: '#E5534B' }, q);               // đầu tàn đỏ ở dưới, đưa vào trong miệng ống
            api.text(q, -12, -100, 'Que đóm còn tàn đỏ', 12, '#6C88A3', 700).setAttribute('text-anchor', 'end'); // nhãn nằm bên trái que, không bị thanh tiêu đề che
            api.setOn(q, true);
            api.tapable(q, () => {
              api.tween(q, RX, TUBE_RACK + 34, 500, () => {
                const fl = api.g(L, RX, TUBE_RACK + 36); // ngọn lửa bùng lên ở đầu tàn đỏ, bên trong miệng ống
                el('path', { d: 'M0 0 C -12 -16, -9 -36, 0 -48 C 9 -36, 12 -16, 0 0 Z', fill: '#F7A531' }, fl);
                el('path', { d: 'M0 -4 C -6 -14, -4 -26, 0 -32 C 4 -26, 6 -14, 0 -4 Z', fill: '#FFE37A' }, fl);
                NL.audio.play('success');
                api.card({
                  kicker: '🔥 Que đóm bùng cháy', text: 'Đầu tàn đỏ đưa vào miệng ống thì bùng cháy trở lại: khí trong ống giàu O₂ hơn không khí. O₂ là sản phẩm của quang hợp.',
                  sub: 'O₂ duy trì sự cháy. Khí thu được không phải O₂ tinh khiết, còn lẫn khí khác như N₂. Nếu chỉ là CO₂ thì que đóm sẽ tắt.', btn: 'Xem đồ thị ➜'
                }, () => { fl.remove(); q.remove(); api.goto(S_CHART); });
              });
            });
          });
          return false;
        });
      }
    },
    {
      label: 'Kết quả', get text() { return `Đồ thị số bọt khí theo ${FACT[st.f].low}`; },
      hint: 'Chấm nhạt là từng lần đo, đường xanh nối các giá trị trung bình',
      enter(api) {
        if (st.tableCard) st.tableCard.style.display = 'none'; // đồ thị và tệp Excel đã có đủ số liệu; ẩn bảng để không che chú thích
        api.showChart(result());
        api.done('Trả lời câu hỏi ➜', true); // chờ em xem đồ thị, tải tệp xong rồi tự bấm
      },
      onNext(api) { afterChart(api); }
    }
  ];

  // Một giá trị = 3 lần đếm liên tiếp; mỗi lần có sai số ngẫu nhiên riêng
  function runCount(api) {
    const cur = st.cur, j = cur.reps.length + 1, fast = st.auto ? st.speed : 1;
    document.getElementById('stepNo').textContent = `Giá trị ${st.sets.length + 1} · lần đo ${j}/${REPS}`;
    const card = document.createElement('div'); card.className = 'slider-card';
    card.innerHTML = `<div>⏱ Lần đo ${j}/${REPS}: còn <span id="tVal">${DUR}</span> giây${fast > 1 ? ' ⏩' : ''}</div><div class="big-num">${st.auto ? 'Máy đếm' : 'Em đếm'}: <span id="cVal">0</span></div><div style="font-size:12px;line-height:1.35;opacity:.8;margin-top:6px">Thực tế: chờ 2 phút sau khi đổi điều kiện, mỗi lần đếm 1 phút. Ở đây rút gọn còn 15 giây.</div>`;
    api.side.prepend(card);
    const L = api.svg, nB = drawCount(rate());
    const times = []; for (let i = 0; i < nB; i++) times.push(DUR * (i + 0.15 + Math.random() * 0.7) / nB);
    let t = 0, kB = 0, em = 0, real = 0, last = performance.now(); st.gasH = st.gasH || 0;
    const bubbles = [], topY = TUBE_ON - TL + 8; // mặt trong của đáy ống (phía trên)
    const tick = now => {
      const dt = Math.min(0.05, (now - last) / 1000) * fast; last = now; t += dt;
      while (t < DUR && kB < times.length && t >= times[kB]) {
        kB++; real++;
        if (st.auto) { em++; card.querySelector('#cVal').textContent = em; }
        // bọt nhỏ hơn lòng cuống phễu (rộng khoảng 16); vùng chạm vẫn rộng để dễ bấm
        const gB = api.g(L, BX + (Math.random() * 4 - 2), TUBE_ON - 6);
        const r = 4 + Math.random() * 1.5;
        api.el('circle', { r: 30, fill: 'transparent' }, gB);
        api.el('circle', { r, fill: 'rgba(255,255,255,.85)', stroke: '#7FB9DC', 'stroke-width': 2 }, gB);
        api.el('circle', { r: r * 0.3, cx: -r * 0.3, cy: -r * 0.3, fill: '#fff' }, gB);
        gB.style.cursor = 'pointer';
        const b = { g: gB, vy: 70 + Math.random() * 30, wob: Math.random() * 6 };
        if (!st.auto) gB.addEventListener('pointerdown', e => {
          e.stopPropagation(); if (b.dead) return; b.dead = true; em++;
          NL.audio.play('bubble'); card.querySelector('#cVal').textContent = em;
          gB.style.transition = 'opacity .15s'; gB.style.opacity = 0; setTimeout(() => gB.remove(), 160);
        });
        bubbles.push(b);
      }
      bubbles.forEach(b => {
        if (b.dead && !b.g.parentNode) return;
        b.g._y -= b.vy * dt; b.g._x += Math.sin(t * 6 + b.wob) * 0.1; api.place(b.g);
        // mỗi bọt chỉ góp một lượng khí rất nhỏ: vài lần đếm 15 giây chưa thể thu được nhiều khí
        if (b.g._y < topY + st.gasH && !b.dead) { b.dead = true; b.g.remove(); st.gasH = Math.min(60, st.gasH + 0.15); st.gas.setAttribute('height', st.gasH); }
      });
      card.querySelector('#tVal').textContent = Math.max(0, Math.ceil(DUR - t));
      if (t < DUR + 2.6) { st.raf = requestAnimationFrame(tick); return; }
      bubbles.forEach(b => b.g.remove());
      cur.reps.push({ em, real });
      card.remove(); NL.audio.play('pop');
      NL.game.toast(st.auto ? `Lần ${j}: máy đếm được ${real} bọt` : `Lần ${j}: em đếm ${em} bọt, thực tế có ${real} bọt`);
      if (cur.reps.length < REPS) { sideCards(api); api.wait(0.8, () => runCount(api)); return; }
      cur.mean = Math.round(cur.reps.reduce((a, r) => a + r.real, 0) / REPS * 10) / 10; // trung bình cộng 3 lần, làm tròn 1 chữ số thập phân
      st.sets.push(cur); st.cur = null;
      if (cur.T >= 45 && st.f === 'T') st.cooked = cur.T; // chỉ thay cành rong khi nhiệt độ là yếu tố đang khảo sát; nếu em chọn giữ nguyên nước nóng thì mọi lần đo đều không có bọt
      api.goto(S_REC);
    };
    st.raf = requestAnimationFrame(tick);
  }

  // Quy luật đọc từ các giá trị trung bình, xếp theo giá trị của yếu tố khảo sát tăng dần
  function pattern() {
    const s = st.sets.slice().sort((a, b) => a.v - b.v), lo = s[0], hi = s[s.length - 1];
    const best = s.reduce((a, b) => b.mean > a.mean ? b : a, s[0]), diff = hi.mean - lo.mean;
    const mono = sign => s.every((x, i) => !i || sign * (x.mean - s[i - 1].mean) >= -0.5); // cho phép lệch nhỏ do sai số ngẫu nhiên
    return { s, lo, hi, best, flat: Math.abs(diff) <= 0.5, up: diff > 0.5, down: diff < -0.5, monoUp: mono(1), monoDown: mono(-1), peak: best !== lo && best !== hi && best.mean - Math.max(lo.mean, hi.mean) > 0.5 };
  }
  // Điều số liệu cho thấy, theo cách hỏi của câu dự đoán
  function observed(p) {
    if (st.f === 'd') return p.down ? 'Nhiều hơn' : p.up ? 'Ít hơn' : 'Không thay đổi'; // đèn gần = giá trị nhỏ
    if (st.f === 'T') return p.peak ? 'Tăng rồi lại giảm' : p.up ? 'Tăng mãi' : p.down ? 'Giảm dần' : 'Không thay đổi';
    return p.up ? 'Nhiều hơn' : p.down ? 'Ít hơn' : 'Không thay đổi';
  }
  // Kết luận viết từ chính số liệu em đo
  function findings() {
    const F = FACT[st.f], p = pattern();
    const data = p.s.map(x => `${F.fmt(x.v)}: ${x.mean}`).join('; ');
    let rule;
    if (st.f === 'd') rule = p.down && p.monoDown ? 'đèn càng gần thì số bọt càng nhiều' : p.down ? 'đèn gần nhất cho nhiều bọt hơn đèn xa nhất, nhưng các giá trị ở giữa chưa theo đúng thứ tự' : 'chưa thấy đèn gần cho nhiều bọt hơn';
    else if (st.f === 'T') rule = p.peak ? `số bọt nhiều nhất ở ${p.best.v} °C, ít hơn ở cả nước lạnh hơn và nước nóng hơn` : p.up ? `trong khoảng em đo (${p.lo.v}–${p.hi.v} °C), nước ấm hơn thì số bọt nhiều hơn` : p.down ? `trong khoảng em đo (${p.lo.v}–${p.hi.v} °C), nước nóng hơn thì số bọt ít hơn` : 'số bọt gần như không đổi trong khoảng em đo';
    else {
      // đường bão hoà: so độ dốc đoạn đầu với đoạn cuối để biết số liệu của em đã cho thấy "tăng chậm dần" chưa
      const n = p.s.length, k1 = (p.s[1].mean - p.lo.mean) / (p.s[1].v - p.lo.v), k2 = (p.hi.mean - p.s[n - 2].mean) / (p.hi.v - p.s[n - 2].v);
      rule = !p.up ? 'chưa thấy thêm NaHCO₃ cho nhiều bọt hơn' : 'có thêm NaHCO₃ thì số bọt nhiều hơn' + (n >= 3 && k2 < 0.5 * k1 ? ', nhưng càng thêm thì tăng càng chậm' : '');
    }
    return `Số bọt trung bình trong 15 giây (mỗi giá trị đo ${REPS} lần), giữ nguyên ${fixedTxt()}: ${data}. Quy luật từ số liệu: ${rule}. Giải thích: ${WHY[st.f]}`;
  }

  function result() {
    const F = FACT[st.f], manual = st.sets.some(s => !s.auto);
    const sorted = st.sets.slice().sort((a, b) => a.v - b.v);
    const head = ['STT', 'Khoảng cách đèn (cm)', 'Nhiệt độ (°C)', 'NaHCO₃ (%)', 'Thời gian mỗi lần (giây)', 'Lần 1', 'Lần 2', 'Lần 3', 'Trung bình', 'Cách đếm'].concat(manual ? ['Em đếm (3 lần)'] : []);
    const rows = st.sets.map((s, i) => [i + 1, s.d, s.T, s.C, DUR, s.reps[0].real, s.reps[1].real, s.reps[2].real, s.mean, s.auto ? 'Máy' : 'Tự đếm'].concat(manual ? [s.auto ? '' : s.reps.map(r => r.em).join('; ')] : []));
    return {
      title: 'Đếm bọt khí rong', param: `${F.name}; giữ nguyên ${fixedTxt()}`,
      table: { head, rows }, // STT là thứ tự đo thật
      chart: {
        type: 'line', xMax: F.xMax, xLabel: F.axis, yLabel: 'Số bọt / 15 giây',
        yMax: Math.max(...st.sets.flatMap(x => x.reps.map(r => r.real))) < 4 ? 4 : undefined, // gần như không có bọt: trục tung vẫn chia 0–4 cho dễ đọc
        series: [
          { name: 'Từng lần đo', color: '#9CC7E3', dots: true, points: sorted.flatMap(s => s.reps.map(r => [s.v, r.real])) },
          { name: 'Trung bình 3 lần', color: '#3FB37F', points: sorted.map(s => [s.v, s.mean]) }
        ]
      },
      conclusion: findings(),
      note: (st.f === 'd' ? 'Ánh sáng càng mạnh thì số bọt tăng càng chậm; tới điểm bão hoà ánh sáng thì quang hợp không tăng nữa (trong khoảng 10–100 cm của bài chưa tới điểm này). ' : '') + 'Các lần đo lặp cho số bọt lệch nhau một chút vì sai số ngẫu nhiên, nên phải lấy trung bình. ' + METHOD
    };
  }

  // Sau đồ thị: so với điều em đã đoán (dựa trên số liệu thật của em), rồi các câu kiểm tra.
  function afterChart(api) {
    const pred = api.prediction, P = PRED[st.f], F = FACT[st.f], p = pattern(), got = observed(p);
    const data = `Số liệu của em: trung bình ${p.lo.mean} bọt ở ${F.fmt(p.lo.v)}` + (st.f === 'T' && p.best !== p.lo && p.best !== p.hi ? `, ${p.best.mean} bọt ở ${F.fmt(p.best.v)}` : '') + ` và ${p.hi.mean} bọt ở ${F.fmt(p.hi.v)}.`;
    const text = (pred ? `Em đoán "${pred}". ` : '') + data + (pred && pred === got && got === P.right ? ' Đúng như em đoán! 🎯' : '');
    const sub = got === P.right ? {
      d: 'Đèn gần hơn thì ánh sáng mạnh hơn nên bọt khí nhiều hơn. Nhưng không tăng mãi: ánh sáng càng mạnh thì số bọt tăng càng chậm, tới điểm bão hoà ánh sáng thì gần như không tăng nữa.',
      T: 'Nước ấm lên thì enzyme hoạt động nhanh hơn nên bọt nhiều hơn; quá nóng thì enzyme bị biến tính nên bọt giảm rồi dừng hẳn.',
      C: 'NaHCO₃ cung cấp CO₂, nguyên liệu của quang hợp, nên có thêm NaHCO₃ thì bọt khí nhiều hơn. Nhưng không tăng mãi: khi CO₂ đã đủ thì thêm nữa số bọt gần như không tăng (bão hoà CO₂).'
    }[st.f] : {
      d: 'Theo lý thuyết, đèn gần hơn thì bọt khí nhiều hơn. Số liệu của em chưa cho thấy điều đó: xem lại nước có quá nóng, quá lạnh hoặc thiếu NaHCO₃ không, hoặc chọn các khoảng cách xa nhau hơn.',
      T: 'Theo lý thuyết, số bọt tăng khi nước ấm dần lên rồi giảm khi nước quá nóng. Muốn thấy cả hai phía, cần đo cả nước lạnh, nước ấm vừa và nước nóng trên 40 °C.',
      C: 'Theo lý thuyết, có thêm NaHCO₃ thì bọt khí nhiều hơn. Số liệu của em chưa cho thấy điều đó: hãy đo cả nước không có NaHCO₃ và nước có nhiều NaHCO₃.'
    }[st.f];
    const quiz = st.f === 'd' ? QUIZ.concat(api.bank(3)) : QUIZ.slice(1).concat(api.bank(4)); // câu "vì sao đèn gần…" chỉ hỏi khi em khảo sát ánh sáng
    api.card({ kicker: '🔁 So với điều em đoán', text, sub }, () => api.askAll(quiz, () => api.finish(result())));
  }
  const QUIZ = [
    {
      kicker: '❓ Vì sao?', q: 'Vì sao đèn càng gần thì bọt khí càng nhiều?',
      options: [
        { t: 'Ánh sáng mạnh hơn nên rong quang hợp mạnh hơn, thải nhiều O₂ hơn', ok: true },
        { t: 'Đèn làm nước nóng lên và sôi ra bọt', why: 'Nước trong cốc chỉ ấm lên chút ít, chưa thể sôi. Bọt khí này sinh ra từ lá rong.' },
        { t: 'Rong hô hấp mạnh hơn nên thải nhiều CO₂', why: 'Khí trong ống làm que đóm còn tàn đỏ bùng cháy. Khí nào giúp sự cháy?' }
      ],
      explain: 'Ánh sáng là nguồn năng lượng cho quang hợp. Sáng mạnh hơn thì quang hợp nhanh hơn, thải nhiều O₂ hơn (trong một giới hạn).'
    },
    {
      q: 'Khi quang hợp, cành rong thải khí gì vào các bọt khí nổi lên?',
      options: [{ t: 'Khí O₂', ok: true }, { t: 'Khí CO₂', why: 'CO₂ là khí cây lấy vào để quang hợp. Cây thải ra khí nào?' }, { t: 'Hơi nước', why: 'Hơi nước không tạo bọt trong nước lạnh. Nhớ lại sản phẩm khí của quang hợp nhé.' }],
      explain: 'Quang hợp lấy CO₂, thải ra O₂. Bọt khí giàu O₂ hơn không khí nhưng không phải O₂ tinh khiết: còn lẫn các khí khác như N₂.'
    }
  ];

  NL.lab.register('2A', { goal: 'Ánh sáng, nhiệt độ và lượng CO₂ (NaHCO₃) ảnh hưởng thế nào tới quang hợp của cành rong? Em chọn một yếu tố để khảo sát.', build, steps, cleanup() { if (st && st.raf) cancelAnimationFrame(st.raf); } });
})();
