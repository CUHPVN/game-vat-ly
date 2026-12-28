import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đưa các đàn vịt bơi về tổ ở bờ trái qua mặt đầm đầy sóng. Giữ cho chúng đi trong dải nước lặng. Mất năm đàn là hết ván.',
  keys: [
    ['Dời dải nước lặng', 'Rê chuột, dải lặng gần nhất sẽ đi qua con trỏ', '← → ↑ ↓ hoặc W A S D'],
    ['Đổi tần số: dải lặng thưa, vừa, dày', 'Bấm chuột', 'Space'],
  ],
  things: [
    ['Hai máy tạo sóng', 'Ở bờ trái. Chỗ hai sóng ngược nhịp thì nước lặng, cùng nhịp thì nước động mạnh nhất.'],
    ['Đàn vịt', 'Ở nước động lâu thì bị lật. Ở nước lặng thì hồi sức và mò được ốc.'],
    ['Nhiều đàn cùng lúc', 'Đổi tần số để khoảng cách giữa hai dải lặng vừa đúng khoảng cách giữa hai đàn.'],
    ['Vịt vàng', 'Đưa về tổ được gấp bốn điểm.'],
    ['Cá sấu', 'Xuất hiện sau khoảng nửa phút, bơi tới đớp vịt. Để nó ở chỗ nước động mạnh hơn hai giây thì nó say sóng rồi chìm.'],
  ],
  hud: { lives: 'Số đàn còn được phép mất.', saved: 'Số đàn đã về tổ. Cứ 15 đàn được thêm một tim.', wave: 'Các dải lặng đang thưa, vừa hay dày.', score: 'Điểm của ván này.' },
  score: ['Mỗi đàn 20 điểm, cộng 10 điểm cho mỗi vịt con.', 'Vịt mò được ốc 5 điểm, cá sấu say sóng 80 điểm.', 'Cứ ba đàn về tổ liền thì điểm nhân thêm một, cao nhất x5.'],
  tips: ['Đặt dải lặng lên đàn yếu nhất trước.', 'Hai đàn cách xa nhau thì dùng dải thưa, gần nhau thì dùng dải dày.', 'Đừng để dải lặng nằm trên cá sấu, nó sẽ tỉnh lại.'],
};
