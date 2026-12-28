import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Nhìn chớp rồi đếm giây tới khi nghe sấm để biết dông ở xa bao nhiêu, bấm đúng chỗ để dựng cột thu lôi. Sét đánh trúng chòi bốn lần là hết ván.',
  keys: [
    ['Dựng cột thu lôi', 'Bấm vào dải sáng, ở vòng bằng số giây vừa đếm'],
  ],
  things: [
    ['Chớp', 'Loé lên là thấy ngay, cho biết hướng của cơn dông.'],
    ['Tiếng sấm', 'Đi 340 m mỗi giây nên tới sau. Lúc nghe cũng hiện chữ ẦM, tắt tiếng vẫn chơi được.'],
    ['Các vòng tròn', 'Mỗi vòng cách nhau đúng một giây. Đếm được bốn giây thì bấm ở vòng thứ tư.'],
    ['Đoán sai hoặc quá chậm', 'Dông tiến gần chòi hơn rồi đánh tiếp. Tới sát chòi là mất một mạng.'],
    ['Dông mạnh', 'Về sau phải bắt trúng hai, ba lần mới tan.'],
    ['Đếm hộ', 'Bốn cơn đầu có tiếng tích tắc mỗi giây. Sau đó phải tự đếm.'],
  ],
  hud: { lives: 'Số lần chòi còn chịu được.', caught: 'Số cơn dông đã bắt.', err: 'Lần đoán vừa rồi lệch bao nhiêu mét.', score: 'Điểm của ván này.' },
  score: ['Bắt được từ 60 điểm, trúng tim 150 điểm và mạnh gấp đôi.', 'Trúng liền nhau thì nhân 2, 3, 4 rồi 5.', 'Cứ tám cơn dông là qua một đêm: 300 điểm và thêm một mạng nếu đang thiếu.'],
  tips: ['Đếm "một nghìn lẻ một, một nghìn lẻ hai" cho đúng nhịp giây.', 'Chưa nghe sấm vẫn bấm được, nhưng nên đợi.', 'Trượt thì đọc chữ hiện ra: nó báo sét ở gần hơn hay xa hơn.'],
};
