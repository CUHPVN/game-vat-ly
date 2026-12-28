import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Xoay các ô dây để nối một vòng kín từ nguồn, qua các nhà, rồi về lại nguồn. Đóng công tắc là các nhà sáng đèn. Hết bốn cầu chì thì cả phố tối om.',
  keys: [
    ['Xoay một ô', 'Bấm chuột vào ô (chuột phải thì xoay ngược)'],
    ['Đóng công tắc', 'Bấm nút công tắc ở bên phải', 'Space'],
    ['Xem gợi ý', 'Bấm nút gợi ý ở bên phải', 'H'],
  ],
  things: [
    ['Nguồn', 'Ô cố định ở giữa, 6 V. Dây phải đi ra từ một cực và về đúng cực kia.'],
    ['Nhà', 'Mỗi nhà có thanh chờ. Hết kiên nhẫn thì mất một cầu chì.'],
    ['Pin phụ', 'Mắc cùng chiều dòng điện thì thêm 3 V, mắc ngược thì bớt 3 V.'],
    ['Điện yếu', 'Mỗi nhà cần ít nhất 1,5 V. Nối quá nhiều nhà thì phải đi qua thêm pin.'],
    ['Đoản mạch', 'Mạch kín mà không qua nhà nào là nổ cầu chì.'],
    ['Đường sáng', 'Cho thấy dây đã nối liền tới đâu tính từ nguồn.'],
  ],
  hud: { lives: 'Số cầu chì còn lại.', served: 'Số nhà đã sáng đèn.', score: 'Điểm của ván này.' },
  score: ['Một nhà 100 điểm, hai nhà cùng lúc 400, ba nhà 900, bốn nhà 1600, cứ thế tăng.', 'Mỗi ô trên mạch thêm 10 điểm.'],
  tips: ['Chờ gom hai, ba nhà rồi mới đóng công tắc, lời hơn nhiều so với từng nhà.', 'Nhà nào thanh chờ sắp cạn thì ưu tiên trước.', 'Để yên khoảng 14 giây thì gợi ý tự hiện.'],
};
