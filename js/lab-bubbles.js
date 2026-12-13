// Thí nghiệm 2A: đếm bọt khí của cành rong theo khoảng cách đèn.
(function () {
  const BX = 440;                 // tâm cốc
  const RX = 300;                 // giá ống nghiệm
  let st;                          // trạng thái riêng của lần làm này

  // số bọt trong 15 giây: tăng theo cường độ sáng rồi chững lại (điểm bão hoà ánh sáng)
  // nhiệt độ: tối ưu khoảng 30 °C, từ 45 °C trở lên enzyme quang hợp bị biến tính (fT = 0)
  function fT(T) { if (T <= 0 || T >= 45) return 0; const x = T / 30; let f = x * Math.exp(1 - x); if (T > 35) f *= (45 - T) / 10; return f; }
  // NaHCO₃ cung cấp CO₂ cho quang hợp
  function gC(C) { return 0.15 + 0.85 * C / (C + 0.8); }
  function rate(d, T, C) {
    const I = Math.pow(10 / d, 2);
    return 40 * I / (I + 0.35) * fT(T === undefined ? st.T : T) * gC(C === undefined ? st.C : C);
  }
  // Vị trí vẽ đèn theo số trên thước. Hình vẽ KHÔNG theo tỉ lệ thật (cốc và bình chắn nhiệt chiếm chỗ),
  // được thu gọn để bóng đèn không đè lên bình chắn nhiệt (10 cm) và không chui xuống dưới các thẻ bên phải (100 cm).
  const LX = cm => 588 + cm * 2.2;
  const DUR = 15; // mỗi lần đếm 15 giây
  const TUBE_Y = 230; // ống nghiệm cắm trong giá, miệng hướng lên: miệng ống ở y = 230, đáy ở y = 430
  const MIN_RUNS = 3, MAX_RUNS = 6; // ít nhất 3 lần đo, được đo thêm tới 6 lần (kể cả đo lặp lại)
  // thứ tự các bước trong mảng steps
  const S_SET = 4, S_COUNT = 5, S_REC = 6, S_GAS = 7, S_CHART = 8;
  // Bài rút gọn thời gian. Quy trình thật (Practical Biology, Nuffield/RSB): chờ 2 phút sau khi đổi điều kiện, đếm 1 phút, đo lặp lại.
  const METHOD = 'Ngoài thực tế: sau khi đổi điều kiện, chờ khoảng 2 phút cho rong ổn định, đếm trong 1 phút và đo lặp lại để lấy trung bình. Ở đây rút gọn còn 15 giây.';
  const runLabel = n => n <= MIN_RUNS ? `Lần đo ${n}/${MIN_RUNS}` : `Lần đo ${n} (đo thêm)`;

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
    st = { d: 25, T: 25, C: 2, auto: true, rows: [], lampOn: false, bubbles: [], timer: null };
    // thước đo
    const ruler = api.g(L, 0, 0);
    el('rect', { x: LX(10) - 14, y: 470, width: LX(100) - LX(10) + 28, height: 26, rx: 6, fill: '#FFF3C9', stroke: '#E2C779', 'stroke-width': 2 }, ruler);
    for (let cm = 10; cm <= 100; cm += 5) {
      const x = LX(cm);
      el('line', { x1: x, y1: 470, x2: x, y2: cm % 10 ? 478 : 484, stroke: '#8A6D1E', 'stroke-width': 2 }, ruler);
      if (cm % 20 === 0 || cm === 10) api.text(ruler, x, 494, cm + '', 13, '#8A6D1E', 700);
    }
    api.text(ruler, (LX(10) + LX(100)) / 2, 512, 'Khoảng cách đèn (cm) · hình không theo tỉ lệ', 11, '#8A6D1E', 700);

    // ánh sáng (vẽ trước cốc)
    st.light = el('polygon', { points: '', fill: 'url(#lightGrad)', opacity: 0 }, L);
    const defs = el('defs', {}, L);
    const lg = el('linearGradient', { id: 'lightGrad', x1: '1', y1: '0', x2: '0', y2: '0' }, defs);
    el('stop', { offset: '0', 'stop-color': '#FFE680', 'stop-opacity': '.9' }, lg);
    el('stop', { offset: '1', 'stop-color': '#FFE680', 'stop-opacity': '0' }, lg);

    // cốc nước
    const bk = api.g(L, BX, 0);
    el('rect', { x: -75, y: 240, width: 150, height: 210, rx: 10, fill: 'rgba(150,210,245,.55)' }, bk);
    el('rect', { x: -78, y: 215, width: 156, height: 238, rx: 12, fill: 'none', stroke: '#9CC7E3', 'stroke-width': 5 }, bk);
    el('rect', { x: -60, y: 250, width: 10, height: 180, rx: 5, fill: 'rgba(255,255,255,.6)' }, bk);
    api.text(bk, 0, 525, 'Cốc nước có NaHCO₃', 15, '#6C88A3', 700);
    st.beaker = bk;
    // phễu thủy tinh (SGK Sinh học 11, Bài 5): lúc đầu để trên bàn; đặt cành rong vào cốc trước rồi mới úp phễu lên, sau đó úp ống nghiệm lên cuống phễu
    // gốc toạ độ của phễu ở giữa thân phễu (y = 350 khi đã úp trong cốc)
    st.funnel = api.g(L, 70, 364);
    el('path', { d: 'M-64 88 L-10 -18 L-10 -88 L10 -88 L10 -18 L64 88 Z', fill: 'rgba(225,240,250,.35)', stroke: '#8FBBD8', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, st.funnel);
    el('line', { x1: -6, y1: -82, x2: -6, y2: -20, stroke: 'rgba(255,255,255,.7)', 'stroke-width': 2 }, st.funnel);
    st.funnelLbl = api.text(st.funnel, 0, 161, 'Phễu', 15, '#6C88A3', 700);
    // bình nước chắn nhiệt giữa đèn và cốc: hấp thụ bớt tia nhiệt để nước trong cốc không nóng lên
    const shield = api.g(L, BX + 98, 0);
    el('rect', { x: -14, y: 246, width: 28, height: 204, rx: 8, fill: 'rgba(150,210,245,.5)', stroke: '#9CC7E3', 'stroke-width': 3 }, shield);
    el('rect', { x: -9, y: 232, width: 18, height: 16, rx: 3, fill: '#9CC7E3' }, shield);
    el('rect', { x: -9, y: 258, width: 4, height: 180, rx: 2, fill: 'rgba(255,255,255,.6)' }, shield);
    api.text(shield, 0, 205, 'Chắn nhiệt', 11, '#6C88A3', 700);

    // cành rong đuôi chó (Ceratophyllum demersum): thân mảnh, lá dạng sợi xẻ nhánh mọc vòng quanh đốt, ngọn xếp dày
    const jar = api.g(L, 185, 0);
    el('rect', { x: -40, y: 380, width: 80, height: 72, rx: 10, fill: 'rgba(150,210,245,.5)', stroke: '#9CC7E3', 'stroke-width': 4 }, jar);
    api.text(jar, 0, 525, 'Cành rong', 15, '#6C88A3', 700);
    const rong = api.g(L, 185, 445);
    st.rong = rong; drawElodea(api, rong);

    // ống nghiệm đầy nước trong giá: miệng ống hướng lên, đáy tròn ở dưới. Khi dùng mới bịt miệng, úp ngược lên cuống phễu.
    // Hình ống vẽ sẵn ở tư thế úp (miệng ở gốc toạ độ, đáy tròn phía trên); trong giá thì xoay 180° để miệng hướng lên.
    const rack = api.g(L, RX, 0);
    el('rect', { x: -40, y: 420, width: 80, height: 34, rx: 6, fill: '#C99A6B' }, rack);
    api.text(rack, 0, 525, 'Ống nghiệm', 15, '#6C88A3', 700);
    const tube = api.g(L, RX, TUBE_Y);
    el('path', { d: 'M-20 -2 L-20 -200 A20 20 0 0 1 20 -200 L20 -2 Z', fill: 'rgba(150,210,245,.55)' }, tube); // nước đầy ống
    el('path', { d: 'M-22 0 L-22 -200 A22 22 0 0 1 22 -200 L22 0', fill: 'none', stroke: '#8FBBD8', 'stroke-width': 4 }, tube);
    el('rect', { x: -14, y: -190, width: 6, height: 170, rx: 3, fill: 'rgba(255,255,255,.7)' }, tube);
    st.gas = el('rect', { x: -18, y: -210, width: 36, height: 0, rx: 14, fill: 'rgba(255,255,255,.95)' }, tube);
    tube._extra = ' rotate(180)'; api.place(tube);
    st.tube = tube;

    // đèn
    const lamp = api.g(L, LX(st.d), 0);
    el('rect', { x: -30, y: 440, width: 60, height: 14, rx: 7, fill: '#4A5A6A' }, lamp);
    el('rect', { x: -4, y: 250, width: 8, height: 192, fill: '#6B7B8B' }, lamp);
    el('path', { d: 'M4 236 L-46 216 L-46 300 L4 280 Z', fill: '#2F80C0' }, lamp);
    st.bulb = el('ellipse', { cx: -46, cy: 258, rx: 10, ry: 40, fill: '#DDD' }, lamp);
    const sw = api.g(lamp, 0, 0);
    el('circle', { cx: 0, cy: 425, r: 16, fill: '#E5534B', stroke: '#fff', 'stroke-width': 4 }, sw);
    api.text(sw, 0, 431, '⏻', 16, '#fff', 800);
    api.text(lamp, 0, 205, 'Đèn', 15, '#6C88A3', 700);
    st.lamp = lamp; st.sw = sw;
  }

  function updateLight() {
    const lx = st.lamp._x - 46;
    st.light.setAttribute('points', `${lx},218 ${lx},298 ${BX + 30},460 ${BX + 30},120`);
    // độ đậm của chùm sáng chỉ phụ thuộc đèn (khoảng cách), không phụ thuộc nhiệt độ hay NaHCO₃
    st.light.setAttribute('opacity', st.lampOn ? 0.2 + 0.7 * (10 / st.d) : 0);
    st.bulb.setAttribute('fill', st.lampOn ? '#FFE680' : '#DDD');
  }

  function sideCards(api) {
    const side = api.side;
    if (!st.tableCard) {
      st.tableCard = document.createElement('div'); st.tableCard.className = 'data-card';
      side.appendChild(st.tableCard);
    }
    // "Lần" là thứ tự đo thật. Cột "Em đếm" chỉ hiện khi có lần em tự đếm (máy đếm thì số đếm = số bọt thật).
    const manual = st.rows.some(r => !r.auto);
    const rows = st.rows.map(r => `<tr><td>${r.n}</td><td>${r.d} cm</td><td>${r.T} °C</td><td>${r.C}%</td><td>${r.real}</td>${manual ? `<td>${r.auto ? '–' : r.em}</td>` : ''}</tr>`).join('') || '<tr><td colspan="5">Chưa có số liệu</td></tr>';
    st.tableCard.innerHTML = `<table><tr><th>Lần</th><th>Đèn</th><th>T</th><th>NaHCO₃</th><th>Số bọt</th>${manual ? '<th>Em đếm</th>' : ''}</tr>${rows}</table>`;
  }

  const steps = [
    {
      label: 'Chuẩn bị 1/4', text: 'Đặt cành rong vào cốc nước, đầu cắt vát hướng lên', hint: 'Giữ cành rong đang sáng, kéo thả vào giữa cốc nước',
      enter(api) {
        sideCards(api);
        api.setOn(st.rong, true);
        api.draggable(st.rong, { target: { x: BX, y: 445, r: 110 }, onDrop: () => api.done() });
      }
    },
    {
      label: 'Chuẩn bị 2/4', text: 'Úp phễu thủy tinh trùm lên cành rong, cuống phễu hướng lên', hint: 'Kéo phễu đang sáng vào cốc, úp trùm lên cành rong',
      enter(api) {
        api.setOn(st.funnel, true);
        api.draggable(st.funnel, {
          target: { x: BX, y: 350, r: 120 }, onDrop: () => {
            st.funnelLbl.remove(); api.text(st.funnel, 46, -52, 'Phễu', 13, '#6C88A3', 700); // nhãn nằm trong cốc, bên phải cuống phễu, không chạm giá ống nghiệm
            api.done();
          }
        });
      }
    },
    {
      label: 'Chuẩn bị 3/4', text: 'Bịt miệng ống nghiệm đầy nước, úp ngược vào cốc rồi trùm lên cuống phễu', hint: 'Kéo ống nghiệm đang sáng vào cốc, trùm lên cuống phễu. Ống phải đầy nước, không lọt bọt khí',
      enter(api) {
        api.setOn(st.tube, true);
        api.draggable(st.tube, { target: { x: BX, y: 332, r: 150 }, onDrop: () => { st.tube._extra = ''; api.place(st.tube); api.done(); } });
      }
    },
    {
      label: 'Chuẩn bị 4/4', text: 'Bật đèn', hint: 'Chạm vào nút đỏ ở chân đèn',
      enter(api) {
        api.setOn(st.sw, true);
        api.tapable(st.sw, () => { st.lampOn = true; NL.audio.play('hum'); updateLight(); api.done(); });
      }
    },
    {
      label: () => runLabel(st.rows.length + 1),
      text: 'Chọn khoảng cách đèn, nhiệt độ và lượng NaHCO₃', hint: 'Mỗi lần đo chỉ đổi một yếu tố để so sánh, ví dụ chỉ đổi khoảng cách đèn',
      enter(api) {
        // Lần đo trước nước từ 45 °C trở lên: enzyme đã biến tính, phải thay cành rong mới rồi mới đo tiếp
        if (st.cooked) {
          const hot = st.cooked; st.cooked = 0; st.T = 25; // cành mới, nước mới ở 25 °C
          api.card({ kicker: '🥵 Cành rong đã hỏng vì nóng', text: `Lần đo vừa rồi nước nóng ${hot} °C. Enzyme đã biến tính thì thường không hồi phục khi nước nguội lại, nên cành rong này không dùng tiếp được.`, sub: 'Em được phát một cành rong mới, cốc được thay nước 25 °C để đo tiếp.', btn: 'Thay cành rong mới ➜' });
        }
        if (!st.rows.length && !api.prediction) api.ask({
          predict: true, q: 'Đèn càng gần cốc nước thì bọt khí sẽ…?',
          options: [{ t: 'Nhiều hơn' }, { t: 'Ít hơn' }, { t: 'Không thay đổi' }]
        });
        const check = () => {
          // Cho phép đo lặp lại cùng điều kiện: số bọt mỗi lần dao động nhẹ, đo lặp để thấy sai số ngẫu nhiên
          const dup = st.rows.some(x => x.d === st.d && x.T === st.T && x.C === st.C);
          st.ctls[0].warn(dup ? 'Điều kiện này em đã đo rồi. Đo lặp lại cũng được: so các lần để thấy sai số ngẫu nhiên' : '');
          api.done('Bắt đầu đếm ➜');
        };
        st.ctls = [
          api.slider({ label: 'Khoảng cách đèn', min: 10, max: 100, value: st.d, unit: 'cm', onInput(v) { st.d = v; api.tween(st.lamp, LX(v), 0, 60, updateLight); st.ctls && check(); } }),
          api.slider({
            label: 'Nhiệt độ nước', min: 0, max: 60, value: st.T, unit: '°C', onInput(v, c) {
              st.T = v; updateLight();
              c.warn(v >= 45 ? 'Quá nóng: enzyme bị biến tính, rong ngừng quang hợp' : v <= 0 ? 'Nước 0 °C: quang hợp gần như dừng' : v < 5 ? 'Nước lạnh: enzyme hoạt động chậm, quang hợp yếu hẳn' : '');
              if (v >= 45 && !st.tWarned) { st.tWarned = true; api.card({ kicker: '⚠️ Cảnh báo khoa học', text: 'Từ 45 °C trở lên, enzyme tham gia quang hợp bị biến tính nên rong không thải O₂ nữa.' }); }
              st.ctls && check();
            }
          }),
          api.slider({ label: 'NaHCO₃ (nguồn CO₂)', min: 0, max: 5, step: 0.5, value: st.C, unit: '%', onInput(v) { st.C = v; updateLight(); st.ctls && check(); } }),
          api.choices({ label: 'Cách đếm', items: [{ t: '🤖 Máy đếm', v: true }, { t: '👆 Tự đếm (thử thách)', v: false }], value: st.auto, onPick(v) { st.auto = v; } })
        ];
        check();
      },
      onNext(api) { (st.ctls || []).forEach(c => c.remove()); st.ctls = null; api.goto(S_COUNT); }
    },
    {
      label: () => runLabel(st.rows.length + 1),
      get text() { return st.auto ? 'Máy đang đếm bọt khí trong 15 giây' : 'Chạm vào từng bọt khí để đếm!'; }, get hint() { return (st.auto ? 'Quan sát bọt khí nổi lên. ' : 'Mỗi bọt khí nổi lên trong ống, chạm vào là được tính. Hết 15 giây thì dừng. ') + METHOD; },
      enter(api) { runCount(api); }
    },
    {
      label: () => runLabel(st.rows.length),
      text: '', hint: 'Bấm nút ở góc dưới để đi tiếp',
      enter(api) {
        sideCards(api);
        const n = st.rows.length, need = MIN_RUNS - n;
        document.getElementById('stepText').textContent = need > 0 ? `Đã ghi vào bảng. Đo thêm ${need} lần nữa, mỗi lần chỉ đổi một yếu tố`
          : n < MAX_RUNS ? `Đủ ${MIN_RUNS} lần đo rồi! Em có thể đo thêm (tối đa ${MAX_RUNS} lần) để thử yếu tố khác hoặc đo lặp lại`
            : `Đã đo ${MAX_RUNS} lần`;
        if (need <= 0 && n < MAX_RUNS) st.moreCtl = api.choices({
          label: 'Muốn có thêm số liệu?', items: [{ t: '➕ Đo thêm một lần', v: 'more' }],
          onPick() { st.moreCtl.remove(); st.moreCtl = null; api.goto(S_SET); }
        });
        api.done(need > 0 ? 'Đo lần nữa ➜' : 'Thử khí trong ống ➜');
      },
      onNext(api) { if (st.moreCtl) { st.moreCtl.remove(); st.moreCtl = null; } api.goto(st.rows.length < MIN_RUNS ? S_SET : S_GAS); }
    },
    {
      label: 'Thử khí', text: 'Khí thu được trong ống nghiệm là gì?', hint: 'Chạm vào que đóm đang sáng để đưa đầu tàn đỏ vào miệng ống nghiệm',
      enter(api) {
        const L = api.svg, el = api.el, best = Math.max(0, ...st.rows.map(r => r.real));
        // Cả mấy lần đo rong gần như không tạo bọt (nhiều nhất 1 bọt): không thu được khí, không thử que đóm được
        if (best <= 1) {
          api.card({
            kicker: '🫧 Chưa có khí để thử', text: 'Trong các lần đo của em, cành rong gần như không tạo bọt nên ống nghiệm không thu được khí để thử bằng que đóm.',
            sub: 'Muốn thử khí, phải để rong quang hợp ở điều kiện thuận lợi đủ lâu để khí đẩy nước khỏi phần trên của ống nghiệm.', btn: 'Xem biểu đồ ➜'
          }, () => api.goto(S_CHART));
          return;
        }
        // Vài lần đếm 15 giây chỉ thu được rất ít khí: phải để bộ thí nghiệm dưới đèn lâu hơn nhiều (ở đây tua nhanh)
        api.say('Vài lần đếm 15 giây chỉ thu được rất ít khí. Để đủ khí thử, phải để rong quang hợp dưới đèn lâu hơn nhiều (ở đây tua nhanh)');
        const h0 = st.gasH || 0; let t = 0;
        api.loop(dt => {
          t += dt; const k = Math.min(1, t / 1.6);
          st.gasH = h0 + (90 - h0) * k; st.gas.setAttribute('height', st.gasH);
          if (k < 1) return;
          api.wait(0.9, () => {
            api.say('Bịt miệng ống dưới nước, nhấc ống ra, lật miệng ống lên trên rồi đưa đầu tàn đỏ của que đóm vào miệng ống');
            // ống trở về giá, miệng hướng lên: khí nằm sát miệng ống, nước ở dưới
            st.gas.setAttribute('y', -st.gasH); st.tube._extra = ' rotate(180)'; api.tween(st.tube, RX, TUBE_Y, 700);
            const q = api.g(L, RX - 95, 330);
            el('rect', { x: -4, y: -140, width: 8, height: 140, rx: 3, fill: '#C99A6B' }, q); // thân que: tay cầm ở trên
            el('ellipse', { cx: 0, cy: 3, rx: 5, ry: 8, fill: '#E5534B' }, q);               // đầu tàn đỏ ở dưới, đưa vào trong miệng ống
            api.text(q, 0, -150, 'Que đóm còn tàn đỏ', 12, '#6C88A3', 700);
            api.setOn(q, true);
            api.tapable(q, () => {
              api.tween(q, RX, TUBE_Y + 34, 500, () => {
                const fl = api.g(L, RX, TUBE_Y + 36); // ngọn lửa bùng lên ở đầu tàn đỏ, bên trong miệng ống
                el('path', { d: 'M0 0 C -14 -16, -10 -36, 0 -48 C 10 -36, 14 -16, 0 0 Z', fill: '#F7A531' }, fl);
                el('path', { d: 'M0 -4 C -7 -14, -5 -26, 0 -32 C 5 -26, 7 -14, 0 -4 Z', fill: '#FFE37A' }, fl);
                NL.audio.play('success');
                api.card({
                  kicker: '🔥 Que đóm bùng cháy', text: 'Đầu tàn đỏ đưa vào miệng ống thì bùng cháy trở lại: khí trong ống giàu O₂ hơn không khí. O₂ là sản phẩm của quang hợp.',
                  sub: 'O₂ duy trì sự cháy. Khí thu được không phải O₂ tinh khiết, còn lẫn khí khác như N₂. Nếu chỉ là CO₂ thì que đóm sẽ tắt.', btn: 'Xem biểu đồ ➜'
                }, () => { fl.remove(); q.remove(); api.goto(S_CHART); });
              });
            });
          });
          return false;
        });
      }
    },
    {
      label: 'Kết quả', text: 'Biểu đồ số bọt khí ở các lần đo',
      get hint() { return st.rows.some(r => !r.auto) ? 'Cột xanh dương là số đếm được, cột xanh lá là số bọt thực tế' : 'Mỗi cột là một lần đo. So các cột chỉ khác nhau một yếu tố'; },
      enter(api) {
        if (st.tableCard) st.tableCard.style.display = 'none'; // biểu đồ đã có đủ số liệu; ẩn bảng để không che chú thích biểu đồ
        api.showChart(result());
        api.done('Trả lời câu hỏi ➜', true); // chờ em xem biểu đồ, tải tệp xong rồi tự bấm
      },
      onNext(api) { afterChart(api); }
    }
  ];

  function runCount(api) {
    const card = document.createElement('div'); card.className = 'slider-card';
    card.innerHTML = `<div>⏱ còn <span id="tVal">${DUR}</span> giây</div><div class="big-num">${st.auto ? 'Máy đếm' : 'Em đếm'}: <span id="cVal">0</span></div><div style="font-size:12px;line-height:1.35;opacity:.8;margin-top:6px">Thực tế: chờ 2 phút sau khi đổi điều kiện, đếm 1 phút, đo lặp lại. Ở đây rút gọn còn 15 giây.</div>`;
    api.side.prepend(card);
    const L = api.svg, per = rate(st.d) * (0.92 + Math.random() * 0.16);
    // Số bọt của lần đo: trung bình đúng bằng per; per = 0 (rong ngừng quang hợp) thì không có bọt nào.
    const nB = Math.floor(per) + (Math.random() < per - Math.floor(per) ? 1 : 0);
    const times = []; for (let i = 0; i < nB; i++) times.push(DUR * (i + 0.15 + Math.random() * 0.7) / nB);
    let t = 0, kB = 0, em = 0, real = 0, last = performance.now(); st.gasH = st.gasH || 0;
    const bubbles = [];
    const tick = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      if (t < DUR) {
        if (kB < times.length && t >= times[kB]) {
          kB++;
          real++;
          if (st.auto) { em++; card.querySelector('#cVal').textContent = em; }
          // bọt nhỏ hơn lòng cuống phễu (rộng khoảng 16); vùng chạm vẫn rộng để dễ bấm
          const gB = api.g(L, BX + (Math.random() * 4 - 2), 340);
          const r = 4 + Math.random() * 1.5;
          api.el('circle', { r: 32, fill: 'transparent' }, gB);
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
      }
      bubbles.forEach(b => {
        if (b.dead && !b.g.parentNode) return;
        b.g._y -= b.vy * dt; b.g._x += Math.sin(t * 6 + b.wob) * 0.1; api.place(b.g);
        // mỗi bọt chỉ góp một lượng khí rất nhỏ: 15 giây đếm bọt chưa thể thu được nhiều khí
        if (b.g._y < 126 + st.gasH && !b.dead) { b.dead = true; b.g.remove(); st.gasH = Math.min(150, st.gasH + 0.3); st.gas.setAttribute('height', st.gasH); }
      });
      card.querySelector('#tVal').textContent = Math.max(0, Math.ceil(DUR - t));
      if (t < DUR + 2.5) st.raf = requestAnimationFrame(tick);
      else {
        bubbles.forEach(b => b.g.remove());
        if (st.T >= 45) st.cooked = st.T;
        st.rows.push({ n: st.rows.length + 1, d: st.d, T: st.T, C: st.C, auto: st.auto, em, real }); // giữ đúng thứ tự đo
        card.remove(); NL.audio.play('pop');
        NL.game.toast(st.auto ? `Máy đếm được ${real} bọt` : `Em đếm ${em} bọt, thực tế có ${real} bọt`);
        api.goto(S_REC);
      }
    };
    st.raf = requestAnimationFrame(tick);
  }

  // So sánh "sạch": hai lần đo chỉ khác nhau đúng một yếu tố (key). Lấy cặp có yếu tố đó chênh nhau nhiều nhất.
  function cleanPair(key) {
    const others = ['d', 'T', 'C'].filter(k => k !== key); let best = null;
    st.rows.forEach(a => st.rows.forEach(b => {
      if (a[key] < b[key] && others.every(k => a[k] === b[k]) && (!best || b[key] - a[key] > best[1][key] - best[0][key])) best = [a, b];
    }));
    return best; // [lần có giá trị nhỏ, lần có giá trị lớn]
  }
  // Kết luận viết từ chính số liệu em đo: chỉ nói về yếu tố mà em đã so sánh được.
  function findings() {
    const data = [], why = [], pd = cleanPair('d'), pT = cleanPair('T'), pC = cleanPair('C');
    if (pd) { data.push(`đèn ở ${pd[0].d} cm cho ${pd[0].real} bọt, ở ${pd[1].d} cm cho ${pd[1].real} bọt`); why.push('trong một giới hạn, ánh sáng càng mạnh (đèn càng gần) thì quang hợp càng mạnh, nhưng tăng chậm dần'); }
    if (pT) { data.push(`nước ${pT[0].T} °C cho ${pT[0].real} bọt, nước ${pT[1].T} °C cho ${pT[1].real} bọt`); why.push('quang hợp mạnh nhất ở nhiệt độ thích hợp (trong bài này khoảng 25–35 °C), nước lạnh thì chậm, từ 45 °C trở lên thì dừng vì enzyme bị biến tính'); }
    if (pC) { data.push(`NaHCO₃ ${pC[0].C}% cho ${pC[0].real} bọt, ${pC[1].C}% cho ${pC[1].real} bọt`); why.push('có thêm CO₂ (từ NaHCO₃) thì quang hợp mạnh hơn, cũng chỉ trong một giới hạn'); }
    if (!data.length) return 'Các lần đo của em chưa có hai lần nào chỉ khác nhau đúng một yếu tố, nên chưa so sánh riêng được từng yếu tố. Lần sau, mỗi lần đo chỉ đổi một yếu tố';
    const s = data.join('; ');
    return 'Số liệu của em: ' + s + '. Giải thích: ' + why.join('; ');
  }

  function result() {
    const KEYS = ['d', 'T', 'C'], manual = st.rows.some(r => !r.auto);
    const byRun = st.rows.slice().sort((a, b) => a.n - b.n);                                   // bảng: theo thứ tự đo
    const rows = st.rows.slice().sort((a, b) => a.d - b.d || a.T - b.T || a.C - b.C || a.n - b.n); // biểu đồ: gom theo điều kiện đo
    // Nhãn cột chỉ ghi yếu tố em đã đổi; yếu tố giữ nguyên ghi một lần ở đầu biểu đồ.
    const vary = k => new Set(rows.map(r => r[k])).size > 1, vs = KEYS.filter(vary), fixed = KEYS.filter(k => !vary(k));
    const fmt = { d: r => `${r.d} cm`, T: r => `${r.T} °C`, C: r => `${r.C}%` };
    const fmtFix = { d: r => `đèn ${r.d} cm`, T: r => `${r.T} °C`, C: r => `NaHCO₃ ${r.C}%` };
    const same = r => rows.filter(x => x.d === r.d && x.T === r.T && x.C === r.C).length > 1;
    const label = r => {
      const p = vs.map(k => k === 'C' && vs.length < 3 ? `NaHCO₃ ${r.C}%` : fmt[k](r));
      if (!p.length) return `Lần ${r.n}`;
      if (same(r)) p[0] += ` (L${r.n})`; // đo lặp lại: ghi thêm số thứ tự lần đo
      return p.length < 3 ? p.join('\n') : p[0] + '\n' + p[1] + ' · ' + p[2];
    };
    const fixedTxt = fixed.length && rows.length ? fixed.map(k => fmtFix[k](rows[0])).join(', ') : '';
    return {
      title: 'Đếm bọt khí rong', param: 'Khoảng cách đèn, nhiệt độ, NaHCO₃',
      table: { head: ['Lần', 'Khoảng cách đèn (cm)', 'Nhiệt độ (°C)', 'NaHCO₃ (%)', 'Thời gian (giây)', 'Số bọt đếm được', 'Số bọt thực tế', 'Cách đếm'], rows: byRun.map(r => [r.n, r.d, r.T, r.C, DUR, r.em, r.real, r.auto ? 'Máy' : 'Tự đếm']) },
      chart: {
        labels: rows.map(label), yLabel: 'Số bọt / 15 giây' + (fixedTxt && !manual ? ` (${fixedTxt})` : ''),
        series: manual ? [{ name: 'Đếm được', color: '#5BB4EA', values: rows.map(r => r.em) }, { name: 'Thực tế', color: '#3FB37F', values: rows.map(r => r.real) }]
          : [{ name: 'Số bọt', color: '#3FB37F', values: rows.map(r => r.real) }]
      },
      conclusion: findings(),
      note: 'Ánh sáng càng mạnh thì số bọt tăng càng chậm; tới điểm bão hoà ánh sáng thì quang hợp không tăng nữa (trong khoảng 10–100 cm của bài chưa tới điểm này). Từ 45 °C trở lên enzyme bị biến tính nên quang hợp dừng. ' + METHOD
    };
  }

  // Sau biểu đồ: so với điều em đã đoán (dựa trên số liệu thật của em), hỏi vì sao, rồi 3 câu kiểm tra.
  function afterChart(api) {
    // Dự đoán hỏi về khoảng cách đèn: chỉ đối chiếu khi em có hai lần đo chỉ khác nhau khoảng cách đèn.
    const pred = api.prediction, right = 'Nhiều hơn', pd = cleanPair('d');
    let text, sub;
    if (pd) {
      const got = pd[0].real > pd[1].real ? 'Nhiều hơn' : pd[0].real < pd[1].real ? 'Ít hơn' : 'Không thay đổi';
      const data = `Số liệu của em: đèn ở ${pd[0].d} cm cho ${pd[0].real} bọt, ở ${pd[1].d} cm cho ${pd[1].real} bọt.`;
      text = (pred ? `Em đoán "${pred}". ` : '') + data + (pred && pred === got && got === right ? ' Đúng như em đoán! 🎯' : '');
      sub = got === right ? 'Đèn gần hơn thì ánh sáng mạnh hơn nên bọt khí nhiều hơn. Nhưng không tăng mãi: ánh sáng càng mạnh thì số bọt tăng càng chậm, tới điểm bão hoà ánh sáng thì gần như không tăng nữa.'
        : 'Theo lý thuyết, đèn gần hơn thì bọt khí nhiều hơn. Hai lần đo này của em chưa cho thấy điều đó: xem lại nước có quá nóng hay quá lạnh không, hoặc đo lặp lại.';
    } else {
      text = (pred ? `Em đoán "${pred}". ` : '') + 'Em chưa có hai lần đo nào chỉ khác nhau về khoảng cách đèn, nên số liệu chưa kiểm tra được dự đoán này.';
      sub = 'Theo lý thuyết: đèn gần hơn thì ánh sáng mạnh hơn, bọt khí nhiều hơn; nhưng tăng chậm dần, tới điểm bão hoà ánh sáng thì gần như không tăng nữa.';
    }
    api.card({ kicker: '🔁 So với điều em đoán', text, sub }, () => api.askAll(QUIZ.concat(api.bank(3)), () => api.finish(result())));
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

  NL.lab.register('2A', { goal: 'Ánh sáng mạnh hay yếu ảnh hưởng thế nào tới quang hợp của cành rong? Nhiệt độ và lượng CO₂ (NaHCO₃) thì sao?', build, steps, cleanup() { if (st && st.raf) cancelAnimationFrame(st.raf); } });
})();
