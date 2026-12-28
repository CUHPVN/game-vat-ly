import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Voi rơi xuống từng tầng. Gặp sàn cứng thì đi guốc nhọn cho vỡ, gặp gối bông thì đi ván to cho êm. Có bốn mạng, xuống càng sâu càng tốt.',
  keys: [
    ['Đi guốc nhọn', 'Giữ chuột', 'Giữ Space'],
    ['Đi ván to', 'Nhả chuột', 'Nhả Space'],
    ['Chọn ô để rơi xuống', 'Rê chuột sang ngang', '← → hoặc A D'],
  ],
  things: [
    ['Sàn gỗ', 'Đi guốc là vỡ, kể cả lúc đang đứng yên.'],
    ['Sàn gạch, sàn bê tông', 'Cứng hơn. Phải đi guốc và đang rơi nhanh thì mới đủ áp suất.'],
    ['Gối bông', 'Chịu được 150 kPa. Đi guốc giẫm vào là thủng, mất một mạng. Voi quá nặng và rơi quá nhanh thì đi ván cũng thủng.'],
    ['Ô trống', 'Rơi qua luôn, không được điểm.'],
    ['Trần gai', 'Đuổi theo từ trên xuống. Đứng lại lâu là bị đâm.'],
    ['Củ lạc', 'Thêm điểm. Khi còn ít mạng, thỉnh thoảng có món thêm một mạng.'],
    ['Lên cấp', 'Cứ 24 tầng voi nặng thêm và rơi nhanh hơn. Chọn ăn no, ván to hơn hoặc thêm mạng.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', deep: 'Số tầng đã xuống.', p: 'Áp suất dưới chân voi lúc này, tính bằng kPa.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Gỗ 5 điểm, gối 10, gạch 12, bê tông 30, củ lạc 15.', 'Cứ sáu tầng liền thì hệ số thêm một, cao nhất x6. Đứng khựng lại gần một giây hoặc mất mạng là về x1.'],
  tips: ['Nhìn tầng kế tiếp chứ đừng nhìn tầng đang giẫm.', 'Gặp bê tông mà không đủ đà thì lách sang ô khác.', 'Chưa đủ áp suất thì voi đứng lại trên sàn, đi ngang sang ô gỗ rồi giẫm.'],
};
