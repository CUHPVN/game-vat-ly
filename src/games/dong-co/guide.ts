import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Bạn là cổ góp của động cơ điện: đảo chiều dòng điện đúng lúc để khung dây quay nhanh, đẩy thuyền về đích trước đối thủ. Thua ba lần là hết ván.',
  keys: [
    ['Đảo chiều dòng điện', 'Bấm chuột lúc khung dây dựng đứng', 'Space'],
  ],
  things: [
    ['Khung dây', 'Quay giữa hai cực nam châm. Cứ nửa vòng lại tới lúc phải đảo chiều một lần.'],
    ['Bấm chuẩn', 'Khung được đẩy tiếp và quay nhanh thêm.'],
    ['Bấm sớm hay muộn quá', 'Lực từ kéo ngược lại, khung chậm hẳn đi.'],
    ['Quay càng nhanh', 'Nhịp bấm càng dồn, nên phải bấm theo nhịp chứ không kịp nhìn từng vòng.'],
    ['Thắng một thuyền', 'Gặp thuyền nhanh hơn, đường đua dài hơn. Cứ hai thuyền được chọn một món.'],
  ],
  hud: { duel: 'Đang đua với thuyền thứ mấy.', hearts: 'Số lần còn được phép thua.', dist: 'Đã đi được bao nhiêu mét trên đường đua.', spin: 'Khung dây đang quay mấy vòng mỗi giây.', score: 'Điểm của ván này.' },
  score: ['Bấm chuẩn được từ 12 điểm, chuẩn liền nhau thì tăng dần tới 50. Bấm hơi lệch được 4.', 'Thắng thuyền được từ 260 điểm, về trước càng xa càng nhiều.'],
  tips: ['Nhìn khung dây dựng đứng rồi hãy bấm, đừng bấm theo cảm giác.', 'Lỡ một nhịp thì nghỉ hẳn nửa vòng rồi vào lại.', 'Cổ góp rộng là món dễ thấy lợi nhất khi khung đã quay nhanh.'],
};
