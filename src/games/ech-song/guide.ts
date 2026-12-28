import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đưa ếch nhảy qua hàng lá sen đang nhấp nhô theo sóng. Đứng trên lá chìm, nhảy vào chỗ mất lá hoặc bị cò đuổi kịp bốn lần là hết ván.',
  keys: [
    ['Nhảy một lá', 'Bấm chuột rồi nhả ngay', 'Gõ nhanh Space'],
    ['Nhảy xa đúng một bước sóng', 'Giữ chuột một chút rồi nhả', 'Giữ Space một chút rồi nhả'],
  ],
  things: [
    ['Lá ở đáy sóng', 'Chìm dưới nước. Đứng ở đó hơn nửa giây là mất mạng.'],
    ['Nhảy một bước sóng', 'Hai lá cách nhau đúng một bước sóng luôn cao thấp y như nhau. Đang đứng lá cao thì nhảy xa chắc chắn cũng tới lá cao.'],
    ['Chỗ mất lá', 'Có về sau. Chỗ nào mất lá thì luôn nhảy xa qua được.'],
    ['Tảng đá', 'Không bao giờ chìm. Mất mạng thì quay lại tảng đá gần nhất phía sau.'],
    ['Sóng kế', 'Mỗi vùng nước có bước sóng khác nhau. Lên đá là được báo trước vùng kế dài bao nhiêu lá.'],
    ['Cò', 'Đuổi từ phía sau, nên đừng đứng lâu trên đá.'],
  ],
  hud: { lives: 'Số mạng còn lại, tối đa bốn.', dist: 'Đã đi được bao nhiêu lá.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi lá 5 điểm, nhảy xa được thêm 10, đáp đúng ngọn sóng thêm 8.', 'Ruồi trên lá 15 điểm.', 'Cứ tám cú nhảy liền thì hệ số thêm một, cao nhất x5.'],
  tips: ['Đứng ở ngọn sóng rồi mới nhảy xa.', 'Sóng chạy về phía trước, nên nhảy đều tay thì đi theo được ngọn sóng.', 'Còn đủ mạng mà nhặt tim thì được 60 điểm.'],
};
