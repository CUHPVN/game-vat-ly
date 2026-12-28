import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Mở tiệm sơn vòng màu cho điện trở. Khách cần số ôm nào thì chấm đúng ba màu đó. Năm khách bỏ về là hết ván.',
  keys: [
    ['Chấm một lọ màu', 'Bấm vào lọ', '0 tới 9'],
    ['Chọn lọ rồi chấm', 'Bấm thẳng vào lọ là đủ', '← → rồi Space'],
    ['Xoá vòng vừa chấm', 'Bấm nút xoá cạnh điện trở', 'Backspace'],
    ['Trả lời khách tới hỏi', 'Bấm vào con số đúng'],
  ],
  things: [
    ['Ba vòng màu', 'Vòng một và vòng hai là hai chữ số, vòng ba là số chữ số 0 thêm vào sau. Ví dụ đỏ, tím, nâu là 270 Ω.'],
    ['Khách cần sơn', 'Ghi số ôm. Chấm đủ ba màu là giao luôn.'],
    ['Khách tới hỏi', 'Mang điện trở có sẵn màu, bạn đọc ra số rồi bấm.'],
    ['Khách nối tiếp', 'Có từ khách thứ 10. Cần hai con giống nhau, mỗi con bằng một nửa số ghi.'],
    ['Nhãn bong', 'Từ khách thứ 8 nhãn số trên lọ bong dần, phải nhớ màu.'],
    ['Chấm sai', 'Không mất mạng, nhưng khách nào cũng sốt ruột thêm 2 giây.'],
  ],
  hud: { hearts: 'Số khách còn được phép bỏ về.', served: 'Số khách đã phục vụ.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi khách từ 40 tới 130 điểm. Khách nối tiếp nhiều nhất, phục vụ càng nhanh càng nhiều.', 'Cứ ba khách liền không sai thì hệ số thêm một, cao nhất x5.'],
  tips: ['Đen là 0, nâu 1, đỏ 2, rồi cam, vàng, lục, lam, tím, xám, trắng là 9.', 'Lo khách có thanh chờ ngắn nhất trước.', 'Cứ 9 khách được sắm một món, dán lại nhãn là món cứu nguy tốt.'],
};
