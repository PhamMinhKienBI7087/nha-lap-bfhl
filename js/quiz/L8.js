// Câu hỏi ôn tập của học liệu L8. Tách từ quiz-li.js ngày 13/12/2026 để mỗi người sửa một file riêng.
// 10 câu hỏi cho mỗi phòng Lí L1–L10 (tầng 2). Soobin soạn lại ngày 01/11/2026 theo đúng thao tác trong từng phòng,
// giữ các ý hay của file "Môn Lí" Linh gửi, bỏ các câu nói về giao diện 3D không có trong game, đã sửa các lỗi ghi trong bản đề xuất.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
NL.QUIZ["L8"] = [
  {"q":"Cơ năng của một vật chuyển động trong trọng trường bằng?","o":["Động năng trừ thế năng","Tổng động năng và thế năng","Tích động năng và thế năng","Chỉ bằng thế năng"],"a":1,"e":"W = Wđ + Wt = ½mv² + mgh."},
  {"q":"Cơ năng của ván trượt được bảo toàn khi nào?","o":["Khi ván chuyển động nhanh và máng không quá dốc","Khi chỉ trọng lực sinh công, không ma sát, lực cản","Khi máng làm bằng gỗ nhẵn và ván làm bằng nhựa","Luôn luôn được bảo toàn dù có ma sát hay không"],"a":1,"e":"Cơ năng chỉ bảo toàn khi vật chỉ chịu tác dụng của lực thế (như trọng lực). Có ma sát thì cơ năng giảm dần."},
  {"q":"Thả ván từ độ cao 4 m trên máng chữ U không ma sát. Ván lên tới độ cao bao nhiêu ở bờ bên kia?","o":["Thấp hơn 4 m","Đúng 4 m","Cao hơn 4 m","0 m"],"a":1,"e":"Không ma sát thì cơ năng không đổi. Ở điểm cao nhất bờ bên kia, ván dừng lại (Wđ = 0) nên Wt bằng Wt ban đầu, tức h = 4 m."},
  {"q":"Thả vật từ độ cao 5 m, bỏ qua ma sát, lấy g = 10 m/s². Tốc độ của vật khi xuống tới độ cao 0 là?","o":["5 m/s","10 m/s","50 m/s","100 m/s"],"a":1,"e":"mgh = ½mv² nên v = √(2gh) = √(2 × 10 × 5) = 10 m/s."},
  {"q":"Thả ván từ độ cao h₀, không ma sát. Ở độ cao nào thì động năng bằng thế năng?","o":["h₀/4","h₀/2","3h₀/4","Ở đáy máng"],"a":1,"e":"Wđ + Wt = mgh₀. Khi Wđ = Wt thì Wt = mgh₀/2, tức h = h₀/2."},
  {"q":"Người và ván nặng 50 kg ở độ cao 4 m so với đáy máng, g = 9,8 m/s². Thế năng là?","o":["200 J","490 J","1960 J","19600 J"],"a":2,"e":"Wt = mgh = 50 × 9,8 × 4 = 1960 J."},
  {"q":"Bật ma sát, ván chỉ lên tới 3,5 m thay vì 4 m. Phần cơ năng hụt đi đã đi đâu?","o":["Biến mất hoàn toàn khỏi hệ","Biến thành nhiệt do ma sát","Biến thành thế năng ở đỉnh dốc","Truyền ngược về điểm thả ban đầu"],"a":1,"e":"Năng lượng không tự mất đi. Công của lực ma sát làm bánh xe và mặt máng nóng lên, phần cơ năng hụt bằng nhiệt tỏa ra."},
  {"q":"Không ma sát, thả ván ở 4 m. Máng có đỉnh đồi giữa cao 4,4 m. Chuyện gì xảy ra?","o":["Ván vượt qua đồi vì đà chạy xuống rất lớn","Ván leo tới 4 m thì dừng và trôi ngược lại","Ván bay lên khỏi máng ở đỉnh đồi rồi rơi xuống phía bên kia","Ván dừng hẳn ở đáy máng vì hết động năng"],"a":1,"e":"Cơ năng chỉ đủ đưa ván lên 4 m. Ván không thể lên cao hơn chỗ thả nên không qua được đỉnh 4,4 m."},
  {"q":"Thả hai ván từ cùng độ cao, một ván nặng gấp đôi, không ma sát. Tốc độ ở đáy máng của ván nặng?","o":["Gấp đôi","Bằng một nửa","Bằng tốc độ của ván nhẹ","Gấp 4 lần"],"a":2,"e":"v = √(2gh) không phụ thuộc khối lượng: ván nặng có thế năng gấp đôi nhưng cũng cần động năng gấp đôi để đạt cùng tốc độ."},
  {"q":"Ván trượt xuống dốc, không ma sát. Điều nào ĐÚNG?","o":["Thế năng giảm, động năng tăng, cơ năng không đổi","Thế năng tăng, động năng giảm vì ván chậm dần khi xuống dốc","Cả thế năng và động năng cùng giảm dần cho tới đáy máng","Cơ năng tăng dần vì trọng lực liên tục sinh công dương"],"a":0,"e":"Xuống dốc thì độ cao giảm nên Wt giảm, phần giảm đó chuyển hết thành Wđ, tổng W giữ nguyên."}
];
