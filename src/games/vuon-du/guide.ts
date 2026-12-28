import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Vượn đu từ cành này sang cành khác, đi càng xa càng tốt. Rơi xuống nước hoặc đụng tổ ong ba lần là hết ván.',
  keys: [
    ['Bám cành có vòng trắng', 'Giữ chuột', 'Giữ Space'],
    ['Buông để bay', 'Nhả chuột', 'Nhả Space'],
  ],
  things: [
    ['Vòng trắng', 'Cành gần nhất đang với tới được. Không có vòng trắng thì giữ cũng không bám được gì.'],
    ['Đầu ván', 'Vượn được treo sẵn. Bấm rồi nhả thì mới bắt đầu bay.'],
    ['Buông đẹp', 'Vừa qua đáy, đang bay chếch lên và đủ nhanh.'],
    ['Cành mục', 'Có sau khoảng 45 m. Chịu được hơn một giây rồi gãy.'],
    ['Tổ ong', 'Đụng vào là mất một mạng. Có tổ treo cao, có tổ nằm thấp.'],
    ['Rơi xuống nước', 'Mất một mạng rồi được treo lại ở cành gần đó.'],
  ],
  hud: { lives: 'Số mạng còn lại.', dist: 'Đã đi được bao xa.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Buông đẹp 20 điểm, chuối 5 điểm một quả, cứ 10 m được 10 điểm.', 'Cứ ba lần buông đẹp liền thì hệ số thêm một, cao nhất x6. Buông lệch là về x1.'],
  tips: ['Đừng buông ngay dưới đáy, đợi vượn vừa hếch lên một chút.', 'Buông quá muộn thì bay cao mà không xa.', 'Chuối nằm theo đường bay đẹp, cứ bay theo chuối.'],
};
