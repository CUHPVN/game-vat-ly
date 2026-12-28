import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Ma và ngọc chỉ hiện trong gương. Nhìn ảnh để đoán chỗ thật, nhặt ngọc và tránh ma. Đụng ma bốn lần thì hết ván.',
  keys: [
    ['Đi', 'Rê chuột ở phía thật, tức là phía có bạn đứng', '← → ↑ ↓ hoặc W A S D'],
    ['Soi thấy hết trong hơn một giây', 'Bấm chuột', 'Space'],
  ],
  things: [
    ['Ảnh của bạn', 'Đi ngược với bạn qua mặt gương. Đưa ảnh của bạn tới trùng ảnh viên ngọc là nhặt được.'],
    ['Ngọc', 'Nằm chừng 12 giây rồi mất. Ngọc to có từ cấp 2, chỉ nằm 6 giây.'],
    ['Ma bay', 'Bay thẳng rồi bật lại ở mép.'],
    ['Ma đuổi', 'Đi chậm nhưng bám theo bạn. Quá 13 giây không nhặt được viên nào thì có thêm một con tới.'],
    ['Ma vồ', 'Đứng yên một lúc rồi lao thẳng tới chỗ bạn đang đứng.'],
    ['Gương đổi hướng', 'Mỗi lần lên cấp gương quay sang hướng khác. Từ cấp 5 gương tự quay hoài.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', got: 'Số ngọc đã nhặt.', eyes: 'Số lần soi còn lại. Cứ 7 viên ngọc được thêm một lần, tối đa 4.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Ngọc 15 điểm, ngọc to 50.', 'Cứ bốn viên liền thì hệ số thêm một, cao nhất x5. Đụng ma hoặc bỏ lỡ ngọc quá lâu thì về x1.'],
  tips: ['Vật thật cách gương đúng bằng ảnh của nó, chỉ khác phía.', 'Để dành lần soi cho lúc gương vừa đổi hướng.', 'Đi sát gương thì dễ đoán nhất, vì vật và ảnh gần nhau.'],
};
