import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Dơi tự bay tới, bạn lượn lên xuống để khỏi đâm vách và ăn ngài cho khỏi đói. Va ba lần hoặc bụng về 0% thì hết ván.',
  keys: [
    ['Lượn lên, xuống', 'Rê chuột lên xuống', '↑ ↓ hoặc W S'],
    ['Kêu để nghe tiếng dội', 'Bấm chuột', 'Space hoặc E'],
  ],
  things: [
    ['Tiếng kêu', 'Một vòng âm lan ra, chạm tới đâu thì chỗ đó sáng lên một lúc rồi mờ dần. Kêu liền tay được, cách nhau chừng nửa giây.'],
    ['Vách đá, măng đá', 'Dội âm rõ nên sáng rõ. Đâm vào là mất một mạng.'],
    ['Rêu mềm', 'Nuốt gần hết âm nên chỉ hiện lờ mờ. Vẫn đâm phải như thường.'],
    ['Ngài', 'Ăn vào đỡ đói. Ngài vàng no gấp đôi và nhiều điểm gấp năm.'],
    ['Cú mèo', 'Đang ngủ. Nghe bạn kêu ở gần ba lần thì thức dậy đuổi trong vài giây.'],
  ],
  hud: { lives: 'Số mạng còn lại.', food: 'Độ no, tụt dần theo thời gian. Mỗi con ngài thêm 9%, ngài vàng thêm 22%.', eaten: 'Số ngài đã ăn.', score: 'Điểm của ván này.' },
  score: ['Con ngài đầu 10 điểm, con thứ hai liền sau đó 20, cứ thế tăng tới 90. Ngài vàng tính từ 50.', 'Để lỡ một con ngài hoặc va vách thì chuỗi tính lại từ đầu.'],
  tips: ['Kêu khi vách sắp mờ hẳn, đừng kêu liên tục.', 'Thấy cú mèo thì kêu một, hai tiếng rồi bay qua bằng trí nhớ.', 'Bay càng lâu càng nhanh, nên soi trước xa hơn một chút.'],
};
