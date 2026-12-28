import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Xoay gương để hắt ánh sáng đom đóm vào lũ ma trước khi chúng chạm vào chú tiểu. Bị chạm bốn lần thì hết ván.',
  keys: [
    ['Xoay gương', 'Rê chuột quanh chú tiểu', '← → hoặc A D'],
    ['Lau gương khi bị mờ', 'Giữ chuột', 'Giữ Space'],
  ],
  things: [
    ['Đom đóm', 'Nguồn sáng, bay chậm quanh chú tiểu. Nó ở sau lưng gương thì không có tia nào hắt ra.'],
    ['Tia sáng', 'Bật ra với góc phản xạ bằng góc tới. Chiếu trúng ma một lúc thì ma tan, trong lúc bị chiếu ma đi chậm lại.'],
    ['Ma nhỏ, ma to', 'Ma to có từ đêm thứ hai, đi chậm nhưng phải chiếu lâu.'],
    ['Ma dơi', 'Có từ đêm thứ ba. Bay nhanh, lượn qua lượn lại, chạm sáng là tan ngay.'],
    ['Ma sương', 'Có từ đêm thứ tư. Tới gần thì phun mờ gương, tia sáng toả lung tung và yếu hẳn.'],
    ['Hết đêm', 'Chọn thêm đom đóm, tia sáng mạnh hơn, hoặc gương to hơn kèm một mạng.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', wave: 'Đang ở đêm thứ mấy.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Ma nhỏ 10 điểm, ma dơi 20, ma sương 25, ma to 30.', 'Trừ liền bốn con, con này cách con kia dưới hai giây rưỡi, thì hệ số thêm một, cao nhất x5.', 'Qua mỗi đêm được thưởng 25 điểm nhân với số đêm.'],
  tips: ['Đừng chĩa gương vào con ma. Chĩa vào chính giữa đom đóm và con ma.', 'Trong lúc lau thì không có tia nào hắt ra, nên lau khi ma còn xa.', 'Lo con gần nhất trước, ma dơi thì chỉ cần lướt tia qua.'],
};
