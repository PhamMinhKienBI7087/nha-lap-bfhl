/* Nhà Láp · Phòng mô hình Lab Hóa sinh: «Ảnh thật» để đối chiếu và trò «Thử tài» của 16 mô hình.
   ẢNH: toàn bộ lấy từ Wikimedia Commons, giấy phép mở, nhúng bằng link (không lưu trên máy chủ của Nhà Láp).
   Tên tệp, tác giả, giấy phép đọc từ trang ảnh ngày 26/12/2026; từng ảnh đã được mở xem trước khi chọn.
   f: tên tệp trên Commons · t: ảnh cho thấy gì · by: tác giả · lic: giấy phép · tab: tab của mô hình nên mở khi xem ảnh · n: gợi ý đối chiếu · pick, tog, sl: trạng thái mô hình web tự mở để so với ảnh.
   NGUỒN của các câu gợi ý nằm ngoài mô tả của người chụp (đọc ngày 26/12/2026; sổ nguồn đầy đủ ở Project):
   - kim cương, than chì, graphene: OpenStax Chemistry 2e, mục 18.4 (kim cương: mỗi C nối 4 C; than chì: lớp vòng sáu cạnh, mỗi C nối 3 C; graphene: một lớp than chì);
   - bông tuyết sáu nhánh do cấu trúc tinh thể của nước đá: NOAA NESDIS «How do snowflakes form?»;
   - mỡ dự trữ trong tế bào mỡ, mỡ là triglyceride: OpenStax Biology 2e, mục 3.3; sợi bông khoảng 90% là cellulose: «Biology Essentials» (eCampusOntario Pressbooks), mục 3.2;
   - statin ức chế HMG-CoA reductase, enzyme tổng hợp cholesterol: OpenStax Biology 2e, mục 6.5; statin chiếm một phần chỗ gắn của HMG-CoA: Istvan và Deisenhofer 2001, Science 292:1160, doi:10.1126/science.1059344 (mới đọc phần tóm tắt, theo PubMed);
   - màng trong ti thể gấp thành nhiều nếp: OpenLearn (The Open University) «A tour of the cell», mục 4.10; H⁺ đi qua ATP synthase từ khoang giữa hai màng vào chất nền: OpenStax Biology 2e, mục 7.4;
   - hồng cầu hình liềm, bướu cổ, phép thử Benedict, tinh bột với iodine, đơn vị co cơ: theo đúng nguồn đã ghi ở từng mô hình. */
