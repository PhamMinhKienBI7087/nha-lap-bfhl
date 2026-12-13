// Câu hỏi ôn tập của học liệu L7. Tách từ quiz-li.js ngày 13/12/2026 để mỗi người sửa một file riêng.
// 10 câu hỏi cho mỗi phòng Lí L1–L10 (tầng 2). Soobin soạn lại ngày 01/11/2026 theo đúng thao tác trong từng phòng,
// giữ các ý hay của file "Môn Lí" Linh gửi, bỏ các câu nói về giao diện 3D không có trong game, đã sửa các lỗi ghi trong bản đề xuất.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
NL.QUIZ["L7"] = [
  {"q":"Thí nghiệm khe Young là bằng chứng cho tính chất nào của ánh sáng?","o":["Tính chất hạt","Tính chất sóng","Ánh sáng truyền thẳng","Ánh sáng có khối lượng"],"a":1,"e":"Vân sáng tối xen kẽ là kết quả giao thoa, hiện tượng chỉ có ở sóng."},
  {"q":"Công thức khoảng vân trong thí nghiệm Young là?","o":["i = aD/λ","i = λa/D","i = λD/a","i = D/(λa)"],"a":2,"e":"i = λD/a, với λ là bước sóng, D là khoảng cách từ hai khe tới màn, a là khoảng cách hai khe."},
  {"q":"Giữ nguyên màu laser và D, tăng khoảng cách hai khe a. Khoảng vân sẽ?","o":["Tăng","Giảm","Không đổi","Bằng 0"],"a":1,"e":"i = λD/a tỉ lệ nghịch với a: hai khe xa nhau hơn thì vân sít lại."},
  {"q":"Đẩy màn ra xa hai khe (tăng D). Khoảng vân sẽ?","o":["Tăng","Giảm","Không đổi","Lúc tăng lúc giảm"],"a":0,"e":"i tỉ lệ thuận với D: màn càng xa, vân càng giãn ra."},
  {"q":"Ánh sáng có λ = 0,5 μm, hai khe cách nhau a = 5 mm, màn cách khe D = 1 m. Khoảng vân bằng?","o":["0,01 mm","0,1 mm","1 mm","10 mm"],"a":1,"e":"i = λD/a = 0,5·10⁻⁶ × 1 / 5·10⁻³ = 10⁻⁴ m = 0,1 mm. Hai khe khá xa nên vân rất sít, khó đo bằng mắt."},
  {"q":"Giữ nguyên a và D, đổi laser đỏ sang laser lam. Hệ vân sẽ?","o":["Giãn ra","Sít lại","Không đổi","Biến mất"],"a":1,"e":"Ánh sáng lam có bước sóng ngắn hơn ánh sáng đỏ nên i = λD/a nhỏ hơn."},
  {"q":"Đo khoảng cách giữa 11 vân sáng liên tiếp được 12 mm. Khoảng vân bằng?","o":["1,09 mm","1,2 mm","1,33 mm","12 mm"],"a":1,"e":"11 vân sáng liên tiếp có 10 khoảng vân, nên i = 12/10 = 1,2 mm. Đếm nhầm thành 11 khoảng là lỗi rất hay gặp."},
  {"q":"Dán băng dính che kín một trong hai khe. Trên màn sẽ?","o":["Vân giao thoa vẫn như cũ","Mất vân giao thoa, chỉ còn một vệt sáng","Vân sáng thành vân tối","Khoảng vân tăng gấp đôi"],"a":1,"e":"Giao thoa cần hai sóng kết hợp gặp nhau. Chỉ còn một khe thì không còn giao thoa giữa hai khe nữa."},
  {"q":"Vị trí vân sáng bậc k (tính từ vân sáng trung tâm) là?","o":["x = ki","x = (k + ½)i","x = i/k","x = k²i"],"a":0,"e":"Vân sáng nằm ở x = ki (k = 0, ±1, ±2, …). Vân tối nằm giữa hai vân sáng, ở x = (k + ½)i."},
  {"q":"Quy tắc an toàn nào ĐÚNG khi làm thí nghiệm với laser?","o":["Nhìn thẳng vào tia laser để xem màu cho rõ","Đeo kính bảo hộ, không nhìn thẳng hay chiếu tia laser vào mắt người khác","Chiếu laser vào gương để kiểm tra độ sáng","Laser yếu thì không cần cẩn thận"],"a":1,"e":"Tia laser hội tụ năng lượng vào một điểm rất nhỏ trên màng lưới và có thể gây tổn thương vĩnh viễn, kể cả tia phản xạ từ mặt bóng."}
];
