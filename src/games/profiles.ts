/** Nhóm người chơi, rút ra từ src/market/data.ts. */
export const SEGMENTS = {
  nhanh: { name: 'Chơi nhanh', who: 'Người chơi web và điện thoại lúc rảnh vài phút, mọi tuổi. Một nút, một ngón tay, vào là hiểu.' },
  do: { name: 'Giải đố', who: 'Người thích suy nghĩ từng bước, không thích bị giục. Nhóm đông nhất trên điện thoại.' },
  chien: { name: 'Chiến thuật', who: 'Người chơi PC thích roguelike, đấu bài, thủ thành: tính trước vài nước, mỗi ván một khác.' },
  tay: { name: 'Khéo tay', who: 'Học sinh, sinh viên thích phản xạ, nhịp điệu, đua kỉ lục với bạn bè.' },
  quan: { name: 'Xoay xở', who: 'Người thích quản lí nhiều việc cùng lúc kiểu nấu ăn, mở tiệm.' },
} as const;
export type Segment = keyof typeof SEGMENTS;

export interface Profile {
  seg: Segment;
  /** Game tham khảo và điều đã học từ nó. */
  from: [string, string][];
  /** Hợp với ai, dùng lúc nào. */
  fit: string;
  /** Điểm riêng so với game gốc. */
  only: string;
}

