import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Lật phần sóng âm lên cho dòng điện luôn chạy một chiều, giữ cho pin không cạn. Pin về 0% là hết ván.',
  keys: [
    ['Lật sóng', 'Giữ chuột khi sóng ở dưới vạch', 'Giữ Space'],
    ['Thôi lật', 'Nhả chuột khi sóng ở trên vạch', 'Nhả Space'],
  ],
  things: [
    ['Sóng dưới vạch (hồng)', 'Giữ thì nó lật lên thành dòng xuôi. Không giữ thì dòng chạy ngược, pin tụt nhanh.'],
    ['Sóng trên vạch', 'Để yên. Giữ nhầm lúc này thì lại thành dòng ngược.'],
    ['Điốt', 'Hết mỗi chặng được chọn một món. Mỗi điốt chặn bớt dòng ngược, sai tay đỡ mất pin hơn.'],
    ['Đủ bốn điốt', 'Máy tự lật. Lúc này giữ nút để tụ đỡ chỗ sóng tụt, nhả ra khi sóng cao để tụ nạp lại.'],
    ['Máy phát mới', 'Xong chặng giữ tụ thì điốt về 0 và mọi điểm được nhân lên.'],
    ['Đoạn phẳng', 'Thỉnh thoảng sóng nghỉ một nhịp, làm gì cũng được.'],
  ],
  hud: { charge: 'Pin còn lại.', diodes: 'Số điốt đã có trên bốn.', combo: 'Số nửa sóng đúng liền nhau.', score: 'Điểm của ván này.' },
  score: ['Mỗi nửa sóng đúng được từ 11 tới 30 điểm, liền nhau càng nhiều càng cao.', 'Sao trên đỉnh sóng 15 điểm. Hết chặng 150.', 'Cứ năm nửa sóng đúng liền thì pin được thêm 3%.'],
  tips: ['Nhìn chỗ sóng cắt vạch giữa, đó là lúc đổi tay.', 'Sóng lúc thưa lúc dày, đừng đếm nhịp cố định.', 'Pin dưới 40% thì chọn sạc nhanh thay vì điốt.'],
};
