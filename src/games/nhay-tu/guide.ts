import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Nạp điện cho Tí Tụ rồi nhả ra để nhảy sang mái nhà kế. Hụt chân, nổ tụ hoặc mái sập ba lần là hết ván.',
  keys: [
    ['Nạp tụ', 'Giữ chuột', 'Giữ Space'],
    ['Nhảy', 'Nhả chuột', 'Nhả Space'],
  ],
  things: [
    ['Điện áp', 'Nạp càng nhiều nhảy càng xa. Càng gần đầy thì nạp càng chậm.'],
    ['Vạch 10 V', 'Chạm vạch là tụ bị đánh thủng, mất một mạng. Gần tới thì có tiếng tích dồn dập.'],
    ['Mái xanh', 'Tụ nhỏ: nạp nhanh nhưng nhảy gần.'],
    ['Mái hồng', 'Tụ lớn: nạp chậm nhưng bật xa.'],
    ['Mái chạy qua lại', 'Có sau vài mái đầu. Canh lúc nó gần nhất.'],
    ['Mái sập', 'Đứng khoảng 8 giây thì sập, càng về sau càng nhanh.'],
    ['Hạt điện', 'Treo giữa đường nhảy đẹp. Đủ 5 hạt được thêm một mạng, tối đa năm.'],
  ],
  hud: { lives: 'Số mạng còn lại.', ion: 'Số hạt điện đã gom cho mạng kế tiếp.', combo: 'Số lần đáp chính giữa liền nhau.', score: 'Điểm của ván này.' },
  score: ['Tới mái mới 10 điểm. Đáp chính giữa được 35 điểm, liền nhau thì mỗi lần thêm 15.', 'Hạt điện 20 điểm, nhảy cóc qua một mái thêm 50.'],
  tips: ['Nhìn màu mái đang đứng trước khi nạp: cùng một nhịp giữ mà nhảy xa gần khác nhau.', 'Mái kế cao hơn thì nạp thêm một chút.', 'Bấm nhả rất nhanh thì không nhảy, dùng khi lỡ tay.'],
};
