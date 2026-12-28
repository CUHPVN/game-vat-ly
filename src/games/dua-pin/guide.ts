import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đua xe điện trên đường ray với ba xe khác. Hai chặng đầu chỉ cần không về chót, từ chặng 3 phải về nhất hoặc nhì.',
  keys: [
    ['Bóp ga', 'Giữ chuột', 'Giữ Space'],
    ['Nhả ga', 'Nhả chuột', 'Nhả Space'],
  ],
  things: [
    ['Khúc cua đỏ', 'Vào quá nhanh thì xe trượt rồi văng khỏi ray, mất một giây.'],
    ['Pin nóng', 'Bóp ga liên tục thì pin nóng lên, điện trở trong tăng, xe ì đi. Nóng quá thì tự ngắt gần hai giây.'],
    ['Nhả ga', 'Pin nguội rất nhanh, xe chậm lại từ từ.'],
    ['Đồng hồ điện', 'Dòng điện càng lớn thì điện áp còn lại cho động cơ càng tụt.'],
    ['Qua chặng', 'Lắp một món: pin xịn, tản nhiệt, lốp bám đường hoặc động cơ khoẻ.'],
  ],
  hud: { race: 'Đang ở chặng thứ mấy.', lap: 'Vòng đang chạy trên số vòng của chặng.', rank: 'Bạn đang đứng thứ mấy trên bốn xe.', score: 'Điểm của ván này.' },
  score: ['Về nhất 300 điểm, về nhì 150, về ba 60, cộng thêm 50 điểm nhân với số chặng.', 'Qua khúc cua không văng được 10 điểm, qua sát mức giới hạn được 25.'],
  tips: ['Nhả ga trước cua, bóp lại khi xe sắp ra khỏi cua.', 'Đường thẳng dài cũng nên nhả một nhịp cho pin nguội.', 'Vòng đầu cứ đi chậm để thuộc đường.'],
};
