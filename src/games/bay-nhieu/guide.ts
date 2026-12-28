import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Chạy giữa bầy nhiễu, để linh kiện tự đánh, nhặt hạt sáng lên cấp. Trụ đủ 5 phút là thắng, hết máu là thua.',
  keys: [
    ['Chạy', 'Rê chuột, nhân vật chạy về phía con trỏ', '← → ↑ ↓ hoặc W A S D'],
    ['Đứng lại', 'Đưa con trỏ vào sát nhân vật', 'Nhả hết phím'],
    ['Chọn món khi lên cấp', 'Bấm vào thẻ', '1 tới 3'],
  ],
  things: [
    ['Hạt sáng', 'Rơi ra khi hạ nhiễu. Nhặt đủ thì lên cấp và chọn một món.'],
    ['Điện trở R', 'Toả nhiệt quanh người, đốt con nào tới gần.'],
    ['Tụ điện C', 'Tích đầy rồi phóng tia vào con gần nhất, nhảy qua nhiều con.'],
    ['Cuộn dây L', 'Các vòng dây quay quanh người, hất văng địch.'],
    ['Có cả L lẫn C', 'Mạch tự dao động, mỗi chu kì toả ra một vòng sóng đánh mọi con xung quanh.'],
    ['Món phụ', 'Pin tăng sức đánh, nam châm hút hạt từ xa, dây bạc chạy nhanh, điốt bớt sát thương.'],
    ['Tụ sét, nhiễu vàng', 'Tụ sét nằm trên sân, chạy tới nhặt để đánh cả vùng. Nhiễu vàng bỏ chạy, đuổi kịp thì hồi máu và nhiều hạt sáng.'],
    ['Tường nhiễu, vòng vây', 'Có báo trước gần hai giây. Tường có một lỗ để chui, vòng vây có một kẽ hở.'],
    ['Trùm', 'Cứ 75 giây ra một con.'],
  ],
  hud: { hp: 'Máu còn lại, tối đa 100.', time: 'Còn phải trụ bao lâu.', lv: 'Cấp hiện tại.', kills: 'Số nhiễu đã hạ.', score: 'Điểm của ván này.' },
  score: ['Nhiễu nhỏ 10 điểm, con to 40, nhiễu vàng 150, trùm 400.', 'Hạ từ bảy con liền tay trở lên được thưởng 5 điểm mỗi con.', 'Trụ đủ 5 phút thưởng 2.000.'],
  tips: ['Đừng đứng yên. Chạy vòng tròn quanh bầy để gom chúng lại.', 'Lấy L sớm để có cặp L và C.', 'Dồn cấp cho hai, ba món thay vì mỗi thứ một ít.'],
  long: [
    'Viễn chinh bo mạch: năm bo mạch, mỗi bo ba mức nhiễu và một kiểu sàn riêng.',
    'Nhiễu rơi mạt đồng, gục giữa chừng vẫn giữ được hết để mua đồ trong xưởng.',
    'Nhiễu xanh lơ đứng xa bắn đạn. Nhiễu cam nhấp nháy tới gần là nổ, nổ trúng cả bầy của nó.',
    'Có Sổ tay ghép mạch thì vũ khí cấp tối đa gặp đúng món phụ sẽ lên đời.',
    'Một sao khi trụ hết giờ, hai sao khi hạ hết trùm đã ra, ba sao khi còn thêm nửa máu.',
  ],
  longHud: [['Máu', 'Máu còn lại.'], ['Còn', 'Còn phải trụ bao lâu.'], ['Cấp', 'Cấp hiện tại trong chuyến này.'], ['Mạt đồng', 'Mạt đồng nhặt được trong chuyến này.']],
};
