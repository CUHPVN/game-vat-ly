import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Nấu ăn trên bốn bếp điện. Món nào đủ số Wh ghi trên phiếu thì dọn ra ngay. Để cháy hoặc để khách bỏ về năm lần là hết ván.',
  keys: [
    ['Đặt món đầu hàng lên bếp', 'Bấm vào bếp trống', 'Space'],
    ['Dọn món ra', 'Bấm vào nồi khi kim ở vùng xanh', 'Space'],
    ['Chọn công suất: tắt, 500, 1000, 2000 W', 'Bấm một trong bốn nút dưới bếp', '↑ ↓'],
    ['Chuyển sang bếp khác', 'Bấm thẳng vào bếp đó', '← →'],
  ],
  things: [
    ['Phiếu món', 'Ghi số Wh cần và mức W lớn nhất món đó chịu được.'],
    ['Điện năng', 'Bằng công suất nhân thời gian. Trong game một giây tính là một phút.'],
    ['Vùng xanh', 'Kim vào vùng này là chín tới. Quá đi thì khét, để nữa thì cháy.'],
    ['Lửa quá to', 'Vượt mức món chịu được khoảng một giây là cháy.'],
    ['Tắt bếp giữa chừng', 'Món nguội đi từ từ, phải đun bù.'],
    ['Aptomat', 'Tổng công suất vượt mức một lúc thì nhảy: tối om ba giây, bếp nào cũng tắt.'],
  ],
  hud: { hearts: 'Số lần còn được phép hỏng.', day: 'Đang ở ngày thứ mấy.', kwh: 'Tổng điện năng đã dùng, như số trên công tơ.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi món từ 20 tới 60 điểm, dọn lúc vừa chín tới thì gấp rưỡi. Hơi khét chỉ được 5.', 'Cứ bốn món ngon liền thì hệ số thêm một, cao nhất x5.', 'Hết ngày được thưởng, ngày sau nhiều hơn ngày trước.'],
  tips: ['Món cần nhiều Wh thì để lửa to lúc đầu, gần chín thì vặn nhỏ lại.', 'Lệch giờ các nồi ra, đừng để hai món chín cùng lúc.', 'Nước phở chỉ chịu 500 W, đặt sớm cho kịp.'],
};
