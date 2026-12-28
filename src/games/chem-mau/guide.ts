import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Chém trái cây tung lên sân khấu, chừa quả mực ra. Đèn đổi màu làm quả cũng đổi màu theo. Có ba mạng.',
  keys: [
    ['Chém', 'Giữ chuột rồi vung nhanh qua quả'],
    ['Bật đèn trắng để thấy màu thật', 'Bấm nút Đèn trắng (chuột phải cũng được)', 'E'],
  ],
  things: [
    ['Màu dưới đèn', 'Vật chỉ trả lại phần ánh sáng nó phản xạ được. Dưới đèn đỏ, quả lục và quả lam trông đen thui.'],
    ['Quả mực', 'Đèn nào cũng đen. Chém trúng là mất một mạng, để nó rơi thì không sao.'],
    ['Quả khách thích', 'Hiện ở góc màn hình, cứ 13 giây lại đổi. Chém đúng thì gấp ba điểm.'],
    ['Đèn trắng', 'Có hai lần, mỗi lần gần hai giây. Cứ 14 quả được thêm một lần.'],
    ['Quả rơi', 'Để rơi đủ bảy quả là mất một mạng.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', miss: 'Số quả đã để rơi trên số được phép.', torch: 'Số lần bật đèn trắng còn lại.', score: 'Điểm của ván này.' },
  score: ['Mỗi quả 10 điểm. Đúng quả khách thích thêm 20, chém trúng quả đang trông đen thêm 30.', 'Chém liền tay, quả sau cách quả trước dưới nửa giây, thì điểm nhân dần lên, cao nhất x5.'],
  tips: ['Quả nào vừa có màu dưới đèn trước thì chắc chắn không phải quả mực.', 'Chờ hai, ba quả bay gần nhau rồi vung một nhát.', 'Không chắc thì để rơi một quả còn hơn chém trúng quả mực.'],
};
