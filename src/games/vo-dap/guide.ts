import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Hải ly bịt các lỗ thủng trên đập để làng dưới không ngập. Mỗi đêm dài 28 giây. Làng ngập 100% là hết ván.',
  keys: [
    ['Bơi tới chỗ thủng', 'Rê chuột', '← → ↑ ↓ hoặc W A S D'],
    ['Đóng nút, gia cố nút cũ, gõ chuột đục đập', 'Giữ chuột ở đúng chỗ đó', 'Giữ Space'],
    ['Mở cửa xả', 'Giữ nút Cửa xả (chuột phải cũng được)', 'Giữ E'],
  ],
  things: [
    ['Vết nứt', 'Hơn hai giây nữa sẽ rò. Bịt ngay từ lúc này được thêm điểm.'],
    ['Lỗ rò', 'Càng sâu nước phun càng mạnh, làng ngập càng nhanh và bịt càng lâu.'],
    ['Nút đỏ', 'Nước dâng làm áp suất tăng, nút sắp bật. Giữ ở đó một chút để gia cố.'],
    ['Cửa xả', 'Mở thì hồ hạ xuống nên các lỗ phun yếu đi, nhưng nước xả chảy vào làng.'],
    ['Hồ đầy', 'Mưa làm hồ dâng dần. Đầy tới mép là nước tràn qua, làng ngập rất nhanh.'],
    ['Chuột đục đập', 'Gõ nó trong hơn ba giây, không thì nó đục ra một lỗ lớn.'],
    ['Trời sáng', 'Làng rút bớt nước và bạn được chọn búa lớn, nút cao su hoặc máy bơm.'],
  ],
  hud: { night: 'Đang ở đêm thứ mấy.', left: 'Số giây nữa thì trời sáng.', flood: 'Làng ngập tới đâu, 100% là thua.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Bịt một lỗ được ít nhất 10 điểm, lỗ càng sâu càng nhiều. Bịt từ lúc mới nứt được gấp rưỡi.', 'Gõ chuột 30 điểm, gia cố nút 5 điểm.', 'Cứ bốn lỗ liền, lỗ sau cách lỗ trước dưới 5 giây, thì hệ số thêm một, cao nhất x5.', 'Hết đêm: làng càng khô thưởng càng nhiều.'],
  tips: ['Bịt lỗ sâu trước, lỗ cao phun yếu nên để sau được.', 'Xả từng đợt ngắn lúc không có lỗ nào đang rò.', 'Đóng dở mà bỏ đi thì nút lỏng ra dần, nên làm cho xong rồi hãy chạy.'],
};
