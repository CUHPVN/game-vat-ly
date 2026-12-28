import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Lái khoang rơi trong giếng sâu, lách mỏm đá, bật phanh từ để đáp êm xuống từng trạm. Vỏ khoang mất hết năm tim là hết ván.',
  keys: [
    ['Lách sang trái, phải', 'Rê chuột sang ngang', '← → hoặc A D'],
    ['Bật phanh từ', 'Giữ chuột', 'Giữ Space'],
  ],
  things: [
    ['Vách đồng, vách nhôm', 'Phanh ăn. Đồng hãm mạnh hơn nhôm.'],
    ['Vách đá', 'Phanh không ăn chút nào, giữ chỉ tốn pin.'],
    ['Tốc độ', 'Rơi càng nhanh phanh càng mạnh. Rơi chậm thì gần như không hãm, nên không bao giờ dừng hẳn được.'],
    ['Pin của phanh', 'Giữ liên tục khoảng bảy giây thì cạn. Nhả ra thì đầy dần.'],
    ['Mỏm đá', 'Đụng lúc rơi nhanh thì mất một tim. Đụng lúc rơi chậm thì gạt được đá và có điểm.'],
    ['Đáp xuống trạm', 'Kim ở vùng xanh là an toàn. Đáp mạnh mất một tim, rơi rầm mất hai.'],
  ],
  hud: { station: 'Đang tới trạm thứ mấy.', hull: 'Vỏ khoang còn chịu được mấy lần va.', v: 'Tốc độ đang rơi.', depth: 'Còn cách trạm bao nhiêu mét.', score: 'Điểm của ván này.' },
  score: ['Đáp ổn 100 điểm, đáp êm như lông 200, liền nhau được cộng thêm.', 'Đá quý 10 điểm, viên to 50. Gạt mỏm đá 15.'],
  tips: ['Đoạn cuối trước trạm luôn là kim loại, để dành pin cho đoạn đó.', 'Phanh ngay khi vừa vào vách kim loại, đừng đợi.', 'Mỏm đá mọc xen kẽ hai bên, lách sang bên kia trước.'],
};
