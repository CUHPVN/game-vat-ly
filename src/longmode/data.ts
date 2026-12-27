import type { Direction } from '../core/campaign';

export { LONG } from './long';

export interface Tactic { do: string; why: string; where: string }
export interface Guide { want: string; quit: string; loop: [string, string, string]; tactics: Tactic[]; avoid: string; next: [string, string][] }
/** Phân tích từng hướng: người chơi muốn gì, bỏ vì sao, và mỗi cách giữ chân nằm ở đâu trong game. */
export const GUIDES: Record<Direction, Guide> = {
  puzzle: {
    want: 'Khoảnh khắc "à, ra thế". Người chơi muốn thấy mình thông minh hơn năm phút trước, và muốn tự tìm ra chứ không được mách.',
    quit: 'Bỏ khi kẹt một màn mà không còn đường nào khác, hoặc khi mấy màn liền chỉ là một ý lặp lại.',
    loop: ['Nhìn bàn, thử một ý, thấy sai chỗ nào', 'Xong ba bốn màn, học được một luật mới', 'Mở chương mới, quay lại lấy nốt sao'],
    tactics: [
      { do: 'Kẹt vẫn còn lối đi', why: 'Quyền tự chọn giữ người ta ở lại. Kẹt một màn mà bị khoá hết thì mất quyền đó.', where: 'Cả bốn bộ màn: qua một trong hai màn ngay trước là màn kế mở.' },
      { do: 'Mỗi chương một luật mới', why: 'Mới mà không choáng: luật cũ đã quen tay thì mới thêm luật kế.', where: 'Gôn: hút đẩy, cát nước, cửa màu, nối đất. San Điện: thứ tự, ngược cực, ổ pin, dây có hạn.' },
      { do: 'Sao là để quay lại, không phải để chặn', why: 'Người chơi giỏi có việc để làm, người mới không bị chặn.', where: 'Gôn: ba sao là ba việc riêng, làm ở ba lượt cũng được. Không màn nào đòi đủ sao mới mở.' },
      { do: 'Thử sai không mất gì', why: 'Sợ phạt thì người ta tra lời giải thay vì tự nghĩ.', where: 'Lùi lại không giới hạn ở San Điện và Xếp Mạch, lịch tàu còn nguyên sau khi đâm.' },
      { do: 'Gợi ý chỉ hé một bước', why: 'Đỡ bỏ cuộc mà vẫn còn phần để tự tìm.', where: 'Sa bàn và gôn hiện gợi ý sau ba lần thua. San Điện cho xem nước đầu, nhưng mất sao thứ ba.' },
    ],
    avoid: 'Không đếm giờ, không tính mạng, không bán lượt chơi.',
    next: [['tau-luon', 'Vẽ đường ray vốn đã là giải đố, chỉ cần bàn cố định'], ['co-nam-cham', 'Thế cờ "thắng trong hai nước"'], ['bi-bang', 'Mỗi màn một hàng bi chắn sẵn'], ['trung-hoa', 'Bàn cố định, tìm chuỗi dài nhất'], ['vit-qua-dam', 'Đầm vẽ sẵn, tìm tần số đưa cả đàn qua'], ['cap-quang', 'Thành phố vẽ sẵn, số mét cáp có hạn'], ['bap-benh', 'Bộ quả cân cho trước, cân cho bằng'], ['khu-pho', 'Khu phố vẽ sẵn thay cho sinh ngẫu nhiên'], ['nup-bong', 'Màn lén lút có đường đi thiết kế'], ['guong-doi', 'Phòng gương thiết kế tay'], ['trom-lissajous', 'Bảo tàng thiết kế tay, mỗi phòng một hình quét']],
  },
  roguelike: {
    want: 'Tự ghép ra một bộ bài không ai giống, rồi xem nó chạy. Thắng là do mình đọc tình huống giỏi hơn lần trước.',
    quit: 'Bỏ khi thấy thua do xui, khi ván nào cũng chọn cùng một thứ, hoặc khi một chuyến quá dài mà không nghỉ được.',
    loop: ['Một trận: tính ba lượt tới', 'Một chuyến: chọn đường, nhặt lá, bỏ lá', 'Nhiều chuyến: bậc tháp cao hơn, bộ bài mới'],
    tactics: [
      { do: 'Quái báo trước đòn', why: 'Thấy trước mà vẫn thua thì người ta nghĩ "tại mình", và muốn thử lại.', where: 'Leo tháp: số đòn sắp tới hiện trên đầu quái.' },
      { do: 'Mở khoá thêm lối chơi, không thêm sức mạnh', why: 'Tiến bộ nằm ở người chơi. Nếu chỉ số tự tăng thì thắng cũng nhạt.', where: 'Ba bộ bài khởi đầu và linh kiện mở dần theo số tầng đã leo.' },
      { do: 'Ngã vẫn có phần', why: 'Chuyến hỏng vẫn đẩy thanh tiến độ, nên bấm chơi lại dễ hơn.', where: 'Leo được tầng nào thì tầng đó được cộng dồn để mở khoá.' },
      { do: 'Dừng giữa chừng', why: 'Học sinh có mười phút vẫn chơi được một phần chuyến dài.', where: 'Thoát lúc nào cũng được, lần sau leo tiếp từ ô đang đứng.' },
      { do: 'Độ khó theo bậc', why: 'Người giỏi cần chỗ để leo mà không làm khổ người mới.', where: 'Mười bậc, mỗi bậc thêm một điều kiện. Máy chơi gần tối ưu thắng khoảng ba tới năm phần mười ở bậc 1, và một phần tám ở bậc 10.' },
    ],
    avoid: 'Không bán lá bài, không vòng quay may mắn.',
    next: [['bai-vecto', 'Đã có thẻ nhân điểm, chỉ thiếu bản đồ và nhiều thẻ hơn'], ['bi-dien', 'Pinball nhặt bi và cọc mới sau mỗi bàn'], ['cong-huong', 'Mỗi chuyến một bộ đạn tần số khác']],
  },
  roguelite: {
    want: 'Mỗi lần gục lại mạnh hơn một chút, và có lúc cả màn hình nổ tung vì bộ đồ mình ghép.',
    quit: 'Bỏ khi hai ba ván liền không mua nổi món gì, hoặc khi sức mạnh tới từ xưởng chứ không từ tay mình.',
    loop: ['Nửa phút: né, nhặt hạt', 'Một ván bốn phút: chọn thẻ, ghép đồ', 'Vài ván: mua đồ ở xưởng, sang bo mới'],
    tactics: [
      { do: 'Gục vẫn mang tiền về', why: 'Biến thua thành một bước tiến, bớt cảm giác phí công.', where: 'Viễn chinh giữ hết mạt đồng đã nhặt, về đích được thêm 25%.' },
      { do: 'Luôn thấy món kế tiếp ở gần', why: 'Càng gần đích người ta càng cố. Thẻ tích điểm được đóng sẵn vài dấu cũng được hoàn thành nhiều hơn.', where: 'Màn kết quả ghi số món mua được và mở thẳng xưởng.' },
      { do: 'Ghép đồ có công thức ghi rõ', why: 'Cho người chơi một kế hoạch để theo trong ván, thay vì bấm bừa.', where: 'Mỗi thẻ ghi luôn nó ghép được với gì.' },
      { do: 'Mỗi bo một kiểu sàn', why: 'Đổi luật di chuyển thì đổi cả lối chơi, không chỉ đổi màu.', where: 'Băng trơn, ô nóng, gió đẩy, và trùm cuối.' },
    ],
    avoid: 'Không năng lượng chờ hồi, không bắt xem quảng cáo để hồi sinh.',
    next: [['sung-giat', 'Đã bắn và nhặt nâng cấp, thêm xưởng và khu vực mới'], ['vuon-dien', 'Thủ thành, mở dần loại cây'], ['hai-dang', 'Mỗi đêm một bờ biển, nâng đèn giữa các đêm'], ['doan-electron', 'Gom quân, mở cổng mới'], ['tau-ngam', 'Lặn sâu dần, nâng vỏ tàu'], ['ran-dong', 'Rắn mọc phụ tùng khác nhau mỗi chuyến'], ['du-cat-canh', 'Đã có tiệm nâng cấp, thêm vùng đất mới'], ['doi-dan-duong', 'Hang sinh ngẫu nhiên, mở dần loại tiếng kêu']],
  },
  idle: {
    want: 'Thấy con số lớn lên nhờ quyết định của mình, và được nghỉ tay mà không thấy có lỗi.',
    quit: 'Bỏ khi khoảng chờ dài ra mà không có gì để chọn, hoặc khi món mua thêm không làm khác đi thứ nhìn thấy.',
    loop: ['Một ca hai mươi giây: gom, thả, xem nổ', 'Mười phút: mua vài món, lò nổ khác hẳn', 'Mỗi ngày: vào nhận phần của tổ trực đêm'],
    tactics: [
      { do: 'Nâng cấp nhìn thấy được', why: 'Phần thưởng là cảnh nổ to hơn, không chỉ con số.', where: 'Hạt dày hơn, chuỗi dài hơn, máy tự mồi: ca sau nổ khác hẳn ca trước.' },
      { do: 'Giá đặt theo thu nhập đo được', why: 'Giữ khoảng chờ giữa hai lần mua vừa đủ thèm.', where: 'Người chơi giả lập: lâu nhất 5 phút rưỡi là có thứ mới.' },
      { do: 'Cứ một lúc lại có rắc rối mới', why: 'Số to mãi thì chán, phải đổi bài toán.', where: 'Tám lò, mỗi lò thêm một điều kiện.' },
      { do: 'Tiền lúc vắng mặt có trần', why: 'Có quà khi quay lại nhưng không ai phải đặt chuông báo thức.', where: 'Tổ trực đêm gom tối đa 8 giờ. Nghỉ cả tuần cũng không mất gì.' },
    ],
    avoid: 'Không thông báo giục quay lại, không sự kiện hết hạn, không phạt vì vắng mặt.',
    next: [['lang-sang', 'Đã là game bấm và xây dần, thêm vùng và mốc lớn'], ['tha-tu', 'Xưởng ghép tụ chạy tự động'], ['co-la-dinh', 'Quả cầu lớn dần qua nhiều căn phòng']],
  },
  simulator: {
    want: 'Được làm một nghề thật và làm giỏi. Việc bận mà vẫn trong tầm tay, có sổ sách để nhìn lại.',
    quit: 'Bỏ khi ngày nào cũng như ngày nào, hoặc khi hỏng việc mà không hiểu vì sao.',
    loop: ['Vài giây: chỉnh cần gạt theo đường dự báo', 'Một ca hai phút rưỡi: qua một chuyện của ngày hôm đó', 'Một mùa: để dành tiền đầu tư, đổi cách vận hành'],
    tactics: [
      { do: 'Mỗi ca một chuyện riêng', why: 'Muốn biết mai có gì là lí do bấm "ca kế tiếp".', where: '48 ca có tên: Đêm giao thừa, Bão số 5, Nhật thực, Lò than cuối cùng.' },
      { do: 'Đầu tư là ra quyết định, không phải mua cho đủ', why: 'Cảm giác làm chủ tới từ chỗ phải bỏ cái này lấy cái kia.', where: 'Nắng gió đỡ tiền than nhưng làm lưới chao. Pin to thì đỡ chao nhưng đắt.' },
      { do: 'Hợp đồng tự chọn', why: 'Người chơi tự đặt độ khó cho mình mà không cần nút "khó".', where: 'Từ ca thứ ba có hai hợp đồng mời, nhận thêm tải để lấy thưởng, hoặc từ chối.' },
      { do: 'Có một câu chuyện dài', why: 'Cho người chơi thấy cả hai năm đi tới đâu.', where: 'Năm hai lò than nghỉ hưu dần, ca cuối giữ lưới gần như chỉ bằng nắng, gió, nước.' },
      { do: 'Sổ sách sau mỗi ca', why: 'Biết mình lỗ ở đâu thì mới muốn làm lại.', where: 'Kết quả ghi tiền bán, tiền nhiên liệu, tiền phạt mất điện.' },
    ],
    avoid: 'Bỏ ca vẫn có lương, không phá sản, không mất công trình đã xây.',
    next: [['bep-dien', 'Mở quán, thuê bếp, thêm món'], ['tiem-vong-mau', 'Tiệm sửa đồ có khách quen và kho hàng'], ['phu-song', 'Xây mạng cho cả tỉnh theo năm'], ['tram-bien-ap', 'Quản cả đường dây từ nhà máy về thôn'], ['benh-vien-dien', 'Phòng khám đồ điện, tuyển thợ'], ['dem-tiec', 'Công ty tổ chức tiệc'], ['doi-nang-luong', 'Dây chuyền xưởng tự xếp'], ['truy-na', 'Sổ vụ án nối nhau'], ['dong-dat', 'Mạng trạm báo động cả nước'], ['cau-ca', 'Hồ mới, cần mới, sổ cá'], ['do-kim-loai', 'Bản đồ kho báu và bảo tàng làng'], ['lan-xanh', 'Điều đèn cho cả thành phố'], ['xe-trung', 'Hãng chở hàng dễ vỡ'], ['hai-quan', 'Cửa khẩu có luật đổi theo ngày'], ['san-anh', 'Tạp chí thiên nhiên đặt ảnh']],
  },
};
/** Những game nên giữ ngắn. */
export const SHORT: { why: string; slugs: string[] }[] = [
  { why: 'Một nút, ván một hai phút. Hay ở chỗ thua là chơi lại ngay, kéo dài ra thì loãng.', slugs: ['dao-cuc', 'lat-song', 'nhay-tu', 'vuot-ai', 'thap-banh', 'canh-cut', 'dua-pin', 'danh-lua', 'phanh-tu', 'tha-keo', 'quy-dao', 'vuon-du', 'voi-guoc', 'ca-noc'] },
  { why: 'Nhạc và nhịp. Muốn dài thì cần thêm bài nhạc thật, không phải thêm luật.', slugs: ['chai-hat', 'dan-bau', 'luot-song', 'dong-co', 'dien-bao'] },
  { why: 'Khéo tay, tính điểm. Hợp đua kỉ lục với bạn hơn là chiến dịch dài.', slugs: ['cau-tu', 'san-sam', 'loc-bui', 'do-song', 'bong-ban-lc', 'ech-song', 'chem-mau', 'ca-ban', 'tha-hang', 'vo-dap', 'chim-chum', 'guong-ma'] },
  { why: 'Bản thân đã là hợp tuyển mười trò tí hon.', slugs: ['nam-giay'] },
];

