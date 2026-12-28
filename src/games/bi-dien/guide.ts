import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Gạt viên bi tích điện cho nó chạm sáng hết các bóng đèn trên bàn. Lọt mất ba viên bi là hết ván.',
  keys: [
    ['Gạt tay trái, tay phải', 'Bấm nửa trái hoặc nửa phải màn hình', '← → hoặc A D'],
    ['Gạt cả hai tay', 'Bấm lần lượt hai bên', 'Space'],
    ['Đổi dấu điện của bi', 'Bấm nút Đổi dấu (chuột phải cũng được)', 'E'],
    ['Thả bi sớm', 'Bấm chuột lúc bi còn treo phía trên', 'Space'],
  ],
  things: [
    ['Dấu của bi', 'Bi đỏ là dương, bi xanh là âm. Cùng dấu với trụ thì bị đẩy, trái dấu thì bị hút.'],
    ['Trụ tròn', 'Cùng dấu thì hất bi văng mạnh. Trái dấu thì giữ bi lăn quanh.'],
    ['Lật dấu sát trụ', 'Để trụ hút bi vào sát rồi đổi dấu, bi vọt ra rất nhanh và được thêm điểm.'],
    ['Nhiễm điện', 'Bám trụ hút hơn ba giây thì bi tự đổi dấu và bị đẩy ra.'],
    ['Bóng đèn', 'Chạm vào là sáng. Sáng hết thì lên bàn mới và chọn một món.'],
    ['Năm giây đầu', 'Lọt bi trong lúc này thì được trả lại.'],
  ],
  hud: { balls: 'Số bi còn lại.', table: 'Đang ở bàn thứ mấy.', lamps: 'Số đèn đã sáng trên tổng số đèn.', mult: 'Hệ số nhân điểm. Lên bàn thì thêm một, lọt bi thì bớt một.', score: 'Điểm của ván này.' },
  score: ['Đèn 30 điểm, đụng trụ cùng dấu 10 điểm. Lật dấu càng sát trụ càng nhiều điểm.', 'Tất cả nhân với hệ số, cao nhất x6.', 'Sáng hết bàn được 150 điểm nhân với số bàn.'],
  tips: ['Đổi dấu để lái bi giữa không trung, đừng chỉ trông vào tay gạt.', 'Bi rơi giữa hai tay gạt thì đổi dấu cho trụ hút lên.', 'Đổi dấu xong phải nghỉ hơn một giây mới đổi tiếp được.'],
};
