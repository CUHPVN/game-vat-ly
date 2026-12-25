/**
 * Ba mươi bàn thợ vẽ tay. Mỗi hình là một lời giải sạch bàn, đọc theo từng đợt đóng mạch.
 * # dây có sẵn, * đèn có sẵn, x gỉ sét, chữ hoa là dây của khối cùng chữ, chữ thường là ô đèn của khối đó.
 */
export interface Job { name: string; note: string; group: string; left: number[]; right: number[]; steps: string[][] }
const A = 'Nối liền';
const B = 'Song song';
const C = 'Gỉ sét';
const D = 'Xưởng khó';
const __ = '........';
export const JOBS: Job[] = [
  { group: A, name: 'Dây đứt', note: 'Một khối, một chỗ trống', left: [3], right: [3], steps: [[__, __, __, '##AAA*##']] },
  { group: A, name: 'Khúc quanh', note: 'Hai cực không ngang nhau', left: [2], right: [5], steps: [[__, __, '##AA....', '...B....', '...B....', '...BC*##']] },
  { group: A, name: 'Đèn trong khối', note: 'Ô tròn là đèn. Đèn phải nằm trên đường dòng điện', left: [4], right: [4], steps: [[__, __, __, __, '#AaABBb#']] },
  { group: A, name: 'Chữ S', note: 'Bốn khối nối đuôi nhau', left: [1], right: [6], steps: [[__, '#AAA....', '...A....', '...BBb..', '.....C..', '.....C..', '.....CD#']] },
  { group: A, name: 'Leo dốc', note: 'Từ góc dưới lên góc trên', left: [7], right: [0], steps: [['.....DEE', '.....D..', '....DD..', '...CC...', '...C....', '.BBb....', '.A......', 'AA......']] },
  { group: A, name: 'Vật cản', note: 'Ô gỉ không dẫn điện, phải đi vòng', left: [3], right: [3], steps: [[__, __, '.AaCCbB.', '#AxxxxB#']] },
  { group: A, name: 'Bốn cực', note: 'Hai cực mỗi bên, tự chọn đầu nào với đầu nào', left: [1, 6], right: [1, 6], steps: [[__, 'AA......', '.Aa.....', '..B.....', '..BBb...', '....C...', '....CCC#']] },
  { group: A, name: 'Con rắn', note: 'Đường dài, đừng tự chạm vào mình', left: [0], right: [7], steps: [['AAAA....', '...b....', '.CBB....', '.C......', '.CcD....', '...D....', '...DEe..', '.....EFF']] },

  { group: B, name: 'Hai làn', note: 'Dòng điện tách đôi rồi nhập lại', left: [3], right: [3], steps: [[__, __, '..AaAA..', '##A..B##', '..BBbB..']] },
  { group: B, name: 'Hai mạch riêng', note: 'Đóng mạch này xong mới tới mạch kia', left: [2, 5], right: [2, 5], steps: [[__, __, '##AAaA##', __, __, '##....##'], [__, __, __, __, __, '..BbBB..']] },
  { group: B, name: 'Khung cửa', note: 'Bốn khối thành một khung kín', left: [3], right: [3], steps: [[__, '..AAaA..', '..B..C..', '##B..C##', '..B..C..', '..DdDD..']] },
  { group: B, name: 'Nhánh dài nhánh ngắn', note: 'Nhánh dài dòng yếu hơn nhưng vẫn có dòng', left: [3], right: [3], steps: [[__, __, __, '##AaAA##', '..B..C..', '..BbCC..']] },
  { group: B, name: 'Hình bình hành', note: 'Vào bên trên, ra bên dưới', left: [2], right: [5], steps: [[__, __, '#AAaAB..', '.C...B..', '.C...b..', '.CcDDDD#']] },
  { group: B, name: 'Vòng quanh đám gỉ', note: 'Hai nhánh ôm lấy ô gỉ', left: [3], right: [3], steps: [[__, '.AAAaB..', '.A...B..', '#CxxxB##', '.C...D..', '.CcDDD..']] },
  { group: B, name: 'Mắt kính', note: 'Hai vòng nối tiếp nhau', left: [3], right: [3], steps: [[__, __, '.AaC.DdD', '#A.CCD.E', '.BBB.EeE']] },
  { group: B, name: 'Cầu lệch', note: 'Thanh giữa nối hai chỗ bằng điện thế thì không có dòng. Đặt lệch đi', left: [3], right: [3], steps: [[__, '.AAaCCC.', '.A.F..C.', '#A.fF.C#', '.D..F.E.', '.DDdEEE.']] },

  { group: C, name: 'Đánh bong gỉ', note: 'Mạch nổ làm bong gỉ ở ô kề bên', left: [3], right: [3], steps: [[__, __, __, '##AaAB##', '..xxxx..'], [__, __, __, 'CC....EE', '.CDdDEE.']] },
  { group: C, name: 'Đi vòng rồi đi thẳng', note: 'Lần đầu vòng qua, lần sau đã có lối thẳng', left: [1], right: [1], steps: [['..AaBB..', '##AxxB##'], [__, 'CCcCDDdD']] },
  { group: C, name: 'Hai hàng cực', note: 'Hàng trên trước, hàng dưới sau', left: [1, 6], right: [1, 6], steps: [[__, '##AaAB##', '..xxxx..'], [__, __, '..DeEE..', '..D..F..', '..D..F..', '..D..F..', 'CCC..GGG']] },
  { group: C, name: 'Nhánh cụt', note: 'Có sẵn hai ô lửng lơ. Kéo chúng vào vòng', left: [3], right: [3], steps: [[__, __, __, '##AaAB##', '..C##D..']] },
  { group: C, name: 'Đào từng lớp', note: 'Hai lớp gỉ, ba lần đóng mạch', left: [2], right: [2], steps: [[__, __, '##AaAB##', '..xxxx..', '..xxxx..'], [__, __, 'CC....DE', '.CcDDDD.'], [__, __, 'FF....GG', '.F....G.', '.FfHhHG.']] },
  { group: C, name: 'Đèn sau tường', note: 'Ngọn đèn bị nhốt trong ô gỉ', left: [3], right: [3], steps: [[__, __, __, '##AAaB##', '...xxx..', '...x*x..', '...xxx..'], [__, __, __, 'CC....DD', '.CCcDDD.'], [__, __, __, 'EE....FF', '.E....F.', '.EEG.FF.']] },
  { group: C, name: 'Đường chéo', note: 'Gỉ rải rác, chỉ còn một lối', left: [0, 7], right: [0, 7], steps: [['AAAx..x.', 'x.Bb..x.', '..xB....', '.x.CC...', '....c.x.', '.x..DD..', '..x..D.x', 'x....DEE']] },

  { group: D, name: 'Đường đèo', note: 'Bảy khối, ba khúc cua', left: [0], right: [6], steps: [['AAAaBBB.', '......B.', '.CCcDDD.', '.C......', '.EEeFFF.', '......F.', '......GG']] },
  { group: D, name: 'Ba nhánh', note: 'Ba đường song song giữa hai cột dây', left: [3], right: [3], steps: [[__, '.ABbBBC.', '.A....C.', '#ADdDDC#', '.E....F.', '.EGgGGF.']] },
  { group: D, name: 'Hai vòng nối tiếp', note: 'Ra khỏi vòng này là vào vòng kia', left: [1], right: [6], steps: [[__, '#AAaB...', '.C..B...', '.CcDDEE.', '....F.E.', '....FfE.', '......E#']] },
  { group: D, name: 'Nhặt dây thừa', note: 'Tận dụng mấy mẩu dây còn trên bàn', left: [1, 6], right: [1, 6], steps: [[__, '#Aa##BB#', __, __, __, __, '##..*..#'], [__, __, __, __, __, __, '..CC.dD.']] },
  { group: D, name: 'Bức tường gỉ', note: 'Chỉ hở một khe trên cùng', left: [4], right: [4], steps: [['..CcDD..', '..CxxD..', '..CxxD..', '..AxxB..', 'AAAxxBbB', '...xx...', '...xx...', '...xx...'], [__, __, __, __, 'EEeEFFfF']] },
  { group: D, name: 'Ba ca một ngày', note: 'Trên, dưới, rồi tới giữa', left: [2, 5], right: [2, 5], steps: [[__, __, '##AAaB##', '..xxxx..', '..xxxx..'], [__, __, __, __, __, 'CCcDDdEE'], [__, __, 'FF....GG', '.FHhHHG.']] },
  { group: D, name: 'Bài tốt nghiệp', note: 'Khung kín, ruột gỉ, rồi một đường thẳng', left: [3], right: [3], steps: [[__, '..AaAA..', '..AxxB..', '##CxxB##', '..CxxD..', '..CcDD..'], [__, __, __, 'EEeFFFfF']] },
];
