import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Chụp ảnh thú hoang cho nét trước khi chúng húc đổ máy. Bị húc ba lần thì hết ván.',
  keys: [
    ['Ngắm sang trái, phải', 'Rê chuột sang ngang', '← → hoặc A D'],
    ['Lấy nét', 'Rê chuột lên để nét ở xa, xuống để nét ở gần', '↑ ↓ hoặc W S'],
    ['Chụp', 'Bấm chuột', 'Space'],
  ],
  things: [
    ['Khung ngắm', 'Chuyển vàng là chụp được, chuyển xanh là nét căng.'],
    ['Thú tới gần', 'Càng gần thì phim phải càng xa thấu kính, nên phải kéo xuống dần. Lúc sát máy thì phải kéo rất nhanh.'],
    ['Tê giác', 'Đi thẳng tới bạn.'],
    ['Thỏ', 'Có từ cấp 2, vừa tới vừa lượn qua lại.'],
    ['Hổ', 'Có từ cấp 3, rình từng bước rồi vồ khi còn chừng 3 m.'],
    ['Chim quý', 'Đậu yên hơn sáu giây rồi bay mất. Không húc máy, nhiều điểm nhất.'],
  ],
  hud: { hearts: 'Số lần còn được phép bị húc.', photos: 'Số ảnh nét đã chụp.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Thỏ 25 điểm, tê giác 30, hổ 40, chim quý 70. Chụp càng gần càng nhiều điểm, tối đa gấp đôi.', 'Nét căng được thêm 15. Hai con cùng nét trong một khung thì điểm gấp đôi cho cả hai.', 'Cứ ba ảnh liền không mờ thì hệ số thêm một, cao nhất x5.'],
  tips: ['Chụp mờ thì nhìn chữ hiện ra: nó báo phải đưa lên hay kéo xuống.', 'Lo con gần nhất trước, chụp xong là nó chạy đi.', 'Chụp xong phải chờ nửa giây mới chụp tiếp, đừng bấm bừa.'],
};
