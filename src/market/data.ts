import type { Segment } from '../games/profiles';

/** Số liệu thị trường, thu thập ngày 25/12/2026. read = đã mở bài gốc đối chiếu; false = mới đọc phần tóm tắt trên trang tìm kiếm. */
export interface Fact { what: string; so: string; src: string; url: string; read: boolean }
export const FACTS: { group: string; rows: Fact[] }[] = [
  { group: 'Điện thoại', rows: [
    { what: 'Nửa đầu 2026, game phổ thông (casual) thu khoảng 11 tỉ USD, gần như đứng yên so với năm trước. Riêng giải đố thu 4,9 tỉ USD, hơn 44%.', so: 'Giải đố là nhóm đông và chịu chi nhất, nên có mười lăm game kiểu này.', src: 'AppMagic', url: 'https://appmagic.rocks/research/casual-report-H12026', read: true },
    { what: 'Nửa đầu 2026 có hơn 2.000 game xếp khối mới ra mắt, tăng 89%.', so: 'Ghép, xếp đang nóng nhưng rất chật. Muốn khác thì phải có luật riêng, không chỉ đổi hình.', src: 'AppMagic', url: 'https://appmagic.rocks/research/casual-report-H12026', read: true },
    { what: 'Hybrid-casual là mảng duy nhất tăng doanh thu mua trong game đáng kể, khoảng 20% một năm.', so: 'Công thức dễ sống: vào là chơi được ngay, sau mỗi chặng có một lựa chọn nâng cấp.', src: 'Sensor Tower, bản tóm lược của GameDev Reports', url: 'https://gamedevreports.substack.com/p/sensor-tower-state-of-gaming-2026', read: true },
    { what: 'Hill Climb Racing bản đầu, game hai nút từ 2012, vượt 2 tỉ lượt tải tháng 1/2026.', so: 'Vật lí lò xo, đà, thăng bằng tự nó đã vui và sống rất lâu.', src: 'Fingersoft', url: 'https://fingersoft.com/news/2026/01/15/hill-climb-racing-breaks-a-new-record-2-billion-downloads/', read: true },
  ] },
  { group: 'PC', rows: [
    { what: 'Slay the Spire 2 đạt đỉnh khoảng 575.000 người chơi cùng lúc trên Steam ba ngày sau khi ra mắt (tháng 3/2026), gấp hơn 13 lần đỉnh của Balatro.', so: 'Người chơi PC vẫn mê đấu bài tính nước đi. Định luật Ohm hợp làm luật bài vì phép nhân chia ngắn.', src: 'PC Gamer', url: 'https://www.pcgamer.com/games/roguelike/analysts-say-slay-the-spire-2-is-the-best-performing-deckbuilder-of-all-time-and-the-competition-isnt-close/', read: true },
    { what: 'Game roguelike trên Steam thu khoảng 400 triệu USD năm 2025, tăng 80%. Balatro bán hơn 7 triệu bản.', so: 'Mỗi ván một khác và chọn một trong ba món nâng cấp là lí do chơi lại tốt nhất, nên hai phần ba số game ở đây có.', src: 'Icon Era, dẫn số của Alinea và Playstack', url: 'https://icon-era.com/statistics/roguelike-sales/', read: true },
    { what: 'Vampire Survivors chỉ cần điều khiển hướng đi, còn tấn công tự động.', so: 'Bớt nút thì người mới vào được ngay. Các game ở đây chỉ cần rê tay và một hai nút.', src: 'The Conversation', url: 'https://theconversation.com/vampire-survivors-how-developers-used-gambling-psychology-to-create-a-bafta-winning-game-203613', read: true },
  ] },
  { group: 'Game trên web', rows: [
    { what: 'Poki có hơn 100 triệu người chơi mỗi tháng năm 2026, so với 10 triệu năm 2020. Kiểu người chơi hay gặp nhất: vào nhiều lần một ngày, mỗi lần 11 tới 20 phút, chơi hai ba game.', so: 'Ván ngắn, thua là chơi lại ngay, và có nhiều game cạnh nhau để nhảy qua lại.', src: 'Poki, State of Web Gaming 2026', url: 'https://poki.com/blog/state-of-web-gaming-report-2026', read: true },
    { what: 'Hypercasual và giải đố chiếm hơn 99% thời gian chơi game trên trình duyệt, riêng hypercasual 78,8%.', so: 'Trên web nên ưu tiên game một nút. Mười lăm game ở đây chỉ dùng đúng một nút.', src: 'Outlook Respawn', url: 'https://respawn.outlookindia.com/gaming/gaming-news/hypercasual-and-puzzle-titles-dominate-99-of-web-browser-gaming', read: true },
    { what: 'Nhóm tuổi đông nhất trên trình duyệt là 16 tới 24. Nhóm chỉ chơi trên trình duyệt thì đa phần từ 55 tuổi trở lên. Gần một nửa lượt chơi trên Poki là từ điện thoại.', so: 'Chữ phải to, nút phải lớn, chạy được bằng ngón tay.', src: 'Geeky Gadgets, dẫn khảo sát của Google và Kantar', url: 'https://www.geeky-gadgets.com/browser-gaming-is-growing-fast/', read: true },
  ] },
  { group: 'Việt Nam và giáo dục', rows: [
    { what: 'Tháng 5/2026 người Việt tải khoảng 121 triệu lượt game điện thoại, chi 23 triệu USD trong game.', so: 'Lượt tải rất nhiều mà chi rất ít: ở Việt Nam nên miễn phí, sống bằng quảng cáo hoặc bán cho trường.', src: 'PocketGamer.biz', url: 'https://www.pocketgamer.biz/vietnams-mobile-games-market-hits-121m-downloads-and-23m-in-revenue-during-may-2026/', read: false },
    { what: 'Doanh thu cả năm 2025 khoảng 825 triệu USD, chỉ 7 tới 10% người chơi trả tiền.', so: 'Bán trực tiếp cho học sinh khó, bán theo gói cho lớp học hợp lí hơn.', src: 'PocketGamer.biz', url: 'https://www.pocketgamer.biz/vietnams-mobile-games-market-reached-825m-in-revenue-in-2025', read: false },
    { what: 'Game giải đố, mô phỏng và arcade do người Việt làm được tải nhiều nhất thế giới trong các thể loại này.', so: 'Đội trong nước vốn mạnh ở đúng ba thể loại mà bộ game này dùng.', src: 'PocketGamer.biz', url: 'https://www.pocketgamer.biz/vietnamese-puzzle-simulation-and-arcade-games-are-most-downloaded-in-the-world/', read: false },
    { what: 'Thị trường học qua trò chơi ước 34,9 tỉ USD năm 2026, dự báo tăng khoảng 18% một năm.', so: 'Có chỗ cho game kèm bài học thật. Con số này là dự báo của một hãng nghiên cứu, nên coi là định hướng.', src: 'Mordor Intelligence', url: 'https://www.mordorintelligence.com/industry-reports/game-based-learning-market', read: true },
  ] },
];

