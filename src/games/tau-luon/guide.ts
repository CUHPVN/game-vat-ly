import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Vẽ đường ray ngay trước mũi tàu lượn, né núi và dầm cầu, đi càng xa càng tốt. Có năm mạng.',
  keys: [
    ['Vẽ ray lên cao hay xuống thấp', 'Rê chuột lên xuống', '↑ ↓ hoặc W S'],
  ],
  things: [
    ['Vạch cam', 'Là cơ năng, tức là chỗ cao nhất tàu còn leo tới được. Ma sát làm nó tụt dần.'],
    ['Tốc độ', 'Càng thấp dưới vạch cam tàu càng nhanh, lên gần vạch thì chậm hẳn. Chạm vạch là hết đà, mất một mạng rồi được xích kéo lên.'],
    ['Núi', 'Phải đi vòng qua phía trên.'],
    ['Dầm cầu', 'Phải chui phía dưới.'],
    ['Cổng', 'Ghi tốc độ cần có. Đi qua mà chậm hơn là mất một mạng.'],
    ['Ắc quy xanh', 'Nâng vạch cam lên 6 m.'],
    ['Trạm', 'Lấy lại cơ năng và chọn tra dầu, ắc quy to hoặc thêm mạng.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', v: 'Tốc độ của tàu.', h: 'Tàu đang ở độ cao nào.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Sao 10 điểm, qua núi hoặc chui dầm 20, qua cổng đủ nhanh 40.', 'Lao xuống một dốc cao hơn 11 m thì được thêm một điểm cho mỗi mét dốc.', 'Cứ bốn lần ăn điểm liền thì hệ số thêm một, cao nhất x5. Mất mạng là về x1.', 'Tới mỗi trạm có thưởng.'],
  tips: ['Ray vẽ trước mũi tàu một đoạn, nên phải nhìn xa hơn tàu.', 'Gặp cổng thì hạ ray xuống thật thấp trước đó để lấy tốc độ.', 'Sắp hết đà thì đi thấp và tìm ắc quy, đừng tham sao trên cao.'],
};
