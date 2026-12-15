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
  const ION = ['Cl⁻', 'SO₄²⁻', 'Ca²⁺', 'PO₄³⁻', 'Fe³⁺'];
  const ionQ = a => ({ q: 'Ống dịch tro có hiện tượng, ống nước cất thì không. Vậy trong tro có ion nào?', o: [ION[a], ION[(a + 1) % 5], ION[(a + 3) % 5]], a: 0, why: 'Em xem lại thuốc thử vừa dùng tạo kết tủa hoặc màu với ion nào.' });
  D({
    id: 'HS11', code: 'HS 1.1', name: 'Nhận biết ion khoáng trong tro', icon: '🍃', grade: G10 + ' · Các nguyên tố hoá học trong tế bào', draft: false,
    hook: 'Đốt rơm rạ xong, nông dân rắc tro bón ruộng. Trong nắm tro ấy còn lại những gì?',
    goal: 'Trong tro thực vật có những ion khoáng nào?',
    predict: { q: 'Tro đã cháy hết chất hữu cơ. Em đoán trong tro còn gì?', o: ['Không còn gì đáng kể', 'Chỉ còn carbon', 'Còn các muối khoáng'], a: 2 },
    seq: {
      title: 'Chuẩn bị dịch lọc tro',
      pre: {
        n: 'Acid hoà tro', q: 'Em hoà tro bằng dung dịch acid nào?', o: [
          { t: 'HNO₃ loãng', ok: true },
          { t: 'HCl loãng', bad: 'Em hoà tro bằng HCl rồi nhỏ AgNO₃: cả ống dịch tro lẫn ống chỉ có HCl đều kết tủa trắng. HCl đã đưa ion Cl⁻ vào nên không còn kết luận được tro có Cl⁻ hay không.', sub: 'Muốn tìm một ion thì hoá chất dùng trước đó không được chứa ion ấy.' },
          { t: 'H₂SO₄ loãng', bad: 'Em hoà tro bằng H₂SO₄ rồi nhỏ BaCl₂: ống nào cũng kết tủa trắng vì chính acid đã đưa ion SO₄²⁻ vào.', sub: 'Muốn tìm một ion thì hoá chất dùng trước đó không được chứa ion ấy.' }]
      },
      items: ['Đeo kính bảo hộ và găng tay', 'Cho tro vào cốc, thêm nước cất và HNO₃ loãng, khuấy đều', 'Đun sôi nhẹ hỗn hợp', 'Lọc qua giấy lọc, lấy phần dịch trong', 'Chia dịch lọc vào các ống nghiệm'],
      wrong: 'Thứ tự chưa đúng. Phải hoà tan tro xong mới lọc, và lọc xong mới có dịch trong để chia ra các ống.',
      done: 'Tro sủi bọt khi gặp acid: đó là khí CO₂ từ muối carbonate trong tro. Dịch lọc đã sẵn sàng'
    },
    samples: [{ n: 'Dịch lọc tro', s: 'Dịch tro', c: CLR }, { n: 'Nước cất (đối chứng)', s: 'Nước cất', c: CLR }],
    tests: [
      { n: 'Nhỏ AgNO₃', reagent: { n: 'AgNO₃', c: CLR }, res: [{ t: 'Kết tủa trắng', c: WHT, k: 3 }, { t: 'Trong suốt', c: CLR, k: 0 }], infer: ionQ(0) },
      { n: 'Nhỏ BaCl₂', reagent: { n: 'BaCl₂', c: CLR }, res: [{ t: 'Kết tủa trắng', c: WHT, k: 3 }, { t: 'Trong suốt', c: CLR, k: 0 }], infer: ionQ(1) },
      {
        n: 'Nhỏ ammonium oxalate', reagent: { n: 'ammonium oxalate', s: 'Oxalate', c: CLR },
        pre: {
          n: 'Môi trường cho phép thử Ca²⁺', q: 'Dịch lọc đang có acid mạnh (HNO₃). Trước khi nhỏ ammonium oxalate, em làm gì?', o: [
            { t: 'Thêm NH₃ đến dư nhẹ, rồi acid hoá bằng acetic acid', ok: true },
            { t: 'Nhỏ oxalate ngay vào dịch lọc', bad: 'Không thấy kết tủa. Calcium oxalate tan trong acid mạnh, nên trong dịch còn HNO₃ thì kết tủa không hình thành.', sub: 'Calcium oxalate không tan trong acetic acid, vì vậy phải đổi sang môi trường acetic acid.' },
            { t: 'Chỉ thêm NH₃ đến kiềm rồi nhỏ oxalate', bad: 'Vừa thêm NH₃ dịch lọc đã vẩn đục trắng trước cả khi nhỏ oxalate: trong môi trường kiềm, calcium kết tủa với phosphate có sẵn trong tro. Không phân biệt được kết tủa nào là do oxalate.', sub: 'Acid hoá lại bằng acetic acid sẽ hoà tan phần vẩn đục này mà không hoà tan calcium oxalate.' }]
        },
        res: [{ t: 'Kết tủa trắng', c: WHT, k: 3 }, { t: 'Trong suốt', c: CLR, k: 0 }], infer: ionQ(2)
      },
      {
        n: 'Nhỏ ammonium molybdate', reagent: { n: 'ammonium molybdate', s: 'Molybdate', c: CLR }, action: '♨️ Ủ ấm', actionSay: 'Chạm nút để ngâm hai ống vào cốc nước ấm khoảng 60 °C',
        pre: {
          n: 'Điều kiện phép thử PO₄³⁻', q: 'Sau khi nhỏ ammonium molybdate, em làm gì để thấy rõ hiện tượng?', o: [
            { t: 'Ngâm ống vào cốc nước ấm khoảng 60 °C', ok: true },
            { t: 'Để ở nhiệt độ phòng và xem ngay', bad: 'Ống dịch tro vẫn gần như không màu. Ở nhiệt độ phòng, kết tủa vàng ammonium phosphomolybdate hình thành rất chậm.', sub: 'Phép thử này cần làm ấm thì kết tủa mới xuất hiện rõ.' }]
        },
        res: [{ t: 'Kết tủa vàng', c: YEL, k: 3 }, { t: 'Không màu', c: CLR, k: 0 }], infer: ionQ(3)
      },
      { n: 'Nhỏ KSCN', reagent: { n: 'KSCN', c: CLR }, res: [{ t: 'Màu đỏ nhạt', c: '#E9A08F', k: 1 }, { t: 'Không màu', c: CLR, k: 0 }], infer: ionQ(4) }
    ],
    truth: 'dịch lọc tro cho kết tủa hoặc màu với cả 5 thuốc thử, tức trong tro còn nhiều muối khoáng.',
    sub: 'Ống nước cất không đổi nên hiện tượng là do ion trong tro, không phải do thuốc thử.',
    quiz: [
      { q: 'Ống nước cất trong mỗi phép thử có vai trò gì?', options: [{ t: 'Là đối chứng: cho thấy thuốc thử tự nó không tạo ra kết tủa hay màu', ok: true }, { t: 'Để pha loãng dịch lọc tro', why: 'Nước cất nằm ở ống riêng, không trộn vào dịch tro.' }, { t: 'Để rửa ống nhỏ giọt', why: 'Ống này cũng được nhỏ thuốc thử như ống dịch tro.' }], explain: 'Chỉ khi ống đối chứng không đổi thì hiện tượng ở ống dịch tro mới được quy cho ion trong tro.' },
      { q: 'Khi rót acid vào tro, hỗn hợp sủi bọt. Khí thoát ra là gì?', options: [{ t: 'CO₂, do muối carbonate trong tro phản ứng với acid', ok: true }, { t: 'O₂ còn sót lại từ lúc đốt', why: 'Khí O₂ không bị giữ lại trong tro.' }, { t: 'Hơi nước', why: 'Tro đã khô sau khi đốt.' }], explain: 'Khi đốt, một phần kim loại như K, Ca ở lại dưới dạng muối carbonate; gặp acid chúng giải phóng CO₂.' }],
    conclusion: 'Tro thực vật chứa các ion khoáng như Cl⁻, SO₄²⁻, Ca²⁺, PO₄³⁻, Fe³⁺. Đó là phần chất vô cơ của tế bào còn lại sau khi đốt hết chất hữu cơ.',
    note: 'Quy trình hoà tro bằng HNO₃ loãng, thử Ca²⁺ trong môi trường acetic acid và ủ ấm phép thử molybdate theo giáo trình phân tích hoá nông nghiệp (ĐH Wisconsin). Độ đậm của màu đỏ với KSCN phụ thuộc lượng sắt trong mẫu tro và chưa có số liệu đối chiếu.'
  });

  // Cảnh trạm mao dẫn: 3 ống có bán kính trong 1,0; 0,5; 0,25 mm; thước chia mm; 4 px = 1 mm
  const capScene = (api, g) => {
    const y0 = 420, k = 4, xs = [230, 350, 470], w = [18, 10, 5], lab = ['r = 1,0 mm', 'r = 0,5 mm', 'r = 0,25 mm'];
    api.el('rect', { x: 120, y: y0 - 70 * k, width: 30, height: 70 * k + 10, rx: 4, fill: '#F6E7B8', stroke: '#C9A94E', 'stroke-width': 2 }, g);
    for (let mm = 0; mm <= 70; mm += 5) {
      api.el('rect', { x: 120, y: y0 - mm * k - 1, width: mm % 10 ? 10 : 18, height: 2, fill: '#7A5C12' }, g);
      if (mm % 10 === 0) api.text(g, 100, y0 - mm * k + 5, String(mm), 13, '#7A5C12', 700);
    }
    api.text(g, 118, y0 - 70 * k - 12, 'mm', 13, '#7A5C12', 700);
    const cols = xs.map((x, i) => {
      api.el('rect', { x: x - w[i] / 2 - 3, y: y0 - 68 * k, width: w[i] + 6, height: 68 * k + 26, rx: 3, fill: 'rgba(255,255,255,.55)', stroke: '#9FB4C8', 'stroke-width': 2 }, g);
      const c = api.el('rect', { x: x - w[i] / 2, y: y0, width: w[i], height: 26, fill: '#2F80C9' }, g);
      api.text(g, x, y0 - 68 * k - 12, lab[i], 14, '#1F4E79', 800);
      return c;
    });
    api.el('rect', { x: 170, y: y0, width: 360, height: 34, rx: 6, fill: 'rgba(47,128,201,.55)', stroke: '#2B6CA8', 'stroke-width': 2 }, g);
    api.el('rect', { x: 150, y: y0 - 1, width: 400, height: 2, fill: '#2B6CA8' }, g);
    api.text(g, 350, y0 + 60, 'Khay nước pha màu · mặt nước ở vạch 0', 14, '#1F4E79', 700);
    return {
      show(xi, vals) {
        const c = cols[xi], h1 = vals[0] * k, h0 = (+c.getAttribute('height')) - 26; let f = 0;
        const step = () => { f++; const h = h0 + (h1 - h0) * f / 12; c.setAttribute('y', y0 - h); c.setAttribute('height', h + 26); if (f < 12) setTimeout(step, 30); };
        step();
      }
    };
  };
  D({
    id: 'HS12', code: 'HS 1.2', name: 'Tính chất của nước', icon: '💧', grade: G10 + ' · Nước và vai trò của nước', draft: false,
    hook: 'Con gọng vó chạy trên mặt ao mà không chìm. Mặt nước có gì đặc biệt?',
    goal: 'Liên kết hydrogen và tính phân cực tạo cho nước những tính chất gì?',
    predict: { q: 'Ghim giấy bằng thép thả lên mặt nước sẽ thế nào?', o: ['Chìm ngay', 'Nổi được nếu đặt nhẹ nằm ngang', 'Luôn nổi'], a: 1 },
    tests: [
      {
        n: 'Trạm A · Sức căng bề mặt: ghim trên mặt nước', vessel: 'well', action: '📎 Đặt ghim', actionSay: 'Chạm nút để thử ba cách với ba cốc nước',
        pre: {
          n: 'Cách đặt ghim', q: 'Em đưa ghim giấy lên mặt nước bằng cách nào?', o: [
            { t: 'Dùng nhíp hạ ghim thật nhẹ xuống mặt nước', ok: true },
            { t: 'Cầm tay thả ghim từ trên cao xuống', bad: 'Ghim rơi xuyên qua mặt nước và chìm ngay. Va chạm mạnh đã phá lớp màng bề mặt trước khi nó kịp đỡ ghim.', sub: 'Sức căng bề mặt chỉ đỡ được vật nhẹ đặt thật êm.' }]
        },
        samples: [{ n: 'Đặt nhẹ, ghim nằm ngang', s: 'Nằm ngang', c: LBL }, { n: 'Đặt nhẹ, ghim dựng đứng', s: 'Dựng đứng', c: LBL }, { n: 'Ghim đang nổi, nhỏ 1 giọt nước rửa bát bên cạnh', s: 'Thêm nước rửa bát', c: LBL }],
        res: [{ t: 'Ghim nổi, mặt nước lõm quanh ghim', c: '#B7DBF3', k: 3 }, { t: 'Ghim chìm', c: '#7FB6DE', k: 0 }, { t: 'Ghim chìm', c: '#7FB6DE', k: 0 }],
        infer: { q: 'Vì sao một giọt nước rửa bát làm ghim đang nổi bị chìm?', o: ['Chất tẩy rửa làm giảm sức căng bề mặt của nước', 'Chất tẩy rửa làm ghim nặng thêm', 'Chất tẩy rửa làm nước nhẹ đi'], a: 0, why: 'Khối lượng của ghim và khối lượng riêng của nước gần như không đổi.', e: 'Phân tử chất tẩy rửa chen vào giữa các phân tử nước ở bề mặt, làm yếu lực liên kết giữa chúng.' }
      },
      {
        n: 'Trạm C · Dung môi: khuấy từng chất với nước', reagent: { n: 'Nước', c: LBL }, action: '🥄 Khuấy', actionSay: 'Chạm nút để khuấy đều bốn cốc',
        samples: [{ n: 'Muối ăn', c: '#FFFFFF' }, { n: 'Đường', c: '#FFFFFF' }, { n: 'Ethanol', c: CLR }, { n: 'Dầu ăn', c: OIL }],
        res: [{ t: 'Tan hết, dung dịch trong', c: LBL, k: 3 }, { t: 'Tan hết, dung dịch trong', c: LBL, k: 3 }, { t: 'Tan hết, dung dịch trong', c: LBL, k: 3 }, { t: 'Không tan, nổi thành lớp', c: '#D6CF8A', k: 0 }],
        infer: { q: 'Dầu ăn không tan trong nước vì phân tử dầu có đặc điểm gì?', o: ['Không phân cực nên không tạo được liên kết với phân tử nước', 'Quá nhỏ nên lọt qua giữa các phân tử nước', 'Mang điện tích âm nên bị nước đẩy ra'], a: 0, why: 'Em so với muối (chất ion) và đường, ethanol (chất phân cực) là các chất tan được.', e: 'Nước phân cực nên hoà tan tốt chất ion và chất phân cực; chất không phân cực như dầu bị tách thành lớp riêng.' }
      }
    ],
    parts: [{
      title: 'Trạm B · Mao dẫn: nước dâng trong ống thuỷ tinh', icon: '📏', verb: 'Cắm ống và đọc thước', scene: capScene,
      pre: {
        n: 'Cách đọc thước', q: 'Khi đọc độ cao cột nước trên thước, em đặt mắt ở đâu?', o: [
          { t: 'Ngang với đáy mặt khum của cột nước', ok: true },
          { t: 'Nhìn chếch từ trên xuống', bad: 'Số đọc bị lệch so với giá trị thật vì tia nhìn không vuông góc với thước (sai số thị sai). Mỗi lần nhìn một góc khác, em lại được một số khác.', sub: 'Luôn đặt mắt ngang với vạch cần đọc.' }]
      },
      x: { n: 'Nghịch đảo bán kính 1/r', unit: '1/mm', values: [1, 2, 4], labels: ['r = 1,0 mm', 'r = 0,5 mm', 'r = 0,25 mm'] },
      series: [{ n: 'Nước', f: x => 14.84 * x }], y: { n: 'Độ cao cột nước', unit: 'mm', dp: 0, res: 1 }, noise: { sd: 0.5 }, reps: 3, min: 3, chart: 'line',
      say: 'Chọn một ống ở bảng bên phải rồi bấm nút để cắm ống vào khay và đọc thước. Mỗi ống đo 3 lần',
      chartSay: 'Trục ngang là 1/r. Ba điểm thẳng hàng qua gốc: độ cao cột nước tỉ lệ nghịch với bán kính ống',
      unknown: { n: 'Ống thứ tư không ghi bán kính', v: 37, q: 'Dóng lên đồ thị, bán kính trong của ống này gần giá trị nào nhất?', o: ['0,8 mm', '0,4 mm', '0,2 mm'], a: 1, e: 'h ≈ 37 mm ứng với 1/r ≈ 2,5 trên đường thẳng, tức r ≈ 0,4 mm.' }
    }],
    truth: 'ghim nổi được khi đặt nhẹ nằm ngang, nhờ sức căng bề mặt của nước.',
    sub: 'Thép nặng hơn nước; ghim nổi vì các phân tử nước ở bề mặt liên kết hydrogen với nhau thành một lớp như màng căng.',
    quiz: [{ q: 'Mạch gỗ của cây rất nhỏ. Điều đó giúp gì cho việc đưa nước lên cao?', options: [{ t: 'Ống càng nhỏ thì lực mao dẫn nâng cột nước càng cao', ok: true }, { t: 'Ống nhỏ làm nước nhẹ đi', why: 'Khối lượng riêng của nước không đổi.' }, { t: 'Ống nhỏ làm nước bay hơi nhanh hơn', why: 'Em xem lại đồ thị độ cao theo 1/r.' }], explain: 'Độ cao cột nước mao dẫn tỉ lệ nghịch với bán kính ống.' }],
    conclusion: 'Nước có sức căng bề mặt, có tính mao dẫn (độ cao cột nước tỉ lệ nghịch với bán kính ống, h = 2γ/(ρgr)) và hoà tan tốt chất ion, chất phân cực nhưng không hoà tan chất không phân cực.',
    note: 'Giá trị chuẩn tính theo định luật Jurin với γ = 0,0728 N/m ở 20 °C, góc dính ướt coi bằng 0° (thuỷ tinh sạch); thước chia 1 mm, dao động số đọc ± 0,5 mm. Ống thật bị bẩn sẽ cho cột nước thấp hơn.'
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
      [20, 40, 60, 80].forEach(T => { api.el('rect', { x: x + 28, y: 360 - (T - 20) * 3, width: 36, height: 2, fill: '#6C88A3' }, g); api.text(g, x + 76, 365 - (T - 20) * 3, String(T), 12, '#6C88A3', 700); });
      api.text(g, x, 470, name, 16, '#1F4E79', 800);
      const tx = api.text(g, x - 22, 250, '', 20, '#B3261E', 800);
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
      title: 'Đun nước và dầu đậu nành trên hai bếp điện giống nhau', icon: '🔥', verb: 'Đun tới mốc này và đọc hai nhiệt kế', scene: heatScene,
      pre: [{
        n: 'Cách lấy mẫu', q: 'Để so sánh công bằng, em lấy nước và dầu như thế nào?', o: [
          { t: 'Cân để hai cốc có cùng khối lượng', ok: true },
          { t: 'Dùng ống đong để hai cốc có cùng thể tích', bad: 'Đặt hai cốc lên cân: cốc dầu nhẹ hơn cốc nước dù mực chất lỏng bằng nhau, vì dầu có khối lượng riêng nhỏ hơn. Dầu nóng nhanh hơn lúc này một phần chỉ vì có ít dầu hơn, nên không so sánh được.', sub: 'Nhiệt dung riêng tính cho một đơn vị khối lượng, vì vậy phải lấy cùng khối lượng.' }]
      }, {
        n: 'Vị trí nhiệt kế', q: 'Em đặt bầu nhiệt kế ở đâu trong cốc?', o: [
          { t: 'Lơ lửng giữa khối chất lỏng', ok: true },
          { t: 'Chạm đáy cốc', bad: 'Nhiệt kế chỉ cao bất thường ngay từ đầu. Đáy cốc tiếp xúc trực tiếp với bếp nên nóng hơn chất lỏng; số đọc lúc này là của đáy cốc.', sub: 'Bầu nhiệt kế phải nằm trọn trong chất lỏng và không chạm thành hay đáy cốc.' }]
      }],
      params: [{ key: 'm', n: 'Khối lượng mỗi chất', unit: 'g', values: [100, 150, 200], value: 200 }, { key: 'P', n: 'Công suất mỗi bếp', unit: 'W', values: [50, 100, 150], value: 100 }],
      x: { n: 'Thời gian đun', unit: 's', values: [0, 30, 60, 90, 120, 150, 180, 210] },
      series: [{ n: 'Nước', c: '#5BB4EA', f: (t, i, par) => heat(() => 4.18, t, par) }, { n: 'Dầu', c: '#F2994A', f: (t, i, par) => heat(cOil, t, par) }],
      limit: { f: (t, par) => heat(cOil, t, par) > 80, say: 'Ở mốc này dầu đã vượt 80 °C nên phải tắt bếp cho an toàn. Em dùng các mốc sớm hơn nhé' },
      y: { n: 'Nhiệt độ', unit: '°C', dp: 0, res: 1 }, noise: { sd: 0.3 }, reps: 3, min: 3, chart: 'line',
      say: 'Chọn khối lượng và công suất, rồi chọn từng mốc thời gian và đọc hai nhiệt kế (nước | dầu). Mỗi mốc lặp lại 3 lần đun',
      chartSay: 'So độ dốc hai đường: đường nào dốc hơn thì chất đó nóng lên nhanh hơn',
      calc(pts) {
        const a = pts[0], b = pts[pts.length - 1], dW = b.m[0] - a.m[0], dO = b.m[1] - a.m[1], f = v => v.toFixed(1).replace('.', ',') + ' J/(g·°C)';
        if (!(dW > 0 && dO > 0)) return null;
        const c = 4.18 * dW / dO;
        return {
          q: `Từ ${a.x} s đến ${b.x} s, nước tăng trung bình ${dW.toFixed(1).replace('.', ',')} °C còn dầu tăng ${dO.toFixed(1).replace('.', ',')} °C, cùng khối lượng và cùng công suất bếp. Biết nhiệt dung riêng của nước là 4,18 J/(g·°C), nhiệt dung riêng của dầu là khoảng bao nhiêu?`,
          o: [f(c / 2), f(c), '4,2 J/(g·°C)', f(4.18 * dO / dW)], a: 1,
          why: 'Cùng nhiệt lượng và cùng khối lượng thì chất tăng nhiệt độ nhiều hơn có nhiệt dung riêng nhỏ hơn.',
          e: 'Q = m·c·Δt. Cùng Q, cùng m nên c dầu = 4,18 × Δt nước / Δt dầu. Giá trị đo trong tài liệu của dầu đậu nành là 1,9 đến 2,1 J/(g·°C).'
        };
      }
    }],
    truth: 'dầu nóng lên nhanh hơn nước khoảng 2 lần.',
    sub: 'Nhiệt dung riêng của nước là 4,18 J/(g·°C), của dầu đậu nành khoảng 1,9 đến 2,1 J/(g·°C).',
    quiz: [{ q: 'Vì sao phải lấy nước và dầu cùng khối lượng chứ không phải cùng thể tích?', options: [{ t: 'Nhiệt dung riêng được tính cho một đơn vị khối lượng', ok: true }, { t: 'Vì dầu nhẹ hơn nên dễ tràn', why: 'Lí do nằm ở định nghĩa của đại lượng đang so sánh.' }, { t: 'Vì cân chính xác hơn ống đong', why: 'Dù dụng cụ nào chính xác hơn, đại lượng so sánh vẫn tính theo khối lượng.' }], explain: 'Q = m·c·Δt: muốn so c thì m và Q phải như nhau.' },
      { q: 'Nhiệt dung riêng cao của nước có ý nghĩa gì với cơ thể sinh vật?', options: [{ t: 'Giúp nhiệt độ cơ thể ít dao động khi môi trường nóng lên hay lạnh đi', ok: true }, { t: 'Giúp nước trong cơ thể bay hơi nhanh hơn', why: 'Bay hơi liên quan đến nhiệt hoá hơi, không phải nhiệt dung riêng.' }, { t: 'Giúp cơ thể nóng lên nhanh khi vận động', why: 'Nhiệt dung riêng cao làm nhiệt độ thay đổi chậm, không phải nhanh.' }], explain: 'Tế bào chứa nhiều nước nên phải nhận hoặc mất nhiều nhiệt thì nhiệt độ mới thay đổi đáng kể.' }],
    conclusion: 'Nước có nhiệt dung riêng cao: phải nhận nhiều nhiệt mới tăng 1 °C, vì phần lớn nhiệt dùng để phá liên kết hydrogen. Nhờ đó nước điều hoà nhiệt cho cơ thể và môi trường.',
    note: 'Mô hình: mỗi giây nhiệt độ tăng P/(m·c), nhiệt độ đầu 25 °C, bỏ qua thất thoát nhiệt (bếp thật sẽ cho độ tăng nhỏ hơn). Nhiệt dung riêng của dầu đậu nành theo Garcia Rojas và cs. (2013); nhiệt kế chia 1 °C.'
  });

  D({
    id: 'HS14', code: 'HS 1.4', name: 'Nhận biết nguyên tố C, H, N', icon: '⚛️', grade: G10 + ' · Các nguyên tố hoá học trong tế bào', draft: false,
    hook: 'Miếng thịt nướng quá lửa thì cháy đen và khét. Màu đen và mùi khét ấy cho biết điều gì?',
    goal: 'Làm sao chứng minh chất hữu cơ của tế bào chứa C, H và N?',
    predict: { q: 'Mẫu nào làm giấy quỳ đỏ ẩm hoá xanh khi nung với vôi tôi xút?', o: ['Cả lòng trắng trứng và đường', 'Chỉ lòng trắng trứng', 'Chỉ đường', 'Không mẫu nào'], a: 1 },
    samples: [{ n: 'Bột lòng trắng trứng khô', s: 'Trứng khô', c: '#F1E7C6' }, { n: 'Đường kính', s: 'Đường', c: '#FFFFFF' }],
    tests: [
      {
        n: 'Phần 1 · Đun khan mẫu: màu của mẫu', action: '🔥 Đun', actionSay: 'Chạm nút để hơ đều rồi đun đáy hai ống',
        pre: {
          n: 'Chuẩn bị ống nghiệm', q: 'Em chuẩn bị ống nghiệm để đun mẫu rắn như thế nào?', o: [
            { t: 'Ống khô, kẹp nằm ngang, miệng hơi chúc xuống', ok: true },
            { t: 'Ống vừa rửa, còn ướt', bad: 'Bông tẩm CuSO₄ khan ở miệng ống hoá xanh ngay cả khi chưa đun mẫu. Nước có sẵn trong ống làm em không còn kết luận được hơi nước có sinh ra từ mẫu hay không.', sub: 'Muốn chứng minh mẫu có H thì dụng cụ phải khô hoàn toàn.' },
            { t: 'Ống khô, miệng chếch lên cao', bad: 'Hơi nước ngưng thành giọt ở miệng ống rồi chảy ngược về đáy ống đang nóng. Ống nghiệm nứt vỡ.', sub: 'Khi đun chất rắn, miệng ống luôn hơi chúc xuống và không hướng về phía người.' }]
        },
        res: [{ t: 'Mẫu chuyển vàng, nâu rồi đen', c: BROWN, k: 3 }, { t: 'Mẫu chuyển vàng, nâu rồi đen', c: BROWN, k: 3 }],
        infer: { q: 'Mẫu hoá đen như than gợi ý chất hữu cơ chứa nguyên tố nào?', o: ['Carbon (C)', 'Hydrogen (H)', 'Nitrogen (N)'], a: 0, why: 'Chất rắn màu đen còn lại sau khi đun khan là than.', e: 'Than là carbon. Màu đen mới là dấu hiệu gợi ý; phép thử tiếp theo với CuO và nước vôi trong sẽ khẳng định.' }
      },
      {
        n: 'Phần 1 · Khẳng định C: đun mẫu với CuO, dẫn khí qua nước vôi trong', action: '🔥 Đun', actionSay: 'Chạm nút để đun ba ống, khí sinh ra đi theo ống dẫn vào ba cốc nước vôi trong',
        samples: [{ n: 'Cốc nối với ống lòng trắng trứng + CuO', s: 'Trứng + CuO', c: CLR }, { n: 'Cốc nối với ống đường + CuO', s: 'Đường + CuO', c: CLR }, { n: 'Cốc nối với ống chỉ có CuO (đối chứng)', s: 'Chỉ CuO', c: CLR }],
        res: [{ t: 'Nước vôi trong vẩn đục trắng', c: WHT, k: 3 }, { t: 'Nước vôi trong vẩn đục trắng', c: WHT, k: 3 }, { t: 'Nước vôi vẫn trong', c: CLR, k: 0 }],
        infer: { q: 'Khí làm nước vôi trong vẩn đục là CO₂. Ống chỉ có CuO không tạo khí này. Vậy carbon trong CO₂ đến từ đâu?', o: ['Từ mẫu hữu cơ: mẫu chứa carbon (C)', 'Từ CuO', 'Từ nước vôi trong'], a: 0, why: 'Em so với ống đối chứng chỉ có CuO.', e: 'CuO oxi hoá carbon của mẫu thành CO₂; CO₂ gặp Ca(OH)₂ tạo CaCO₃ kết tủa trắng. Đây là bằng chứng hoá học khẳng định cả protein và đường đều chứa C.' }
      },
      {
        n: 'Phần 1 · Đun khan mẫu: bông tẩm CuSO₄ khan ở miệng ống', action: '🔥 Đun', actionSay: 'Chạm nút để đun tiếp và nhìn miếng bông ở miệng ống', samples: [{ n: 'Bông ở ống lòng trắng trứng', s: 'Ống trứng', c: '#F4F4F0' }, { n: 'Bông ở ống đường', s: 'Ống đường', c: '#F4F4F0' }],
        res: [{ t: 'Bông trắng chuyển xanh lam', c: '#4E9BD8', k: 3 }, { t: 'Bông trắng chuyển xanh lam', c: '#4E9BD8', k: 3 }],
        infer: { q: 'CuSO₄ khan màu trắng hoá xanh lam khi gặp nước. Hiện tượng này chứng tỏ mẫu chứa nguyên tố nào?', o: ['Hydrogen (H), vì đun mẫu sinh ra hơi nước', 'Carbon (C), vì đun mẫu sinh ra CO₂', 'Đồng (Cu), vì bông có màu xanh'], a: 0, why: 'Chất làm CuSO₄ khan đổi màu là nước. Nước gồm những nguyên tố nào?', e: 'Hơi nước (H₂O) sinh ra khi đun mẫu khô chứng tỏ trong mẫu có H.' }
      },
      {
        n: 'Phần 2 · Nung mẫu với vôi tôi xút, giấy quỳ đỏ ở miệng ống', action: '🔥 Nung', actionSay: 'Chạm nút để nung hai ống đã trộn vôi tôi xút', samples: [{ n: 'Giấy quỳ ở ống lòng trắng trứng', s: 'Ống trứng', c: '#E46A6A' }, { n: 'Giấy quỳ ở ống đường', s: 'Ống đường', c: '#E46A6A' }],
        pre: {
          n: 'Chuẩn bị giấy quỳ', q: 'Giấy quỳ đỏ đặt ở miệng ống cần được chuẩn bị thế nào?', o: [
            { t: 'Nhúng nước cất cho ẩm', ok: true },
            { t: 'Để khô', bad: 'Nung xong, giấy quỳ ở cả hai ống đều không đổi màu, dù ở ống lòng trắng trứng có mùi khai. Khí NH₃ phải tan vào nước mới tạo môi trường base làm quỳ đổi màu.', sub: 'Chất chỉ thị trên giấy quỳ chỉ đổi màu trong dung dịch, nên giấy phải ẩm.' }]
        },
        res: [{ t: 'Quỳ đỏ hoá xanh', c: '#4C6FD0', k: 3 }, { t: 'Quỳ không đổi màu', c: '#E46A6A', k: 0 }],
        infer: { q: 'Khí làm quỳ ẩm hoá xanh là NH₃. Điều này chứng tỏ lòng trắng trứng (protein) chứa nguyên tố nào mà đường không có?', o: ['Nitrogen (N)', 'Oxygen (O)', 'Hydrogen (H)'], a: 0, why: 'Em so thành phần của NH₃ với kết quả ở ống đường.', e: 'Nung với vôi tôi xút, nitrogen trong protein thoát ra dưới dạng NH₃. Đường chỉ gồm C, H, O nên không cho NH₃.' }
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
