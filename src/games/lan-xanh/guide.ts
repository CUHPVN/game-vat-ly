import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đi giao cơm, chọn tốc độ sao cho tới mỗi ngã tư đúng lúc đèn xanh. Bắt đầu với 30 giây và bốn mạng. Hết giờ hoặc hết mạng thì nghỉ.',
  keys: [
    ['Đi nhanh, đi chậm', 'Rê chuột lên để nhanh, xuống để chậm', '↑ ↓ hoặc W S'],
    ['Đổi làn', 'Rê chuột sang ngang', '← → hoặc A D'],
  ],
  things: [
    ['Thước tốc độ', 'Vạch xanh là khoảng tốc độ sẽ tới ngã tư kế đúng lúc đèn xanh. Có khi có hai, ba vạch: đi nhanh để kịp lượt này, hoặc đi chậm chờ lượt sau.'],
    ['Đèn đỏ', 'Chạy qua lúc đèn đỏ là mất một mạng.'],
    ['Xe khác', 'Xe đạp chậm nhất, rồi tới xe máy, ô tô. Đụng xe mất một mạng và bị khựng lại.'],
    ['Hộp cơm', 'Mỗi hộp thêm một giây và một ít điểm.'],
    ['Lên cấp', 'Lần đầu sau 5 ngã tư. Được chọn đèn xanh lâu hơn, thêm giờ hoặc thêm mạng, đổi lại đường đông hơn và đèn xanh ngắn hơn.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', passed: 'Số ngã tư đã qua đúng đèn xanh.', left: 'Số giây còn lại, tối đa 45. Mỗi ngã tư qua đúng thêm chừng 5 tới 6 giây.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Qua đèn xanh 20 điểm, qua đúng khoảng giữa lúc đèn xanh 40 điểm, cộng thêm tốc độ đang đi.', 'Vượt sát một xe 5 điểm, nhặt hộp cơm 10 điểm.', 'Cứ ba đèn xanh liền thì hệ số thêm một, cao nhất x6. Vượt đèn đỏ hoặc đụng xe là về x1.'],
  tips: ['Giữ kim giữa vạch xanh, đừng để sát mép.', 'Quãng đường còn lại chia cho số giây phải chờ là ra tốc độ cần đi.', 'Gần ngã tư luôn có một làn trống, đổi làn sớm thì khỏi phải phanh.'],
};
