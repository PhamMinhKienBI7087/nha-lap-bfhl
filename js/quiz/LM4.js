// Câu hỏi ôn tập của học liệu LM4. Tách từ quiz-li-mh.js ngày 13/12/2026 để mỗi người sửa một file riêng.
// 10 câu hỏi cho mỗi mô hình 3D Lí LM1–LM10. Soobin soạn theo đúng những gì học sinh làm được trong từng mô hình
// (câu hỏi trong đặc tả "Môn Lí" gắn với giao diện khác nên chỉ giữ lại ý kiến thức). Đã soát số liệu.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
NL.QUIZ["LM4"] = [
  {"q":"Máy biến áp hoạt động dựa trên hiện tượng nào?","o":["Cảm ứng điện từ","Nhiễm điện do cọ xát","Tác dụng nhiệt của dòng điện","Quang điện"],"a":0,"e":"Dòng điện xoay chiều ở cuộn sơ cấp tạo từ thông biến thiên trong lõi, từ thông này gây ra suất điện động cảm ứng ở cuộn thứ cấp."},
  {"q":"Nối cuộn sơ cấp của máy biến áp vào pin (nguồn một chiều) thì ở cuộn thứ cấp","o":["Có điện áp lớn gấp N₂/N₁ lần như với nguồn xoay chiều","Không có điện áp lâu dài, vì từ thông không biến thiên","Có dòng điện xoay chiều do lõi sắt tự đổi chiều từ trường","Có điện áp đúng bằng điện áp pin vì lõi sắt dẫn điện"],"a":1,"e":"Dòng một chiều không đổi tạo từ thông không đổi nên không có cảm ứng. Cuộn sơ cấp còn bị dòng rất lớn làm nóng."},
  {"q":"Máy biến áp có N₁ = 1000 vòng, N₂ = 50 vòng, nối vào điện áp 220 V. Điện áp ra là","o":["4400 V","22 V","11 V","110 V"],"a":2,"e":"U₂ = U₁·N₂/N₁ = 220 × 50/1000 = 11 V."},
  {"q":"Máy có số vòng cuộn thứ cấp nhiều hơn cuộn sơ cấp là","o":["Máy hạ áp","Máy phát điện","Động cơ điện","Máy tăng áp"],"a":3,"e":"N₂ > N₁ thì U₂ > U₁: máy tăng áp."},
  {"q":"Muốn thắp sáng đèn 12 V từ nguồn 220 V, cần chọn tỉ số N₂/N₁ bằng khoảng","o":["12/220","220/12","1","12 × 220"],"a":0,"e":"U₂/U₁ = N₂/N₁ nên N₂/N₁ = 12/220 ≈ 1/18. Cuộn thứ cấp phải ít vòng hơn nhiều."},
  {"q":"Lõi máy biến áp được ghép từ nhiều lá thép mỏng cách điện với nhau để","o":["Máy nhẹ hơn và dễ vận chuyển khi lắp đặt","Dễ quấn dây hơn vì lá thép có bề mặt phẳng","Giảm dòng điện Foucault làm nóng lõi, hao phí","Tăng điện áp ra ở cuộn thứ cấp lên nhiều lần"],"a":2,"e":"Từ thông biến thiên sinh ra dòng điện xoáy (Foucault) trong lõi. Ghép lá mỏng cách điện chặn đường đi của dòng này."},
  {"q":"Với máy biến áp lí tưởng, nếu điện áp ra tăng 10 lần thì cường độ dòng điện ở cuộn thứ cấp so với cuộn sơ cấp","o":["Tăng 10 lần","Giảm 10 lần","Không đổi","Tăng 100 lần"],"a":1,"e":"Máy lí tưởng: U₁I₁ = U₂I₂. Điện áp tăng bao nhiêu lần thì dòng điện giảm bấy nhiêu lần."},
  {"q":"Công suất hao phí trên đường dây tải điện được tính bằng","o":["ΔP = R/U²","ΔP = U·R","ΔP = P·U/R","ΔP = P²R/U²"],"a":3,"e":"I = P/U nên ΔP = I²R = P²R/U²."},
  {"q":"Để giảm hao phí trên đường dây tải điện 100 lần, cách hiệu quả nhất là","o":["Tăng điện áp truyền tải lên 10 lần","Tăng điện áp truyền tải lên 100 lần so với ban đầu","Giảm công suất truyền đi 10 lần so với ban đầu","Giảm chiều dài dây tải điện xuống 10 lần"],"a":0,"e":"ΔP tỉ lệ nghịch với U². Tăng U 10 lần thì ΔP giảm 10² = 100 lần."},
  {"q":"Trong mô hình truyền tải, khi truyền 1 MW ở điện áp 0,4 kV, dây tải nóng đỏ vì","o":["Điện áp quá cao làm dây bị đánh thủng lớp cách điện bên ngoài","Dòng điện trên dây quá lớn (2500 A) nên nhiệt tỏa ra I²R rất lớn","Dây quá ngắn nên không tỏa được nhiệt ra không khí xung quanh","Máy hạ áp ở cuối đường dây bị hỏng nên toàn bộ điện áp đặt lên dây"],"a":1,"e":"I = P/U = 10⁶/400 = 2500 A. Hao phí I²R = 2500² × 5 Ω còn lớn hơn cả công suất phát."}
];
