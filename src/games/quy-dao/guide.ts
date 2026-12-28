import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đu quanh cọc rồi buông tay để bay sang vòng tròn kế tiếp, chạy trước cơn bão cát phía sau. Bay trượt ba lần hoặc bị bão đuổi kịp là hết ván.',
  keys: [
    ['Buông tay', 'Bấm chuột', 'Space'],
  ],
  things: [
    ['Vạch trước mặt', 'Hướng sẽ bay nếu buông ngay lúc này. Đó là tiếp tuyến của vòng tròn.'],
    ['Vòng nhỏ', 'Quay nhanh hơn vòng to dù tốc độ như nhau, nên khó canh hơn. Đổi lại nhiều điểm gấp đôi.'],
    ['Cọc nứt', 'Chỉ chịu được hai vòng rồi gãy, hất bạn bay đi.'],
    ['Cọc trôi', 'Lên xuống liên tục, phải đón trước.'],
    ['Bay trượt', 'Mất một mạng rồi quay lại cọc cũ.'],
    ['Bão cát', 'Đuổi từ bên trái, nhanh dần. Càng lên cao cấp càng đừng nấn ná.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', hops: 'Số vòng đã nhảy qua.', omega: 'Tốc độ góc: đang quay nhanh hay chậm.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Vòng thường 20 điểm, vòng cọc nứt hoặc cọc trôi 30, vòng nhỏ 40. Sao 15.', 'Nhảy cóc qua một vòng được thêm 50.', 'Buông trước khi quay hết một vòng, cứ ba lần liền thì hệ số thêm một, cao nhất x5.'],
  tips: ['Đếm nhịp nửa vòng rồi hãy buông, đừng bấm theo phản xạ.', 'Chờ vạch chỉ vào giữa vòng kế rồi mới buông.', 'Cứ 12 vòng được chọn thước ngắm, móc dài hoặc thêm mạng.'],
};
