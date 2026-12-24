import type { Lesson } from './types';

/** Các bài Khoa học tự nhiên 7, 8, 9. */
export const THCS: Record<string, Lesson> = {
  'doi-dan-duong': {
    goals: [
      'Lấy được ví dụ về vật phản xạ âm tốt và vật phản xạ âm kém.',
      'Giải thích được tiếng vang và một số hiện tượng thường gặp về sóng âm.',
      'Dùng thời gian đi và về của âm để ước lượng khoảng cách tới vật cản.',
      'Đề xuất được cách đơn giản để giảm tiếng ồn.',
    ],
    content: [
      'Âm phát ra từ vật dao động và lan đi thành sóng. Gặp vật cản, một phần sóng dội ngược lại: đó là phản xạ âm.',
      'Vật cứng, nhẵn (tường gạch, mặt đá, kính) phản xạ âm tốt. Vật mềm, xốp, gồ ghề (rèm nhung, mút, vải) phản xạ kém và hút âm.',
      'Nghe âm dội lại chậm hơn âm trực tiếp ít nhất 1/15 giây thì tai tách được hai âm, gọi là tiếng vang.',
      'Dơi, cá heo, máy đo độ sâu biển đều phát sóng rồi nghe tiếng dội để biết vật cản ở đâu.',
    ],
    formulas: [['s = v · t / 2', 's: khoảng cách tới vật cản, v: tốc độ âm (không khí khoảng 340 m/s), t: thời gian cả đi lẫn về']],
    lab: {
      name: 'Tường nào dội âm tốt hơn?', tools: 'Hai ống giấy, đồng hồ kêu tích tắc, tấm bìa cứng, tấm mút.',
      steps: ['Đặt hai ống giấy chếch nhau, cùng hướng vào một điểm trên tấm bìa.', 'Để đồng hồ ở đầu ống thứ nhất, ghé tai vào đầu ống thứ hai.', 'Thay tấm bìa bằng tấm mút, nghe lại và so sánh độ to.', 'Ghi kết luận: vật nào phản xạ âm tốt, vật nào kém.'],
    },
    check: [
      ['Vì sao phòng thu âm dán mút gồ ghề lên tường?', 'Mút xốp và gồ ghề phản xạ âm kém, nên không còn tiếng dội lẫn vào tiếng thu.'],
      ['Hét vào vách núi, sau 2 giây nghe tiếng vang. Vách cách bao xa?', 's = 340 × 2 / 2 = 340 m, vì âm phải đi rồi về.'],
    ],
    rlc: 'Âm là dao động lan truyền. Các từ biên độ, tần số học ở đây sẽ dùng lại y nguyên cho dòng điện dao động trong mạch RLC.',
    inGame: 'Dơi chỉ thấy đường khi sóng âm chạm vách và dội lại. Vách đá sáng rõ, rêu mềm gần như không dội nên rất dễ đâm phải.',
  },
  'dao-cuc': {
    goals: [
      'Nêu được tác dụng của nam châm lên các vật liệu khác nhau và lên nam châm khác.',
      'Xác định được cực Bắc, cực Nam của một thanh nam châm.',
      'Nêu được từ trường là vùng quanh nam châm hoặc dây dẫn có dòng điện, nơi vật có tính chất từ chịu lực từ.',
      'Nêu được khái niệm từ phổ, đường sức từ; dùng được la bàn để tìm hướng.',
    ],
    content: [
      'Mỗi nam châm có hai cực: cực Bắc (N) và cực Nam (S). Treo tự do, cực Bắc quay về phía bắc.',
      'Cùng cực thì đẩy nhau, khác cực thì hút nhau. Càng gần lực càng mạnh.',
      'Quanh nam châm có từ trường. Rắc mạt sắt lên tấm nhựa đặt trên nam châm sẽ thấy từ phổ. Đường sức từ đi ra ở cực Bắc, đi vào ở cực Nam.',
      'Trái Đất cũng có từ trường, nên kim la bàn luôn chỉ một hướng. Cực từ và cực địa lí không trùng nhau hoàn toàn.',
    ],
    lab: {
      name: 'Vẽ từ phổ', tools: 'Thanh nam châm, tấm nhựa trong, mạt sắt, kim la bàn nhỏ.',
      steps: ['Đặt tấm nhựa lên thanh nam châm, rắc đều mạt sắt rồi gõ nhẹ.', 'Quan sát chỗ mạt sắt dày nhất: đó là gần hai cực.', 'Đặt la bàn ở vài điểm dọc một đường cong, đánh dấu hướng kim.', 'Nối các dấu lại thành đường sức từ và ghi chiều từ N sang S.'],
    },
    check: [
      ['Có hai thanh thép giống nhau, chỉ một thanh là nam châm. Làm sao biết?', 'Đưa đầu thanh A vào giữa thanh B. Nếu hút mạnh thì A là nam châm, vì ở giữa thanh nam châm lực từ rất yếu.'],
      ['Cầm nam châm có hai cực, đưa cực Bắc lại gần cực Bắc của nam châm khác thì sao?', 'Hai cực cùng tên đẩy nhau.'],
    ],
    rlc: 'Từ trường là nơi cuộn dây L cất năng lượng. Trong mạch dao động, năng lượng chạy qua lại giữa từ trường của cuộn dây và điện trường của tụ.',
    inGame: 'Phi thuyền đổi cực bằng một nút: khác cực thì bị cọc hút vào, cùng cực thì bị đẩy ra. Càng gần cọc lực càng mạnh.',
  },
  'cau-tu': {
    goals: [
      'Chế tạo được một nam châm điện đơn giản từ dây dẫn, đinh sắt và pin.',
      'Làm thay đổi được độ mạnh yếu của nam châm điện bằng cách đổi dòng điện.',
      'So sánh được nam châm điện với nam châm vĩnh cửu.',
    ],
    content: [
      'Nam châm điện gồm một ống dây dẫn quấn quanh lõi sắt non. Có dòng điện chạy qua thì nó hút sắt, ngắt dòng thì hết hút.',
      'Muốn hút mạnh hơn: tăng dòng điện (thêm pin), quấn thêm vòng dây, hoặc dùng lõi sắt.',
      'Đổi chiều dòng điện thì hai cực của nam châm điện đổi chỗ cho nhau.',
      'Nam châm chỉ hút vật liệu từ như sắt, thép, nickel, cobalt. Đồng, nhôm, nhựa, gỗ thì không.',
    ],
    lab: {
      name: 'Nam châm điện hút được bao nhiêu ghim?', tools: 'Đinh sắt dài, dây đồng bọc cách điện, 1–3 pin, công tắc, hộp ghim giấy.',
      steps: ['Quấn 20 vòng dây quanh đinh, nối với pin qua công tắc.', 'Đóng công tắc, đưa lại gần hộp ghim và đếm số ghim hút được.', 'Làm lại với 40 vòng, rồi với 2 pin.', 'Lập bảng số vòng, số pin, số ghim và rút ra nhận xét. Không đóng mạch quá lâu kẻo pin nóng.'],
    },
    check: [
      ['Vì sao cần cẩu ở bãi phế liệu dùng nam châm điện chứ không dùng nam châm vĩnh cửu?', 'Vì ngắt dòng là thả được hàng ra, và chỉnh dòng điện là chỉnh được lực hút.'],
      ['Tăng số vòng dây mà giữ nguyên dòng điện thì lực hút thế nào?', 'Lực hút tăng lên.'],
    ],
    rlc: 'Ống dây này chính là cuộn cảm L. Trong mạch RLC, nó cất năng lượng dưới dạng từ trường.',
    inGame: 'Bật dòng mới hút, ngắt dòng thì rơi. Ba nâng cấp trong game đúng là ba cách làm nam châm điện mạnh lên.',
  },
  'co-la-dinh': {
    goals: [
      'Giải thích được sơ lược vì sao một vật cách điện nhiễm điện khi cọ xát.',
      'Giải thích được vài hiện tượng thực tế về nhiễm điện do cọ xát.',
      'Nêu được có hai loại điện tích, cùng loại thì đẩy nhau, khác loại thì hút nhau.',
    ],
    content: [
      'Khi hai vật cọ xát, electron chuyển từ vật này sang vật kia. Vật nhận thêm electron nhiễm điện âm, vật mất electron nhiễm điện dương.',
      'Vật nhiễm điện hút được các vật nhỏ, nhẹ như vụn giấy, tóc, bụi.',
      'Vật cách điện giữ điện tích lại. Vật dẫn điện chạm vào thì điện tích chạy đi mất.',
      'Tích nhiều điện quá thì điện tích phóng qua không khí thành tia lửa. Sét là tia lửa khổng lồ như vậy.',
    ],
    lab: {
      name: 'Thước nhựa hút giấy', tools: 'Thước nhựa, vải khô hoặc len, vụn giấy, bóng bay.',
      steps: ['Đưa thước chưa cọ lại gần vụn giấy, quan sát.', 'Cọ thước vào vải khô 20 lần rồi đưa lại gần, đếm số vụn bị hút.', 'Cọ hai quả bóng bay bằng cùng một miếng len rồi treo gần nhau, xem chúng hút hay đẩy.', 'Giải thích bằng sự dịch chuyển của electron. Làm vào ngày khô ráo sẽ rõ hơn.'],
    },
    check: [
      ['Vì sao cởi áo len mùa hanh khô hay nghe lách tách?', 'Áo cọ xát với tóc và da nên nhiễm điện, rồi phóng tia lửa nhỏ.'],
      ['Vì sao xe chở xăng hay kéo một sợi xích sắt chạm đất?', 'Để điện tích sinh ra do cọ xát truyền xuống đất, tránh tia lửa gây cháy.'],
    ],
    rlc: 'Điện tích dồn lại một chỗ chính là việc tụ điện C làm mỗi khi được nạp.',
    inGame: 'Lăn trên thảm len để tích điện, điện càng nhiều thì hút đồ càng xa. Chạm kim loại là mất sạch điện, tích quá đầy thì phóng tia lửa.',
  },
  'xep-mach': {
    goals: [
      'Nêu được dòng điện là dòng chuyển dời có hướng của các hạt mang điện.',
      'Phân loại được vật dẫn điện và vật không dẫn điện (vật cách điện).',
      'Nêu được nguồn điện cung cấp năng lượng điện và kể được vài nguồn điện trong đời sống.',
    ],
    content: [
      'Các hạt mang điện cùng dịch chuyển theo một hướng thì tạo thành dòng điện.',
      'Muốn dòng điện chạy mãi phải có nguồn điện như pin, acquy. Nguồn có hai cực: dương (+) và âm (−).',
      'Kim loại, ruột bút chì cho dòng điện đi qua: đó là vật dẫn điện. Nhựa, sứ, cao su, gỗ khô thì không: đó là vật cách điện.',
      'Dòng điện chỉ chạy khi các vật dẫn nối liền nhau từ cực này sang cực kia. Một đoạn dây chỉ dính một đầu thì không có dòng.',
    ],
    lab: {
      name: 'Vật nào dẫn điện?', tools: 'Hộp pin 3 V, bóng đèn 2,5 V, công tắc, dây nối, hai kẹp kim loại, lá đồng, lá nhôm, lá nhựa.',
      steps: ['Mắc pin, công tắc, đèn và hai kẹp thành một vòng, để hở giữa hai kẹp.', 'Kẹp lá đồng vào, đóng công tắc, xem đèn sáng hay tắt.', 'Lần lượt thay bằng lá nhôm, lá nhựa, thước gỗ, ruột bút chì.', 'Lập bảng hai cột: vật dẫn điện và vật cách điện.'],
    },
    check: [
      ['Vì sao vỏ dây điện làm bằng nhựa còn lõi làm bằng đồng?', 'Đồng dẫn điện tốt nên dòng chạy trong lõi. Nhựa cách điện nên tay chạm vào vỏ không bị giật.'],
      ['Một sợi dây nối vào cực dương, đầu kia để lơ lửng. Trong dây có dòng điện không?', 'Không. Chưa có đường dẫn nối liền sang cực âm nên các hạt mang điện không chuyển động thành dòng.'],
    ],
    rlc: 'Mạch RLC cũng là một đường dẫn nối liền hai cực của nguồn. Riêng tụ điện là chỗ hở đặc biệt: hạt mang điện không đi xuyên qua nhưng dồn vào rồi tản ra liên tục.',
    inGame: 'Mỗi khối là một đoạn dây dẫn. Nối liền hai cực thì có dòng điện, ô nằm trên đường dòng chạy sẽ nổ, còn nhánh cụt và ô gỉ sét thì ở lại.',
  },
  'khu-pho': {
    goals: [
      'Vẽ được sơ đồ mạch điện với các kí hiệu nguồn, công tắc, đèn, ampe kế, vôn kế.',
      'Mắc được mạch điện đơn giản gồm pin, công tắc, dây nối, bóng đèn.',
      'Đo được cường độ dòng điện và hiệu điện thế bằng dụng cụ thực hành.',
      'Nêu được sơ lược công dụng của cầu chì, cầu dao tự động.',
    ],
    content: [
      'Dòng điện chỉ chạy khi mạch kín. Hở một chỗ là cả mạch ngừng.',
      'Trong mạch nối tiếp, cường độ dòng điện ở mọi điểm như nhau: đèn không "ăn bớt" dòng điện.',
      'Hiệu điện thế của nguồn được chia cho các đèn mắc nối tiếp, nên càng nhiều đèn thì mỗi đèn càng yếu.',
      'Nối thẳng hai cực nguồn mà không qua đèn là đoản mạch: dòng rất lớn, cầu chì đứt để bảo vệ.',
    ],
    lab: {
      name: 'Dòng điện có giảm sau khi qua đèn không?', tools: 'Pin 3 V, 2 bóng đèn, công tắc, dây nối, ampe kế, vôn kế.',
      steps: ['Mắc pin, công tắc, hai đèn nối tiếp.', 'Mắc ampe kế trước đèn 1, giữa hai đèn, rồi sau đèn 2. Ghi ba số chỉ.', 'Mắc vôn kế song song với từng đèn rồi với cả hai đèn.', 'So sánh: ba số đo I bằng nhau, còn U của cả hai đèn bằng tổng U từng đèn.'],
    },
    check: [
      ['Một đèn trong mạch nối tiếp bị cháy, đèn kia thế nào?', 'Tắt luôn, vì mạch bị hở.'],
      ['Vôn kế mắc thế nào để đo hiệu điện thế hai đầu đèn?', 'Mắc song song với đèn, cực dương của vôn kế về phía cực dương của nguồn.'],
    ],
    rlc: 'R, L, C nối tiếp cũng là một mạch kín như vậy: cùng một dòng điện chạy qua cả ba.',
    inGame: 'Phải nối được vòng kín qua nhà thì đèn mới sáng. Nhiều nhà quá thì điện yếu, không qua nhà nào thì nổ cầu chì.',
  },
  'benh-vien-dien': {
    goals: [
      'Nêu được số chỉ của ampe kế là giá trị cường độ dòng điện, đơn vị ampe (A).',
      'Nêu được hiệu điện thế đo khả năng sinh ra dòng điện của pin, đơn vị vôn (V).',
      'Chọn được cách mắc vôn kế, ampe kế và đọc kết quả để suy ra chỗ hỏng trong mạch.',
    ],
    content: [
      'Ampe kế mắc nối tiếp để đo dòng điện. Vôn kế mắc song song để đo hiệu điện thế giữa hai điểm.',
      'Khi mạch nối tiếp bị đứt ở một chỗ, dòng điện bằng 0 ở khắp mạch.',
      'Lúc đó, vôn kế đặt hai bên chỗ đứt chỉ đúng bằng hiệu điện thế của nguồn. Đặt trên đoạn còn lành thì chỉ 0 V.',
      'Đo một lần ở giữa mạch là loại được một nửa số chỗ nghi ngờ. Thợ điện tìm chỗ đứt đúng theo cách này.',
    ],
    lab: {
      name: 'Tìm chỗ đứt', tools: 'Pin 6 V, 4 bóng đèn nối tiếp (tháo lỏng một bóng), vôn kế, dây đo.',
      steps: ['Nối mạch, kiểm tra thấy không đèn nào sáng.', 'Giữ một đầu vôn kế ở cực âm, đặt đầu kia ở giữa mạch và đọc số chỉ.', 'Suy ra chỗ đứt nằm ở nửa nào, rồi đo tiếp trong nửa đó.', 'Tìm ra bóng lỏng, vặn chặt lại và kiểm tra đèn sáng.'],
    },
    check: [
      ['Vôn kế đo hai đầu một dây dẫn lành trong mạch đang hở chỉ bao nhiêu?', 'Bằng 0 V, vì hai đầu dây lành có cùng điện thế.'],
      ['Tám linh kiện nối tiếp, một cái đứt. Cần đo nhiều nhất mấy lần nếu luôn đo ở giữa?', 'Ba lần: 8 còn 4, còn 2, còn 1.'],
    ],
    rlc: 'Trong tài liệu Bài 4, ta cũng tìm R, L, C chưa biết bằng cách đo và so sánh điện áp trên từng phần tử.',
    inGame: 'Mỗi bệnh nhân là một mạch có chỗ đứt. Đặt que đo khéo thì chỉ 2–3 lần đo là tìm ra, đo bừa thì hết giờ.',
  },
  'ran-dong': {
    goals: [
      'Nêu được điện trở có tác dụng cản trở dòng điện.',
      'Phát biểu được định luật Ohm: I tỉ lệ thuận với U và tỉ lệ nghịch với R.',
      'Nêu được điện trở dây dẫn phụ thuộc chiều dài, tiết diện và chất liệu.',
      'Dùng được công thức R = ρl/S trong trường hợp đơn giản.',
    ],
    content: [
      'Dây càng dài thì điện trở càng lớn. Dây càng to thì điện trở càng nhỏ.',
      'Mỗi chất có điện trở suất ρ riêng. Bạc và đồng dẫn điện rất tốt, sắt kém hơn, nichrome kém hơn nhiều nên dùng làm dây đốt nóng.',
      'Với cùng nguồn điện, đường dây dài quá thì dòng nhỏ đi và đèn cuối đường mờ hẳn.',
      'Muốn dẫn điện đi xa mà ít hao hụt thì dùng dây to và chất dẫn điện tốt.',
    ],
    formulas: [['I = U / R', 'I (A), U (V), R (Ω)'], ['R = ρ · l / S', 'ρ: điện trở suất (Ω·m), l: chiều dài (m), S: tiết diện (m²)']],
    lab: {
      name: 'Dây dài thì đèn mờ', tools: 'Dây nichrome dài 1 m căng trên thước, pin 3 V, đèn nhỏ, ampe kế, kẹp cá sấu.',
      steps: ['Mắc nối tiếp pin, đèn, ampe kế và đoạn dây nichrome.', 'Dời kẹp để dùng 20 cm, 40 cm, 80 cm dây. Ghi số chỉ ampe kế.', 'Chập đôi dây (tiết diện gấp đôi) rồi đo lại.', 'Nhận xét quan hệ giữa R với chiều dài và tiết diện.'],
    },
    check: [
      ['Kéo dài dây gấp 3 lần, giữ nguyên tiết diện, điện trở đổi thế nào?', 'Tăng gấp 3 lần.'],
      ['Dây đồng và dây nhôm cùng chiều dài, cùng điện trở. Dây nào to hơn?', 'Dây nhôm, vì điện trở suất của nhôm lớn hơn đồng nên phải to hơn mới bằng.'],
    ],
    rlc: 'Đây là chữ R trong RLC: thứ làm năng lượng hao dần. Dây quấn cuộn cảm dài nên luôn có một ít điện trở.',
    inGame: 'Rắn chính là sợi dây. Ăn càng nhiều càng dài, điện trở càng lớn và điện càng yếu. Phải nhặt thỏi đồng để dây to ra.',
  },
  'dau-bai-ohm': {
    goals: [
      'Nêu được trong mạch nối tiếp dòng điện như nhau ở mọi điểm, trong mạch song song dòng mạch chính bằng tổng dòng các nhánh.',
      'Tính được điện trở tương đương của đoạn mạch nối tiếp và song song.',
      'Tính được cường độ dòng điện trong một số mạch đơn giản bằng định luật Ohm.',
    ],
    content: [
      'Nối tiếp: điện trở cộng lại, dòng điện nhỏ đi.',
      'Song song: thêm nhánh là thêm đường cho dòng điện, nên điện trở tương đương nhỏ hơn cả điện trở nhỏ nhất.',
      'Dòng mạch chính quá lớn thì cầu chì đứt. Vì vậy không cắm quá nhiều thiết bị vào một ổ.',
      'Đồ điện trong nhà mắc song song để cái nào cũng nhận đủ điện áp và bật tắt riêng được.',
    ],
    formulas: [['Nối tiếp: R = R₁ + R₂', 'I = I₁ = I₂, U = U₁ + U₂'], ['Song song: 1/R = 1/R₁ + 1/R₂', 'U = U₁ = U₂, I = I₁ + I₂']],
    lab: {
      name: 'Cộng dòng ở nút rẽ', tools: 'Nguồn 6 V, ba điện trở 6 Ω, 10 Ω, 15 Ω, ampe kế, dây nối.',
      steps: ['Mắc 6 Ω và 10 Ω nối tiếp, đo dòng ở ba vị trí.', 'Mắc 10 Ω và 15 Ω song song, đo dòng từng nhánh và dòng mạch chính.', 'Kiểm tra dòng chính có bằng tổng hai nhánh không.', 'Tính R tương đương từ U/I rồi so với công thức.'],
    },
    check: [
      ['Hai điện trở 6 Ω mắc song song tương đương bao nhiêu?', '3 Ω.'],
      ['Mắc thêm một điện trở song song vào mạch thì dòng mạch chính tăng hay giảm?', 'Tăng, vì điện trở tương đương giảm.'],
    ],
    rlc: 'Bài 4 khảo sát cả hai kiểu mắc: RLC nối tiếp và LC song song. Chúng cộng hưởng ngược nhau: nối tiếp thì dòng lớn nhất, song song thì dòng nhỏ nhất.',
    inGame: 'Bài đánh mắc song song nên dòng cộng lại, bài đỡ mắc nối tiếp nên ôm cộng lại. Vượt mức cầu chì là nổ.',
  },
  'dem-tiec': {
    goals: [
      'Lấy được ví dụ chứng tỏ dòng điện mang năng lượng.',
      'Nêu được công suất định mức của dụng cụ điện: công suất khi nó hoạt động bình thường.',
      'Tính được năng lượng điện và công suất điện trong trường hợp đơn giản.',
    ],
    content: [
      'Mỗi đồ điện ghi hai số, ví dụ 220 V – 1000 W: điện áp cần dùng và công suất khi chạy bình thường.',
      'Công suất các đồ đang bật cộng lại. Dòng điện tổng I = P/U, vượt mức cầu dao thì cầu dao ngắt.',
      'Đồ toả nhiệt (ấm, bếp, bàn là, máy sấy) ăn điện nhiều hơn hẳn đèn và quạt.',
      'Tiền điện tính theo năng lượng: 1 số điện = 1 kWh = dùng 1000 W trong 1 giờ.',
    ],
    formulas: [['P = U · I', 'P (W), U (V), I (A)'], ['W = P · t', 'W tính bằng jun nếu t tính bằng giây, bằng kWh nếu P tính bằng kW và t bằng giờ']],
    lab: {
      name: 'Hoá đơn nhà em', tools: 'Nhãn các đồ điện trong nhà, giấy bút, công tơ điện.',
      steps: ['Ghi công suất định mức và số giờ dùng mỗi ngày của 6 đồ điện.', 'Tính điện năng từng cái trong một tháng.', 'Tính dòng điện tổng nếu bật tất cả cùng lúc rồi so với mức ghi trên cầu dao.', 'Đề xuất hai cách tiết kiệm điện nhất.'],
    },
    check: [
      ['Ấm 1500 W và máy sấy 1000 W cùng bật ở mạng 220 V. Dòng tổng khoảng bao nhiêu?', 'I = 2500 / 220 ≈ 11,4 A.'],
      ['Đèn 10 W thắp 100 giờ hết mấy số điện?', '10 × 100 = 1000 Wh = 1 kWh, tức 1 số.'],
    ],
    rlc: 'Trong mạch RLC, chỉ R tiêu thụ điện năng. L và C chỉ cất rồi trả lại. Công suất hao trên R làm dao động tắt dần.',
    inGame: 'Khách đòi bật đủ thứ, nhưng tổng công suất không được vượt cầu dao. Biết đồ nào ngốn điện thì xoay xở được.',
  },
  'hai-dang': {
    goals: [
      'Nêu được: khi số đường sức từ xuyên qua cuộn dây kín thay đổi thì trong cuộn dây có dòng điện cảm ứng.',
      'Nêu được nguyên tắc tạo ra dòng điện xoay chiều, tức dòng điện luân phiên đổi chiều.',
      'Làm được thí nghiệm tạo dòng điện cảm ứng bằng nam châm và cuộn dây.',
    ],
    content: [
      'Đưa nam châm lại gần hoặc ra xa cuộn dây kín thì có dòng điện. Nam châm đứng yên thì không, dù nó mạnh tới đâu.',
      'Đưa vào và rút ra cho hai dòng điện ngược chiều nhau.',
      'Chuyển động càng nhanh thì dòng điện cảm ứng càng lớn.',
      'Cho nam châm quay đều trước cuộn dây thì được dòng điện đổi chiều liên tục: dòng điện xoay chiều.',
    ],
    lab: {
      name: 'Hai đèn LED thay nhau sáng', tools: 'Cuộn dây nhiều vòng, nam châm thẳng mạnh, hai LED khác màu mắc ngược chiều.',
      steps: ['Nối hai LED ngược chiều nhau vào hai đầu cuộn dây.', 'Đẩy nhanh nam châm vào: xem LED nào sáng.', 'Rút nhanh ra: xem LED nào sáng.', 'Đưa thật chậm, rồi giữ yên. Giải thích vì sao đèn không sáng.'],
    },
    check: [
      ['Để nam châm rất mạnh nằm yên trong cuộn dây thì đèn có sáng không?', 'Không, vì số đường sức từ qua cuộn dây không đổi.'],
      ['Làm sao để LED sáng hơn?', 'Đưa nam châm nhanh hơn, dùng nam châm mạnh hơn hoặc cuộn dây nhiều vòng hơn.'],
    ],
    rlc: 'Đây là lí do cuộn dây L "ì": dòng qua nó đổi thì nó tự sinh điện áp chống lại. Và nguồn xoay chiều nuôi mạch RLC cũng sinh ra theo cách này.',
    inGame: 'Đèn chỉ sáng khi tay đang lắc. Đẩy vào sáng đèn này, rút ra sáng đèn kia, lắc nhanh thì sáng mạnh.',
  },
  'vuon-dien': {
    goals: [
      'Kể được bốn tác dụng của dòng điện: nhiệt, phát sáng, hoá học, sinh lí.',
      'Nêu được ví dụ thật cho từng tác dụng.',
      'Nhận ra các thiết bị mắc nối tiếp có cùng dòng điện, và đứt một chỗ là cả mạch ngừng.',
    ],
    content: [
      'Tác dụng nhiệt: dây dẫn nóng lên khi có dòng điện, như bếp điện, bàn là, ấm đun.',
      'Tác dụng phát sáng: bóng đèn sợi đốt, đèn LED, đèn huỳnh quang.',
      'Tác dụng hoá học: dòng điện qua dung dịch làm chất bám vào điện cực, dùng để mạ kim loại.',
      'Tác dụng sinh lí: dòng điện qua cơ thể làm co cơ, tê liệt. Dùng đúng liều thì chữa bệnh, còn điện gia đình thì có thể chết người.',
    ],
    lab: {
      name: 'Mạ đồng lên chìa khoá', tools: 'Pin 3 V, dây dẫn, cốc dung dịch copper(II) sulfate loãng, một thanh đồng, một chìa khoá sắt đã rửa sạch, găng tay.',
      steps: ['Nối thanh đồng với cực dương, chìa khoá với cực âm.', 'Nhúng cả hai vào dung dịch, không để chúng chạm nhau.', 'Đợi vài phút, quan sát màu chìa khoá.', 'Đổi chỗ hai cực rồi so sánh. Rửa tay sau khi làm.'],
    },
    check: [
      ['Bàn là và đèn sợi đốt dùng tác dụng nào của dòng điện?', 'Bàn là dùng tác dụng nhiệt. Đèn sợi đốt dùng cả nhiệt lẫn phát sáng.'],
      ['Mắc nối tiếp hai bóng đèn, tháo một bóng ra thì bóng kia thế nào?', 'Tắt, vì mạch bị hở.'],
    ],
    rlc: 'Tác dụng nhiệt chính là vai trò của R: mỗi lần dòng điện chạy qua lại, một phần năng lượng thành nhiệt nên dao động tắt dần.',
    inGame: 'Mỗi máy là một tác dụng của dòng điện. Dòng trên luống tính bằng U : R nên phải cân giữa số pin và số máy.',
  },
  'chai-hat': {
    goals: [
      'Nêu được âm phát ra từ vật dao động, và sóng âm truyền được trong chất rắn, lỏng, khí.',
      'Nêu được tần số là số dao động trong một giây, đơn vị héc (Hz).',
      'Giải thích được vì sao âm cao âm thấp: tần số càng lớn thì âm càng cao.',
    ],
    content: [
      'Thổi ngang miệng chai, cột không khí trong chai dao động và phát ra âm.',
      'Rót thêm nước thì cột khí ngắn lại, dao động nhanh hơn, tần số tăng và âm cao lên.',
      'Âm to hay nhỏ do biên độ dao động, không phải do tần số. Thổi mạnh thì to hơn nhưng vẫn là nốt đó.',
      'Trong game, tần số tỉ lệ nghịch với chiều dài cột khí. Chai thật còn phụ thuộc hình dạng cổ chai.',
    ],
    formulas: [['f = số dao động : số giây', 'tần số (Hz)']],
    lab: {
      name: 'Đàn chai nước', tools: 'Năm chai thuỷ tinh giống nhau, nước, bút dạ, điện thoại có phần mềm đo tần số âm.',
      steps: ['Rót nước vào năm chai với năm mức khác nhau, đánh dấu mực nước.', 'Thổi ngang miệng từng chai, đo tần số và ghi vào bảng.', 'Đo chiều dài cột khí của từng chai.', 'So sánh: cột khí ngắn đi thì tần số tăng hay giảm? Chỉnh mực nước để chơi được Đồ, Rê, Mi.'],
    },
    check: [
      ['Chai nhiều nước hay chai ít nước thổi nghe cao hơn?', 'Chai nhiều nước, vì cột khí ngắn hơn nên dao động nhanh hơn.'],
      ['Gõ vào thành chai thì ngược lại, chai nhiều nước nghe trầm hơn. Vì sao?', 'Vì lúc này vật dao động là thành chai cùng với nước. Nhiều nước thì nặng hơn nên dao động chậm hơn.'],
    ],
    rlc: 'Cột khí có tần số riêng tuỳ chiều dài, mạch LC có tần số riêng tuỳ L và C. Rót nước vào chai giống như giảm C: tần số riêng tăng lên.',
    inGame: 'Mực nước quyết định chiều dài cột khí, chiều dài cột khí quyết định nốt nhạc. Lúc hát lại, mỗi chai phát đúng tần số bạn đã rót.',
  },
  'cau-ca': {
    goals: [
      'Nhận biết được hiện tượng biến dạng của lò xo.',
      'Làm được thí nghiệm chứng minh độ giãn của lò xo treo thẳng đứng tỉ lệ với khối lượng vật treo.',
      'Giải thích được vì sao lực kế đọc được lực, và vì sao không được kéo quá giới hạn của nó.',
    ],
    content: [
      'Kéo hai đầu lò xo thì nó giãn ra. Thôi kéo thì nó tự co về chiều dài ban đầu.',
      'Độ giãn là chiều dài lúc bị kéo trừ đi chiều dài ban đầu.',
      'Treo vật nặng gấp hai, gấp ba thì độ giãn cũng gấp hai, gấp ba.',
      'Lực kế là một lò xo có chia vạch. Kéo quá giới hạn thì lò xo không co về được nữa, lực kế hỏng.',
    ],
    formulas: [['Δl = l − l₀', 'độ giãn của lò xo'], ['F = k·Δl', 'lực đàn hồi, k là độ cứng (học kĩ ở lớp 10)']],
    lab: {
      name: 'Treo quả nặng vào lò xo', tools: 'Giá đỡ, lò xo, thước thẳng, các quả nặng giống nhau.',
      steps: ['Treo lò xo lên giá, đo chiều dài ban đầu l₀.', 'Treo lần lượt 1, 2, 3 quả nặng, mỗi lần đo chiều dài l.', 'Tính độ giãn Δl = l − l₀ cho từng lần rồi ghi vào bảng.', 'Vẽ đồ thị Δl theo số quả nặng. Các điểm có thẳng hàng không?'],
    },
    check: [
      ['Lò xo dài 25 cm, treo vật 10 g thì dài 25,5 cm. Treo vật 40 g thì dài bao nhiêu?', 'Giãn 4 × 0,5 = 2 cm, nên dài 27 cm.'],
      ['Vì sao cần câu cong nhiều thì dễ đứt dây hơn?', 'Cong nhiều nghĩa là lực lớn, mà dây cũng chịu đúng lực đó.'],
    ],
    rlc: 'Vật treo lò xo kéo ra rồi thả sẽ dao động. Mạch LC dao động y như vậy: tụ điện đóng vai lò xo, cuộn dây đóng vai vật nặng.',
    inGame: 'Lực căng tính bằng độ giãn nhân độ cứng, cập nhật từng khoảnh khắc. Sức cá và giới hạn đứt dây là số bịa để chơi cho vui.',
  },
  'trung-hoa': {
    goals: [
      'Trình bày được mô hình nguyên tử: hạt nhân mang điện dương ở giữa, các electron mang điện âm xếp thành lớp ở ngoài.',
      'Giải thích được vì sao nguyên tử trung hoà về điện.',
      'Tính được tổng điện tích của một nhóm hạt.',
    ],
    content: [
      'Hạt nhân gồm proton mang điện tích +1 và neutron không mang điện.',
      'Mỗi electron mang điện tích −1. Lớp trong cùng chứa tối đa 2 electron, lớp thứ hai tối đa 8.',
      'Số proton bằng số electron nên cộng lại bằng 0: nguyên tử trung hoà về điện.',
      'Thêm hoặc bớt electron thì tổng khác 0, vật bị nhiễm điện. Muốn hết nhiễm điện thì phải bù lại cho đủ.',
    ],
    formulas: [['số p = số e', 'điều kiện để nguyên tử trung hoà']],
    lab: {
      name: 'Làm mô hình nguyên tử carbon', tools: 'Bìa carton, giấy màu vàng, bi đỏ to, bi xanh nhỏ, keo.',
      steps: ['Gắn bi đỏ vào giữa bìa làm hạt nhân.', 'Cắt hai vòng giấy vàng, dán quanh bi đỏ làm hai lớp electron.', 'Gắn 2 bi xanh lên vòng trong, 4 bi xanh lên vòng ngoài.', 'Bỏ bớt 1 bi xanh. Nguyên tử giờ mang điện gì?'],
    },
    check: [
      ['Nguyên tử oxygen có 8 proton. Nó có mấy electron, xếp thế nào?', '8 electron: 2 ở lớp trong, 6 ở lớp ngoài.'],
      ['Một hạt có 11 proton và 10 electron mang điện tích bao nhiêu?', '+1.'],
    ],
    rlc: 'Tụ điện lúc chưa nạp cũng trung hoà. Nạp điện là chuyển electron từ bản này sang bản kia, còn cộng cả hai bản thì vẫn bằng 0.',
    inGame: 'Số trên hạt là điện tích, cộng trừ đúng như thật. Các ô +2, −3 là nhóm hạt gộp lại cho nhanh. Ô sét và lượt nối là luật chơi.',
  },
  'dien-bao': {
    goals: [
      'Lấy được ví dụ chứng tỏ dòng điện xoay chiều có tác dụng nhiệt, phát sáng, từ và sinh lí.',
      'Giải thích được vì sao cuộn dây có dòng xoay chiều vẫn hút được sắt.',
      'Nêu được quy tắc an toàn khi dùng điện lưới.',
    ],
    content: [
      'Tác dụng nhiệt: ấm, máy sấy tóc, bình nước nóng nóng lên khi có dòng điện chạy qua.',
      'Tác dụng phát sáng: đèn sợi đốt, đèn huỳnh quang sáng lên.',
      'Tác dụng từ: cuộn dây có dòng xoay chiều hút được đinh sắt. Dòng đổi chiều 100 lần mỗi giây ở lưới 50 Hz, lõi sắt bị hút rồi nhả liên tục nên kêu ù ù.',
      'Tác dụng sinh lí: dòng điện qua người làm cơ co giật, có thể ngừng tim. Không chạm vào điện lưới, không lại gần trạm biến thế.',
    ],
    lab: {
      name: 'Cuộn dây hút đinh sắt', tools: 'Bộ nguồn xoay chiều điện áp thấp của phòng thí nghiệm, cuộn dây có lõi sắt, đinh sắt, công tắc. Không dùng điện lưới.',
      steps: ['Mắc cuộn dây, công tắc và nguồn xoay chiều điện áp thấp thành mạch kín.', 'Đưa đinh sắt lại gần rồi đóng công tắc. Đinh có bị hút không?', 'Đóng ngắt công tắc theo nhịp tích, tè để nhắn một chữ cho bạn ngồi xa.', 'Đổi sang nguồn một chiều. Đinh vẫn bị hút, nhưng tiếng ù có còn không?'],
    },
    check: [
      ['Quạt điện dùng tác dụng nào của dòng điện là chính?', 'Tác dụng từ.'],
      ['Ở lưới 50 Hz, dòng điện đổi chiều bao nhiêu lần trong một giây?', '100 lần, vì mỗi chu kì đổi chiều hai lần.'],
    ],
    rlc: 'Máy điện báo không dây đời đầu dùng chính mạch LC: phóng tia lửa cho mạch dao động, sóng điện từ bay đi, bên kia nghe được tích và tè.',
    inGame: 'Mã Morse trong game là mã quốc tế thật. Thời gian giữ phím được nới rộng hơn chuẩn để người mới theo kịp.',
  },
  'lang-sang': {
    goals: [
      'Nêu được sơ lược ưu điểm và nhược điểm của năng lượng mặt trời, gió, dòng sông và sóng biển.',
      'Giải thích được vì sao nên dùng phối hợp nhiều nguồn và cần chỗ trữ điện.',
      'Nêu được vài cách dùng năng lượng hiệu quả để bảo vệ môi trường.',
    ],
    content: [
      'Năng lượng tái tạo có sẵn trong thiên nhiên và liên tục được bổ sung.',
      'Nắng: sạch, không ồn, nhưng tấm pin đắt, hiệu suất thấp và ban đêm không có.',
      'Gió: không phát thải, nhưng lúc mạnh lúc yếu, có tiếng ồn, ảnh hưởng tới chim.',
      'Dòng sông: khá đều, công suất lớn, nhưng đập nước làm thay đổi dòng chảy và nơi ở của người và vật.',
      'Dùng hiệu quả nghĩa là làm cùng một việc mà tốn ít năng lượng hơn, ví dụ thay đèn sợi đốt bằng đèn LED.',
    ],
    formulas: [['A = P·t', 'điện năng bằng công suất nhân thời gian'], ['hao phí giảm khi điện áp truyền tải tăng', 'học kĩ ở Vật lí 12, Bài 18']],
    lab: {
      name: 'Đèn chạy bằng gió và nắng', tools: 'Động cơ nhỏ gắn cánh quạt, tấm pin mặt trời nhỏ, đèn LED, vôn kế, quạt máy.',
      steps: ['Nối động cơ có cánh quạt với vôn kế, cho quạt máy thổi vào. Đọc điện áp.', 'Đổi số quạt. Điện áp thay đổi thế nào?', 'Nối tấm pin với vôn kế, đo ngoài nắng, trong bóng râm và khi che kín.', 'Lập bảng ưu điểm và nhược điểm của hai nguồn vừa đo.'],
    },
    check: [
      ['Vì sao nhà dùng pin mặt trời vẫn cần ắc quy hoặc điện lưới?', 'Vì ban đêm và lúc trời mưa tấm pin hầu như không phát điện.'],
      ['Đèn LED 10 W thay đèn sợi đốt 60 W, thắp 5 giờ mỗi ngày thì mỗi ngày bớt bao nhiêu?', '50 W × 5 giờ = 250 Wh.'],
    ],
    rlc: 'Guồng nước và cối gió quay cuộn dây trong từ trường nên phát ra điện xoay chiều. Đó là nguồn nuôi các mạch RLC ở những bài sau.',
    inGame: 'Nắng, gió đổi theo thời gian và hao phí dây tính theo phần trăm. Giá tiền, số kWh và thời gian một ngày chỉ là số để chơi.',
  },
};
