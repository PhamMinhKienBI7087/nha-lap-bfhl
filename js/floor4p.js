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
    { id: 'vsv', name: 'Lab Vi sinh vật học', icon: '🦠', color: '#2BB6A8', models: [],
      zones: ['1. Quan sát và phương pháp nghiên cứu vi sinh vật', '2. Nuôi cấy và sinh trưởng', '3. Trao đổi chất ở vi sinh vật', '4. Virus'],
      zoneShort: ['Quan sát', 'Nuôi cấy', 'Trao đổi chất', 'Virus'],
      perRow: [2, 2, 2, 2] },   // mỗi khu 4 bàn, hai dãy, mỗi dãy hai bàn (cùng kiểu lab Tế bào học)
    { id: 'sltv', name: 'Lab Sinh lí thực vật', icon: '🌱', color: '#3FB37F', models: ['M6'],
      zones: ['1. Trao đổi nước và khoáng', '2. Quang hợp', '3. Hô hấp', '4. Cảm ứng', '5. Sinh trưởng và phát triển', '6. Sinh sản'],
      zoneShort: ['Nước, khoáng', 'Quang hợp', 'Hô hấp', 'Cảm ứng', 'Sinh trưởng', 'Sinh sản'],
      perRow: [3, 2, 2, 3, 3, 2] },   // 30 thí nghiệm, 6 khu (khu 6 gộp giâm cành và chiết cành, 16/12/2026)
    { id: 'sldv', name: 'Lab Sinh lí động vật', icon: '🫀', color: '#E5534B', models: ['M3', 'M4', 'M5', 'M7', 'M9'],
      zones: ['1. Dinh dưỡng và tiêu hóa', '2. Hô hấp', '3. Tuần hoàn', '4. Miễn dịch', '5. Bài tiết và cân bằng nội môi', '6. Thần kinh và tập tính', '7. Sinh trưởng và phát triển'],
      zoneShort: ['Tiêu hóa', 'Hô hấp', 'Tuần hoàn', 'Miễn dịch', 'Bài tiết, nội môi', 'Thần kinh', 'Sinh trưởng'],
      perRow: [2, 2, 3, 2, 2, 3, 2] },   // 32 thí nghiệm, 7 khu
    { id: 'dtth', name: 'Lab Di truyền – Tiến hóa', icon: '🧬', color: '#3D8BD9', models: ['M10'],
      zones: ['1. Di truyền phân tử', '2. Di truyền nhiễm sắc thể và gene ngoài nhân', '3. Biến dị', '4. Di truyền quần thể và di truyền học người', '5. Tiến hóa'],
      zoneShort: ['Di truyền phân tử', 'Di truyền NST', 'Biến dị', 'Di truyền quần thể', 'Tiến hóa'],
      perRow: [3, 3, 2, 2, 3] },   // 26 thí nghiệm, 5 khu (bảng thống kê 14/12/2026)
    { id: 'sth', name: 'Lab Sinh thái học', icon: '🌳', color: '#6B9E3A', models: ['M8'],
      zones: ['1. Môi trường và nhân tố sinh thái', '2. Quần thể', '3. Quần xã', '4. Hệ sinh thái'],
      zoneShort: ['Nhân tố sinh thái', 'Quần thể', 'Quần xã', 'Hệ sinh thái'],
      perRow: [3, 3, 3, 3] }   // 24 thí nghiệm, 4 khu
  ];
  const ZONE_COLORS = ['#4FA8E0', '#F2A93B', '#E86A92', '#9B6BD6', '#2BB6A8', '#3FB37F'];

  // Danh mục thí nghiệm. zone: số thứ tự khu (1, 2, …). name: tên đầy đủ theo bảng thống kê (24 thí nghiệm lab Hóa sinh, thầy Kiên duyệt 14/12/2026).
  // short: tên ngắn hiện trên thẻ của bàn (nên dưới 24 kí tự). icon: biểu tượng đặt trên bàn. src: 'SGK' hoặc 'Đề xuất'. exp: id thí nghiệm đã có trên web (bỏ trống nếu chưa làm).
  NL.LAB_ITEMS = [
    { lab: 'hs', zone: 1, code: '1.1', icon: '🍃', short: 'Nhận biết ion khoáng trong tro', desc: 'Đốt mẫu thực vật thành tro, hoà tan rồi nhỏ từng thuốc thử; mỗi ion khoáng cho một kết tủa hoặc một màu đặc trưng để nhận biết.', name: 'Nhận biết ion khoáng trong tro thực vật bằng phản ứng tạo tủa hoặc màu đặc trưng', src: 'Đề xuất' },
    { lab: 'hs', zone: 1, code: '1.2', icon: '💧', short: 'Tính chất của nước', desc: 'Thả ghim nổi trên mặt nước, quan sát nước dâng trong ống mao dẫn và hoà tan các chất khác nhau để thấy sức căng bề mặt, mao dẫn và tính phân cực của nước.', name: 'Tính chất của nước: sức căng bề mặt, mao dẫn, dung môi của chất phân cực', src: 'Đề xuất' },
    { lab: 'hs', zone: 1, code: '1.3', icon: '🌡️', short: 'Nhiệt dung riêng của nước', desc: 'Đun nước và dầu ăn cùng khối lượng, cùng nhiệt lượng, theo dõi nhiệt độ để so sánh nhiệt dung riêng.', name: 'Nhiệt dung riêng cao của nước: đun nóng nước và dầu ăn cùng khối lượng, cùng nhiệt lượng', src: 'Đề xuất' },
    { lab: 'hs', zone: 1, code: '1.4', icon: '⚛️', short: 'Nhận biết nguyên tố C, H, N', desc: 'Đốt và nung mẫu sinh học với vôi tôi xút; than, hơi nước và khí NH₃ lần lượt chứng minh mẫu có C, H, N.', name: 'Nhận biết các nguyên tố C, H, N trong chất hữu cơ của mẫu sinh học (đốt, nung với vôi tôi xút)', src: 'Đề xuất' },
    { lab: 'hs', zone: 2, code: '2.1', icon: '🍬', short: 'Nhận biết đường khử và phản ứng thủy phân', desc: 'Đun các loại đường với thuốc thử Benedict; đường khử cho tủa đỏ gạch, sucrose chỉ cho tủa sau khi thuỷ phân bằng acid.', name: 'Nhận biết đường khử bằng phép thử Benedict: glucose, fructose, galactose, maltose; sucrose trước và sau thuỷ phân bằng acid; tinh bột', src: 'SGK' },
    { lab: 'hs', zone: 2, code: '2.2', icon: '🥔', short: 'Nhận biết tinh bột', desc: 'Nhỏ dung dịch iodine vào các mẫu; mẫu có tinh bột chuyển xanh tím.', name: 'Nhận biết tinh bột bằng dung dịch iodine', src: 'Đề xuất' },
    { lab: 'hs', zone: 2, code: '2.3', icon: '⏱️', short: 'Thủy phân tinh bột', desc: 'Đun tinh bột với acid, lấy mẫu theo thời gian thử iodine và Benedict để thấy tinh bột thuỷ phân dần thành đường.', name: 'Thuỷ phân tinh bột bằng acid, theo dõi bằng iodine và Benedict theo thời gian', src: 'Đề xuất' },
    { lab: 'hs', zone: 2, code: '2.4', icon: '🍯', short: 'Phân biệt glucose và fructose', desc: 'Đun hai loại đường với thuốc thử Seliwanoff; fructose nhanh chóng cho màu đỏ anh đào, glucose chỉ hồng nhạt khi đun lâu.', name: 'Phân biệt glucose và fructose bằng phép thử Seliwanoff (resorcinol + HCl)', src: 'Đề xuất' },
    { lab: 'hs', zone: 3, code: '3.1', icon: '🥛', short: 'Phép thử nhũ tương', desc: 'Hoà mẫu trong ethanol rồi rót vào nước; mẫu có lipid làm dung dịch trắng đục như sữa.', name: 'Nhận biết lipid bằng phép thử nhũ tương', src: 'SGK' },
    { lab: 'hs', zone: 3, code: '3.2', icon: '📄', short: 'Vết trong mờ', desc: 'Nhỏ dầu và nước lên giấy rồi để khô; dầu để lại vết trong mờ, nước thì không.', name: 'Vết trong mờ trên giấy', src: 'Đề xuất' },
    { lab: 'hs', zone: 3, code: '3.3', icon: '🔴', short: 'Nhận biết lipid bằng Sudan III', desc: 'Nhỏ Sudan III vào hỗn hợp dầu và nước; lớp dầu bắt màu đỏ cam.', name: 'Nhuộm lipid bằng Sudan III', src: 'Đề xuất' },
    { lab: 'hs', zone: 3, code: '3.4', icon: '🧼', short: 'Phản ứng xà phòng hóa', desc: 'Đun dầu ăn với NaOH rồi lắc với nước thấy tạo bọt; chất béo bị thuỷ phân thành glycerol và muối của acid béo.', name: 'Xà phòng hoá chất béo: đun dầu ăn với dung dịch NaOH', src: 'Đề xuất' },
    { lab: 'hs', zone: 4, code: '4.1', icon: '🧬', short: 'Tách chiết DNA', desc: 'Nghiền gan, phá màng bằng chất tẩy rửa và muối, thêm cồn lạnh để DNA kết tủa thành sợi trắng.', name: 'Tách chiết DNA từ gan gà hoặc gan lợn', src: 'SGK' },
    { lab: 'hs', zone: 4, code: '4.2', icon: '🧪', short: 'Phân biệt DNA và RNA', desc: 'Đun mẫu với diphenylamine và orcinol; đường deoxyribose của DNA cho màu xanh lam, đường ribose của RNA cho màu xanh lục.', name: 'Phân biệt DNA và RNA bằng phản ứng diphenylamine (Dische) và orcinol (Bial)', src: 'Đề xuất' },
    { lab: 'hs', zone: 4, code: '4.3', icon: '🔬', short: 'Phân biệt DNA và RNA trong tế bào', desc: 'Nhuộm tiêu bản bằng methyl green – pyronin; nhân bắt màu xanh lục (DNA), nhân con và tế bào chất bắt màu hồng đỏ (RNA).', name: 'Nhuộm kép methyl green – pyronin: xác định vị trí DNA và RNA trong tế bào (biểu bì vảy hành hoặc niêm mạc miệng)', src: 'Đề xuất' },
    { lab: 'hs', zone: 4, code: '4.4', icon: '📈', short: 'Nhiệt độ nóng chảy của DNA', desc: 'Đun DNA, đo độ hấp thụ ánh sáng 260 nm theo nhiệt độ để tìm Tm; dựng đường chuẩn Tm theo % G–C rồi suy ra % G–C của mẫu lạ.', name: 'Đo nhiệt độ nóng chảy (Tm) của DNA bằng đường cong hấp thụ ánh sáng 260 nm; dựng đường chuẩn Tm theo % G–C rồi suy ra % G–C của mẫu chưa biết', src: 'Đề xuất' },
    { lab: 'hs', zone: 5, code: '5.1', icon: '🥚', short: 'Phản ứng Biuret', desc: 'Nhỏ thuốc thử Biuret vào mẫu; mẫu có protein chuyển màu tím.', name: 'Nhận biết protein bằng phép thử Biuret', src: 'SGK' },
    { lab: 'hs', zone: 5, code: '5.2', icon: '🍳', short: 'Biến tính protein', desc: 'Đun nóng, thêm acid hoặc cồn vào lòng trắng trứng; protein đông tụ và không trở lại như cũ.', name: 'Biến tính protein bởi nhiệt độ, acid, cồn', src: 'Đề xuất' },
    { lab: 'hs', zone: 5, code: '5.3', icon: '🟣', short: 'Phản ứng nhận biết amino acid', desc: 'Đun mẫu với ninhydrin; amino acid cho màu tím xanh, riêng proline cho màu vàng.', name: 'Nhận biết amino acid bằng ninhydrin', src: 'Đề xuất' },
    { lab: 'hs', zone: 5, code: '5.4', icon: '🧂', short: 'Kết tủa protein bằng muối', desc: 'Thêm (NH₄)₂SO₄ bão hoà vào lòng trắng trứng thấy tủa, thêm nước thì tủa tan lại; so sánh với protein biến tính.', name: 'Kết tủa protein bằng muối (NH₄)₂SO₄ bão hoà và hoà tan lại khi thêm nước', src: 'Đề xuất' },
    { lab: 'hs', zone: 6, code: '6.1', icon: '🍚', short: 'Yếu tố ảnh hưởng đến amylase', desc: 'Ủ tinh bột với amylase ở các nhiệt độ và pH khác nhau, thử iodine theo thời gian để tìm điều kiện enzyme hoạt động mạnh nhất.', name: 'Ảnh hưởng của nhiệt độ và pH đến hoạt tính thuỷ phân tinh bột của amylase', src: 'SGK' },
    { lab: 'hs', zone: 6, code: '6.2', icon: '⚗️', short: 'Enzyme và cơ chất', desc: 'Thay đổi lượng enzyme và lượng cơ chất, đo tốc độ phản ứng để thấy đồ thị tăng rồi chững lại khi bão hoà.', name: 'Ảnh hưởng của nồng độ enzyme và nồng độ cơ chất đến tốc độ phản ứng', src: 'Đề xuất' },
    { lab: 'hs', zone: 6, code: '6.3', icon: '🚦', short: 'Chất ức chế, chất hoạt hóa', desc: 'Thêm Cu²⁺ hoặc Cl⁻ vào ống chứa amylase nước bọt, so sánh thời gian mất màu iodine giữa các ống.', name: 'Chất ức chế và chất hoạt hoá enzyme (Cu²⁺ ức chế, Cl⁻ hoạt hoá amylase nước bọt)', src: 'Đề xuất' },
    { lab: 'hs', zone: 6, code: '6.4', icon: '🧺', short: 'Enzyme trong bột giặt', desc: 'Giặt vết lòng trắng trứng bằng bột giặt có và không có enzyme, ở nước lạnh, ấm, nóng; so sánh mức độ sạch.', name: 'Enzyme trong bột giặt phân huỷ vết bẩn protein', src: 'Đề xuất' },
    // Lab Tế bào học: 18 thí nghiệm theo bảng thống kê (đọc ngày 14/12/2026). 4.3 và 4.4 trong bảng còn ghi "Chờ thầy duyệt", đưa vào theo lời thầy ngày 14/12/2026.
    { lab: 'tb', zone: 1, code: '1.1', icon: '🔬', short: 'Sử dụng kính hiển vi', desc: 'Đặt chữ "e" cắt từ giấy báo lên bàn kính, chỉnh tiêu cự và đổi vật kính để thấy ảnh bị lộn ngược và tính độ phóng đại.', name: 'Làm quen kính hiển vi quang học với tiêu bản chữ "e" cắt từ giấy báo: chỉnh tiêu cự, quan sát ảnh ngược, tính độ phóng đại', src: 'Đề xuất' },
    { lab: 'tb', zone: 1, code: '1.2', icon: '🦠', short: 'Quan sát tế bào vi khuẩn', desc: 'Làm tiêu bản từ nước dưa, nhuộm xanh methylene, quan sát hình dạng của tế bào nhân sơ.', name: 'Làm tiêu bản, quan sát tế bào nhân sơ (vi khuẩn trong nước dưa, nhuộm xanh methylene)', src: 'SGK' },
    { lab: 'tb', zone: 1, code: '1.3', icon: '🧅', short: 'Quan sát tế bào biểu bì thực vật', desc: 'Bóc biểu bì vảy hành làm tiêu bản, quan sát thành tế bào, nhân và tế bào chất.', name: 'Làm tiêu bản, quan sát tế bào nhân thực: biểu bì vảy hành', src: 'SGK' },
    { lab: 'tb', zone: 1, code: '1.4', icon: '👄', short: 'Quan sát tế bào niêm mạc miệng', desc: 'Cạo nhẹ niêm mạc miệng, nhuộm xanh methylene, so sánh với tế bào vảy hành để thấy khác biệt giữa tế bào động vật và thực vật.', name: 'Quan sát tế bào niêm mạc miệng (nhuộm xanh methylene), so sánh với tế bào thực vật', src: 'Đề xuất' },
    { lab: 'tb', zone: 1, code: '1.5', icon: '📏', short: 'Đo kích thước tế bào', desc: 'Hiệu chuẩn thước đo thị kính bằng thước vật kính rồi đo chiều dài tế bào ra micromet.', name: 'Đo kích thước tế bào bằng thước đo thị kính (trắc vi thị kính)', src: 'Đề xuất' },
    { lab: 'tb', zone: 1, code: '1.6', icon: '🌼', short: 'Quan sát hạt phấn', desc: 'Rắc hạt phấn bí ngô hoặc dâm bụt lên lam kính, quan sát lớp vỏ có nhiều gai nhọn của hạt phấn.', name: 'Làm tiêu bản, quan sát hạt phấn hoa có gai (bí ngô, dâm bụt)', src: 'Đề xuất' },
    { lab: 'tb', zone: 2, code: '2.1', icon: '🍃', short: 'Co và phản co nguyên sinh', desc: 'Nhỏ NaCl vào biểu bì lá thài lài tía để tế bào co nguyên sinh, rồi nhỏ nước cất để tế bào phản co.', name: 'Co và phản co nguyên sinh (biểu bì lá thài lài tía: nhỏ NaCl rồi nhỏ nước cất)', src: 'SGK', exp: '2B' },
    { lab: 'tb', zone: 2, code: '2.2', icon: '🌱', short: 'Tính thấm chọn lọc của màng tế bào', desc: 'Ngâm mầm giá đỗ sống và mầm đã ngâm nước sôi trong xanh methylene 0,5%; tế bào của mầm sống hầu như không bắt màu vì màng tế bào còn tính thấm chọn lọc.', name: 'Tính thấm có chọn lọc của màng tế bào sống: mầm giá đỗ sống và mầm đã ngâm nước sôi ngâm trong xanh methylene', src: 'Đề xuất' },
    { lab: 'tb', zone: 2, code: '2.3', icon: '🌡️', short: 'Ảnh hưởng của nhiệt độ đến màng tế bào', desc: 'Ngâm lát củ dền ở các nhiệt độ khác nhau; nhiệt độ càng cao, màng càng hỏng, sắc tố đỏ rỉ ra càng nhiều.', name: 'Ảnh hưởng của nhiệt độ đến tính thấm của màng (củ dền đỏ)', src: 'Đề xuất' },
    { lab: 'tb', zone: 2, code: '2.4', icon: '👟', short: 'Thực bào ở trùng giày', desc: 'Cho trùng giày ăn nấm men đã nhuộm đỏ congo, quan sát không bào tiêu hoá hình thành và đổi màu khi bị acid hoá.', name: 'Thực bào ở trùng giày: cho trùng giày ăn tế bào nấm men đã nhuộm đỏ congo', src: 'Đề xuất' },
    { lab: 'tb', zone: 3, code: '3.1', icon: '🧬', short: 'Quan sát tiêu bản nguyên phân', desc: 'Nhuộm đầu rễ hành bằng acetocarmine, ép tiêu bản và tìm tế bào ở các kì của nguyên phân.', name: 'Làm, quan sát tiêu bản nguyên phân (đầu rễ hành, acetocarmine)', src: 'SGK', exp: '2I' },
    { lab: 'tb', zone: 3, code: '3.2', icon: '🦗', short: 'Quan sát tiêu bản giảm phân', desc: 'Làm tiêu bản ống sinh tinh châu chấu đực Oxya chinensis (2n = 23), quan sát các kì của giảm phân.', name: 'Làm, quan sát tiêu bản giảm phân (ống sinh tinh châu chấu)', src: 'SGK' },
    { lab: 'tb', zone: 3, code: '3.3', icon: '🔢', short: 'Chỉ số nguyên phân', desc: 'Đếm tế bào ở từng kì trên tiêu bản đầu rễ hành, tính tỉ lệ tế bào đang phân chia.', name: 'Tính chỉ số nguyên phân trên tiêu bản đầu rễ hành', src: 'Đề xuất' },
    { lab: 'tb', zone: 3, code: '3.4', icon: '🧫', short: 'Ức chế tiếp xúc ở tế bào', desc: 'Nuôi cấy tế bào bình thường và tế bào ung thư; tế bào bình thường ngừng phân chia khi phủ kín đáy đĩa, tế bào ung thư tiếp tục chồng đống.', name: 'Ức chế tiếp xúc: nuôi cấy tế bào bình thường và tế bào ung thư (mô phỏng)', src: 'Đề xuất' },
    { lab: 'tb', zone: 4, code: '4.1', icon: '🐑', short: 'Nhân bản vô tính', desc: 'Cấy nhân tế bào sinh dưỡng vào trứng đã mất nhân; con sinh ra mang đặc điểm của loài cho nhân.', name: 'Nhân bản vô tính bằng chuyển nhân: cấy nhân tế bào sinh dưỡng vào trứng đã mất nhân (ếch; cừu Dolly)', src: 'SGK' },
    { lab: 'tb', zone: 4, code: '4.2', icon: '🌱', short: 'Nuôi cấy mô thực vật', desc: 'Khử trùng mẫu, nuôi trên môi trường có hormone để tạo mô sẹo rồi tái sinh thành cây con.', name: 'Nuôi cấy mô tế bào thực vật (mô phỏng các bước vi nhân giống)', src: 'Đề xuất' },
    { lab: 'tb', zone: 4, code: '4.3', icon: '💉', short: 'Biệt hóa tế bào gốc', desc: 'Nuôi tế bào gốc với các chất cảm ứng để biệt hoá thành tế bào tiết insulin, dùng chữa đái tháo đường type 1.', name: 'Liệu pháp tế bào gốc: biệt hoá tế bào gốc thành tế bào tiết insulin để chữa đái tháo đường type 1 (mô phỏng)', src: 'SGK' },
    { lab: 'tb', zone: 4, code: '4.4', icon: '🌿', short: 'Lai tế bào sinh dưỡng', desc: 'Loại thành cellulose để tạo tế bào trần, dung hợp tế bào trần của hai loài thực vật rồi nuôi thành cây lai.', name: 'Lai tế bào sinh dưỡng: loại thành cellulose, dung hợp tế bào trần của hai loài thực vật để tạo cây lai khác loài (mô phỏng)', src: 'SGK' },
    // Lab Vi sinh vật học: 16 thí nghiệm theo bảng thống kê (đọc ngày 14/12/2026). Biểu tượng bàn do em chọn; thầy sửa nếu cần.
    { lab: 'vsv', zone: 1, code: '1.1', icon: '🟣', short: 'Nhuộm Gram', desc: 'Cố định vết bôi, nhuộm tím gentian, Lugol, tẩy cồn rồi nhuộm safranin; vi khuẩn Gram dương giữ màu tím, Gram âm bắt màu đỏ.', name: 'Nhuộm Gram phân biệt vi khuẩn Gram dương và Gram âm', src: 'SGK' },
    { lab: 'vsv', zone: 1, code: '1.2', icon: '🍞', short: 'Đếm tế bào nấm men', desc: 'Nhuộm xanh methylene, đếm tế bào nấm men trên buồng đếm hồng cầu để tính mật độ và tỉ lệ tế bào sống.', name: 'Quan sát và đếm số lượng tế bào nấm men bằng buồng đếm hồng cầu (nhuộm xanh methylene)', src: 'Đề xuất' },
    { lab: 'vsv', zone: 1, code: '1.3', icon: '🍄', short: 'Quan sát nấm mốc', desc: 'Quan sát mốc trên bánh mì dưới kính hiển vi: sợi nấm và túi bào tử.', name: 'Quan sát nấm mốc trên bánh mì: sợi nấm, túi bào tử', src: 'Đề xuất' },
    { lab: 'vsv', zone: 1, code: '1.4', icon: '💧', short: 'Quan sát vi sinh vật trong nước ao', desc: 'Quan sát giọt nước ao, phân biệt tảo, trùng roi, trùng giày theo hình dạng, cách di chuyển và có hay không có lục lạp.', name: 'Quan sát vi sinh vật nhân thực trong giọt nước ao: tảo đơn bào, trùng roi, trùng giày', src: 'Đề xuất' },
    { lab: 'vsv', zone: 2, code: '2.1', icon: '🧫', short: 'Phân lập vi khuẩn', desc: 'Pha loãng mẫu nhiều lần rồi cấy vô trùng lên đĩa thạch để được các khuẩn lạc riêng rẽ, đếm được.', name: 'Phân lập vi khuẩn: pha loãng mẫu và cấy lên đĩa thạch để tạo khuẩn lạc riêng rẽ (kĩ thuật vô trùng)', src: 'SGK' },
    { lab: 'vsv', zone: 2, code: '2.2', icon: '📈', short: 'Nuôi cấy không liên tục', desc: 'Đếm nấm men theo thời gian trong bình nuôi cấy không bổ sung dinh dưỡng, vẽ đường cong gồm 4 pha.', name: 'Đường cong sinh trưởng của nấm men trong nuôi cấy không liên tục (đếm bằng buồng đếm hồng cầu)', src: 'Đề xuất' },
    { lab: 'vsv', zone: 2, code: '2.3', icon: '⚙️', short: 'Nuôi cấy liên tục', desc: 'Chỉnh tốc độ dòng môi trường vào – ra của nồi lên men để giữ quần thể ổn định; dòng quá nhanh thì vi sinh vật bị rửa trôi, quá chậm thì sinh khối ứ lại.', name: 'Nuôi cấy liên tục trong nồi lên men (bioreactor): điều chỉnh tốc độ dòng môi trường vào – ra để giữ quần thể ổn định, so sánh với nuôi cấy không liên tục', src: 'SGK' },
    { lab: 'vsv', zone: 2, code: '2.4', icon: '🌡️', short: 'Yếu tố ảnh hưởng đến sinh trưởng của vi sinh vật', desc: 'Nuôi vi sinh vật ở các nhiệt độ, pH, nồng độ muối và đường khác nhau, so sánh mức sinh trưởng.', name: 'Ảnh hưởng của nhiệt độ, pH, nồng độ muối hoặc đường đến sinh trưởng của vi sinh vật', src: 'Đề xuất' },
    { lab: 'vsv', zone: 3, code: '3.1', icon: '🥔', short: 'Phân giải tinh bột và protein', desc: 'Cấy vi khuẩn lên thạch tinh bột và thạch sữa; vòng sáng hoặc vòng trong quanh khuẩn lạc cho thấy enzyme được tiết ra ngoài.', name: 'Phân giải tinh bột và protein của vi khuẩn trên đĩa thạch: vòng phân giải quanh khuẩn lạc', src: 'Đề xuất' },
    { lab: 'vsv', zone: 3, code: '3.2', icon: '🫧', short: 'Lên men đường', desc: 'Cấy vi khuẩn vào các ống đường có phenol đỏ và ống Durham; ống tạo acid chuyển vàng, ống tạo khí có bọt trong ống Durham.', name: 'Khả năng lên men các loại đường của vi khuẩn: ống nghiệm chứa đường, chỉ thị phenol đỏ và ống Durham', src: 'Đề xuất' },
    { lab: 'vsv', zone: 3, code: '3.3', icon: '🧪', short: 'Phân giải urea', desc: 'Cấy vi khuẩn vào môi trường chứa urea và phenol đỏ; NH₃ sinh ra làm môi trường chuyển hồng đậm.', name: 'Vi khuẩn phân giải urea: môi trường chứa urea và chỉ thị phenol đỏ', src: 'Đề xuất' },
    { lab: 'vsv', zone: 3, code: '3.4', icon: '📄', short: 'Phân giải cellulose', desc: 'Đặt dải giấy lọc trong ống môi trường có đất; vi sinh vật phân giải cellulose làm giấy mủn rồi đứt.', name: 'Vi sinh vật phân giải cellulose: giấy lọc trong ống nghiệm môi trường có bổ sung đất', src: 'Đề xuất' },
    { lab: 'vsv', zone: 4, code: '4.1', icon: '🍃', short: 'Phát hiện virus gây bệnh khảm thuốc lá', desc: 'Lọc dịch lá thuốc lá bệnh qua nến lọc vi khuẩn rồi xát lên lá khoẻ; lá vẫn bị bệnh khảm (Ivanovsky, 1892).', name: 'Ivanovsky (1892): dịch lá thuốc lá bệnh sau khi lọc qua nến lọc vi khuẩn vẫn gây bệnh khảm cho cây khoẻ', src: 'Đề xuất' },
    { lab: 'vsv', zone: 4, code: '4.2', icon: '🔵', short: 'Vết tan của thể thực khuẩn', desc: 'Nhỏ dịch thể thực khuẩn lên thảm vi khuẩn mọc kín đĩa; sau một đêm xuất hiện các đốm trong là nơi vi khuẩn bị phá tan.', name: 'Vết tan của thể thực khuẩn trên thảm vi khuẩn', src: 'Đề xuất' },
    { lab: 'vsv', zone: 4, code: '4.3', icon: '🐔', short: 'Dùng thể thực khuẩn chữa bệnh ở gà', desc: 'Dùng thể thực khuẩn tiêu diệt Salmonella gallinarum gây bệnh ở gà (D\'Herelle); so sánh đàn được và không được xử lí.', name: 'D\'Herelle dùng thể thực khuẩn tiêu diệt vi khuẩn Salmonella gallinarum gây bệnh ở gà', src: 'SGK' },
    { lab: 'sltv', zone: 1, code: '1.1', icon: '💧', short: 'Sự hút nước của rễ', desc: 'Bố trí cây trong bình nước có đánh dấu mực nước, theo dõi lượng nước giảm theo thời gian để chứng minh rễ hút nước.', name: 'Chứng minh sự hấp thụ nước ở rễ', src: 'SGK' },
    { lab: 'sltv', zone: 1, code: '1.2', icon: '🌿', short: 'Vận chuyển nước trong thân', desc: 'Cắm cành vào nước pha màu, theo dõi màu đi lên thân và lá; cắt ngang thân thấy mạch gỗ bắt màu.', name: 'Chứng minh sự vận chuyển nước trong thân', src: 'SGK' },
    { lab: 'sltv', zone: 1, code: '1.3', icon: '💨', short: 'Thoát hơi nước ở lá', desc: 'Bọc túi nilon quanh cành lá và để ngoài sáng; hơi nước đọng thành giọt trong túi.', name: 'Chứng minh sự thoát hơi nước ở lá', src: 'SGK' },
    { lab: 'sltv', zone: 1, code: '1.4', icon: '🔬', short: 'Quan sát khí khổng', desc: 'Bóc biểu bì lá làm tiêu bản, quan sát tế bào hạt đậu và khe khí khổng.', name: 'Quan sát cấu tạo khí khổng ở lá', src: 'SGK' },
    { lab: 'sltv', zone: 1, code: '1.5', icon: '🥀', short: 'Triệu chứng thiếu khoáng', desc: 'Trồng cây trong dung dịch đủ chất và các dung dịch thiếu N, P, K, Mg; so sánh triệu chứng trên lá và thân.', name: 'Quan sát biểu hiện của cây thiếu khoáng: trồng cây trong dung dịch đủ chất và dung dịch thiếu N, P, K, Mg', src: 'Đề xuất' },
    { lab: 'sltv', zone: 1, code: '1.6', icon: '📄', short: 'Đo thoát hơi nước bằng giấy cobalt chloride', desc: 'Áp giấy cobalt chloride lên hai mặt lá; mặt nào làm giấy chuyển hồng nhanh hơn là mặt thoát hơi nước mạnh hơn.', name: 'So sánh tốc độ thoát hơi nước ở hai mặt lá bằng giấy cobalt chloride', src: 'Đề xuất' },
    { lab: 'sltv', zone: 2, code: '2.1', icon: '🟢', short: 'Quan sát lục lạp', desc: 'Làm tiêu bản lá rong mái chèo, quan sát hình dạng và vị trí của lục lạp trong tế bào.', name: 'Quan sát lục lạp trong tế bào (rong mái chèo, thài lài tía)', src: 'SGK' },
    { lab: 'sltv', zone: 2, code: '2.2', icon: '🎨', short: 'Tách chiết sắc tố lá', desc: 'Chiết sắc tố lá bằng acetone 80%, chạy sắc kí giấy để tách chlorophyll a, chlorophyll b, carotene và xanthophyll.', name: 'Tách chiết sắc tố lá bằng acetone 80% và sắc kí giấy', src: 'SGK' },
    { lab: 'sltv', zone: 2, code: '2.3', icon: '🫧', short: 'Sự thải O₂ và các yếu tố ảnh hưởng đến quang hợp', desc: 'Đặt rong đuôi chó dưới ánh sáng, thu khí sinh ra và thử bằng que đóm còn tàn đỏ.', name: 'Sự thải O₂ và ảnh hưởng của cường độ ánh sáng, nhiệt độ, nồng độ CO₂ (NaHCO₃) đến quang hợp (rong đuôi chó: đếm bọt khí, thử khí bằng que đóm)', src: 'SGK', exp: '2A' },
    { lab: 'sltv', zone: 2, code: '2.4', icon: '🌈', short: 'Ảnh hưởng của vùng quang phổ tới quang hợp', desc: 'Chiếu dải quang phổ qua lăng kính lên sợi tảo trong giọt nước có vi khuẩn hiếu khí; vi khuẩn tập trung ở vùng ánh sáng đỏ và xanh tím, nơi tảo thải nhiều O₂ nhất.', name: 'Quang hợp ở các vùng quang phổ (thí nghiệm của Engelmann, 1882)', src: 'Đề xuất' },
    { lab: 'sltv', zone: 3, code: '3.1', icon: '🫘', short: 'Hô hấp thải CO₂', desc: 'Đặt hạt nảy mầm trong bình kín cùng cốc nước vôi trong; nước vôi vẩn đục.', name: 'Hô hấp ở hạt nảy mầm: hạt thải CO₂ (nước vôi trong)', src: 'SGK', exp: '2F' },
    { lab: 'sltv', zone: 3, code: '3.2', icon: '🕯️', short: 'Hô hấp hút O₂', desc: 'Đưa que đóm hoặc nến đang cháy vào bình hạt nảy mầm; lửa tắt vì O₂ đã bị hạt dùng hết.', name: 'Hạt nảy mầm hút O₂ (que đóm hoặc nến tắt trong bình kín)', src: 'Đề xuất' },
    { lab: 'sltv', zone: 3, code: '3.3', icon: '🌡️', short: 'Hô hấp tỏa nhiệt', desc: 'Cắm nhiệt kế vào bình giữ nhiệt chứa hạt nảy mầm và bình chứa hạt đã luộc; nhiệt độ bình hạt sống tăng dần.', name: 'Hạt nảy mầm toả nhiệt (nhiệt kế trong bình giữ nhiệt)', src: 'Đề xuất' },
    { lab: 'sltv', zone: 3, code: '3.4', icon: '🌾', short: 'Hô hấp và bảo quản nông sản', desc: 'So sánh lượng CO₂ thải ra của hạt khô và hạt ẩm ở nhiệt độ thấp và nhiệt độ cao để rút ra cách bảo quản.', name: 'Ảnh hưởng của nhiệt độ và độ ẩm của hạt đến cường độ hô hấp (liên hệ bảo quản nông sản)', src: 'Đề xuất' },
    { lab: 'sltv', zone: 4, code: '4.1', icon: '🌱', short: 'Hướng trọng lực của rễ', desc: 'Đặt cây non nằm ngang, một nhóm giữ nguyên chóp rễ, một nhóm cắt chóp rễ; so sánh hướng mọc của rễ sau một thời gian.', name: 'Hướng trọng lực của rễ: đặt cây non nằm ngang, so sánh rễ còn nguyên chóp và rễ đã cắt chóp', src: 'SGK' },
    { lab: 'sltv', zone: 4, code: '4.2', icon: '☀️', short: 'Hướng sáng', desc: 'Trồng cây trong hộp chỉ có một khe sáng; ngọn cây cong về phía ánh sáng.', name: 'Chứng minh tính hướng sáng', src: 'SGK' },
    { lab: 'sltv', zone: 4, code: '4.3', icon: '💦', short: 'Hướng nước', desc: 'Gieo hạt ngô trong chậu chỉ tưới lệch một phía; rễ mọc hướng về phía có nước và hướng xuống dưới.', name: 'Chứng minh tính hướng nước và hướng trọng lực (hạt ngô)', src: 'SGK' },
    { lab: 'sltv', zone: 4, code: '4.4', icon: '🧲', short: 'Hướng hóa', desc: 'Đặt phân NPK lệch một phía chậu; rễ mọc hướng về phía có phân.', name: 'Chứng minh tính hướng hoá (phân NPK)', src: 'SGK' },
    { lab: 'sltv', zone: 4, code: '4.5', icon: '🌽', short: 'Thí nghiệm phát hiện auxin', desc: 'Che hoặc cắt đỉnh bao lá mầm, đặt khối thạch chứa auxin lệch một bên để tìm ra chất gây hướng sáng (Darwin, Went).', name: 'Darwin (1880) và Went (1928): hướng sáng ở bao lá mầm, phát hiện auxin', src: 'Đề xuất' },
    { lab: 'sltv', zone: 4, code: '4.6', icon: '🌷', short: 'Nhiệt ứng động ở hoa tulip', desc: 'Chuyển hoa tulip giữa chỗ lạnh và chỗ ấm, theo dõi hoa nở khi ấm lên và khép khi lạnh đi.', name: 'Nhiệt ứng động ở hoa tulip: chuyển hoa giữa chỗ lạnh và chỗ ấm, theo dõi hoa nở và khép', src: 'Đề xuất' },
    { lab: 'sltv', zone: 5, code: '5.1', icon: '✂️', short: 'Bấm ngọn', desc: 'Bấm ngọn cây, theo dõi chồi bên phát triển so với cây không bấm ngọn.', name: 'Bấm ngọn', src: 'SGK' },
    { lab: 'sltv', zone: 5, code: '5.2', icon: '🌳', short: 'Tỉa cành', desc: 'Tỉa bớt cành, quan sát sự phát triển của các cành còn lại.', name: 'Tỉa cành', src: 'SGK' },
    { lab: 'sltv', zone: 5, code: '5.3', icon: '🧴', short: 'Ảnh hưởng của α-NAA đến sinh trưởng', desc: 'Xử lí cây bằng α-NAA ở ba nồng độ, so sánh mức sinh trưởng với lô đối chứng.', name: 'Ảnh hưởng của hormone (α-NAA ở 3 nồng độ) đến sinh trưởng', src: 'SGK' },
    { lab: 'sltv', zone: 5, code: '5.4', icon: '🪵', short: 'Xác định tuổi cây qua vòng gỗ', desc: 'Đếm vòng gỗ trên lát cắt ngang thân để tính tuổi cây.', name: 'Tính tuổi cây qua vòng gỗ', src: 'SGK' },
    { lab: 'sltv', zone: 5, code: '5.5', icon: '🍌', short: 'Ethylene và sự chín của quả', desc: 'Ủ quả xanh cùng quả chín trong túi kín và để một quả xanh riêng; so sánh tốc độ chín.', name: 'Ethylene làm chín quả (ủ quả xanh cùng quả chín)', src: 'Đề xuất' },
    { lab: 'sltv', zone: 5, code: '5.6', icon: '🫛', short: 'Điều kiện nảy mầm của hạt', desc: 'Gieo hạt ở các điều kiện nước, nhiệt độ, ánh sáng khác nhau, so sánh tỉ lệ nảy mầm và hình dạng mầm.', name: 'Điều kiện nảy mầm của hạt (nước, nhiệt độ, ánh sáng)', src: 'Đề xuất', exp: '2H' },
    { lab: 'sltv', zone: 6, code: '6.1', icon: '🪴', short: 'Giâm cành và chiết cành', desc: 'Hai lô song song: giâm đoạn cành vào đất ẩm và khoanh vỏ, bó đất ẩm để chiết cành trên cây mẹ; theo dõi thời gian ra rễ, so sánh có và không xử lí α-NAA.', name: 'Giâm cành và chiết cành', src: 'SGK' },
    { lab: 'sltv', zone: 6, code: '6.2', icon: '🍊', short: 'Ghép mắt', desc: 'Cắt mắt ghép và mở cửa sổ trên gốc ghép, ghép áp sát rồi buộc chặt; theo dõi mắt ghép nảy chồi.', name: 'Ghép cành (ghép mắt cửa sổ)', src: 'SGK' },
    { lab: 'sltv', zone: 6, code: '6.3', icon: '🐝', short: 'Thụ phấn nhân tạo ở ngô', desc: 'Lấy phấn của hoa đực rắc lên râu ngô (hoa cái), bao lại rồi theo dõi bắp kết hạt.', name: 'Thụ phấn cho ngô', src: 'SGK' },
    { lab: 'sltv', zone: 6, code: '6.4', icon: '☘️', short: 'Nhân giống từ lá cây sống đời', desc: 'Đặt lá cây sống đời lên giá thể ẩm, theo dõi cây con mọc ra từ các khía ở mép lá.', name: 'Nhân giống từ lá: đặt lá cây sống đời (thuốc bỏng) lên giá thể ẩm, theo dõi cây con mọc ra từ mép lá', src: 'Đề xuất' },
    { lab: 'sldv', zone: 1, code: '1.1', icon: '🥛', short: 'Vai trò của mật trong tiêu hoá lipid', desc: 'Ủ sữa với lipase, có và không có dịch mật, theo dõi màu phenolphthalein.', name: 'Vai trò của dịch mật và lipase trong tiêu hoá lipid (sữa + phenolphthalein)', src: 'Đề xuất' },
    { lab: 'sldv', zone: 1, code: '1.2', icon: '🪸', short: 'Tiêu hoá ở thuỷ tức', desc: 'Quan sát thuỷ tức bắt mồi và tiêu hoá mồi trong túi tiêu hoá.', name: 'Quan sát thủy tức bắt mồi và tiêu hoá trong túi tiêu hoá', src: 'Đề xuất' },
    { lab: 'sldv', zone: 1, code: '1.3', icon: '🐟', short: 'Quan sát ống tiêu hoá', desc: 'Mổ cá hoặc ếch, quan sát các đoạn của ống tiêu hoá và tuyến tiêu hoá.', name: 'Mổ ảo quan sát cấu tạo ống tiêu hoá (cá hoặc ếch)', src: 'Đề xuất' },
    { lab: 'sldv', zone: 1, code: '1.4', icon: '⚗️', short: 'pH tối ưu của các enzyme tiêu hoá', desc: 'Đo hoạt tính của từng enzyme tiêu hoá ở các mức pH khác nhau, tìm pH tối ưu và so với pH ở nơi enzyme hoạt động.', name: 'pH tối ưu của các enzyme tiêu hoá: so sánh hoạt tính của amylase nước bọt, pepsin, trypsin, lipase tuỵ, nuclease ở các mức pH khác nhau', src: 'Đề xuất' },
    { lab: 'sldv', zone: 2, code: '2.1', icon: '🫁', short: 'Đo dung tích sống', desc: 'Hít vào tối đa rồi thở ra hết sức vào phế dung kế để đo dung tích sống.', name: 'Đo dung tích sống bằng phế dung kế', src: 'Đề xuất' },
    { lab: 'sldv', zone: 2, code: '2.2', icon: '🌬️', short: 'Phát hiện CO₂ trong khí thở ra', desc: 'Thổi khí thở ra và bơm không khí thường vào hai ống nước vôi trong, so mức vẩn đục.', name: 'Khí thở ra chứa nhiều CO₂ hơn khí hít vào (nước vôi trong)', src: 'Đề xuất' },
    { lab: 'sldv', zone: 2, code: '2.3', icon: '🐠', short: 'Ảnh hưởng của nhiệt độ đến hô hấp của cá', desc: 'Đếm số lần đóng mở nắp mang mỗi phút của cá ở các nhiệt độ nước khác nhau.', name: 'Nhịp đóng mở nắp mang của cá theo nhiệt độ nước', src: 'Đề xuất' },
    { lab: 'sldv', zone: 2, code: '2.4', icon: '🦗', short: 'Đo cường độ hô hấp bằng hô hấp kế', desc: 'Đặt động vật nhỏ trong hô hấp kế có KOH, đo quãng di chuyển của giọt màu để tính lượng O₂ tiêu thụ.', name: 'Đo cường độ hô hấp của động vật nhỏ (dế, giun đất) bằng hô hấp kế có chất hấp thụ CO₂', src: 'Đề xuất' },
    { lab: 'sldv', zone: 3, code: '3.1', icon: '❤️', short: 'Nhịp tim và huyết áp', desc: 'Đếm nhịp tim, đo huyết áp lúc nghỉ và sau vận động, đọc trạng thái sức khoẻ từ kết quả.', name: 'Đếm nhịp tim và đo huyết áp (khi nghỉ và sau vận động)', src: 'SGK', exp: '2G' },
    { lab: 'sldv', zone: 3, code: '3.2', icon: '🫀', short: 'Tính tự động của tim', desc: 'Mổ ếch, tách tim ra khỏi cơ thể; tim vẫn tiếp tục đập.', name: 'Tính tự động của tim ếch', src: 'SGK' },
    { lab: 'sldv', zone: 3, code: '3.3', icon: '⚡', short: 'Điều hoà hoạt động tim', desc: 'Kích thích dây giao cảm, đối giao cảm và nhỏ adrenalin lên tim ếch, so nhịp và lực co tim.', name: 'Điều hoà hoạt động tim ếch: vai trò của dây thần kinh giao cảm, đối giao cảm và adrenalin', src: 'SGK' },
    { lab: 'sldv', zone: 3, code: '3.4', icon: '🩸', short: 'Quan sát tế bào máu', desc: 'Làm tiêu bản giọt máu, nhuộm và phân biệt hồng cầu, bạch cầu, tiểu cầu.', name: 'Quan sát tiêu bản máu người: hồng cầu, bạch cầu, tiểu cầu', src: 'Đề xuất' },
    { lab: 'sldv', zone: 3, code: '3.5', icon: '🧪', short: 'Vai trò của Ca²⁺ trong đông máu', desc: 'Thêm CaCl₂ hoặc NaCl vào máu đã chống đông bằng citrate, so ống nào đông.', name: 'Vai trò của ion Ca²⁺ trong đông máu: máu đã chống đông bằng sodium citrate đông lại khi thêm CaCl₂', src: 'Đề xuất' },
    { lab: 'sldv', zone: 3, code: '3.6', icon: '📈', short: 'Điện tâm đồ và tiếng tim', desc: 'Ghi điện tâm đồ, nghe tiếng tim lúc nghỉ và sau vận động, đối chiếu với các pha của chu kì tim.', name: 'Ghi điện tâm đồ và nghe tiếng tim ở người: đối chiếu các sóng P, QRS, T và hai tiếng tim với các pha của chu kì tim', src: 'Đề xuất' },
    { lab: 'sldv', zone: 4, code: '4.1', icon: '🅰️', short: 'Xác định nhóm máu ABO', desc: 'Nhỏ huyết thanh kháng A, kháng B vào các giọt máu, quan sát ngưng kết.', name: 'Xác định nhóm máu ABO bằng phản ứng ngưng kết kháng nguyên – kháng thể', src: 'Đề xuất' },
    { lab: 'sldv', zone: 4, code: '4.2', icon: '🐭', short: 'Đáp ứng miễn dịch sơ cấp và thứ cấp', desc: 'Tiêm kháng nguyên hai lần, đo nồng độ kháng thể sau mỗi lần và so sánh.', name: 'Đáp ứng miễn dịch sơ cấp và thứ cấp: tiêm kháng nguyên cho chuột hai lần, đo nồng độ kháng thể trong huyết thanh theo thời gian', src: 'Đề xuất' },
    { lab: 'sldv', zone: 4, code: '4.3', icon: '👁️', short: 'Lysozyme diệt khuẩn', desc: 'Nhỏ nước mắt, nước bọt và nước cất vào huyền phù vi khuẩn, so độ đục theo thời gian.', name: 'Lysozyme trong nước mắt, nước bọt phân giải vi khuẩn (Fleming, 1922)', src: 'Đề xuất' },
    { lab: 'sldv', zone: 4, code: '4.4', icon: '⚪', short: 'Thực bào của bạch cầu', desc: 'Ủ máu với nấm men đã nhuộm, làm tiêu bản và đếm bạch cầu đã thực bào.', name: 'Thực bào của bạch cầu: ủ máu với tế bào nấm men đã nhuộm, quan sát và đếm bạch cầu đã nuốt nấm men', src: 'Đề xuất' },
    { lab: 'sldv', zone: 5, code: '5.1', icon: '🟡', short: 'Phân tích nước tiểu', desc: 'Thử các mẫu nước tiểu bằng Benedict, Biuret và que thử để phát hiện glucose, protein.', name: 'Phát hiện glucose và protein trong mẫu nước tiểu (Benedict, Biuret, que thử)', src: 'Đề xuất' },
    { lab: 'sldv', zone: 5, code: '5.2', icon: '🥤', short: 'Lượng nước uống và nước tiểu', desc: 'So thể tích và tỉ trọng nước tiểu theo thời gian sau khi uống nước lọc, nước muối hoặc không uống.', name: 'Ảnh hưởng của lượng nước và muối đưa vào cơ thể đến lượng và nồng độ nước tiểu (vai trò của ADH)', src: 'Đề xuất' },
    { lab: 'sldv', zone: 5, code: '5.3', icon: '🍬', short: 'Điều hoà đường huyết', desc: 'Đo đường huyết trước và sau bữa ăn, vẽ đồ thị và giải thích vai trò của insulin, glucagon.', name: 'Theo dõi đường huyết trước và sau bữa ăn, vai trò của insulin và glucagon', src: 'Đề xuất' },
    { lab: 'sldv', zone: 5, code: '5.4', icon: '⚖️', short: 'Hệ đệm của máu', desc: 'Nhỏ từng giọt acid, base vào nước cất, dung dịch đệm và huyết thanh, so sự thay đổi pH.', name: 'Hệ đệm của máu: nhỏ HCl, NaOH vào nước cất, dung dịch đệm bicarbonate và huyết thanh, đo pH', src: 'Đề xuất' },
    { lab: 'sldv', zone: 6, code: '6.1', icon: '🔔', short: 'Phản xạ có điều kiện của Pavlov', desc: 'Kết hợp tiếng chuông với thức ăn nhiều lần, theo dõi chó tiết nước bọt khi chỉ nghe chuông.', name: 'Phản xạ có điều kiện của Pavlov', src: 'SGK' },
    { lab: 'sldv', zone: 6, code: '6.2', icon: '🐀', short: 'Điều kiện hoá hành động (hộp Skinner)', desc: 'Chuột nhấn bàn đạp thì được thức ăn; theo dõi số lần nhấn theo thời gian.', name: 'Hộp Skinner (điều kiện hoá hành động)', src: 'SGK' },
    { lab: 'sldv', zone: 6, code: '6.3', icon: '🦵', short: 'Phản xạ tuỷ sống', desc: 'Nhúng chân ếch đã huỷ não vào acid loãng, quan sát phản xạ co chân.', name: 'Phản xạ tuỷ ở ếch huỷ não (nhúng chân vào acid loãng)', src: 'Đề xuất' },
    { lab: 'sldv', zone: 6, code: '6.4', icon: '🧠', short: 'Điện thế nghỉ và điện thế hoạt động', desc: 'Đo điện thế màng sợi trục mực ống lúc nghỉ và khi bị kích thích.', name: 'Hodgkin và Huxley: điện thế nghỉ và điện thế hoạt động ở sợi trục khổng lồ của mực ống', src: 'Đề xuất' },
    { lab: 'sldv', zone: 6, code: '6.5', icon: '🦋', short: 'Pheromone ở bướm tằm', desc: 'Đưa giấy tẩm dịch chiết con cái và giấy đối chứng lại gần bướm đực còn và bị che anten, so phản ứng đập cánh.', name: 'Phản ứng của bướm tằm đực với pheromone: đưa giấy lọc tẩm dịch chiết tuyến cuối bụng con cái lại gần, bướm đực đập cánh; che anten thì không phản ứng', src: 'SGK' },
    { lab: 'sldv', zone: 6, code: '6.6', icon: '💪', short: 'Chế phẩm thần kinh – cơ ếch', desc: 'Giải phẫu ếch ảo, tách chế phẩm dây thần kinh hông – cơ bắp chân, kích thích dây thần kinh bằng điện ở các cường độ và tần số khác nhau, ghi lại cơ co ra sao.', name: 'Chế phẩm thần kinh – cơ ếch: giải phẫu ảo, tách chế phẩm dây thần kinh hông – cơ bắp chân, rồi kích thích dây thần kinh bằng điện ở các cường độ và tần số khác nhau', src: 'Đề xuất' },
    { lab: 'sldv', zone: 7, code: '7.1', icon: '🐸', short: 'Hormone tuyến giáp và biến thái', desc: 'Cho nòng nọc ăn mô tuyến giáp, so thời điểm biến thái với lô đối chứng.', name: 'Gudernatsch (1912): cho nòng nọc ăn mô tuyến giáp, nòng nọc biến thái sớm', src: 'Đề xuất' },
    { lab: 'sldv', zone: 7, code: '7.2', icon: '⛔', short: 'Ức chế tuyến giáp và biến thái', desc: 'Nuôi nòng nọc trong nước có và không có thiourea, theo dõi thời điểm biến thái.', name: 'Chất ức chế tuyến giáp (thiourea) làm chậm biến thái ở nòng nọc', src: 'Đề xuất' },
    { lab: 'sldv', zone: 7, code: '7.3', icon: '🪰', short: 'Hormone lột xác ở ấu trùng ruồi', desc: 'Thắt ngang ấu trùng ruồi, theo dõi phần nào hoá nhộng; tiêm máu ấu trùng sắp hoá nhộng vào phần sau.', name: 'Fraenkel (1935): thắt ngang ấu trùng ruồi trước giai đoạn tới hạn, chỉ phần đầu hoá nhộng', src: 'Đề xuất' },
    { lab: 'sldv', zone: 7, code: '7.4', icon: '🌡️', short: 'Ảnh hưởng của nhiệt độ đến phát triển của ruồi giấm', desc: 'Nuôi ruồi giấm ở hai mức nhiệt độ, đếm số ngày của mỗi giai đoạn.', name: 'Ảnh hưởng của nhiệt độ đến tốc độ phát triển của ruồi giấm (trứng → ấu trùng → nhộng → ruồi)', src: 'Đề xuất' },
    { lab: 'dtth', zone: 1, code: '1.1', icon: '🐭', short: 'Thí nghiệm biến nạp của Griffith và Avery', desc: 'Tiêm cho chuột hỗn hợp phế cầu khuẩn S đã chết và R còn sống; chuột chết và tìm thấy vi khuẩn S sống. Xử lí dịch chiết lần lượt bằng protease, RNase, DNase: chỉ DNase làm mất khả năng biến nạp.', name: 'Griffith (1928) và Avery, MacLeod, McCarty (1944): biến nạp ở phế cầu khuẩn, DNA là vật chất di truyền', src: 'Đề xuất' },
    { lab: 'dtth', zone: 1, code: '1.2', icon: '☢️', short: 'Thí nghiệm của Hershey và Chase', desc: 'Đánh dấu protein của phage T2 bằng ³⁵S và DNA bằng ³²P, cho nhiễm vi khuẩn rồi lắc và li tâm; ³²P nằm trong vi khuẩn, ³⁵S ở lại dịch nổi.', name: 'Hershey và Chase (1952): phage T2 đánh dấu ³²P và ³⁵S', src: 'Đề xuất' },
    { lab: 'dtth', zone: 1, code: '1.3', icon: '🧪', short: 'Thí nghiệm của Meselson và Stahl', desc: 'Nuôi E. coli trong ¹⁵N rồi chuyển sang ¹⁴N, li tâm DNA qua từng thế hệ; thế hệ 1 có một băng trung gian, thế hệ 2 có băng trung gian và băng nhẹ.', name: 'Meselson và Stahl (1958): tái bản DNA theo nguyên tắc bán bảo toàn (¹⁵N, ¹⁴N)', src: 'Đề xuất' },
    { lab: 'dtth', zone: 1, code: '1.4', icon: '🦠', short: 'Điều hòa operon lac', desc: 'Nuôi E. coli ở môi trường có và không có lactose, đo enzyme β-galactosidase; enzyme chỉ được tổng hợp nhiều khi có lactose.', name: 'Monod và Jacob phát hiện operon lac ở E. coli', src: 'SGK' },
    { lab: 'dtth', zone: 1, code: '1.5', icon: '🔁', short: 'Phản ứng PCR', desc: 'Chạy các chu kì biến tính – gắn mồi – kéo dài trong máy luân nhiệt, rồi điện di kiểm tra đoạn DNA được nhân lên.', name: 'Phản ứng PCR nhân bản đoạn DNA', src: 'Đề xuất' },
    { lab: 'dtth', zone: 1, code: '1.6', icon: '🧬', short: 'Điện di DNA', desc: 'Nạp mẫu DNA cùng thang chuẩn vào gel agarose, chạy điện, nhuộm gel rồi so vị trí các băng để biết kích thước đoạn DNA.', name: 'Điện di DNA trên gel agarose', src: 'Đề xuất', exp: '2E' },
    { lab: 'dtth', zone: 2, code: '2.1', icon: '🌱', short: 'Lai một tính trạng và lai hai tính trạng', desc: 'Lai các dòng đậu Hà Lan thuần chủng khác nhau một hoặc hai tính trạng, theo dõi F1, F2 và rút ra tỉ lệ.', name: 'Thí nghiệm của Mendel: lai một tính trạng và lai hai tính trạng ở đậu Hà Lan', src: 'SGK', exp: '2D', note: 'hiện mới có phần lai một tính trạng' },
    { lab: 'dtth', zone: 2, code: '2.2', icon: '🌸', short: 'Tương tác gene', desc: 'Lai các cặp bố mẹ thuần chủng ở nhiều đối tượng đến F2, đếm kiểu hình, kiểm định χ² và giải thích tỉ lệ bằng sơ đồ con đường hóa sinh.', name: 'Tương tác gene: thực hiện nhiều phép lai đến F2 trên các đối tượng khác nhau, đếm kiểu hình, kiểm định χ² rồi giải thích các tỉ lệ 9 : 7, 9 : 6 : 1, 12 : 3 : 1, 13 : 3, 9 : 3 : 4 bằng sơ đồ con đường hóa sinh', src: 'Đề xuất' },
    { lab: 'dtth', zone: 2, code: '2.3', icon: '🪰', short: 'Di truyền liên kết với nhiễm sắc thể X', desc: 'Lai thuận nghịch ruồi giấm mắt đỏ và mắt trắng, đếm đời con theo giới tính và kiểm định χ².', name: 'Lai ruồi giấm ảo phát hiện di truyền liên kết với nhiễm sắc thể X (thí nghiệm của Morgan): lai thuận nghịch mắt đỏ × mắt trắng, đếm đời con, kiểm định χ²', src: 'SGK' },
    { lab: 'dtth', zone: 2, code: '2.4', icon: '🔗', short: 'Liên kết gene và hoán vị gene', desc: 'Lai phân tích ruồi đực F1 và ruồi cái F1, so số kiểu hình và tỉ lệ đời con của hai phép lai.', name: 'Thí nghiệm của Morgan về liên kết gene và hoán vị gene ở ruồi giấm: lai phân tích ruồi đực F1 và ruồi cái F1 thân xám, cánh dài', src: 'SGK' },
    { lab: 'dtth', zone: 2, code: '2.5', icon: '🗺️', short: 'Lập bản đồ di truyền', desc: 'Lai phân tích ba cặp gene, tính tần số hoán vị giữa từng cặp, từ đó sắp thứ tự gene và khoảng cách (cM) trên NST.', name: 'Lập bản đồ di truyền từ tần số hoán vị gene: lai phân tích ba cặp gene ở ruồi giấm (Sturtevant, 1913)', src: 'Đề xuất' },
    { lab: 'dtth', zone: 2, code: '2.6', icon: '🍃', short: 'Di truyền gene ngoài nhân', desc: 'Lai thuận nghịch cây hoa phấn lá xanh và lá đốm; đời con có kiểu lá giống cây mẹ, chứng tỏ gene nằm ngoài nhân.', name: 'Correns về di truyền gene ngoài nhân', src: 'SGK' },
    { lab: 'dtth', zone: 3, code: '3.1', icon: '🔬', short: 'Quan sát đột biến cấu trúc nhiễm sắc thể', desc: 'Quan sát tiêu bản cố định và tạm thời, nhận diện các dạng đột biến cấu trúc và số lượng NST.', name: 'Quan sát tiêu bản các dạng đột biến cấu trúc nhiễm sắc thể (tiêu bản cố định và tạm thời)', src: 'SGK' },
    { lab: 'dtth', zone: 3, code: '3.2', icon: '🧅', short: 'Quan sát đột biến đa bội', desc: 'Ngâm đầu rễ hành trong colchicine, làm tiêu bản, đếm NST và đo kích thước tế bào so với đối chứng.', name: 'Gây đột biến đa bội bằng colchicine ở đầu rễ hành và quan sát tiêu bản', src: 'Đề xuất' },
    { lab: 'dtth', zone: 3, code: '3.3', icon: '💡', short: 'Gây đột biến bằng tia UV', desc: 'Chiếu UV lên nấm men với các liều khác nhau, đếm tỉ lệ sống và số khuẩn lạc đỏ (đột biến).', name: 'Gây đột biến bằng tia UV ở nấm men: chiếu UV với các liều khác nhau, đếm tỉ lệ sống và số khuẩn lạc đỏ (đột biến gene ade2)', src: 'Đề xuất' },
    { lab: 'dtth', zone: 3, code: '3.4', icon: '🌾', short: 'Thường biến', desc: 'Trồng cùng một giống cây ở các điều kiện chăm sóc khác nhau, so kiểu hình để thấy thường biến.', name: 'Thí nghiệm về thường biến ở cây trồng', src: 'SGK' },
    { lab: 'dtth', zone: 4, code: '4.1', icon: '🩸', short: 'Nhóm máu MN và cân bằng Hardy–Weinberg', desc: 'Xét nghiệm nhóm máu MN của một nhóm người, tính tần số allele và kiểm tra cân bằng Hardy–Weinberg.', name: 'Tần số allele nhóm máu MN trong quần thể người và kiểm tra cân bằng Hardy–Weinberg bằng kiểm định χ²', src: 'Đề xuất' },
    { lab: 'dtth', zone: 4, code: '4.2', icon: '🎲', short: 'Phiêu bạt di truyền ở ruồi giấm', desc: 'Nuôi nhiều quần thể ruồi giấm nhỏ cùng tần số allele ban đầu, theo dõi tần số allele trôi dạt qua các thế hệ.', name: 'Phiêu bạt di truyền trong các quần thể ruồi giấm nhỏ (thí nghiệm của Buri, 1956)', src: 'Đề xuất' },
    { lab: 'dtth', zone: 4, code: '4.3', icon: '🌽', short: 'Tự thụ phấn và ưu thế lai ở ngô', desc: 'Cho ngô tự thụ phấn qua nhiều thế hệ, theo dõi sức sống và năng suất; lai các dòng thuần và so con lai với bố mẹ.', name: 'Tự thụ phấn bắt buộc ở ngô qua nhiều thế hệ: thoái hoá giống, rồi lai các dòng thuần tạo ưu thế lai (Shull, 1908)', src: 'Đề xuất' },
    { lab: 'dtth', zone: 4, code: '4.4', icon: '📉', short: 'Chọn lọc trong lồng quần thể ruồi giấm', desc: 'Nuôi quần thể ruồi giấm lớn có allele bất lợi, đếm kiểu hình qua từng thế hệ để tính tần số allele và vẽ đồ thị.', name: 'Chọn lọc làm thay đổi tần số allele: nuôi quần thể ruồi giấm trong lồng quần thể với allele đột biến gây bất lợi, theo dõi tần số allele qua nhiều thế hệ', src: 'Đề xuất' },
    { lab: 'dtth', zone: 5, code: '5.1', icon: '🌊', short: 'Ngâm hạt trong nước biển', desc: 'Ngâm hạt của nhiều loài trong nước biển nhiều tuần rồi đem gieo; nhiều hạt vẫn nảy mầm, cho thấy hải lưu có thể mang thực vật ra đảo (Darwin).', name: 'Darwin ngâm hạt trong nước biển rồi kiểm tra độ nảy mầm', src: 'SGK' },
    { lab: 'dtth', zone: 5, code: '5.2', icon: '🪴', short: 'Tiêu hóa ở cây gọng vó', desc: 'Nhỏ các dung dịch đường, lipid, protein lên lá cây gọng vó, theo dõi chất nào làm lá cụp tua và tiêu hoá được khối lòng trắng trứng (Darwin, 1875).', name: 'Darwin nhỏ dung dịch đường, lipid, protein lên lá cây gọng vó', src: 'SGK' },
    { lab: 'dtth', zone: 5, code: '5.3', icon: '⚡', short: 'Thí nghiệm của Miller và Urey', desc: 'Phóng tia lửa điện liên tục vào hỗn hợp CH₄, NH₃, H₂ và hơi nước trong bình kín; sau một thời gian thu được nhiều amino acid (Miller và Urey, 1953).', name: 'Thí nghiệm của Miller và Urey', src: 'SGK' },
    { lab: 'dtth', zone: 5, code: '5.4', icon: '🫧', short: 'Tạo protobiont', desc: 'Cho lipid, protein vào nước để tạo các giọt nhỏ có lớp màng tách biệt với môi trường, quan sát giọt lớn lên và phân chia.', name: 'Tổng hợp nhân tạo protobiont', src: 'SGK' },
    { lab: 'dtth', zone: 5, code: '5.5', icon: '🦋', short: 'Chọn lọc tự nhiên ở bướm sâu đo', desc: 'Thả bướm sâu đo màu sáng và màu tối lên thân cây sáng và thân cây bám muội than, theo dõi chim bắt bướm và tỉ lệ hai dạng qua các thế hệ.', name: 'Mô phỏng chọn lọc tự nhiên: bướm sâu đo bạch dương trên thân cây sáng và tối', src: 'Đề xuất', exp: '2J', note: 'hiện mới có phần tần số allele' },
    { lab: 'dtth', zone: 5, code: '5.6', icon: '🧫', short: 'So sánh trình tự amino acid giữa các loài', desc: 'So trình tự amino acid của cytochrome c (hoặc hemoglobin) giữa người và các loài, đếm số vị trí khác nhau để suy ra mức họ hàng.', name: 'So sánh trình tự amino acid (cytochrome c, hemoglobin) giữa các loài', src: 'Đề xuất' },
    { lab: 'sth', zone: 1, code: '1.1', icon: '🌡️', short: 'Đo nhân tố sinh thái', desc: 'Dùng nhiệt kế, máy đo ánh sáng, ẩm kế và máy đo pH đất ở nhiều vị trí khác nhau, so sánh và giải thích sự khác biệt.', name: 'Đo các nhân tố vô sinh (nhiệt độ, ánh sáng, độ ẩm, pH đất) ở các vị trí khác nhau', src: 'Đề xuất' },
    { lab: 'sth', zone: 1, code: '1.2', icon: '🪱', short: 'Phản ứng của giun đất với ánh sáng và độ ẩm', desc: 'Thả giun vào buồng lựa chọn có các ngăn sáng – tối, khô – ẩm; sau một thời gian đếm số giun ở mỗi ngăn.', name: 'Phản ứng của giun đất với ánh sáng và độ ẩm trong buồng lựa chọn', src: 'Đề xuất' },
    { lab: 'sth', zone: 1, code: '1.3', icon: '🦐', short: 'Giới hạn sinh thái về nhiệt độ', desc: 'Nuôi một loài ở nhiều mức nhiệt độ, ghi tỉ lệ sống và tốc độ sinh trưởng để vẽ khoảng thuận lợi và các giới hạn sinh thái.', name: 'Giới hạn sinh thái về nhiệt độ: nuôi rận nước (Daphnia) ở một dãy nhiệt độ, ghi tỉ lệ sống và tốc độ sinh sản', src: 'Đề xuất' },
    { lab: 'sth', zone: 1, code: '1.4', icon: '🍃', short: 'Thích nghi của lá với ánh sáng', desc: 'So sánh kích thước, độ dày, cấu tạo giải phẫu và mật độ khí khổng của lá cùng loài ở nơi sáng và nơi bóng.', name: 'Thích nghi của thực vật với ánh sáng: so sánh hình thái và giải phẫu lá của cùng một loài cây mọc ở nơi sáng và nơi bóng', src: 'Đề xuất' },
    { lab: 'sth', zone: 1, code: '1.5', icon: '🏺', short: 'Giun đất cải tạo đất', desc: 'Nuôi giun trong bình có các lớp đất, cát xen kẽ, so với bình không có giun theo thời gian.', name: 'Sinh vật làm thay đổi môi trường: nuôi giun đất trong bình có các lớp đất và cát xen kẽ, theo dõi các lớp bị trộn và đất tơi xốp dần (Darwin, 1881)', src: 'Đề xuất' },
    { lab: 'sth', zone: 1, code: '1.6', icon: '☘️', short: 'Tác động tổng hợp của các nhân tố sinh thái', desc: 'Nuôi bèo tấm ở các tổ hợp nhiệt độ và ánh sáng, đếm số lá theo ngày và so tốc độ tăng giữa các tổ hợp.', name: 'Tác động tổng hợp của các nhân tố sinh thái: nuôi bèo tấm dưới các tổ hợp nhiệt độ và cường độ ánh sáng, đếm số lá bèo theo thời gian', src: 'Đề xuất' },
    { lab: 'sth', zone: 2, code: '2.1', icon: '🔲', short: 'Ước tính mật độ bằng ô tiêu chuẩn', desc: 'Đặt các ô tiêu chuẩn ngẫu nhiên, đếm số cá thể trong mỗi ô, từ đó ước tính mật độ và kích thước quần thể.', name: 'Xác định một số đặc trưng của quần thể (ước tính kích thước, mật độ bằng ô tiêu chuẩn)', src: 'SGK' },
    { lab: 'sth', zone: 2, code: '2.2', icon: '🏷️', short: 'Bắt – đánh dấu – thả – bắt lại', desc: 'Bắt và đánh dấu một số cá thể, thả lại, lần sau bắt lại và đếm số con có dấu để ước tính kích thước quần thể.', name: 'Ước tính kích thước quần thể động vật bằng phương pháp bắt – đánh dấu – thả – bắt lại (Lincoln–Petersen)', src: 'Đề xuất' },
    { lab: 'sth', zone: 2, code: '2.3', icon: '📈', short: 'Tăng trưởng quần thể', desc: 'Đếm nấm men hoặc bèo tấm theo thời gian khi nguồn sống dồi dào và khi bị giới hạn, vẽ hai đường cong tăng trưởng.', name: 'Sinh trưởng quần thể nấm men hoặc bèo tấm: đường cong chữ J và chữ S', src: 'Đề xuất' },
    { lab: 'sth', zone: 2, code: '2.4', icon: '📊', short: 'Đường cong sống sót', desc: 'Từ bảng sống của các loài, vẽ số cá thể còn sống theo tuổi và xếp vào ba kiểu đường cong sống sót.', name: 'Dựng ba kiểu đường cong sống sót từ bảng sống của các loài', src: 'Đề xuất' },
    { lab: 'sth', zone: 2, code: '2.5', icon: '🌿', short: 'Kiểu phân bố cá thể', desc: 'Đếm số cá thể trong nhiều ô tiêu chuẩn, tính trung bình và phương sai để xác định kiểu phân bố.', name: 'Kiểu phân bố cá thể trong quần thể: đếm cá thể trong nhiều ô tiêu chuẩn, so phương sai với trung bình để xác định phân bố đều, ngẫu nhiên hay theo nhóm', src: 'Đề xuất' },
    { lab: 'sth', zone: 2, code: '2.6', icon: '🪰', short: 'Điều hoà mật độ quần thể', desc: 'Nuôi ruồi giấm ở nhiều mật độ ban đầu với cùng lượng thức ăn, đếm số sống sót và số con để thấy ảnh hưởng của mật độ.', name: 'Điều hoà mật độ quần thể: nuôi ruồi giấm ở các mật độ ban đầu khác nhau với cùng lượng thức ăn, so tỉ lệ sống và số con sinh ra', src: 'Đề xuất' },
    { lab: 'sth', zone: 3, code: '3.1', icon: '🕸️', short: 'Chuỗi và lưới thức ăn', desc: 'Ghi các loài và quan hệ dinh dưỡng ở một khu vực tự nhiên, dựng chuỗi và lưới thức ăn.', name: 'Tìm hiểu cấu trúc dinh dưỡng của quần xã trong tự nhiên', src: 'SGK' },
    { lab: 'sth', zone: 3, code: '3.2', icon: '🧮', short: 'Chỉ số đa dạng Shannon', desc: 'Từ số liệu ô tiêu chuẩn, đếm số loài và tính chỉ số đa dạng Shannon để so sánh các khu vực.', name: 'Tính độ phong phú của loài và chỉ số đa dạng Shannon từ số liệu ô tiêu chuẩn', src: 'Đề xuất' },
    { lab: 'sth', zone: 3, code: '3.3', icon: '🦠', short: 'Cạnh tranh giữa hai loài trùng giày', desc: 'Nuôi riêng và nuôi chung hai loài trùng giày; khi nuôi chung, một loài bị loại dần (Gause, 1934).', name: 'Gause (1934): cạnh tranh giữa hai loài trùng giày', src: 'Đề xuất' },
    { lab: 'sth', zone: 3, code: '3.4', icon: '🌾', short: 'Diễn thế trong bình cỏ khô', desc: 'Ngâm cỏ khô trong nước ao, quan sát mẫu dưới kính hiển vi theo ngày, ghi lại các nhóm sinh vật xuất hiện và thay thế nhau.', name: 'Diễn thế sinh thái trong bình nước ngâm cỏ khô: theo dõi sự thay thế các nhóm vi sinh vật và động vật nguyên sinh theo thời gian', src: 'Đề xuất' },
    { lab: 'sth', zone: 3, code: '3.5', icon: '🍊', short: 'Vật ăn thịt – con mồi (Huffaker)', desc: 'Nuôi hai loài bọ ve trên các quả cam với cách bố trí khác nhau, đếm số lượng mỗi loài theo thời gian và vẽ đồ thị.', name: 'Quan hệ vật ăn thịt – con mồi: nuôi bọ ve ăn thực vật và bọ ve ăn thịt trên các quả cam xếp xen, theo dõi số lượng hai loài theo thời gian (Huffaker, 1958)', src: 'Đề xuất' },
    { lab: 'sth', zone: 3, code: '3.6', icon: '🌱', short: 'Quan hệ ức chế – cảm nhiễm', desc: 'Tưới dịch chiết lá ở nhiều nồng độ lên hạt của loài khác, so tỉ lệ nảy mầm và chiều dài rễ với đối chứng.', name: 'Quan hệ ức chế – cảm nhiễm: tưới dịch chiết lá của một số loài cây lên hạt của loài khác, đo tỉ lệ nảy mầm và chiều dài rễ mầm', src: 'Đề xuất' },
    { lab: 'sth', zone: 4, code: '4.1', icon: '🐠', short: 'Thiết kế bể cá', desc: 'Thiết kế bể cá với đủ thành phần vô sinh, sinh vật sản xuất, tiêu thụ, phân giải và theo dõi bể có giữ được cân bằng không.', name: 'Thiết kế một hệ sinh thái nhân tạo (bể cá cảnh)', src: 'SGK' },
    { lab: 'sth', zone: 4, code: '4.2', icon: '🐌', short: 'Trao đổi CO₂ trong hệ sinh thái kín', desc: 'Đặt các bình kín chỉ có ốc, chỉ có rong, có cả hai, để sáng và để tối; bromothymol blue chuyển vàng khi CO₂ tăng, chuyển xanh lam khi CO₂ giảm.', name: 'Trao đổi CO₂ trong bình kín có ốc và rong, chỉ thị bromothymol blue, để sáng và tối', src: 'Đề xuất' },
    { lab: 'sth', zone: 4, code: '4.3', icon: '🔺', short: 'Hiệu suất sinh thái và tháp năng lượng', desc: 'Từ số liệu năng lượng các bậc dinh dưỡng, tính hiệu suất sinh thái giữa các bậc và dựng tháp năng lượng.', name: 'Tính hiệu suất sinh thái và dựng tháp năng lượng từ số liệu các bậc dinh dưỡng', src: 'Đề xuất' },
    { lab: 'sth', zone: 4, code: '4.4', icon: '🟢', short: 'Phú dưỡng', desc: 'Thêm phân N, P vào bình nước ao và để một bình đối chứng, theo dõi màu nước và mật độ tảo theo ngày.', name: 'Phú dưỡng: thêm phân N, P vào bình nước ao, theo dõi tảo phát triển', src: 'Đề xuất' },
    { lab: 'sth', zone: 4, code: '4.5', icon: '🫙', short: 'Đo sản lượng sơ cấp bằng bình sáng – bình tối', desc: 'Đặt cặp bình sáng và bình tối chứa nước ao ở các độ sâu, đo O₂ hoà tan trước và sau để tính sản lượng sơ cấp thô và tinh.', name: 'Sản lượng sơ cấp của thuỷ vực: phương pháp bình sáng – bình tối, đo lượng O₂ hoà tan trước và sau khi đặt bình trong nước (Gaarder và Gran, 1927)', src: 'Đề xuất' },
    { lab: 'sth', zone: 4, code: '4.6', icon: '🍂', short: 'Phân giải lá rụng bằng túi lưới', desc: 'Chôn các túi lưới chứa lá khô có mắt lưới to và nhỏ, định kì lấy lên cân để so tốc độ phân giải.', name: 'Tốc độ phân giải lá rụng: chôn túi lưới chứa lá khô trong đất, cân khối lượng còn lại theo thời gian, so túi mắt lưới to và mắt lưới nhỏ', src: 'Đề xuất' },
    { lab: 'vsv', zone: 4, code: '4.4', icon: '🧬', short: 'Xác định vật chất di truyền của virus', desc: 'Ghép vỏ protein của chủng virus này với RNA của chủng kia; virus con mang đặc điểm của chủng cho RNA (Fraenkel-Conrat và Singer).', name: 'Fraenkel-Conrat và Singer (1957): virus khảm thuốc lá lai, RNA là vật chất di truyền', src: 'Đề xuất' }
  ];

  const S = NL.scenes;
  const tint = (hex, k) => { const n = parseInt(hex.slice(1), 16), m = v => Math.round(v + (255 - v) * k); return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`; };
  // =====================================================================================================
  // KHU MÔ HÌNH của 7 lab, theo bảng "Thống kê mô hình tầng Sinh – Nhà Láp" (bản thầy Kiên duyệt, đọc ngày 18/12/2026): 190 mô hình.
  // Mỗi dòng: [mã, tên mô hình (đúng như bảng), biểu tượng, id mô hình 3D đã có trên web hoặc 'exp:<mã thí nghiệm>' nếu bảng ghi "Đã có"].
  // Thêm mô hình: thêm MỘT dòng vào đúng lab. Mô hình chưa dựng thì để trống ô thứ tư: bục vẫn có trong phòng, ghi "đang được xây dựng".
  // =====================================================================================================
  NL.MODEL_ROOMS = {
    hs: { zones: ['Nước và các nguyên tố hóa học', 'Carbohydrate', 'Lipid', 'Nucleic acid', 'Protein và amino acid', 'Enzyme và năng lượng'], short: ['Nước, nguyên tố', 'Carbohydrate', 'Lipid', 'Nucleic acid', 'Protein', 'Enzyme, năng lượng'], items: [
      ['1.1', 'Vai trò các nguyên tố đa lượng, vi lượng', '🧮', 'HSM11'], ['1.2', 'Nguyên tử carbon và mạch carbon', '⚛️', 'HSM12'], ['1.3', 'Phân tử nước và liên kết hydrogen', '💧', 'HSM13'], ['1.4', 'Tính chất và vai trò sinh học của nước', '🌊', 'HSM14'],
      ['2.1', 'Đường đơn và đường đôi', '🍬', 'HSM21'], ['2.2', 'Đường đa: dự trữ và cấu trúc', '🥔', 'HSM22'],
      ['3.1', 'Các loại lipid', '🧈', 'HSM31'], ['3.2', 'Phospholipid tự xếp thành lớp kép', '🫧', 'HSM32'],
      ['4.1', 'Phân tử DNA và RNA', '🧬', 'HSM41'], ['4.2', 'DNA trong xác định huyết thống và truy tìm tội phạm', '🔍', 'HSM42'],
      ['5.1', 'Amino acid và liên kết peptide', '🔗', 'HSM51'], ['5.2', 'Bốn bậc cấu trúc protein', '🧶', 'HSM52'],
      ['6.1', 'Cấu trúc và cơ chế tác động của enzyme', '🧩', 'HSM61'], ['6.2', 'Enzyme làm giảm năng lượng hoạt hoá', '⛰️', 'HSM62'], ['6.3', 'Chất ức chế và điều hoà hoạt động enzyme', '🚦', 'HSM63'], ['6.4', 'Phân tử ATP và chu trình ATP – ADP', '🔋', 'HSM64']] },
    tb: { zones: ['Các cấp độ tổ chức sống', 'Cấu trúc tế bào', 'Trao đổi chất và chuyển hoá năng lượng', 'Thông tin tế bào, chu kì tế bào và phân bào', 'Công nghệ tế bào'], short: ['Cấp độ tổ chức', 'Cấu trúc tế bào', 'Trao đổi chất', 'Chu kì, phân bào', 'Công nghệ tế bào'], items: [
      ['1.1', 'Thu phóng các cấp độ tổ chức sống', '🔭'], ['1.2', 'Đặc điểm chung của các cấp độ tổ chức sống: hệ mở, tự điều chỉnh', '♻️'],
      ['2.1', 'Kích thước tế bào và tỉ lệ diện tích bề mặt / thể tích (S/V)', '📐'], ['2.2', 'Tế bào nhân sơ (vi khuẩn)', '🦠'], ['2.3', 'Tế bào nhân thực (động vật và thực vật) và các bào quan', '🧫', 'M1'], ['2.4', 'Màng sinh chất theo mô hình khảm động', '🫧'],
      ['3.1', 'Vận chuyển thụ động và chủ động qua màng', '↔️'], ['3.2', 'Nhập bào và xuất bào', '📦'], ['3.3', 'Chuỗi truyền electron trên màng thylakoid (pha sáng quang hợp)', '☀️'], ['3.4', 'Chuỗi truyền electron và tổng hợp ATP ở màng trong ti thể (hô hấp tế bào, kèm nhánh lên men)', '🔋'],
      ['4.1', 'Thông tin giữa các tế bào', '📡'], ['4.2', 'Chu kì tế bào, điểm kiểm soát và ung thư', '🔄'], ['4.3', 'Nguyên phân', '➗'], ['4.4', 'Giảm phân', '🧬'],
      ['5.1', 'Tính toàn năng và các giai đoạn của công nghệ tế bào', '🌱'], ['5.2', 'Tế bào gốc và sự biệt hoá', '🌟']] },
    vsv: { zones: ['Sinh trưởng và sinh sản', 'Ứng dụng vi sinh vật', 'Virus'], short: ['Sinh trưởng, sinh sản', 'Ứng dụng', 'Virus'], items: [
      ['1.1', 'Các hình thức sinh sản của vi sinh vật', '🦠'], ['1.2', 'Nội bào tử vi khuẩn', '🛡️'], ['1.3', 'Nuôi cấy không liên tục và các pha sinh trưởng', '📈'], ['1.4', 'Nuôi cấy liên tục', '🔁'], ['1.5', 'Các yếu tố ảnh hưởng đến sinh trưởng của vi sinh vật', '🌡️'], ['1.6', 'Kháng sinh tác động lên tế bào vi khuẩn', '💊'],
      ['2.1', 'Lên men lactic làm đông tụ sữa (sữa chua)', '🥛'], ['2.2', 'Lên men rượu ở nấm men', '🍞'], ['2.3', 'Nồi lên men công nghiệp', '🏭'], ['2.4', 'Xử lí nước thải và thu khí sinh học', '♻️'],
      ['3.1', 'Cấu tạo virus', '🧿'], ['3.2', 'Quá trình nhân lên của virus; chu trình tan và tiềm tan', '🔄'], ['3.3', 'HIV xâm nhập tế bào T và phiên mã ngược', '🎗️'], ['3.4', 'Virus cúm và sự xuất hiện biến thể', '🤧'], ['3.5', 'Virus thực vật lan truyền trong cây', '🍃'], ['3.6', 'Viroid và prion', '🧵']] },
    sltv: { zones: ['Trao đổi nước và khoáng', 'Quang hợp và hô hấp', 'Cảm ứng', 'Sinh trưởng và phát triển', 'Sinh sản'], short: ['Nước, khoáng', 'Quang hợp, hô hấp', 'Cảm ứng', 'Sinh trưởng', 'Sinh sản'], items: [
      ['1.1', 'Rễ, lông hút và con đường nước vào rễ', '🌱'], ['1.2', 'Dòng mạch gỗ và dòng mạch rây', '🌿'], ['1.3', 'Cơ chế đóng mở khí khổng', '👄'], ['1.4', 'Vai trò các nguyên tố khoáng và dấu hiệu thiếu khoáng', '🧂'], ['1.5', 'Hấp thụ và biến đổi nitrate, ammonium', '⚗️'], ['1.6', 'Ảnh hưởng của nhân tố môi trường đến trao đổi nước và khoáng', '🌦️'], ['1.7', 'Tưới tiêu và bón phân hợp lí', '🚿'], ['1.8', 'Mô hình thuỷ canh', '🥬'],
      ['2.1', 'Lá – cơ quan quang hợp', '🍃'], ['2.2', 'Sắc tố quang hợp và phổ hấp thụ ánh sáng', '🌈'], ['2.3', 'Con đường C3, C4 và CAM', '🌵'], ['2.4', 'Các nhân tố ảnh hưởng đến quang hợp và năng suất cây trồng', '🌾'], ['2.5', 'Các giai đoạn hô hấp và quan hệ với quang hợp', '🔥'], ['2.6', 'Các nhân tố ảnh hưởng đến hô hấp và bảo quản nông sản', '🧊'],
      ['3.1', 'Auxin và vận động hướng động', '🌻'], ['3.2', 'Hướng nước, hướng hoá và hướng tiếp xúc', '🧭'], ['3.3', 'Ứng động sinh trưởng: hoa nở theo nhiệt độ và ánh sáng', '🌷'], ['3.4', 'Ứng động sức trương ở cây trinh nữ', '🌿'], ['3.5', 'Vận động theo nhịp ngày đêm của lá cây họ Đậu', '🌙'], ['3.6', 'Cây bắt mồi', '🪰'],
      ['4.1', 'Vòng đời thực vật có hoa', '🔄'], ['4.2', 'Hạt nảy mầm và huy động chất dự trữ', '🫘'], ['4.3', 'Mô phân sinh, sinh trưởng sơ cấp và thứ cấp', '🌳'], ['4.4', 'Hormone thực vật và sự tương quan', '🧪'], ['4.5', 'Quang chu kì và phytochrome', '🌗'], ['4.6', 'Điều khiển ra hoa và chín quả trong sản xuất', '🍌'],
      ['5.1', 'Cấu tạo hoa, thụ phấn và thụ tinh kép', '🌺', 'M6'], ['5.2', 'Thụ phấn nhờ gió và nhờ côn trùng', '🐝'], ['5.3', 'Sự hình thành và phát triển của quả', '🍅'], ['5.4', 'Các hình thức sinh sản vô tính ở thực vật', '🪴']] },
    sldv: { zones: ['Dinh dưỡng và tiêu hoá', 'Hô hấp', 'Tuần hoàn', 'Miễn dịch', 'Bài tiết và cân bằng nội môi', 'Thần kinh và tập tính', 'Sinh trưởng và phát triển', 'Sinh sản'], short: ['Tiêu hoá', 'Hô hấp', 'Tuần hoàn', 'Miễn dịch', 'Bài tiết, nội môi', 'Thần kinh', 'Sinh trưởng', 'Sinh sản'], items: [
      ['1.1', 'Các hình thức tiêu hoá ở động vật', '🪱'], ['1.2', 'Tiêu hoá ở thú ăn thịt và thú ăn thực vật', '🐄'], ['1.3', 'Hệ tiêu hoá người', '🍽️', 'M7'], ['1.4', 'Biến đổi hoá học thức ăn ở mức phân tử', '⚗️'], ['1.5', 'Hấp thu chất dinh dưỡng ở ruột non', '🧽'], ['1.6', 'Viêm loét dạ dày do vi khuẩn Helicobacter pylori', '🦠'],
      ['2.1', 'Các hình thức trao đổi khí', '🐟'], ['2.2', 'Hệ hô hấp người và phổi người hút thuốc', '🫁', 'M5'], ['2.3', 'Trao đổi khí ở phế nang và vận chuyển khí trong máu', '🩸'], ['2.4', 'Bệnh về hô hấp và cách phòng', '😷'],
      ['3.1', 'Các dạng hệ tuần hoàn', '🔁'], ['3.2', 'Tim và hệ tuần hoàn người', '🫀', 'M3'], ['3.3', 'Hệ dẫn truyền tim và chu kì tim', '💓'], ['3.4', 'Huyết áp và vận tốc máu trong hệ mạch', '🩺'], ['3.5', 'Điều hoà hoạt động tim mạch', '🎚️'], ['3.6', 'Bệnh tim mạch và lối sống', '🏃'],
      ['4.1', 'Hệ miễn dịch: miễn dịch không đặc hiệu và đặc hiệu', '🛡️'], ['4.2', 'Kháng nguyên và kháng thể', '🔑'], ['4.3', 'Nhóm máu ABO, Rh và truyền máu', '🅰️'], ['4.4', 'Vaccine và đáp ứng miễn dịch lần đầu, lần sau', '💉'], ['4.5', 'Dị ứng', '🤧'], ['4.6', 'HIV, ung thư, tự miễn phá vỡ hệ miễn dịch', '🎗️'],
      ['5.1', 'Cơ chế chung điều hoà nội môi', '⚖️'], ['5.2', 'Sản phẩm thải chứa nitrogen và các dạng cơ quan bài tiết', '🧫'], ['5.3', 'Thận, nephron và quá trình tạo nước tiểu', '🫘'], ['5.4', 'Bệnh về thận và bảo vệ hệ bài tiết', '🚰'], ['5.5', 'Gan điều hoà nồng độ các chất trong máu', '🧃'], ['5.6', 'Điều hoà thân nhiệt', '🌡️'],
      ['6.1', 'Các dạng hệ thần kinh', '🪼'], ['6.2', 'Não bộ và tuỷ sống người', '🧠'], ['6.3', 'Neuron và synapse', '⚡', 'M4'], ['6.4', 'Điện thế nghỉ, điện thế hoạt động và lan truyền xung thần kinh', '📈'], ['6.5', 'Chất gây nghiện tác động lên synapse', '🚭'], ['6.6', 'Cung phản xạ', '🔨'], ['6.7', 'Mắt và tai người', '👁️', 'M9'], ['6.8', 'Tập tính bẩm sinh và tập tính học được', '🐕'],
      ['7.1', 'Biến thái ở tằm và ở ếch', '🐸'], ['7.2', 'Các giai đoạn phát triển của người', '👶'], ['7.3', 'Hormone điều hoà sinh trưởng và phát triển', '🧪'], ['7.4', 'Nhân tố bên ngoài và điều khiển sinh trưởng ở vật nuôi, ở người', '🐖'],
      ['8.1', 'Các hình thức sinh sản vô tính ở động vật', '🪸'], ['8.2', 'Thụ tinh ngoài, thụ tinh trong; đẻ trứng và đẻ con', '🥚'], ['8.3', 'Cơ quan sinh dục người', '🚻'], ['8.4', 'Thụ tinh và phát triển phôi thai người', '🤰'], ['8.5', 'Điều hoà sinh sản ở động vật', '🔄'], ['8.6', 'Điều khiển sinh sản ở vật nuôi và sinh đẻ có kế hoạch ở người', '📅']] },
    dtth: { zones: ['Di truyền phân tử', 'Di truyền nhiễm sắc thể', 'Biến dị', 'Di truyền quần thể và di truyền học người', 'Tiến hoá'], short: ['Di truyền phân tử', 'Di truyền NST', 'Biến dị', 'Quần thể, di truyền người', 'Tiến hoá'], items: [
      ['1.1', 'Tái bản DNA', '🧬'], ['1.2', 'Cấu trúc gene và hoàn thiện mRNA ở sinh vật nhân thực', '✂️'], ['1.3', 'Phiên mã', '📝'], ['1.4', 'Dịch mã và mã di truyền', '🔤'], ['1.5', 'Mối quan hệ DNA – RNA – protein – tính trạng', '➡️'], ['1.6', 'Cơ chế điều hoà operon Lac', '🎛️'], ['1.7', 'Kĩ thuật PCR và giải trình tự DNA', '🧪'], ['1.8', 'Công nghệ DNA tái tổ hợp', '🧷'],
      ['2.1', 'Cấu trúc siêu hiển vi của nhiễm sắc thể', '🧶'], ['2.2', 'Trao đổi chéo và hoán vị gene', '🔀'], ['2.3', 'Liên kết gene và bản đồ di truyền', '🗺️'], ['2.4', 'Di truyền ngoài nhân và kĩ thuật thay thế ti thể', '🔋'],
      ['3.1', 'Các dạng đột biến điểm', '❗'], ['3.2', 'Tác nhân gây đột biến và sửa chữa DNA', '☢️'], ['3.3', 'Đột biến cấu trúc nhiễm sắc thể', '🧶', 'M10'], ['3.4', 'Đột biến số lượng nhiễm sắc thể', '🔢'],
      ['4.1', 'Cân bằng Hardy–Weinberg và các nhân tố làm thay đổi tần số allele', '🎲', 'exp:2J'], ['4.2', 'Cấu trúc di truyền quần thể tự thụ phấn và giao phối gần', '🌾'], ['4.3', 'Xây dựng phả hệ', '👪'], ['4.4', 'Lập bộ nhiễm sắc thể người (karyotype)', '🔬'], ['4.5', 'Xét nghiệm tiền sản không xâm lấn (NIPT)', '🩸'], ['4.6', 'Sinh thiết tua nhau thai', '🧫'], ['4.7', 'Chọc dò dịch ối', '💉'], ['4.8', 'Chẩn đoán di truyền phôi trước chuyển phôi', '🥚'], ['4.9', 'Liệu pháp gene', '💊'], ['4.10', 'Chỉnh sửa gene bằng CRISPR–Cas9', '✂️'],
      ['5.1', 'Bằng chứng tiến hoá', '🦴'], ['5.2', 'Cơ chế hình thành loài', '🐦'], ['5.3', 'Ba giai đoạn phát sinh sự sống', '🌋'], ['5.4', 'Các đại địa chất và biến cố lớn', '🦕'], ['5.5', 'Cây sự sống và phát sinh chủng loại', '🌳'], ['5.6', 'Các giai đoạn phát sinh loài người', '🚶']] },
    sth: { zones: ['Môi trường và nhân tố sinh thái', 'Quần thể', 'Quần xã', 'Hệ sinh thái', 'Sinh quyển và bảo tồn'], short: ['Nhân tố sinh thái', 'Quần thể', 'Quần xã', 'Hệ sinh thái', 'Sinh quyển, bảo tồn'], items: [
      ['1.1', 'Bốn loại môi trường sống', '🏞️'], ['1.2', 'Quan hệ qua lại giữa sinh vật và môi trường', '🔁'], ['1.3', 'Giới hạn sinh thái', '📊'], ['1.4', 'Thích nghi của sinh vật với ánh sáng và nhiệt độ', '☀️'], ['1.5', 'Thích nghi của sinh vật với độ ẩm và nước', '🌵'], ['1.6', 'Nhịp sinh học', '⏰'],
      ['2.1', 'Quan hệ hỗ trợ và cạnh tranh trong quần thể', '🐺'], ['2.2', 'Đặc trưng của quần thể', '👥'], ['2.3', 'Kích thước quần thể tối thiểu và nguy cơ tuyệt chủng', '⚠️'], ['2.4', 'Tăng trưởng quần thể theo đường cong J và S', '📈'], ['2.5', 'Chiến lược sống r và K', '🐘'], ['2.6', 'Biến động số lượng cá thể theo chu kì', '🐇'], ['2.7', 'Khai thác quần thể bền vững', '🎣'], ['2.8', 'Quần thể người và tháp dân số', '🏙️'],
      ['3.1', 'Cấu trúc không gian của quần xã', '🌲'], ['3.2', 'Các mối quan hệ giữa các loài trong quần xã', '🤝'], ['3.3', 'Ổ sinh thái và sự phân li ổ', '🐦'], ['3.4', 'Khống chế sinh học', '🐞'], ['3.5', 'Loài ngoại lai xâm hại', '🐌'], ['3.6', 'Hiệu ứng rìa và phân mảnh nơi sống', '🧩'],
      ['4.1', 'Các kiểu hệ sinh thái', '🌍'], ['4.2', 'Chuỗi và lưới thức ăn', '🕸️'], ['4.3', 'Dòng năng lượng và tháp sinh thái', '🔺', 'M8'], ['4.4', 'Sản lượng sơ cấp của các hệ sinh thái trên Trái Đất', '🌿'], ['4.5', 'Chu trình nước, carbon và nitrogen', '♻️'], ['4.6', 'Diễn thế nguyên sinh và thứ sinh', '🌋'], ['4.7', 'Hệ sinh thái nông nghiệp và mô hình VAC', '🐟'], ['4.8', 'Ấm lên toàn cầu, phì dưỡng và sa mạc hoá', '🌡️'],
      ['5.1', 'Các khu sinh học trên Trái Đất', '🗺️'], ['5.2', 'Đa dạng sinh học Việt Nam và các loài nguy cấp', '🐅'], ['5.3', 'Thiết kế khu bảo tồn', '🏕️'], ['5.4', 'Phục hồi hệ sinh thái', '🌱'], ['5.5', 'Đô thị hoá và sinh thái nhân văn', '🏘️'], ['5.6', 'Phát triển bền vững và dấu chân sinh thái', '👣']] }
  };
  // Mô hình nạp trễ (NL.MBUILT ở js/labs/manifest.js): ghi mã mô hình vào ô thứ tư của bục và thêm vào NL.MODELS ngay tại đây,
  // nhờ đó bục mở, bảng «Đi nhanh» và đường dẫn ?mh= dùng được mà chưa phải tải mã của mô hình.
  Object.keys(NL.MBUILT || {}).forEach(lab => {
    const R = NL.MODEL_ROOMS[lab]; if (!R) return;
    R.items.forEach(q => {
      if (!NL.MBUILT[lab][q[0]]) return;
      const id = NL.modelId(lab, q[0]); q[3] = id;
      if (!NL.MODELS.find(m => m.id === id)) NL.MODELS.push({ id, no: q[0], floor: '4p', lab, short: q[1], name: q[1], icon: q[2] });
    });
  });

  const sceneId = L => 'lab7-' + L.id, modelSceneId = L => 'lab7-' + L.id + '-mh';
  const modelsOf = L => (L.models || []).map(id => NL.MODELS && NL.MODELS.find(m => m.id === id)).filter(Boolean);
  // cửa vào phòng mô hình, đặt trên tường bắc của phòng lab
  function modelDoor(s, L, a) {
    const b = a + 2.6, R = NL.MODEL_ROOMS[L.id], n = R ? R.items.length : modelsOf(L).length;
    s.deco.push({ kind: 'door', side: 'N', a, b, label: '🧊 Phòng mô hình', color: '#2F80C0', locked: false, sub: n ? n + ' mô hình' : 'Chưa có mô hình', high: false });
    s.triggers.push({ x1: a - 0.15, y1: 0, x2: b + 0.15, y2: 0.9, type: 'goto', to: modelSceneId(L), spawn: 'default' });
    s.spawns.fromModels = { x: (a + b) / 2, y: 1.6 };
  }
  // vn.js đổi mọi "số.số" thành dấu phẩy; mã thí nghiệm (1.1, 2.3…) phải giữ dấu chấm nên chèn kí tự nối không hiện hình sau dấu chấm
  const CODE = c => c.replace('.', '.\u2060');
  // Thẻ tên bàn: tên gọn có thể dài (đến ~50 kí tự) nên ngắt thành tối đa 3 dòng, mỗi dòng không quá n kí tự.
  function wrapLines(text, n) {
    const out = []; let cur = '';
    text.split(' ').forEach(w => { if (cur && (cur + ' ' + w).length > n) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
    if (cur) out.push(cur);
    return out;
  }
  // Lab Hóa sinh: mỗi bàn có một thí nghiệm dựng bằng khung chung (js/lab-hs.js), mã HS + số bàn (bàn 6.1 dùng bài HS61 dựng theo khung chung từ 27/12/2026; bài 2C cũ vẫn mở được ở tầng 4 và qua ?tn=2C).
  NL.LAB_ITEMS.forEach(it => { if (it.lab === 'hs' && !it.exp) it.exp = 'HS' + it.code.replace('.', ''); });
  // Các lab khác: bàn nào đã có bài dựng theo khung mới (khai trong js/labs/manifest.js) thì mở bài đó (mã TB11, VS21…), thay cho bài cũ gắn tạm; bài cũ vẫn mở được ở tầng 4.
  NL.LAB_ITEMS.forEach(it => { const b = it.lab !== 'hs' && NL.BUILT && NL.BUILT[it.lab]; if (b && b[it.code]) { it.oldExp = it.exp; it.exp = NL.expId(it.lab, it.code); } });
  const isOpen = it => !!(it.exp && (/^HS\d\d$/.test(it.exp) || (NL.expInfo && /^[A-Z][A-Z]\d\d$/.test(it.exp) && NL.BUILT[it.lab] && NL.BUILT[it.lab][it.code]) || NL.EXPERIMENTS.some(e => e.id === it.exp && e.ready)));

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
        s.objects.push({ kind: 'bench', x, y, w: BW, d: BD, h: 36, exp: open ? it.exp : undefined, code: CODE(it.code), short: it.short, lines: wrapLines(CODE(it.code) + ' · ' + it.short, 22), icon: it.icon, zoneColor: zn.color, open, glow: open, solid: true });
        const tr = { x1: x - 0.1, y1: y + BD + 0.1, x2: x + BW + 0.1, y2: y + BD + 0.95, code: CODE(it.code) };   // y1 sát mép bàn: đẩy cần điều khiển áp sát bàn vẫn còn trong vùng, nút không bị tắt
        s.triggers.push(open ? Object.assign(tr, { type: 'bench', exp: it.exp, label: `🔬 ${CODE(it.code)} · ${it.short}` + (it.note ? ` (${it.note})` : ''), desc: it.desc })
          : Object.assign(tr, { type: 'soon', text: `${CODE(it.code)} · ${it.short}: thí nghiệm đang được xây dựng`, label: `🚧 ${CODE(it.code)} · ${it.short}`, desc: it.desc }));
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

  // ---------- phòng mô hình của một lab (dựng lại 18/12/2026 theo bảng "Thống kê mô hình tầng Sinh") ----------
  // Cùng cách xếp với phòng lab: một lối đi thẳng từ cửa vào, các khu mô hình nằm hai bên (khu số lẻ bên trái, số chẵn bên phải), khu 1 gần cửa nhất.
  // Mỗi mô hình là một bục có biểu tượng và thẻ "mã · tên". Bục của mô hình đã dựng thì phát sáng và mở được; bục còn lại ghi "đang được xây dựng".
  const MPX = 3, MRI = 3, MRP = 4, MPER = n => (n <= 4 ? 2 : 3);
  const tagName = nm => (nm.length > 58 ? nm.split(/ \(|: |; /)[0] : nm);
  function modelRoom7(L) {
    const R = NL.MODEL_ROOMS[L.id] || { zones: [], short: [], items: [] };
    const items = R.items.map(q => ({ code: q[0], zone: +q[0].split('.')[0], name: q[1], icon: q[2], ref: q[3] || '' })), nz = R.zones.length;
    const ready = items.filter(it => it.ref).length;
    const nOf = z => items.filter(it => it.zone === z + 1).length, perOf = z => MPER(nOf(z)), rowsOf = z => Math.max(1, Math.ceil(nOf(z) / perOf(z)));
    const zwOf = z => 1 + (Math.min(perOf(z), Math.max(1, nOf(z))) - 1) * MPX + 1 + 1, zoneD = z => MRP + (rowsOf(z) - 1) * MRI;
    const side = left => R.zones.map((_, z) => z).filter(z => (z % 2 === 0) === left);
    const LW = Math.max(6, ...side(true).map(zwOf)), RW = Math.max(6, ...side(false).map(zwOf));
    const prs = Math.ceil(nz / 2), aisleX = X0 + LW, w = aisleX + AISLE + RW + 1;
    const pairD = r => Math.max(zoneD(2 * r), 2 * r + 1 < nz ? zoneD(2 * r + 1) : 0);
    const pairY = r => { let y = TOP; for (let k = prs - 1; k > r; k--) y += pairD(k); return y; };
    const d = nz ? pairY(0) + pairD(0) + 2 : 9;
    const rects = R.zones.map((nm, z) => { const left = z % 2 === 0, r = Math.floor(z / 2); return { no: z + 1, left, name: nm, short: R.short[z] || nm, color: ZONE_COLORS[z % ZONE_COLORS.length], x: left ? aisleX - zwOf(z) : aisleX + AISLE, y: pairY(r), w: zwOf(z), d: pairD(r), per: perOf(z) }; });
    const inR = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.d;
    const s = {
      id: modelSceneId(L), title: 'Tầng 4′ · Phòng mô hình · ' + L.name, floor: F, w, d, walls: true, lab7: L.id, zones: rects, camZoom: 0.82,
      floorColor(x, y) {
        const zn = rects.find(r => inR(r, x, y));
        if (zn) return tint(zn.color, (x + y) % 2 ? 0.8 : 0.87);
        if (x >= aisleX && x < aisleX + AISLE) return (x + y) % 2 ? '#DCEAF7' : '#CFE2F3';
        return (x + y) % 2 ? '#EEF4FA' : '#E2ECF5';
      },
      deco: [{ kind: 'board', side: 'N', a: Math.max(0.8, aisleX - 3.4), b: Math.min(w - 0.8, aisleX + AISLE + 3.4), lines: ['🧊 Phòng mô hình · ' + L.name.replace('Lab ', ''), nz + ' khu · ' + items.length + ' mô hình', ready ? 'Bục phát sáng: xem được ngay (' + ready + ')' : 'Các mô hình đang được xây dựng'], head: '#2F80C0' }],
      objects: [
        { kind: 'plant', x: 0.2, y: 0.3, w: 0.7, d: 0.7, solid: true }, { kind: 'plant', x: w - 1, y: 0.3, w: 0.7, d: 0.7, solid: true },
        { kind: 'plant', x: 0.2, y: d - 1.1, w: 0.7, d: 0.7, solid: true }, { kind: 'plant', x: w - 1, y: d - 1.1, w: 0.7, d: 0.7, solid: true }
      ],
      triggers: [{ x1: aisleX, y1: d - 0.5, x2: aisleX + AISLE, y2: d, type: 'goto', to: sceneId(L), spawn: 'fromModels' }],
      mats: [{ x: aisleX, y: d - 0.8, w: 2, label: 'Về ' + L.name }], tags: [],
      spawns: { default: { x: aisleX + AISLE / 2, y: d - 1.4 } },
      guide: null
    };
    if (aisleX - 3.4 >= 4.4) s.deco.push({ kind: 'window', side: 'N', a: 1, b: 3.6 });
    if (aisleX + AISLE + 3.4 <= w - 4.4) s.deco.push({ kind: 'window', side: 'N', a: w - 3.6, b: w - 1 });
    for (let y = 2.5; y + 2.6 <= d - 2; y += 4) s.deco.push({ kind: 'window', side: 'W', a: y, b: y + 2.6 });
    rects.forEach(zn => {
      const fy = zn.y + zn.d - MRP;   // hàng bục đầu tiên của khu (gần cửa nhất)
      s.objects.push({ kind: 'zsign', mode: 'mat', no: zn.no, name: zn.name, short: zn.short, color: zn.color, left: zn.left, h: 0, x: zn.left ? aisleX - 3.4 : aisleX + AISLE + 0.2, y: fy + 2.55, w: 3.2, d: 1.1, solid: false, flat: true });
      items.filter(it => it.zone === zn.no).forEach((it, k) => {
        const col = k % zn.per, x = zn.left ? aisleX - 1 - 1 - col * MPX : aisleX + AISLE + 1 + col * MPX, y = fy - Math.floor(k / zn.per) * MRI + 0.5;
        const m = /^(M|HSM|[A-Z]{2}M)\d+$/.test(it.ref) ? (NL.MODELS || []).find(q => q.id === it.ref) : null, exp = /^exp:/.test(it.ref) ? it.ref.slice(4) : '', open = !!(m || exp), key = L.id + '-' + it.code;
        s.objects.push({ kind: 'stand', x, y, w: 1, d: 1, h: 26, icon: it.icon, no: CODE(it.code), short: it.name, mcode: CODE(it.code), key, lines: wrapLines(CODE(it.code) + ' · ' + tagName(it.name), 24), zoneColor: zn.color, open, model: m ? m.id : undefined, solid: true });
        const tr = { x1: x - 0.35, y1: y + 1, x2: x + 1.35, y2: y + 1.8, stand: key };
        if (m) Object.assign(tr, { type: 'model', model: m.id });
        else if (exp) Object.assign(tr, { type: 'bench', exp, label: `🧊 ${CODE(it.code)} · ${it.name}` });
        else Object.assign(tr, { type: 'soon', text: `${CODE(it.code)} · ${it.name}: mô hình đang được xây dựng`, label: `🚧 ${CODE(it.code)} · ${it.name}` });
        s.triggers.push(tr);
      });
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
    if (o.kind === 'stand' && o.mcode) {
      NL.box(c, o.x, o.y, o.w, o.d, o.h, o.open ? '#D7E6F2' : '#E4E9EE', { top: '#FFFFFF' });
      const p = NL.iso(o.x + o.w / 2, o.y + o.d / 2), b = o.open ? Math.sin(t * 2 + o.x * 1.7) * 4 : 0, top = p.y - o.h;
      if (o.open) {
        const gr = c.createRadialGradient(p.x, top - 30 + b, 4, p.x, top - 30 + b, 34); gr.addColorStop(0, 'rgba(120,230,255,.55)'); gr.addColorStop(1, 'rgba(120,230,255,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(p.x, top - 30 + b, 34, 0, 7); c.fill();
        c.fillStyle = 'rgba(120,220,255,.35)'; c.beginPath(); c.moveTo(p.x - 18, top - 4); c.lineTo(p.x + 18, top - 4); c.lineTo(p.x + 8, top - 26 + b); c.lineTo(p.x - 8, top - 26 + b); c.fill();
      }
      c.save(); if (!o.open) c.globalAlpha = 0.8;
      c.font = (o.open ? 30 : 24) + "px 'Segoe UI Emoji','Apple Color Emoji',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.icon, p.x, top - (o.open ? 32 : 16) + b); c.restore();
      const lines = o.lines, fs = 11.5, lh = fs * 1.2, h = lh * lines.length + fs * 0.7, by = top - (o.open ? 56 : 36);
      c.font = `800 ${fs}px 'Baloo 2', sans-serif`;
      const w = Math.max(...lines.map(q => c.measureText(q).width)) + fs * 1.4, cy = by - h / 2;
      c.fillStyle = o.open ? o.zoneColor : tint(o.zoneColor, 0.62); NL.rr(c, p.x - w / 2, cy - h / 2, w, h, Math.min(h / 2, 13)); c.fill();
      if (o.open) { c.strokeStyle = '#FFE27A'; c.lineWidth = 2.5; NL.rr(c, p.x - w / 2, cy - h / 2, w, h, Math.min(h / 2, 13)); c.stroke(); }
      c.fillStyle = o.open ? '#fff' : '#1F4E79'; c.textAlign = 'center'; c.textBaseline = 'middle';
      lines.forEach((q, k) => c.fillText(q, p.x, cy - h / 2 + fs * 0.35 + lh * (k + 0.5) + 1));
      return;
    }
    if (!o.code) { drawBase(c, o, t); return; }
    const p = NL.iso(o.x + o.w / 2, o.y + o.d / 2), top = p.y - o.h, lines = o.lines || [o.code + ' · ' + o.short];
    if (o.open) drawBase(c, o, t);
    else {
      NL.box(c, o.x, o.y, o.w, o.d, o.h, '#E8EEF3', { top: '#FFFFFF' });
      c.font = "26px 'Segoe UI Emoji','Apple Color Emoji',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(o.icon || '🧪', p.x, top - 4);
    }
    if (lines.length < 2) { NL.pill(c, p.x, top - 46, lines[0], o.zoneColor, '#fff', 12); return; }
    // thẻ nhiều dòng: đáy thẻ giữ nguyên chỗ của thẻ một dòng, thẻ mọc lên phía trên
    const fs = 12, lh = fs * 1.2, h = lh * lines.length + fs * 0.7;
    c.font = `800 ${fs}px 'Baloo 2', sans-serif`;
    const w = Math.max(...lines.map(t => c.measureText(t).width)) + fs * 1.4, cy = top - 46 + fs * 0.8 - h / 2;
    c.fillStyle = o.zoneColor; NL.rr(c, p.x - w / 2, cy - h / 2, w, h, Math.min(h / 2, 14)); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((t, k) => c.fillText(t, p.x, cy - h / 2 + fs * 0.35 + lh * (k + 0.5) + 1));
  };

  // Tên ngắn của các cảnh mới cho màn hình giáo viên
  NL.SCENE_SHORT_EXTRA = Object.assign({ ['f' + F]: 'T4′' }, Object.fromEntries(NL.LABS7.map(L => [sceneId(L), L.name])), Object.fromEntries(NL.LABS7.map(L => [modelSceneId(L), 'Mô hình · ' + L.name.replace('Lab ', '')])));
  NL.TEACHER_FLOORS_EXTRA = [['f' + F, 'T4′ Sinh']].concat(NL.LABS7.map(L => [sceneId(L), L.name.replace('Lab ', '')]));
})();
