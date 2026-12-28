import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Nối các tụ với nhau để san điện, đưa tụ có cờ đỏ tới đúng vạch trong số lượt cho phép. Hết lượt năm lần là hết ván. Không tính giờ.',
  keys: [
    ['Nối hai tụ', 'Bấm một tụ rồi bấm tụ kia', '1 tới 4, hoặc ← → rồi Space'],
    ['Lùi lại một bước', 'Bấm nút Lùi lại', 'Z'],
    ['Nối ngược cực (câu nào có)', 'Bấm nút Ngược cực trước khi nối', 'E'],
    ['Xin gợi ý', 'Bấm nút Gợi ý', 'H'],
  ],
  things: [
    ['Cột nước', 'Chiều cao là điện áp, bề rộng là điện dung.'],
    ['Nối hai tụ', 'Điện chảy từ bên cao sang bên thấp tới khi hai bên bằng nhau. Tụ rộng ít đổi, tụ hẹp bị kéo theo.'],
    ['Hai tụ bằng mức', 'Nối vào không có gì xảy ra và không mất lượt.'],
    ['Ngược cực', 'Có ở một số câu từ câu 7. Điện tích trừ nhau thay vì gom lại, nên mức tụt rất mạnh.'],
    ['Gợi ý', 'Có ba lần, cứ sáu câu được thêm một. Chỉ ra cặp nên nối kế tiếp.'],
  ],
  hud: { hearts: 'Số lần còn được phép hết lượt.', level: 'Đang ở câu thứ mấy.', moves: 'Số lần nối còn lại của câu này.', score: 'Điểm của ván này.' },
  score: ['Mỗi câu 60 điểm, cộng 40 điểm cho mỗi bước của lời giải ngắn nhất.', 'Giải đúng số bước ngắn nhất thưởng 60.'],
  tips: ['Nghĩ ngược từ vạch đỏ: mức đó là trung bình của hai mức nào?', 'Tụ rộng kéo tụ hẹp về gần mức của nó.', 'Lùi lại không mất gì, cứ thử.'],
  long: [
    'Sổ tay thủ kho: bốn mươi bộ tụ đặt sẵn, năm chương, mỗi chương thêm một luật. Không đếm giờ, không mất tim.',
    'Ba sao là làm trong số lần nối ít nhất và không xem gợi ý.',
    'Ổ pin luôn giữ nguyên mức: nối vào nó thì tụ kia lên đúng bằng nó. Đất luôn ở mức không.',
    'Có chương chỉ nối được những cặp có dây vẽ sẵn, có chương phải đúng hai vạch cùng một lúc.',
    'Hết lượt nối thì bộ tụ được bày lại từ đầu.',
  ],
  longHud: [['Còn nối', 'Số lần nối còn lại.'], ['Gọn nhất', 'Số lần nối ít nhất để giải được bộ này.']],
};
