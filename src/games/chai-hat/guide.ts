import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Rót nước vào từng chai cho nó kêu đúng nốt của bài hát. Rót sai bốn lần thì hết ván. Hát hết bài này là sang bài khác, nhanh hơn.',
  keys: [
    ['Rót nước', 'Giữ chuột', 'Giữ Space'],
    ['Ngừng rót, chốt nốt', 'Nhả chuột', 'Nhả Space'],
  ],
  things: [
    ['Nốt mẫu', 'Mỗi chai kêu trước nốt cần đạt. Nghe rồi rót tới khi tiếng trùng với nó.'],
    ['Vạch xanh', 'Mực nước cần tới. Càng sát vạch càng nhiều điểm.'],
    ['Đồng hồ âm', 'Kim chạy lên khi tiếng cao dần. Không nghe được thì nhìn kim.'],
    ['Chai thắt cổ', 'Chỗ nào hẹp thì nước dâng nhanh hơn, phải nhả sớm hơn.'],
    ['Khách chờ', 'Để yên một chai quá 14 giây thì tính là rót hỏng.'],
    ['Nghe lại', 'Xong bài thì cả dàn chai hát lại đúng những gì bạn đã rót.'],
  ],
  hud: { hearts: 'Số lần còn được rót sai.', song: 'Đang ở bài thứ mấy.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Chuẩn nốt 50 điểm, gần đúng 20 điểm.', 'Cứ bốn chai liền không hỏng thì hệ số thêm một, cao nhất x5.', 'Hết bài: 15 điểm cho mỗi chai chuẩn nốt, không hỏng chai nào thì thêm 80 điểm và được trả lại một mạng.'],
  tips: ['Chỉ rót được một lần, nhả ra là chốt luôn. Đừng nhấp từng chút.', 'Nước dâng thì cột khí ngắn lại, tiếng cao dần.', 'Từ bài thứ hai giọng đổi cao thấp nên đừng học thuộc mực nước.'],
};
