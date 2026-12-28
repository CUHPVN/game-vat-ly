import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Phi hành gia trôi trong trạm, chỉ có khẩu súng để vừa bắn quái vừa tự đẩy mình đi. Trúng đòn bốn lần là hết ván.',
  keys: [
    ['Ngắm', 'Rê chuột', '← → ↑ ↓ hoặc W A S D'],
    ['Bắn', 'Bấm chuột', 'Space'],
    ['Bắn phát nặng', 'Giữ chuột chừng nửa giây rồi nhả', 'Giữ rồi nhả Space'],
  ],
  things: [
    ['Độ giật', 'Bắn về hướng này thì bạn bị đẩy về hướng ngược lại. Không có ma sát nên cứ trôi mãi tới khi bắn phát khác hoặc dội vào vách.'],
    ['Phát nặng', 'Tốn hai viên, sát thương gấp ba và giật mạnh hơn nhiều.'],
    ['Đạn', 'Băng có 8 viên, tự nạp lại chừng hai viên mỗi giây.'],
    ['Pin', 'Quái chết hay rơi ra. Trôi tới nhặt được thêm điểm và hai viên đạn. Để quá 12 giây thì mất.'],
    ['Đá', 'Có từ cấp 2. Bắn vỡ thì tách thành hai mảnh bay ngược nhau.'],
    ['Quái phun đạn', 'Có từ cấp 3. Giữ khoảng cách rồi bắn về phía bạn.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', ammo: 'Số viên đạn trong băng.', got: 'Số pin đã nhặt.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Quái thường 10 điểm, đá 15, quái phun đạn 25, pin 20.', 'Cứ năm viên pin liền không trúng đòn thì hệ số thêm một, cao nhất x6.'],
  tips: ['Muốn tới viên pin thì quay lưng lại nó mà bắn.', 'Đang trôi quá nhanh thì bắn về hướng đang trôi để hãm lại.', 'Luôn chừa vài viên để thoát thân.'],
};
