// Câu hỏi ôn tập của học liệu L5. Tách từ quiz-li.js ngày 13/12/2026 để mỗi người sửa một file riêng.
// 10 câu hỏi cho mỗi phòng Lí L1–L10 (tầng 2). Soobin soạn lại ngày 01/11/2026 theo đúng thao tác trong từng phòng,
// giữ các ý hay của file "Môn Lí" Linh gửi, bỏ các câu nói về giao diện 3D không có trong game, đã sửa các lỗi ghi trong bản đề xuất.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
NL.QUIZ["L5"] = [
  {"q":"Cảm kháng của cuộn cảm và dung kháng của tụ điện được tính bằng?","o":["Z_L = ωL, Z_C = 1/(ωC)","Z_L = 1/(ωL), Z_C = ωC","Z_L = L/ω, Z_C = C/ω","Z_L = ωC, Z_C = ωL"],"a":0,"e":"Z_L = ωL tăng theo tần số, Z_C = 1/(ωC) giảm theo tần số, với ω = 2πf."},
  {"q":"Tổng trở của đoạn mạch RLC nối tiếp là?","o":["Z = R + Z_L + Z_C","Z = √(R² + (Z_L − Z_C)²)","Z = R·Z_L·Z_C","Z = √(R² + Z_L² + Z_C²)"],"a":1,"e":"Điện áp trên R, L, C lệch pha nhau, phải cộng theo vectơ. Kết quả Z = √(R² + (Z_L − Z_C)²)."},
  {"q":"Mạch RLC xảy ra cộng hưởng điện khi nào?","o":["R = Z_L","Z_L = Z_C","R = Z_C","Z_L = 2Z_C"],"a":1,"e":"Khi Z_L = Z_C thì tổng trở nhỏ nhất bằng R, dòng điện lớn nhất. Tần số cộng hưởng f₀ = 1/(2π√(LC))."},
  {"q":"Lúc cộng hưởng, điều nào sau đây ĐÚNG?","o":["I nhỏ nhất","u và i vuông pha","I = U/R lớn nhất, u cùng pha với i","Không có dòng điện qua tụ"],"a":2,"e":"Z = R nên I = U/R lớn nhất, độ lệch pha φ = 0 nên u cùng pha với i. Dòng vẫn chạy qua cả R, L, C."},
  {"q":"Đặt điện áp MỘT CHIỀU không đổi vào mạch RLC nối tiếp (đã ổn định). Dòng điện trong mạch bằng?","o":["U/R, vì cuộn cảm và tụ điện không cản dòng một chiều","0, vì tụ điện không cho dòng một chiều đi qua","U/(R + Z_L), vì chỉ cuộn cảm cản dòng một chiều","Rất lớn vì Z_L = 0 và Z_C = 0 với dòng một chiều"],"a":1,"e":"Với dòng một chiều (f = 0), Z_C = 1/(ωC) lớn vô cùng: tụ tích điện xong thì chặn dòng. Mạch nối tiếp có tụ nên I = 0."},
  {"q":"Mạch có L = 1 H, nguồn 50 Hz. Muốn cộng hưởng thì C gần bằng?","o":["1 μF","10 μF","100 μF","1000 μF"],"a":1,"e":"C = 1/(ω²L) = 1/((2π·50)² × 1) ≈ 1/98700 ≈ 10·10⁻⁶ F = 10 μF."},
  {"q":"Đổi sang đài có tần số cao hơn, muốn vẫn bắt đúng đài (cộng hưởng) thì phải vặn tụ xoay thế nào?","o":["Tăng C","Giảm C","Giữ nguyên C","Tháo tụ ra"],"a":1,"e":"f₀ = 1/(2π√(LC)). Muốn f₀ lớn hơn với cùng L thì phải giảm C."},
  {"q":"Rút lõi sắt ra khỏi cuộn cảm thì tần số cộng hưởng của mạch sẽ?","o":["Tăng","Giảm","Không đổi","Bằng 0"],"a":0,"e":"Lõi sắt làm L lớn. Rút lõi ra thì L giảm, f₀ = 1/(2π√(LC)) tăng, mạch không còn khớp với đài cũ."},
  {"q":"Tăng điện trở R của mạch, đường cong cộng hưởng I theo C sẽ?","o":["Đỉnh cao và nhọn hơn, vị trí đỉnh dịch sang C nhỏ hơn","Đỉnh thấp và tù hơn, vị trí đỉnh không đổi","Đỉnh dịch sang C lớn hơn, độ cao đỉnh giữ nguyên","Không đổi, vì R không ảnh hưởng tới điều kiện cộng hưởng"],"a":1,"e":"I_max = U/R nên R lớn thì đỉnh thấp, đường cong tù, radio chọn đài kém sắc nét. Vị trí đỉnh chỉ phụ thuộc L, C, f."},
  {"q":"Để R gần 0 rồi vặn đúng điểm cộng hưởng, tụ điện bị đánh thủng. Nguyên nhân chính là gì?","o":["Tụ tỏa nhiệt I²R quá lớn vì tụ có điện trở trong rất lớn","I = U/R rất lớn nên U_C = I·Z_C vượt mức tụ chịu được","Cuộn cảm hút tụ điện làm hai bản tụ chạm vào nhau","Tần số nguồn tăng đột ngột làm tụ không kịp phóng điện"],"a":1,"e":"Lúc cộng hưởng, U_C = I·Z_C = U·Z_C/R. R càng nhỏ thì U_C càng lớn, có thể gấp hàng chục lần điện áp nguồn, phá lớp cách điện của tụ."}
];
