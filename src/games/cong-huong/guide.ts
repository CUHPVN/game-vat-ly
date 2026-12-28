import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Từ ngọn tháp ở giữa, phát đúng tần số riêng của từng viên pha lê để nó rung tới vỡ trước khi đâm vào tháp. Tháp mất hết sáu tim là hết ván.',
  keys: [
    ['Hướng chùm sóng', 'Rê chuột quanh tháp', '← → hoặc A D'],
    ['Đổi tần số', 'Rê chuột ra xa tháp để tăng, lại gần để giảm', '↑ ↓ hoặc W S'],
    ['Bật bẫy LC', 'Giữ chuột (nút Bẫy LC cũng được)', 'Giữ Space hoặc E'],
  ],
  things: [
    ['Vòng màu quanh tháp', 'Mỗi vòng là một tần số. Đặt con trỏ lên vòng cùng màu với pha lê thì nó rung mạnh.'],
    ['Nổ dây chuyền', 'Viên vỡ làm rung các viên cùng màu ở gần.'],
    ['Kẻ phát sóng', 'Có từ đợt 2. Bắn sóng về tháp. Giữ bẫy LC và đưa con trỏ tới vòng nhấp nháy thì chặn được, sóng còn dội lại.'],
    ['Pha lê cao su', 'Có từ đợt 4. Lì hơn nhưng không cần chỉnh thật chuẩn.'],
    ['Pha lê vàng', 'Mỗi đợt một viên, tần số trôi dần. Phá được thì tháp phát ra mọi hướng trong 5 giây.'],
    ['Trùm', 'Cứ năm đợt một con, tần số cũng trôi. Đâm vào tháp mất ba tim.'],
    ['Bật bẫy', 'Trong lúc bật bẫy thì tháp không phá được pha lê.'],
  ],
  hud: { wave: 'Đang ở đợt thứ mấy.', hp: 'Số tim của tháp.', score: 'Điểm của ván này.' },
  score: ['Pha lê 10 điểm, viên vàng 100, trùm 500.', 'Các viên vỡ liền nhau thì viên thứ hai nhân 2, viên thứ ba nhân 3, cứ thế tăng.', 'Chặn được sóng 25 điểm. Hết đợt 40 điểm nhân với số đợt.'],
  tips: ['Nhìn màu trước rồi mới xoay hướng: đúng hướng mà sai màu thì vô ích.', 'Phá viên ở giữa cụm trước để cả cụm nổ theo.', 'Thấy vòng nhấp nháy là sóng sắp tới, đưa con trỏ vào đó rồi giữ.'],
};
