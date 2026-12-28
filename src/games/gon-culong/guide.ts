import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đánh quả bóng tích điện vào lỗ, mượn lực hút và lực đẩy của các cọc để bẻ cong đường bóng. Hết gậy là hết ván.',
  keys: [
    ['Đánh', 'Kéo ngược từ quả bóng rồi nhả, kéo càng dài đánh càng mạnh'],
    ['Đổi dấu lúc bóng đang lăn', 'Bấm chuột, mỗi cú được một lần', 'Space hoặc E'],
    ['Đổi dấu lúc bóng đứng yên', 'Bấm nút Đổi dấu (chuột phải cũng được)', 'E'],
  ],
  things: [
    ['Bóng đỏ, bóng xanh', 'Đỏ là dương, xanh là âm. Cùng màu với cọc thì bị đẩy, khác màu thì bị hút.'],
    ['Cọc', 'Càng gần lực càng mạnh. Chạm vào thì bóng nhiễm điện cùng dấu với cọc rồi bật ra.'],
    ['Tường và mép sân', 'Bóng dội lại, chậm đi một chút.'],
    ['Đường ngắm', 'Hiện lúc đang kéo, cho thấy đoạn đầu đường bóng sẽ đi.'],
    ['Miệng lỗ', 'Bóng lăn quá nhanh thì vọt qua.'],
  ],
  hud: { hole: 'Đang ở lỗ thứ mấy.', par: 'Số gậy đã dùng trên số gậy chuẩn của lỗ này.', bank: 'Số gậy còn lại của cả ván.', score: 'Điểm của ván này.' },
  score: ['Vào lỗ đúng chuẩn 100 điểm, mỗi gậy ít hơn thêm 60, nhiều hơn thì bớt 60. Một gậy vào lỗ thưởng thêm 150.', 'Mỗi đồng xu 25 điểm.', 'Vào lỗ được trả lại gậy, đánh càng gọn trả càng nhiều.'],
  tips: ['Cho bóng bay sát một cọc hút để nó vòng ra sau tường.', 'Bóng sắp bị hút dính vào cọc thì đổi dấu để được đẩy đi.', 'Đánh nhẹ khi đã gần lỗ, cọc sẽ kéo hộ phần còn lại.'],
  long: [
    'Bốn mươi lỗ: bốn sân thiết kế sẵn, mỗi sân thêm một luật mới.',
    'Ba sao là ba việc: vào lỗ, vào lỗ trong số gậy chuẩn, nhặt đủ ba xu. Làm ở ba lượt khác nhau cũng được.',
    'Cát giữ bóng lại rất nhanh. Rơi xuống nước thì đánh lại từ chỗ cũ, vẫn mất gậy đó.',
    'Cửa đỏ chỉ cho bóng đỏ qua, cửa xanh chỉ cho bóng xanh qua.',
    'Tấm xám nối đất làm bóng hết điện, tấm đỏ và tấm xanh nạp điện lại.',
    'Thua một lỗ ba lần thì sân hiện gợi ý cú đánh đầu.',
  ],
  longHud: [['Gậy / chuẩn', 'Số gậy đã đánh trên số gậy chuẩn.'], ['Còn', 'Số gậy còn được đánh ở lỗ này.'], ['Xu', 'Số xu đã nhặt trên ba xu.']],
};
