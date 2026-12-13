// Câu hỏi ôn tập của học liệu LM6. Tách từ quiz-li-mh.js ngày 13/12/2026 để mỗi người sửa một file riêng.
// 10 câu hỏi cho mỗi mô hình 3D Lí LM1–LM10. Soobin soạn theo đúng những gì học sinh làm được trong từng mô hình
// (câu hỏi trong đặc tả "Môn Lí" gắn với giao diện khác nên chỉ giữ lại ý kiến thức). Đã soát số liệu.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
NL.QUIZ["LM6"] = [
  {"q":"Tia sáng tới song song với trục chính của thấu kính hội tụ thì tia ló","o":["Đi qua tiêu điểm ảnh F'","Truyền thẳng","Song song với trục chính","Đi qua quang tâm"],"a":0,"e":"Đó là một trong ba tia đặc biệt của thấu kính hội tụ."},
  {"q":"Tia sáng đi qua quang tâm O của thấu kính","o":["Bị lệch về phía trục chính một góc nhỏ","Truyền thẳng, không đổi hướng","Bị phản xạ ngược lại về phía vật sáng","Đi qua tiêu điểm ảnh phía bên kia thấu kính"],"a":1,"e":"Ở gần quang tâm, hai mặt thấu kính gần như song song nên tia sáng truyền thẳng."},
  {"q":"Vật đặt cách thấu kính hội tụ tiêu cự 10 cm một khoảng 30 cm. Ảnh cách thấu kính","o":["7,5 cm","20 cm","15 cm","30 cm"],"a":2,"e":"1/f = 1/d + 1/d' → d' = d·f/(d − f) = 30 × 10/20 = 15 cm. Ảnh thật, ngược chiều, nhỏ bằng nửa vật."},
  {"q":"Vật đặt trong khoảng tiêu cự (d < f) của thấu kính hội tụ cho ảnh","o":["Thật, ngược chiều, nhỏ hơn vật","Thật, ngược chiều, lớn hơn vật","Ảo, ngược chiều","Ảo, cùng chiều, lớn hơn vật"],"a":3,"e":"Đây là cách dùng kính lúp. Ảnh ảo không hứng được trên màn."},
  {"q":"Vì sao không hứng được ảnh ảo trên màn chắn?","o":["Vì tia ló không thực sự gặp nhau, chỉ đường kéo dài gặp nhau","Vì ảnh ảo quá nhỏ so với kích thước các hạt trên bề mặt màn chắn","Vì ảnh ảo quá mờ, ánh sáng không đủ mạnh để hiện lên trên màn","Vì màn chắn hấp thụ ảnh ảo nhưng phản xạ ảnh thật nên ta không thấy"],"a":0,"e":"Ảnh ảo là nơi đường kéo dài của các tia ló giao nhau. Không có ánh sáng thật hội tụ ở đó."},
  {"q":"Thấu kính phân kì luôn cho ảnh của vật thật là","o":["Ảnh thật, ngược chiều","Ảnh ảo, cùng chiều, nhỏ hơn vật","Ảnh ảo, cùng chiều, lớn hơn vật","Có thể thật hoặc ảo tùy vị trí vật"],"a":1,"e":"Thấu kính phân kì làm chùm sáng loe ra nên với vật thật luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật."},
  {"q":"Vật đặt tại đúng tiêu điểm vật F của thấu kính hội tụ thì","o":["Ảnh bằng vật và cùng chiều với vật ở ngay sau thấu kính","Ảnh ảo lớn hơn vật và cùng chiều, nằm cùng phía với vật","Chùm tia ló song song, ảnh ở vô cực","Không có tia ló nào vì toàn bộ ánh sáng bị thấu kính hấp thụ"],"a":2,"e":"d = f thì d' = d·f/(d − f) tiến tới vô cùng."},
  {"q":"Mắt cận thị nhìn vật ở xa không rõ vì","o":["Ảnh của vật rơi ra phía sau màng lưới","Thể thủy tinh quá mỏng nên hội tụ kém","Mắt không điều tiết được khi nhìn xa","Ảnh của vật rơi ở phía trước màng lưới"],"a":3,"e":"Mắt cận hội tụ ánh sáng quá mạnh (hoặc cầu mắt quá dài) nên ảnh vật ở xa rơi trước màng lưới."},
  {"q":"Người cận thị phải đeo kính gì?","o":["Thấu kính phân kì","Thấu kính hội tụ","Kính phẳng","Kính râm"],"a":0,"e":"Thấu kính phân kì làm chùm sáng loe ra trước khi vào mắt, đẩy ảnh lùi về đúng màng lưới."},
  {"q":"Mắt viễn thị nhìn vật ở xa, ảnh rơi sau màng lưới. Cần đeo","o":["Thấu kính phân kì","Thấu kính hội tụ","Không cần đeo kính","Kính lúp đặt cách xa mắt"],"a":1,"e":"Mắt viễn hội tụ chưa đủ mạnh. Thấu kính hội tụ giúp tăng độ hội tụ, kéo ảnh về màng lưới."}
];
