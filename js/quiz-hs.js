// Ngân hàng câu hỏi Lab Hóa sinh (tầng 4′). Cùng định dạng với js/quiz-data.js:
// q: câu hỏi; o: 4 phương án; a: vị trí đáp án đúng (0 = A); e: lời giải; h: gợi ý khi chọn sai.
// Quy tắc (thầy Kiên, 15/12/2026): câu ngắn, có từ để hỏi, kết thúc bằng "?", mức kiểm tra đơn giản; không "Theo SGK".
// Mỗi lần làm, web rút ngẫu nhiên 4 câu và đảo thứ tự phương án.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
Object.assign(NL.QUIZ, {
 "HS11": [
  {"q":"Ống nước cất trong mỗi phép thử có vai trò gì?","o":["Pha loãng thuốc thử","Làm đối chứng","Rửa ống nhỏ giọt","Hoà tan kết tủa"],"a":1,"e":"Ống nước cất không đổi cho thấy hiện tượng là do ion trong tro, không phải do thuốc thử."},
  {"q":"Vì sao không hoà tro bằng HCl khi cần tìm ion Cl⁻?","o":["HCl không hoà tan được tro","HCl làm mất màu kết tủa","HCl đưa thêm Cl⁻ vào dịch lọc","HCl bay hơi quá nhanh"],"a":2,"e":"Hoá chất xử lí mẫu không được chứa chính ion đang cần tìm."},
  {"q":"Khí nào thoát ra khi rót acid vào tro?","o":["O₂","H₂","CO₂","N₂"],"a":2,"e":"Muối carbonate trong tro phản ứng với acid, giải phóng CO₂."},
  {"q":"Thuốc thử nào dùng để nhận biết ion Cl⁻?","o":["AgNO₃","BaCl₂","KSCN","Ammonium oxalate"],"a":0,"e":"Ag⁺ kết hợp với Cl⁻ tạo kết tủa trắng AgCl."},
  {"q":"Thuốc thử nào dùng để nhận biết ion SO₄²⁻?","o":["AgNO₃","BaCl₂","KSCN","Ammonium molybdate"],"a":1,"e":"Ba²⁺ kết hợp với SO₄²⁻ tạo kết tủa trắng BaSO₄."},
  {"q":"Ion nào tạo kết tủa vàng với ammonium molybdate khi ủ ấm?","o":["Cl⁻","Ca²⁺","PO₄³⁻","Fe³⁺"],"a":2,"e":"PO₄³⁻ tạo kết tủa vàng ammonium phosphomolybdate; ủ ấm giúp kết tủa xuất hiện rõ."},
  {"q":"Ion nào tạo màu đỏ với dung dịch KSCN?","o":["Fe³⁺","Ca²⁺","Cl⁻","SO₄²⁻"],"a":0,"e":"Fe³⁺ kết hợp với SCN⁻ tạo phức màu đỏ."},
  {"q":"Vì sao phải đổi sang môi trường acetic acid trước khi tìm Ca²⁺?","o":["Calcium oxalate tan trong acid mạnh","Acetic acid tạo màu cho kết tủa","HNO₃ phản ứng với oxalate tạo khí","Acetic acid làm tăng lượng Ca²⁺"],"a":0,"e":"Trong acid mạnh kết tủa calcium oxalate không hình thành; trong acetic acid kết tủa vẫn bền."},
  {"q":"Tro là phần nào của cơ thể thực vật?","o":["Nước","Chất hữu cơ","Chất vô cơ (khoáng)","Cellulose"],"a":2,"e":"Khi đốt, nước bay hơi, chất hữu cơ cháy hết; các nguyên tố khoáng ở lại trong tro."},
  {"q":"Phosphorus tham gia cấu tạo nhóm phân tử nào?","o":["Tinh bột, cellulose","Nucleic acid, ATP, phospholipid","Triglyceride, steroid","Glucose, fructose"],"a":1,"e":"Nhóm phosphate có trong nucleotide (DNA, RNA, ATP) và phospholipid của màng."}
 ],
 "HS12": [
  {"q":"Liên kết nào tạo ra sức căng bề mặt của nước?","o":["Liên kết hydrogen","Liên kết ion","Liên kết peptide","Liên kết glycosidic"],"a":0,"e":"Các phân tử nước ở bề mặt kéo nhau bằng liên kết hydrogen, tạo lớp như màng căng."},
  {"q":"Vì sao ghim thép đặt nhẹ nằm ngang lại nổi trên mặt nước?","o":["Ghim nhẹ hơn nước","Sức căng bề mặt đỡ ghim","Không khí kéo ghim lên","Ghim rỗng ruột"],"a":1,"e":"Thép nặng hơn nước; ghim nổi vì được lớp bề mặt của nước đỡ."},
  {"q":"Nước rửa bát làm sức căng bề mặt của nước thay đổi thế nào?","o":["Tăng lên","Giảm đi","Không đổi","Tăng rồi giảm"],"a":1,"e":"Phân tử chất tẩy rửa chen vào giữa các phân tử nước ở bề mặt, làm yếu lực liên kết giữa chúng."},
  {"q":"Bán kính ống giảm một nửa thì cột nước mao dẫn cao gấp mấy lần?","o":["Một nửa","Không đổi","Gấp đôi","Gấp bốn"],"a":2,"e":"Độ cao cột nước tỉ lệ nghịch với bán kính ống."},
  {"q":"Ống nào cho cột nước mao dẫn cao nhất?","o":["r = 1,0 mm","r = 0,5 mm","r = 0,25 mm","Ba ống bằng nhau"],"a":2,"e":"Ống càng nhỏ thì cột nước dâng càng cao."},
  {"q":"Vì sao muối ăn tan tốt trong nước?","o":["Nước là dung môi phân cực","Muối nhẹ hơn nước","Muối phản ứng với nước","Phân tử muối rất nhỏ"],"a":0,"e":"Phân tử nước phân cực bao quanh Na⁺ và Cl⁻, tách chúng khỏi tinh thể."},
  {"q":"Vì sao dầu ăn không tan trong nước?","o":["Dầu không phân cực","Dầu mang điện tích âm","Dầu nặng hơn nước","Dầu phản ứng với nước"],"a":0,"e":"Phân tử dầu không phân cực nên không tạo liên kết hydrogen với nước."},
  {"q":"Trong phân tử nước, nguyên tử nào mang phần điện tích âm?","o":["Oxygen","Hydrogen","Cả hai","Không nguyên tử nào"],"a":0,"e":"O hút electron mạnh hơn H nên phía O mang điện âm, phía H mang điện dương."},
  {"q":"Chất nào sau đây không tan trong nước?","o":["Muối ăn","Đường","Ethanol","Dầu ăn"],"a":3,"e":"Muối là chất ion; đường và ethanol phân cực nên tan; dầu ăn không phân cực nên không tan."},
  {"q":"Hiện tượng nào giúp nước dâng lên trong mạch gỗ rất nhỏ của cây?","o":["Mao dẫn","Bay hơi","Ngưng tụ","Khuếch tán khí"],"a":0,"e":"Mạch gỗ càng nhỏ thì lực mao dẫn nâng cột nước càng cao."}
 ],
 "HS13": [
  {"q":"Nhiệt dung riêng của một chất là gì?","o":["Nhiệt lượng để 1 g chất tăng 1 °C","Nhiệt độ sôi của chất","Nhiệt lượng toả ra khi đốt 1 g chất","Thời gian để chất sôi"],"a":0,"e":"Từ Q = m·c·Δt suy ra c = Q/(m·Δt)."},
  {"q":"Vì sao phải lấy nước và dầu cùng khối lượng?","o":["Cân nhanh hơn ống đong","Dầu dễ bám thành ống","Nhiệt dung riêng tính theo khối lượng","Hai chất khác màu"],"a":2,"e":"Muốn so sánh c thì khối lượng và nhiệt lượng nhận vào phải như nhau."},
  {"q":"Cùng điều kiện đun, chất nào nóng lên nhanh hơn?","o":["Nước","Dầu ăn","Hai chất như nhau","Tuỳ lúc"],"a":1,"e":"Dầu có nhiệt dung riêng nhỏ hơn nước nên tăng nhiệt độ nhanh hơn."},
  {"q":"Chất nào có nhiệt dung riêng lớn hơn?","o":["Nước","Dầu ăn","Hai chất bằng nhau","Không so sánh được"],"a":0,"e":"Nước 4,18 J/(g·°C); dầu đậu nành khoảng 1,9 đến 2,1 J/(g·°C)."},
  {"q":"Đường đồ thị dốc hơn thuộc về chất có nhiệt dung riêng thế nào?","o":["Lớn hơn","Nhỏ hơn","Bằng nhau","Bằng 0"],"a":1,"e":"Cùng nhiệt lượng và khối lượng, chất tăng nhiệt độ nhanh hơn có nhiệt dung riêng nhỏ hơn."},
  {"q":"Vì sao nước có nhiệt dung riêng cao?","o":["Phân tử nước rất nặng","Nước trong suốt","Nhiệt dùng để phá liên kết hydrogen","Nước bay hơi nhanh"],"a":2,"e":"Phần lớn nhiệt nhận vào dùng để phá liên kết hydrogen trước khi nhiệt độ tăng."},
  {"q":"Nhiệt dung riêng cao của nước giúp gì cho cơ thể?","o":["Ổn định nhiệt độ cơ thể","Tăng nhiệt độ cơ thể","Hấp thụ khoáng nhanh hơn","Giảm lượng nước cần uống"],"a":0,"e":"Tế bào chứa nhiều nước nên nhiệt độ cơ thể ít dao động theo môi trường."},
  {"q":"Đại lượng nào được đo trong thí nghiệm này?","o":["Khối lượng chất lỏng","Công suất bếp","Nhiệt độ chất lỏng","Thể tích chất lỏng"],"a":2,"e":"Khối lượng và công suất được giữ nguyên; nhiệt độ là kết quả được đo theo thời gian."},
  {"q":"Vì sao mỗi mốc thời gian đo 3 lần rồi lấy trung bình?","o":["Làm nóng dụng cụ","Giảm sai số ngẫu nhiên","Tăng nhiệt độ đo được","Dùng hết hoá chất"],"a":1,"e":"Trung bình của nhiều lần đo gần giá trị thật hơn một lần đo đơn lẻ."},
  {"q":"Cần bao nhiêu nhiệt lượng để 100 g nước tăng 10 °C, biết c = 4,18 J/(g·°C)?","o":["418 J","4 180 J","41 800 J","41,8 J"],"a":1,"e":"Q = m·c·Δt = 100 × 4,18 × 10 = 4 180 J.","h":"Em dùng công thức Q = m·c·Δt."}
 ],
 "HS14": [
  {"q":"Khí nào làm nước vôi trong vẩn đục?","o":["CO₂","O₂","NH₃","H₂"],"a":0,"e":"CO₂ phản ứng với Ca(OH)₂ tạo kết tủa trắng CaCO₃."},
  {"q":"Nước vôi trong vẩn đục chứng tỏ mẫu chứa nguyên tố nào?","o":["Carbon","Hydrogen","Nitrogen","Calcium"],"a":0,"e":"Carbon trong mẫu bị CuO oxi hoá thành CO₂."},
  {"q":"CuSO₄ khan dùng để phát hiện chất nào?","o":["Khí CO₂","Hơi nước","Khí NH₃","Khí O₂"],"a":1,"e":"CuSO₄ khan màu trắng, gặp nước chuyển màu xanh lam."},
  {"q":"Hơi nước sinh ra khi đun mẫu khô chứng tỏ mẫu chứa nguyên tố nào?","o":["Carbon","Hydrogen","Nitrogen","Đồng"],"a":1,"e":"Nước (H₂O) có hydrogen; hydrogen này đến từ mẫu."},
  {"q":"Khí nào làm giấy quỳ đỏ ẩm hoá xanh?","o":["CO₂","NH₃","O₂","H₂"],"a":1,"e":"NH₃ tan trong nước tạo môi trường base."},
  {"q":"Vì sao giấy quỳ phải được làm ẩm?","o":["Để giấy không cháy","Để giấy dính vào ống","Để NH₃ tan vào nước","Để làm nguội khí"],"a":2,"e":"Chất chỉ thị trên giấy quỳ chỉ đổi màu trong dung dịch."},
  {"q":"Vì sao ống nghiệm đun mẫu phải khô?","o":["Nước làm mẫu không cháy","Nước sẵn có cũng làm CuSO₄ khan hoá xanh","Nước làm thuỷ tinh đổi màu","Nước tạo ra khí NH₃"],"a":1,"e":"Phải loại mọi nguồn nước khác thì mới kết luận được hơi nước sinh ra từ mẫu."},
  {"q":"Carbohydrate gồm những nguyên tố nào?","o":["C, H, O","C, H, N","C, H, O, N","C, O, N, P"],"a":0,"e":"Carbohydrate chỉ gồm C, H, O nên mẫu đường không sinh NH₃."},
  {"q":"Mẫu nào sinh khí NH₃ khi nung với vôi tôi xút?","o":["Đường","Lòng trắng trứng","Cả hai mẫu","Không mẫu nào"],"a":1,"e":"Lòng trắng trứng là protein, có nitrogen; đường không có nitrogen."},
  {"q":"Protein có thêm nguyên tố nào so với carbohydrate?","o":["Nitrogen","Carbon","Hydrogen","Oxygen"],"a":0,"e":"Mỗi amino acid có nhóm amino (–NH₂) nên protein luôn có N."}
 ]
});
