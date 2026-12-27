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
    inGame: 'Phi thuyền đổi cực bằng một nút: khác cực thì bị ray hút vào, cùng cực thì bị ray đẩy ra. Càng gần ray lực càng mạnh.',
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
    rlc: 'Bài thực hành về mạch RLC cũng tìm R, L, C chưa biết bằng cách đo và so sánh điện áp trên từng phần tử.',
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
    rlc: 'Bài thực hành về mạch RLC khảo sát cả hai kiểu mắc: RLC nối tiếp và LC song song. Chúng cộng hưởng ngược nhau: nối tiếp thì dòng lớn nhất, song song thì dòng nhỏ nhất.',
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
  'bi-bang': {
    goals: [
      'Nêu được lực ma sát là lực tiếp xúc, xuất hiện ở chỗ hai vật chạm nhau.',
      'Phân biệt được ma sát trượt và ma sát nghỉ.',
      'Lấy được ví dụ về lúc ma sát cản trở và lúc ma sát thúc đẩy chuyển động.',
    ],
    content: [
      'Nhìn thì nhẵn, nhưng phóng to lên thì mặt nào cũng gồ ghề. Hai mặt gồ ghề cọ vào nhau sinh ra ma sát.',
      'Ma sát trượt xuất hiện khi vật trượt trên mặt vật khác, nó làm vật chậm dần rồi dừng.',
      'Ma sát nghỉ giữ cho vật đứng yên dù đang bị kéo hoặc đẩy.',
      'Ma sát không phải lúc nào cũng có hại: đi bộ, phanh xe, vặn nắp chai đều nhờ có ma sát.',
    ],
    formulas: [['s = v² / (2a)', 'quãng đường trượt tới lúc dừng, a là độ giảm tốc do ma sát (học kĩ ở lớp 10)']],
    lab: {
      name: 'Đo ma sát trên các mặt khác nhau', tools: 'Khối gỗ có móc, lực kế, giấy nhám, mặt bàn nhẵn, tấm kính.',
      steps: ['Đặt khối gỗ lên mặt bàn, móc lực kế rồi kéo thật nhẹ. Đọc số chỉ khi gỗ chưa nhúc nhích.', 'Kéo mạnh dần cho tới khi gỗ trượt đều, ghi số chỉ lực kế.', 'Làm lại trên giấy nhám và trên kính.', 'Xếp các mặt theo thứ tự ma sát từ nhỏ tới lớn.'],
    },
    check: [
      ['Vì sao lốp xe có rãnh?', 'Rãnh giúp lốp bám đường và thoát nước, nhờ vậy ma sát đủ lớn để phanh được.'],
      ['Quét băng trước viên bi thì vì sao bi đi xa hơn?', 'Chỗ vừa quét trơn hơn, ma sát nhỏ đi nên bi mất tốc độ chậm hơn.'],
    ],
    rlc: 'Điện trở R trong mạch làm đúng việc của ma sát: nó lấy dần năng lượng của dao động. R càng lớn, dao động càng mau tắt.',
    inGame: 'Bi giảm tốc đều trên cùng một loại băng, quét băng làm ma sát còn một nửa. Con số một nửa là để chơi, ngoài đời quét băng chỉ giảm được ít hơn.',
  },
  'doi-nang-luong': {
    goals: [
      'Kể được các dạng năng lượng thường gặp và ví dụ cho từng dạng.',
      'Lấy được ví dụ năng lượng chuyển từ dạng này sang dạng khác, từ vật này sang vật khác.',
      'Phát biểu được định luật bảo toàn năng lượng và chỉ ra phần năng lượng hao phí.',
    ],
    content: [
      'Các dạng thường gặp: động năng, thế năng hấp dẫn, hoá năng, điện năng, quang năng, nhiệt năng, năng lượng âm.',
      'Đèn pin đổi hoá năng thành điện năng, rồi thành quang năng và nhiệt năng.',
      'Năng lượng không tự sinh ra hoặc tự mất đi. Nó chỉ chuyển từ dạng này sang dạng khác, hoặc truyền từ vật này sang vật khác.',
      'Lần chuyển nào cũng có một phần hao phí, thường là nhiệt. Đèn LED nhận 100 J điện thì cho khoảng 80 J ánh sáng, còn 20 J thành nhiệt.',
    ],
    formulas: [['có ích + hao phí = ban đầu', 'định luật bảo toàn năng lượng'], ['hiệu suất = có ích : ban đầu', 'tính ra phần trăm']],
    lab: {
      name: 'Quả bóng nảy', tools: 'Bóng tennis, thước cuộn, băng dính màu, điện thoại quay phim.',
      steps: ['Dán băng dính đánh dấu độ cao 1 m trên tường.', 'Thả bóng từ mốc 1 m, quay phim lại để đọc độ cao lần nảy đầu tiên.', 'Tính xem bóng giữ được bao nhiêu phần trăm độ cao.', 'Phần còn thiếu đã biến thành những dạng năng lượng nào?'],
    },
    check: [
      ['Máy sấy tóc đổi điện năng thành những dạng nào?', 'Nhiệt năng, động năng của gió, và một ít năng lượng âm.'],
      ['Thả bóng từ 1 m, bóng nảy lên 60 cm. Năng lượng có bị mất không?', 'Không. Khoảng 40% đã biến thành nhiệt và âm lúc chạm đất.'],
    ],
    rlc: 'Mạch LC là một xưởng đổi năng lượng tí hon: năng lượng điện trường trong tụ đổi thành năng lượng từ trường trong cuộn dây rồi đổi ngược lại, còn R rút bớt thành nhiệt.',
    inGame: 'Mỗi máy có hiệu suất riêng, làm tròn theo máy thật. Tấm pin mặt trời được nới từ khoảng 20% lên 50% cho dễ chơi. Xưởng nóng lên theo đúng số jun hao phí.',
  },
  'chay-tau': {
    goals: [
      'Vẽ được đồ thị quãng đường – thời gian cho chuyển động thẳng.',
      'Đọc được từ đồ thị: quãng đường, tốc độ, thời gian đi và lúc đứng yên.',
      'Tìm được chỗ và lúc hai vật gặp nhau từ đồ thị.',
    ],
    content: [
      'Trục đứng ghi quãng đường s, trục ngang ghi thời gian t.',
      'Đi với tốc độ không đổi thì đồ thị là một đường thẳng nghiêng. Càng nhanh thì đường càng dốc.',
      'Đứng yên thì đồ thị là đoạn nằm ngang.',
      'Hai đường cắt nhau nghĩa là cùng một lúc, hai vật ở cùng một chỗ.',
    ],
    formulas: [['v = s / t', 'tốc độ, bằng độ dốc của đồ thị']],
    lab: {
      name: 'Vẽ đồ thị đi bộ của bạn', tools: 'Thước cuộn, phấn, đồng hồ bấm giây, giấy kẻ ô.',
      steps: ['Vạch phấn mỗi 2 m trên sân, dài 20 m.', 'Một bạn đi đều, bạn khác đọc thời gian mỗi khi qua một vạch.', 'Làm lại, lần này đứng lại 5 giây ở giữa đường.', 'Vẽ hai đồ thị lên cùng một tờ giấy. Chỗ đứng lại trông thế nào?'],
    },
    check: [
      ['Đồ thị nằm ngang từ phút thứ 10 tới phút thứ 15 nghĩa là gì?', 'Vật đứng yên 5 phút.'],
      ['Hai tàu chạy ngược chiều trên một đường ray, đồ thị cắt nhau ở giữa hai ga. Chuyện gì xảy ra?', 'Hai tàu đâm nhau. Phải cho một tàu chờ ở ga để chỗ cắt nhau rơi đúng vào ga.'],
    ],
    rlc: 'Dao động kí cũng vẽ một đồ thị theo thời gian, chỉ khác là trục đứng ghi điện áp. Đọc quen đồ thị này thì đọc được cả đồ thị dao động của mạch RLC.',
    inGame: 'Tàu chạy đều giữa hai ga nên các đoạn đều thẳng, đúng như sách. Thời gian khởi hành và dừng được bỏ qua. Mỗi đường trên giấy là điểm giữa của đoàn tàu; tàu có chiều dài nên hai mũi tàu chạm nhau sớm hơn chỗ cắt một chút. Một phút trong game là một giây thật.',
  },
  'guong-ma': {
    goals: [
      'Vẽ được và gọi tên được tia tới, tia phản xạ, pháp tuyến, góc tới, góc phản xạ.',
      'Phát biểu được định luật phản xạ ánh sáng.',
      'Phân biệt được phản xạ và phản xạ khuếch tán.',
    ],
    content: [
      'Pháp tuyến là đường vuông góc với mặt gương tại điểm tới. Các góc đều đo từ pháp tuyến.',
      'Tia phản xạ nằm trong mặt phẳng tới, và góc phản xạ bằng góc tới.',
      'Xoay gương một góc thì tia phản xạ quay một góc gấp đôi.',
      'Mặt nhẵn hắt các tia song song về cùng một hướng nên thấy được ảnh. Mặt gồ ghề hắt ra khắp nơi nên không thấy ảnh.',
    ],
    formulas: [['i\' = i', 'góc phản xạ bằng góc tới']],
    lab: {
      name: 'Chiếu sáng vào điểm cho trước', tools: 'Đèn pin có khe hẹp hoặc đèn laser yếu dùng trong lớp học, gương phẳng nhỏ, thước đo góc, tờ giấy trắng. Không chiếu laser vào mắt.',
      steps: ['Đặt gương dựng đứng trên giấy, kẻ pháp tuyến.', 'Chiếu tia sáng là là mặt giấy tới chân pháp tuyến, đánh dấu tia tới và tia phản xạ.', 'Đo hai góc. Đổi góc tới rồi đo lại ba lần.', 'Đánh dấu một điểm bất kì, tính xem phải đặt gương thế nào để tia sáng tới đó, rồi thử.'],
    },
    check: [
      ['Tia tới hợp với mặt gương góc 30°. Góc phản xạ bằng bao nhiêu?', 'Góc tới đo từ pháp tuyến là 60°, nên góc phản xạ cũng là 60°.'],
      ['Vì sao mặt hồ gợn sóng không soi được bóng cây?', 'Mặt nước gồ ghề nên ánh sáng bị hắt ra nhiều hướng, đó là phản xạ khuếch tán.'],
    ],
    rlc: 'Ánh sáng là sóng điện từ, cùng loại với sóng mà mạch LC phát ra. Sóng vô tuyến cũng bật lại khi gặp tấm kim loại, ăng ten chảo dùng đúng định luật này.',
    inGame: 'Hướng tia phản xạ được tính đúng theo định luật. Sức nóng của tia sáng và chuyện đèn đom đóm trị được ma là bịa cho vui.',
  },
  'tau-luon': {
    goals: [
      'Viết được biểu thức tính động năng và thế năng của vật ở gần mặt đất.',
      'Nêu được cơ năng là tổng của động năng và thế năng.',
      'Phân tích được sự chuyển hoá năng lượng khi vật lên cao, xuống thấp, và khi có ma sát.',
    ],
    content: [
      'Động năng là năng lượng do chuyển động: nặng gấp đôi thì gấp đôi, nhanh gấp đôi thì gấp bốn.',
      'Thế năng trọng trường là năng lượng do ở trên cao, so với một mốc mà ta chọn.',
      'Lên cao thì động năng đổi thành thế năng nên vật chậm lại. Xuống thấp thì ngược lại.',
      'Không có ma sát thì cơ năng giữ nguyên. Có ma sát thì một phần cơ năng biến thành nhiệt, vật không lên lại được độ cao cũ.',
    ],
    formulas: [['Wđ = ½·m·v²', 'động năng'], ['Wt = P·h', 'thế năng trọng trường'], ['Wc = ½·m·v² + P·h', 'cơ năng']],
    lab: {
      name: 'Con lắc có quay về chỗ cũ không', tools: 'Dây chỉ, vật nặng nhỏ, giá treo, tờ bìa có vạch ngang.',
      steps: ['Treo vật nặng, đặt tờ bìa phía sau.', 'Kéo vật tới ngang một vạch rồi thả nhẹ. Đánh dấu độ cao nó lên được ở bên kia.', 'Để con lắc đi lại 10 lần rồi đánh dấu lần nữa.', 'Vật nhanh nhất ở đâu? Phần cơ năng thiếu đi đã thành gì?'],
    },
    check: [
      ['Vật 1,5 kg rơi từ 4 m. Bỏ qua lực cản, tốc độ lúc sắp chạm đất là bao nhiêu? Lấy P = 10m.', 'v² = 2·10·4 = 80 nên v ≈ 8,9 m/s, không phụ thuộc khối lượng.'],
      ['Vì sao đỉnh thứ hai của tàu lượn phải thấp hơn đỉnh thứ nhất?', 'Vì dọc đường ma sát đã lấy mất một phần cơ năng.'],
    ],
    rlc: 'Trong mạch LC, năng lượng trong tụ giống thế năng, năng lượng trong cuộn dây giống động năng. Tổng hai phần giữ nguyên nếu R = 0 và giảm dần nếu có R, giống hệt vạch cam trong game.',
    inGame: 'Tốc độ tính từ cơ năng còn lại tại từng độ cao, đúng công thức. Ma sát lấy đi một lượng đều theo quãng đường. Ắc quy cộng thêm cơ năng là luật chơi.',
  },
  'ca-ban': {
    goals: [
      'Nêu được khi truyền từ môi trường này sang môi trường khác, tia sáng có thể bị khúc xạ.',
      'Phát biểu được định luật khúc xạ và nêu được chiết suất là gì.',
      'Giải thích được vì sao nhìn vật qua mặt nước thì thấy nó lệch chỗ.',
    ],
    content: [
      'Tia sáng bị gãy khúc tại mặt phân cách giữa hai môi trường trong suốt.',
      'Với hai môi trường cho trước, tỉ số sin i chia sin r không đổi.',
      'Chiết suất của một môi trường bằng tốc độ ánh sáng trong chân không chia cho tốc độ trong môi trường đó. Nước có n ≈ 1,33.',
      'Mắt luôn cho rằng ánh sáng đi thẳng, nên thấy vật nằm trên đường kéo dài của tia sáng cuối cùng tới mắt, chứ không phải chỗ thật.',
    ],
    formulas: [['sin i / sin r = n₂ / n₁', 'định luật khúc xạ ánh sáng'], ['n = c / v', 'chiết suất tuyệt đối']],
    lab: {
      name: 'Đồng xu hiện ra', tools: 'Cốc sứ không trong suốt, đồng xu, bình nước.',
      steps: ['Đặt đồng xu ở đáy cốc. Lùi lại tới khi thành cốc vừa che khuất đồng xu.', 'Giữ nguyên đầu, nhờ bạn rót nước từ từ vào cốc.', 'Ghi lại mực nước lúc nhìn thấy đồng xu.', 'Vẽ đường đi của tia sáng từ đồng xu tới mắt.'],
    },
    check: [
      ['Tia sáng từ không khí vào nước với góc tới 60°, góc khúc xạ 40°. Chiết suất của nước là bao nhiêu?', 'sin 60° : sin 40° ≈ 1,35.'],
      ['Đứng trên bờ muốn xiên cá thì nhắm vào đâu?', 'Nhắm xuống dưới chỗ nhìn thấy, vì cá thật ở sâu hơn.'],
    ],
    rlc: 'Ánh sáng là sóng điện từ. Tốc độ của nó trong một chất tuỳ vào chất đó phản ứng với điện trường và từ trường ra sao, cùng loại tính chất quyết định C của tụ và L của cuộn dây.',
    inGame: 'Chỗ nhìn thấy con bọ được tính bằng đúng định luật khúc xạ với n = 1,33. Tia nước được cho đi thẳng, bỏ qua trọng lực. Cá phun nước ngoài đời cũng phải tự bù độ lệch này.',
  },
  'nup-bong': {
    goals: [
      'Nêu được ánh sáng là một dạng của năng lượng.',
      'Biểu diễn được tia sáng và kể tên ba loại chùm sáng.',
      'Vẽ được vùng tối do nguồn sáng hẹp và do nguồn sáng rộng.',
    ],
    content: [
      'Ánh sáng truyền theo đường thẳng. Người ta vẽ đường truyền đó bằng một đường thẳng có mũi tên, gọi là tia sáng.',
      'Chùm sáng có thể song song, hội tụ hoặc phân kì.',
      'Nguồn sáng hẹp: sau vật chắn có vùng hoàn toàn không nhận được ánh sáng, gọi là vùng tối. Bóng rõ nét.',
      'Nguồn sáng rộng: ngoài vùng tối còn có vùng tối không hoàn toàn, chỉ nhận được một phần ánh sáng. Mép bóng bị nhoè.',
    ],
    lab: {
      name: 'Bóng nét và bóng nhoè', tools: 'Đèn pin nhỏ, đèn ống hoặc màn hình điện thoại sáng trắng, quả bóng nhỏ, tờ giấy trắng.',
      steps: ['Tắt đèn phòng. Đặt quả bóng giữa đèn pin và tờ giấy.', 'Quan sát mép bóng, rồi đưa quả bóng lại gần và ra xa đèn.', 'Thay đèn pin bằng đèn ống hoặc màn hình điện thoại.', 'Vẽ các tia sáng đi sát mép quả bóng để giải thích hai loại bóng.'],
    },
    check: [
      ['Vì sao trong phòng mổ người ta dùng dàn đèn nhiều bóng?', 'Nhiều đèn ở nhiều phía làm vùng tối của bàn tay gần như biến mất.'],
      ['Đưa vật chắn lại gần đèn thì bóng trên tường to lên hay nhỏ đi?', 'To lên, vì các tia sát mép vật toè ra rộng hơn.'],
    ],
    rlc: 'Ánh sáng đi thẳng vì bước sóng của nó rất ngắn. Sóng vô tuyến từ mạch LC cũng là sóng điện từ nhưng bước sóng dài hơn hàng triệu lần, nên lượn được qua mép đồi và mái nhà.',
    inGame: 'Vùng sáng được tính bằng cách kẻ tia từ đèn tới từng góc thùng, đúng luật truyền thẳng. Đèn ống được chia thành năm điểm sáng. Mèo bị phát hiện nhanh hay chậm là luật chơi.',
  },
  'guong-doi': {
    goals: [
      'Nêu được tính chất ảnh của vật qua gương phẳng.',
      'Dựng được ảnh của một vật qua gương phẳng.',
      'Vận dụng được định luật phản xạ trong vài trường hợp đơn giản.',
    ],
    content: [
      'Ảnh qua gương phẳng là ảnh ảo: nhìn thấy nhưng không hứng được trên màn chắn.',
      'Ảnh to bằng vật.',
      'Khoảng cách từ một điểm của vật tới gương bằng khoảng cách từ ảnh của điểm đó tới gương.',
      'Muốn dựng ảnh: kẻ đường vuông góc từ điểm tới gương rồi kéo dài thêm một đoạn bằng thế.',
    ],
    formulas: [['khoảng cách từ S\' tới gương = khoảng cách từ S tới gương', 'vật và ảnh đối xứng nhau qua mặt gương']],
    lab: {
      name: 'Ngọn nến thứ hai', tools: 'Tấm kính mỏng trong suốt, hai cây nến giống nhau, thước, tờ giấy trắng. Cẩn thận với lửa.',
      steps: ['Dựng tấm kính thẳng đứng trên giấy, đặt nến 1 phía trước rồi thắp sáng.', 'Nhìn qua kính, dời nến 2 (không thắp) ở phía sau cho tới khi nó như đang cháy.', 'Đo khoảng cách từ mỗi cây nến tới tấm kính.', 'Đặt một tờ giấy vào chỗ nến 2. Có hứng được ảnh ngọn lửa không?'],
    },
    check: [
      ['Bạn đứng cách gương 1,5 m. Ảnh của bạn cách bạn bao xa?', '3 m, vì ảnh cách gương 1,5 m ở phía bên kia.'],
      ['Vì sao chữ AMBULANCE trên đầu xe cứu thương được viết ngược?', 'Để tài xế xe trước nhìn qua gương chiếu hậu thì đọc xuôi.'],
    ],
    rlc: 'Người làm ăng ten cũng dùng ảnh gương: mặt đất dẫn điện giống như một tấm gương, nên một ăng ten dựng trên đất hoạt động như thể có thêm một nửa nữa ở dưới đất.',
    inGame: 'Vị trí của ảnh đúng theo phép đối xứng, kể cả khi gương xoay. Ma và ngọc chỉ hiện trong gương là luật chơi, ngoài đời vật nào có ảnh thì cũng nhìn thấy được trực tiếp.',
  },
  'tau-ngam': {
    goals: [
      'Nêu được lực đẩy Archimedes có phương, chiều như thế nào.',
      'Tính được độ lớn của lực đẩy Archimedes.',
      'Rút ra được điều kiện để một vật nổi lên hoặc chìm xuống.',
    ],
    content: [
      'Vật nhúng trong chất lỏng bị đẩy thẳng đứng từ dưới lên.',
      'Lực đẩy bằng trọng lượng của phần chất lỏng bị vật chiếm chỗ.',
      'Lực đẩy nhỏ hơn trọng lượng thì vật chìm, lớn hơn thì vật nổi lên.',
      'Nước mặn có trọng lượng riêng lớn hơn nước ngọt nên đẩy mạnh hơn.',
      'Tàu ngầm giữ nguyên thể tích, chỉ thay đổi trọng lượng bằng cách bơm nước vào hoặc ra. Cá thì làm ngược lại: đổi thể tích bong bóng.',
    ],
    formulas: [['Fᴀ = d·V', 'd là trọng lượng riêng của chất lỏng, V là thể tích phần chìm'], ['nổi lên khi Fᴀ > P, chìm xuống khi Fᴀ < P', '']],
    lab: {
      name: 'Quả trứng lơ lửng', tools: 'Cốc thuỷ tinh cao, quả trứng sống, muối, thìa, nước.',
      steps: ['Thả trứng vào nước máy, trứng chìm.', 'Vớt trứng ra, khuấy thêm từng thìa muối rồi thả lại.', 'Tìm lúc trứng lơ lửng ở giữa cốc.', 'Lúc đó lực đẩy và trọng lượng của trứng so với nhau thế nào?'],
    },
    check: [
      ['Vật có thể tích 2 dm³ chìm hẳn trong nước, d = 10 000 N/m³. Lực đẩy bằng bao nhiêu?', 'Fᴀ = 10 000 × 0,002 = 20 N.'],
      ['Tàu thép nặng hàng nghìn tấn sao vẫn nổi?', 'Vì thân tàu rỗng, chiếm chỗ rất nhiều nước nên lực đẩy đủ lớn.'],
    ],
    rlc: 'Phao bập bềnh trên mặt nước cũng là một dao động: nước đẩy lên, trọng lượng kéo xuống, ma sát với nước làm nó tắt dần. Phương trình của nó cùng dạng với mạch RLC.',
    inGame: 'Lực đẩy, trọng lượng và gia tốc tính đúng công thức, hai mũi tên dài đúng tỉ lệ. Khối lượng đồ vật được chọn cho dễ chơi, chênh lệch nước mặn được phóng to từ khoảng 3% lên 10%.',
  },
  'bap-benh': {
    goals: [
      'Mô tả được tác dụng làm quay của lực.',
      'Nêu được moment lực phụ thuộc độ lớn của lực và khoảng cách tới trục quay.',
      'Lấy được ví dụ về đòn bẩy và giải thích vì sao nó cho ta lợi về lực.',
    ],
    content: [
      'Lực có thể làm vật quay quanh một trục. Tác dụng đó đo bằng moment lực.',
      'Lực càng lớn thì moment càng lớn. Giá của lực càng xa trục thì moment cũng càng lớn.',
      'Đòn bẩy có điểm tựa O, cánh tay đòn là khoảng cách từ giá của lực tới O.',
      'Đòn bẩy loại 1 có điểm tựa ở giữa hai lực, như bập bênh, kéo cắt giấy. Loại 2 có điểm tựa ở một đầu, như xe cút kít.',
    ],
    formulas: [['M = F·d', 'moment lực (học kĩ ở lớp 10)'], ['F₁·d₁ = F₂·d₂', 'điều kiện để đòn bẩy nằm cân bằng']],
    lab: {
      name: 'Cân bằng cây thước', tools: 'Thước 30 cm, bút chì tròn, vài đồng xu giống nhau.',
      steps: ['Đặt thước lên bút chì sao cho nó nằm ngang.', 'Để 2 đồng xu cách trục 5 cm. Tìm chỗ đặt 1 đồng xu ở bên kia để thước cân bằng.', 'Đổi số đồng xu rồi làm lại, ghi khoảng cách.', 'Nhân số đồng xu với khoảng cách ở mỗi bên rồi so sánh.'],
    },
    check: [
      ['Anh nặng 40 kg ngồi cách trục 1 m. Em nặng 20 kg phải ngồi cách trục bao xa?', '2 m, vì 40 × 1 = 20 × 2.'],
      ['Vì sao tay nắm cửa đặt xa bản lề?', 'Cánh tay đòn dài nên chỉ cần lực nhỏ là đủ moment để mở cửa.'],
    ],
    rlc: 'Kim của đồng hồ đo điện quay được là nhờ moment: lực từ lên khung dây có dòng điện chạy qua tạo ra moment quay, lò xo tạo moment cản. Kim dừng ở chỗ hai moment bằng nhau.',
    inGame: 'Phép nhân cân nặng với khoảng cách là đúng luật moment. Bỏ qua trọng lượng của thanh gỗ, kể cả khi trục lệch khỏi giữa. Voi chỉ nặng gấp tám lần chuột là để tính nhẩm cho dễ.',
  },
  'cap-quang': {
    goals: [
      'Nêu được điều kiện để có phản xạ toàn phần.',
      'Tính được góc tới hạn.',
      'Giải thích được cách ánh sáng đi trong sợi quang và hiện tượng ảo ảnh.',
    ],
    content: [
      'Khi ánh sáng đi từ môi trường chiết suất lớn sang môi trường chiết suất nhỏ, tia khúc xạ lệch xa pháp tuyến hơn tia tới.',
      'Tăng góc tới tới một giá trị gọi là góc tới hạn thì tia khúc xạ biến mất, toàn bộ ánh sáng bị phản xạ lại.',
      'Sợi quang có lõi chiết suất lớn, vỏ chiết suất nhỏ hơn. Tia sáng đập vào thành dưới góc lớn hơn góc tới hạn nên cứ phản xạ mãi trong lõi.',
      'Ngày nắng, lớp không khí sát mặt đường nóng nên chiết suất nhỏ, ánh sáng bị phản xạ toàn phần tạo ra ảo ảnh vũng nước.',
    ],
    formulas: [['sin i_th = n₂ / n₁', 'góc tới hạn, với n₁ > n₂'], ['i ≥ i_th', 'điều kiện phản xạ toàn phần']],
    lab: {
      name: 'Tia nước dẫn sáng', tools: 'Chai nhựa trong, đinh để dùi lỗ, đèn pin hoặc laser yếu, chậu, phòng tối. Không chiếu laser vào mắt.',
      steps: ['Dùi một lỗ nhỏ gần đáy chai, bịt lại rồi đổ đầy nước.', 'Tắt đèn, mở lỗ cho nước chảy thành vòi cong.', 'Từ phía đối diện, chiếu đèn xuyên qua chai tới đúng lỗ.', 'Hứng tay ở cuối vòi nước. Vì sao ánh sáng đi cong theo nước?'],
    },
    check: [
      ['Thuỷ tinh n = 1,5 đặt trong không khí. Góc tới hạn bằng bao nhiêu?', 'sin i = 1 : 1,5 ≈ 0,667 nên i ≈ 42°.'],
      ['Chiếu sáng từ không khí vào nước có phản xạ toàn phần được không?', 'Không, vì đi từ chiết suất nhỏ sang chiết suất lớn.'],
    ],
    rlc: 'Internet cáp quang chở dữ liệu bằng ánh sáng, còn wifi và 4G chở bằng sóng vô tuyến do mạch dao động tạo ra. Cả hai đều là sóng điện từ, chỉ khác tần số.',
    inGame: 'Bán kính cong nhỏ nhất tính từ góc tới hạn bằng công thức (R − a)/(R + a) = n₂/n₁, với a là bán kính lõi. Sợi trong game to hơn sợi thật rất nhiều nên chỗ rò nhìn thấy được, tỉ lệ rò là ước chừng.',
  },
  'chem-mau': {
    goals: [
      'Nêu được ánh sáng trắng gồm nhiều màu, lăng kính tách chúng ra.',
      'Nêu được màu của vật phụ thuộc màu ánh sáng bị vật hấp thụ và phản xạ.',
      'Giải thích được vì sao vật đổi màu khi đổi ánh đèn.',
    ],
    content: [
      'Chiếu ánh sáng trắng qua lăng kính thì được dải màu từ đỏ tới tím.',
      'Ánh sáng đơn sắc chỉ có một màu, đi qua lăng kính không bị tách nữa.',
      'Dưới ánh sáng trắng, vật có màu nào là do nó phản xạ màu đó vào mắt và hấp thụ những màu còn lại.',
      'Vật đen hấp thụ hết mọi màu. Vật trắng phản xạ hết mọi màu.',
      'Tấm lọc màu lục chỉ cho ánh sáng lục đi qua.',
    ],
    formulas: [['màu nhìn thấy = màu của đèn và cũng là màu vật phản xạ được', 'cả hai điều phải đúng']],
    lab: {
      name: 'Kính lọc màu', tools: 'Giấy bóng kính đỏ và lục, đèn pin, vài tờ giấy hoặc hoa quả nhiều màu, phòng tối.',
      steps: ['Bọc giấy bóng kính đỏ vào đèn pin.', 'Trong phòng tối, chiếu vào từng món. Ghi lại màu bạn thấy.', 'Đổi sang giấy bóng kính lục, làm lại.', 'Món nào trông gần như đen? Vì sao?'],
    },
    check: [
      ['Chiếu đèn đỏ vào lá cây xanh trong phòng tối thì lá có màu gì?', 'Gần như đen, vì lá hấp thụ ánh sáng đỏ và không có ánh sáng lục để phản xạ.'],
      ['Vì sao áo đen phơi nắng nóng nhanh hơn áo trắng?', 'Áo đen hấp thụ gần hết ánh sáng, năng lượng đó biến thành nhiệt.'],
    ],
    rlc: 'Mỗi màu là một tần số. Vật chỉ đáp lại một số tần số nhất định, giống mạch cộng hưởng RLC chỉ đáp lại mạnh ở gần tần số riêng của nó.',
    inGame: 'Màu được rút gọn còn ba thành phần đỏ, lục, lam bật hoặc tắt. Hoa quả thật phản xạ cả một dải tần số nên dưới đèn đỏ vẫn còn thấy hơi mờ chứ không đen hẳn.',
  },
  'san-anh': {
    goals: [
      'Nêu được quang tâm, trục chính, tiêu điểm chính, tiêu cự của thấu kính.',
      'Vẽ được ảnh của vật qua thấu kính.',
      'Phân biệt được ảnh thật và ảnh ảo.',
    ],
    content: [
      'Thấu kính hội tụ có rìa mỏng, gom chùm sáng song song về tiêu điểm chính F. Thấu kính phân kì có rìa dày, làm chùm sáng toè ra.',
      'Tia qua quang tâm O đi thẳng. Tia song song với trục chính đi qua tiêu điểm chính.',
      'Vật ở ngoài tiêu cự của thấu kính hội tụ cho ảnh thật ngược chiều, hứng được trên màn.',
      'Vật lại gần thấu kính thì ảnh thật lùi ra xa. Máy ảnh phải dời ống kính theo để ảnh rơi đúng vào phim, gọi là lấy nét.',
    ],
    formulas: [['1/f = 1/d + 1/d\'', 'd là khoảng cách vật, d\' là khoảng cách ảnh thật (phần mở rộng)']],
    lab: {
      name: 'Hứng ảnh cửa sổ', tools: 'Kính lúp, tờ giấy trắng, thước, một cây nến hoặc bóng đèn nhỏ.',
      steps: ['Đứng trong phòng, dùng kính lúp hứng ảnh cửa sổ lên giấy. Dời kính tới khi ảnh rõ nét.', 'Đo khoảng cách từ kính tới giấy, đó gần đúng là tiêu cự.', 'Đặt bóng đèn cách kính 40 cm, tìm lại chỗ ảnh rõ nét. Ghi khoảng cách.', 'Đưa đèn lại gần hơn nữa. Tờ giấy phải dời về phía nào?'],
    },
    check: [
      ['Thấu kính f = 10 cm, vật cách 20 cm. Ảnh cách thấu kính bao xa?', '1/d\' = 1/10 − 1/20 = 1/20 nên d\' = 20 cm.'],
      ['Chụp phong cảnh rất xa thì phim đặt ở đâu?', 'Ngay gần tiêu điểm, vì tia sáng từ vật rất xa coi như song song.'],
    ],
    rlc: 'Dò nét ảnh giống dò đài: xoay từ từ, qua đúng chỗ thì rõ nhất, lệch hai bên đều mờ đi. Đường cong độ nét trong game có dạng gần giống đường cộng hưởng của mạch RLC.',
    inGame: 'Vị trí phim tính đúng công thức thấu kính với tiêu cự 50 mm, khoảng cách từ 1,1 tới 10 m. Độ nhoè tỉ lệ với độ lệch của phim. Thú dữ bỏ chạy vì đèn chớp là luật chơi, đừng thử ngoài đời.',
  },
  'ca-noc': {
    goals: [
      'Thực hiện được thí nghiệm chứng tỏ vật chịu lực cản khi chuyển động trong nước.',
      'Nêu được lực cản phụ thuộc diện tích mặt cản.',
      'Giải thích được vì sao cá, tàu thuyền có dáng thon.',
    ],
    content: [
      'Vật chuyển động trong nước chịu một lực cản, ngược với chiều chuyển động.',
      'Mặt cản càng lớn thì lực cản càng mạnh.',
      'Không khí cũng cản, nhưng yếu hơn nước nhiều. Vận động viên đua xe đạp cúi gập người để giảm mặt cản.',
      'Cá mập, cá kiếm, cá ngừ có thân thon nên bơi nhanh mà đỡ tốn sức.',
    ],
    lab: {
      name: 'Kéo tấm cản trong nước', tools: 'Chậu nước dài hoặc bồn rửa, nắp hộp nhựa phẳng, dây, lực kế hoặc dây chun kèm thước.',
      steps: ['Buộc dây vào nắp hộp, dựng đứng nắp để mặt phẳng hướng về phía kéo.', 'Kéo đều trong không khí, đọc số chỉ lực kế hoặc độ dãn dây chun.', 'Kéo với cùng tốc độ trong nước, đọc lại.', 'Xoay nắp nằm ngang theo hướng kéo rồi làm lần nữa. Lần nào nặng tay nhất?'],
    },
    check: [
      ['Lội dưới nước ngang ngực khó hơn đi trên bờ. Vì sao?', 'Nước cản mạnh hơn không khí, mà mặt cản lúc này là gần nửa thân người.'],
      ['Muốn dừng nhanh khi đang bơi thì làm gì?', 'Dựng người và xoè tay ra, mặt cản lớn lên nên lực cản mạnh hơn.'],
    ],
    rlc: 'Trong mạch RLC, điện trở R đóng vai lực cản. Lắc con lắc dưới nước thì nó tắt rất nhanh, giống mạch có R lớn. Trong không khí thì lắc lâu hơn, giống mạch có R nhỏ.',
    inGame: 'Game cho lực cản tỉ lệ với diện tích và với bình phương tốc độ. Phần diện tích có trong sách, phần bình phương là kiến thức mở rộng. Phồng lên thì mặt cản gấp sáu lần, con số này được chọn cho dễ thấy.',
  },
  'lan-xanh': {
    goals: [
      'Nêu được ý nghĩa vật lí của tốc độ.',
      'Tính được tốc độ từ quãng đường và thời gian.',
      'Kể và đổi được các đơn vị tốc độ thường dùng.',
    ],
    content: [
      'Tốc độ cho biết vật chuyển động nhanh hay chậm, bằng quãng đường đi được trong một đơn vị thời gian.',
      'Biết hai đại lượng thì tính được đại lượng thứ ba.',
      'Đơn vị thường dùng là m/s và km/h. 1 m/s = 3,6 km/h.',
      'Một số tốc độ: đi bộ 1,5 m/s, xe đạp 4 m/s, xe máy điện 7 m/s, ô tô 14 m/s, máy bay 200 m/s.',
      'Trên cả quãng đường, tốc độ tính được là tốc độ trung bình.',
    ],
    formulas: [['v = s / t', 'tốc độ'], ['s = v·t,   t = s / v', 'quãng đường và thời gian']],
    lab: {
      name: 'Đo tốc độ đi bộ của bạn', tools: 'Thước dây, phấn, đồng hồ bấm giây.',
      steps: ['Kẻ hai vạch cách nhau 10 m trên sân.', 'Đi bộ bình thường qua hai vạch, nhờ bạn bấm giờ. Làm ba lần rồi lấy trung bình.', 'Tính tốc độ ra m/s rồi đổi sang km/h.', 'Đoán thời gian đi từ nhà tới trường, rồi đi thật để kiểm tra.'],
    },
    check: [
      ['Đèn còn 8 giây nữa mới xanh, bạn cách ngã tư 120 m. Nên đi bao nhiêu?', '120 : 8 = 15 m/s, tức 54 km/h. Đi nhanh hơn thì tới nơi đèn vẫn đỏ. Ở phố giới hạn 50 km/h thì đi chậm hơn một chút, lúc tới đèn đã xanh rồi.'],
      ['Đi 5 km hết 30 phút. Tốc độ bằng bao nhiêu?', '10 km/h, khoảng 2,8 m/s.'],
    ],
    rlc: 'Đèn xanh lặp lại theo chu kì, muốn qua trót lọt thì phải tới đúng pha. Đẩy một mạch dao động cũng vậy: đẩy đúng nhịp thì biên độ lớn dần, lệch nhịp thì mất công.',
    inGame: 'Khoảng tốc độ xanh trên thước được tính bằng v = s/t từ quãng đường còn lại và giờ bật đèn. Tốc độ các xe lấy theo bảng 8.2 trong sách. Xe trong game đi được tới 28 m/s, ra đường thật thì phải theo biển báo và giữ khoảng cách.',
  },
  'voi-guoc': {
    goals: [
      'Nêu được áp suất sinh ra khi có áp lực tác dụng lên một diện tích bề mặt.',
      'Tính được áp suất, kể được các đơn vị áp suất.',
      'Nêu được cách tăng, giảm áp suất trong đời sống.',
    ],
    content: [
      'Áp lực là lực ép vuông góc với mặt bị ép.',
      'Áp suất bằng áp lực chia cho diện tích mặt bị ép.',
      'Đơn vị là paxcan: 1 Pa = 1 N/m². Còn dùng bar, atm, mmHg.',
      'Muốn tăng áp suất thì ép mạnh hơn hoặc thu nhỏ mặt bị ép: mũi đinh, lưỡi dao, ống hút đầu nhọn.',
      'Muốn giảm áp suất thì trải rộng mặt bị ép: bản xích xe tăng, móng nhà, ván trượt tuyết.',
    ],
    formulas: [['p = F / S', 'F tính bằng N, S tính bằng m², p tính bằng Pa']],
    lab: {
      name: 'Viên gạch trên bột', tools: 'Khay bột mì hoặc cát mịn, hộp chữ nhật nặng như hộp sữa đầy, thước.',
      steps: ['San phẳng mặt bột. Đặt hộp nằm xuống, đo vết lún.', 'San lại, dựng đứng cũng chiếc hộp đó, đo vết lún.', 'Chồng thêm một hộp nữa rồi đo.', 'Trong ba lần, lần nào áp lực đổi, lần nào diện tích đổi?'],
    },
    check: [
      ['Xe tăng nặng 350 000 N, xích chạm đất 1,5 m². Áp suất bằng bao nhiêu?', 'Khoảng 233 000 Pa.'],
      ['Ô tô nặng 25 000 N, bánh chạm đất 250 cm². Áp suất lớn hơn hay nhỏ hơn xe tăng?', '25 000 : 0,025 = 1 000 000 Pa, gấp hơn bốn lần xe tăng. Vì vậy xe tăng đi được trên đất mềm.'],
    ],
    rlc: 'Tụ điện cũng có chuyện diện tích: bản tụ càng rộng thì chứa được càng nhiều điện tích ở cùng một hiệu điện thế, tức là điện dung C càng lớn.',
    inGame: 'Áp suất tính đúng bằng lực chia diện tích: guốc 0,01 m², ván 1 m². Lực ép lúc rơi được cho tăng theo tốc độ, đây là ước chừng. Ngưỡng vỡ của gỗ, gạch, bê tông là số chọn cho dễ chơi.',
  },
  'vo-dap': {
    goals: [
      'Nêu được chất lỏng gây áp suất lên thành bình và mọi vật trong lòng nó.',
      'Nêu được áp suất tác dụng vào chất lỏng được truyền nguyên vẹn theo mọi hướng.',
      'Lấy được ví dụ về áp suất khí quyển và ứng dụng của nó.',
    ],
    content: [
      'Chất lỏng gây áp suất theo mọi phương. Càng sâu, áp suất càng lớn.',
      'Áp suất tác dụng lên chất lỏng trong bình kín được truyền nguyên vẹn đi mọi hướng. Máy nén thuỷ lực dùng điều này để biến lực nhỏ thành lực lớn.',
      'Không khí cũng có trọng lượng nên ép lên mọi vật, gọi là áp suất khí quyển.',
      'Giác mút dính tường, bình xịt, tiếng động trong tai khi lên cao đều do áp suất không khí.',
    ],
    formulas: [['p = d·h', 'd là trọng lượng riêng chất lỏng, h là độ sâu (phần mở rộng)']],
    lab: {
      name: 'Chai nước ba lỗ', tools: 'Chai nhựa 1,5 lít, đinh, băng dính, chậu.',
      steps: ['Dùi ba lỗ thẳng hàng ở ba độ cao khác nhau, dán băng dính kín lại.', 'Đổ đầy nước, đặt chai trên mép chậu rồi bóc băng dính cùng lúc.', 'So sánh ba tia nước: lỗ nào phun mạnh nhất?', 'Vặn chặt nắp chai lại. Vì sao nước chảy yếu dần rồi gần như ngừng?'],
    },
    check: [
      ['Vì sao đập thuỷ điện có chân dày hơn mặt?', 'Càng xuống sâu áp suất nước càng lớn nên chân đập phải chịu lực mạnh hơn.'],
      ['Nước có d = 10 000 N/m³. Ở độ sâu 20 m áp suất do nước gây ra bằng bao nhiêu?', '10 000 × 20 = 200 000 Pa, gần gấp đôi áp suất khí quyển.'],
    ],
    rlc: 'Hồ nước giống một chiếc tụ điện: mực nước là hiệu điện thế, dòng nước là dòng điện, lỗ thủng là điện trở. Nước càng cao thì chảy càng mạnh, vơi đi thì chảy yếu dần, giống tụ phóng điện.',
    inGame: 'Áp suất ở mỗi lỗ tính đúng p = d·h, 10 điểm ảnh là 1 mét. Lượng nước phun tỉ lệ với căn bậc hai của độ sâu, đúng định luật Torricelli ở bậc học cao hơn. Sức giữ của cái nút và lũ chuột là luật chơi.',
  },
  'chim-chum': {
    goals: [
      'Lấy được ví dụ về dẫn nhiệt, đối lưu, bức xạ nhiệt.',
      'Kể được vật dẫn nhiệt tốt, vật cách nhiệt tốt và công dụng.',
      'Vận dụng để giải thích cách giữ ấm, làm mát trong đời sống.',
    ],
    content: [
      'Nhiệt tự truyền từ chỗ nóng sang chỗ lạnh.',
      'Dẫn nhiệt: các hạt va chạm và truyền động năng cho nhau, vật tiếp xúc nhau thì có. Kim loại dẫn tốt, len và không khí dẫn kém.',
      'Đối lưu: dòng chất lỏng hoặc chất khí mang nhiệt đi, như gió thổi mát hoặc nước sôi cuộn lên.',
      'Bức xạ nhiệt: truyền bằng tia nhiệt, đi được cả trong chân không. Mặt sẫm, xù xì thì hấp thụ mạnh.',
      'Phích nước chặn cả ba cách bằng lớp chân không và mặt tráng bạc.',
    ],
    lab: {
      name: 'Đàn cốc chụm lại', tools: 'Bảy cốc giấy giống nhau, nước ấm khoảng 50 °C, nhiệt kế, quạt nhỏ.',
      steps: ['Rót nước ấm bằng nhau vào bảy cốc. Xếp sáu cốc chụm quanh một cốc ở giữa.', 'Đo nhiệt độ cốc giữa và một cốc ngoài rìa, ghi lại.', 'Bật quạt thổi nhẹ từ một phía trong 10 phút.', 'Đo lại cốc giữa, cốc đón gió, cốc khuất gió. Cốc nào nguội nhất?'],
    },
    check: [
      ['Vì sao mặc nhiều áo mỏng ấm hơn một áo dày?', 'Giữa các lớp áo có không khí, mà không khí dẫn nhiệt rất kém.'],
      ['Chạm tay vào thìa thép và thìa gỗ trong cùng một phòng, vì sao thìa thép lạnh hơn?', 'Hai thìa cùng nhiệt độ, nhưng thép dẫn nhiệt từ tay đi nhanh hơn nhiều.'],
    ],
    rlc: 'Nhiệt đi từ chỗ nóng sang chỗ lạnh giống dòng điện đi từ điện thế cao xuống điện thế thấp. Cốc nước nguội dần theo đường cong giống hệt đường tụ điện phóng qua điện trở.',
    inGame: 'Nhiệt truyền giữa hai con tỉ lệ với độ chênh nhiệt độ, gió lấy nhiệt tỉ lệ với độ chênh so với không khí. Thân nhiệt đổi nhanh hơn ngoài đời hàng trăm lần cho vừa một ván chơi. Bức xạ nhiệt không được tính.',
  },
  'truy-na': {
    goals: [
      'Mô tả được cấu tạo và cách sử dụng kính lúp.',
      'Tính được số bội giác từ tiêu cự.',
      'Vẽ được sơ đồ tỉ lệ để giải bài tập về thấu kính hội tụ.',
    ],
    content: [
      'Kính lúp là thấu kính hội tụ có tiêu cự ngắn, cỡ vài centimet.',
      'Đặt vật trong khoảng từ quang tâm O tới tiêu điểm F thì thấy ảnh ảo, cùng chiều, to hơn vật.',
      'Cách dùng: đặt kính sát vật rồi từ từ dịch ra xa cho tới khi nhìn rõ.',
      'Số ghi trên vành kính như 2×, 5×, 10× là số bội giác. Số càng lớn thì tiêu cự càng ngắn.',
    ],
    formulas: [['G = 25 / f', 'f tính bằng cm, 25 cm là khoảng nhìn rõ ngắn nhất']],
    lab: {
      name: 'Đo tiêu cự kính lúp', tools: 'Kính lúp, thước, giấy trắng, trang báo.',
      steps: ['Hứng ảnh cửa sổ ở xa lên giấy, đo khoảng cách từ kính tới giấy. Đó gần đúng là tiêu cự f.', 'Tính 25 : f rồi so với số ghi trên vành kính.', 'Đặt kính sát trang báo rồi nâng dần lên. Chữ thay đổi thế nào?', 'Nâng quá tiêu cự thì chữ ra sao? Đừng dùng kính lúp nhìn Mặt Trời.'],
    },
    check: [
      ['Kính lúp có f = 5 cm. Số bội giác bằng bao nhiêu?', 'G = 25 : 5 = 5, ghi là 5×.'],
      ['Vật đặt cách kính lúp 8 cm, tiêu cự 5 cm. Có thấy ảnh ảo phóng to không?', 'Không. Vật ở ngoài tiêu cự nên cho ảnh thật, ngược chiều.'],
    ],
    rlc: 'Nâng kính tới đúng chỗ thì hình rõ nhất, quá tay thì hỏng. Xoay núm dò đài cũng vậy: tới đúng tần số cộng hưởng của mạch LC thì tiếng rõ nhất.',
    inGame: 'Độ phóng đại trong kính đúng bằng số ghi trên vành, tiêu cự tính theo 25 : G. Kính tự nâng dần khi tay rê chậm, bỏ qua ảnh bị méo và mờ ở mép. Kính thật có số bội giác càng lớn thì mặt kính thường càng nhỏ.',
  },
};
