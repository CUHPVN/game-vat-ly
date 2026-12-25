import type { Hole } from '../src/games/gon-culong/sim';

export type Draft = Omit<Hole, 'par' | 'sol'> & { name: string; note: string; group: string };
const A = 'Sân cỏ: hút và đẩy';
const B = 'Cát và nước';
const C = 'Cửa màu';
const D = 'Nối đất và sạc lại';
/** Bản thảo 40 lỗ. Máy giải ở tools/gon.lab.ts tính số gậy ít nhất rồi ghi ra src/games/gon-culong/holes.ts. */
export const DRAFTS: Draft[] = [
  { group: A, name: 'Cú đầu tay', note: 'Chưa có cọc nào. Tập kéo cho vừa lực', ball: [140, 293], cup: [760, 293], coins: [[300, 293], [450, 293], [600, 293]] },
  { group: A, name: 'Ngó xuống', note: 'Cọc xanh hút, đường bóng cong xuống', ball: [140, 200], cup: [800, 330], posts: [[480, 440, -1.6]], coins: [[330, 200], [480, 260], [660, 440]] },
  { group: A, name: 'Nhảy rào', note: 'Vòng qua đầu tường rồi để cọc kéo xuống', ball: [160, 440], cup: [800, 440], posts: [[480, 270, -1.3]], walls: [[467, 305, 26, 207]], coins: [[350, 250], [480, 160], [640, 280]] },
  { group: A, name: 'Không cho qua', note: 'Cọc đỏ đẩy bóng đỏ. Lách qua một bên', ball: [140, 293], cup: [820, 293], posts: [[480, 293, 1.6]], coins: [[480, 140], [480, 446], [660, 293]] },
  { group: A, name: 'Cái phễu', note: 'Hai cọc xanh gom bóng vào giữa', ball: [140, 150], cup: [830, 293], posts: [[700, 170, -1.1], [700, 416, -1.1]], coins: [[420, 220], [700, 293], [560, 440]] },
  { group: A, name: 'Quay đầu', note: 'Đánh sang phải mà lỗ ở bên trái', ball: [130, 170], cup: [130, 416], posts: [[610, 293, -2.2]], walls: [[40, 282, 430, 22]], coins: [[420, 150], [740, 293], [420, 440]] },
  { group: A, name: 'Ba người gác', note: 'Đổi dấu thì người gác hoá ra người kéo', ball: [140, 293], cup: [770, 293], posts: [[680, 190, 1.1], [680, 396, 1.1], [870, 293, 1.1]], coins: [[420, 293], [780, 130], [780, 456]] },
  { group: A, name: 'Hành lang', note: 'Đường hẹp, hai cọc đỏ so le', ball: [110, 293], cup: [850, 293], posts: [[380, 250, 0.7], [580, 340, 0.7]], walls: [[230, 180, 500, 22], [230, 384, 500, 22]], coins: [[300, 293], [480, 293], [480, 120]] },
  { group: A, name: 'Sao đôi', note: 'Lượn chữ S giữa hai cọc trái dấu', ball: [120, 440], cup: [840, 150], posts: [[380, 293, -1.6], [600, 293, 1.6]], coins: [[380, 170], [490, 293], [600, 430]] },
  { group: A, name: 'Cửa sau', note: 'Tường quây ba mặt, chỉ còn đường vòng ra sau', ball: [120, 293], cup: [720, 293], posts: [[872, 293, 1.6]], walls: [[620, 190, 22, 206], [620, 190, 170, 22], [620, 374, 170, 22]], coins: [[480, 130], [800, 120], [800, 460]] },

  { group: B, name: 'Bãi cát', note: 'Cát giữ bóng rất chặt. Đánh thật mạnh hoặc đi vòng', ball: [130, 293], cup: [810, 293], sand: [[400, 150, 180, 286]], coins: [[490, 293], [490, 110], [490, 476]] },
  { group: B, name: 'Cầu hẹp', note: 'Rơi xuống nước thì đánh lại, vẫn mất một gậy', ball: [130, 160], cup: [820, 430], water: [[400, 74, 150, 180], [400, 332, 150, 180]], coins: [[475, 293], [260, 293], [690, 293]] },
  { group: B, name: 'Vịnh cong', note: 'Bẻ bóng men theo bờ hồ', ball: [130, 440], cup: [830, 440], posts: [[480, 250, -1.4]], water: [[300, 320, 360, 192]], coins: [[300, 250], [480, 130], [660, 250]] },
  { group: B, name: 'Ốc đảo', note: 'Quanh lỗ là cát: bóng tới đâu dừng đó', ball: [130, 130], cup: [760, 390], posts: [[480, 400, 1.3]], sand: [[650, 290, 220, 200]], water: [[420, 74, 90, 130]], coins: [[300, 300], [760, 180], [480, 270]] },
  { group: B, name: 'Đê chắn sóng', note: 'Cọc đỏ đẩy bóng ra xa mép nước', ball: [120, 293], cup: [850, 293], posts: [[340, 200, 0.9], [620, 390, 0.9]], water: [[220, 74, 520, 90], [220, 430, 520, 82]], coins: [[340, 330], [480, 293], [620, 255]] },
  { group: B, name: 'Hố cát giữa đường', note: 'Dừng trên cát để lấy đà, hay liều một gậy', ball: [120, 420], cup: [840, 160], walls: [[330, 230, 22, 282], [600, 74, 22, 270]], sand: [[400, 230, 150, 140]], coins: [[340, 160], [475, 300], [612, 420]] },
  { group: B, name: 'Hai bờ', note: 'Hồ chắn ngang, chỉ có một lối ở mép trên', ball: [130, 420], cup: [820, 420], posts: [[475, 200, -1]], water: [[420, 250, 110, 262]], coins: [[250, 200], [475, 110], [700, 200]] },
  { group: B, name: 'Vòng xoáy', note: 'Cọc mạnh giữa hồ hình chữ U', ball: [160, 293], cup: [640, 293], posts: [[790, 293, -1.8]], water: [[560, 170, 30, 246], [560, 170, 150, 30], [560, 386, 150, 30]], coins: [[480, 120], [860, 200], [860, 390]] },
  { group: B, name: 'Đầm lầy', note: 'Cát loang lổ, nước xen giữa', ball: [110, 110], cup: [850, 460], posts: [[480, 293, -1]], sand: [[220, 200, 130, 130], [600, 260, 130, 130]], water: [[250, 390, 180, 122], [540, 74, 180, 120]], coins: [[285, 265], [480, 180], [665, 325]] },
  { group: B, name: 'Bán đảo', note: 'Ba mặt nước. Vào nhẹ tay thôi', ball: [120, 293], cup: [780, 293], posts: [[620, 180, 0.8], [620, 406, 0.8]], water: [[840, 200, 60, 186], [700, 170, 200, 40], [700, 376, 200, 40]], coins: [[480, 293], [620, 293], [420, 140]] },

  { group: C, name: 'Cửa đỏ', note: 'Cửa đỏ chỉ cho bóng đỏ qua, cửa xanh cho bóng xanh', ball: [130, 293], cup: [820, 293], gates: [[300, 74, 20, 438, 1], [600, 74, 20, 438, -1]], coins: [[200, 293], [450, 293], [700, 293]] },
  { group: C, name: 'Đổi áo giữa đường', note: 'Hai cửa hai màu, đổi dấu đúng lúc bóng ở giữa', ball: [130, 160], cup: [820, 420], posts: [[475, 440, -1]], gates: [[360, 74, 20, 438, 1], [570, 74, 20, 438, -1]], coins: [[300, 200], [475, 293], [700, 360]] },
  { group: C, name: 'Lối tắt', note: 'Qua cửa thì gần, đi vòng thì khỏi đổi màu', ball: [130, 293], cup: [820, 293], posts: [[475, 160, 1]], walls: [[465, 74, 22, 130], [465, 382, 22, 130]], gates: [[465, 204, 22, 178, -1]], coins: [[300, 293], [600, 293], [820, 120]] },
  { group: C, name: 'Bật khăn đỏ', note: 'Bóng khác màu thì cửa là bức tường. Dội vào nó', ball: [130, 440], cup: [280, 150], walls: [[200, 280, 22, 232]], gates: [[620, 74, 20, 438, -1]], posts: [[420, 293, -0.9]], coins: [[560, 293], [420, 160], [760, 293]] },
  { group: C, name: 'Buồng kín', note: 'Lỗ nằm trong buồng xanh', ball: [130, 180], cup: [720, 330], gates: [[620, 230, 20, 200, -1], [800, 230, 20, 200, -1], [620, 230, 200, 20, -1], [620, 410, 200, 20, -1]], posts: [[400, 420, -1.2]], coins: [[300, 330], [500, 200], [860, 460]] },
  { group: C, name: 'Hai buồng', note: 'Ra khỏi buồng đỏ, vào buồng xanh', ball: [160, 400], cup: [800, 180], gates: [[260, 300, 20, 212, 1], [40, 300, 220, 20, 1], [700, 74, 20, 212, -1], [700, 286, 220, 20, -1]], posts: [[480, 180, 1.2], [480, 420, -1.2]], coins: [[160, 180], [480, 300], [800, 420]] },
  { group: C, name: 'Cọc bên kia cửa', note: 'Cọc xanh hút bóng đỏ, nhưng cửa lại đòi bóng xanh', ball: [130, 293], cup: [830, 200], posts: [[640, 320, -1.6]], gates: [[430, 74, 20, 438, -1]], coins: [[300, 200], [540, 200], [740, 420]] },
  { group: C, name: 'Zíc zắc', note: 'Ba cửa so le, tường chặn chỗ còn lại', ball: [120, 440], cup: [840, 140], walls: [[280, 74, 20, 250], [480, 262, 20, 250], [680, 74, 20, 250]], gates: [[280, 324, 20, 188, 1], [480, 74, 20, 188, -1], [680, 324, 20, 188, 1]], coins: [[380, 400], [380, 180], [600, 400]] },
  { group: C, name: 'Xích đu', note: 'Vòng quanh cọc rồi đổi màu để lọt cửa', ball: [130, 150], cup: [300, 440], posts: [[640, 293, -2]], walls: [[40, 280, 380, 20]], gates: [[420, 300, 20, 212, 1]], coins: [[420, 150], [790, 293], [520, 430]] },
  { group: C, name: 'Trạm kiểm soát', note: 'Đủ màu, đủ cọc, một con đường', ball: [110, 293], cup: [860, 293], posts: [[380, 180, 1], [380, 406, -1], [660, 180, -1], [660, 406, 1]], gates: [[250, 74, 18, 438, 1], [510, 74, 18, 438, -1], [770, 74, 18, 438, 1]], coins: [[380, 293], [660, 293], [590, 470]] },

  { group: D, name: 'Chạm đất', note: 'Qua tấm xám là bóng hết điện, cọc không kéo được nữa', ball: [130, 293], cup: [830, 293], posts: [[560, 180, -1.8]], pads: [[330, 293, 34, 0]], coins: [[230, 293], [480, 293], [700, 293]] },
  { group: D, name: 'Thẳng tắp', note: 'Rừng cọc trước mặt. Hết điện thì đi thẳng băng', ball: [120, 420], cup: [840, 160], posts: [[420, 230, -1.2], [560, 340, 1.2], [700, 130, -1.2]], pads: [[230, 380, 34, 0]], coins: [[230, 380], [490, 286], [700, 420]] },
  { group: D, name: 'Sạc lại', note: 'Bóng không điện thì không cong. Đi qua tấm đỏ để nhận điện', ball: [130, 440], cup: [830, 440], posts: [[600, 200, -1.8]], walls: [[540, 330, 24, 182]], pads: [[260, 330, 34, 0], [420, 220, 34, 1]], coins: [[260, 330], [420, 220], [720, 260]] },
  { group: D, name: 'Đường xanh', note: 'Tấm xanh biến bóng thành âm để qua cửa', ball: [130, 160], cup: [820, 300], walls: [[560, 74, 22, 170], [560, 360, 22, 152]], gates: [[560, 244, 22, 116, -1]], posts: [[400, 160, 1.2]], pads: [[330, 400, 34, -1]], coins: [[330, 400], [470, 300], [700, 300]] },
  { group: D, name: 'Đừng dẫm', note: 'Tấm xám nằm đúng đường thẳng. Mất điện là mất đường cong', ball: [130, 420], cup: [820, 420], posts: [[475, 270, -1.5]], walls: [[463, 310, 24, 202]], pads: [[250, 330, 30, 0]], coins: [[250, 200], [475, 150], [690, 300]] },
  { group: D, name: 'Tiếp sức', note: 'Cọc đỏ đẩy bóng đỏ đi thêm một đoạn', ball: [120, 293], cup: [860, 293], posts: [[400, 293, 1.8]], sand: [[560, 74, 120, 438]], pads: [[330, 200, 34, 0], [470, 200, 34, 1]], coins: [[330, 200], [470, 200], [760, 293]] },
  { group: D, name: 'Đảo điện', note: 'Mỗi bờ hồ một tấm sạc', ball: [120, 160], cup: [840, 420], posts: [[480, 420, -1.4]], water: [[400, 74, 160, 140], [400, 470, 160, 42]], pads: [[320, 330, 32, -1], [640, 300, 32, 1]], coins: [[320, 330], [480, 300], [640, 300]] },
  { group: D, name: 'Nam châm giả', note: 'Bóng không điện đi sát cọc vẫn thẳng', ball: [120, 293], cup: [850, 293], posts: [[420, 230, 2], [420, 356, 2], [640, 230, -2], [640, 356, -2]], pads: [[230, 293, 30, 0]], coins: [[420, 293], [640, 293], [530, 120]] },
  { group: D, name: 'Bảng mạch', note: 'Cửa, cát, cọc và tấm chạm. Nghĩ ngược từ lỗ về', ball: [120, 440], cup: [840, 130], walls: [[300, 230, 20, 282], [620, 74, 20, 250]], gates: [[300, 74, 20, 156, 1], [620, 324, 20, 188, -1]], posts: [[460, 180, -1.2], [760, 420, 1.2]], pads: [[460, 400, 34, -1]], sand: [[700, 200, 120, 90]], coins: [[200, 160], [460, 400], [760, 293]] },
  { group: D, name: 'Lỗ số bốn mươi', note: 'Mọi thứ đã học, gộp vào một sân', ball: [110, 440], cup: [486, 300], posts: [[260, 210, -1.2], [720, 440, 1.2]], walls: [[380, 200, 22, 212], [380, 390, 214, 22], [572, 200, 22, 212]], gates: [[402, 200, 170, 20, -1]], water: [[190, 360, 60, 152]], sand: [[410, 86, 152, 80]], pads: [[760, 180, 34, -1]], coins: [[260, 300], [486, 126], [760, 180]] },
];
