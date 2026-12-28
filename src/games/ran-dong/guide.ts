import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Con rắn là sợi dây đồng nối nguồn với bóng đèn ở đuôi. Ăn bóng đèn để ghi điểm mà đừng để đèn đuôi tắt. Đoản mạch ba lần hoặc đèn tắt quá lâu là hết ván.',
  keys: [
    ['Lái đầu rắn', 'Rê chuột, rắn bò về phía con trỏ', '← → ↑ ↓ hoặc W A S D'],
  ],
  things: [
    ['Bóng đèn', 'Ăn vào thì ghi điểm nhưng dây dài ra, điện trở tăng, đèn đuôi mờ đi.'],
    ['Đồng (Cu)', 'Dây to ra, điện trở giảm.'],
    ['Bạc (Ag)', 'Dẫn điện tốt hơn trong 9 giây, và tẩy luôn gỉ sét.'],
    ['Kìm', 'Cắt bớt gần nửa dây.'],
    ['Gỉ sét', 'Điện trở gấp đôi trong 7 giây.'],
    ['Con chuột', 'Bò tới gặm dây, gặm gần một giây là đứt, mất đoạn đuôi và mất điểm. Dùng đầu rắn chạm vào nó để đuổi.'],
    ['Cắn trúng thân mình', 'Đoản mạch, mất một cầu chì và cả đoạn đuôi. Chạm mép bàn thì chỉ trượt dọc theo mép.'],
    ['Đèn sắp tắt', 'Dòng dưới 0,86 A trong 7 giây liền thì đèn tắt hẳn, hết ván.'],
  ],
  hud: { fuses: 'Số cầu chì còn lại. Cứ 15 bóng đèn được thay một cái.', R: 'Điện trở của dây.', I: 'Dòng điện qua đèn đuôi.', score: 'Điểm của ván này.' },
  score: ['Mỗi bóng đèn được từ 10 tới 50 điểm: đèn đuôi càng sáng thì càng nhiều.', 'Đuổi được chuột 40 điểm, bạc 30, kìm 20, đồng 15.'],
  tips: ['Thấy đồng là nhặt, vì điểm phụ thuộc đèn sáng chứ không phải dây dài.', 'Bò vòng rộng, đừng quay đầu gấp.', 'Chuột tới thì quay lại đuổi ngay, vừa được điểm vừa giữ được dây.'],
};
