import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Soi vali bằng đúng loại tia để tìm đồ cấm, giữ lại hết rồi mới cho vali qua. Sai năm lần là hết ván.',
  keys: [
    ['Rê kính soi', 'Rê chuột trên vali', '← → ↑ ↓ hoặc W A S D'],
    ['Giữ món đồ đang nhìn thấy', 'Bấm vào món đó', 'Space'],
    ['Đổi loại tia', 'Bấm nút ở hàng dưới', '1 tới 4'],
    ['Cho vali qua', 'Bấm nút Cho qua', 'E hoặc Enter'],
  ],
  things: [
    ['Tia X', 'Xuyên qua quần áo, thấy hình mọi món. Dao và súng bằng kim loại thì hiện đậm.'],
    ['Hồng ngoại', 'Có sau ba vali. Thấy mèo, rùa còn sống vì chúng toả hơi ấm.'],
    ['Tử ngoại', 'Có sau bảy vali. Tem thật phát sáng, tem giả thì không.'],
    ['Đồ cấm', 'Dao, súng, thú sống và tem giả. Bấm nhầm đồ thường hoặc tem thật là mất một mạng.'],
    ['Rọi tia X vào thú sống', 'Quá lâu thì bé ốm, mất một mạng.'],
    ['Hết giờ', 'Vali tự trôi qua. Còn sót đồ cấm thì mất một mạng.'],
  ],
  hud: { hearts: 'Số lần còn được phép sai.', done: 'Số vali đã soi.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi món đồ cấm 60 điểm.', 'Cho vali sạch qua được từ 30 tới 80 điểm, càng nhanh càng nhiều.', 'Cứ bốn lần đúng liền thì hệ số thêm một, cao nhất x5.'],
  tips: ['Soi hồng ngoại trước, giữ hết thú sống rồi mới bật tia X.', 'Có vali chẳng có gì cấm cả, đừng cố tìm.', 'Tìm được một món rồi vẫn phải soi tiếp, có vali giấu hai món.'],
};
