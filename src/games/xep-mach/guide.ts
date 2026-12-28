import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Thả khối dây dẫn vào bàn để nối cực đỏ với cực xanh. Ô nào có dòng điện chạy qua thì biến mất. Không còn chỗ đặt khối nào là thua. Không giới hạn giờ.',
  keys: [
    ['Đặt khối', 'Kéo khối từ khay bên phải thả vào bàn'],
  ],
  things: [
    ['Khay', 'Có ba khối, đặt hết thì có ba khối mới. Khối không xoay được.'],
    ['Mạch kín', 'Đường dây liền từ cực đỏ tới cực xanh. Nhánh cụt không có dòng nên nằm lại trên bàn.'],
    ['Đèn', 'Ô có bóng đèn. Cho đèn sáng mới qua được màn.'],
    ['Song song', 'Nhiều đường cùng nối hai cực thì điện trở nhỏ, điểm nhân lên.'],
    ['Gỉ sét', 'Có từ màn 2. Không dẫn điện và chiếm chỗ. Cho mạch nổ ở ô kề bên là nó bong ra.'],
    ['Qua màn', 'Các cực đổi chỗ. Từ màn 4 mỗi bên chỉ còn hai cực.'],
  ],
  hud: { level: 'Đang ở màn thứ mấy.', lamps: 'Số đèn đã sáng trong màn. Màn 1 cần 6 đèn, mỗi màn sau thêm 6.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi ô có dòng được 10 điểm, ô đèn thêm 50 điểm. Đặt khối cũng được một ít.', 'Đường song song nhân thêm tuỳ điện trở.', 'Mỗi lần nối mạch hệ số thêm một, cao nhất x8. Đặt năm khối liền mà không nối được thì về x1.', 'Dọn sạch cả bàn thưởng 500 điểm.'],
  tips: ['Luôn chừa một hành lang trống giữa hai cực.', 'Đừng vội nối. Gom thêm đèn và đường song song rồi hãy khép mạch.', 'Dọn nhánh cụt bằng cách nối nó vào đường mới.'],
  long: [
    'Bàn thợ: ba mươi bàn vẽ sẵn, số khối cho trước. Phải làm mọi đèn cùng sáng.',
    'Một sao khi đèn sáng hết, hai sao khi thừa không quá ba ô dây, ba sao khi sạch bàn.',
    'Bấm nút Lùi lại (phím E) bao nhiêu lần cũng được.',
    'Có bàn phải đóng mạch hai, ba lần cho gỉ bong ra mới tới được chỗ cần tới.',
  ],
  longHud: [['Đèn sáng', 'Số đèn đang sáng trên số đèn cần sáng.'], ['Khối còn', 'Số khối còn trong khay.']],
};
