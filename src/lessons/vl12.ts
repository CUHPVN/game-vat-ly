import type { Lesson } from './types';

/** Vật lí 12, Chuyên đề Vật lí 12 và Tài liệu thực hành, Bài 4. */
export const VL12: Record<string, Lesson> = {
  'dong-co': {
    goals: [
      'Xác định được điểm đặt, phương, chiều, độ lớn của lực từ lên đoạn dây mang dòng điện.',
      'Dùng được quy tắc bàn tay trái.',
      'Định nghĩa được cảm ứng từ B và nêu được đơn vị tesla.',
      'Giải thích được vì sao khung dây có dòng điện quay được trong từ trường.',
    ],
    content: [
      'Đoạn dây có dòng điện đặt trong từ trường chịu lực từ. Lực vuông góc với cả dòng điện lẫn từ trường.',
      'Lực lớn nhất khi dây vuông góc với đường sức từ, bằng 0 khi dây song song với đường sức từ.',
      'Đổi chiều dòng điện hoặc đổi chiều từ trường thì lực đổi chiều.',
      'Khung dây trong từ trường bị hai lực ngược chiều làm quay. Muốn quay mãi một chiều thì cứ nửa vòng phải đảo dòng điện: đó là việc của cổ góp trong động cơ.',
    ],
    formulas: [['F = B·I·l·sinα', 'B (T), I (A), l (m), α: góc giữa dây và đường sức từ']],
    lab: {
      name: 'Động cơ một cục pin', tools: 'Pin 1,5 V, dây đồng sơn cách điện, hai kim băng, nam châm tròn, băng dính.',
      steps: ['Quấn 10 vòng dây thành khung tròn, chừa hai đầu thẳng.', 'Một đầu cạo sạch sơn, đầu kia chỉ cạo nửa vòng để thay cho cổ góp.', 'Gắn hai kim băng vào hai cực pin làm giá đỡ, đặt nam châm lên pin.', 'Đặt khung lên giá, búng nhẹ cho quay. Đảo mặt nam châm xem nó quay ngược lại.'],
    },
    check: [
      ['Dây dài 0,2 m, I = 3 A, đặt vuông góc với từ trường B = 0,1 T. Tính F.', 'F = 0,1 × 3 × 0,2 = 0,06 N.'],
      ['Vì sao nếu cạo sạch sơn cả hai đầu thì khung chỉ lắc qua lắc lại?', 'Vì dòng điện không được ngắt hay đảo sau nửa vòng, nên lực kéo khung quay ngược về.'],
    ],
    rlc: 'Cuộn dây trong từ trường vừa là động cơ, vừa là máy phát. Mỗi cuộn như vậy đều có độ tự cảm L.',
    inGame: 'Bạn chính là cổ góp: bấm đảo dòng đúng lúc khung dây qua vị trí đứng thì thuyền tăng tốc, bấm sai thì hãm lại.',
  },
  'phanh-tu': {
    goals: [
      'Định nghĩa được từ thông và nêu được đơn vị weber.',
      'Nêu được: dòng điện cảm ứng chỉ xuất hiện trong lúc từ thông qua mạch kín thay đổi.',
      'Dùng được định luật Lenz để xác định chiều dòng điện cảm ứng.',
      'Phát biểu được định luật Faraday về suất điện động cảm ứng.',
    ],
    content: [
      'Từ thông Φ cho biết có bao nhiêu đường sức từ xuyên qua một diện tích.',
      'Từ thông thay đổi càng nhanh thì suất điện động cảm ứng càng lớn.',
      'Định luật Lenz: dòng điện cảm ứng luôn chống lại sự thay đổi đã sinh ra nó.',
      'Nam châm rơi qua ống đồng bị dòng điện cảm ứng hãm lại. Rơi càng nhanh hãm càng mạnh, nhưng đứng yên thì không có lực hãm nào. Phanh điện từ của tàu và thang máy dựa vào đó.',
    ],
    formulas: [['Φ = B·S·cosα', 'Φ (Wb), B (T), S (m²)'], ['e = −N·ΔΦ/Δt', 'N: số vòng dây; dấu trừ thể hiện định luật Lenz']],
    lab: {
      name: 'Nam châm rơi chậm', tools: 'Ống đồng hoặc ống nhôm dài 50 cm, ống nhựa cùng cỡ, viên nam châm mạnh, viên bi sắt cùng cỡ.',
      steps: ['Thả bi sắt qua ống đồng, bấm giờ.', 'Thả nam châm qua ống nhựa, bấm giờ.', 'Thả nam châm qua ống đồng, bấm giờ.', 'Giải thích vì sao chỉ lần cuối rơi rất chậm dù đồng không hút nam châm.'],
    },
    check: [
      ['Khung 100 vòng, từ thông qua mỗi vòng giảm từ 0,02 Wb về 0 trong 0,1 s. Suất điện động là bao nhiêu?', '|e| = 100 × 0,02 / 0,1 = 20 V.'],
      ['Phanh điện từ có giữ được thang máy đứng yên một chỗ không?', 'Không. Đứng yên thì từ thông không đổi nên không còn lực hãm, phải có thêm phanh cơ.'],
    ],
    rlc: 'Đây là tính ì của cuộn dây L: dòng điện muốn đổi thì cuộn dây chống lại. Nhờ vậy năng lượng trong mạch LC không dừng ngay mà dao động.',
    inGame: 'Khoang tàu là nam châm rơi trong giếng có các vòng đồng. Phanh chỉ ăn khi đang rơi nhanh, nên phải canh mà hãm.',
  },
  'tram-bien-ap': {
    goals: [
      'Giải thích được nguyên tắc hoạt động của máy biến áp dựa trên cảm ứng điện từ.',
      'Dùng được tỉ số vòng dây để tính điện áp ra.',
      'Giải thích được vì sao phải tăng điện áp khi truyền tải điện đi xa.',
      'Kể được một số ứng dụng khác của cảm ứng điện từ như bếp từ, sạc không dây, đàn ghi ta điện.',
    ],
    content: [
      'Máy biến áp gồm hai cuộn dây quấn trên chung một lõi thép. Dòng xoay chiều ở cuộn này tạo từ thông biến thiên qua cuộn kia.',
      'Cuộn thứ cấp nhiều vòng hơn thì tăng áp, ít vòng hơn thì hạ áp.',
      'Điện áp tăng bao nhiêu lần thì dòng điện giảm bấy nhiêu lần (nếu bỏ qua hao phí).',
      'Hao phí trên đường dây là I²R. Tăng áp 10 lần thì hao phí giảm 100 lần. Máy biến áp không chạy được với dòng một chiều.',
    ],
    formulas: [['U₂/U₁ = N₂/N₁', 'N: số vòng dây mỗi cuộn'], ['P hao phí = P²·R / U²', 'U: điện áp truyền tải, R: điện trở đường dây']],
    lab: {
      name: 'Máy biến áp tháo rời', tools: 'Bộ máy biến áp trường học (cuộn 200, 400, 800 vòng), nguồn xoay chiều 6 V, vôn kế xoay chiều.',
      steps: ['Lắp cuộn 200 vòng làm sơ cấp, 400 vòng làm thứ cấp.', 'Nối nguồn 6 V xoay chiều, đo điện áp hai cuộn.', 'Đổi cuộn thứ cấp 800 vòng rồi 200 vòng, đo lại.', 'Lập bảng so sánh U₂/U₁ với N₂/N₁. Chỉ dùng nguồn an toàn, không cắm vào điện lưới.'],
    },
    check: [
      ['Cuộn sơ cấp 1000 vòng nối 220 V, thứ cấp 50 vòng. Điện áp ra là bao nhiêu?', '220 × 50 / 1000 = 11 V.'],
      ['Nối máy biến áp vào pin một chiều thì cuộn thứ cấp có điện áp ổn định không?', 'Không, vì từ thông không đổi nên không có cảm ứng.'],
    ],
    rlc: 'Máy biến áp là hai cuộn cảm L dùng chung từ trường. Sạc không dây còn thêm tụ C để hai bên cộng hưởng.',
    inGame: 'Đường điện tới với điện áp đủ kiểu, bạn chỉnh số vòng dây cho ra đúng mức mỗi nhà cần. Tăng áp trước khi đi xa thì ít hao.',
  },
  'do-song': {
    goals: [
      'Nêu được sóng điện từ là điện từ trường lan truyền trong không gian, truyền được cả trong chân không.',
      'Mô tả được mô hình sóng điện từ: E và B vuông góc nhau, cùng vuông góc với phương truyền, biến thiên cùng pha.',
      'Kể được các loại bức xạ trong thang sóng điện từ theo bước sóng.',
      'Giải thích được cách máy thu chọn một đài nhờ mạch LC cộng hưởng.',
    ],
    content: [
      'Điện trường biến thiên sinh ra từ trường, từ trường biến thiên sinh ra điện trường. Cứ thế lan đi thành sóng điện từ.',
      'Trong chân không, sóng điện từ đi với tốc độ ánh sáng, c = 3·10⁸ m/s.',
      'Từ bước sóng dài tới ngắn: sóng vô tuyến, sóng vi ba, hồng ngoại, ánh sáng nhìn thấy, tử ngoại, tia X, tia gamma.',
      'Ăng-ten nhận mọi đài cùng lúc. Vặn tụ C cho mạch LC cộng hưởng đúng tần số một đài thì chỉ đài đó nghe rõ.',
    ],
    formulas: [['λ = c/f', 'c = 3·10⁸ m/s'], ['f = 1/(2π√(LC))', 'tần số mạch chọn sóng thu được']],
    lab: {
      name: 'Radio không pin', tools: 'Cuộn dây quấn trên ống giấy, tụ xoay, điốt tách sóng, tai nghe trở kháng cao, dây ăng-ten dài.',
      steps: ['Mắc cuộn dây song song với tụ xoay, nối ăng-ten và dây đất.', 'Nối điốt và tai nghe vào hai đầu mạch.', 'Vặn chậm tụ xoay, dừng lại khi nghe rõ nhất.', 'Đổi số vòng cuộn dây rồi dò lại: các đài dịch đi đâu? Không dựng ăng-ten khi trời dông.'],
    },
    check: [
      ['Đài phát 100 MHz có bước sóng bao nhiêu?', 'λ = 3·10⁸ / 10⁸ = 3 m.'],
      ['Tăng điện dung C thì mạch thu được sóng có tần số cao hơn hay thấp hơn?', 'Thấp hơn, vì f tỉ lệ nghịch với √C.'],
    ],
    rlc: 'Đây là ứng dụng nổi tiếng nhất của mạch RLC: chọn đúng một tần số giữa hàng trăm tần số.',
    inGame: 'Vặn tụ để bám theo tín hiệu đang trôi. Mạch nhọn (R nhỏ) nghe rất rõ nhưng dễ trượt, mạch tù thì dễ bám mà lẫn nhiễu.',
  },
  'lat-song': {
    goals: [
      'Nêu được dòng điện xoay chiều đổi chiều liên tục theo hàm sin hoặc cosin.',
      'Phân biệt được giá trị cực đại và giá trị hiệu dụng.',
      'Giải thích được vai trò của điốt trong chỉnh lưu nửa chu kì và cả chu kì.',
      'Giải thích được vì sao cần tụ điện để làm phẳng dòng điện sau chỉnh lưu.',
    ],
    content: [
      'Dòng xoay chiều dương nửa chu kì rồi âm nửa chu kì. Điện thoại, máy tính lại cần dòng một chiều.',
      'Điốt chỉ cho dòng đi một chiều. Một điốt giữ lại nửa sóng dương và bỏ nửa sóng âm.',
      'Cầu bốn điốt lật cả nửa âm lên thành dương, không bỏ phí nửa nào.',
      'Tụ điện nạp lúc sóng lên cao và nhả ra lúc sóng xuống thấp, nên điện áp ra đỡ nhấp nhô.',
    ],
    formulas: [['i = I₀·cos(ωt + φ)', 'I₀: giá trị cực đại'], ['I = I₀/√2, U = U₀/√2', 'giá trị hiệu dụng; mạng điện 220 V có U₀ ≈ 311 V']],
    lab: {
      name: 'Nhìn điốt làm việc', tools: 'Nguồn xoay chiều 6 V, 4 điốt, điện trở 1 kΩ, tụ 470 µF, dao động kí.',
      steps: ['Nối nguồn với điện trở, xem hình sin trên dao động kí.', 'Mắc thêm một điốt nối tiếp: nửa âm biến mất.', 'Lắp cầu bốn điốt: nửa âm được lật lên.', 'Mắc tụ song song với điện trở, chú ý đúng cực, xem đường nhấp nhô phẳng ra.'],
    },
    check: [
      ['Mạng điện 220 V có điện áp cực đại bao nhiêu?', '220 × √2 ≈ 311 V.'],
      ['Chỉnh lưu cả chu kì hơn nửa chu kì ở điểm nào?', 'Dùng được cả hai nửa sóng nên dòng ra lớn hơn và đỡ nhấp nhô hơn.'],
    ],
    rlc: 'Nguồn nuôi mạch RLC trong bài thực hành chính là dòng xoay chiều này. Tụ C san phẳng điện áp cũng là một cách dùng khác của mảnh ghép C.',
    inGame: 'Sóng tới lúc dương lúc âm. Bạn lật nửa âm lên đúng lúc để sạc pin, bấm nhầm thì dòng chạy ngược.',
  },
  'bong-ban-lc': {
    goals: [
      'Mô tả được dao động điện từ trong mạch LC: năng lượng chuyển qua lại giữa tụ và cuộn dây.',
      'Viết được công thức tần số riêng của mạch LC.',
      'Giải thích được vai trò của R làm dao động tắt dần, và cách bù năng lượng để duy trì.',
    ],
    content: [
      'Tụ đã nạp phóng điện qua cuộn dây. Cuộn dây "ì" nên dòng không dừng ngay mà nạp ngược cho tụ, rồi cứ thế lặp lại.',
      'Khi tụ đầy thì dòng bằng 0, năng lượng nằm hết ở điện trường. Khi tụ rỗng thì dòng lớn nhất, năng lượng nằm hết ở từ trường.',
      'L hoặc C càng lớn thì dao động càng chậm.',
      'Dây luôn có điện trở nên biên độ giảm dần. Bơm thêm năng lượng đúng nhịp thì dao động được duy trì, như người đẩy đu.',
    ],
    formulas: [['T = 2π√(LC)', 'chu kì riêng'], ['f₀ = 1/(2π√(LC))', 'tần số riêng'], ['W = ½CU² + ½LI²', 'tổng năng lượng, giảm dần do R']],
    lab: {
      name: 'Nghe mạch LC tắt dần', tools: 'Tụ 100 µF, cuộn dây có lõi sắt, nguồn 9 V, công tắc hai ngả, dao động kí hoặc loa.',
      steps: ['Nạp tụ từ nguồn.', 'Gạt công tắc để tụ phóng qua cuộn dây.', 'Xem trên dao động kí: hình sin nhỏ dần.', 'Mắc thêm điện trở nối tiếp rồi làm lại, so sánh tốc độ tắt.'],
    },
    check: [
      ['Tăng C lên 4 lần thì chu kì đổi thế nào?', 'Tăng 2 lần.'],
      ['Lúc tụ vừa phóng hết điện, dòng điện trong mạch thế nào?', 'Lớn nhất.'],
    ],
    rlc: 'Đây là trái tim của mạch RLC: L và C ném năng lượng cho nhau, R lấy bớt mỗi lượt.',
    inGame: 'Quả bóng năng lượng bay qua lại giữa tụ và cuộn dây. Đánh đúng lúc nó chạm bản thì được bơm thêm, đánh trượt là R nuốt mất.',
  },
  'trom-lissajous': {
    goals: [
      'Dùng được phương pháp tổng hợp hai dao động vuông góc cùng tần số để đo Rx, Cx, Lx bằng dao động kí.',
      'Nhận ra được độ lệch pha từ hình trên màn: đoạn thẳng, hình tròn hay hình bầu dục.',
      'Tính được C và L khi biết R₀ và tần số f.',
    ],
    content: [
      'Đặt điện áp trên R₀ vào kênh X, điện áp trên linh kiện chưa biết vào kênh Y, để dao động kí ở chế độ X–Y.',
      'Điện trở: hai điện áp cùng pha nên hình là đoạn thẳng. Nghiêng đúng 45° khi Rx = R₀.',
      'Tụ hoặc cuộn dây: hai điện áp lệch nhau 90° nên hình là bầu dục. Thành hình tròn khi trở kháng bằng R₀.',
      'Hai kênh phải để cùng thang đo (VOLTS/DIV) thì mới so sánh được.',
    ],
    formulas: [['Rx = R₀', 'khi đường sáng nghiêng 45°'], ['Cx = 1/(2πf·R₀)', 'khi hình tròn, linh kiện là tụ'], ['Lx = R₀/(2πf)', 'khi hình tròn, linh kiện là cuộn dây']],
    lab: {
      name: 'Đo Rx, Cx, Lx', tools: 'Dao động kí hai kênh, máy phát tần số, hộp điện trở R₀, linh kiện Rx, Cx, Lx.',
      steps: ['Mắc Rx nối tiếp với R₀, đưa hai điện áp vào hai kênh, chọn chế độ X–Y.', 'Vặn R₀ tới khi đường sáng nghiêng 45°, đọc Rx.', 'Thay bằng Cx, vặn R₀ tới khi có hình tròn, ghi R₀ và f rồi tính Cx.', 'Thay bằng Lx, làm tương tự. Lặp lại ở ba tần số để tính sai số.'],
    },
    check: [
      ['f = 1000 Hz, hình tròn khi R₀ = 159 Ω, linh kiện là tụ. Tính C.', 'C = 1/(2π × 1000 × 159) ≈ 1 µF.'],
      ['Hình bầu dục dẹt theo phương ngang nghĩa là gì?', 'Điện áp trên R₀ lớn hơn điện áp trên linh kiện, tức R₀ lớn hơn trở kháng cần đo. Phải giảm R₀.'],
    ],
    rlc: 'Đo xong ba thí nghiệm này là biết đủ R, L, C để tính trước tần số cộng hưởng ở thí nghiệm sau.',
    inGame: 'Mỗi ổ khoá là một linh kiện bí ẩn. Vặn núm tới khi hình tròn hoặc vạch 45° là mở được.',
  },
  'cong-huong': {
    goals: [
      'Khảo sát được dao động điện từ cưỡng bức trong mạch RLC.',
      'Xác định được tần số cộng hưởng của mạch RLC nối tiếp và mạch LC song song.',
      'Giải thích được ảnh hưởng của R lên độ nhọn của đỉnh cộng hưởng.',
    ],
    content: [
      'Nguồn xoay chiều ép mạch dao động theo tần số của nguồn. Đó là dao động cưỡng bức.',
      'RLC nối tiếp: khi tần số nguồn bằng tần số riêng, tổng trở nhỏ nhất nên dòng điện lớn nhất.',
      'LC song song: ngược lại, ở tần số cộng hưởng dòng mạch chính nhỏ nhất. Vì thế nó dùng để chặn đúng một tần số.',
      'R càng nhỏ thì đỉnh cộng hưởng càng cao và nhọn, mạch càng kén tần số.',
    ],
    formulas: [['f₀ = 1/(2π√(LC))', 'tần số cộng hưởng'], ['Z = √(R² + (ωL − 1/(ωC))²)', 'tổng trở mạch nối tiếp, nhỏ nhất bằng R khi cộng hưởng']],
    lab: {
      name: 'Tìm tần số cộng hưởng', tools: 'Máy phát tần số, dao động kí, R, L, C, dây nối.',
      steps: ['Mắc RLC nối tiếp, nối dao động kí để xem điện áp trên R (tỉ lệ với dòng điện).', 'Giữ biên độ nguồn, tăng dần tần số và ghi biên độ ở từng giá trị.', 'Vẽ đồ thị biên độ theo tần số, đọc tần số ở đỉnh.', 'Mắc lại thành LC song song, tìm tần số cho dòng nhỏ nhất. So cả hai với f₀ tính được.'],
    },
    check: [
      ['L = 0,1 H, C = 1 µF. Tần số cộng hưởng khoảng bao nhiêu?', 'f₀ = 1/(2π√(10⁻⁷)) ≈ 503 Hz.'],
      ['Tăng R thì tần số cộng hưởng của mạch nối tiếp có đổi không?', 'Không đổi, chỉ có đỉnh thấp và tù đi.'],
    ],
    rlc: 'Đích đến của cả chuỗi bài: R, L, C ráp lại và tự chọn ra tần số của mình.',
    inGame: 'Phát đúng tần số riêng thì pha lê rung mạnh dần tới vỡ. Bẫy LC song song chặn đúng tần số sóng địch. Pha lê vàng có tần số riêng trôi dần, giống mạch có tụ xoay đang bị vặn. Tháp phát ra mọi hướng là phần thưởng của trò chơi.',
  },
  'giu-nhip': {
    goals: [
      'Mô tả được cấu tạo máy phát điện xoay chiều: phần tạo từ trường và cuộn dây, một phần đứng yên, một phần quay.',
      'Tính được tần số từ tốc độ quay và số cặp cực.',
      'Giải thích được vì sao công suất phát phải luôn bằng công suất tiêu thụ.',
    ],
    content: [
      'Rôto là nam châm quay làm từ thông qua các cuộn dây biến thiên đều, sinh ra suất điện động xoay chiều.',
      'Tần số f = n·p, với n là số vòng mỗi giây, p là số cặp cực. Rôto một cặp cực phải quay 50 vòng mỗi giây để có 50 Hz.',
      'Khi tải tăng, dòng trong cuộn dây tạo lực từ hãm rôto lại. Muốn giữ tốc độ thì phải đẩy thêm hơi nước hoặc nước.',
      'Điện lưới gần như không trữ được nên người điều độ phải dự báo và điều chỉnh từng phút.',
    ],
    formulas: [['f = n·p', 'n: vòng/giây, p: số cặp cực'], ['e = NBSω·sin(ωt + φ)', 'suất điện động của khung dây quay']],
    lab: {
      name: 'Đèn càng sáng càng nặng tay', tools: 'Máy phát điện quay tay của phòng thí nghiệm, ba bóng đèn nhỏ, công tắc.',
      steps: ['Quay máy đều tay khi chưa nối đèn, cảm nhận lực.', 'Bật lần lượt một, hai, ba bóng mắc song song.', 'Giữ nguyên tốc độ quay, xem tay phải dùng lực thế nào.', 'Thử giữ nguyên lực tay, xem tốc độ quay đổi ra sao.'],
    },
    check: [
      ['Rôto có 4 cặp cực, muốn phát 50 Hz thì quay bao nhiêu vòng mỗi phút?', '50 : 4 = 12,5 vòng/giây, tức 750 vòng/phút.'],
      ['Cả thành phố đột ngột bật điều hoà, tần số lưới tăng hay giảm?', 'Giảm, cho tới khi các nhà máy phát thêm.'],
    ],
    rlc: 'Máy phát là nguồn cưỡng bức cho mạch RLC. Tần số lệch khỏi 50 Hz thì cảm kháng, dung kháng và điểm cộng hưởng của thiết bị đều lệch theo.',
    inGame: 'Kim tần số lên khi phát thừa, xuống khi phát thiếu, đúng như rôto thật. Đường dự báo giúp bạn đẩy nhà máy chậm đi trước. Lưới điện thật cũng phải bù ngay khi một nhà máy hỏng. Nốt vàng, nước thưởng và việc cần gạt tự bám đường tải là thêm vào cho dễ chơi.',
  },
  'vuot-ai': {
    goals: [
      'Nêu được cuộn cảm cản dòng xoay chiều nhiều hơn khi tần số tăng, tụ điện thì ngược lại.',
      'Giải thích được vì sao LC nối tiếp chỉ cho một dải tần số đi qua, LC song song chặn dải đó.',
      'Kể được ứng dụng: chia loa trầm loa bổng, lọc nhiễu, chọn đài.',
    ],
    content: [
      'Cảm kháng Z_L = 2πfL: f lớn thì Z_L lớn, nên L cho tần số thấp đi qua.',
      'Dung kháng Z_C = 1/(2πfC): f lớn thì Z_C nhỏ, nên C cho tần số cao đi qua.',
      'LC nối tiếp: tại f₀ hai trở kháng triệt tiêu nhau, dòng lớn nhất.',
      'LC song song: tại f₀ hai dòng ngược pha triệt tiêu ở mạch ngoài, dòng nhỏ nhất.',
    ],
    formulas: [['Z_L = 2πfL', 'cảm kháng (Ω)'], ['Z_C = 1/(2πfC)', 'dung kháng (Ω)'], ['f₀ = 1/(2π√(LC))', 'tần số cộng hưởng']],
    lab: {
      name: 'Nghe thử bộ lọc', tools: 'Loa nhỏ 8 Ω, điện thoại phát nhạc qua mạch khuếch đại, tụ 10 μF không phân cực, cuộn dây 1 mH.',
      steps: ['Phát một bài có cả trống lẫn chuông.', 'Mắc tụ nối tiếp với loa, nghe xem tiếng nào mất.', 'Thay tụ bằng cuộn dây, nghe lại.', 'Ghi lại linh kiện nào hợp với loa bổng, linh kiện nào hợp với loa trầm.'],
    },
    check: [
      ['Muốn loa trầm chỉ nhận tiếng trầm thì mắc nối tiếp với nó linh kiện gì?', 'Cuộn dây, vì cuộn dây chặn tần số cao.'],
      ['Dòng một chiều (f = 0) có qua được tụ điện không?', 'Không, vì Z_C lớn vô cùng.'],
    ],
    rlc: 'Đây chính là phần cốt lõi của mạch RLC: khe hẹp của LC nối tiếp trong game là đỉnh nhọn trên đồ thị cộng hưởng.',
    inGame: 'Độ cao của bạn là tần số. L chặn phía trên, C chặn phía dưới, LC nối tiếp chừa một khe, LC song song chặn khúc giữa.',
  },
  'bai-vecto': {
    goals: [
      'Vẽ được giản đồ vectơ của mạch RLC nối tiếp.',
      'Tính được điện áp hai đầu mạch từ điện áp trên từng linh kiện.',
      'Nêu được điều kiện cộng hưởng: U_L = U_C.',
    ],
    content: [
      'Cùng một dòng điện chạy qua, nhưng điện áp trên L sớm pha 90°, trên C trễ pha 90° so với điện áp trên R.',
      'Vì lệch pha nên không cộng số thường mà cộng như mũi tên: R nằm ngang, L chỉ lên, C chỉ xuống.',
      'L và C ngược chiều nên trừ nhau. Khi bằng nhau thì chỉ còn R: mạch cộng hưởng, dòng lớn nhất.',
      'Vôn kế đo hai đầu L hoặc C có thể chỉ số lớn hơn cả điện áp nguồn.',
    ],
    formulas: [['U² = U_R² + (U_L − U_C)²', 'cộng vectơ điện áp'], ['Z = √(R² + (Z_L − Z_C)²)', 'tổng trở'], ['tanφ = (Z_L − Z_C)/R', 'độ lệch pha']],
    lab: {
      name: 'Tổng không bằng tổng', tools: 'Nguồn xoay chiều 6 V, điện trở 100 Ω, cuộn dây, tụ 10 μF, vôn kế xoay chiều.',
      steps: ['Mắc R, L, C nối tiếp vào nguồn 6 V xoay chiều.', 'Đo điện áp trên từng linh kiện và hai đầu mạch.', 'Cộng ba số thường, so với điện áp hai đầu mạch.', 'Vẽ ba mũi tên đúng tỉ lệ, đo độ dài mũi tên tổng. Chỉ dùng nguồn an toàn dưới 12 V.'],
    },
    check: [
      ['U_R = 30 V, U_L = 60 V, U_C = 20 V. Điện áp hai đầu mạch là bao nhiêu?', '√(30² + 40²) = 50 V.'],
      ['Khi nào điện áp hai đầu mạch bằng đúng U_R?', 'Khi U_L = U_C, tức là cộng hưởng.'],
    ],
    rlc: 'Bài này chính là mạch RLC nối tiếp. Lá Tần số cao làm L dài ra và C ngắn lại, đúng như khi vặn máy phát tần.',
    inGame: 'Đánh bài là cộng mũi tên. Muốn điểm cao thì hoặc xếp thẳng hàng, hoặc khéo cho L và C triệt tiêu.',
  },
  'bay-nhieu': {
    goals: [
      'Nêu được vai trò của từng linh kiện trong mạch dao động: C tích năng lượng điện, L tích năng lượng từ, R tiêu hao.',
      'Viết được công thức chu kì dao động riêng của mạch LC.',
      'Dự đoán được chu kì đổi thế nào khi tăng L hoặc C.',
    ],
    content: [
      'Tụ điện nạp đầy rồi phóng rất nhanh, như đèn flash.',
      'Cuộn dây chống lại sự thay đổi của dòng điện, giống vật nặng khó dừng lại.',
      'Điện trở biến năng lượng điện thành nhiệt nên làm dao động tắt dần.',
      'Ghép L với C, năng lượng chạy qua chạy lại giữa hai bên với chu kì riêng.',
    ],
    formulas: [['T = 2π√(LC)', 'L tính bằng henry, C tính bằng fara'], ['W = ½CU² + ½LI²', 'năng lượng điện từ của mạch']],
    lab: {
      name: 'Đổi tụ, xem chu kì', tools: 'Bộ thí nghiệm mạch dao động: cuộn dây, vài tụ khác nhau, khoá K, nguồn, dao động kí hoặc cảm biến điện áp.',
      steps: ['Nạp tụ rồi đóng khoá sang cuộn dây, ghi đồ thị u(t).', 'Đo chu kì giữa hai đỉnh liên tiếp.', 'Thay tụ có điện dung gấp bốn, đo lại.', 'So sánh: chu kì phải dài gấp đôi.'],
    },
    check: [
      ['Tăng C lên 4 lần, L giữ nguyên, chu kì đổi thế nào?', 'Tăng gấp đôi, vì T tỉ lệ với √C.'],
      ['Mạch thật chỉ có L và C, sao dao động vẫn tắt?', 'Vì dây dẫn và cuộn dây luôn có điện trở, năng lượng thành nhiệt dần.'],
    ],
    rlc: 'Đây là bảng phân vai của cả mạch RLC, gói gọn trong ba vũ khí.',
    inGame: 'R là vùng nóng, C là tia phóng, L là vòng dây quay. Có đủ L và C thì đồng hồ góc phải bắt đầu dao động và phát sóng. Tụ sét, nhiễu vàng, tường nhiễu và vòng vây là luật chơi, không phải hiện tượng thật.',
  },
  'co-nam-cham': {
    goals: [
      'Nêu được từ trường là dạng vật chất tồn tại quanh nam châm và dòng điện, tác dụng lực từ lên vật có từ tính.',
      'Phát biểu được: hai cực cùng tên đẩy nhau, khác tên hút nhau.',
      'Vẽ được đường sức từ quanh nam châm thẳng và xác định chiều của nó.',
    ],
    content: [
      'Quanh nam châm và quanh dây dẫn có dòng điện đều có từ trường.',
      'Đường sức từ là đường cong kín. Bên ngoài nam châm, nó đi ra từ cực Bắc và đi vào cực Nam.',
      'Chỗ đường sức dày thì từ trường mạnh, chỗ thưa thì yếu.',
      'Đổi chiều dòng điện trong nam châm điện thì hai cực đổi chỗ cho nhau, lực hút thành lực đẩy.',
    ],
    lab: {
      name: 'Vẽ từ phổ', tools: 'Hai nam châm thẳng, mạt sắt, tấm bìa cứng, kim la bàn nhỏ.',
      steps: ['Đặt bìa lên một nam châm, rắc mạt sắt rồi gõ nhẹ.', 'Vẽ lại các đường mạt sắt, dùng la bàn để đánh dấu chiều.', 'Làm lại với hai cực khác tên đặt gần nhau, rồi hai cực cùng tên.', 'So sánh hai hình: chỗ nào đường sức nối liền, chỗ nào rẽ ra?'],
    },
    check: [
      ['Bẻ đôi một nam châm thẳng thì được một cực Bắc và một cực Nam rời nhau phải không?', 'Không. Mỗi nửa lại là một nam châm đủ hai cực.'],
      ['Xe cực N bắn vào robot cực S đứng bên phải thì robot đi về đâu?', 'Sang trái, về phía xe, vì khác cực thì hút.'],
    ],
    rlc: 'Từ trường là nơi cuộn dây L cất năng lượng. Trong mạch LC, từ trường của cuộn dây dâng lên rồi rút đi trong mỗi chu kì.',
    inGame: 'Cùng cực thì xô robot ra xa xe, khác cực thì kéo lại gần. Game chia thành từng ô cho dễ tính, còn lực từ thật yếu dần rất nhanh theo khoảng cách.',
  },
  'danh-lua': {
    goals: [
      'Nêu được: từ thông qua mạch biến thiên thì trong mạch xuất hiện suất điện động cảm ứng.',
      'Giải thích được hiện tượng tự cảm khi đóng và ngắt mạch có cuộn dây.',
      'Vận dụng định luật Faraday để hiểu vì sao ngắt mạch càng nhanh thì điện áp càng lớn.',
    ],
    content: [
      'Suất điện động cảm ứng có độ lớn bằng tốc độ biến thiên của từ thông.',
      'Đóng mạch có cuộn dây, từ thông của chính cuộn dây tăng nên sinh ra suất điện động chống lại, vì vậy dòng lên từ từ.',
      'Ngắt mạch, dòng và từ thông về 0 trong thoáng chốc, nên suất điện động rất lớn.',
      'Bộ đánh lửa xe máy có thêm cuộn thứ cấp nhiều vòng để nâng điện áp lên hàng chục nghìn vôn.',
      'Hiện tượng tự cảm là phần mở rộng, sách giáo khoa Vật lí 12 mới chỉ nói về cảm ứng điện từ nói chung.',
    ],
    formulas: [['|e| = |ΔΦ/Δt|', 'suất điện động cảm ứng (V), nhân N nếu có N vòng'], ['|e| = L·|Δi/Δt|', 'suất điện động tự cảm (V)'], ['i = (U/R)·(1 − e^(−t·R/L))', 'dòng tăng dần sau khi đóng mạch']],
    lab: {
      name: 'Đèn loé khi ngắt điện', tools: 'Cuộn dây nhiều vòng có lõi sắt, pin 6 V, công tắc, bóng đèn neon nhỏ hoặc hai LED mắc ngược chiều có điện trở bảo vệ.',
      steps: ['Mắc đèn song song với cuộn dây, nối vào pin qua công tắc.', 'Đóng công tắc, chờ vài giây.', 'Ngắt công tắc và quan sát đèn loé sáng.', 'Rút lõi sắt ra rồi làm lại, so sánh độ sáng. Không chạm tay vào hai đầu cuộn dây lúc ngắt mạch.'],
    },
    check: [
      ['Cuộn dây có L = 10 mH, dòng 5 A bị ngắt trong 0,1 ms thì điện áp tự cảm là bao nhiêu?', 'e = 0,01 × 5 / 0,0001 = 500 V.'],
      ['Vì sao động cơ quay càng nhanh thì tia lửa càng dễ yếu?', 'Vì mỗi vòng ngắn hơn nên dòng chưa kịp lên đủ lớn đã phải ngắt.'],
    ],
    rlc: 'Đây chính là nhân vật L của mạch RLC. L chống lại mọi thay đổi của dòng điện, nên khi ghép với C thì dòng cứ trôi quá đà và sinh ra dao động.',
    inGame: 'Đường cong trên bảng tối là i(t) với hằng số L/R. Chọn món "Cuộn dây nhanh" là giảm L, đường cong dựng đứng hơn.',
  },
  'phu-song': {
    goals: [
      'Nêu được sóng điện từ là điện từ trường lan truyền trong không gian, truyền được cả trong chân không.',
      'Nêu được sóng điện từ mang năng lượng, càng xa nguồn càng yếu.',
      'Giải thích được vì sao các đài gần nhau phải phát ở tần số khác nhau.',
    ],
    content: [
      'Điện trường biến thiên sinh ra từ trường, từ trường biến thiên lại sinh ra điện trường. Cứ thế lan đi thành sóng.',
      'Trong chân không, sóng điện từ đi với tốc độ khoảng 300 000 km/s.',
      'Năng lượng toả ra mọi phía nên cường độ giảm nhanh theo khoảng cách. Vì vậy mỗi trạm chỉ phủ một vùng.',
      'Hai trạm cùng tần số chồng lên nhau thì máy thu không tách được, nghe rè. Mạng di động chia vùng thành ô và dùng lại tần số ở những ô xa nhau.',
    ],
    formulas: [['λ = c/f', 'bước sóng (m), c = 3·10⁸ m/s'], ['f₀ = 1/(2π√(LC))', 'tần số mà máy thu chọn được']],
    lab: {
      name: 'Bản đồ sóng trong nhà', tools: 'Điện thoại có phần mềm đo mức sóng wifi (dBm), sơ đồ nhà, bút màu, một tấm giấy bạc.',
      steps: ['Vẽ sơ đồ nhà, đánh dấu chỗ đặt bộ phát wifi.', 'Đo mức sóng ở ít nhất 10 vị trí rồi tô màu.', 'Bọc điện thoại bằng giấy bạc, đo lại.', 'Trả lời: khoảng cách, tường và kim loại, thứ nào làm yếu sóng nhiều nhất?'],
    },
    check: [
      ['Đài phát ở 100 MHz thì bước sóng là bao nhiêu?', 'λ = 3·10⁸ / 10⁸ = 3 m.'],
      ['Ba trạm đôi một chồng lên nhau thì cần ít nhất mấy tần số?', 'Ba tần số.'],
    ],
    rlc: 'Trạm phát dùng mạch LC để tạo dao động đúng tần số, máy thu dùng mạch LC để cộng hưởng với tần số đó. Đổi kênh là chỉnh C.',
    inGame: 'Vòng tròn là nơi sóng còn đủ mạnh. Mỗi nhà bắt trạm gần nhất, có thêm trạm cùng kênh phủ tới là bị nhiễu. Sóng thật không tắt đột ngột ở mép như vậy.',
  },
  'nam-giay': {
    goals: [
      'Đọc được chu kì, biên độ của tín hiệu trên màn hình dao động kí.',
      'Nhận ra kí hiệu của điện trở, tụ điện, cuộn dây, bóng đèn, nguồn điện.',
      'Tìm được tần số cộng hưởng bằng cách đổi tần số và nhìn biên độ.',
    ],
    content: [
      'Trục ngang màn hình dao động kí là thời gian, trục dọc là điện áp.',
      'Đếm số ô của một chu kì rồi nhân với thời gian mỗi ô thì ra chu kì T.',
      'Đổi tần số máy phát từ từ: khi trùng tần số riêng của mạch thì biên độ vọt lên, đó là cộng hưởng.',
      'Tín hiệu đo thật luôn lẫn nhiễu, nên cần chỉnh đồng bộ và lấy trung bình trước khi đọc số.',
    ],
    formulas: [['T = số ô × thời gian mỗi ô', 'đọc chu kì trên màn hình'], ['f = 1/T', 'tần số'], ['f₀ = 1/(2π√(LC))', 'tần số cộng hưởng']],
    lab: {
      name: 'Khởi động với dao động kí', tools: 'Dao động kí, máy phát tần số, một mạch RLC lắp sẵn, dây đo.',
      steps: ['Nối máy phát vào kênh 1, chỉnh cho hình đứng yên trên màn.', 'Đếm số chu kì hiện ra, tính tần số rồi so với số trên máy phát.', 'Nối kênh 2 vào hai đầu điện trở của mạch RLC.', 'Quét tần số từ thấp lên cao, ghi lại chỗ hình ở kênh 2 cao nhất.'],
    },
    check: [
      ['Một chu kì dài 5 ô, mỗi ô 0,2 ms. Tần số bằng bao nhiêu?', 'T = 1 ms nên f = 1000 Hz.'],
      ['Đi qua chỗ cộng hưởng rồi tăng tần số tiếp thì biên độ thế nào?', 'Giảm xuống.'],
    ],
    rlc: 'Đây là bài khởi động cho cả phần thực hành: những thao tác lặp lại trong mọi thí nghiệm về mạch RLC.',
    inGame: 'Đường cộng hưởng dùng đúng dạng đường cong thật. Vạch đồng hồ, thời gian và tốc độ đã được đơn giản đi để chơi trong vài giây.',
  },
  'do-kim-loai': {
    goals: [
      'Viết được công thức chu kì và tần số dao động riêng của mạch LC.',
      'Giải thích được vì sao kim loại lại gần cuộn dây thì tần số dao động thay đổi.',
      'Nêu được cách máy dò phân biệt sắt với kim loại không nhiễm từ.',
    ],
    content: [
      'Tụ C phóng điện qua cuộn dây L tạo ra dao động có tần số riêng f = 1/(2π√(LC)).',
      'Cuộn dây của máy dò chính là L. Cái gì làm thay đổi từ trường quanh nó thì làm thay đổi L.',
      'Sắt bị từ hoá, làm từ trường mạnh lên, L tăng nên f giảm.',
      'Vàng, bạc, đồng, nhôm không bị từ hoá, nhưng từ trường biến thiên sinh ra dòng điện cảm ứng trong chúng. Dòng này chống lại từ trường ban đầu nên L giảm, f tăng.',
      'Tần số lệch rất ít nên máy so nó với một mạch chuẩn, rồi phát ra tiếng có tần số bằng độ lệch đó.',
    ],
    formulas: [['T = 2π√(LC)', 'chu kì dao động riêng'], ['f = 1 / (2π√(LC))', 'tần số riêng'], ['L giảm 1% thì f tăng khoảng 0,5%', 'vì f tỉ lệ nghịch với căn bậc hai của L']],
    lab: {
      name: 'Máy dò kim loại bằng mạch LC', tools: 'Cuộn dây, tụ điện, máy phát tần số và dao động kí của phòng thực hành, lõi sắt, thanh nhôm hoặc đồng.',
      steps: ['Lắp mạch LC, tìm tần số cộng hưởng khi không có kim loại, ghi lại f₀.', 'Đưa lõi sắt vào gần cuộn dây, tìm lại tần số cộng hưởng.', 'Thay sắt bằng thanh nhôm hoặc đồng, tìm lại lần nữa.', 'So sánh ba giá trị. Tính L trong từng trường hợp từ f và C đã biết.'],
    },
    check: [
      ['Mạch có L = 1 mH, C = 10 nF. Tần số riêng là bao nhiêu?', '√(LC) = √(10⁻¹¹) ≈ 3,16·10⁻⁶ s, nên f ≈ 50 kHz.'],
      ['Đưa một vật lại gần, tần số giảm. Vật đó có thể là gì?', 'Sắt hoặc thép, vì chúng làm L tăng.'],
    ],
    rlc: 'Đây là một ứng dụng trực tiếp của mạch dao động LC: đo tần số để biết L thay đổi ra sao.',
    inGame: 'Chiều lệch của tần số theo loại kim loại là đúng thật. Máy thật còn phải lọc nhiễu của đất và nước mặn. Độ lệch trong game được phóng đại để nghe cho rõ.',
  },
  'day-chuyen': {
    goals: [
      'Nêu được phản ứng hạt nhân bảo toàn số khối và điện tích.',
      'Mô tả được phản ứng phân hạch và phản ứng dây chuyền.',
      'Nêu được ý nghĩa của hệ số k và vai trò của việc điều khiển phản ứng.',
    ],
    content: [
      'Trong phản ứng hạt nhân, tổng số khối và tổng điện tích trước và sau bằng nhau.',
      'Phân hạch: hạt nhân nặng như U-235 hấp thụ neutron chậm rồi vỡ thành hai hạt nhân nhẹ hơn, kèm theo vài neutron và khoảng 200 MeV.',
      'Neutron sinh ra lại làm vỡ hạt nhân khác, tạo thành phản ứng dây chuyền.',
      'k là số neutron trung bình còn lại sau mỗi phân hạch gây được phân hạch mới. k < 1 thì tắt dần, k ≥ 1 thì tự duy trì.',
      'Lượng chất phân hạch ít quá thì neutron bay hết ra ngoài. Khối lượng vừa đủ để k = 1 gọi là khối lượng tới hạn.',
      'Lò phản ứng dùng các thanh hấp thụ neutron để giữ k = 1.',
    ],
    formulas: [['E = m·c²', 'liên hệ giữa khối lượng và năng lượng'], ['n + ²³⁵U → ⁹⁵Y + ¹³⁸I + 3n', 'một kiểu phân hạch của U-235']],
    lab: {
      name: 'Dây chuyền domino', tools: 'Khoảng 40 quân domino, thước, điện thoại quay chậm.',
      steps: ['Xếp một hàng 10 quân, mỗi quân chỉ đổ trúng một quân. Đó là k = 1.', 'Xếp hình cây, mỗi quân đổ trúng hai quân. Đó là k = 2.', 'Quay phim, so sánh số quân đổ sau mỗi giây.', 'Rút bớt vài quân ở giữa cây. Việc đó giống thanh điều khiển ở chỗ nào?'],
    },
    check: [
      ['k = 2, thế hệ đầu có 1 phân hạch. Thế hệ thứ 11 có bao nhiêu phân hạch?', '2¹⁰ = 1024.'],
      ['Trong n + ²³⁵U → ⁹⁵Y + ¹³⁸I + 3n, số khối có được bảo toàn không?', 'Có: 1 + 235 = 236 và 95 + 138 + 3 = 236.'],
    ],
    rlc: 'Sách dùng đúng từ của bài dao động: k < 1 thì tắt dần, k ≥ 1 thì tự duy trì. Mạch RLC cũng vậy, bù đủ năng lượng thì dao động duy trì, bù thiếu thì tắt dần.',
    inGame: 'Mỗi hạt vỡ bắn ra hai hoặc ba neutron, gần với số trung bình khoảng 2,5 của U-235 ngoài đời. Hệ số k được đếm thật trong lúc nổ. Lò thật không dùng tay để gom hạt nhân lại: người ta sắp sẵn thanh nhiên liệu rồi điều chỉnh bằng thanh hấp thụ, và luôn giữ k = 1 chứ không để nổ.',
  },
};
