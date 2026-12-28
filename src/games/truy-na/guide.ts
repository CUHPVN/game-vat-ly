import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Rê kính lúp tìm con vật giống hệt tranh truy nã trong đám con vật bé xíu. Bắt nhầm hoặc để hết giờ bốn lần là hết ván.',
  keys: [
    ['Rê kính lúp', 'Rê chuột', '← → ↑ ↓ hoặc W A S D'],
    ['Bắt con ở giữa kính', 'Bấm chuột', 'Space'],
    ['Đổi giữa kính 3× và 6×', 'Bấm nút Đổi kính (chuột phải cũng được)', 'E'],
  ],
  things: [
    ['Tranh truy nã', 'Xem năm điều: con gì, màu gì, đội gì, có kính không, có ria không. Phải đúng cả năm.'],
    ['Kính 3×', 'Phóng ít nhưng thấy được vùng rộng, dùng để tìm.'],
    ['Kính 6×', 'Phóng to, thấy rõ ria và kính mắt, dùng để nhìn kĩ.'],
    ['Rê nhanh, rê chậm', 'Rê nhanh thì hình nhỏ lại, dừng tay một chút thì hình phóng to hết cỡ.'],
    ['Vòng khoanh vùng', 'Hiện ra khi đã hết hơn một phần ba thời gian. Nghi phạm ở quanh đó.'],
  ],
  hud: { hearts: 'Số lần còn được phép sai.', got: 'Số nghi phạm đã bắt đúng.', g: 'Kính đang cầm.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi nghi phạm 40 điểm, cộng 3 điểm cho mỗi giây còn thừa.', 'Cứ ba lần bắt đúng liền thì hệ số thêm một, cao nhất x5.'],
  tips: ['Tìm theo màu trước vì màu nhìn thấy được cả khi rê nhanh, rồi mới xem mũ, kính, ria.', 'Gần giống mà lệch một điều là bẫy. Càng về sau bẫy càng nhiều.', 'Cứ năm nghi phạm thì được chọn kính bản to, nhân chứng hoặc thêm mạng.'],
};
