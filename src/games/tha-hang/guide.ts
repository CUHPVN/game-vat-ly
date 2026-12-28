import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Lái máy bay thả thùng hàng xuống từng nhà trong vùng lũ. Bỏ sót nhà, vướng cột điện hoặc đụng đàn cò bốn lần là hết ván.',
  keys: [
    ['Thả hàng', 'Bấm chuột', 'Space'],
    ['Bay cao, bay thấp', 'Rê chuột lên xuống', '↑ ↓ hoặc W S'],
  ],
  things: [
    ['Đường rơi', 'Thùng vẫn giữ tốc độ của máy bay nên vừa rơi vừa trôi tới trước. Vạch chấm chỉ đoạn đầu của đường rơi.'],
    ['Nhà, bè, xuồng', 'Nhà đứng yên, bè dập dềnh qua lại, xuồng chạy hẳn một hướng.'],
    ['Số thùng', 'Chở tối đa 9 thùng. Trúng một nhà được trả lại một thùng, còn dưới 3 thùng thì cứ hai giây có thêm một.'],
    ['Bóng bay', 'Bay chạm vào thì được 3 thùng.'],
    ['Cột điện, đàn cò', 'Phải bay cao qua cột, và tránh độ cao của đàn cò.'],
    ['Lên cấp', 'Lần đầu sau 7 nhà. Máy bay nhanh hơn, và bạn chọn vạch ngắm dài hơn, thùng to hơn hoặc thêm mạng.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', helped: 'Số nhà đã nhận được hàng.', ammo: 'Số thùng còn trên máy bay.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Trúng nhà 20 điểm, trúng ngay giữa 40.', 'Thả từ tầm trung thì gấp đôi, từ trên cao thì gấp ba.', 'Cứ ba thùng liền không trượt thì hệ số thêm một, cao nhất x5.'],
  tips: ['Bay thấp thì rơi nhanh, gần như thả ngay trên đầu là trúng.', 'Trượt thì đọc chữ hiện ra: nó báo phải thả sớm hơn hay muộn hơn.', 'Thả trượt không mất mạng, còn thùng thì thả thêm một phát nữa.'],
};
