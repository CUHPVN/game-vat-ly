import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Chỉnh điện áp giữa hai bản kim loại để từng hạt bụi rơi đúng vào thùng cùng màu. Khói lên tới 100% là phải đóng xưởng.',
  keys: [
    ['Đổi điện áp', 'Rê chuột sang trái hoặc phải, về giữa thì tắt điện', '← → hoặc A D'],
  ],
  things: [
    ['Hạt đỏ và hạt xanh', 'Mang điện trái dấu, nên lúc nào cũng bị kéo về hai phía ngược nhau.'],
    ['Thùng', 'Đỏ vào thùng đỏ, xanh vào thùng xanh. Nhầm thùng thì khói tăng 12%, ra ngoài thì tăng 8%.'],
    ['Bản kim loại', 'Hạt dính vào thì khói tăng 8%.'],
    ['Hạt to', 'Có từ ca 3. Nặng nên lệch ít, phải kéo sớm và lâu hơn.'],
    ['Hạt vàng', 'Rơi nhanh nhưng nhiều điểm.'],
    ['Đổi ca', 'Cứ 20 giây thùng dời chỗ, có ca hai thùng đổi bên. Khói giảm 22%.'],
  ],
  hud: { clean: 'Số hạt đã vào đúng thùng.', smog: 'Lượng khói. Đầy 100% là hết ván.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi hạt 10 điểm, rơi ngay giữa thùng thêm 10, hạt to thêm 10, hạt vàng thêm 60.', 'Cứ sáu hạt đúng liền thì hệ số thêm một, cao nhất x6.', 'Qua mỗi ca được 100 điểm.'],
  tips: ['Kéo từng nhịp ngắn, đừng giữ mãi một bên.', 'Lo hạt thấp nhất trước vì nó sắp rơi tới thùng.', 'Hai hạt khác màu mà mỗi hạt đang ở đúng phía thì một nhịp kéo lo được cả hai.'],
};
