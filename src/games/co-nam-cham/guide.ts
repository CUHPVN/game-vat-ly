import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Lái hai xe nam châm xô đẩy robot để chúng không đánh trúng nhà còn sáng đèn. Mỗi nhà bị tắt mất một mạng, hết năm mạng là hết ván. Không tính giờ.',
  keys: [
    ['Chọn xe', 'Bấm vào xe', '← → ↑ ↓ tới xe rồi Space'],
    ['Đi', 'Bấm vào ô xanh', '← → ↑ ↓ tới ô rồi Space'],
    ['Bắn từ trường', 'Bấm vào robot đang thẳng hàng', '← → ↑ ↓ tới robot rồi Space'],
    ['Lùi về chỗ cũ', 'Bấm lại xe vừa đi, trước khi bắn'],
    ['Kết thúc lượt', 'Bấm nút Kết thúc lượt', 'E'],
    ['Xin gợi ý', 'Bấm nút Gợi ý', 'H'],
  ],
  things: [
    ['Lượt của bạn', 'Mỗi xe đi một lần, tối đa ba ô, rồi bắn một lần, xa tối đa bốn ô. Có thể bắn mà không đi, nhưng bắn rồi thì không đi được nữa.'],
    ['Cực N và S', 'Xe cùng cực với robot thì đẩy nó ra xa, khác cực thì hút lại gần. Mũi tên cho thấy trước hướng xô.'],
    ['Robot', 'Luôn báo trước sẽ đánh ô nào. Xô nó lệch đi thì nó đánh trúng ô khác, kể cả robot khác.'],
    ['Va chạm', 'Xô vào tường, đá hay vào nhau thì mất một máu. Xuống hố là mất luôn.'],
    ['Cẩn thận', 'Xô robot vào nhà thì nhà đó cũng tắt đèn. Xe bị đánh trúng thì choáng, mất một lượt.'],
    ['Giữ được khu', 'Hết số lượt mà còn đèn là qua. Chọn từ trường mạnh, bánh xe lớn hoặc sửa đường dây.'],
  ],
  hud: { lives: 'Số nhà còn được phép mất.', round: 'Đang ở khu thứ mấy.', turn: 'Lượt này trên số lượt phải giữ.', score: 'Điểm của ván này.' },
  score: ['Hạ robot 40 điểm, xô xuống hố 50, để chúng tự hạ nhau 60.', 'Giữ được khu thì mỗi nhà còn sáng 20 điểm, sạch robot thưởng thêm 40.'],
  tips: ['Không cần hạ hết. Xô lệch một ô là cú đánh của nó trúng chỗ khác.', 'Xem robot nào đang nhắm vào nhà rồi lo con đó trước.', 'Đi xe vòng sang phía bên kia thì hướng xô cũng đổi theo.'],
};
