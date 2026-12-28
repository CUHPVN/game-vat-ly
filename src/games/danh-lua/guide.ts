import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Nạp cuộn dây rồi nhả đúng lúc pít-tông lên tới đỉnh để bugi nổ giòn, xe chạy nhanh. Tới từng trạm trước khi hết giờ.',
  keys: [
    ['Nạp dòng điện vào cuộn dây', 'Giữ chuột từ vạch xanh dương', 'Giữ Space'],
    ['Đánh lửa', 'Nhả chuột khi kim chạm vùng xanh lá', 'Nhả Space'],
  ],
  things: [
    ['Vòng kim', 'Mỗi vòng là một lần pít-tông lên đỉnh. Mỗi vòng chỉ nổ được một lần.'],
    ['Nạp thiếu', 'Dòng chưa đủ thì tia lửa yếu, xe không được đẩy.'],
    ['Giữ quá lâu', 'Cuộn dây nóng, nghỉ một giây rưỡi.'],
    ['Nổ sớm', 'Máy giật ngược, mất tốc độ. Bỏ lỡ một vòng cũng làm xe chậm lại.'],
    ['Số xe', 'Tự lên số khi đủ nhanh. Sau mỗi lần lên số thì kim quay chậm lại.'],
    ['Trạm', 'Được cộng thêm giây. Cứ hai trạm chọn một món lắp vào máy.'],
  ],
  hud: { time: 'Số giây còn lại để tới trạm kế.', speed: 'Tốc độ xe.', gear: 'Xe đang ở số mấy.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Nổ giòn 10 điểm, hơi lệch 4 điểm, vượt mặt một xe 40.', 'Cứ bốn lần nổ giòn liền thì hệ số thêm một, cao nhất x6.', 'Tới trạm được từ 130 điểm, trạm sau nhiều hơn trạm trước.'],
  tips: ['Vừa nổ xong là giữ ngay cho vòng kế.', 'Kim quay càng nhanh thì càng phải nạp sớm và nhả sớm hơn một chút.', 'Lên dốc xe ì lại, lúc này nổ giòn quan trọng nhất.'],
};
