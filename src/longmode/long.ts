import type { Direction } from '../core/campaign';

/** Chế độ dài của từng game. hours là đo bằng người chơi giả lập nếu sim = true, còn lại là ước lượng. */
export interface Long { dir: Direction; title: string; size: string; hours: string; sim: boolean; steam: string }
export const LONG: Record<string, Long> = {
  'dau-bai-ohm': { dir: 'roguelike', title: 'Leo tháp Sét', size: '10 bậc tháp, mỗi chuyến 24 chặng, bản đồ và bộ bài khác nhau mỗi lần', hours: 'trên 5 giờ', sim: false, steam: 'Hợp nhất với Steam: người chơi PC quen trả tiền cho thể loại này. Còn thiếu: nhiều lá và linh kiện hơn nữa, tranh vẽ riêng cho từng lá.' },
  'bay-nhieu': { dir: 'roguelite', title: 'Viễn chinh bo mạch', size: '5 bo mạch, mỗi bo 3 mức, 17 món nâng cấp, 4 chip', hours: '1,8 tới 3 giờ để tới bo cuối, trên 4 giờ để lấy hết sao', sim: true, steam: 'Có tiềm năng nhưng thể loại chật. Điểm bám được là nhịp dao động LC làm nhịp bắn.' },
  'giu-nhip': { dir: 'simulator', title: 'Nghề điều độ', size: '48 ca trực trong hai năm, 16 hạng mục đầu tư', hours: '2,1 tới 2,2 giờ', sim: true, steam: 'Đề tài lưới điện ít người làm, người thích mô phỏng nghề dễ tò mò. Còn thiếu: bản đồ lưới và nhiều sự cố hơn.' },
  'day-chuyen': { dir: 'idle', title: 'Nhà máy dây chuyền', size: '8 lò, 16 món nâng cấp với 135 bậc', hours: '3,6 giờ để mở hết 8 lò', sim: true, steam: 'Gần nhất với các game "bấm để nổ số" đang bán giá vài euro. Một người làm nốt được.' },
  'chay-tau': { dir: 'puzzle', title: 'Sa bàn điều độ', size: '38 bàn thiết kế', hours: '1,5 tới 2,5 giờ', sim: false, steam: 'Luật lạ, nhìn ảnh là thấy khác. Cần gấp đôi số bàn và trình tự vẽ bàn cho người chơi.' },
  'gon-culong': { dir: 'puzzle', title: 'Bốn mươi lỗ', size: '40 lỗ, 4 sân, 120 sao', hours: '1 tới 2 giờ', sim: false, steam: 'Dễ quay clip ngắn vì đường bóng đẹp. Nên thêm chỗ cho người chơi tự vẽ sân.' },
  'san-dien': { dir: 'puzzle', title: 'Sổ tay thủ kho', size: '40 bộ tụ, 5 chương', hours: '1 tới 1,5 giờ', sim: false, steam: 'Hợp điện thoại và lớp học hơn là Steam.' },
  'xep-mach': { dir: 'puzzle', title: 'Bàn thợ', size: '30 bàn vẽ tay, 4 chương', hours: '1 tới 1,5 giờ', sim: false, steam: 'Hợp điện thoại và lớp học hơn là Steam.' },
};
