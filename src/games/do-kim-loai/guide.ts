import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Cầm máy dò đi trên bãi cát, đào cho đủ tiền thuê máy trước khi nước lên hết bãi. Mỗi ngày 44 giây, thiếu tiền là hết ván.',
  keys: [
    ['Đi', 'Rê chuột, người đi về phía con trỏ', '← → ↑ ↓ hoặc W A S D'],
    ['Đào', 'Giữ chuột khi đang đứng ngay trên đó', 'Giữ Space'],
  ],
  things: [
    ['Tiếng bíp', 'Càng dồn là càng gần kim loại. Tắt tiếng thì nhìn kim cũng được.'],
    ['Kim lệch phải, tiếng cao', 'Vàng, bạc hoặc nhôm. Đáng đào.'],
    ['Kim lệch trái, tiếng trầm', 'Sắt vụn, chỉ được vài đồng.'],
    ['Nước lên', 'Đồ quý nằm gần mép nước phía trên, và bị nước nuốt trước. Lội nước thì đi chậm.'],
    ['Cua', 'Kẹp thì đứng im gần một giây.'],
    ['Hết ngày', 'Đủ tiền thì chọn cuộn dây to, xẻng thép hoặc giày đi cát. Ngày sau cần nhiều tiền hơn.'],
  ],
  hud: { day: 'Đang ở ngày thứ mấy.', time: 'Số giây còn lại của ngày.', money: 'Tiền đã kiếm trên số tiền thuê máy phải trả.', score: 'Điểm của ván này.' },
  score: ['Đồng bạc 40, nhẫn vàng 90, đồng hồ vàng 130, vương miện cổ 320. Ngày sau giá cao hơn.', 'Lon nhôm 8, sắt vụn từ 2 tới 5.', 'Tiền dư sau khi trả thuê máy được cộng thêm một phần tư.'],
  tips: ['Đi sát mép nước trước, về phía bờ sau.', 'Đi qua chỗ bíp dồn nhất rồi quay lại nửa bước, đừng đào vội.', 'Đang đào thì không đi được, nên nhìn cua trước khi giữ.'],
};
