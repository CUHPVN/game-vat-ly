import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Cánh cụt trượt đồi chạy trước trận tuyết lở. Đè người lúc xuống dốc, buông lúc lên dốc để bay thật xa. Tuyết lở đuổi kịp là hết ván.',
  keys: [
    ['Đè người xuống', 'Giữ chuột', 'Giữ Space'],
    ['Buông để bay', 'Nhả chuột', 'Nhả Space'],
  ],
  things: [
    ['Xuống dốc', 'Giữ nút thì lao nhanh hơn hẳn.'],
    ['Lên dốc', 'Buông ra thì bay khỏi đỉnh đồi. Vẫn giữ thì bị ghì sát đất.'],
    ['Đáp', 'Đáp xuôi theo sườn đang xuống thì giữ được đà. Đáp vào sườn đang lên thì bẹp, mất đà và mất chuỗi.'],
    ['Pha lê tím', 'Nằm ở đáy dốc. Đang giữ nút mà chạm vào thì vọt mạnh.'],
    ['Phi như bay', 'Đáp đẹp bốn lần liền thì trong bốn giây không bị chậm lại.'],
    ['Tuyết lở', 'Nhanh dần theo thời gian. Nghe tiếng tích tắc là nó đã ở sát sau lưng.'],
  ],
  hud: { dist: 'Quãng đường đã trượt.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Cứ 40 m được 10 điểm.', 'Đáp đẹp được từ 20 điểm, bay càng cao càng nhiều, nhân với hệ số. Mỗi lần đáp đẹp hệ số thêm một, cao nhất x8.', 'Cá 10 điểm nhân hệ số. Pha lê 40 điểm nếu đang giữ nút, không thì 15.'],
  tips: ['Đang bay mà muốn đáp đúng sườn xuống thì giữ nút để rơi nhanh.', 'Buông ngay trước khi hết dốc chứ đừng đợi tới đỉnh.', 'Lỡ bẹp thì giữ nút ở dốc kế là lấy lại đà.'],
};