export const RULES: [string, string][] = [
  ['Không giục', 'Không thông báo, không sự kiện hết hạn, không chuỗi ngày trong chế độ dài. Chuỗi ngày chỉ có ở mục Ba game hôm nay, đứt chuỗi thì đếm lại, không mất gì khác.'],
  ['Không phạt vắng mặt', 'Nghỉ bao lâu thì tiến trình vẫn y nguyên.'],
  ['Nhắc nghỉ', 'Ngồi liền 45 phút thì có một dòng nhắc nghỉ mắt.'],
  ['Không chạm tới ván thường', 'Kỉ lục, huy chương và luật cũ giữ nguyên. Có bài kiểm tra tự động cho việc này.'],
  ['Thứ gì giúp học thì để sẵn', 'Bài học vẫn mở được từ đầu, không phải chơi mới mở.'],
];

export interface Ref { what: string; so: string; src: string; url: string }
export const REFS: { group: string; rows: Ref[] }[] = [
  { group: 'Tâm lí người chơi', rows: [
    { what: 'Cảm giác tự chủ và cảm giác làm được trong game đi cùng với việc thấy vui và muốn chơi tiếp.', so: 'Mọi hướng đều phải có chỗ cho người chơi chọn, và có dấu hiệu rõ là mình đang giỏi lên.', src: 'Ryan, Rigby, Przybylski, 2006', url: 'https://www.doi.org/10.1007/S11031-006-9051-8' },
    { what: 'Thẻ rửa xe được đóng sẵn hai dấu có 34% khách hoàn thành, thẻ thường 19%, dù số lần phải rửa như nhau.', so: 'Cho người chơi thấy mình đã đi được một đoạn: gục vẫn có tiền, vào xưởng lần đầu là mua được ngay.', src: 'Nunes và Drèze, 2006', url: 'https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf' },
    { what: 'Càng gần phần thưởng, người ta càng cố nhanh hơn.', so: 'Luôn ghi món kế tiếp và khoảng cách còn lại.', src: 'Kivetz, Urminsky, Zheng, 2006', url: 'https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal' },
    { what: 'Khảo sát 66 game idle cho thấy chờ đợi được xem như một phần của trò chơi, và nhiều người khó chịu với việc trả tiền để khỏi chờ.', so: 'Có tổ trực đêm, có trần 8 giờ, không bán tăng tốc.', src: 'Phân loại game idle, kho của NSF', url: 'https://par.nsf.gov/servlets/purl/10061230' },
    { what: 'Bài tổng quan nhắc rằng nhiều nghiên cứu game dùng thuyết tự quyết khá hời hợt.', so: 'Coi phần tâm lí ở đây là gợi ý thiết kế, phải thử với người thật mới biết đúng không.', src: 'arXiv 2405.12639', url: 'https://arxiv.org/abs/2405.12639' },
  ] },
  { group: 'Steam', rows: [
    { what: 'Steam cho hoàn tiền trong 14 ngày nếu mới chơi dưới 2 giờ.', so: 'Đây là lí do mốc 2 giờ quan trọng. Game ngắn hơn vẫn bán được, nhưng chịu rủi ro hoàn tiền cao hơn.', src: 'Steam', url: 'https://store.steampowered.com/steam_refunds/' },
    { what: 'Năm 2025 có 608 trên 20.282 game mới đạt 1.000 đánh giá, khoảng 3%. Trong số đó: mô phỏng 43, idle 27, roguelike 22.', so: 'Mô phỏng và idle có cửa cho đội nhỏ. Nhưng 97% số game không tới được mốc này.', src: 'Zukowski, qua Automaton', url: 'https://automaton-media.com/articles/newsjp/20260129-414258/' },
    { what: 'Nodebuster, game idle vài giờ giá khoảng 3 euro, có chừng 14.000 đánh giá, 97% tốt.', so: 'Một ý gọn, vài giờ chơi, giá thấp là công thức gần nhất với Nhà máy dây chuyền.', src: 'Steam', url: 'https://store.steampowered.com/app/3107330/Nodebuster/' },
    { what: 'Người làm roguelite khuyên nâng cấp vĩnh viễn nên mở thêm lựa chọn hơn là chỉ cộng chỉ số.', so: 'Leo tháp chỉ mở khoá lối chơi. Viễn chinh có cộng chỉ số nhưng kèm chip và mạch ghép.', src: 'Bugnet', url: 'https://bugnet.io/blog/how-to-design-a-roguelite-meta-progression' },
  ] },
];

export const DOUBTS = [
  'Chưa đủ người chơi thật để biết các chế độ này giữ chân tới đâu. Số giờ có chữ "giả lập" là do một người chơi giả ngắm lệch, phản ứng chậm như người, chơi hết từ đầu tới cuối. Người thật có thể nhanh hơn hoặc chậm hơn nhiều.',
  'Số giờ của phần giải đố và Leo tháp là ước lượng theo số màn, chưa đo.',
  'Các bài nghiên cứu tâm lí mới đọc phần tóm tắt và trích đoạn, chưa đọc trọn bài.',
  'Không tìm thấy số liệu nào nói chơi lâu hơn thì bán được nhiều hơn. Mốc 2 giờ ở đây chỉ dựa vào chính sách hoàn tiền.',
  'Muốn lên Steam còn thiếu: nhạc và âm thanh riêng, tranh vẽ, tiếng Anh, bản cài cho máy tính, và thử với ít nhất vài chục người lạ.',
];
