// Câu hỏi ôn tập của học liệu LM9. Tách từ quiz-li-mh.js ngày 13/12/2026 để mỗi người sửa một file riêng.
// 10 câu hỏi cho mỗi mô hình 3D Lí LM1–LM10. Soobin soạn theo đúng những gì học sinh làm được trong từng mô hình
// (câu hỏi trong đặc tả "Môn Lí" gắn với giao diện khác nên chỉ giữ lại ý kiến thức). Đã soát số liệu.
window.NL = window.NL || {};
NL.QUIZ = NL.QUIZ || {};
NL.QUIZ["LM9"] = [
  {"q":"Tia α là dòng các hạt","o":["Electron","Photon năng lượng cao","Hạt nhân helium ⁴₂He","Neutron"],"a":2,"e":"Hạt α gồm 2 proton và 2 neutron, mang điện +2e."},
  {"q":"Tia nào không bị lệch khi đi qua điện trường giữa hai bản tụ?","o":["Tia α","Tia β⁻","Tia β⁺","Tia γ"],"a":3,"e":"Tia γ là sóng điện từ (photon), không mang điện nên không chịu lực điện."},
  {"q":"Trong điện trường, tia β⁻ lệch về phía nào?","o":["Bản tích điện dương","Bản tích điện âm","Không lệch","Lúc về bản dương lúc về bản âm"],"a":0,"e":"Hạt β⁻ là electron mang điện âm nên bị bản dương hút."},
  {"q":"Vì sao tia β⁻ lệch nhiều hơn tia α trong cùng điện trường?","o":["Vì electron mang điện tích lớn hơn hạt α nên bị điện trường kéo mạnh hơn","Vì electron có khối lượng rất nhỏ nên dù bay rất nhanh vẫn lệch nhiều hơn hạt α","Vì electron bay chậm hơn hạt α nên có nhiều thời gian bị điện trường làm lệch","Vì hạt α không mang điện nên đi thẳng, còn electron thì bị lệch"],"a":1,"e":"Độ lệch phụ thuộc điện tích, khối lượng và tốc độ hạt (tỉ lệ với q/(m·v²)); electron có khối lượng rất nhỏ nên dù bay rất nhanh vẫn lệch nhiều hơn hạt α."},
  {"q":"Tấm chắn nào đủ để chặn tia α?","o":["Phải dùng chì dày","Nhôm vài mm","Bê tông dày","Một tờ giấy"],"a":3,"e":"Tia α có khả năng đâm xuyên yếu nhất, bị một tờ giấy hoặc vài cm không khí chặn lại."},
  {"q":"Tia β⁻ đi qua được tờ giấy nhưng bị chặn bởi","o":["Tấm nhôm vài milimét","Không khí","Không gì chặn được","Nước"],"a":0,"e":"Tia β đâm xuyên mạnh hơn α nhưng bị tấm nhôm vài mm chặn lại."},
  {"q":"Loại tia có khả năng đâm xuyên mạnh nhất là","o":["Tia α","Tia β⁻","Tia γ","Cả ba như nhau"],"a":2,"e":"Tia γ xuyên qua cả nhôm, chỉ bị chì dày hoặc bê tông làm giảm mạnh."},
  {"q":"Chu kì bán rã của một chất phóng xạ là","o":["Thời gian để tất cả hạt nhân trong mẫu phân rã hết thành chất khác","Thời gian để một nửa số hạt nhân hiện có bị phân rã","Thời gian để một hạt nhân bất kì trong mẫu phân rã xong","Thời gian chất phóng xạ phát ra tia α rồi ngừng phát hẳn"],"a":1,"e":"Sau mỗi chu kì bán rã T, số hạt nhân chưa phân rã còn lại một nửa."},
  {"q":"Ban đầu có 400 hạt nhân. Sau 2 chu kì bán rã, số hạt nhân chưa phân rã còn khoảng","o":["0","200","300","100"],"a":3,"e":"N = N₀/2² = 400/4 = 100. Không phải hết sạch."},
  {"q":"iodine-131 có chu kì bán rã 8 ngày. Sau 24 ngày, lượng iodine-131 còn lại bằng bao nhiêu phần lượng ban đầu?","o":["1/8","1/3","1/4","1/24"],"a":0,"e":"24 ngày = 3 chu kì bán rã. Còn lại (1/2)³ = 1/8."}
];