export const PROFILES: Record<string, Profile> = {
  'doi-dan-duong': {
    seg: 'tay', from: [['Dark Echo (RAC7 Games)', 'vẽ âm thanh thành tia sáng trong bóng tối'], ['Flappy Bird (dotGears)', 'bay qua hang hẹp, ván ngắn, thua là chơi lại ngay']],
    fit: 'Học sinh lớp 7 học bài phản xạ âm, người thích game không khí tối và căng.',
    only: 'Mỗi tiếng kêu cho bạn nhìn thấy đường nhưng cũng đánh thức cú mèo. Vách đá dội âm rõ, rêu mềm nuốt âm: vật liệu quyết định bạn có thấy bẫy hay không.',
  },
  'dao-cuc': {
    seg: 'nhanh', from: [['Flappy Bird (dotGears)', 'một nút, khó ngay từ giây đầu'], ['Ikaruga (Treasure)', 'đổi cực để biến thứ nguy hiểm thành có lợi']],
    fit: 'Người chơi điện thoại lúc chờ xe, học sinh lớp 7 học bài nam châm.',
    only: 'Nút bấm không làm tàu bay lên mà đổi cực N/S. Cùng một đường ray, lúc thì hút bạn vào, lúc thì đẩy bạn ra.',
  },
  'cau-tu': {
    seg: 'tay', from: [['Máy gắp thú ở khu vui chơi', 'cảm giác vừa hụt vừa thèm gắp thêm'], ['World of Goo (2D Boy)', 'vật thể có trọng lượng, văng theo quán tính']],
    fit: 'Trẻ từ lớp 5 trở lên, chơi trên máy chiếu cả lớp cổ vũ cũng vui.',
    only: 'Lực hút bật tắt được, nên có thể quăng cả chùm sắt vào thùng. Ba nâng cấp là ba cách làm nam châm điện mạnh lên ngoài đời.',
  },
  'co-la-dinh': {
    seg: 'nhanh', from: [['Katamari Damacy (Namco)', 'lăn, dính đồ, to dần lên'], ['Hole.io (Voodoo)', 'ván hai phút, dọn sạch bản đồ']],
    fit: 'Người chơi nhanh mọi tuổi, học sinh lớp 8 học bài nhiễm điện.',
    only: 'Phải lăn trên thảm len để tích điện thì mới hút được đồ, và phải tránh kim loại vì chạm vào là mất sạch điện.',
  },
  'xep-mach': {
    seg: 'do', from: [['Block Blast! (Hungry Studio)', 'xếp ba khối một lượt lên bàn 8×8, không bị giục giờ'], ['Tetris', 'cảm giác xoá hàng']],
    fit: 'Người thích giải đố thong thả, cả phụ huynh. Đây là thể loại tăng mạnh nhất đầu năm 2026.',
    only: 'Không cần lấp đầy hàng, chỉ cần nối liền hai cực. Game giải mạch thật: ô có dòng điện chạy qua mới nổ, nhánh cụt ở lại, nhiều nhánh song song thì R nhỏ và điểm nhân lên.',
  },
  'khu-pho': {
    seg: 'do', from: [['Pipe Mania (The Assembly Line)', 'xoay, ghép ống cho dòng chảy'], ['Overcooked (Ghost Town Games)', 'khách chờ có đồng hồ đếm ngược']],
    fit: 'Người thích giải đố có chút áp lực, học sinh lớp 8 học mạch điện.',
    only: 'Đường nối phải thành vòng kín quay về nguồn, và một vòng qua nhiều nhà thì điện yếu đi: tham quá là không đóng được mạch.',
  },
  'benh-vien-dien': {
    seg: 'do', from: [['Dò mìn (Minesweeper)', 'mỗi con số là một manh mối'], ['Keep Talking and Nobody Explodes (Steel Crate Games)', 'máy móc cần xử lí trước khi hết giờ']],
    fit: 'Người thích suy luận. Hợp làm hoạt động khởi động đầu tiết học đo U và I.',
    only: 'Manh mối là số đo vôn kế thật. Biết đo ở giữa là tìm ra chỗ đứt trong 2–3 lần, đúng cách thợ điện làm.',
  },
  'ran-dong': {
    seg: 'nhanh', from: [['Rắn săn mồi (Nokia)', 'luật ai cũng biết'], ['Slither.io (Lowtech Studios)', 'rê chuột là rắn uốn theo']],
    fit: 'Ai từng chơi rắn săn mồi, học sinh lớp 9 học điện trở dây dẫn.',
    only: 'Dài ra không chỉ khó tránh mình mà còn làm điện yếu đi thật theo R = ρl/S. Đèn tắt là thua, nên phải nhặt đồng cho dây to ra.',
  },
  'dau-bai-ohm': {
    seg: 'chien', from: [['Slay the Spire (Mega Crit)', 'đấu bài theo lượt, thấy trước đòn của địch, thưởng sau mỗi trận'], ['Balatro (LocalThunk)', 'ghép bài cho khớp một con số để nhân điểm']],
    fit: 'Người chơi PC thích roguelike đấu bài, học sinh lớp 9 trở lên.',
    only: 'Bài không có số sát thương in sẵn. Cùng một lá, mắc song song thì thành đòn đánh, mắc nối tiếp thì thành khiên.',
  },
  'dem-tiec': {
    seg: 'quan', from: [['Overcooked (Ghost Town Games)', 'khách gọi dồn dập, tay làm không kịp'], ['Diner Dash', 'giữ khách khỏi bỏ về']],
    fit: 'Người thích game xoay xở, hợp chơi chung với gia đình.',
    only: 'Thứ thiếu không phải tay mà là công suất. Bật ấm nước thì phải tắt máy sấy, quá mức là cả nhà tối om.',
  },
  'hai-dang': {
    seg: 'tay', from: [['Plants vs. Zombies (PopCap)', 'địch tới theo đợt từ hai phía, chọn nâng cấp'], ["Luigi's Mansion (Nintendo)", 'đuổi ma bằng ánh sáng']],
    fit: 'Người thích hành động có không khí, chơi bằng chuột hoặc ngón tay đều được.',
    only: 'Không có nút bắn. Ánh sáng do tay bạn lắc nam châm sinh ra: ngừng tay là tối, lắc quá tay là cháy bóng.',
  },
  'thap-banh': {
    seg: 'nhanh', from: [['Stack (Ketchapp)', 'một chạm, chồng tầng, phần thừa bị cắt']],
    fit: 'Mọi người, ván dưới một phút, hợp thi điểm trong lớp.',
    only: 'Bánh không trôi đều mà dao động điều hoà: qua giữa rất nhanh, ra mép thì chậm. Tầng nào cũng có chu kì riêng phải bắt nhịp lại.',
  },
  'canh-cut': {
    seg: 'nhanh', from: [['Tiny Wings (Andreas Illiger)', 'đè để lao xuống dốc, thả để bay lên'], ["Alto's Adventure (Snowman)", 'cảnh tuyết, trượt mãi không dừng']],
    fit: 'Người thích cảm giác trôi, tốc độ. Một ngón tay là chơi được.',
    only: 'Có thước đo động năng và thế năng đổi chỗ cho nhau ngay trên màn hình. Pha lê tím nằm ở đáy dốc, đúng chỗ động năng lớn nhất, và chỉ đẩy mạnh khi bạn đang đè.',
  },
  'du-cat-canh': {
    seg: 'nhanh', from: [['Learn to Fly (Light Bringer Games)', 'phóng xa hơn mỗi lượt nhờ mua nâng cấp'], ['Trò đu tre hội làng', 'bối cảnh Việt Nam']],
    fit: 'Người thích nâng cấp dần, chơi đi chơi lại để phá kỉ lục.',
    only: 'Lực phóng không phải canh thanh lực mà do bạn nhún đúng nhịp nhiều lần: cộng hưởng là cách chơi, không phải lời giải thích.',
  },
  'xe-trung': {
    seg: 'tay', from: [['Hill Climb Racing (Fingersoft)', 'lái xe trên địa hình gồ ghề, giữ thăng bằng']],
    fit: 'Người thích game xe vật lí, một trong những dòng game điện thoại sống lâu nhất.',
    only: 'Bạn không lái mà chỉnh giảm xóc ngay lúc xe chạy. Mềm quá trứng nhảy mãi, cứng quá trứng nứt vì xóc thẳng.',
  },
  'luot-song': {
    seg: 'tay', from: [['Guitar Hero (Harmonix)', 'bắt nốt theo giai điệu, có chuỗi nhân điểm'], ['Dao động kí trong phòng thí nghiệm', 'màn hình và cách đọc']],
    fit: 'Người thích game nhạc nhưng ngại bấm nhanh.',
    only: 'Không bấm nốt mà uốn cả đường sóng: rê ngang là cao độ, rê dọc là độ to. Bạn nghe được chính sóng mình đang vẽ.',
  },
  'vit-qua-dam': {
    seg: 'do', from: [['Lemmings (DMA Design)', 'không điều khiển con vật, chỉ sửa môi trường cho chúng đi qua']],
    fit: 'Người thích giải đố nhẹ, hình ảnh êm mắt.',
    only: 'Công cụ duy nhất là hai nguồn sóng. Bạn tự tay làm ra dải nước lặng bằng giao thoa, hình sóng được tính thật từng điểm ảnh.',
  },
  'dan-bau': {
    seg: 'tay', from: [['Trò đập chuột ở khu vui chơi', 'nhìn đâu đánh đó, càng lúc càng nhanh'], ['Rhythm Heaven (Nintendo)', 'nhịp nhạc đi cùng thao tác']],
    fit: 'Người thích phản xạ, giáo viên dạy sóng dừng cần minh hoạ sống động.',
    only: 'Một thao tác tác động lên cả sợi dây cùng lúc. Chọn số bụng là chọn chỗ nào bị hất và chỗ nào an toàn.',
  },
  'san-sam': {
    seg: 'nhanh', from: [['GeoGuessr', 'đoán vị trí, càng sát càng nhiều điểm'], ['Bắn tàu (Battleship)', 'đánh dấu lên bản đồ chưa biết']],
    fit: 'Chơi theo nhóm, cả lớp cùng đếm giây.',
    only: 'Manh mối là khoảng im lặng giữa chớp và sấm. Đây là game mà tai và khả năng đếm quan trọng hơn mắt.',
  },
  'gon-culong': {
    seg: 'do', from: [['Angry Birds Space (Rovio)', 'đường bay cong quanh vật hút'], ['Desert Golfing (Justin Smith)', 'một cú kéo, một lỗ, chơi mãi']],
    fit: 'Người thích giải đố bằng cú đánh, mỗi lỗ dưới 30 giây.',
    only: 'Có cả vật hút lẫn vật đẩy, và bạn đổi được dấu điện tích của bóng giữa đường bay một lần mỗi cú đánh.',
  },
  'loc-bui': {
    seg: 'tay', from: [['Egg, dòng Game & Watch (Nintendo)', 'hứng đồ rơi bốn phía, nhanh dần'], ['Color Switch', 'màu quyết định đúng sai']],
    fit: 'Người thích phản xạ ngắn, học sinh lớp 11 học điện trường đều.',
    only: 'Một cần gạt điều khiển mọi hạt cùng lúc, nhưng hạt dương và hạt âm lệch ngược nhau. Phải tìm nhịp để cả hai cùng vào đúng thùng.',
  },
  'nhay-tu': {
    seg: 'nhanh', from: [['Tiao Yi Tiao, tức Jump Jump (Tencent)', 'giữ lâu nhảy xa, đáp giữa được thưởng']],
    fit: 'Người chơi điện thoại, ván một phút.',
    only: 'Lực nhảy tăng theo đường cong nạp tụ chứ không tăng đều, mỗi mái nhà là một tụ khác, và tham quá thì nổ.',
  },
  'tha-tu': {
    seg: 'do', from: [['Suika Game, tức trò ghép dưa hấu (Aladdin X)', 'thả đồ tròn, hai cái giống nhau chạm nhau thì gộp']],
    fit: 'Người thích game ghép, chơi thư giãn, mọi tuổi.',
    only: 'Gộp là phép ghép tụ song song: 1 + 1 = 2, 2 + 2 = 4 µF. Bấm phóng điện để tụ to nhất nổ, dọn chỗ quanh nó.',
  },
  'dua-pin': {
    seg: 'tay', from: [['Đồ chơi đua xe đường ray (slot car)', 'bóp ga trên đường ray, vào cua nhanh quá là văng'], ['F-Zero (Nintendo)', 'tăng tốc phải trả bằng năng lượng']],
    fit: 'Người thích đua xe nhưng chỉ muốn một nút.',
    only: 'Đối thủ thật là điện trở trong: ép ga liên tục thì pin nóng, điện áp tụt, xe chậm hơn cả người nhả ga đúng lúc.',
  },
  'dong-co': {
    seg: 'tay', from: [['Track & Field (Konami)', 'bấm để chạy đua với đối thủ'], ['Rhythm Heaven (Nintendo)', 'bấm đúng nhịp chứ không bấm nhiều']],
    fit: 'Thi hai người thay phiên, hợp giờ học động cơ điện.',
    only: 'Càng quay nhanh thì nhịp bấm càng dồn, nhịp do chính bạn tạo ra. Bấm sớm hay muộn quá là tự phanh mình.',
  },
  'phanh-tu': {
    seg: 'tay', from: [['Lunar Lander (Atari)', 'hạ cánh nhẹ nhàng, tiết kiệm nhiên liệu'], ['Downwell (Moppin)', 'rơi xuống giếng sâu, né hai bên']],
    fit: 'Người thích thử thách kiểm soát tốc độ.',
    only: 'Phanh từ chỉ mạnh khi đang rơi nhanh, rơi chậm thì gần như vô dụng. Không thể treo lơ lửng như tên lửa.',
  },
  'tram-bien-ap': {
    seg: 'quan', from: [['Mini Metro (Dinosaur Polo Club)', 'mạng lưới lớn dần tới lúc quá tải'], ['Trò chỉnh nước cho khách ở tiệm trà sữa', 'pha đúng mức khách gọi']],
    fit: 'Người thích quản lí, thích con số khớp nhau.',
    only: 'Chỉnh tỉ số vòng dây để điện ra đúng mức nhà cần. Nhà ở xa thì phải tăng áp trước, nếu không điện rơi rụng dọc đường.',
  },
  'do-song': {
    seg: 'tay', from: [['Câu cá trong Stardew Valley (ConcernedApe)', 'giữ khung trùng với con cá đang chạy']],
    fit: 'Người thích không khí điệp viên, chơi có tai nghe càng hay.',
    only: 'Độ rộng khung bắt sóng do bạn chọn: mạch nhọn nghe rõ gấp bội nhưng dễ trượt, mạch tù dễ bám mà lẫn tạp âm.',
  },
  'lat-song': {
    seg: 'nhanh', from: [['Geometry Dash (RobTop Games)', 'chạy theo nhạc, một nút, sai là trả giá'], ['VVVVVV (Terry Cavanagh)', 'lật trọng lực thay vì nhảy']],
    fit: 'Người thích nhịp nhanh, học sinh lớp 12 học chỉnh lưu.',
    only: 'Thứ bị lật là chính dòng điện. Bốn điốt là bốn nấc trợ giúp mua được, đủ bốn thì máy tự lật và bạn chuyển sang giữ tụ cho phẳng.',
  },
  'bong-ban-lc': {
    seg: 'tay', from: [['Pong (Atari)', 'bóng qua lại hai đầu bàn'], ['Lethal League (Team Reptile)', 'đánh trúng thì bóng càng nhanh, càng đáng sợ']],
    fit: 'Chơi nhanh, thi điểm với bạn.',
    only: 'Bạn đứng ở cả hai đầu bàn: tụ C và cuộn dây L. Bóng chính là năng lượng, đổi màu khi đổi dạng, và R ăn bớt sau mỗi lượt.',
  },
  'trom-lissajous': {
    seg: 'do', from: [['Phá khoá trong Skyrim (Bethesda)', 'xoay thật khẽ để tìm điểm mở'], ['Trò "được ăn cả, ngã về không"', 'đi tiếp hay mang tiền về']],
    fit: 'Người thích căng thẳng và liều, sinh viên sắp làm thí nghiệm về mạch RLC.',
    only: 'Ổ khoá là hình Lissajous thật trên dao động kí. Chơi xong là biết cách đo R, L, C trong phòng thí nghiệm.',
  },
  'cong-huong': {
    seg: 'chien', from: [['Vampire Survivors (poncle)', 'quái tràn tới, chọn nâng cấp sau mỗi đợt'], ['Peggle (PopCap)', 'khoảnh khắc nổ dây chuyền đã mắt']],
    fit: 'Người chơi PC thích sinh tồn, xây lối chơi.',
    only: 'Vũ khí là tần số. Quái không mất máu vì bị bắn mà tự rung tới vỡ khi bạn phát đúng tần số riêng của nó, rồi kéo cả bầy vỡ theo.',
  },
  'vuon-dien': {
    seg: 'chien', from: [['Plants vs. Zombies (PopCap)', 'giữ từng luống, mỗi loại cây trị một loại địch'], ['Kingdom Rush (Ironhide)', 'nâng cấp trụ giữa các đợt']],
    fit: 'Người thích thủ thành, học sinh lớp 8 vừa học các tác dụng của dòng điện.',
    only: 'Các trụ trên một luống mắc nối tiếp nên đặt thêm trụ làm cả luống yếu đi, thêm pin thì mạnh lên tới lúc nổ cầu chì. Trụ nào bị gặm đứt là cả luống tắt.',
  },
  'hai-quan': {
    seg: 'quan', from: [['Papers, Please (Lucas Pope)', 'soi giấy tờ, quyết định nhanh trong lúc hàng người dài ra'], ['Hidden Folks (Adriaan de Jongh)', 'tìm vật giấu trong tranh']],
    fit: 'Người thích game tìm đồ và làm thám tử, chơi được cùng gia đình.',
    only: 'Mỗi loại tia cho thấy một lớp khác của cùng chiếc vali. Tia X nhìn rõ nhất nhưng hại con vật, nên phải soi hồng ngoại trước.',
  },
  'san-dien': {
    seg: 'do', from: [['Các game Water Sort', 'rót qua rót lại giữa các ống'], ['Câu đố đong nước bằng hai bình', 'đạt đúng một mức với ít bước nhất']],
    fit: 'Người thích câu đố ngắn, không đồng hồ, nghĩ bao lâu cũng được.',
    only: 'Không chọn được rót bao nhiêu: hai bình luôn tự cân bằng mức, bình to kéo bình nhỏ theo. Có kiểu nối ngược cực làm điện trừ nhau.',
  },
  'tiem-vong-mau': {
    seg: 'quan', from: [['Papa\'s Pizzeria (Flipline)', 'phục vụ khách theo phiếu, khách chờ lâu thì bực'], ['Cook, Serve, Delicious! (Vertigo)', 'nhớ công thức thành phản xạ tay']],
    fit: 'Học sinh và thợ điện tử mới vào nghề muốn thuộc bảng màu điện trở.',
    only: 'Nhãn số trên lọ màu bong dần khi bạn bán giỏi. Chơi một lúc là thuộc bảng màu điện trở thật ngoài đời.',
  },
  'giu-nhip': {
    seg: 'quan', from: [['Mini Metro (Dinosaur Polo Club)', 'giữ hệ thống sống sót khi nhu cầu cứ tăng'], ['FTL (Subset Games)', 'chia công suất giữa các bộ phận trong lúc căng']],
    fit: 'Người thích mô phỏng, học sinh lớp 12, ai tò mò vì sao lưới điện phải đúng 50 Hz.',
    only: 'Thứ phải giữ là nhịp quay của rôto. Có đường dự báo để đoán trước, và nghe được lưới điện lên giọng hay xuống giọng.',
  },
  'vuot-ai': {
    seg: 'nhanh', from: [['Geometry Dash (RobTop), màn bay hình sóng', 'giữ để lên, nhả để xuống'], ['Jetpack Joyride (Halfbrick)', 'một nút, chạy mãi, nhặt đồ dẫn đường']],
    fit: 'Người chơi web và điện thoại thích game một nút. Học sinh lớp 12 học cảm kháng, dung kháng.',
    only: 'Độ cao chính là tần số, vệt sóng sau lưng dày thưa theo độ cao. Hình dạng cửa nào cũng do linh kiện thật quyết định, nhìn kí hiệu là biết phải đi đâu.',
  },
  'bai-vecto': {
    seg: 'chien', from: [['Balatro (LocalThunk)', 'xếp bộ lấy điểm nhân hệ số, gắn thẻ đổi luật giữa các vòng'], ['Slay the Spire (Mega Crit)', 'chọn một trong ba phần thưởng để dựng lối chơi']],
    fit: 'Người mê đấu bài trên PC, học sinh lớp 12 thấy giản đồ vectơ khó hình dung.',
    only: 'Lá bài là mũi tên có hướng. Bộ bài mạnh nhất lại là bộ triệt tiêu nhau, và phép tính Pytago nằm ngay trong cách tính điểm.',
  },
  'bay-nhieu': {
    seg: 'chien', from: [['Vampire Survivors (poncle)', 'chỉ điều khiển chạy, vũ khí tự đánh, lên cấp chọn một trong ba'], ['Brotato (Blobfish)', 'ván ngắn, dựng bộ đồ khác nhau mỗi lần']],
    fit: 'Người chơi PC thích roguelike ván ngắn năm phút.',
    only: 'Ba vũ khí là ba linh kiện thật. Ghép L với C thì mạch tự dao động, chu kì đổi theo √(LC): lên cấp thì sóng mạnh hơn nhưng thưa hơn.',
  },
  'chai-hat': {
    seg: 'nhanh', from: [['Perfect Slices và các game "canh vừa đủ" trên điện thoại', 'giữ rồi nhả đúng lúc, xong ngay trong vài giây'], ['Rhythm Heaven (Nintendo)', 'mỗi thao tác đúng góp một nốt vào bài hát']],
    fit: 'Học sinh lớp 7, trẻ em chơi cùng bố mẹ, lớp học có loa.',
    only: 'Bạn chơi bằng tai: tiếng rót nước cao dần báo sắp tới vạch. Chai rót lệch thì lúc hát lại nghe lệch thật, nên lỗi của mình thành trò cười.',
  },
  'co-nam-cham': {
    seg: 'chien', from: [['Into the Breach (Subset Games)', 'địch báo trước nước đánh, mình xô đẩy chứ không cần tiêu diệt'], ['Cờ vua đánh thế', 'mỗi lượt ít nước nhưng phải tính kĩ']],
    fit: 'Người chơi PC thích chiến thuật theo lượt, không cần nhanh tay.',
    only: 'Hai xe khác cực nên cùng một robot, xe này đẩy thì xe kia hút. Không có vũ khí nào khác ngoài lực từ, và mũi tên cho thấy trước kết quả.',
  },
  'vuon-du': {
    seg: 'nhanh', from: [['Stickman Hook (Madbox)', 'giữ để bám, nhả để bay, chơi được bằng một ngón'], ['Tiny Wings (Andreas Illiger)', 'canh đúng lúc đổi độ cao lấy tốc độ']],
    fit: 'Người chơi điện thoại mọi tuổi, học sinh lớp 11 học về con lắc.',
    only: 'Sợi dây là con lắc thật: dây dài thì đu chậm, dây ngắn thì đu nhanh, và số đo T hiện ngay trên cành. Buông đẹp là buông lúc động năng còn nhiều nhất.',
  },
  'ech-song': {
    seg: 'nhanh', from: [['Crossy Road (Hipster Whale)', 'bấm để nhảy một ô, đứng lâu thì bị chim bắt'], ['Frogger (Konami)', 'ếch qua sông trên vật nổi, sai nhịp là ướt']],
    fit: 'Người chơi web và điện thoại, học sinh lớp 11 hay nhầm bước sóng với chu kì.',
    only: 'Cả bàn chơi là một đường sin đang chạy. Cú nhảy xa dài đúng một bước sóng, nên hiểu chữ "cùng pha" là có ngay một đường thoát an toàn.',
  },
  'doan-electron': {
    seg: 'nhanh', from: [['Count Masters (Freeplay)', 'đoàn quân chạy qua cổng cộng và nhân'], ['Mob Control (Voodoo)', 'nhìn đám đông phình to rồi tràn vào đích']],
    fit: 'Người hay gặp loại game này trong quảng cáo, học sinh lớp 11 học cường độ dòng điện.',
    only: 'Đám đông chính là dòng điện. Vào đoạn dây hẹp thì cả đoàn tự dàn mỏng và chạy nhanh lên, đúng như công thức I = n·e·S·v.',
  },
  'bep-dien': {
    seg: 'quan', from: [['Overcooked (Ghost Town Games)', 'nhiều nồi cùng lúc, chậm tay là cháy bếp'], ['Cooking Fever (Nordcurrent)', 'phiếu gọi món, khách chờ có hạn, nâng cấp bếp']],
    fit: 'Người thích game nấu ăn, gia đình muốn hiểu hoá đơn tiền điện.',
    only: 'Món ăn chín theo đúng số Wh chứ không theo giờ cố định. Bạn tự đổi giữa nấu nhanh tốn công suất và nấu chậm mà an toàn, và cuối ngày biết mình dùng mấy số điện.',
  },
  'danh-lua': {
    seg: 'tay', from: [['CSR Racing (NaturalMotion)', 'cả cuộc đua nằm ở lúc bấm đúng vạch'], ['OutRun (Sega)', 'chạy đua với đồng hồ, tới trạm được cộng giờ']],
    fit: 'Người mê xe máy, học sinh lớp 12, học viên nghề sửa xe.',
    only: 'Phải tính hai mốc trong một nhịp: lúc bắt đầu nạp và lúc nhả. Máy quay càng nhanh thì càng ít thời gian nạp, đúng nỗi khổ của bộ đánh lửa thật.',
  },
  'phu-song': {
    seg: 'quan', from: [['Mini Metro (Dinosaur Polo Club)', 'thành phố mọc dần, mỗi tuần thêm một món'], ['Islanders (Coatsink)', 'đặt công trình, nhìn vòng ảnh hưởng để tính chỗ']],
    fit: 'Người thích quy hoạch nhẹ nhàng, học sinh thắc mắc vì sao điện thoại mất sóng.',
    only: 'Vừa là bài toán che kín bản đồ, vừa là bài toán tô màu: hai vùng chồng nhau phải khác kênh. Nhà mất sóng nói rõ lí do, do xa, do nhiễu hay do nghẽn.',
  },
  'cau-ca': {
    seg: 'tay', from: [['Ridiculous Fishing (Vlambeer)', 'thả lưỡi câu xuống thật sâu, càng sâu càng gặp cá quý'], ['Sega Bass Fishing (Sega)', 'canh lực căng dây khi cá vùng vẫy']],
    fit: 'Người thích game thư giãn nhưng vẫn cần khéo tay, trẻ từ lớp 6.',
    only: 'Thanh lực căng là một cái lực kế lò xo thật, chia vạch niutơn và giãn đúng theo lực. Cần câu cong bao nhiêu thì số chỉ bấy nhiêu.',
  },
  'trung-hoa': {
    seg: 'do', from: [['Two Dots (Playdots)', 'kéo ngón tay nối các chấm, có số lượt mỗi bàn'], ['Best Fiends (Seriously)', 'chuỗi càng dài thưởng càng lớn']],
    fit: 'Người chơi ghép hình trên điện thoại, học sinh mới làm quen số âm.',
    only: 'Không ghép cùng màu mà ghép cho tổng bằng 0. Một hạt −3 lẻ loi thành cơ hội gom ba hạt cộng để kéo chuỗi dài.',
  },
  'dien-bao': {
    seg: 'tay', from: [['ZType (PhobosLab)', 'gõ đúng chữ trên mục tiêu trước khi nó lao tới'], ['Duolingo', 'chữ mới được lặp lại nhiều, thuộc rồi thì thôi nhắc']],
    fit: 'Người thích học một kĩ năng thật, hướng đạo sinh, người thích game một nút.',
    only: 'Chơi xong là thuộc mã Morse thật. Gợi ý tự biến mất với từng chữ bạn đã thuộc, không cần chọn độ khó.',
  },
  'lang-sang': {
    seg: 'quan', from: [['Cookie Clicker (Orteil)', 'bấm tay lúc đầu rồi mua máy làm thay'], ['AdVenture Capitalist (Hyper Hippo)', 'chọn mua món nào trước để lớn nhanh nhất']],
    fit: 'Người thích game bấm và xây dần, chơi được bằng một tay.',
    only: 'Có điểm kết: hơn ba phút là xong chứ không kéo dài vô tận. Mỗi máy phát có thời tiết riêng, và bạn thấy rõ bao nhiêu điện mất trên dây.',
  },
  'tha-keo': {
    seg: 'nhanh', from: [['Cut the Rope (ZeptoLab)', 'cắt dây cho kẹo rơi vào miệng bé quái'], ['Stack (Ketchapp)', 'chỉ một nút, ăn thua ở lúc bấm']],
    fit: 'Mọi lứa tuổi, hợp chơi vài phút trên điện thoại.',
    only: 'Kẹo rời dây với đúng vận tốc của con lắc lúc đó. Đường chấm báo trước ngắn dần theo màn, cuối cùng bạn đoán được bằng mắt.',
  },
  'dong-dat': {
    seg: 'do', from: [['GeoGuessr', 'suy luận từ manh mối rồi ghim một điểm lên bản đồ'], ['Missile Command (Atari)', 'giữ cho các thành phố không bị trúng']],
    fit: 'Người thích suy luận nhanh, học sinh lớp 11 học về sóng.',
    only: 'Thông tin tới dần theo tốc độ sóng thật. Đợi đủ ba vòng thì chắc chắn, đoán từ hai vòng thì cứu được nhiều người hơn.',
  },
  'bi-dien': {
    seg: 'tay', from: [['3D Pinball: Space Cadet (Cinematronics)', 'gạt bi và thắp đèn trên bàn'], ['Ikaruga (Treasure)', 'một nút đổi cực, thứ đang hại bạn thành thứ có lợi']],
    fit: 'Người lớn từng mê pinball trên Windows, học sinh lớp 11.',
    only: 'Viên bi đổi dấu được giữa đường bay. Cả bàn là một bản đồ điện thế có màu, trũng thì hút, đồi thì đẩy, và cột năng lượng chạy đúng theo đó.',
  },
  'nam-giay': {
    seg: 'nhanh', from: [['WarioWare (Nintendo)', 'loạt trò vài giây, chỉ hô một mệnh lệnh'], ['Dumb Ways to Die (Metro Trains Melbourne)', 'trò nhỏ nối nhau, nhanh dần, hỏng vài lần là hết']],
    fit: 'Chơi cả lớp chuyền tay nhau, người chỉ có một phút rảnh.',
    only: 'Mười trò đều là thao tác thật trên dao động kí và mạch RLC, nên ôn được cả bài thực hành mà không phải đọc chữ nào dài.',
  },
  'bi-bang': {
    seg: 'chien', from: [['Mario & Sonic tại Thế vận hội mùa đông (Sega)', 'ném bi đá rồi quét băng cho nó đi tới'], ['8 Ball Pool (Miniclip)', 'đấu theo lượt, tính đường va chạm']],
    fit: 'Người thích đấu trí từng lượt, chơi thong thả, từ lớp 6 trở lên.',
    only: 'Bạn điều khiển ma sát chứ không điều khiển viên bi. Băng nhám và băng bóng đổi chỗ mỗi ván, và máy cũng phải tính theo đúng mặt băng đó.',
  },
  'doi-nang-luong': {
    seg: 'quan', from: [['Overcooked (Ghost Town Games)', 'khách sốt ruột, làm nhanh kẻo họ bỏ đi'], ['Flow Free (Big Duck Games)', 'kéo một đường liền, tránh chỗ vướng']],
    fit: 'Người thích game phục vụ khách, học sinh lớp 6 học về các dạng năng lượng.',
    only: 'Không có công thức để thuộc: bạn tự tìm đường đổi năng lượng, và mỗi jun bị hao đều hiện ra thành nhiệt làm nóng xưởng.',
  },
  'chay-tau': {
    seg: 'do', from: [['Mini Metro (Dinosaur Polo Club)', 'bản đồ tối giản, tàu dày dần lên'], ['Conduct THIS! (Northplay)', 'cho tàu dừng đúng lúc để khỏi đâm nhau']],
    fit: 'Người thích sắp xếp và lập kế hoạch, dân mê tàu hoả.',
    only: 'Bạn không lái tàu mà sửa đồ thị quãng đường – thời gian. Nhìn thấy tai nạn trước cả chục giây, đúng cách người điều độ đường sắt làm việc.',
  },
  'guong-ma': {
    seg: 'nhanh', from: [['Luigi\'s Mansion (Nintendo)', 'dùng ánh sáng để trị ma'], ['The Legend of Zelda: Ocarina of Time (Nintendo)', 'khiên gương hắt tia sáng vào mục tiêu']],
    fit: 'Người thích phản xạ nhanh, học sinh lớp 7.',
    only: 'Không được ngắm thẳng vào kẻ địch. Phải ngắm vào chính giữa nguồn sáng và mục tiêu, mà nguồn sáng lại luôn di chuyển.',
  },
  'tau-luon': {
    seg: 'tay', from: [['Line Rider (Boštjan Čadež)', 'vẽ đường cho nhân vật trượt theo'], ['RollerCoaster Tycoon (Chris Sawyer)', 'tàu lượn đủ đà thì mới qua được đỉnh']],
    fit: 'Người thích game sáng tạo và tốc độ, học sinh lớp 9.',
    only: 'Vẽ ray ngay lúc tàu đang chạy, và luôn thấy vạch cơ năng cùng hai cột động năng, thế năng đổi chỗ cho nhau.',
  },
  'ca-ban': {
    seg: 'tay', from: [['Duck Hunt (Nintendo)', 'ngắm bắn những con bay ngang'], ['Hungry Shark Evolution (Ubisoft)', 'luôn đói, phải ăn liên tục mới sống']],
    fit: 'Người thích game bắn nhẹ nhàng, học sinh lớp 9.',
    only: 'Mục tiêu bạn thấy không phải là chỗ cần bắn. Độ lệch tính theo định luật khúc xạ và đổi theo chỗ bạn đứng.',
  },
  'quy-dao': {
    seg: 'nhanh', from: [['Super Mario Galaxy (Nintendo)', 'nhảy từ hành tinh nhỏ này sang hành tinh khác'], ['Temple Run (Imangi Studios)', 'luôn có thứ đuổi sau lưng']],
    fit: 'Người có vài phút rảnh, chơi bằng một ngón tay.',
    only: 'Bóng của nhân vật dưới đất cho thấy chuyển động tròn và dao động điều hoà là một, đúng cách sách lớp 11 định nghĩa pha và tần số góc.',
  },
  'do-kim-loai': {
    seg: 'quan', from: [['SteamWorld Dig (Image & Form)', 'đào, bán, nâng cấp đồ nghề'], ['Dave the Diver (Mintrocket)', 'ham lấy thêm một món hay quay về cho kịp']],
    fit: 'Người thích khám phá thong thả, người chơi có đeo tai nghe.',
    only: 'Tai quan trọng hơn mắt. Tiếng máy dò là tần số lệch của mạch LC, cao hay trầm cho biết vàng hay sắt trước khi đào.',
  },
  'nup-bong': {
    seg: 'tay', from: [['Metal Gear (Konami)', 'lén sau lưng lính gác, chui vào thùng giấy khi bí'], ['Robbery Bob (Level Eight)', 'lẻn vào nhà, lấy đủ đồ rồi chuồn']],
    fit: 'Người thích hồi hộp mà không thích bắn nhau, học sinh lớp 7.',
    only: 'Bóng tối được tính từ đường đi của tia sáng, không vẽ sẵn. Đèn ống tạo ra dải nửa tối, đứng đó chỉ an toàn một nửa.',
  },
  'guong-doi': {
    seg: 'tay', from: [['Pac-Man (Namco)', 'nhặt đồ trong lúc bị ma đuổi'], ['Nhà gương ở hội chợ', 'nhìn đâu cũng thấy mình mà không biết đi lối nào']],
    fit: 'Người thích thử thách trí não, chơi từng ván ngắn.',
    only: 'Thứ cần nhặt và thứ cần tránh đều vô hình ở phía thật. Phải lật ngược hình trong đầu, và cái gương còn xoay dần.',
  },
  'tau-ngam': {
    seg: 'quan', from: [['Motherload (XGen Studios)', 'đi xuống sâu lấy đồ quý, về bán rồi nâng cấp'], ['Subnautica (Unknown Worlds)', 'ham thêm một món thì hết dưỡng khí']],
    fit: 'Người thích khám phá và tính toán lời lỗ.',
    only: 'Không có nút lên xuống. Bạn chỉ đổi trọng lượng của tàu, còn nổi hay chìm là do lực đẩy của nước quyết định, và mỗi thỏi vàng nhặt lên làm tàu ì hơn thấy rõ.',
  },
  'bap-benh': {
    seg: 'do', from: [['Tricky Towers (WeirdBeard)', 'xếp đồ lên cao mà không được đổ'], ['Trò bập bênh ở sân trường', 'bạn nhỏ ngồi xa nâng được bạn to ngồi gần']],
    fit: 'Người thích tính nhẩm, học sinh lớp 8, chơi cả nhà cùng góp ý.',
    only: 'Cho thăng bằng sớm thì an toàn, chờ thêm vài con nữa thì điểm cao gấp nhiều lần. Về sau trục quay lệch khỏi giữa nên hai bên không còn đều.',
  },
  'cap-quang': {
    seg: 'quan', from: [['Mini Motorways (Dinosaur Polo Club)', 'nối nhà mới mọc lên với phần còn lại của thành phố'], ['Flight Control (Firemint)', 'dùng ngón tay vẽ đường đi, càng lúc càng nhiều']],
    fit: 'Người thích vẽ và sắp xếp, dùng màn hình cảm ứng càng hay.',
    only: 'Nét vẽ được chấm bằng vật lí: bán kính cong nhỏ nhất tính từ góc tới hạn của sợi quang, chỗ nào gắt hơn là thấy ánh sáng lọt ra ngay chỗ đó.',
  },
  'chem-mau': {
    seg: 'nhanh', from: [['Fruit Ninja (Halfbrick)', 'vung tay chém hoa quả, né bom'], ['Hue (Fiddlesticks Games)', 'đổi màu nền thì đồ vật hiện ra hoặc biến mất']],
    fit: 'Người chơi điện thoại thích phản xạ nhanh. Người khó phân biệt màu sẽ thấy game này khó.',
    only: 'Quả bom không khác gì hoa quả khi đèn đổi màu. Phải nhớ và suy luận chứ không chỉ nhanh tay.',
  },
  'san-anh': {
    seg: 'tay', from: [['Pokémon Snap (HAL Laboratory)', 'chụp thú hoang, chấm điểm từng tấm'], ['Fatal Frame (Tecmo)', 'máy ảnh là vũ khí, để càng gần càng ăn đậm']],
    fit: 'Người thích chụp ảnh, người thích cảm giác thót tim.',
    only: 'Phải tự lấy nét bằng tay theo công thức thấu kính. Thú càng gần thì chỗ ảnh rõ dời càng nhanh, đúng như khi chụp thật.',
  },
  'tha-hang': {
    seg: 'nhanh', from: [['Paperboy (Atari Games)', 'vừa chạy vừa ném báo trúng cửa từng nhà'], ['Canabalt (Adam Saltsman)', 'tự chạy tới trước, càng lúc càng nhanh']],
    fit: 'Người có vài phút rảnh, học sinh lớp 10.',
    only: 'Chọn độ cao là chọn mức cược: lên cao nhân ba điểm nhưng thùng rơi lâu hơn, phải thả sớm cả trăm mét.',
  },
  'ca-noc': {
    seg: 'nhanh', from: [['Feeding Frenzy (Sprout Games)', 'bơi khắp nơi ăn con nhỏ, né con to'], ['Cuphead (Studio MDHR)', 'đỡ đòn sát nút thì được thưởng']],
    fit: 'Trẻ em và người thích phản xạ nhanh, chơi bằng một ngón tay cũng được.',
    only: 'Hai dáng người là hai bộ lực cản khác nhau thật sự. Phồng lên là phanh gấp, là áo giáp, mà cũng là lúc dễ mắc lưới nhất.',
  },
  'lan-xanh': {
    seg: 'nhanh', from: [['Traffic Rider (Soner Kara)', 'lách qua xe chậm ở khoảng cách sát sạt'], ['Crazy Taxi (Hitmaker)', 'đồng hồ chạy lùi, tới nơi thì được cộng giờ']],
    fit: 'Người thích lái xe nhưng muốn dùng đầu, học sinh lớp 7.',
    only: 'Phóng hết ga không phải cách thắng. Đi đúng tốc độ thì đèn nào tới nơi cũng vừa xanh, cảm giác rất đã.',
  },
  'voi-guoc': {
    seg: 'nhanh', from: [['Helix Jump (H8games)', 'rơi xuyên qua từng tầng, tầng nào né tầng nào'], ['Downwell (Moppin)', 'rơi mãi xuống dưới, trên đầu là chuỗi điểm nhân']],
    fit: 'Người thích game rơi nhanh, chơi từng ván một hai phút.',
    only: 'Chỉ có một nút, và nút đó đổi diện tích bàn chân. Voi ăn càng nhiều thì đập bê tông càng khoẻ, nhưng gối bông cũng bắt đầu thủng.',
  },
  'vo-dap': {
    seg: 'quan', from: [['Đập chuột ở khu trò chơi', 'thấy chỗ nào nhô lên thì lao tới gõ'], ['FTL (Subset Games)', 'chạy đi vá lỗ thủng, chỗ nào nguy thì vá trước']],
    fit: 'Người thích cảm giác xoay xở nhiều việc một lúc.',
    only: 'Cả con đập nối với nhau qua mực nước. Mở cửa xả thì mọi lỗ đều phun yếu đi, đổi lại làng ngập thêm, và bạn phải tự chọn lúc nào đáng.',
  },
  'chim-chum': {
    seg: 'do', from: [['Bejeweled (PopCap)', 'đổi chỗ hai món để ăn điểm'], ['Phim tài liệu Hành trình của chim cánh cụt', 'cả đàn thay phiên nhau đứng vào giữa cho ấm']],
    fit: 'Người thích đồ dễ thương, học sinh lớp 8, chơi cùng trẻ nhỏ được.',
    only: 'Nhiệt độ của từng con được tính từ bạn đứng cạnh và hướng gió, không theo kịch bản. Gió đổi chiều là phải nghĩ lại cả đàn.',
  },
  'truy-na': {
    seg: 'do', from: [['Hidden Folks (Adriaan de Jongh và Sylvain Tegroeg)', 'tìm một nhân vật tí xíu giữa đám đông'], ['Wally ở đâu? (Martin Handford)', 'kẻ giống gần hết, chỉ khác một nét']],
    fit: 'Người thích tìm đồ vật ẩn, chơi chung cả nhà được.',
    only: 'Hình trong kính được vẽ lại ở đúng tỉ lệ phóng đại, nên nét nhỏ như cái ria chỉ hiện ra khi kính đủ mạnh. Kính mạnh thì vùng nhìn lại hẹp.',
  },
  'sung-giat': {
    seg: 'nhanh', from: [['Asteroids (Atari)', 'trôi theo quán tính giữa đám đá bay'], ['Luftrausers (Vlambeer)', 'lái bằng đà, tắt máy vẫn trôi']],
    fit: 'Người chơi quen tay, thích bắn súng, học sinh lớp 10.',
    only: 'Không có nút di chuyển. Viên đạn vừa là vũ khí vừa là chân đi, nên mỗi phát bắn đều phải nghĩ cả hai chuyện.',
  },
  'day-chuyen': {
    seg: 'do', from: [['Boomshine (Danny Miller)', 'bấm một lần rồi xem nổ lan ra'], ['Every Extend (Kanta Matsuhisa)', 'chờ đúng lúc đông nhất mới kích nổ']],
    fit: 'Người thích xem phản ứng nổ dây chuyền, chơi một tay lúc rảnh.',
    only: 'Bạn được gom hạt lại trước khi thả, nên thắng là nhờ tay chứ không nhờ may. Số k hiện ngay trong lúc nổ cho biết phản ứng đang lan hay đang tắt.',
  },
};
