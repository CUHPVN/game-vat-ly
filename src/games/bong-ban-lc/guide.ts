import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Giữ quả bóng năng lượng chạy qua lại giữa tụ và cuộn dây, đập vỡ hết các con điện trở. Năng lượng về 0% là hết ván.',
  keys: [
    ['Đưa hai vợt lên xuống', 'Rê chuột lên xuống', '↑ ↓ hoặc W S'],
    ['Đập bơm năng lượng', 'Bấm chuột ngay trước khi bóng chạm vợt', 'Space'],
  ],
  things: [
    ['Hai vợt', 'Bên trái là tụ, bên phải là cuộn dây. Cả hai cùng chạy theo tay bạn.'],
    ['Năng lượng', 'Hao dần vì điện trở, phải đập đúng nhịp để bơm lại.'],
    ['Điện trở', 'Bóng đập trúng là vỡ, về sau có con phải đập hai, ba lần. Mỗi lần trúng cũng ăn bớt một chút năng lượng.'],
    ['Pin', 'Đập trúng thì được thêm 9% năng lượng.'],
    ['Con tách đôi', 'Đập trúng thì có thêm một quả bóng, tối đa ba quả.'],
    ['Trượt bóng', 'Mất 20% năng lượng. Đang có nhiều bóng thì chỉ mất 8%.'],
  ],
  hud: { E: 'Năng lượng còn trong mạch.', wave: 'Đang ở đợt thứ mấy.', rally: 'Số lần đỡ bóng liền không trượt.', score: 'Điểm của ván này.' },
  score: ['Đỡ bóng 3 điểm. Đập đúng nhịp được từ 16 tới 40 điểm, đỡ liền càng nhiều càng cao.', 'Hạ điện trở 20 điểm trở lên, pin và con tách đôi 30. Cứ năm lượt liền thì nhân thêm một, cao nhất x5.', 'Sạch bàn được từ 150 điểm.'],
  tips: ['Bóng chạm mép vợt thì bay chếch, chạm giữa thì bay ngang. Dùng để nhắm.', 'Đừng bấm liên tục: đập hụt phải nghỉ gần nửa giây.', 'Có hai bóng thì lo quả gần vợt hơn.'],
};
