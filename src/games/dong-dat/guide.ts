import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Tìm tâm chấn trên bản đồ thật nhanh để báo động trước khi sóng rung tới các thành phố. Báo nhầm hoặc quá trễ bốn lần là hết ván.',
  keys: [
    ['Báo động tại một chỗ', 'Bấm thẳng vào chỗ đó trên bản đồ', 'Space'],
    ['Di chuyển điểm ngắm', 'Rê chuột', '← → ↑ ↓ hoặc W A S D'],
  ],
  things: [
    ['Sóng P và sóng S', 'Sóng P chạy nhanh nên tới trạm trước, chỉ báo tin. Sóng S tới sau và mới làm rung đổ.'],
    ['Vòng tròn quanh trạm', 'Lớn dần trong lúc chờ sóng S. Sóng S tới thì vòng đứng yên, và tâm chấn nằm đúng trên vòng đó.'],
    ['Hai vòng đã chốt', 'Cắt nhau ở hai chỗ, một chỗ là thật.'],
    ['Vòng thứ ba', 'Cho biết chắc chắn, nhưng phải chờ thêm và có thêm thành phố bị rung.'],
    ['Cứ ba trận', 'Chọn thêm trạm đo, bản đồ kĩ hơn hoặc nhà chống rung.'],
  ],
  hud: { hearts: 'Số lần còn được phép sai.', round: 'Đang ở trận thứ mấy.', saved: 'Số thành phố đã cứu.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi thành phố chưa bị rung được 25 điểm.', 'Báo sớm thì mỗi trạm chưa chốt vòng được thêm 40. Trúng gần sát tâm chấn thêm 40.', 'Cứ hai trận đúng liền thì hệ số thêm một, cao nhất x5.'],
  tips: ['Được phép lệch một khoảng nhỏ, không cần trúng từng chút.', 'Có hai chỗ cắt thì nhìn vòng thứ ba đang lớn dần: chỗ nào nó sắp chạm tới là chỗ đúng.', 'Còn ít mạng thì cứ chờ đủ ba vòng cho chắc.'],
};