/** Vì sao chọn cách thiết kế này cho từng nhóm người chơi. */
export const SEG_NOTES: Record<Segment, { where: string; need: string; rule: string }> = {
  nhanh: { where: 'Web và điện thoại, lúc chờ xe, giữa hai tiết học.', need: 'Hiểu trong ba giây, thua thì chơi lại ngay.', rule: 'Một nút, ván một hai phút, điểm hiện ngay từ những giây đầu.' },
  do: { where: 'Điện thoại, buổi tối ở nhà, chơi một mình.', need: 'Được nghĩ, không bị giục, thấy mình khéo.', rule: 'Không đồng hồ đếm ngược hoặc đếm rất nới, mỗi bàn một ý mới, phản ứng dây chuyền sướng tay.' },
  chien: { where: 'PC, mỗi lần ngồi nửa tiếng trở lên.', need: 'Tính trước vài nước, thử lối chơi khác mỗi ván.', rule: 'Chọn một trong ba món sau mỗi chặng, số hiện rõ để tính được, càng về sau càng khó.' },
  tay: { where: 'Học sinh, sinh viên trên cả PC lẫn điện thoại.', need: 'Thấy mình lên tay, khoe kỉ lục.', rule: 'Có bậc "chuẩn" và "gần chuẩn", chuỗi liên tiếp nhân điểm, tốc độ tăng dần.' },
  quan: { where: 'Máy tính bảng, PC, hợp chơi cùng gia đình hoặc trong lớp.', need: 'Bận rộn mà vẫn kiểm soát được.', rule: 'Khách có thanh kiên nhẫn, việc dồn lên từ từ, nâng cấp làm nhẹ tay hơn.' },
};

/** Nhận định của người làm, không phải số liệu: game nào đáng làm tiếp thành sản phẩm. */
export const BETS: { slug: string; why: string; risk: string }[] = [
  { slug: 'tha-tu', why: 'Đứng giữa ghép hai và thả rơi, hai kiểu chơi ai cũng quen. Luật nối tiếp, song song và cú phóng điện là thứ các game ghép quả không có.', risk: 'Thể loại rất chật. Cần thử giữ chân người chơi sớm trước khi làm thêm nội dung.' },
  { slug: 'dau-bai-ohm', why: 'Đã có chế độ dài Leo tháp Sét, và là game hợp Steam nhất. Nhóm PC chịu trả tiền trước cho game đấu bài hay.', risk: 'Cần thêm nhiều lá bài, tranh vẽ riêng cho từng lá và cân bằng dài hơi. Tốn công nhất trong các game kể ở đây.' },
  { slug: 'dan-bau', why: 'Nhạc cụ Việt làm luật chơi, khó lẫn với bất cứ game nào. Ván ngắn, hợp đăng lên cổng game web.', risk: 'Cần âm thanh đàn bầu thật và nhiều bài nhạc hơn thì mới đủ hay.' },
  { slug: 'xep-mach', why: 'Đã có 30 bàn vẽ tay trong chế độ dài Bàn thợ. Hợp lớp học hơn là Steam: đi kèm bài học đã viết sẵn, giáo viên nhìn là biết dạy bài nào.', risk: 'Phải thử với lớp học thật và xin góp ý giáo viên.' },
];

export const LIMITS = [
  'Điểm riêng của mỗi game được so với các game ghi ở dòng "Lấy ý từ" và những game người làm biết. Chưa rà hết các cửa hàng, nên có thể đâu đó đã có game giống.',
  'Ba nguồn của PocketGamer.biz chặn truy cập tự động nên mới đọc được phần tóm tắt. Nên mở lại trước khi trích dẫn chính thức.',
  'Không tìm được số liệu tuổi người chơi riêng cho Việt Nam. Phần chia nhóm dựa trên số liệu thế giới.',
  'Chưa đủ người chơi thật để biết nhóm nào hợp game nào. Độ khó mới được đo bằng người chơi giả lập.',
];
