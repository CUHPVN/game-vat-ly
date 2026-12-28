import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Phi thuyền tự bay tới giữa hai đường ray từ. Đổi cực để lên xuống, né đá, nhặt sao. Dính ray hoặc đâm đá ba lần thì hết ván.',
  keys: [
    ['Đổi cực N và S', 'Bấm chuột', 'Space'],
  ],
  things: [
    ['Màu của tàu và ray', 'Cùng màu là cùng cực, bị đẩy ra. Khác màu là khác cực, bị hút vào.'],
    ['Khoảng cách tới ray', 'Càng gần ray lực càng mạnh, nên phải đổi cực sớm khi đang lao vào.'],
    ['Đá', 'Có tảng đứng yên, có tảng trôi lên xuống, có cặp chừa một khe ở giữa.'],
    ['Sao', 'Nhặt liền nhau thì điểm nhân lên. Bỏ sót một ngôi là tính lại từ x1.'],
    ['Vạch vàng', 'Qua vạch này thì hai ray đổi cực cho nhau, đang bị đẩy thành bị hút.'],
  ],
  hud: { lives: 'Số mạng còn lại.', dist: 'Quãng đường đã bay.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Nhặt sao 10 điểm, cứ năm ngôi liền thì hệ số thêm một, không có mức trần.', 'Bay sát ray mà không chạm: cứ một phần ba giây được 5 điểm, cũng nhân hệ số.', 'Vượt qua một chỗ có đá được 10 điểm.'],
  tips: ['Bấm nhịp đều để lơ lửng ở giữa, rồi mới ngả lên hoặc xuống.', 'Thấy vạch vàng thì chuẩn bị bấm ngay lúc đi qua.', 'Tàu bay nhanh dần, về sau nên đổi cực sớm hơn.'],
};
