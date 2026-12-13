// Câu hỏi ôn tập của học liệu L9. Tách từ quiz-li.js ngày 13/12/2026 để mỗi người sửa một file riêng.
// 10 câu hỏi cho mỗi phòng Lí L1–L10 (tầng 2). Soobin soạn lại ngày 01/11/2026 theo đúng thao tác trong từng phòng,
// giữ các ý hay của file "Môn Lí" Linh gửi, bỏ các câu nói về giao diện 3D không có trong game, đã sửa các lỗi ghi trong bản đề xuất.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
NL.QUIZ["L9"] = [
  {"q":"Công thức tính điện trở của dây dẫn là?","o":["R = ρS/l","R = ρl/S","R = lS/ρ","R = ρ/(lS)"],"a":1,"e":"R = ρl/S: tỉ lệ thuận với chiều dài l, tỉ lệ nghịch với tiết diện S, ρ là điện trở suất của vật liệu."},
  {"q":"Giữ nguyên vật liệu và tiết diện, dây dài gấp đôi thì điện trở?","o":["Giảm một nửa","Tăng gấp đôi","Tăng gấp 4","Không đổi"],"a":1,"e":"R tỉ lệ thuận với l."},
  {"q":"Giữ nguyên vật liệu và chiều dài, tiết diện gấp đôi thì điện trở?","o":["Giảm một nửa","Tăng gấp đôi","Không đổi","Giảm 4 lần"],"a":0,"e":"R tỉ lệ nghịch với S: dây to gấp đôi thì R còn một nửa."},
  {"q":"Muốn khảo sát R phụ thuộc chiều dài dây thế nào, em phải làm gì?","o":["Đổi cả chiều dài và vật liệu dây cùng lúc","Chỉ đổi chiều dài, giữ tiết diện và vật liệu","Đổi tiết diện của dây, giữ nguyên chiều dài và vật liệu","Đổi cả ba đại lượng cùng lúc để thấy rõ sự thay đổi"],"a":1,"e":"Đây là phương pháp kiểm soát biến: chỉ đổi đại lượng cần khảo sát, giữ nguyên các đại lượng khác thì mới biết R đổi là do đâu."},
  {"q":"Cùng chiều dài và tiết diện, dây nào có điện trở nhỏ nhất?","o":["Nichrome","Constantan","Nhôm","Đồng"],"a":3,"e":"Đồng có điện trở suất nhỏ nhất trong bốn chất (ρ ≈ 1,7·10⁻⁸ Ω·m), nên dẫn điện tốt nhất."},
  {"q":"Dây nung của bếp điện, bàn là thường làm bằng chất nào?","o":["Đồng","Nhôm","Nichrome","Bạc"],"a":2,"e":"Nichrome có điện trở suất lớn (ρ ≈ 1,1·10⁻⁶ Ω·m) và chịu được nhiệt độ cao, nên tỏa nhiều nhiệt mà không bị chảy."},
  {"q":"Dây đồng dài 100 m, tiết diện 1 mm², ρ = 1,7·10⁻⁸ Ω·m. Điện trở của dây là?","o":["0,017 Ω","0,17 Ω","1,7 Ω","17 Ω"],"a":2,"e":"R = ρl/S = 1,7·10⁻⁸ × 100 / 10⁻⁶ = 1,7 Ω."},
  {"q":"Giữ nguyên chiều dài và vật liệu, dùng dây có đường kính gấp đôi. Điện trở sẽ?","o":["Giảm 2 lần","Giảm 4 lần","Tăng 2 lần","Không đổi"],"a":1,"e":"Tiết diện S = πd²/4. Đường kính gấp đôi thì S gấp 4, nên R giảm 4 lần."},
  {"q":"Vì sao nối thẳng một đoạn dây đồng ngắn vào hai cực của pin là nguy hiểm?","o":["Đồng dẫn điện kém nên dây nóng lên khi có dòng điện","Điện trở gần 0 nên dòng rất lớn: dây và pin nóng nhanh, pin chóng hỏng, có thể cháy","Pin bị đổi chiều dòng điện nên các cực bị hỏng vĩnh viễn","Không nguy hiểm gì vì pin chỉ có 3 V, quá thấp để gây hại"],"a":1,"e":"I = U/R, R gần 0 thì I rất lớn. Đó là đoản mạch: dây và pin nóng lên nhanh, có thể cháy."},
  {"q":"Đơn vị của điện trở suất ρ là?","o":["Ω","Ω/m","Ω·m","Ω·m²"],"a":2,"e":"Từ R = ρl/S suy ra ρ = RS/l, đơn vị Ω·m²/m = Ω·m."}
];
