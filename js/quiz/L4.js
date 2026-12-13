// Câu hỏi ôn tập của học liệu L4. Tách từ quiz-li.js ngày 13/12/2026 để mỗi người sửa một file riêng.
// 10 câu hỏi cho mỗi phòng Lí L1–L10 (tầng 2). Soobin soạn lại ngày 01/11/2026 theo đúng thao tác trong từng phòng,
// giữ các ý hay của file "Môn Lí" Linh gửi, bỏ các câu nói về giao diện 3D không có trong game, đã sửa các lỗi ghi trong bản đề xuất.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
NL.QUIZ["L4"] = [
  {"q":"Chu kì dao động nhỏ của con lắc đơn được tính bằng công thức nào?","o":["T = 2π√(g/l)","T = 2π√(l/g)","T = 2πlg","T = √(2πl/g)"],"a":1,"e":"Với góc lắc nhỏ, T = 2π√(l/g): chỉ phụ thuộc chiều dài dây l và gia tốc trọng trường g."},
  {"q":"Tăng chiều dài dây lên gấp 4 lần, chu kì con lắc sẽ?","o":["Tăng gấp 4","Tăng gấp 2","Giảm một nửa","Không đổi"],"a":1,"e":"T tỉ lệ với √l. l gấp 4 thì T gấp √4 = 2 lần."},
  {"q":"Giữ nguyên dây, thay quả nặng bằng quả nặng gấp đôi. Chu kì sẽ?","o":["Tăng gấp đôi","Giảm một nửa","Không đổi","Tăng √2 lần"],"a":2,"e":"Công thức T = 2π√(l/g) không chứa khối lượng. Quả nặng hơn chịu trọng lực lớn hơn nhưng cũng có quán tính lớn hơn đúng bằng ấy lần."},
  {"q":"Vì sao nên đo thời gian của 10 chu kì rồi chia 10, thay vì bấm giờ 1 chu kì?","o":["Để con lắc chạy nhanh hơn và dễ bấm giờ hơn","Sai số bấm giờ bằng tay được chia nhỏ 10 lần","Vì chu kì đầu tiên luôn sai do tay thả còn rung","Để đồng hồ bấm giây đỡ hỏng vì bấm ít lần hơn"],"a":1,"e":"Tay bấm giờ luôn lệch cỡ 0,1 đến 0,2 s. Đo 10 chu kì thì sai số đó chia cho 10, kết quả chính xác hơn nhiều."},
  {"q":"Thả con lắc ở góc lắc rất lớn (như 50°), chu kì đo được so với công thức sẽ?","o":["Đúng bằng công thức","Lớn hơn giá trị tính theo công thức","Nhỏ hơn rất nhiều","Bằng 0"],"a":1,"e":"Công thức T = 2π√(l/g) chỉ đúng khi góc lắc nhỏ (dưới khoảng 10°). Góc lớn thì chu kì dài hơn, đồng hồ sẽ chạy chậm."},
  {"q":"Ở nơi có g = 9,8 m/s², muốn con lắc có chu kì đúng 2 s thì dây dài khoảng?","o":["0,25 m","0,5 m","0,99 m","2 m"],"a":2,"e":"l = gT²/(4π²) = 9,8 × 4 / 39,5 ≈ 0,99 m."},
  {"q":"Mang con lắc lên Mặt Trăng, nơi g nhỏ hơn Trái Đất khoảng 6 lần. Chu kì sẽ?","o":["Nhỏ hơn 6 lần","Lớn hơn khoảng 2,45 lần","Lớn hơn 6 lần","Không đổi"],"a":1,"e":"T tỉ lệ với 1/√g. g giảm 6 lần thì T tăng √6 ≈ 2,45 lần."},
  {"q":"Đồng hồ quả lắc chạy chậm (chu kì dài hơn 2 s). Phải chỉnh thế nào?","o":["Rút ngắn dây treo","Kéo dài dây treo","Thay quả nặng hơn","Thả ở góc lớn hơn"],"a":0,"e":"Chu kì dài quá thì cần giảm T, tức giảm l. Khối lượng không ảnh hưởng, còn góc lớn lại làm T dài thêm."},
  {"q":"Vẽ đồ thị T² theo chiều dài l. Đồ thị có dạng gì?","o":["Đường thẳng qua gốc, hệ số góc 4π²/g","Đường parabol vì T tỉ lệ với căn bậc hai của l","Đường nằm ngang vì chu kì không phụ thuộc chiều dài","Đường hyperbol vì T² tỉ lệ nghịch với chiều dài l"],"a":0,"e":"Bình phương hai vế: T² = (4π²/g)·l, là hàm bậc nhất của l. Từ hệ số góc có thể tính ra g."},
  {"q":"Lực căng dây của con lắc lớn nhất ở vị trí nào và vì sao?","o":["Ở biên, vì quả nặng dừng lại nên dây phải giữ toàn bộ trọng lượng","Ở vị trí thấp nhất: dây vừa đỡ trọng lực vừa tạo lực hướng tâm","Ở mọi vị trí như nhau, vì dây luôn chịu đúng trọng lượng quả nặng","Ở vị trí thấp nhất, vì có lực li tâm ép quả nặng xuống dây"],"a":1,"e":"Ở vị trí thấp nhất: T − mg = mv²/l, nên T = mg + mv²/l lớn nhất vì v lớn nhất. Không cần đến \"lực li tâm\" khi phân tích trong hệ quy chiếu mặt đất."}
];
