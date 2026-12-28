import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Lái đường sóng của bạn cho trùng các chấm vàng của bài hát. Đi hết ba bài là thắng, tín hiệu tụt về 0 là hết ván.',
  keys: [
    ['Đổi tần số: sóng thưa hay dày', 'Rê chuột sang trái cho thưa, sang phải cho dày', '← → hoặc A D'],
    ['Đổi biên độ: sóng cao hay thấp', 'Rê chuột ra xa đường giữa cho cao, lại gần cho thấp', '↑ ↓ hoặc W S'],
  ],
  things: [
    ['Nét đứt', 'Đường sóng bạn sẽ vẽ ra nếu giữ nguyên tay. Chỉnh cho nó nằm lên các chấm.'],
    ['Chấm vàng', 'Đi đúng thì tín hiệu tăng một chút, lệch thì tụt.'],
    ['Khoá nhịp', 'Tần số gần đúng thì máy tự kéo sóng vào khớp nhịp giúp bạn.'],
    ['Nốt nhạc', 'Nốt càng cao thì sóng càng dày. Nốt lặp lại thì đổi biên độ, tức là to nhỏ khác nhau.'],
    ['Hết một bài', 'Được chấm từ không tới ba sao, rồi lấy lại một phần tín hiệu.'],
  ],
  hud: { song: 'Đang ở bài thứ mấy trên ba bài.', freq: 'Tần số sóng của bạn.', period: 'Chu kì: thời gian một lần dao động.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi chấm 5 điểm. Trúng gần trọn một nốt được thêm 40.', 'Cứ 12 chấm liền thì hệ số thêm một, cao nhất x8.', 'Hết bài mỗi sao được 300 điểm. Ba sao khi trúng trên 90% số chấm.'],
  tips: ['Chỉnh thưa dày cho đúng trước, cao thấp chỉnh sau.', 'Nhìn các chấm phía trước chứ đừng nhìn đầu sóng.', 'Giữa hai nốt không có chấm, đó là lúc để đổi tay.'],
};
