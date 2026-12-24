import type { Lesson } from './types';

/** Vật lí 12, Chuyên đề 12 và tài liệu Bài 4. */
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
    rlc: 'Nguồn nuôi mạch RLC trong Bài 4 chính là dòng xoay chiều này. Tụ C san phẳng điện áp cũng là một cách dùng khác của mảnh ghép C.',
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
      'Nhận ra được độ lệch pha từ hình trên màn: đoạn thẳng, hình tròn hay hình elip.',
      'Tính được C và L khi biết R₀ và tần số f.',
    ],
    content: [
      'Đặt điện áp trên R₀ vào kênh X, điện áp trên linh kiện chưa biết vào kênh Y, để dao động kí ở chế độ X–Y.',
      'Điện trở: hai điện áp cùng pha nên hình là đoạn thẳng. Nghiêng đúng 45° khi Rx = R₀.',
      'Tụ hoặc cuộn dây: hai điện áp lệch nhau 90° nên hình là elip. Thành hình tròn khi trở kháng bằng R₀.',
      'Hai kênh phải để cùng thang đo (VOLTS/DIV) thì mới so sánh được.',
    ],
    formulas: [['Rx = R₀', 'khi đường sáng nghiêng 45°'], ['Cx = 1/(2πf·R₀)', 'khi hình tròn, linh kiện là tụ'], ['Lx = R₀/(2πf)', 'khi hình tròn, linh kiện là cuộn dây']],
    lab: {
      name: 'Thí nghiệm 1–3, tài liệu Bài 4', tools: 'Dao động kí hai kênh, máy phát tần số, hộp điện trở R₀, linh kiện Rx, Cx, Lx.',
      steps: ['Mắc Rx nối tiếp với R₀, đưa hai điện áp vào hai kênh, chọn chế độ X–Y.', 'Vặn R₀ tới khi đường sáng nghiêng 45°, đọc Rx.', 'Thay bằng Cx, vặn R₀ tới khi có hình tròn, ghi R₀ và f rồi tính Cx.', 'Thay bằng Lx, làm tương tự. Lặp lại ở ba tần số để tính sai số.'],
    },
    check: [
      ['f = 1000 Hz, hình tròn khi R₀ = 159 Ω, linh kiện là tụ. Tính C.', 'C = 1/(2π × 1000 × 159) ≈ 1 µF.'],
      ['Hình là elip dẹt theo phương ngang nghĩa là gì?', 'Điện áp trên R₀ lớn hơn điện áp trên linh kiện, tức R₀ lớn hơn trở kháng cần đo. Phải giảm R₀.'],
    ],
    rlc: 'Đo xong ba thí nghiệm này là biết đủ R, L, C để tính trước tần số cộng hưởng ở thí nghiệm 4.',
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
      name: 'Thí nghiệm 4, tài liệu Bài 4', tools: 'Máy phát tần số, dao động kí, R, L, C, dây nối.',
      steps: ['Mắc RLC nối tiếp, nối dao động kí để xem điện áp trên R (tỉ lệ với dòng điện).', 'Giữ biên độ nguồn, tăng dần tần số và ghi biên độ ở từng giá trị.', 'Vẽ đồ thị biên độ theo tần số, đọc tần số ở đỉnh.', 'Mắc lại thành LC song song, tìm tần số cho dòng nhỏ nhất. So cả hai với f₀ tính được.'],
    },
    check: [
      ['L = 0,1 H, C = 1 µF. Tần số cộng hưởng khoảng bao nhiêu?', 'f₀ = 1/(2π√(10⁻⁷)) ≈ 503 Hz.'],
      ['Tăng R thì tần số cộng hưởng của mạch nối tiếp có đổi không?', 'Không đổi, chỉ có đỉnh thấp và tù đi.'],
    ],
    rlc: 'Đích đến của cả chuỗi bài: R, L, C ráp lại và tự chọn ra tần số của mình.',
    inGame: 'Phát đúng tần số riêng thì pha lê rung mạnh dần tới vỡ. Bẫy LC song song chặn đúng tần số sóng địch.',
  },
};