(function () {
  'use strict';
  const PD = 'Phạm vi công cộng', CC0 = ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.vi'];
  const L = { by3: ['CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/deed.vi'], by4: ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/deed.vi'], sa3: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/deed.vi'], sa4: ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/deed.vi'] };
  const P = (f, t, by, lic, tab, n, x) => Object.assign({ f, t, by, lic: Array.isArray(lic) ? lic[0] : lic, lu: Array.isArray(lic) ? lic[1] : '', tab, n }, x || {});   // x: trạng thái mô hình cần mở khi xem ảnh (pick: nút chọn, tog: công tắc bật, off: công tắc tắt, sl: thanh trượt)

  NL.PHOTOS = Object.assign(NL.PHOTOS || {}, {
    HSM11: [
      P('Frangula alnus with magnesium deficiency.jpg', 'Lá cây <i>Frangula alnus</i> ngả vàng do thiếu magnesium', 'Karduelis', PD, 'def', 'Mô hình đang ở «Magnesium (Mg)», thanh «thiếu hụt» 80%: so lá cây lúa trong mô hình với lá trong ảnh.', { pick: ['Magnesium (Mg)'], sl: ['Thanh «thiếu hụt»', 80] }),
      P('Mg deficiency Vulindlela 1995-3-30 2018 01 23 2235.jpg', 'Lá ngô có triệu chứng thiếu magnesium, trồng trên đất chua ở KwaZulu-Natal, Nam Phi', 'Alandmanson', L.by4, 'def', 'Phần thịt lá giữa các gân nhạt màu thành sọc, còn gân lá vẫn xanh. So với cây lúa thiếu magnesium trong mô hình.', { pick: ['Magnesium (Mg)'], sl: ['Thanh «thiếu hụt»', 80] }),
      P('Goitre.jpg', 'Bướu cổ: tuyến giáp to ra ở phía trước cổ', 'Almazi', PD, 'def', 'Mô hình đang ở «Iodine (I)», thanh «thiếu hụt» 80%: so tuyến giáp của hình người trong mô hình với ảnh.', { pick: ['Iodine (I)'], sl: ['Thanh «thiếu hụt»', 80] })
    ],
    HSM12: [
      P('Carbon atoms in graphene.jpg', 'Graphene dưới kính hiển vi lực nguyên tử: các nguyên tử carbon xếp thành mạng ô sáu cạnh (thước 0,5 nm; theo mô tả của người chụp)', 'AFM real', CC0, 'chain', 'Graphene là một lớp than chì dày đúng một nguyên tử: mỗi nguyên tử carbon nối với ba nguyên tử carbon bên cạnh thành các ô sáu cạnh. Trong mô hình, carbon cũng nối với carbon thành mạch thẳng, mạch nhánh và mạch vòng.'),
      P('Graphite-and-diamond-with-scale.jpg', 'Than chì (trái) và kim cương (phải): hai dạng của cùng một nguyên tố carbon', 'Robert M. Lavinsky', L.sa3, 'ch4', 'Cùng là carbon: trong kim cương mỗi nguyên tử nối với bốn nguyên tử bên cạnh thành mạng ba chiều (giống bốn liên kết của carbon trong methane), trong than chì mỗi nguyên tử nối với ba nguyên tử bên cạnh thành từng lớp phẳng.')
    ],
    HSM13: [
      P('SnowflakesWilsonBentley.jpg', 'Bông tuyết chụp qua kính hiển vi (Wilson Bentley, 1902): bông nào cũng có sáu nhánh', 'Wilson Bentley', PD, 'many', 'Bông tuyết có sáu nhánh vì trong nước đá các phân tử nước xếp theo mạng lục giác. Mô hình đang ở −10 °C: so với mạng nước đá trong mô hình.', { sl: ['Nhiệt độ', -10] }),
      P('Bentley Snowflake 814.jpg', 'Một tinh thể tuyết hình sáu cạnh (Wilson Bentley, 1902)', 'Wilson Bentley', PD, 'many', 'Em đếm số cạnh và số nhánh của tinh thể tuyết này, rồi so với mạng nước đá trong mô hình (đang ở −10 °C).', { sl: ['Nhiệt độ', -10] })
    ],
    HSM14: [
      P('Gerris lacustris, commonly known as the common pond skater (Schaatsenrijder) or common water strider with clearly visible that he floats by the so called surface tension of the water - panoramio.jpg', 'Con gọng vó nước <i>Gerris lacustris</i> đứng trên mặt ao: mặt nước lõm xuống dưới từng bàn chân', 'Henk Monster', L.by3, 'ten', 'So với con gọng vó nước đứng trên mặt ao ở tab «Sức căng bề mặt».'),
      P('Capillaryaction.jpg', 'Các ống thuỷ tinh to nhỏ khác nhau: ống càng hẹp, nước dâng càng cao', 'Dr. Keith Hayward (Cục Khảo sát Địa chất Hoa Kỳ, USGS)', PD, 'cap', 'So với ba ống thuỷ tinh ở tab «Mao dẫn».'),
      P('Oberauroff, fish pond frozen with reflections.jpg', 'Ao cá đóng băng trên mặt ở Oberauroff', 'Gerda Arendt', CC0, 'ice', 'Nước đá nhẹ hơn nước lỏng nên nổi thành một lớp trên mặt ao: so với tab «Nước đá nổi».')
    ],
    HSM21: [
      P('Sugar 2xmacro.jpg', 'Tinh thể đường saccharose chụp cận cảnh', 'Lauri Andler (Phantom)', L.sa3, 'di', 'Mỗi hạt đường là một tinh thể gồm vô số phân tử saccharose. Mô hình đang hiện một phân tử saccharose.', { pick: ['Saccharose (đường mía)'] }),
      P('Benedict precipitate 20211012 093944.jpg', 'Thuốc thử Benedict sau phản ứng: ống ở giữa có kết tủa màu đỏ cam (đỏ gạch) lắng dưới đáy, các ống bên cạnh còn màu xanh lam', 'HunterRSC', CC0, 'di', 'Đường khử đun với thuốc thử Benedict cho kết tủa đỏ gạch. Mô hình đang tô sáng nhóm khử của maltose, nhóm gây ra phản ứng này.', { pick: ['Maltose (đường mạch nha)'], tog: ['Tô sáng nhóm khử'] })
    ],
    HSM22: [
      P('Potato amyloplasts stained with Lugol’s solution.jpg', 'Tế bào củ khoai tây nhuộm dung dịch Lugol (iodine), phóng đại 400 lần: các hạt tinh bột bắt màu xanh tím', 'Aleromjar1403', CC0, 'zoom', 'Mô hình đang ở mức phóng «2. Tế bào» và đã nhỏ dung dịch iodine: so các hạt tinh bột trong tế bào của mô hình với ảnh.', { pick: ['2. Tế bào'], tog: ['Nhỏ dung dịch iodine'] }),
      P('Potato Starch Polarized light 100x.jpg', 'Hạt tinh bột khoai tây dưới kính hiển vi ánh sáng phân cực, phóng đại 100 lần', 'Photon 400 750', L.sa4, 'zoom', 'Mỗi hạt tròn hoặc bầu dục là một hạt tinh bột. Mô hình đang ở mức phóng «3. Hạt tinh bột», chưa nhỏ iodine.', { pick: ['3. Hạt tinh bột'], off: ['Nhỏ dung dịch iodine'] }),
      P('CSIRO ScienceImage 8114 Cotton fibre.jpg', 'Một sợi bông dưới kính hiển vi điện tử quét', 'CSIRO', L.by3, 'cel', 'Sợi bông gồm chủ yếu là cellulose: so với các mạch cellulose nằm song song trong mô hình.')
    ],
    HSM31: [
      P('Connective Tissue Adipose (41066513194).jpg', 'Mô mỡ dưới kính hiển vi, phóng đại 400 lần: mỗi ô lớn là một tế bào mỡ', 'Berkshire Community College Bioscience Image Library', CC0, 'tg', 'Động vật có vú dự trữ mỡ trong các tế bào mỡ; mỡ chính là triglyceride, loại phân tử ở tab «Mỡ và dầu».')
    ],
    HSM32: [
      P('Phosphatidylcholine liposomes stained with acridine orange.jpg', 'Liposome phosphatidylcholine nhuộm huỳnh quang, phóng đại 1250 lần: mỗi vòng sáng là vỏ phospholipid của một túi', 'ArkhipovSergey', L.sa4, null, 'Phospholipid trong nước tự xếp thành lớp vỏ khép kín. Mô hình đang ở cách xếp «Túi lớp kép».', { pick: ['Túi lớp kép'] })
    ],
    HSM41: [
      P('ABDNAxrgpj.jpg', 'Ảnh nhiễu xạ tia X của sợi DNA dạng A và dạng B', 'I. C. Baianu và cs. (1994)', L.sa3, 'dna', 'Mô hình ở tab «DNA mạch kép» là DNA dạng B, dựng từ toạ độ PDB 1BNA.'),
      P('Estrazione del DNA.jpg', 'Tách DNA từ quả chuối: khối sợi trắng đục ở lớp trên là DNA kết tủa (theo mô tả của người làm thí nghiệm)', 'Marcogrimaldi13', L.sa4, 'dna', 'Khối sợi nhìn thấy bằng mắt thường gồm vô số phân tử DNA như phân tử trong mô hình.')
    ],
    HSM42: [
      P('Cellular Fingerprint (6842745119).jpg', 'Biểu đồ điện di STR thật ở năm vị trí (D5S818, D13S317, D7S820, D16S539, CSF1PO): mỗi đỉnh là một allele, số ghi dưới đỉnh là số lần lặp', 'Viện Tiêu chuẩn và Công nghệ Hoa Kỳ (NIST)', PD, 'lab', 'So với hình các đỉnh ở bước ④ và ⑤ của tab «Bàn giám định».'),
      P('STR electropherogram of a three person mixture.jpg', 'Biểu đồ điện di STR của mẫu trộn DNA ba người theo tỉ lệ 5 : 2 : 1', 'Viện Tiêu chuẩn và Công nghệ Hoa Kỳ (NIST)', PD, 'crime', 'Mẫu trộn của nhiều người có thể có nhiều hơn hai đỉnh ở một vị trí, nên khó đọc hơn mẫu của một người.'),
      P('Thermal cycler for PCR.jpg', 'Máy luân nhiệt dùng để chạy phản ứng PCR', 'Juan Carlos Fonseca Mata', L.sa4, 'lab', 'So với máy ở bước ③ của tab «Bàn giám định».')
    ],
    HSM51: [
      P('Glycine crystals.jpg', 'Tinh thể glycine, phóng đại 45 lần', 'A. T. Cameron (1928)', PD, 'aa', 'Nhóm R của glycine chỉ là một nguyên tử hydrogen. Mô hình đang hiện một phân tử glycine (Gly).', { pick: ['Gly'] })
    ],
    HSM52: [
      P('Sickle cells in blood.jpg', 'Tiêu bản máu nhuộm Giemsa của một người mắc bệnh hồng cầu hình liềm', 'Dr Graham Beards', L.sa4, 'b1', 'Mô hình đang hiện chuỗi β với amino acid số 6 đã thay: valine thay cho glutamic acid, như ở người mang bệnh hồng cầu hình liềm.', { pick: ['Chuỗi β (146 amino acid)'], tog: ['Thay amino acid số 6 của chuỗi β'] }),
      P('Aequorea4.jpg', 'Sứa <i>Aequorea victoria</i>, loài có protein huỳnh quang lục GFP', 'Ssblakely', 'Dùng tự do, phải ghi tên tác giả', 'b2', 'Mô hình đang hiện phiến gấp β lấy từ protein GFP của loài sứa này.', { pick: ['Phiến gấp β (GFP)'] })
    ],
    HSM61: [
      P('Lysozyme Crystals in Hanging-Drop Formation.jpg', 'Tinh thể của enzyme lysozyme mọc trong một giọt dung dịch treo', 'Rohit Sharma', L.by4, 'fit', 'Muốn biết hình dạng một enzyme tới từng nguyên tử, người ta nuôi tinh thể của nó rồi chiếu tia X; hai dạng của glucokinase trong mô hình cũng đo từ tinh thể.'),
      P('X-ray diffraction pattern 3clpro.jpg', 'Ảnh nhiễu xạ tia X của tinh thể enzyme 3CLpro (một protease của virus SARS), độ phân giải 2,1 Å', 'Jeff Dahl', L.sa3, 'site', 'Từ vị trí và độ đậm nhạt của các chấm như thế này, người ta tính ra vị trí từng nguyên tử của enzyme.')
    ],
    HSM62: [
      P('Catalase reaction.jpg', 'Phản ứng của catalase trên lam kính (theo tên tệp của người tải ảnh): bọt khí sủi lên', 'Nase', L.sa3, 'liver', 'Catalase phân giải hydrogen peroxide thành nước và khí oxygen: so với bọt khí ở cốc 2 của tab «Lát gan và oxy già».')
    ],
    HSM63: [
      P('Atorvastatin varieties.jpg', 'Các hộp thuốc atorvastatin bán ở Anh. Atorvastatin thuộc nhóm statin, các chất ức chế enzyme HMG-CoA reductase', 'Whispyhistory', L.sa4, 'comp', 'HMG-CoA reductase là enzyme cơ thể dùng để tổng hợp cholesterol; ức chế enzyme này thì cơ thể tạo ít cholesterol hơn.'),
      P('Atorvastatin binding.png', 'Atorvastatin gắn vào phần xúc tác của enzyme HMG-CoA reductase người (hình dựng từ cấu trúc tinh thể PDB 1HWK, không phải ảnh chụp)', 'A2-33', L.sa3, 'comp', 'Statin chiếm một phần chỗ gắn của cơ chất HMG-CoA, nên cơ chất không vào được trung tâm hoạt động (Istvan và Deisenhofer, 2001): so với tab «Ức chế cạnh tranh».')
    ],
    HSM64: [
      P('Human skeletal muscle tissue 1 - TEM.jpg', 'Cơ xương người dưới kính hiển vi điện tử truyền qua: các tơ cơ có vân sáng tối lặp lại, mỗi đoạn lặp là một đơn vị co cơ', 'Louisa Howard', PD, 'cell', 'So với đơn vị co cơ nằm giữa hai đĩa Z ở tab «Tế bào cơ».'),
      P('Mitochondria, mammalian lung - TEM (2).jpg', 'Ti thể trong mô phổi động vật có vú dưới kính hiển vi điện tử truyền qua (thước 200 nm)', 'Louisa Howard', PD, 'syn', 'Các nếp gấp bên trong ti thể là màng trong; enzyme ATP synthase nằm trên màng này (xem tab «ATP synthase»).')
    ]
  });

  /* «Thử tài». spots: các nhãn của một tab được che thành «?», web gọi tên, học sinh chạm vào đúng nhãn ([chữ có trong nhãn, hoặc '=chữ' nếu phải trùng cả nhãn; câu gọi tên]).
     steps: các thẻ bị xáo trộn, học sinh chạm theo đúng thứ tự. Nội dung chỉ lấy từ chính mô hình. */
  NL.CHALLENGE = Object.assign(NL.CHALLENGE || {}, {
    HSM11: { steps: { t: 'Xếp bốn nguyên tố theo tỉ lệ khối lượng trong cơ thể người, từ nhiều tới ít', items: ['Oxygen (O)', 'Carbon (C)', 'Hydrogen (H)', 'Nitrogen (N)'], done: 'O khoảng 65%, C 18%, H 10%, N 3% khối lượng cơ thể.' } },
    HSM12: { steps: { t: 'Xếp bốn phân tử theo số nguyên tử carbon, từ ít tới nhiều', items: ['Methane', 'Ethene', 'Butane', 'Glucose'], done: 'Methane có 1 carbon, ethene 2, butane 4, glucose 6.' } },
    HSM13: {
      spots: { tab: 'salt', items: [['=Na⁺', 'Ion natri, mang điện dương'], ['=Cl⁻', 'Ion chloride, mang điện âm'], ['Đầu O', 'Phân tử nước quay đầu oxygen vào ion dương'], ['Đầu H', 'Phân tử nước quay đầu hydrogen vào ion âm']] },
      steps: { t: 'Muối ăn tan trong nước: xếp các bước theo thứ tự', items: ['Tinh thể muối ăn được thả vào nước', 'Các phân tử nước vây quanh những ion ở mặt ngoài tinh thể: đầu O quay vào Na⁺, đầu H quay vào Cl⁻', 'Lực hút của nhiều phân tử nước kéo ion rời khỏi tinh thể', 'Mỗi ion nằm giữa một lớp vỏ phân tử nước và phân tán trong dung dịch'] }
    },
    HSM14: {
      spots: { tab: 'cap', items: [['Ống nhỏ', 'Ống có cột nước dâng cao nhất'], ['Ống to', 'Ống có cột nước dâng thấp nhất'], ['Ống vừa', 'Ống có cột nước dâng ở mức giữa'], ['=thành ống', 'Thành ống thuỷ tinh (trong vòng kính lúp)'], ['=lực bám dính', 'Lực hút giữa phân tử nước và thành ống'], ['=lực liên kết', 'Lực hút giữa các phân tử nước với nhau']] },
      steps: { t: 'Đổ mồ hôi làm mát cơ thể: xếp các bước theo thứ tự', items: ['Mồ hôi tiết ra, phủ lên mặt da', 'Phân tử nước trong giọt mồ hôi nhận nhiệt từ da', 'Các liên kết hydrogen đang giữ phân tử đó bị đứt', 'Phân tử nước bay vào không khí, mang theo phần nhiệt đã nhận', 'Da mất bớt nhiệt nên mát đi'] }
    },
    HSM21: {
      spots: { tab: 'mono', items: [['=1', 'Carbon số 1'], ['=2', 'Carbon số 2'], ['=3', 'Carbon số 3'], ['=4', 'Carbon số 4'], ['=5', 'Carbon số 5'], ['=6', 'Carbon số 6'], ['–OH ở carbon số 1', 'Nhóm –OH gắn với carbon số 1']], ask: 5 },
      steps: { t: 'Hai phân tử glucose ghép thành maltose: xếp các bước theo thứ tự', items: ['Hai phân tử glucose tiến lại gần nhau', 'Nhóm –OH ở carbon số 1 của phân tử này gặp nhóm –OH ở carbon số 4 của phân tử kia', 'Một phân tử nước tách ra, hai gốc glucose nối với nhau qua một nguyên tử O (liên kết glycosidic)', 'Sản phẩm là một phân tử maltose'] }
    },
    HSM22: { steps: { t: 'Tinh bột trong củ khoai tây: xếp từ lớn tới nhỏ', sub: 'Chạm vào các thẻ bên phải theo thứ tự từ vật lớn nhất tới vật nhỏ nhất.', items: ['Củ khoai tây', 'Tế bào của củ', 'Hạt tinh bột nằm trong tế bào', 'Phân tử amylose, amylopectin', 'Gốc glucose'], done: 'Đây cũng là các mức phóng to ở tab «Soi củ khoai tây».' } },
    HSM31: {
      spots: { tab: 'pl', items: [['Đầu ưa nước', 'Đầu ưa nước của phospholipid'], ['Hai đuôi kị nước', 'Hai đuôi kị nước (hai mạch acid béo)'], ['=P', 'Nguyên tử phosphorus của nhóm phosphate'], ['=N⁺', 'Nguyên tử nitrogen mang điện dương của choline']] },
      steps: { t: 'Tạo một phân tử triglyceride (mỡ, dầu): xếp các bước theo thứ tự', items: ['Một phân tử glycerol có ba nhóm –OH', 'Ba phân tử acid béo tới, mỗi phân tử có một nhóm –COOH', 'Mỗi nhóm –OH phản ứng với một nhóm –COOH, tách ra một phân tử nước', 'Hình thành ba liên kết ester: một phân tử triglyceride'] }
    },
    HSM32: { steps: { t: 'Phospholipid tự xếp thành lớp kép: xếp các bước theo thứ tự', items: ['Các phân tử phospholipid nằm rải rác trong nước', 'Đuôi kị nước chụm vào nhau để tránh nước, đầu ưa nước quay ra phía nước', 'Các phân tử xếp thành hai lớp, đuôi của hai lớp quay vào nhau', 'Lớp kép hoàn chỉnh: nước ở hai phía, phần giữa không có nước'] } },
    HSM41: { steps: { t: 'Tách hai mạch DNA rồi ghép mạch bổ sung: xếp các bước theo thứ tự', items: ['Hai mạch DNA xoắn vào nhau, các base bắt cặp A – T, G – C', 'Liên kết hydrogen giữa các cặp base bị đứt', 'Hai mạch tách rời nhau, các base lộ ra', 'Nucleotide mới bắt cặp với base trên mạch khuôn: A với T, G với C', 'Hình thành mạch mới bổ sung với mạch khuôn'], done: 'Em tự làm lại ở tab «Tách mạch, ghép cặp».' } },
    HSM42: {
      spots: { tab: 'lab', items: [['① Mẫu', 'Ống đựng que tăm bông lấy mẫu'], ['② Tách chiết', 'Các ống nhỏ ở bước tách chiết và định lượng DNA'], ['③ PCR', 'Máy luân nhiệt chạy phản ứng PCR'], ['④ Điện di', 'Máy điện di mao quản']] },
      steps: { t: 'Lập hồ sơ DNA từ một mẫu sinh học: xếp các bước theo thứ tự', items: ['Thu mẫu sinh học có tế bào (máu, tế bào da…)', 'Tách chiết DNA khỏi tế bào và đo lượng DNA thu được', 'Nhân bản các vùng STR bằng phản ứng PCR', 'Điện di mao quản để tách các đoạn DNA theo chiều dài', 'Lập hồ sơ DNA rồi so với hồ sơ đối chứng'] }
    },
    HSM51: {
      spots: { tab: 'aa', items: [['Nhóm amino', 'Nhóm amino (–NH₂)'], ['Nhóm carboxyl', 'Nhóm carboxyl (–COOH)'], ['Carbon α', 'Carbon α, nguyên tử carbon ở giữa'], ['Nhóm R', 'Nhóm R (mạch bên)']] },
      steps: { t: 'Hai amino acid nối thành dipeptide: xếp các bước theo thứ tự', items: ['Hai amino acid tiến lại gần nhau', 'Nhóm –COOH của amino acid thứ nhất gặp nhóm –NH₂ của amino acid thứ hai', 'Một phân tử nước tách ra, C nối với N: liên kết peptide', 'Sản phẩm là một dipeptide có một đầu N và một đầu C'] }
    },
    HSM52: { steps: { t: 'Xếp bốn bậc cấu trúc của protein, từ bậc 1 tới bậc 4', items: ['Trình tự các amino acid trong chuỗi polypeptide', 'Từng đoạn chuỗi cuộn thành xoắn α hoặc gấp thành phiến β', 'Cả chuỗi cuộn gập thành một hình dạng ba chiều', 'Nhiều chuỗi polypeptide ghép lại thành một phân tử'], done: 'Hemoglobin ở tab «Bậc 4» gồm 4 chuỗi.' } },
    HSM61: { steps: { t: 'Một lượt xúc tác của enzyme: xếp các bước theo thứ tự', items: ['Cơ chất đi vào khe giữa hai thuỳ của enzyme', 'Enzyme đổi hình dạng, khép lại ôm lấy cơ chất', 'Phản ứng xảy ra trong trung tâm hoạt động, tạo ra sản phẩm', 'Enzyme mở ra, sản phẩm rời đi', 'Enzyme trở lại hình dạng cũ, sẵn sàng cho lượt mới'] } },
    HSM62: {
      spots: { tab: 'liver', items: [['Cốc 1', 'Cốc đối chứng, chỉ có oxy già'], ['Lát gan tươi', 'Lát gan tươi, nơi có enzyme catalase'], ['Que đóm', 'Que đóm còn tàn đỏ'], ['=catalase', 'Enzyme catalase (trong vòng kính lúp)'], ['=2 H₂O₂', 'Chất phản ứng: hydrogen peroxide'], ['=2 H₂O + O₂', 'Sản phẩm: nước và khí oxygen']] },
      steps: { t: 'Thí nghiệm lát gan và oxy già: xếp các bước theo thứ tự', items: ['Rót dung dịch oxy già (H₂O₂) vào cốc', 'Thả lát gan tươi vào cốc', 'Catalase trong gan phân giải H₂O₂, bọt khí sủi lên', 'Đưa que đóm còn tàn đỏ lại gần miệng cốc', 'Que đóm bùng cháy trở lại: khí thoát ra là oxygen'] }
    },
    HSM63: {
      spots: { tab: 'fb', ask: 5, items: [['Enzyme 1', 'Enzyme bị sản phẩm cuối D ức chế'], ['Enzyme 2', 'Enzyme biến chất B thành chất C'], ['Enzyme 3', 'Enzyme xúc tác bước cuối, biến chất C thành D'], ['Chất A', 'Chất nguyên liệu ở đầu chuỗi phản ứng'], ['Chất B', 'Chất do enzyme 1 tạo ra'], ['Chất C', 'Chất mà enzyme 3 biến thành sản phẩm cuối'], ['Sản phẩm cuối D', 'Sản phẩm cuối của chuỗi phản ứng'], ['Kho sản phẩm D', 'Nơi sản phẩm D tích lại']] },
      steps: { t: 'Ức chế ngược: xếp các bước theo thứ tự', items: ['Enzyme 1 biến chất A thành chất B', 'Enzyme 2 và enzyme 3 biến tiếp B thành C rồi thành sản phẩm cuối D', 'Sản phẩm D tích lại nhiều', 'Một phân tử D gắn vào vị trí dị lập thể của enzyme 1', 'Enzyme 1 ngừng hoạt động, cả chuỗi phản ứng dừng lại'] }
    },
    HSM64: {
      spots: { tab: 'atp', items: [['Adenine', 'Base adenine'], ['Đường ribose', 'Đường ribose'], ['Phosphate 1', 'Nhóm phosphate thứ nhất, gắn với đường ribose'], ['Phosphate 2', 'Nhóm phosphate thứ hai, nằm ở giữa'], ['Phosphate 3', 'Nhóm phosphate ngoài cùng, bị cắt khi ATP thành ADP']] },
      steps: { t: 'Chu trình ATP – ADP trong tế bào cơ: xếp các bước theo thứ tự', items: ['ATP gắn vào đầu myosin', 'ATP bị cắt thành ADP và Pᵢ, giải phóng năng lượng', 'Đầu myosin gập lại, kéo sợi actin: cơ co', 'ADP và Pᵢ đi tới ti thể', 'Enzyme ATP synthase ghép ADP với Pᵢ thành ATP'], done: 'Em xem lại ở tab «Tế bào cơ».' }
    }
  });
})();
