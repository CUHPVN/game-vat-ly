import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đấu với đội vàng. Mỗi ván hai bên thay nhau ném ba viên bi vào vòng tròn, từ ván 6 là bốn viên. Thua ba ván thì hết mạng.',
  keys: [
    ['Ngắm hướng ném', 'Rê chuột', '↑ ↓ hoặc W S'],
    ['Lấy lực rồi ném', 'Giữ chuột cho thanh lực chạy, nhả ra là ném', 'Giữ rồi nhả Space'],
    ['Quét băng khi bi của bạn đang trượt', 'Bấm giữ lại lần nữa', 'Giữ Space'],
    ['Đổi chiều xoáy, bi sẽ lượn sang bên kia', 'Bấm nút Đổi xoáy (chuột phải cũng được)', 'E'],
  ],
  things: [
    ['Vạch vàng trên thanh lực', 'Lực vừa đủ để bi tự dừng ở tâm trên băng thường. Giữ lâu quá thì thanh lực tụt xuống lại.'],
    ['Quét băng', 'Ma sát giảm một nửa nên bi đi xa và thẳng hơn. Hơi có hạn, quét liên tục được chừng hai giây mỗi viên.'],
    ['Vạch chặn', 'Bi dừng trước vạch hoặc chạm thành sân thì bị bỏ ra ngoài.'],
    ['Mảng băng lạ', 'Có từ ván 2. Băng bóng thì bi trượt xa hơn, băng nhám thì bi khựng lại.'],
    ['Đồng hồ ngắm', 'Mỗi lượt có 12 giây. Hết giờ thì tuột tay, viên bi đi rất yếu.'],
    ['Quà sau ván thắng', 'Chọn chổi bền, bi nặng hơn hoặc thêm một mạng.'],
  ],
  hud: { hearts: 'Mỗi ván thua mất một mạng.', round: 'Đang ở ván thứ mấy.', left: 'Số bi bạn còn được ném trong ván.', score: 'Điểm của ván này.' },
  score: ['Bi của bạn dừng ngay tâm được 30 điểm, dừng trong vòng được 10.', 'Hết bi mới tính ván: bên nào có viên gần tâm nhất thì thắng, ăn 100 điểm cho mỗi viên nằm gần hơn viên tốt nhất của bên kia.', 'Thắng liền nhiều ván thì mỗi ván thêm 25%.'],
  tips: ['Ném hơi thiếu rồi quét cho tới. Quá tay thì không có cách nào hãm lại.', 'Được ném viên cuối là có lợi: để dành nó để đánh bật bi vàng khỏi tâm.', 'Thắng thì ván sau phải ném trước, nên đặt viên đầu chắn trước vòng.'],
};
