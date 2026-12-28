import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Chọn các lá mũi tên R, L, C để ghép thành mũi tên tổng thật dài, đủ điểm qua từng vòng. Hết lượt đánh mà chưa đủ điểm là hết ván. Không tính giờ.',
  keys: [
    ['Chọn hoặc bỏ một lá, tối đa 5 lá', 'Bấm vào lá bài', '1 tới 8, hoặc ← → rồi ↑'],
    ['Đánh', 'Bấm nút Đánh', 'Space'],
    ['Đổi các lá đang chọn', 'Bấm nút Đổi lá', 'E'],
  ],
  things: [
    ['Lá R', 'Mũi tên chỉ sang phải.'],
    ['Lá L và lá C', 'L chỉ lên, C chỉ xuống. Hai loại này trừ nhau.'],
    ['Cộng hưởng (nhân 4)', 'Tổng L bằng tổng C và có R.'],
    ['Bộ ba đẹp (nhân 3)', 'Có R, còn lệch lên hoặc xuống, và mũi tên tổng dài đúng một số tròn, như 3, 4, 5.'],
    ['Thẳng hàng (nhân 2)', 'Tất cả cùng một loại.'],
    ['Vuông góc (nhân 1,5)', 'Có R và có L hoặc C.'],
    ['Ngược chiều (nhân 1)', 'Chỉ có L và C.'],
    ['Linh kiện', 'Qua mỗi vòng được gắn một món, dùng tới hết ván.'],
  ],
  hud: { round: 'Đang ở vòng thứ mấy.', plays: 'Số lượt đánh còn lại của vòng này.', swaps: 'Số lần đổi lá còn lại của vòng này.', score: 'Điểm của ván này.' },
  score: ['Mỗi lượt đánh được độ dài mũi tên tổng nhân với hệ số của kiểu bài.', 'Qua vòng được 20 điểm nhân với số vòng, và 15 điểm cho mỗi lượt đánh còn dư.'],
  tips: ['Chọn lá rồi nhìn bảng tính trước khi đánh: nó cho biết kiểu bài và điểm sẽ được.', 'Lá L và C to bằng nhau thì giữ lại, chờ thêm R để ra Cộng hưởng.', 'Dùng hết lượt đổi lá, để dành cũng không được thêm điểm.'],
};
