import type { Lesson } from './types';

/** Vật lí 11: dao động, sóng, điện trường, dòng điện. */
export const VL11: Record<string, Lesson> = {
  'thap-banh': {
    goals: [
      'Nêu được dao động điều hoà là dao động có li độ biến đổi theo hàm cosin (hay sin) của thời gian.',
      'Xác định được biên độ, chu kì, tần số, tần số góc, pha từ đồ thị hoặc phương trình.',
      'Mô tả được vận tốc, gia tốc tại vị trí biên và vị trí cân bằng.',
    ],
    content: [
      'Li độ x = A·cos(ωt + φ). A là biên độ, ω là tần số góc, φ là pha ban đầu.',
      'Ở hai biên vật dừng lại một chút rồi quay đầu: tốc độ bằng 0, gia tốc lớn nhất.',
      'Qua vị trí cân bằng vật chạy nhanh nhất, gia tốc bằng 0.',
      'Gia tốc luôn hướng về vị trí cân bằng và tỉ lệ với li độ: a = −ω²x.',
    ],
    formulas: [['ω = 2π/T = 2πf', 'T (s), f (Hz), ω (rad/s)'], ['v = −ωA·sin(ωt + φ)', 'tốc độ lớn nhất là ωA, khi qua vị trí cân bằng'], ['a = −ω²x', 'gia tốc luôn kéo vật về giữa']],
    lab: {
      name: 'Bóng của con lắc', tools: 'Con lắc lò xo hoặc con lắc đơn, điện thoại quay chậm, thước, phần mềm phân tích video.',
      steps: ['Quay chậm con lắc dao động trước thước.', 'Đánh dấu vị trí ở từng khung hình, vẽ đồ thị li độ theo thời gian.', 'Đọc biên độ A và chu kì T trên đồ thị.', 'So sánh khoảng cách giữa các dấu ở gần biên và ở giữa: chỗ nào thưa là chỗ đó vật đi nhanh.'],
    },
    check: [
      ['Vật dao động với A = 5 cm, T = 2 s. Tốc độ cực đại là bao nhiêu?', 'ωA = π × 5 ≈ 15,7 cm/s.'],
      ['Lúc nào vật dao động đổi chiều chuyển động?', 'Khi tới một trong hai biên, x = ±A.'],
    ],
    rlc: 'Điện tích trên tụ của mạch LC cũng biến đổi đúng theo hàm cosin này. Chỉ cần thay x bằng q và v bằng i.',
    inGame: 'Bánh trượt theo hàm cosin: qua giữa rất nhanh, tới mép thì chậm lại. Muốn thả trúng giữa phải bấm sớm hơn một chút.',
  },
  'canh-cut': {
    goals: [
      'Viết được biểu thức động năng, thế năng và cơ năng của vật dao động điều hoà.',
      'Phân tích được sự chuyển hoá qua lại giữa động năng và thế năng.',
      'Giải thích được vì sao cơ năng không đổi nếu bỏ qua ma sát.',
    ],
    content: [
      'Xuống dốc: thế năng đổi thành động năng, vật nhanh lên. Lên dốc: ngược lại.',
      'Trong dao động điều hoà, động năng lớn nhất ở vị trí cân bằng, thế năng lớn nhất ở biên.',
      'Bỏ qua ma sát thì tổng hai phần (cơ năng) không đổi và tỉ lệ với bình phương biên độ.',
      'Có ma sát thì cơ năng giảm dần, muốn duy trì phải bù năng lượng đúng lúc.',
    ],
    formulas: [['Wđ = ½mv²', 'động năng'], ['Wt = ½mω²x²', 'thế năng'], ['W = Wđ + Wt = ½mω²A²', 'cơ năng, không đổi khi không có ma sát']],
    lab: {
      name: 'Bi lăn trong máng cong', tools: 'Máng cong hình chữ U, bi thép, thước, điện thoại quay chậm.',
      steps: ['Thả bi từ độ cao đã đo ở một bên máng.', 'Ghi độ cao bi lên tới ở bên kia sau 1, 2, 3 lượt.', 'Tính phần trăm cơ năng còn lại sau mỗi lượt.', 'Lót thêm vải rồi làm lại để thấy vai trò của ma sát.'],
    },
    check: [
      ['Ở li độ nào thì động năng bằng thế năng?', 'Khi x = ±A/√2.'],
      ['Tăng biên độ gấp đôi thì cơ năng tăng mấy lần?', '4 lần.'],
    ],
    rlc: 'Mạch LC làm y hệt: năng lượng điện trường ½CU² trong tụ và năng lượng từ trường ½LI² trong cuộn dây đổi qua đổi lại, tổng không đổi nếu R = 0.',
    inGame: 'Đè xuống lúc xuống dốc để đổi thế năng thành tốc độ, thả ra lúc lên dốc để bay. Đè sai lúc là mất đà.',
  },
  'du-cat-canh': {
    goals: [
      'Nêu được ví dụ thực tế về dao động tắt dần, dao động cưỡng bức và cộng hưởng.',
      'Nêu được nguyên nhân dao động tắt dần là lực ma sát và lực cản của môi trường.',
      'Phát biểu được điều kiện cộng hưởng: tần số ngoại lực bằng tần số riêng.',
      'Đánh giá được khi nào cộng hưởng có lợi, khi nào có hại.',
    ],
    content: [
      'Dao động tắt dần có biên độ giảm theo thời gian. Lực cản càng lớn thì tắt càng nhanh.',
      'Dao động cưỡng bức do ngoại lực tuần hoàn duy trì, có tần số bằng tần số ngoại lực.',
      'Khi tần số ngoại lực tới gần tần số riêng, biên độ tăng vọt: hiện tượng cộng hưởng.',
      'Hộp đàn, lò vi sóng nhờ cộng hưởng mà hoạt động. Cầu, toà nhà phải tránh cộng hưởng.',
    ],
    lab: {
      name: 'Con lắc rủ nhau đung đưa', tools: 'Sợi dây căng ngang, 5 con lắc dài khác nhau, trong đó hai con dài bằng nhau.',
      steps: ['Treo các con lắc lên cùng một sợi dây căng ngang.', 'Kéo một trong hai con lắc dài bằng nhau rồi thả.', 'Quan sát con lắc nào đung đưa theo mạnh nhất.', 'Giải thích: con có cùng chiều dài thì cùng tần số riêng nên cộng hưởng.'],
    },
    check: [
      ['Đẩy xích đu lúc nào thì hiệu quả nhất?', 'Đẩy đúng nhịp riêng của xích đu, cùng chiều nó đang chuyển động.'],
      ['Vì sao đoàn người qua cầu treo không nên bước đều?', 'Nhịp bước có thể trùng tần số riêng của cầu, gây cộng hưởng làm cầu rung mạnh.'],
    ],
    rlc: 'Mạch RLC là bản điện của cái đu: L như khối lượng, 1/C như độ cứng, R như ma sát, nguồn xoay chiều như người đẩy.',
    inGame: 'Nhún đúng nhịp thì đu lên cao dần, sai nhịp thì tự hãm mình. Ngừng nhún là đu tắt dần.',
  },
  'xe-trung': {
    goals: [
      'Mô tả được dao động tắt dần khi lực cản nhỏ, vừa và lớn.',
      'Giải thích được vì sao xe cần bộ giảm xóc và vì sao giảm xóc quá cứng hay quá mềm đều không tốt.',
      'Nhận ra được cộng hưởng khi mặt đường gồ ghề đều đặn.',
    ],
    content: [
      'Lực cản nhỏ: xe nhún nhiều lần mới hết. Lực cản quá lớn: xe trở về rất chậm và truyền thẳng cú xóc lên thùng.',
      'Ở mức vừa đủ (tắt dần tới hạn), vật về vị trí cân bằng nhanh nhất mà không nhún lại.',
      'Ổ gà cách đều nhau tạo thành ngoại lực tuần hoàn. Đi đúng tốc độ xấu thì cộng hưởng, xe nảy tung.',
      'Đổi tốc độ là đổi tần số xóc, nhờ đó thoát khỏi cộng hưởng.',
    ],
    formulas: [['m·a = −k·x − b·v', 'k: độ cứng lò xo, b: hệ số cản'], ['b tới hạn = 2√(k·m)', 'mức cản để hết nhún nhanh nhất']],
    lab: {
      name: 'Lò xo trong nước', tools: 'Lò xo, quả nặng, cốc nước, cốc dầu ăn, đồng hồ bấm giây.',
      steps: ['Treo quả nặng vào lò xo, kéo xuống 3 cm rồi thả, đếm số lần nhún tới khi dừng.', 'Nhúng quả nặng vào nước rồi làm lại.', 'Nhúng vào dầu rồi làm lại.', 'Vẽ phác ba đồ thị li độ theo thời gian và so sánh.'],
    },
    check: [
      ['Giảm xóc ô tô bị hỏng (cản quá nhỏ) thì xe đi thế nào?', 'Nhún nhiều lần sau mỗi ổ gà, khó lái.'],
      ['Xe chạy qua gờ cách nhau 5 m với tốc độ 10 m/s. Tần số xóc là bao nhiêu?', 'f = v/d = 2 Hz.'],
    ],
    rlc: 'Đổi R trong mạch RLC cho đúng ba kiểu này: R nhỏ thì dao động lâu, R lớn thì tắt lịm, và có một mức tới hạn R = 2√(L/C).',
    inGame: 'Kéo núm giảm xóc theo mặt đường để trứng khỏi vỡ. Mềm quá thì nhún mãi, cứng quá thì xóc thẳng.',
  },
  'luot-song': {
    goals: [
      'Nối được micro với dao động kí để quan sát sóng âm.',
      'Đọc được chu kì trên màn hình và tính được tần số f = 1/T.',
      'Tính được giá trị trung bình và sai số của phép đo.',
      'Phân biệt được độ cao (theo tần số) và độ to (theo biên độ).',
    ],
    content: [
      'Micro đổi dao động âm thành dao động điện cùng tần số. Dao động kí vẽ nó theo thời gian.',
      'Chu kì T = số ô ngang của một chu kì × thời gian mỗi ô (TIME/DIV).',
      'Âm càng cao thì sóng trên màn càng dày. Âm càng to thì sóng càng cao.',
      'Hình bị trôi thì chỉnh núm đồng bộ (TRIGGER, LEVEL) cho đứng yên rồi mới đọc.',
    ],
    formulas: [['f = 1/T', 'T đọc trên màn hình (s), f (Hz)']],
    lab: {
      name: 'Đo tần số âm thoa', tools: 'Dao động kí, micro, âm thoa 440 Hz, búa cao su (hoặc phần mềm dao động kí trên điện thoại).',
      steps: ['Nối micro vào kênh 1, chọn TIME/DIV khoảng 1 ms.', 'Gõ âm thoa rồi đưa sát micro, chỉnh cho hình đứng yên.', 'Đếm số ô của một chu kì, ghi ba lần đo với TIME/DIV khác nhau.', 'Tính f, giá trị trung bình, sai số, rồi so với số ghi trên âm thoa.'],
    },
    check: [
      ['Một chu kì dài 5 ô, mỗi ô 0,5 ms. Tần số là bao nhiêu?', 'T = 2,5 ms nên f = 400 Hz.'],
      ['Gõ âm thoa mạnh hơn thì hình trên màn thay đổi thế nào?', 'Sóng cao hơn, chu kì không đổi.'],
    ],
    rlc: 'Dao động kí chính là "mắt" để nhìn mạch RLC trong bài thực hành. Biết đọc T và biên độ ở đây là dùng được ngay.',
    inGame: 'Rê ngang đổi tần số, rê dọc đổi biên độ. Tần số gần đúng thì máy khoá nhịp, giống núm TRIGGER.',
  },
  'vit-qua-dam': {
    goals: [
      'Nêu được thế nào là hai nguồn kết hợp.',
      'Giải thích được vì sao có chỗ dao động rất mạnh, có chỗ đứng yên khi hai sóng gặp nhau.',
      'Dùng được hiệu đường đi để đoán một điểm là cực đại hay cực tiểu.',
    ],
    content: [
      'Hai nguồn cùng tần số và có độ lệch pha không đổi là hai nguồn kết hợp.',
      'Chỗ hai sóng tới cùng pha thì tăng cường nhau (cực đại). Chỗ tới ngược pha thì triệt tiêu nhau (cực tiểu).',
      'Hai nguồn cùng pha: cực đại khi hiệu đường đi là số nguyên lần λ, cực tiểu khi là số nguyên lẻ nửa λ.',
      'Ánh sáng cũng giao thoa được, đó là bằng chứng ánh sáng có tính chất sóng.',
    ],
    formulas: [['d₂ − d₁ = kλ', 'cực đại (hai nguồn cùng pha)'], ['d₂ − d₁ = (k + ½)λ', 'cực tiểu'], ['λ = v/f', 'tăng tần số thì bước sóng ngắn lại, các vân sít nhau hơn'], ['λ = i·a/D', 'giao thoa ánh sáng: i là khoảng vân, a là khoảng cách hai khe, D là khoảng cách tới màn']],
    lab: {
      name: 'Hai đầu kim trên khay nước', tools: 'Khay nước, cần rung có hai mũi nhọn, đèn chiếu, máy phát tần số (hoặc mô phỏng trên máy tính).',
      steps: ['Cho hai mũi chạm mặt nước rung cùng tần số.', 'Chiếu đèn từ trên, quan sát các đường đứng yên trên đáy khay.', 'Tăng tần số, xem các đường sít lại hay thưa ra.', 'Đo khoảng cách giữa hai cực đại liền nhau trên đoạn nối hai nguồn, suy ra λ (bằng 2 lần khoảng đó).'],
    },
    check: [
      ['Một điểm cách hai nguồn cùng pha 12 cm và 15 cm, λ = 2 cm. Điểm đó dao động thế nào?', 'Hiệu đường đi 3 cm = 1,5λ nên là cực tiểu.'],
      ['Tai nghe chống ồn hoạt động dựa vào đâu?', 'Nó phát ra âm ngược pha với tiếng ồn để hai âm triệt tiêu nhau.'],
    ],
    rlc: 'Trong mạch RLC, điện áp trên L và trên C ngược pha nhau. Lúc cộng hưởng chúng triệt tiêu đúng kiểu này, nên cả mạch chỉ còn R.',
    inGame: 'Rê chuột là chỉnh độ lệch pha giữa hai máy để dời dải nước lặng tới đàn vịt. Bấm là đổi bước sóng, các dải thưa ra hay dày lại.',
  },
  'dan-bau': {
    goals: [
      'Giải thích được sự tạo thành sóng dừng từ sóng tới và sóng phản xạ.',
      'Xác định được nút và bụng sóng, khoảng cách giữa hai nút liên tiếp.',
      'Viết được điều kiện có sóng dừng trên dây hai đầu cố định và dây một đầu tự do.',
    ],
    content: [
      'Hai sóng giống nhau chạy ngược chiều trên cùng một dây tạo thành sóng dừng.',
      'Nút là điểm luôn đứng yên, bụng là điểm dao động mạnh nhất. Hai nút liên tiếp cách nhau λ/2.',
      'Dây hai đầu cố định chỉ rung mạnh ở những tần số nhất định: f₁, 2f₁, 3f₁… Đó là các hoạ âm.',
      'Đàn, sáo, khèn đều phát ra nốt nhạc nhờ sóng dừng. Bấm phím đàn là đổi chiều dài dây.',
    ],
    formulas: [['L = n·λ/2', 'dây hai đầu cố định, n = 1, 2, 3…'], ['L = (2n + 1)·λ/4', 'một đầu cố định, một đầu tự do; n = 0, 1, 2…'], ['fₙ = n·v/(2L)', 'v: tốc độ truyền sóng trên dây']],
    lab: {
      name: 'Đếm bụng sóng', tools: 'Dây đàn hồi, máy rung, máy phát tần số, quả nặng, thước.',
      steps: ['Căng dây dài L bằng quả nặng, một đầu gắn máy rung.', 'Tăng dần tần số tới khi thấy rõ 1 bụng, ghi f₁.', 'Tăng tiếp để có 2, 3, 4 bụng, ghi các tần số.', 'Kiểm tra fₙ có xấp xỉ n·f₁ không, rồi tính tốc độ v = 2L·f₁.'],
    },
    check: [
      ['Dây 1,2 m hai đầu cố định rung với 3 bụng. Bước sóng bao nhiêu?', 'λ = 2L/3 = 0,8 m.'],
      ['Chạm nhẹ vào điểm chính giữa dây đàn rồi gảy thì nghe âm thế nào?', 'Âm cao gấp đôi tần số, vì điểm giữa thành nút nên chỉ còn các hoạ âm chẵn.'],
    ],
    rlc: 'Dây đàn chỉ rung mạnh ở tần số riêng của nó. Mạch RLC cũng vậy, chỉ khác là có một tần số riêng.',
    inGame: 'Đổi số bụng sóng để hất sâu văng khỏi dây, còn bọ rùa thì phải nằm đúng nút mới an toàn.',
  },
  'san-sam': {
    goals: [
      'Trình bày được cách đo tốc độ truyền âm trong không khí nhờ hiện tượng sóng dừng.',
      'Tính được tốc độ âm từ tần số và khoảng cách giữa hai vị trí âm to nhất.',
      'Vận dụng được s = v·t để ước lượng khoảng cách từ thời gian âm truyền.',
    ],
    content: [
      'Đặt loa ở miệng ống có pít-tông. Kéo pít-tông, tới vị trí có sóng dừng thì âm nghe to hẳn.',
      'Hai vị trí liên tiếp nghe to nhất cách nhau nửa bước sóng: d = l₂ − l₁ = λ/2.',
      'Vậy v = λf = 2df. Ở điều kiện thường v khoảng 340 m/s.',
      'Ánh sáng gần như tới ngay, còn tiếng sấm đi chậm hơn nhiều. Đếm giây từ lúc thấy chớp tới lúc nghe sấm: cứ 3 giây là khoảng 1 km.',
    ],
    formulas: [['v = 2·d·f', 'd = l₂ − l₁'], ['s = v·t', 'v ≈ 340 m/s trong không khí']],
    lab: {
      name: 'Đo tốc độ âm bằng ống cộng hưởng', tools: 'Ống thuỷ tinh có pít-tông, loa nhỏ, máy phát tần số (hoặc ứng dụng điện thoại), thước.',
      steps: ['Đặt loa phát f khoảng 500 Hz sát miệng ống.', 'Kéo pít-tông từ miệng ống ra xa, đánh dấu l₁ khi âm to nhất lần đầu.', 'Kéo tiếp tới lần to nhất thứ hai, ghi l₂. Lặp lại ba lần.', 'Tính d, v = 2df và sai số.'],
    },
    check: [
      ['Với f = 500 Hz, đo được l₁ = 16 cm, l₂ = 50 cm. Tính v.', 'd = 0,34 m nên v = 2 × 0,34 × 500 = 340 m/s.'],
      ['Thấy chớp, 6 giây sau nghe sấm. Sét cách bao xa?', 'Khoảng 340 × 6 ≈ 2 km.'],
    ],
    rlc: 'Dò vị trí âm to nhất là dò cộng hưởng bằng tai. Thí nghiệm tìm tần số cộng hưởng của mạch RLC làm y như vậy với dòng điện.',
    inGame: 'Thấy chớp rồi đếm tới lúc nghe sấm để đoán sét ở vòng nào. Đoán sai thì dông tiến lại gần chòi.',
  },
  'gon-culong': {
    goals: [
      'Phát biểu và viết được định luật Coulomb cho hai điện tích điểm trong chân không.',
      'Mô tả được lực hút, đẩy giữa các điện tích cùng dấu, trái dấu.',
      'Dự đoán được lực thay đổi thế nào khi đổi khoảng cách hoặc độ lớn điện tích.',
    ],
    content: [
      'Hai điện tích cùng dấu đẩy nhau, trái dấu hút nhau. Lực nằm trên đường nối hai điện tích.',
      'Lực tỉ lệ thuận với tích độ lớn hai điện tích, tỉ lệ nghịch với bình phương khoảng cách.',
      'Khoảng cách giảm một nửa thì lực mạnh gấp 4.',
      'Nhiều điện tích cùng tác dụng thì cộng các lực theo quy tắc vectơ.',
    ],
    formulas: [['F = k·|q₁q₂| / r²', 'k = 9·10⁹ N·m²/C², q (C), r (m)']],
    lab: {
      name: 'Hai quả bóng bay ghét nhau', tools: 'Hai bóng bay nhỏ, chỉ, vải len, thước đo góc.',
      steps: ['Treo hai bóng cạnh nhau bằng chỉ dài như nhau.', 'Cọ cả hai bằng len rồi buông ra, quan sát chúng tách nhau.', 'Đo góc lệch của dây khi cọ ít và khi cọ nhiều.', 'Nhận xét quan hệ giữa điện tích với lực đẩy.'],
    },
    check: [
      ['Hai điện tích cách nhau r hút nhau lực F. Đưa ra xa 3r thì lực còn bao nhiêu?', 'F/9.'],
      ['Hai quả cầu nhỏ đẩy nhau. Kết luận gì về dấu điện tích?', 'Chúng cùng dấu, cùng dương hoặc cùng âm.'],
    ],
    rlc: 'Lực này giữ điện tích trái dấu bám trên hai bản tụ, và đẩy chúng chạy khi tụ phóng điện.',
    inGame: 'Bóng mang điện dương: cọc dương đẩy, cọc âm hút. Đi càng sát cọc thì đường bóng càng cong. Chạm cọc thì bóng nhiễm điện cùng dấu và bật ra.',
  },
  'loc-bui': {
    goals: [
      'Nêu được khái niệm điện trường, cường độ điện trường E = F/q.',
      'Mô tả được điện trường đều giữa hai bản phẳng và tính được E = U/d.',
      'Mô tả được quỹ đạo của điện tích bay vuông góc với đường sức trong điện trường đều.',
      'Giải thích được nguyên tắc của ống phóng tia điện tử và máy lọc bụi tĩnh điện.',
    ],
    content: [
      'Quanh điện tích có điện trường. Điện trường tác dụng lực lên điện tích khác đặt trong nó.',
      'Giữa hai bản phẳng song song tích điện trái dấu là điện trường đều: các đường sức song song, cách đều.',
      'Hạt mang điện bay vào vuông góc với đường sức thì đi theo đường parabol, giống vật ném ngang.',
      'Hạt dương lệch về bản âm, hạt âm lệch về bản dương. Đảo cực hai bản thì cả hai đổi hướng.',
    ],
    formulas: [['E = U/d', 'U: hiệu điện thế giữa hai bản (V), d: khoảng cách hai bản (m), E (V/m)'], ['F = q·E', 'lực điện, cùng chiều E nếu q > 0']],
    lab: {
      name: 'Tia nước biết né', tools: 'Vòi nước chảy nhỏ và đều, thước nhựa hoặc lược, vải len.',
      steps: ['Mở vòi cho tia nước mảnh, đều.', 'Cọ thước vào len rồi đưa lại gần tia nước, không chạm.', 'Quan sát tia nước cong về phía thước.', 'So sánh độ cong khi cọ ít, cọ nhiều, khi để gần và để xa.'],
    },
    check: [
      ['Hai bản cách nhau 2 cm, hiệu điện thế 100 V. Tính E.', 'E = 100 / 0,02 = 5000 V/m.'],
      ['Electron bay vào giữa hai bản, bản trên dương. Nó lệch về đâu?', 'Lệch lên trên, về phía bản dương.'],
    ],
    rlc: 'Dao động kí dùng để đo mạch RLC lái tia electron bằng hai cặp bản như vậy. Khoảng giữa hai bản tụ C cũng là điện trường đều.',
    inGame: 'Hạt bụi rơi giữa hai bản. Bạn đổi điện áp để lái hạt dương, hạt âm vào đúng thùng.',
  },
  'nhay-tu': {
    goals: [
      'Nêu được cấu tạo tụ điện và ý nghĩa của điện dung C.',
      'Đọc được các thông số ghi trên tụ: điện dung và điện áp tối đa.',
      'Tính được năng lượng tụ điện tích trữ.',
      'Kể được một số ứng dụng của tụ điện trong đời sống.',
    ],
    content: [
      'Tụ điện gồm hai vật dẫn đặt gần nhau, ngăn cách bằng lớp cách điện.',
      'Cùng điện áp, tụ có điện dung lớn hơn thì tích được nhiều điện tích hơn: Q = CU.',
      'Nạp qua điện trở: lúc đầu nhanh, càng đầy càng chậm. Tụ lớn thì nạp lâu hơn.',
      'Vượt quá điện áp tối đa, lớp cách điện bị đánh thủng và tụ hỏng.',
    ],
    formulas: [['Q = C·U', 'Q (C), C (F), U (V)'], ['W = ½·C·U²', 'năng lượng tụ tích trữ (J)']],
    lab: {
      name: 'Đèn LED tắt từ từ', tools: 'Tụ hoá 1000 µF – 16 V và 2200 µF – 16 V, pin 9 V, LED, điện trở 1 kΩ, đồng hồ bấm giây.',
      steps: ['Nạp tụ bằng pin, chú ý đúng cực dương, cực âm.', 'Ngắt pin, cho tụ phóng qua điện trở và LED.', 'Bấm giờ xem LED sáng bao lâu với mỗi tụ.', 'So sánh và giải thích. Không dùng nguồn vượt điện áp ghi trên tụ.'],
    },
    check: [
      ['Tụ 2,5 µF nạp tới 350 V tích được bao nhiêu năng lượng?', 'W = ½ × 2,5·10⁻⁶ × 350² ≈ 0,15 J.'],
      ['Tăng điện áp gấp đôi thì năng lượng của tụ tăng mấy lần?', '4 lần, vì W tỉ lệ với U².'],
    ],
    rlc: 'Đây là chữ C trong RLC: nơi năng lượng nằm dưới dạng điện trường trước khi chạy sang cuộn dây.',
    inGame: 'Giữ nút là nạp tụ. Năng lượng ½CU² quyết định nhảy xa hay gần, quá điện áp ghi trên tụ là nổ.',
  },
  'tha-tu': {
    goals: [
      'Phân biệt được cách ghép tụ nối tiếp và ghép tụ song song.',
      'Tính được điện dung của bộ tụ trong trường hợp đơn giản.',
      'Chọn được cách ghép để có điện dung lớn hơn hoặc chịu được hiệu điện thế cao hơn.',
    ],
    content: [
      'Ghép song song: các tụ chung hai đầu nên cùng hiệu điện thế, điện tích cộng lại, điện dung cộng lại. Bộ tụ tích điện tốt hơn từng tụ.',
      'Ghép nối tiếp: các tụ mang cùng điện tích, hiệu điện thế chia cho từng tụ. Điện dung của bộ nhỏ hơn tụ nhỏ nhất.',
      'Hai tụ bằng nhau: song song thì gấp đôi, nối tiếp thì còn một nửa.',
      'Ngược với điện trở: điện trở nối tiếp mới cộng, tụ điện song song mới cộng.',
    ],
    formulas: [['Song song: C = C₁ + C₂', 'cùng U, Q = Q₁ + Q₂'], ['Nối tiếp: 1/C = 1/C₁ + 1/C₂', 'cùng Q, U = U₁ + U₂']],
    lab: {
      name: 'Hai tụ nối thế nào thì đèn sáng lâu hơn?', tools: 'Hai tụ hoá 1000 µF, pin 9 V, đèn LED kèm điện trở 1 kΩ, dây cắm, đồng hồ bấm giây.',
      steps: ['Nạp một tụ bằng pin (đúng cực), rồi cho phóng qua LED, bấm giờ tới lúc tắt.', 'Ghép hai tụ song song, nạp rồi phóng, bấm giờ lại.', 'Ghép hai tụ nối tiếp, làm tương tự.', 'So sánh ba thời gian: song song lâu nhất, nối tiếp nhanh nhất.'],
    },
    check: [
      ['Ba tụ 2 µF, 3 µF, 4 µF ghép song song được bao nhiêu?', 'C = 2 + 3 + 4 = 9 µF.'],
      ['Có hai tụ 10 µF, muốn được 5 µF thì ghép thế nào?', 'Ghép nối tiếp: 1/C = 1/10 + 1/10 nên C = 5 µF.'],
    ],
    rlc: 'Đổi điện dung C là đổi tần số riêng của mạch RLC. Ghép thêm tụ song song thì C tăng, tần số riêng giảm.',
    inGame: 'Hai tụ giống nhau chạm nhau là ghép song song nên số trên tụ cộng lại. Kẹp nối tiếp làm tụ còn một nửa.',
  },
  'dua-pin': {
    goals: [
      'Nêu được ý nghĩa của suất điện động và điện trở trong của nguồn.',
      'Mô tả được ảnh hưởng của điện trở trong lên hiệu điện thế giữa hai cực nguồn.',
      'Trình bày được cách đo suất điện động và điện trở trong của pin bằng dụng cụ thực hành.',
    ],
    content: [
      'Suất điện động ℰ là khả năng sinh công của nguồn. Bên trong nguồn có điện trở trong r.',
      'Khi pin phát dòng I, một phần điện áp mất ngay bên trong pin: U = ℰ − I·r.',
      'Rút dòng càng lớn thì điện áp càng tụt và pin càng nóng. Đoản mạch thì I = ℰ/r, rất nguy hiểm.',
      'Đo nhiều cặp (I, U) rồi vẽ đồ thị: đường thẳng cắt trục U tại ℰ, độ dốc cho biết r.',
    ],
    formulas: [['U = ℰ − I·r', 'hiệu điện thế hai cực nguồn'], ['I = ℰ / (R + r)', 'định luật Ohm cho toàn mạch']],
    lab: {
      name: 'Pin cũ, pin mới', tools: 'Một pin mới, một pin cũ, biến trở, ampe kế, vôn kế, công tắc, điện trở bảo vệ.',
      steps: ['Mắc pin với biến trở và ampe kế nối tiếp, vôn kế song song với pin.', 'Đổi biến trở để có 5 cặp số (I, U). Chỉ đóng mạch lúc đọc số.', 'Vẽ đồ thị U theo I, kéo dài đường thẳng tới trục U để tìm ℰ.', 'Tính r từ độ dốc. So sánh pin cũ với pin mới.'],
    },
    check: [
      ['Pin 1,5 V có r = 0,5 Ω phát dòng 1 A. Điện áp hai cực là bao nhiêu?', 'U = 1,5 − 1 × 0,5 = 1 V.'],
      ['Vì sao pin cũ đo không tải vẫn gần 1,5 V mà lắp vào thì đồ chơi không chạy?', 'Vì điện trở trong đã tăng nhiều, khi có dòng thì điện áp tụt mạnh.'],
    ],
    rlc: 'Nguồn thật nào cũng có điện trở trong. Trong mạch RLC nó cộng vào R và làm đỉnh cộng hưởng bớt nhọn.',
    inGame: 'Bóp ga là rút dòng: pin nóng, điện áp tụt, xe ì. Nhả ga đúng lúc vào cua thì vừa khỏi văng vừa cho pin nghỉ.',
  },
  'hai-quan': {
    goals: [
      'Kể được các loại bức xạ trong thang sóng điện từ theo thứ tự bước sóng.',
      'Nêu được cách tạo ra, tính chất và ứng dụng chính của tia hồng ngoại, tử ngoại, tia X.',
      'Giải thích được vì sao tia tử ngoại và tia X có thể gây hại cho cơ thể.',
    ],
    content: [
      'Sóng điện từ truyền trong chân không với tốc độ 3·10⁸ m/s, từ sóng vô tuyến dài hàng kilômét tới tia gamma ngắn hơn cả nguyên tử.',
      'Hồng ngoại (760 nm tới 1 mm) do vật ấm phát ra: camera nhiệt, điều khiển TV.',
      'Tử ngoại (10 tới 400 nm) làm một số chất phát quang, diệt khuẩn, làm đen da.',
      'Tia X (khoảng 0,03 tới 3 nm) xuyên qua thịt, vải, bị kim loại và xương cản lại. Dùng chụp phim, soi hành lí, chiếu nhiều thì hại tế bào.',
    ],
    formulas: [['c = λ·f', 'bước sóng càng ngắn thì tần số càng cao']],
    lab: {
      name: 'Nhìn tia hồng ngoại bằng điện thoại', tools: 'Điều khiển TV, điện thoại có camera, đèn soi tiền (tử ngoại yếu), vài tờ tiền.',
      steps: ['Chĩa đầu điều khiển vào camera rồi bấm nút, xem trên màn hình có chấm sáng không.', 'Nhìn bằng mắt thường để so sánh.', 'Rọi đèn soi tiền lên tờ tiền, tìm chỗ phát sáng.', 'Không nhìn thẳng vào đèn tử ngoại.'],
    },
    check: [
      ['Vì sao người chụp X-quang phải đứng sau tường chì?', 'Tia X có thể gây hại tế bào nếu chiếu nhiều lần, còn chì cản tia X rất tốt.'],
      ['Tia nào giúp tìm người lạc trong rừng ban đêm?', 'Hồng ngoại, vì cơ thể ấm phát ra nhiều hơn cây cối xung quanh.'],
    ],
    rlc: 'Mạch dao động LC phát và thu được sóng điện từ ở vùng vô tuyến. Các bức xạ trong game là họ hàng tần số cao hơn của nó.',
    inGame: 'Chọn đúng loại tia thì mới thấy đúng thứ cần tìm. Tia X xuyên thấu nhưng rọi lâu vào con vật thì bị phạt.',
  },
  'san-dien': {
    goals: [
      'Hiểu điện dung là khả năng tích điện: cùng điện áp, C lớn thì chứa nhiều điện tích hơn.',
      'Tính được điện áp chung khi nối hai tụ đã tích điện với nhau.',
      'Giải thích được vì sao khi nối thì năng lượng bị hao dù điện tích không mất.',
    ],
    content: [
      'Điện tích của tụ Q = C·U. Hình dung cái bình: C là độ rộng đáy, U là mực nước, Q là lượng nước.',
      'Điện tích dương chạy từ nơi điện thế cao sang nơi điện thế thấp, dừng khi hai bên bằng nhau.',
      'Nối cùng cực thì điện tích cộng lại. Nối ngược cực thì điện tích trung hoà bớt.',
      'Năng lượng sau khi nối nhỏ hơn trước, phần hao thành nhiệt trên dây và tia lửa.',
    ],
    formulas: [['Q = C·U', 'C: điện dung (F), U: hiệu điện thế (V)'], ['U = (C₁U₁ + C₂U₂)/(C₁ + C₂)', 'điện áp chung khi nối cùng cực'], ['W = ½·C·U²', 'năng lượng của tụ']],
    lab: {
      name: 'San điện giữa hai tụ', tools: 'Hai tụ hoá 1000 μF và 2200 μF loại 16 V, pin 9 V, điện trở 100 Ω, vôn kế, dây nối.',
      steps: ['Tích điện tụ 1000 μF bằng pin 9 V, đo điện áp.', 'Kiểm tra tụ 2200 μF đang ở 0 V.', 'Nối hai tụ cùng cực qua điện trở 100 Ω, đợi vài giây rồi đo.', 'So với giá trị tính 9 × 1000 : 3200 ≈ 2,8 V. Luôn nối đúng cực của tụ hoá.'],
    },
    check: [
      ['Tụ 1 μF đang 12 V nối cùng cực với tụ 2 μF đang 0 V. Điện áp chung là bao nhiêu?', '12 × 1 : 3 = 4 V.'],
      ['Tụ lớn hay tụ nhỏ bị đổi điện áp nhiều hơn khi nối với nhau?', 'Tụ nhỏ, vì cùng một lượng điện tích thì tụ nhỏ đổi mức nhiều hơn.'],
    ],
    rlc: 'Nếu trên dây nối có thêm cuộn cảm L thì điện không dừng lại khi hai bên bằng nhau mà vọt qua rồi quay về: đó là dao động điện từ.',
    inGame: 'Mực trong bình là điện áp, đáy bình là điện dung. Mỗi lần nối, game tính đúng công thức bảo toàn điện tích.',
  },
  'tiem-vong-mau': {
    goals: [
      'Đọc được trị số điện trở qua ba vòng màu.',
      'Đổi được giữa Ω, kΩ, MΩ.',
      'Tính được điện trở tương đương của hai điện trở giống nhau mắc nối tiếp.',
    ],
    content: [
      'Điện trở quá nhỏ để in số nên người ta sơn vòng màu. Mỗi màu ứng với một chữ số từ 0 tới 9.',
      'Vòng một và vòng hai là hai chữ số, vòng ba là số chữ số 0 thêm vào sau. Vòng vàng kim cuối cùng là sai số 5%.',
      'Ví dụ vàng, tím, đỏ: 47 rồi thêm hai số 0 là 4700 Ω, tức 4,7 kΩ.',
      'Trị số bán sẵn theo dãy chuẩn: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82.',
    ],
    formulas: [['R = (10a + b)·10ᶜ', 'a, b, c: chữ số của vòng 1, 2, 3'], ['I = U/R', 'định luật Ohm']],
    lab: {
      name: 'Đọc màu rồi đo lại', tools: 'Mười điện trở khác nhau, đồng hồ đa năng, giấy bút.',
      steps: ['Đọc vòng màu của từng con, ghi trị số.', 'Đo lại bằng đồng hồ ở thang Ω.', 'Tính phần trăm lệch, xem có nằm trong 5% không.', 'Mắc hai con giống nhau nối tiếp rồi đo.'],
    },
    check: [
      ['Đỏ, đỏ, nâu là bao nhiêu ôm?', '22 thêm một số 0: 220 Ω.'],
      ['Điện trở 10 kΩ sơn màu gì?', '10 thêm ba số 0: nâu, đen, cam.'],
    ],
    rlc: 'Bài thực hành mạch RLC luôn bắt đầu bằng việc chọn đúng con R. Đọc nhầm một vòng là lệch mười lần, đồ thị tắt dần sẽ khác hẳn.',
    inGame: 'Sơn đúng ba vòng cho khách, và đọc ngược từ màu ra số. Nhãn bong dần nên cuối cùng phải nhớ thật.',
  },
  'vuon-du': {
    goals: [
      'Mô tả được sự chuyển hoá qua lại giữa động năng và thế năng khi con lắc dao động.',
      'Chỉ ra được vị trí có động năng lớn nhất và vị trí có thế năng lớn nhất.',
      'Dùng được T = 2π√(l/g) để so sánh con lắc dài và ngắn.',
    ],
    content: [
      'Con lắc đơn là vật nhỏ treo trên sợi dây dài l. Lệch góc nhỏ thì nó dao động điều hoà.',
      'Ở biên, vật dừng lại một thoáng: động năng bằng 0, thế năng lớn nhất.',
      'Ở vị trí thấp nhất, thế năng nhỏ nhất, động năng và vận tốc lớn nhất.',
      'Bỏ qua ma sát thì tổng động năng và thế năng không đổi. Chu kì không phụ thuộc khối lượng.',
    ],
    formulas: [['T = 2π√(l/g)', 'chu kì con lắc đơn, góc nhỏ'], ['W = Wđ + Wt', 'cơ năng (J)'], ['v = √(2g·Δh)', 'vận tốc sau khi hạ thấp Δh']],
    lab: {
      name: 'Đo g bằng sợi dây', tools: 'Sợi chỉ, đai ốc, thước dây, đồng hồ bấm giây.',
      steps: ['Treo đai ốc bằng dây dài 25 cm, kéo lệch khoảng 10° rồi thả.', 'Đo thời gian 10 dao động, chia 10 được T.', 'Làm lại với dây 50 cm và 100 cm.', 'Tính g = 4π²l/T² cho từng lần rồi lấy trung bình.'],
    },
    check: [
      ['Dây dài gấp 4 thì chu kì đổi thế nào?', 'Tăng gấp 2, vì T tỉ lệ với √l.'],
      ['Buông ở đúng đáy đường đu thì bay theo hướng nào?', 'Bay ngang, vì vận tốc luôn vuông góc với sợi dây.'],
    ],
    rlc: 'Động năng và thế năng đổi chỗ cho nhau giống hệt năng lượng từ trong cuộn dây và năng lượng điện trong tụ của mạch LC.',
    inGame: 'Mỗi cú đu là một con lắc. Vượn đạp thêm một chút nên không bị tắt dần. Số T trên cành tính theo chiều dài dây lúc đó, đúng nhất khi góc lệch nhỏ.',
  },
  'ech-song': {
    goals: [
      'Nêu được biên độ, bước sóng, chu kì, tần số và tốc độ truyền sóng.',
      'Dùng được công thức v = λ·f.',
      'Nhận ra hai điểm dao động cùng pha, ngược pha trên phương truyền sóng.',
    ],
    content: [
      'Sóng truyền dao động đi, còn các phần tử môi trường chỉ dao động quanh chỗ của mình.',
      'Bước sóng λ là quãng đường sóng truyền trong một chu kì, cũng là khoảng cách giữa hai ngọn sóng liền nhau.',
      'Hai điểm cách nhau λ dao động cùng pha. Cách nhau nửa λ thì ngược pha.',
      'Tốc độ truyền sóng là tốc độ của ngọn sóng, khác với tốc độ nhấp nhô của chiếc lá.',
    ],
    formulas: [['v = λ·f = λ/T', 'tốc độ truyền sóng (m/s)'], ['u = A·cos(2πft − 2πx/λ)', 'li độ của điểm cách nguồn đoạn x']],
    lab: {
      name: 'Sóng trên khay nước', tools: 'Khay nhựa trong, nước, đèn điện thoại, thước, vài mẩu xốp nhỏ, điện thoại quay chậm.',
      steps: ['Đổ nước cao 2 cm, thả vài mẩu xốp, chiếu đèn từ trên xuống.', 'Gõ đều tay vào một đầu khay, đếm số lần gõ trong 10 giây để có f.', 'Quay chậm, đo khoảng cách giữa hai vệt sáng liền nhau để có λ.', 'Tính v = λ·f. Quan sát mẩu xốp: nó có trôi theo sóng không?'],
    },
    check: [
      ['Sóng có λ = 6 lá, f = 0,5 Hz thì ngọn sóng đi mấy lá mỗi giây?', 'v = 6 × 0,5 = 3 lá mỗi giây.'],
      ['Đang đứng trên lá ở ngọn sóng, lá cách nửa bước sóng đang ở đâu?', 'Ở đáy sóng, vì hai lá ngược pha.'],
    ],
    rlc: 'Dòng và áp trong mạch xoay chiều cũng là hai đường sin. Học cách đọc cùng pha, lệch pha ở đây rồi thì đọc được đồ thị của mạch RLC.',
    inGame: 'Độ cao từng lá tính đúng theo u = A·cos(2πft − 2πx/λ). Cú nhảy xa dài đúng λ, nên lá đích luôn cùng pha với lá đang đứng.',
  },
  'doan-electron': {
    goals: [
      'Nêu được cường độ dòng điện là điện lượng chuyển qua tiết diện dây trong một đơn vị thời gian.',
      'Dùng được I = Δq/Δt và I = n·e·S·v.',
      'Phân biệt được chiều dòng điện quy ước với chiều chạy của electron.',
    ],
    content: [
      'Trong kim loại, hạt mang điện tự do là electron. Có điện trường thì chúng trôi có hướng, tạo thành dòng điện.',
      'Dòng 1 A nghĩa là mỗi giây có 1 C đi qua, tức khoảng 6,2 tỉ tỉ electron.',
      'Cùng một dòng điện, chỗ dây hẹp thì electron trôi nhanh hơn chỗ dây rộng.',
      'Electron trôi rất chậm, cỡ dưới một milimét mỗi giây. Đèn sáng ngay vì điện trường lan đi gần bằng tốc độ ánh sáng.',
    ],
    formulas: [['I = Δq/Δt', 'cường độ dòng điện (A)'], ['I = n·e·S·v', 'n là mật độ electron, S là tiết diện dây']],
    lab: {
      name: 'Dòng nước, dòng điện', tools: 'Chai nhựa có vòi, ống hút to và nhỏ, đồng hồ, cốc đong; pin, đèn, ampe kế.',
      steps: ['Cho nước chảy qua ống to rồi ống nhỏ, đo lượng nước trong 10 giây.', 'So sánh tốc độ tia nước ở hai ống.', 'Mắc pin, đèn, ampe kế. Đo I trước đèn và sau đèn.', 'Kết luận: dòng điện có bị đèn "ăn mất" không?'],
    },
    check: [
      ['Dòng 0,5 A chạy trong 10 giây thì có bao nhiêu culông đi qua?', 'q = I·t = 5 C.'],
      ['Dây có tiết diện giảm một nửa, dòng giữ nguyên thì tốc độ trôi của electron đổi ra sao?', 'Tăng gấp đôi.'],
    ],
    rlc: 'Trong mạch RLC, i chính là tốc độ điện tích rời khỏi tụ: i = Δq/Δt. Hiểu dòng điện là đoàn hạt đang chạy thì dễ hình dung tụ phóng và nạp.',
    inGame: 'Số hạt nhân với tốc độ cho ra I hiện ở góc trái. Các cổng cộng và nhân là luật chơi, không phải hiện tượng thật.',
  },
  'bep-dien': {
    goals: [
      'Tính được điện năng tiêu thụ A = U·I·t và công suất điện P = U·I.',
      'Đổi được giữa jun, Wh và kWh.',
      'Giải thích được vì sao dùng nhiều thiết bị cùng lúc thì aptomat nhảy.',
    ],
    content: [
      'Công suất cho biết thiết bị dùng điện nhanh hay chậm. Điện năng là công suất nhân thời gian.',
      'Nấu công suất lớn trong thời gian ngắn và nấu công suất nhỏ trong thời gian dài có thể tốn điện như nhau.',
      'Ở lưới 220 V, bếp 2000 W kéo dòng khoảng 9 A. Bật nhiều bếp thì các dòng cộng lại.',
      'Aptomat ngắt mạch khi dòng vượt định mức, để dây không nóng tới mức cháy.',
    ],
    formulas: [['P = U·I', 'công suất điện (W)'], ['A = P·t', 'điện năng (J hoặc Wh)'], ['1 kWh = 3 600 000 J', 'một số điện']],
    lab: {
      name: 'Đo điện của ấm siêu tốc', tools: 'Ấm siêu tốc, ổ cắm đo công suất, đồng hồ, cốc đong, nhiệt kế. Có người lớn đi cùng.',
      steps: ['Đong 1 lít nước, đo nhiệt độ ban đầu.', 'Cắm ấm qua ổ đo, ghi công suất và thời gian tới lúc sôi.', 'Tính A = P·t rồi so với số Wh trên ổ đo.', 'Tính nhiệt lượng nước nhận Q = m·c·Δt. Hiệu suất của ấm là bao nhiêu phần trăm?'],
    },
    check: [
      ['Bếp 500 W cần bao lâu để dùng hết 150 Wh?', '150 : 500 = 0,3 giờ, tức 18 phút.'],
      ['Aptomat 16 A ở lưới 220 V chịu được tổng công suất khoảng bao nhiêu?', 'P = 220 × 16 = 3520 W.'],
    ],
    rlc: 'Bếp là điện trở R: chỗ duy nhất trong mạch RLC làm mất điện năng. L và C chỉ cất năng lượng rồi trả lại.',
    inGame: 'Một giây chơi tính là một phút nấu. Đồng hồ trên nồi cộng P·t từng chút một, còn aptomat cộng công suất của cả bốn bếp.',
  },
  'tha-keo': {
    goals: [
      'Tính được chu kì, tần số góc của con lắc đơn dao động điều hoà.',
      'Xác định được vận tốc ở vị trí biên, vị trí cân bằng và vị trí bất kì.',
      'Vận dụng để đoán chuyển động của vật ngay sau khi dây bị cắt.',
    ],
    content: [
      'Vật dao động điều hoà có li độ x = A·cos(ωt + φ) và vận tốc v = −ωA·sin(ωt + φ).',
      'Ở biên, vận tốc bằng 0. Ở vị trí cân bằng, tốc độ lớn nhất bằng ωA.',
      'Con lắc đơn lệch góc nhỏ có chu kì chỉ phụ thuộc chiều dài dây và gia tốc rơi tự do.',
      'Cắt dây ở biên thì vật rơi thẳng đứng. Cắt ở vị trí cân bằng thì vật bay ngang như ném ngang.',
    ],
    formulas: [['ω = √(g/l)', 'tần số góc của con lắc đơn'], ['T = 2π√(l/g)', 'chu kì'], ['v = ±ω√(A² − x²)', 'vận tốc tại li độ x']],
    lab: {
      name: 'Cắt dây con lắc', tools: 'Dây chỉ, viên tẩy, thước dây, kéo, điện thoại quay chậm, giấy lót sàn.',
      steps: ['Buộc viên tẩy vào dây dài 60 cm, treo cách sàn 1 m.', 'Kéo lệch một góc nhỏ rồi thả. Đếm 10 dao động để tính chu kì.', 'Cắt dây lúc vật ở biên, đánh dấu chỗ rơi. Làm lại với lúc vật ở giữa.', 'Xem lại video quay chậm. Hai đường bay khác nhau thế nào?'],
    },
    check: [
      ['Dây dài gấp 4 thì chu kì con lắc thay đổi ra sao?', 'Gấp đôi, vì T tỉ lệ với căn bậc hai của l.'],
      ['Con lắc có ω = 3 rad/s, biên độ 10 cm. Tốc độ lớn nhất là bao nhiêu?', 'ωA = 30 cm/s.'],
    ],
    rlc: 'Trong mạch LC, điện tích trên tụ đóng vai li độ, dòng điện đóng vai vận tốc. Tụ đầy thì dòng bằng 0, tụ cạn thì dòng lớn nhất.',
    inGame: 'Góc lệch theo đúng hàm cos với ω = √(g/l), viên kẹo rời dây với đúng vận tốc lúc đó rồi rơi theo trọng lực. Biên độ vẽ to hơn góc nhỏ để dễ nhìn.',
  },
  'dong-dat': {
    goals: [
      'Phân biệt được sóng ngang và sóng dọc theo phương dao động so với phương truyền.',
      'Nêu được ví dụ chứng tỏ sóng truyền năng lượng mà không mang vật chất đi theo.',
      'Tính được khoảng cách tới nguồn từ độ trễ giữa hai sóng có tốc độ khác nhau.',
    ],
    content: [
      'Sóng ngang: các phần tử dao động vuông góc với phương truyền, như sóng trên dây.',
      'Sóng dọc: các phần tử dao động dọc theo phương truyền, như sóng nén giãn trên lò xo và sóng âm.',
      'Động đất phát ra cả hai. Sóng dọc P chạy nhanh nên tới trước, sóng ngang S chậm hơn nhưng rung mạnh hơn.',
      'Sóng mang năng lượng của nguồn đi xa. Mặt đất chỉ rung tại chỗ chứ không chạy theo sóng.',
    ],
    formulas: [['Δt = d/v_S − d/v_P', 'độ trễ của sóng S so với sóng P'], ['d = Δt·v_P·v_S/(v_P − v_S)', 'khoảng cách tới tâm chấn']],
    lab: {
      name: 'Hai kiểu sóng trên một lò xo', tools: 'Lò xo mềm dài, băng dính màu, đồng hồ, bạn cùng nhóm.',
      steps: ['Đặt lò xo trên sàn, hai người giữ hai đầu. Dán một mẩu băng màu ở giữa.', 'Lắc ngang một đầu: sóng ngang. Mẩu băng chạy theo hướng nào?', 'Đẩy dọc một đầu: sóng dọc. Mẩu băng chạy theo hướng nào?', 'Bấm giờ hai loại sóng đi hết lò xo, tính tốc độ mỗi loại.'],
    },
    check: [
      ['Sóng P đi 6 km/s, sóng S đi 3,5 km/s. Trạm cách tâm chấn 84 km thì S trễ hơn P bao lâu?', '84/3,5 − 84/6 = 24 − 14 = 10 giây.'],
      ['Vì sao một trạm không đủ để tìm ra tâm chấn?', 'Một trạm chỉ cho khoảng cách, tâm chấn có thể ở bất kì đâu trên vòng tròn đó.'],
    ],
    rlc: 'Sóng điện từ do mạch LC phát ra là sóng ngang. Máy định vị cũng tìm chỗ đứng bằng cách đo thời gian sóng tới từ nhiều nguồn rồi cho các vòng tròn cắt nhau.',
    inGame: 'Game dùng P 6 km/s và S 3,5 km/s, một giây chơi bằng 20 giây thật. Mặt đất được coi là phẳng và đồng đều nên vòng tròn cắt nhau gọn gàng.',
  },
  'bi-dien': {
    goals: [
      'Nêu được công của lực điện chỉ phụ thuộc điểm đầu và điểm cuối, không phụ thuộc đường đi.',
      'Nêu được thế năng của điện tích đặc trưng cho khả năng sinh công của điện trường.',
      'Vận dụng W = q·V để giải thích sự đổi qua lại giữa thế năng điện và động năng.',
    ],
    content: [
      'Điện tích q dịch chuyển trong điện trường đều thì lực điện sinh công A = q·E·d, với d là độ dài đại số dọc theo đường sức.',
      'Đi thẳng hay đi vòng, công vẫn như nhau. Vì vậy mới nói được điện tích có thế năng.',
      'Công của lực điện bằng độ giảm thế năng. Thế năng giảm bao nhiêu thì động năng tăng bấy nhiêu.',
      'Thế năng tỉ lệ với q. Đổi dấu điện tích thì chỗ trũng thành chỗ cao, lực hút thành lực đẩy.',
    ],
    formulas: [['A = q·E·d', 'công của lực điện trong điện trường đều'], ['W = q·V', 'thế năng của điện tích tại nơi có điện thế V'], ['A = W_đầu − W_cuối', 'công bằng độ giảm thế năng']],
    lab: {
      name: 'Bóng bay lăn trên đồi điện', tools: 'Hai quả bóng bay, vải len, vụn giấy, sàn nhẵn, thước.',
      steps: ['Cọ hai quả bóng bay vào vải len để chúng nhiễm điện cùng dấu.', 'Giữ một quả, đẩy quả kia lại gần rồi buông. Nó lăn đi bao xa?', 'Làm lại, lần này đẩy vào gần hơn. Quãng lăn dài hơn hay ngắn hơn?', 'Giải thích bằng thế năng: bạn đã nạp thêm năng lượng ở chỗ nào?'],
    },
    check: [
      ['Điện tích 2 μC đi từ nơi 100 V tới nơi 40 V. Lực điện sinh công bao nhiêu?', 'A = q·(V₁ − V₂) = 2·10⁻⁶ × 60 = 1,2·10⁻⁴ J.'],
      ['Điện tích đi một vòng rồi về đúng chỗ cũ, công của lực điện bằng bao nhiêu?', 'Bằng 0.'],
    ],
    rlc: 'Mạch LC cũng là trò đổi năng lượng như vậy: năng lượng điện trong tụ biến thành năng lượng từ trong cuộn dây rồi đổi ngược lại.',
    inGame: 'Điện thế quanh mỗi trụ là kQ/r, lực đúng bằng độ dốc của nó, màu nền vẽ từ đó. Cú hất của trụ cùng dấu và lực gạt là thêm vào cho giống pinball.',
  },
  'quy-dao': {
    goals: [
      'Nêu được chuyển động tròn đều là gì, định nghĩa được radian và tốc độ góc.',
      'Vận dụng được v = ω·r và mối liên hệ giữa ω, T và f.',
      'Nêu được vectơ vận tốc luôn theo tiếp tuyến, còn lực hướng tâm luôn hướng vào tâm.',
    ],
    content: [
      'Chuyển động tròn đều có tốc độ không đổi, nhưng hướng vận tốc đổi liên tục.',
      'Tốc độ góc ω là góc quay được trong một giây, đơn vị rad/s. Một vòng là 2π rad.',
      'Cùng tốc độ v, bán kính càng nhỏ thì ω càng lớn, chu kì càng ngắn.',
      'Phải có lực hướng vào tâm thì vật mới quay tròn. Mất lực đó, vật văng ra theo phương tiếp tuyến.',
    ],
    formulas: [['ω = 2π / T = 2π·f', 'tốc độ góc'], ['v = ω·r', 'tốc độ'], ['a = v² / r = ω²·r', 'gia tốc hướng tâm']],
    lab: {
      name: 'Quay cục tẩy và nhìn bóng của nó', tools: 'Cục tẩy, dây nhẹ, đèn pin, bức tường, đồng hồ bấm giây. Làm ở chỗ trống người.',
      steps: ['Buộc tẩy vào dây dài 50 cm, quay đều trong mặt phẳng nằm ngang.', 'Đếm thời gian 10 vòng để tính T và ω.', 'Chiếu đèn từ bên cạnh, ngang tầm mặt phẳng quay. Nhìn bóng cục tẩy trên tường.', 'Bóng nhanh nhất ở đâu, dừng lại ở đâu? So với con lắc thì sao?'],
    },
    check: [
      ['Vật quay bán kính 0,5 m, mỗi vòng 2 giây. Tính ω và v.', 'ω = π ≈ 3,14 rad/s, v ≈ 1,57 m/s.'],
      ['Đang quay mà dây đứt thì vật bay về hướng nào?', 'Bay thẳng theo tiếp tuyến tại chỗ dây đứt.'],
    ],
    rlc: 'Bóng của một điểm quay tròn đều là một dao động điều hoà. Vì vậy mạch RLC mới có tần số góc ω, có pha, và vẽ được bằng các vectơ quay.',
    inGame: 'Tốc độ bay bằng đúng tốc độ lúc quay, hướng bay đúng tiếp tuyến, không có trọng lực. Cọc nứt, bão cát là luật chơi.',
  },
  'tha-hang': {
    goals: [
      'Phân tích được chuyển động ném ngang thành hai chuyển động thành phần.',
      'Tính được thời gian rơi và tầm xa của vật ném ngang.',
      'Nêu được thời gian rơi không phụ thuộc vận tốc ném.',
    ],
    content: [
      'Theo phương ngang, vật đi đều với vận tốc ban đầu v₀.',
      'Theo phương thẳng đứng, vật rơi tự do.',
      'Hai chuyển động độc lập với nhau, xảy ra cùng lúc, ghép lại thành đường parabol.',
      'Ném ngang nhiều vật từ cùng độ cao với vận tốc khác nhau thì chúng chạm đất cùng lúc, vật nào nhanh hơn thì bay xa hơn.',
    ],
    formulas: [['t = √(2H / g)', 'thời gian rơi'], ['L = v₀·√(2H / g)', 'tầm xa']],
    lab: {
      name: 'Hai đồng xu rơi cùng lúc', tools: 'Hai đồng xu, thước kẻ, bàn, điện thoại quay chậm.',
      steps: ['Đặt một đồng xu sát mép bàn, đồng kia gác trên đầu thước thò ra ngoài.', 'Gạt mạnh thước để một đồng bay ngang, đồng kia rơi thẳng xuống.', 'Nghe tiếng chạm đất: một tiếng hay hai tiếng?', 'Quay phim chậm để kiểm tra lại. Gạt mạnh hơn thì kết quả có đổi không?'],
    },
    check: [
      ['Máy bay ở độ cao 490 m, vận tốc 100 m/s, g = 9,8 m/s². Phải thả hàng trước mục tiêu bao xa?', 't = √(2·490/9,8) = 10 s nên L = 1000 m.'],
      ['Bỏ qua lực cản, người ngồi trên máy bay thấy thùng hàng rơi theo đường nào?', 'Rơi thẳng xuống ngay dưới máy bay, vì cả hai có cùng vận tốc ngang.'],
    ],
    rlc: 'Trong ống tia của dao động kí, electron bay ngang qua giữa hai bản tụ rồi bị điện trường kéo lệch. Đường đi của nó cũng là nửa parabol, y như thùng hàng này, chỉ thay g bằng qE/m.',
    inGame: 'Thùng hàng rơi đúng công thức, bỏ qua lực cản không khí như sách. Độ cao và tốc độ được thu nhỏ để vừa màn hình. Bè và xuồng trôi là thêm vào cho khó.',
  },
  'sung-giat': {
    goals: [
      'Nêu được định nghĩa và ý nghĩa của động lượng.',
      'Phát biểu được định luật bảo toàn động lượng cho hệ kín.',
      'Giải thích được sự giật lùi của súng và chuyển động của tên lửa.',
    ],
    content: [
      'Động lượng là tích của khối lượng và vận tốc, có hướng cùng hướng vận tốc.',
      'Lực tác dụng trong một khoảng thời gian làm động lượng thay đổi. Phần thay đổi bằng xung lượng của lực.',
      'Hệ kín là hệ không có ngoại lực, hoặc ngoại lực cân bằng nhau. Động lượng toàn phần của hệ kín không đổi.',
      'Hai người đứng yên trên sân băng đẩy nhau thì lùi ra hai phía, người nhẹ hơn đi nhanh hơn.',
      'Tên lửa phụt khí ra sau nên được đẩy về trước, không cần không khí để đạp vào.',
    ],
    formulas: [['p = m·v', 'động lượng, đơn vị kg·m/s'], ['F·Δt = Δp', 'xung lượng của lực'], ['M·V = m·v', 'độ lớn khi giật lùi từ trạng thái đứng yên']],
    lab: {
      name: 'Xe bóng bay', tools: 'Bóng bay, ống hút, băng dính, xe đồ chơi nhẹ, thước, đồng hồ.',
      steps: ['Gắn ống hút vào miệng bóng, dán bóng lên xe, ống hút chĩa ra sau.', 'Thổi bóng, bịt ống hút rồi đặt xe xuống sàn phẳng.', 'Thả tay, đo quãng đường xe đi được.', 'Đặt thêm vài đồng xu lên xe rồi làm lại. Vì sao xe đi chậm hơn?'],
    },
    check: [
      ['Người 70 kg cầm quả tạ 5 kg, đứng yên trên sân băng rồi ném tạ đi với tốc độ 7 m/s. Người lùi nhanh bao nhiêu?', 'V = 5 × 7 : 70 = 0,5 m/s.'],
      ['Vật 2 kg chạy 3 m/s dính vào vật 1 kg đứng yên. Tốc độ sau đó bằng bao nhiêu?', '6 : 3 = 2 m/s, vì động lượng 6 kg·m/s được giữ nguyên.'],
    ],
    rlc: 'Cuộn cảm L trong mạch có quán tính giống khối lượng: dòng điện đang chạy thì không dừng ngay được. Tích L·i đóng vai trò giống động lượng m·v.',
    inGame: 'Độ giật tính đúng V = m·v : M với người 70 kg. Đạn trong game nặng tới 8 kg để giật cho rõ, đạn thật chỉ vài gam nên phải bắn hàng nghìn viên mới được như vậy. Va vào vách trạm thì bật lại chậm hơn, và tốc độ của người bị chặn trên cho dễ điều khiển.',
  },
};
