import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Nối các ô điện tích cạnh nhau thành chuỗi có tổng bằng 0 để dọn chúng đi. Dọn đủ số ô của bàn trước khi hết lượt là sang bàn mới. Hết ba mạng thì thua.',
  keys: [
    ['Nối ô', 'Bấm giữ ở một ô rồi kéo qua các ô bên cạnh, đi chéo cũng được', 'Giữ Space rồi đi bằng ← → ↑ ↓'],
    ['Bỏ ô vừa nối', 'Kéo ngược lại ô trước đó', 'Bấm phím mũi tên ngược lại'],
    ['Dọn chuỗi', 'Nhả chuột', 'Nhả Space'],
    ['Xin gợi ý', 'Bấm ô gợi ý ở bên phải bàn', 'E'],
  ],
  things: [
    ['Ô dương, ô âm', 'Bàn đầu chỉ có +1 và −1. Từ bàn 2 có thêm số 2, từ bàn 4 có số 3.'],
    ['Cân bên trái', 'Cho biết tổng đang thừa bao nhiêu. Thả tay khi còn thừa thì chuỗi bị huỷ nhưng không mất lượt.'],
    ['Ô sét', 'Nối từ 6 ô trở lên thì rơi thêm một ô sét. Chuỗi nào đi qua nó sẽ dọn sạch cả hàng lẫn cột.'],
    ['Ô có số ở góc', 'Sắp phóng điện. Mỗi lượt nối số ấy giảm một, về 0 là mất một mạng.'],
    ['Hết lượt', 'Mất một mạng và được thêm 5 lượt.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', level: 'Đang ở bàn thứ mấy.', moves: 'Số lượt nối còn lại.', goal: 'Số ô đã dọn trên số ô phải dọn.', score: 'Điểm của ván này.' },
  score: ['Mỗi ô dọn được 10 điểm.', 'Từ ô thứ tư, mỗi ô trong chuỗi được tính thành ba ô, cả về điểm lẫn chỉ tiêu.', 'Qua bàn được thưởng 15 điểm cho mỗi lượt còn thừa.'],
  tips: ['Đừng chỉ ghép đôi. Một chuỗi dài đáng giá hơn nhiều chuỗi ngắn.', 'Gặp số lớn thì gom nhiều số nhỏ trái dấu quanh nó.', 'Có ba lần gợi ý. Để dành cho lúc ô sắp phóng điện.'],
};
