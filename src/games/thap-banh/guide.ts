import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Thả từng tầng bánh đang đung đưa xuống đỉnh tháp, xếp càng cao càng tốt. Rơi hẳn ra ngoài thì mất một đế dự phòng, hết đế mà rơi nữa là hết ván.',
  keys: [
    ['Thả bánh', 'Bấm chuột', 'Space'],
  ],
  things: [
    ['Bóng trên đỉnh tháp', 'Chỗ bánh sẽ chạm nếu thả ngay bây giờ. Bóng vàng là chuẩn.'],
    ['Phần thừa', 'Bánh lệch ra ngoài bao nhiêu thì bị cắt bấy nhiêu, các tầng sau cũng hẹp lại theo.'],
    ['Thả chuẩn', 'Từ lần chuẩn thứ ba liền nhau, bánh nở rộng lại.'],
    ['Tầng tắt dần', 'Thỉnh thoảng có tầng đung đưa nhỏ dần. Chờ một lúc thì dễ thả hơn.'],
    ['Tháp cao', 'Từ tầng 12 cả tháp cũng đung đưa.'],
    ['Để lâu', 'Quá 14 giây thì bánh tự rơi.'],
  ],
  hud: { floors: 'Số tầng đã xếp.', spare: 'Số đế dự phòng còn lại.', period: 'Chu kì: bánh đi một lượt qua lại mất bao lâu.', amp: 'Biên độ: bánh văng ra xa bao nhiêu.', score: 'Điểm của ván này.' },
  score: ['Tầng bình thường 10 điểm.', 'Thả chuẩn được 30 điểm, chuẩn liền nhau thì mỗi lần thêm 10.', 'Cứ 10 tầng thưởng 100.'],
  tips: ['Nhìn bóng mà bấm, đừng nhìn chiếc bánh.', 'Bánh qua giữa nhanh nhất, nên bấm sớm hơn một chút.', 'Bánh còn hẹp thì đi chậm lại, chờ đủ ba lần chuẩn để nở ra.'],
};
