import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Lăn bóng trên thảm len để tích điện rồi hút đồ trong phòng. Bóng càng to càng hút được đồ lớn. Có 75 giây, mỗi lần to lên một bậc được thêm giờ.',
  keys: [
    ['Lăn bóng', 'Rê chuột. Càng xa giữa màn hình bóng lăn càng nhanh', '← → ↑ ↓ hoặc W A S D'],
  ],
  things: [
    ['Thảm len', 'Lăn trên thảm thì tích điện, lăn càng nhanh càng tích nhanh. Ra ngoài thì điện mất dần.'],
    ['Vòng quanh bóng', 'Đồ trong vòng này bị hút tới. Càng nhiều điện vòng càng rộng.'],
    ['Đồ nhẹ', 'Giấy, tóc, lông vũ hút được ngay. Rồi tới tất, bóng nhỏ, sách, gối, gấu bông, cuối cùng là ghế.'],
    ['Đồ kim loại', 'Muỗng, xoong, quạt. Chạm vào là mất sạch điện và rơi bớt đồ. Bóng đủ to thì cuốn luôn cả chúng.'],
    ['Tích quá đầy', 'Bóng phóng tia lửa, rơi bốn món và đứng khựng lại một lúc.'],
  ],
  hud: { time: 'Số giây còn lại. Mỗi lần to lên một bậc được thêm 8 giây.', size: 'Bóng to bao nhiêu.', score: 'Điểm của ván này.' },
  score: ['Giấy, tóc, lông vũ 5 tới 8 điểm, tất 20, bóng nhỏ 25, sách 50, gối 90, gấu bông 130, ghế 300. Cuốn đồ kim loại 200.', 'Hút liền tay, món sau cách món trước dưới một giây: cứ tám món hệ số thêm một, cao nhất x6.'],
  tips: ['Đừng ở lì trên thảm. Đầy chừng ba phần tư thì ra ngoài hút đồ.', 'Lúc đầu quét chỗ nhiều giấy vụn để to nhanh.', 'Nhìn trước đường lăn, đồ kim loại hay nằm giữa phòng.'],
};
