import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đánh mã Morse của chữ ghi trên tàu để tàu quay mũi trước khi đâm vào đá ngầm. Bốn tàu đâm đá là hết ván.',
  keys: [
    ['Tích (chấm)', 'Bấm chuột rồi nhả ngay', 'Gõ nhanh Space'],
    ['Tè (gạch)', 'Giữ chuột lâu hơn một chút, chừng một phần tư giây', 'Giữ Space'],
  ],
  things: [
    ['Mã cạnh chữ', 'Chấm tròn là tích, gạch dài là tè. Gõ đúng thứ tự từ trái sang phải.'],
    ['Hết một chữ', 'Dừng tay nửa giây thì máy tính là xong chữ đó. Mã nào không thể nhầm với chữ khác thì được nhận ngay.'],
    ['Tàu nhiều chữ', 'Gõ lần lượt từng chữ. Đang gõ dở tàu nào thì máy chỉ nhận chữ của tàu đó.'],
    ['Chữ đã thuộc', 'Gõ đúng một chữ đủ ba lần thì tàu giấu mã đi, phải tự nhớ.'],
    ['Hết đợt', 'Đợt sau thêm một chữ mới. Chọn vá tàu, biển lặng hoặc còi vọng.'],
  ],
  hud: { hearts: 'Số tàu còn được phép đâm đá.', wave: 'Đang ở đợt thứ mấy.', sent: 'Số tàu đã cứu.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi chữ trên tàu 15 điểm. Chữ đã giấu mã thêm 15, cứu ở phút chót thêm 15.', 'Cứ năm tàu liền không gõ sai thì hệ số thêm một, cao nhất x5.', 'Hết đợt được 30 điểm nhân với số đợt.'],
  tips: ['Tích thì gõ nhẹ, tè thì giữ dài gấp ba.', 'Lo tàu gần đá ngầm nhất trước.', 'Đọc thầm theo nhịp, ví dụ chữ A là "tích tè".'],
};
