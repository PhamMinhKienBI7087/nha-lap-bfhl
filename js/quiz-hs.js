// Ngân hàng câu hỏi Lab Hóa sinh (tầng 4′). Cùng định dạng với js/quiz-data.js:
// q: câu hỏi; o: 4 phương án; a: vị trí đáp án đúng (0 = A); e: lời giải; h: gợi ý khi chọn sai.
// Quy tắc (thầy Kiên duyệt 15/12/2026):
//  - câu ngắn, có từ để hỏi, kết thúc bằng "?", mức kiểm tra đơn giản; không "Theo SGK";
//  - câu dẫn nêu rõ bối cảnh: đang ở bước nào, trạm nào, phép thử tìm chất gì;
//  - chỉ hỏi nguyên lí và thao tác của chính thí nghiệm, không hỏi lí thuyết ngoài lề hay quá sâu.
// Mỗi lần làm, web rút ngẫu nhiên 4 câu và đảo thứ tự phương án.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
Object.assign(NL.QUIZ, {
 "HS11": [
  {"q":"Trong thí nghiệm nhận biết ion khoáng, vì sao phải đốt mẫu lá thành tro trước?","o":["Để mẫu dễ tan trong nước hơn","Để loại chất hữu cơ, giữ lại chất khoáng","Để làm mẫu khô hoàn toàn","Để diệt vi sinh vật trong mẫu"],"a":1,"e":"Khi đốt, nước bay hơi, chất hữu cơ cháy hết; các nguyên tố khoáng ở lại trong tro."},
  {"q":"Khi chuẩn bị dịch lọc tro để tìm ion Cl⁻, vì sao hoà tro bằng HNO₃ loãng mà không dùng HCl?","o":["HCl không hoà tan được tro","HCl làm mất màu kết tủa","HCl đưa thêm Cl⁻ vào dịch lọc","HCl bay hơi quá nhanh"],"a":2,"e":"Hoá chất xử lí mẫu không được chứa chính ion đang cần tìm."},
  {"q":"Ở bước hoà tro bằng HNO₃ loãng, khí nào sủi lên?","o":["O₂","H₂","CO₂","N₂"],"a":2,"e":"Muối carbonate trong tro phản ứng với acid, giải phóng CO₂."},
  {"q":"Sau khi hoà tro bằng acid, vì sao phải lọc hỗn hợp rồi mới làm các phép thử ion?","o":["Để có dịch trong, dễ thấy kết tủa và màu","Để loại hết ion khoáng không cần tìm","Để làm nguội hỗn hợp","Để trung hoà acid còn dư"],"a":0,"e":"Cặn tro lơ lửng làm dịch đục, không phân biệt được với kết tủa của phép thử."},
  {"q":"Trong mỗi phép thử ion, ống nước cất nhỏ cùng thuốc thử có vai trò gì?","o":["Pha loãng thuốc thử","Làm đối chứng","Rửa ống nhỏ giọt","Hoà tan kết tủa"],"a":1,"e":"Ống nước cất không đổi cho thấy hiện tượng là do ion trong tro, không phải do thuốc thử."},
  {"q":"Để xác định sự có mặt của ion Cl⁻ trong dịch lọc tro, dùng thuốc thử nào?","o":["AgNO₃","BaCl₂","KSCN","Ammonium oxalate"],"a":0,"e":"Ag⁺ kết hợp với Cl⁻ tạo kết tủa trắng AgCl."},
  {"q":"Nhỏ BaCl₂ vào dịch lọc tro thấy kết tủa trắng, còn ống nước cất vẫn trong. Tro có ion nào?","o":["Cl⁻","SO₄²⁻","Ca²⁺","Fe³⁺"],"a":1,"e":"Ba²⁺ kết hợp với SO₄²⁻ tạo kết tủa trắng BaSO₄."},
  {"q":"Trong phép thử tìm ion Ca²⁺, vì sao phải đổi dịch lọc sang môi trường acetic acid trước khi nhỏ ammonium oxalate?","o":["Calcium oxalate tan trong acid mạnh","Acetic acid tạo màu cho kết tủa","HNO₃ phản ứng với oxalate tạo khí","Acetic acid làm tăng lượng Ca²⁺"],"a":0,"e":"Trong acid mạnh kết tủa calcium oxalate không hình thành; trong acetic acid kết tủa vẫn bền."},
  {"q":"Trong phép thử tìm ion PO₄³⁻ bằng ammonium molybdate, cần điều kiện nào để thấy rõ kết tủa vàng?","o":["Làm lạnh trong nước đá","Ủ ấm khoảng 60 °C","Thêm NH₃ đến kiềm","Lắc mạnh ở nhiệt độ phòng"],"a":1,"e":"Ở nhiệt độ phòng kết tủa vàng hình thành chậm; ủ ấm giúp kết tủa xuất hiện rõ."},
  {"q":"Nhỏ KSCN vào dịch lọc tro thấy dung dịch chuyển màu đỏ. Tro có ion nào?","o":["Fe³⁺","Ca²⁺","Cl⁻","PO₄³⁻"],"a":0,"e":"Fe³⁺ kết hợp với SCN⁻ tạo phức màu đỏ."}
 ],
 "HS12": [
  {"q":"Ở trạm sức căng bề mặt, vì sao ghim thép đặt nhẹ nằm ngang lại nổi trên mặt nước?","o":["Ghim nhẹ hơn nước","Sức căng bề mặt đỡ ghim","Không khí kéo ghim lên","Ghim rỗng ruột"],"a":1,"e":"Thép nặng hơn nước; ghim nổi vì được lớp bề mặt của nước đỡ."},
  {"q":"Ở trạm sức căng bề mặt, vì sao thả ghim từ trên cao xuống thì ghim chìm?","o":["Ghim nặng thêm khi rơi","Va chạm phá vỡ lớp bề mặt của nước","Nước nhẹ đi khi bị khuấy","Không khí đẩy ghim xuống"],"a":1,"e":"Sức căng bề mặt chỉ đỡ được vật nhẹ đặt thật êm."},
  {"q":"Liên kết nào giữa các phân tử nước tạo ra sức căng bề mặt giữ ghim nổi?","o":["Liên kết hydrogen","Liên kết ion","Liên kết peptide","Liên kết glycosidic"],"a":0,"e":"Các phân tử nước ở bề mặt kéo nhau bằng liên kết hydrogen, tạo lớp như màng căng."},
  {"q":"Nhỏ nước rửa bát cạnh ghim đang nổi thì ghim chìm. Sức căng bề mặt của nước đã thay đổi thế nào?","o":["Tăng lên","Giảm đi","Không đổi","Tăng rồi giảm"],"a":1,"e":"Phân tử chất tẩy rửa chen vào giữa các phân tử nước ở bề mặt, làm yếu lực liên kết giữa chúng."},
  {"q":"Ở trạm mao dẫn, ống nào cho cột nước dâng cao nhất?","o":["r = 1,0 mm","r = 0,5 mm","r = 0,25 mm","Ba ống bằng nhau"],"a":2,"e":"Ống càng nhỏ thì cột nước dâng càng cao."},
  {"q":"Ở trạm mao dẫn, bán kính ống giảm một nửa thì cột nước cao gấp mấy lần?","o":["Một nửa","Không đổi","Gấp đôi","Gấp bốn"],"a":2,"e":"Độ cao cột nước tỉ lệ nghịch với bán kính ống."},
  {"q":"Khi đọc độ cao cột nước mao dẫn trên thước, cần đặt mắt ở đâu?","o":["Nhìn chếch từ trên xuống","Nhìn chếch từ dưới lên","Ngang với đáy mặt khum","Ngang với miệng ống"],"a":2,"e":"Nhìn chếch làm số đọc lệch so với giá trị thật (sai số thị sai)."},
  {"q":"Ở trạm mao dẫn, vì sao mỗi ống đo 3 lần rồi lấy trung bình?","o":["Để nước dâng cao hơn","Để giảm sai số ngẫu nhiên","Để làm sạch ống","Để dùng hết nước màu"],"a":1,"e":"Trung bình của nhiều lần đo gần giá trị thật hơn một lần đo đơn lẻ."},
  {"q":"Ở trạm dung môi, chất nào không tan khi khuấy với nước?","o":["Muối ăn","Đường","Ethanol","Dầu ăn"],"a":3,"e":"Dầu ăn không phân cực nên không tan, nổi thành lớp riêng."},
  {"q":"Ở trạm dung môi, vì sao muối ăn tan được trong nước còn dầu ăn thì không?","o":["Nước phân cực nên hoà tan chất ion, không hoà tan chất không phân cực","Muối nhẹ hơn dầu","Dầu phản ứng với nước","Phân tử muối nhỏ hơn phân tử dầu"],"a":0,"e":"Phân tử nước phân cực bao quanh Na⁺ và Cl⁻; phân tử dầu không phân cực nên bị tách thành lớp riêng."}
 ],
 "HS13": [
  {"q":"Trong thí nghiệm đun nước và dầu, vì sao phải cân để hai cốc có cùng khối lượng?","o":["Cân nhanh hơn ống đong","Dầu dễ bám thành ống đong","Nhiệt dung riêng tính theo khối lượng","Hai chất khác màu"],"a":2,"e":"Muốn so sánh nhiệt dung riêng thì khối lượng hai chất phải như nhau."},
  {"q":"Vì sao hai cốc nước và dầu phải đun trên hai bếp cùng công suất?","o":["Để hai chất nhận nhiệt lượng như nhau","Để hai chất sôi cùng lúc","Để tiết kiệm điện","Để nhiệt kế không bị hỏng"],"a":0,"e":"Chỉ khi nhiệt lượng nhận vào như nhau thì độ tăng nhiệt độ mới phản ánh nhiệt dung riêng."},
  {"q":"Khi đo nhiệt độ chất lỏng đang đun, bầu nhiệt kế cần đặt ở đâu?","o":["Chạm đáy cốc","Chạm thành cốc","Giữa khối chất lỏng","Ngay trên mặt chất lỏng"],"a":2,"e":"Đáy cốc nóng hơn chất lỏng; bầu nhiệt kế chạm đáy sẽ cho số đọc cao bất thường."},
  {"q":"Sau cùng một thời gian đun, cốc nào có nhiệt độ cao hơn?","o":["Cốc nước","Cốc dầu","Hai cốc bằng nhau","Tuỳ lần đo"],"a":1,"e":"Dầu có nhiệt dung riêng nhỏ hơn nước nên tăng nhiệt độ nhanh hơn."},
  {"q":"Từ kết quả đun nước và dầu, chất nào có nhiệt dung riêng lớn hơn?","o":["Nước","Dầu","Hai chất bằng nhau","Không so sánh được"],"a":0,"e":"Cùng khối lượng và nhiệt lượng, nước tăng nhiệt độ ít hơn nên có nhiệt dung riêng lớn hơn."},
  {"q":"Trên đồ thị nhiệt độ theo thời gian đun, đường của chất nào dốc hơn?","o":["Nước","Dầu","Hai đường trùng nhau","Hai đường song song"],"a":1,"e":"Dầu nóng lên nhanh hơn nên đường của dầu dốc hơn."},
  {"q":"Trong thí nghiệm đun nước và dầu, đại lượng nào được đo theo thời gian?","o":["Khối lượng chất lỏng","Công suất bếp","Nhiệt độ chất lỏng","Thể tích chất lỏng"],"a":2,"e":"Khối lượng và công suất được giữ nguyên; nhiệt độ là kết quả được đo."},
  {"q":"Vì sao mỗi mốc thời gian đun đo 3 lần rồi lấy trung bình?","o":["Để làm nóng dụng cụ","Để giảm sai số ngẫu nhiên","Để nhiệt độ đo được cao hơn","Để dùng hết nước và dầu"],"a":1,"e":"Trung bình của nhiều lần đo gần giá trị thật hơn một lần đo đơn lẻ."},
  {"q":"Vì sao phải tắt bếp khi dầu vượt 80 °C?","o":["Để bảo đảm an toàn","Để dầu không đông lại","Để nước kịp nóng bằng dầu","Để nhiệt kế chỉ đúng hơn"],"a":0,"e":"Dầu nóng dễ gây bỏng và có nguy cơ cháy nếu tiếp tục đun."},
  {"q":"Cùng khối lượng và cùng nhiệt lượng, nước tăng 10 °C còn dầu tăng khoảng 20 °C. Nhiệt dung riêng của dầu bằng khoảng bao nhiêu lần của nước?","o":["Gấp đôi","Bằng nhau","Một nửa","Một phần tư"],"a":2,"e":"Cùng Q và m thì nhiệt dung riêng tỉ lệ nghịch với độ tăng nhiệt độ: dầu tăng gấp đôi nên c bằng một nửa."}
 ],
 "HS14": [
  {"q":"Ở bước đun khan, mẫu hoá đen gợi ý mẫu chứa nguyên tố nào?","o":["Carbon","Hydrogen","Nitrogen","Oxygen"],"a":0,"e":"Chất rắn màu đen còn lại là than, tức carbon."},
  {"q":"Khi đun mẫu với CuO, khí nào làm nước vôi trong vẩn đục?","o":["CO₂","O₂","NH₃","H₂"],"a":0,"e":"Carbon trong mẫu bị CuO oxi hoá thành CO₂; CO₂ tạo kết tủa trắng CaCO₃ với nước vôi trong."},
  {"q":"Trong phép thử với CuO và nước vôi trong, ống chỉ có CuO (không có mẫu) có vai trò gì?","o":["Làm đối chứng","Tăng lượng khí sinh ra","Làm nguội nước vôi","Hấp thụ khí thừa"],"a":0,"e":"Ống này không làm đục nước vôi, cho thấy CO₂ sinh ra từ mẫu chứ không phải từ CuO."},
  {"q":"Bông tẩm CuSO₄ khan ở miệng ống nghiệm dùng để phát hiện chất nào?","o":["Khí CO₂","Hơi nước","Khí NH₃","Khí O₂"],"a":1,"e":"CuSO₄ khan màu trắng, gặp nước chuyển màu xanh lam."},
  {"q":"Bông tẩm CuSO₄ khan hoá xanh khi đun mẫu khô chứng tỏ mẫu chứa nguyên tố nào?","o":["Carbon","Hydrogen","Nitrogen","Đồng"],"a":1,"e":"Hơi nước (H₂O) sinh ra từ mẫu chứng tỏ mẫu có hydrogen."},
  {"q":"Trong phép thử với CuSO₄ khan, vì sao ống nghiệm đun mẫu phải khô?","o":["Nước làm mẫu không cháy","Nước sẵn có cũng làm CuSO₄ khan hoá xanh","Nước làm thuỷ tinh đổi màu","Nước tạo ra khí NH₃"],"a":1,"e":"Phải loại mọi nguồn nước khác thì mới kết luận được hơi nước sinh ra từ mẫu."},
  {"q":"Khi đun nóng lòng trắng trứng với vôi tôi xút, khí nào làm giấy quỳ đỏ ẩm hoá xanh?","o":["CO₂","NH₃","O₂","H₂"],"a":1,"e":"NH₃ tan trong nước tạo môi trường base."},
  {"q":"Trong phép thử đun nóng với vôi tôi xút, vì sao giấy quỳ đỏ phải được làm ẩm?","o":["Để giấy không cháy","Để giấy dính vào ống","Để NH₃ tan vào nước","Để làm nguội khí"],"a":2,"e":"Chất chỉ thị trên giấy quỳ chỉ đổi màu trong dung dịch."},
  {"q":"Trong phép thử đun nóng với vôi tôi xút, mẫu nào làm giấy quỳ đỏ ẩm hoá xanh?","o":["Đường","Lòng trắng trứng","Cả hai mẫu","Không mẫu nào"],"a":1,"e":"Lòng trắng trứng là protein, có nitrogen; đường không có nitrogen."},
  {"q":"Giấy quỳ đỏ ẩm hoá xanh chứng tỏ lòng trắng trứng chứa nguyên tố nào mà đường không có?","o":["Nitrogen","Carbon","Hydrogen","Oxygen"],"a":0,"e":"Khí NH₃ sinh ra chứng tỏ protein có nitrogen."}
 ]
});
