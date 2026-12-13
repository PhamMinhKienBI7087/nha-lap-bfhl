// Câu hỏi ôn tập của học liệu LM7. Tách từ quiz-li-mh.js ngày 13/12/2026 để mỗi người sửa một file riêng.
// 10 câu hỏi cho mỗi mô hình 3D Lí LM1–LM10. Soobin soạn theo đúng những gì học sinh làm được trong từng mô hình
// (câu hỏi trong đặc tả "Môn Lí" gắn với giao diện khác nên chỉ giữ lại ý kiến thức). Đã soát số liệu.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
NL.QUIZ["LM7"] = [
  {"q":"Máy phát điện xoay chiều hoạt động dựa trên hiện tượng","o":["Tác dụng từ của dòng điện","Cảm ứng điện từ","Nhiễm điện do hưởng ứng","Phản xạ toàn phần"],"a":1,"e":"Khung dây quay trong từ trường, từ thông qua khung biến thiên nên xuất hiện suất điện động cảm ứng."},
  {"q":"Bộ phận lấy điện ra của máy phát điện xoay chiều có khung dây quay là","o":["Cổ góp (hai nửa vành) tì vào hai chổi than","Nam châm, tạo từ trường quanh khung","Hai vành khuyên liền, mỗi vành nối với một đầu khung","Bóng đèn, nối trực tiếp vào hai đầu khung dây"],"a":2,"e":"Hai vành khuyên quay cùng khung, chổi than tì vào lấy điện ra. Dòng điện ra đổi chiều theo khung: dòng xoay chiều."},
  {"q":"Thay vành khuyên bằng cổ góp thì dòng điện đưa ra ngoài là","o":["Dòng xoay chiều có tần số gấp đôi so với ban đầu","Không có dòng điện vì cổ góp làm hở mạch","Dòng điện có độ lớn không đổi theo thời gian","Dòng điện một chiều nhưng độ lớn vẫn thay đổi"],"a":3,"e":"Cổ góp đổi đầu nối mỗi nửa vòng nên dòng ra luôn cùng chiều, nhưng độ lớn vẫn nhấp nhô."},
  {"q":"Suất điện động cực đại của máy phát có công thức E₀ = N·B·S·ω. Tăng tốc độ quay lên gấp đôi thì E₀","o":["Tăng gấp đôi","Giảm một nửa","Không đổi","Tăng gấp bốn"],"a":0,"e":"E₀ tỉ lệ thuận với ω. Quay nhanh gấp đôi thì E₀ gấp đôi, và tần số dòng điện cũng gấp đôi."},
  {"q":"Khi mặt khung dây song song với đường sức từ (từ thông qua khung bằng 0) thì suất điện động cảm ứng","o":["Bằng 0","Có độ lớn cực đại","Bằng một nửa cực đại","Đổi chiều"],"a":1,"e":"e = −ΔΦ/Δt phụ thuộc tốc độ biến thiên của từ thông. Lúc Φ qua 0 thì Φ thay đổi nhanh nhất nên e lớn nhất."},
  {"q":"Khung dây có 250 vòng, diện tích 0,02 m², quay đều 50 vòng/giây trong từ trường 0,2 T. Suất điện động cực đại gần bằng","o":["50 V","100 V","314 V","1000 V"],"a":2,"e":"E₀ = NBSω = 250 × 0,2 × 0,02 × 2π × 50 ≈ 314 V. Giá trị hiệu dụng E₀/√2 ≈ 222 V, gần bằng điện lưới."},
  {"q":"Giá trị hiệu dụng của suất điện động xoay chiều liên hệ với giá trị cực đại thế nào?","o":["E = E₀·√2","E = 2E₀","E = E₀/2","E = E₀/√2"],"a":3,"e":"Với dòng điện hình sin, giá trị hiệu dụng bằng giá trị cực đại chia √2."},
  {"q":"Điện lưới ở Việt Nam có tần số 50 Hz nghĩa là","o":["Dòng điện đổi chiều 100 lần mỗi giây","Điện áp bằng 50 V","Dòng điện đổi chiều 50 lần mỗi giây","Mỗi giây có 50 electron chạy qua"],"a":0,"e":"Mỗi chu kì dòng điện đổi chiều 2 lần. 50 chu kì mỗi giây thì đổi chiều 100 lần."},
  {"q":"Trong dynamo xe đạp, bộ phận nào quay?","o":["Cuộn dây","Nam châm","Bóng đèn","Cả dynamo đứng yên"],"a":1,"e":"Dynamo có nam châm quay (rotor) và cuộn dây đứng yên (stator). Kết quả vẫn là từ thông qua cuộn dây biến thiên."},
  {"q":"Đạp xe nhanh hơn thì điện do dynamo tạo ra thay đổi thế nào?","o":["Chỉ điện áp tăng, tần số không đổi","Chỉ tần số tăng, điện áp không đổi","Cả điện áp và tần số đều tăng","Không thay đổi gì"],"a":2,"e":"Nam châm quay nhanh hơn: từ thông biến thiên nhanh hơn (điện áp lớn hơn) và đổi chiều nhiều lần hơn mỗi giây (tần số lớn hơn)."}
];
