import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Thả các tụ điện vào hộp cho hai tụ bằng nhau chạm nhau và ghép thành tụ gấp đôi. Đống tụ tràn qua vạch hơn hai giây là hết ván.',
  keys: [
    ['Chọn chỗ thả', 'Rê chuột sang ngang', '← → hoặc A D'],
    ['Thả', 'Bấm chuột', 'Space'],
    ['Phóng điện', 'Bấm nút Phóng! (chuột phải cũng được)', 'E'],
  ],
  things: [
    ['Ghép tụ', 'Hai tụ cùng số chạm nhau thì điện dung cộng lại: 4 và 4 thành 8 µF.'],
    ['Tụ kế tiếp', 'Hiện ở bên cạnh để bạn tính trước.'],
    ['Phóng điện', 'Ghép nhiều thì ô này đầy dần. Đủ 100% thì cho tụ to nhất nổ, cuốn theo các tụ nhỏ quanh nó.'],
    ['Kẹp nối tiếp', 'Có từ sau lần thả thứ 14. Chạm tụ nào thì tụ đó còn một nửa.'],
    ['Vạch tràn', 'Tụ nằm trên vạch thì có tiếng tích báo. Còn chừng hai giây để cứu.'],
  ],
  hud: { top: 'Tụ lớn nhất đã ghép được.', charge: 'Đủ 100% là phóng điện được.', score: 'Điểm của ván này.' },
  score: ['Mỗi lần ghép được 5 điểm nhân với điện dung mới.', 'Ghép dây chuyền trong hơn một giây thì nhân 2, 3, tới 6.', 'Phóng điện được 20 điểm nhân với điện dung của tụ nổ. Ghép hai tụ lớn nhất được 2.000.'],
  tips: ['Dồn tụ to về một góc, tụ nhỏ thả dần về phía kia.', 'Đừng để tụ nhỏ lọt xuống dưới tụ to.', 'Dùng kẹp nối tiếp để biến một tụ lẻ thành tụ có đôi.'],
};
