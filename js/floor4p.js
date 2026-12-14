// Tầng 4′ · Sinh học: 7 phòng lab chuyên ngành. Mỗi phòng chia thành các khu, mỗi khu có các bàn thí nghiệm.
// Cách thêm thí nghiệm: thêm MỘT dòng vào NL.LAB_ITEMS (lab, khu, mã, tên). Phòng tự xếp bàn, không phải sửa bố cục.
// Khi thí nghiệm đã có trên web, điền exp = id của nó trong NL.EXPERIMENTS thì bàn sẽ mở được.
// Tệp này phải nạp sau scenes.js và model3d.js, trước teacher.js, elevator.js, world3d.js, main.js.
window.NL = window.NL || {};
(function () {
  const F = 5;                                   // số tầng dùng trong mã (nằm trên tầng 4); người dùng thấy nhãn 4′
  NL.FLOOR_4P = F;
  NL.floorLabel = f => (f === F ? '4′' : String(f));
  NL.SUBJECTS[F] = { name: 'Sinh học', color: '#2E9E6B', icon: '🌿', ready: true };

  // 7 phòng lab (danh sách chốt ngày 13/12/2026). models: mô hình 3D đặt trong PHÒNG MÔ HÌNH riêng của lab (cửa nằm trong lab). zones: tên khu theo bảng "Thống kê thí nghiệm tầng Sinh – Nhà Láp".
  NL.LABS7 = [
    { id: 'hs', name: 'Lab Hóa sinh', icon: '🧪', color: '#E0862F', models: ['M2'],
      zones: ['1. Nước và các nguyên tố hóa học', '2. Carbohydrate', '3. Lipid', '4. Nucleic acid', '5. Protein và amino acid', '6. Enzyme và ứng dụng'],
      zoneShort: ['Nước, nguyên tố', 'Carbohydrate', 'Lipid', 'Nucleic acid', 'Protein', 'Enzyme'] },
    { id: 'tb', name: 'Lab Tế bào học', icon: '🔬', color: '#8E5BD8', models: ['M1'],
      zones: ['1. Kính hiển vi và quan sát tế bào', '2. Trao đổi chất và chuyển hoá năng lượng', '3. Chu kì tế bào và phân bào', '4. Công nghệ tế bào'],
      zoneShort: ['Kính hiển vi', 'Trao đổi chất', 'Phân bào', 'Công nghệ tế bào'],
      perRow: [3, 2, 2, 2] },   // số bàn trên một dãy của từng khu (thầy Kiên chốt 14/12/2026): khu 1 ba bàn, các khu còn lại hai bàn
    { id: 'vsv', name: 'Lab Vi sinh vật học', icon: '🦠', color: '#2BB6A8', models: [], zones: [] },
    { id: 'sltv', name: 'Lab Sinh lí thực vật', icon: '🌱', color: '#3FB37F', models: ['M6'], zones: [] },
    { id: 'sldv', name: 'Lab Sinh lí động vật', icon: '🫀', color: '#E5534B', models: ['M3', 'M4', 'M5', 'M7', 'M9'], zones: [] },
    { id: 'dtth', name: 'Lab Di truyền – Tiến hóa', icon: '🧬', color: '#3D8BD9', models: ['M10'], zones: [] },
    { id: 'sth', name: 'Lab Sinh thái học', icon: '🌳', color: '#6B9E3A', models: ['M8'], zones: [] }
  ];
  const ZONE_COLORS = ['#4FA8E0', '#F2A93B', '#E86A92', '#9B6BD6', '#2BB6A8', '#3FB37F'];

  // Danh mục thí nghiệm. zone: số thứ tự khu (1, 2, …). name: tên đầy đủ theo bảng thống kê (24 thí nghiệm lab Hóa sinh, thầy Kiên duyệt 14/12/2026).
  // short: tên ngắn hiện trên thẻ của bàn (nên dưới 24 kí tự). icon: biểu tượng đặt trên bàn. src: 'SGK' hoặc 'Đề xuất'. exp: id thí nghiệm đã có trên web (bỏ trống nếu chưa làm).
  NL.LAB_ITEMS = [
    { lab: 'hs', zone: 1, code: '1.1', icon: '🍃', short: 'Ion khoáng trong tro', name: 'Nhận biết ion khoáng trong tro thực vật bằng phản ứng tạo tủa hoặc màu đặc trưng', src: 'Đề xuất' },
    { lab: 'hs', zone: 1, code: '1.2', icon: '💧', short: 'Tính chất của nước', name: 'Tính chất của nước: sức căng bề mặt, mao dẫn, dung môi của chất phân cực', src: 'Đề xuất' },
    { lab: 'hs', zone: 1, code: '1.3', icon: '🌡️', short: 'Nhiệt dung riêng', name: 'Nhiệt dung riêng cao của nước: đun nóng nước và dầu ăn cùng khối lượng, cùng nhiệt lượng', src: 'Đề xuất' },
    { lab: 'hs', zone: 1, code: '1.4', icon: '⚛️', short: 'Nguyên tố C, H, N', name: 'Nhận biết các nguyên tố C, H, N trong chất hữu cơ của mẫu sinh học (đốt, nung với vôi tôi xút)', src: 'Đề xuất' },
    { lab: 'hs', zone: 2, code: '2.1', icon: '🍬', short: 'Phép thử Benedict', name: 'Nhận biết đường khử bằng phép thử Benedict: glucose, fructose, galactose, maltose; sucrose trước và sau thuỷ phân bằng acid; tinh bột', src: 'SGK' },
    { lab: 'hs', zone: 2, code: '2.2', icon: '🥔', short: 'Tinh bột và iodine', name: 'Nhận biết tinh bột bằng dung dịch iodine', src: 'Đề xuất' },
    { lab: 'hs', zone: 2, code: '2.3', icon: '⏱️', short: 'Thuỷ phân tinh bột', name: 'Thuỷ phân tinh bột bằng acid, theo dõi bằng iodine và Benedict theo thời gian', src: 'Đề xuất' },
    { lab: 'hs', zone: 2, code: '2.4', icon: '🍯', short: 'Phép thử Seliwanoff', name: 'Phân biệt glucose và fructose bằng phép thử Seliwanoff (resorcinol + HCl)', src: 'Đề xuất' },
    { lab: 'hs', zone: 3, code: '3.1', icon: '🥛', short: 'Phép thử nhũ tương', name: 'Nhận biết lipid bằng phép thử nhũ tương', src: 'SGK' },
    { lab: 'hs', zone: 3, code: '3.2', icon: '📄', short: 'Vết trong mờ', name: 'Vết trong mờ trên giấy', src: 'Đề xuất' },
    { lab: 'hs', zone: 3, code: '3.3', icon: '🔴', short: 'Nhuộm Sudan III', name: 'Nhuộm lipid bằng Sudan III', src: 'Đề xuất' },
    { lab: 'hs', zone: 3, code: '3.4', icon: '🧼', short: 'Xà phòng hoá', name: 'Xà phòng hoá chất béo: đun dầu ăn với dung dịch NaOH', src: 'Đề xuất' },
    { lab: 'hs', zone: 4, code: '4.1', icon: '🧬', short: 'Tách chiết DNA', name: 'Tách chiết DNA từ gan gà hoặc gan lợn', src: 'SGK' },
    { lab: 'hs', zone: 4, code: '4.2', icon: '🧪', short: 'Phân biệt DNA và RNA', name: 'Phân biệt DNA và RNA bằng phản ứng diphenylamine (Dische) và orcinol (Bial)', src: 'Đề xuất' },
    { lab: 'hs', zone: 4, code: '4.3', icon: '🔬', short: 'Methyl green–pyronin', name: 'Nhuộm kép methyl green – pyronin: xác định vị trí DNA và RNA trong tế bào (biểu bì vảy hành hoặc niêm mạc miệng)', src: 'Đề xuất' },
    { lab: 'hs', zone: 4, code: '4.4', icon: '📈', short: 'Nóng chảy DNA (Tm)', name: 'Đo nhiệt độ nóng chảy (Tm) của DNA bằng đường cong hấp thụ ánh sáng 260 nm; dựng đường chuẩn Tm theo % G–C rồi suy ra % G–C của mẫu chưa biết', src: 'Đề xuất' },
    { lab: 'hs', zone: 5, code: '5.1', icon: '🥚', short: 'Phép thử Biuret', name: 'Nhận biết protein bằng phép thử Biuret', src: 'SGK' },
    { lab: 'hs', zone: 5, code: '5.2', icon: '🍳', short: 'Biến tính protein', name: 'Biến tính protein bởi nhiệt độ, acid, cồn', src: 'Đề xuất' },
    { lab: 'hs', zone: 5, code: '5.3', icon: '🟣', short: 'Phép thử ninhydrin', name: 'Nhận biết amino acid bằng ninhydrin', src: 'Đề xuất' },
    { lab: 'hs', zone: 5, code: '5.4', icon: '🧂', short: 'Kết tủa bằng muối', name: 'Kết tủa protein bằng muối (NH₄)₂SO₄ bão hoà và hoà tan lại khi thêm nước', src: 'Đề xuất' },
    { lab: 'hs', zone: 6, code: '6.1', icon: '🍚', short: 'Amylase: nhiệt độ, pH', name: 'Ảnh hưởng của nhiệt độ và pH đến hoạt tính thuỷ phân tinh bột của amylase', src: 'SGK', exp: '2C', note: 'hiện mới có phần nhiệt độ' },
    { lab: 'hs', zone: 6, code: '6.2', icon: '⚗️', short: 'Nồng độ enzyme, cơ chất', name: 'Ảnh hưởng của nồng độ enzyme và nồng độ cơ chất đến tốc độ phản ứng', src: 'Đề xuất' },
    { lab: 'hs', zone: 6, code: '6.3', icon: '🚦', short: 'Ức chế và hoạt hoá', name: 'Chất ức chế và chất hoạt hoá enzyme (Cu²⁺ ức chế, Cl⁻ hoạt hoá amylase nước bọt)', src: 'Đề xuất' },
    { lab: 'hs', zone: 6, code: '6.4', icon: '🧺', short: 'Enzyme trong bột giặt', name: 'Enzyme trong bột giặt phân huỷ vết bẩn protein', src: 'Đề xuất' },
    // Lab Tế bào học: 18 thí nghiệm theo bảng thống kê (đọc ngày 14/12/2026). 4.3 và 4.4 trong bảng còn ghi "Chờ thầy duyệt", đưa vào theo lời thầy ngày 14/12/2026.
    { lab: 'tb', zone: 1, code: '1.1', icon: '🔬', short: 'Làm quen kính hiển vi', name: 'Làm quen kính hiển vi quang học với tiêu bản chữ "e" cắt từ giấy báo: chỉnh tiêu cự, quan sát ảnh ngược, tính độ phóng đại', src: 'Đề xuất' },
    { lab: 'tb', zone: 1, code: '1.2', icon: '🦠', short: 'Tế bào vi khuẩn', name: 'Làm tiêu bản, quan sát tế bào nhân sơ (vi khuẩn trong nước dưa, nhuộm xanh methylene)', src: 'SGK' },
    { lab: 'tb', zone: 1, code: '1.3', icon: '🧅', short: 'Tế bào vảy hành', name: 'Làm tiêu bản, quan sát tế bào nhân thực: biểu bì vảy hành', src: 'SGK' },
    { lab: 'tb', zone: 1, code: '1.4', icon: '👄', short: 'Tế bào niêm mạc miệng', name: 'Quan sát tế bào niêm mạc miệng (nhuộm xanh methylene), so sánh với tế bào thực vật', src: 'Đề xuất' },
    { lab: 'tb', zone: 1, code: '1.5', icon: '📏', short: 'Đo kích thước tế bào', name: 'Đo kích thước tế bào bằng thước đo thị kính (trắc vi thị kính)', src: 'Đề xuất' },
    { lab: 'tb', zone: 1, code: '1.6', icon: '🌼', short: 'Hạt phấn hoa', name: 'Làm tiêu bản, quan sát hạt phấn hoa có gai (bí ngô, dâm bụt)', src: 'Đề xuất' },
    { lab: 'tb', zone: 2, code: '2.1', icon: '🍃', short: 'Co, phản co nguyên sinh', name: 'Co và phản co nguyên sinh (biểu bì lá thài lài tía: nhỏ NaCl rồi nhỏ nước cất)', src: 'SGK', exp: '2B' },
    { lab: 'tb', zone: 2, code: '2.2', icon: '🌽', short: 'Tính thấm chọn lọc', name: 'Tính thấm có chọn lọc của màng tế bào sống: phôi hạt ngô sống và phôi đã luộc ngâm trong xanh methylene', src: 'Đề xuất' },
    { lab: 'tb', zone: 2, code: '2.3', icon: '🌡️', short: 'Nhiệt độ và tính thấm', name: 'Ảnh hưởng của nhiệt độ đến tính thấm của màng (củ dền đỏ)', src: 'Đề xuất' },
    { lab: 'tb', zone: 2, code: '2.4', icon: '👟', short: 'Thực bào ở trùng giày', name: 'Thực bào ở trùng giày: cho trùng giày ăn tế bào nấm men đã nhuộm đỏ congo', src: 'Đề xuất' },
    { lab: 'tb', zone: 3, code: '3.1', icon: '🧬', short: 'Quan sát nguyên phân', name: 'Làm, quan sát tiêu bản nguyên phân (đầu rễ hành, acetocarmine)', src: 'SGK', exp: '2I' },
    { lab: 'tb', zone: 3, code: '3.2', icon: '🦗', short: 'Quan sát giảm phân', name: 'Làm, quan sát tiêu bản giảm phân (ống sinh tinh châu chấu)', src: 'SGK' },
    { lab: 'tb', zone: 3, code: '3.3', icon: '🔢', short: 'Chỉ số nguyên phân', name: 'Tính chỉ số nguyên phân trên tiêu bản đầu rễ hành', src: 'Đề xuất' },
    { lab: 'tb', zone: 3, code: '3.4', icon: '🧫', short: 'Ức chế tiếp xúc', name: 'Ức chế tiếp xúc: nuôi cấy tế bào bình thường và tế bào ung thư (mô phỏng)', src: 'Đề xuất' },
    { lab: 'tb', zone: 4, code: '4.1', icon: '🐑', short: 'Nhân bản vô tính', name: 'Nhân bản vô tính bằng chuyển nhân: cấy nhân tế bào sinh dưỡng vào trứng đã mất nhân (ếch; cừu Dolly)', src: 'SGK' },
    { lab: 'tb', zone: 4, code: '4.2', icon: '🌱', short: 'Nuôi cấy mô thực vật', name: 'Nuôi cấy mô tế bào thực vật (mô phỏng các bước vi nhân giống)', src: 'Đề xuất' },
    { lab: 'tb', zone: 4, code: '4.3', icon: '💉', short: 'Liệu pháp tế bào gốc', name: 'Liệu pháp tế bào gốc: biệt hoá tế bào gốc thành tế bào tiết insulin để chữa đái tháo đường type 1 (mô phỏng)', src: 'SGK' },
    { lab: 'tb', zone: 4, code: '4.4', icon: '🌿', short: 'Lai tế bào sinh dưỡng', name: 'Lai tế bào sinh dưỡng: loại thành cellulose, dung hợp tế bào trần của hai loài thực vật để tạo cây lai khác loài (mô phỏng)', src: 'SGK' }
  ];

  const S = NL.scenes;
  const tint = (hex, k) => { const n = parseInt(hex.slice(1), 16), m = v => Math.round(v + (255 - v) * k); return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`; };
  const sceneId = L => 'lab7-' + L.id, modelSceneId = L => 'lab7-' + L.id + '-mh';
  const modelsOf = L => (L.models || []).map(id => NL.MODELS && NL.MODELS.find(m => m.id === id)).filter(Boolean);
  // cửa vào phòng mô hình, đặt trên tường bắc của phòng lab
  function modelDoor(s, L, a) {
    const b = a + 2.6, n = modelsOf(L).length;
    s.deco.push({ kind: 'door', side: 'N', a, b, label: '🧊 Phòng mô hình', color: '#2F80C0', locked: false, sub: n ? n + ' mô hình' : 'Chưa có mô hình', high: false });
    s.triggers.push({ x1: a - 0.15, y1: 0, x2: b + 0.15, y2: 0.9, type: 'goto', to: modelSceneId(L), spawn: 'default' });
    s.spawns.fromModels = { x: (a + b) / 2, y: 1.6 };
  }
  // vn.js đổi mọi "số.số" thành dấu phẩy; mã thí nghiệm (1.1, 2.3…) phải giữ dấu chấm nên chèn kí tự nối không hiện hình sau dấu chấm
  const CODE = c => c.replace('.', '.\u2060');
  const isOpen = it => !!(it.exp && NL.EXPERIMENTS.some(e => e.id === it.exp && e.ready));

  // ---------- hành lang tầng 4′: thang máy ở giữa, 4 cửa lab bên trái, 3 cửa bên phải ----------
  function corridor() {
    const sub = NL.SUBJECTS[F], W = 28;
    const s = {
      id: 'f' + F, title: 'Tầng 4′ · ' + sub.name, floor: F, w: W, d: 8, walls: true, subject: sub,
      floorColor(x, y) {
        if (y >= 5) return (x + y) % 2 ? '#E2C499' : '#D9B988';
        return (x + y) % 2 ? '#F4F8F3' : '#E8F0E8';
      },
      deco: [
        { kind: 'elevator', side: 'N', a: 12.9, b: 14.5, floorLabel: '4′' },
        { kind: 'window', side: 'N', a: 24.7, b: 27.3 },
        { kind: 'board', side: 'W', a: 1.6, b: 6.4, lines: [sub.icon + ' ' + sub.name + ' · Tầng 4′', '7 phòng lab chuyên ngành', 'Chọn cửa để vào lab'], head: sub.color }
      ],
      objects: [
        { kind: 'railing', x1: 0, x2: W, y: 7.85 },
        { kind: 'seat', x: 6.2, y: 6.6, w: 1.6, d: 0.7, solid: true }, { kind: 'seat', x: 20.2, y: 6.6, w: 1.6, d: 0.7, solid: true }
      ],
      block(x, y) { return y > 7.6; },
      tags: [{ x: 3.3, y: 5.5, label: '🌤 Ban công' }, { x: 13.7, y: 5.6, label: '🌤 Ban công' }, { x: 24.5, y: 5.5, label: '🌤 Ban công' }],
      triggers: [
        { x1: 12.4, y1: 0, x2: 15.0, y2: 1.0, type: 'elevator' },
        { x1: 0, y1: 4.8, x2: W, y2: 7.6, type: 'balcony' }
      ],
      spawns: { default: { x: 13.7, y: 1.6 }, fromElev: { x: 13.7, y: 1.6 } },
      doors: {}
    };
    [1.6, 11, 17.2, 26.4].forEach(x => s.objects.push({ kind: 'plant', x, y: 6.3, w: 0.8, d: 0.8, solid: true }));
    const doorA = [0.7, 3.75, 6.8, 9.85, 15.2, 18.25, 21.3];
    NL.LABS7.forEach((L, k) => {
      const a = doorA[k], b = a + 2.5, m = (a + b) / 2, n = NL.LAB_ITEMS.filter(it => it.lab === L.id).length;
      s.deco.push({ kind: 'door', side: 'N', a, b, label: L.icon + ' ' + L.name, color: L.color, locked: false, sub: n ? null : 'Đang xây dựng', high: k % 2 === 1 });
      s.triggers.push({ x1: a - 0.15, y1: 0, x2: b + 0.15, y2: 0.9, type: 'goto', to: sceneId(L), spawn: 'default' });
      s.spawns['from-' + L.id] = { x: m, y: 1.5 };
      s.doors[L.id] = { x: m, y: 0.7 };
    });
    return s;
  }

  // ---------- phòng lab: một lối đi thẳng từ cửa lab tới cửa phòng mô hình, các khu nằm hai bên lối đi ----------
  // Từ cửa đi vào: Khu 1 bên trái, Khu 2 bên phải; đi tiếp là Khu 3, Khu 4; rồi Khu 5, Khu 6; cuối lối đi là cửa phòng mô hình.
  // Mỗi khu là một dãy bàn chạy ngang từ lối đi ra ngoài (bàn x.1 sát lối đi). Đầu mỗi khu, sát lối đi, có một cột biển tên khu.
  // Khoảng cách bàn (PX) và khoảng cách giữa các hàng khu (RP) được chọn để thẻ tên các bàn không đè lên nhau ở góc nhìn chéo của bản 2D,
  // và để điểm đứng trước bàn rơi gọn vào lưới tìm đường 0,5 ô.
  const X0 = 1, AISLE = 2, PX = 3, RP = 4, BW = 1.8, BD = 1, TOP = 2, PER = 4, RI = 3;   // PER: số bàn trên một dãy khi lab không khai perRow; RI: khoảng cách giữa hai dãy bàn trong cùng một khu
  // Kiểu biển tên khu. Đã thử ba kiểu ngày 14/12/2026 và chọn 'mat':
  //   'mat'   = thảm tên khu sơn trên sàn, ngay trước bàn đầu dãy, sát lối đi (cùng kiểu với thảm "Ra hành lang"); không bị thẻ tên bàn che ở bản 2D;
  //   'board' = bảng đứng thấp cạnh lối đi (đẹp ở bản 3D, nhưng ở bản 2D bị thẻ tên bàn của hàng dưới đè lên);
  //   'tag'   = thẻ tên khu nổi phía trên bàn đầu dãy (gọn nhưng mờ nhạt).
  // Xem lại kiểu khác bằng cách thêm ?zs=board hoặc ?zs=tag vào địa chỉ trang.
  const ZSIGN = (new URLSearchParams(location.search).get('zs')) || 'mat';
  function labRoom(L) {
    const items = NL.LAB_ITEMS.filter(it => it.lab === L.id), nz = L.zones.length;
    const base = {
      id: sceneId(L), title: 'Tầng 4′ · ' + L.name, floor: F, walls: true, lab7: L.id,
      mats: [], tags: [], objects: [], triggers: [], zones: []
    };
    if (!nz) { // lab chưa có danh mục: phòng trống có biển báo
      const s = Object.assign(base, {
        w: 14, d: 9,
        floorColor(x, y) { return (x + y) % 2 ? '#F2F6F9' : '#E6EDF2'; },
        deco: [
          { kind: 'window', side: 'N', a: 1, b: 3.6 },
          { kind: 'board', side: 'N', a: 4.6, b: 9.4, lines: [L.icon + ' ' + L.name, 'Đang xây dựng', 'Thí nghiệm sẽ có sau'], head: L.color },
          { kind: 'window', side: 'W', a: 2, b: 4.6 }
        ],
        spawns: { default: { x: 7, y: 7.4 } }
      });
      modelDoor(s, L, 10.4);
      s.objects.push({ kind: 'plant', x: 0.3, y: 0.3, w: 0.8, d: 0.8, solid: true }, { kind: 'plant', x: 12.9, y: 7.9, w: 0.8, d: 0.8, solid: true },
        { kind: 'shelf', x: 0.15, y: 5.2, w: 0.7, d: 2.6, h: 100, solid: true });
      s.triggers.push({ x1: 6, y1: 8.5, x2: 8, y2: 9, type: 'goto', to: 'f' + F, spawn: 'from-' + L.id });
      s.mats.push({ x: 6, y: 8.2, w: 2, label: 'Ra hành lang' });
      return s;
    }
    const nOf = z => items.filter(it => it.zone === z + 1).length, perOf = z => Math.max(1, (L.perRow || [])[z] || PER);
    const benchRows = z => Math.max(1, Math.ceil(nOf(z) / perOf(z)));
    const zwOf = z => 0.6 + (Math.min(perOf(z), Math.max(1, nOf(z))) - 1) * PX + BW + 0.6;   // khu rộng vừa đủ số bàn trên một dãy
    const zoneD = z => RP + (benchRows(z) - 1) * RI;                                         // dãy đầu có thêm chỗ cho thảm tên khu
    const side = left => L.zones.map((_, z) => z).filter(z => (z % 2 === 0) === left);
    const LW = Math.max(...side(true).map(zwOf)), RW = side(false).length ? Math.max(...side(false).map(zwOf)) : LW;
    const rows = Math.ceil(nz / 2), aisleX = X0 + LW, w = aisleX + AISLE + RW + 1;
    // mỗi "hàng khu" gồm khu bên trái và khu bên phải lối đi; hàng sâu bằng khu có nhiều dãy bàn hơn
    const pairD = r => Math.max(zoneD(2 * r), 2 * r + 1 < nz ? zoneD(2 * r + 1) : 0);
    const pairY = r => { let y = TOP; for (let k = rows - 1; k > r; k--) y += pairD(k); return y; };
    const d = pairY(0) + pairD(0) + 2;
    // hàng 0 nằm gần cửa lab nhất (phía nam); khu số lẻ bên trái lối đi, số chẵn bên phải
    const rects = L.zones.map((nm, z) => {
      const left = z % 2 === 0, r = Math.floor(z / 2);
      return { no: z + 1, left, name: nm.replace(/^\d+\.\s*/, ''), short: (L.zoneShort || [])[z] || nm.replace(/^\d+\.\s*/, ''), color: ZONE_COLORS[z % ZONE_COLORS.length],
        x: left ? aisleX - zwOf(z) : aisleX + AISLE, y: pairY(r), w: zwOf(z), d: pairD(r), per: perOf(z) };
    });
    const inR = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.d;
    const s = Object.assign(base, {
      w, d, zones: rects, camZoom: 0.82,
      floorColor(x, y) {
        const zn = rects.find(r => inR(r, x, y));
        if (zn) return tint(zn.color, (x + y) % 2 ? 0.78 : 0.85);
        if (x >= aisleX && x < aisleX + AISLE) return (x + y) % 2 ? '#DCEAF7' : '#CFE2F3';   // lối đi từ cửa lab tới cửa phòng mô hình
        return (x + y) % 2 ? '#F4F7F9' : '#EAF0F4';
      },
      deco: [],
      spawns: { default: { x: aisleX + AISLE / 2, y: d - 1.3 } },
      guide: null
    });
    // góc trống sát tường tây (khu bên trái hẹp hơn khu rộng nhất cùng phía): đặt tủ dụng cụ và bồn rửa
    const gap = rects.find(r => r.left && r.x - X0 >= 2.5);
    if (gap) s.objects.push({ kind: 'shelf', x: 0.15, y: gap.y + 0.4, w: 0.7, d: 2.6, h: 100, solid: true },
      { kind: 'sink', x: X0 + 0.5, y: gap.y + gap.d - 2.6, w: 1.4, d: 1, h: 42, solid: true });
    // tường bắc: bảng tên lab bên trái cửa phòng mô hình, bảng an toàn bên phải; chỉ đặt cửa sổ khi còn chỗ
    const bA = Math.max(0.8, aisleX - 7.4), sB = Math.min(w - 0.6, aisleX + AISLE + 6.2);
    s.deco.push({ kind: 'board', side: 'N', a: bA, b: aisleX - 2.2, lines: [L.icon + ' ' + L.name, nz + ' khu · ' + items.length + ' thí nghiệm', 'Bàn viền vàng: làm được ngay'], head: L.color },
      { kind: 'board', side: 'N', a: aisleX + AISLE + 2.2, b: sB, lines: ['🥽 An toàn', 'Đeo kính bảo hộ', 'Làm theo từng bước'], head: '#E5534B' });
    if (bA >= 4) s.deco.push({ kind: 'window', side: 'N', a: 1, b: 3.6 });
    if (sB <= w - 5) s.deco.push({ kind: 'window', side: 'N', a: w - 4.6, b: w - 2 });
    for (let y = 2.5; y + 2.6 <= Math.max(13.1, d - 2); y += 4) if (!gap || y >= gap.y + 3.2 || y + 2.6 <= gap.y + 0.2) s.deco.push({ kind: 'window', side: 'W', a: y, b: y + 2.6 });
    rects.forEach(zn => {
      // biển tên khu, đặt ở đầu khu sát lối đi
      const fy = zn.y + zn.d - RP;   // mép bắc của hàng bàn đầu tiên (hàng gần cửa lab nhất)
      const sg = { kind: 'zsign', mode: ZSIGN, no: zn.no, name: zn.name, short: zn.short, color: zn.color, left: zn.left, h: 0 };
      if (ZSIGN === 'mat') Object.assign(sg, { x: zn.left ? aisleX - 3.4 : aisleX + AISLE + 0.2, y: fy + 2.15, w: 3.2, d: 1.1, solid: false, flat: true });
      else if (ZSIGN === 'tag') Object.assign(sg, { x: zn.left ? aisleX - 0.6 - BW : aisleX + AISLE + 0.6, y: fy + 1 + BD + 0.02, w: BW, d: 0.02, solid: false });
      else Object.assign(sg, { x: zn.left ? aisleX - 1.9 : aisleX + AISLE + 0.3, y: fy + 3.15, w: 1.6, d: 0.2, solid: true });
      s.objects.push(sg);
      items.filter(it => it.zone === zn.no).forEach((it, k) => {
        const col = k % zn.per, x = zn.left ? aisleX - 0.6 - BW - col * PX : aisleX + AISLE + 0.6 + col * PX, y = fy - Math.floor(k / zn.per) * RI + 1, open = isOpen(it);
        s.objects.push({ kind: 'bench', x, y, w: BW, d: BD, h: 36, exp: open ? it.exp : undefined, code: CODE(it.code), short: it.short, icon: it.icon, zoneColor: zn.color, open, glow: open, solid: true });
        const tr = { x1: x - 0.1, y1: y + BD + 0.1, x2: x + BW + 0.1, y2: y + BD + 0.95, code: CODE(it.code) };   // y1 sát mép bàn: đẩy cần điều khiển áp sát bàn vẫn còn trong vùng, nút không bị tắt
        s.triggers.push(open ? Object.assign(tr, { type: 'bench', exp: it.exp, label: `🔬 ${CODE(it.code)} · ${it.short}` + (it.note ? ` (${it.note})` : '') })
          : Object.assign(tr, { type: 'soon', text: `${CODE(it.code)} · ${it.short}: thí nghiệm đang được xây dựng` }));
      });
    });
    modelDoor(s, L, aisleX + AISLE / 2 - 1.3);
    s.objects.push({ kind: 'plant', x: 0.2, y: 0.3, w: 0.7, d: 0.7, solid: true }, { kind: 'plant', x: w - 1, y: 0.3, w: 0.7, d: 0.7, solid: true },
      { kind: 'plant', x: 0.2, y: d - 1.1, w: 0.7, d: 0.7, solid: true }, { kind: 'plant', x: w - 1, y: d - 1.1, w: 0.7, d: 0.7, solid: true });
    const mx = aisleX;
    s.triggers.push({ x1: mx, y1: d - 0.5, x2: mx + 2, y2: d, type: 'goto', to: 'f' + F, spawn: 'from-' + L.id });
    s.mats.push({ x: mx, y: d - 0.8, w: 2, label: 'Ra hành lang' });
    return s;
  }

  // ---------- phòng mô hình của một lab: phòng nhỏ, các bục xếp lưới 4 cột; thêm id vào L.models là có thêm bục ----------
  function modelRoom7(L) {
    const ms = modelsOf(L), COLS = 4, rows = Math.max(2, Math.ceil(ms.length / COLS)), w = 13, d = Math.ceil(1.4 + rows * 3.4 + 1.6);
    const s = {
      id: modelSceneId(L), title: 'Tầng 4′ · Phòng mô hình · ' + L.name, floor: F, w, d, walls: true, lab7: L.id,
      floorColor(x, y) { return (x + y) % 2 ? '#EEF4FA' : '#E2ECF5'; },
      deco: [
        { kind: 'board', side: 'N', a: 1, b: 5.4, lines: ['🧊 Phòng mô hình', L.icon + ' ' + L.name, ms.length ? 'Đi tới bục để xem' : 'Chưa có mô hình'], head: '#2F80C0' },
        { kind: 'window', side: 'N', a: 6.2, b: 8.8 },
        { kind: 'window', side: 'N', a: 9.6, b: 12.2 },
        { kind: 'window', side: 'W', a: 2, b: 4.6 }
      ],
      objects: [
        { kind: 'plant', x: 0.3, y: d - 1.1, w: 0.8, d: 0.8, solid: true }, { kind: 'plant', x: w - 1.1, y: d - 1.1, w: 0.8, d: 0.8, solid: true },
        { kind: 'plant', x: w - 1.1, y: 0.3, w: 0.8, d: 0.8, solid: true }
      ],
      triggers: [{ x1: 5.5, y1: d - 0.5, x2: 7.5, y2: d, type: 'goto', to: sceneId(L), spawn: 'fromModels' }],
      mats: [{ x: 5.5, y: d - 0.8, w: 2, label: 'Về ' + L.name }], tags: [],
      spawns: { default: { x: 6.5, y: d - 1.4 } },
      guide: null
    };
    ms.forEach((m, k) => {
      const x = 1.5 + (k % COLS) * 2.5, y = 1.5 + Math.floor(k / COLS) * 3.5;
      s.objects.push({ kind: 'stand', x, y, w: 1, d: 1, h: 26, icon: m.icon, no: m.no, short: m.short, model: m.id, solid: true });
      s.triggers.push({ x1: x - 0.35, y1: y + 1, x2: x + 1.35, y2: y + 1.8, type: 'model', model: m.id });
    });
    return s;
  }

  S['f' + F] = corridor();
  NL.LABS7.forEach(L => { S[sceneId(L)] = labRoom(L); S[modelSceneId(L)] = modelRoom7(L); });

  // ----- biển tên khu ở bản 2D -----
  function drawZoneSign(c, o) {
    const F2 = (sz, wt) => `${wt || 800} ${sz}px 'Baloo 2', sans-serif`;
    if (o.mode === 'mat') {            // thảm sơn trên sàn, chữ nằm theo mặt sàn
      const quad = (x0, y0, x1, y1) => { const P = [NL.iso(x0, y0), NL.iso(x1, y0), NL.iso(x1, y1), NL.iso(x0, y1)]; c.beginPath(); c.moveTo(P[0].x, P[0].y); P.slice(1).forEach(q => c.lineTo(q.x, q.y)); c.closePath(); };
      const m = NL.iso(o.x + o.w / 2, o.y + o.d / 2);
      quad(o.x, o.y, o.x + o.w, o.y + o.d); c.fillStyle = o.color; c.fill();
      quad(o.x + 0.1, o.y + 0.1, o.x + o.w - 0.1, o.y + o.d - 0.1); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.stroke();
      c.save(); c.translate(m.x, m.y); c.transform(0.9, 0.45, -0.9, 0.45, 0, 0);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = F2(16); c.fillText('KHU ' + o.no, 0, -9); c.font = F2(12.5, 700); c.fillText(o.short, 0, 9);
      c.restore(); return;
    }
    if (o.mode === 'tag') {            // thẻ tên khu xếp ngay trên thẻ của bàn đầu dãy
      const q = NL.iso(o.x + o.w / 2, o.y - 0.52);
      NL.pill(c, q.x, q.y - 36 - 46 - 23, 'Khu ' + o.no + ' · ' + o.name, '#FFFFFF', o.color, 13);
      return;
    }
    // bảng đứng thấp: hai chân ngắn, mặt bảng có dải màu khu ghi "KHU n", bên dưới là tên khu
    const q = NL.iso(o.x + o.w / 2, o.y + o.d / 2), W = 122, H = 40, top = q.y - 16 - H, lf = q.x - W / 2;
    c.fillStyle = '#8FA3B5'; c.fillRect(q.x - 40, q.y - 18, 4, 18); c.fillRect(q.x + 36, q.y - 18, 4, 18);
    c.fillStyle = 'rgba(31,58,86,.14)'; c.beginPath(); c.ellipse(q.x, q.y + 1, 50, 7, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; NL.rr(c, lf, top, W, H, 9); c.fill();
    c.save(); NL.rr(c, lf, top, W, H, 9); c.clip(); c.fillStyle = o.color; c.fillRect(lf, top, W, 18); c.restore();
    c.strokeStyle = o.color; c.lineWidth = 2; NL.rr(c, lf, top, W, H, 9); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#fff'; c.font = F2(12.5); c.fillText('KHU ' + o.no, q.x, top + 10);
    c.fillStyle = '#1F4E79'; c.font = F2(11.5, 700); c.fillText(o.short, q.x, top + 29.5);
  }

  // Bản 2D: mỗi bàn có biểu tượng thí nghiệm và thẻ "mã · tên". Thẻ mang màu của khu. Bàn làm được ngay có viền sáng vàng.
  const drawBase = NL.drawObject;
  NL.drawObject = function (c, o, t) {
    if (o.kind === 'zsign') { drawZoneSign(c, o); return; }
    if (!o.code) { drawBase(c, o, t); return; }
    const p = NL.iso(o.x + o.w / 2, o.y + o.d / 2), top = p.y - o.h, text = o.code + ' · ' + o.short;
    if (o.open) drawBase(c, o, t);
    else {
      NL.box(c, o.x, o.y, o.w, o.d, o.h, '#E8EEF3', { top: '#FFFFFF' });
      c.font = "26px 'Segoe UI Emoji','Apple Color Emoji',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(o.icon || '🧪', p.x, top - 4);
    }
    NL.pill(c, p.x, top - 46, text, o.zoneColor, '#fff', 12);
  };

  // Tên ngắn của các cảnh mới cho màn hình giáo viên
  NL.SCENE_SHORT_EXTRA = Object.assign({ ['f' + F]: 'T4′' }, Object.fromEntries(NL.LABS7.map(L => [sceneId(L), L.name])), Object.fromEntries(NL.LABS7.map(L => [modelSceneId(L), 'Mô hình · ' + L.name.replace('Lab ', '')])));
  NL.TEACHER_FLOORS_EXTRA = [['f' + F, 'T4′ Sinh']].concat(NL.LABS7.map(L => [sceneId(L), L.name.replace('Lab ', '')]));
})();
