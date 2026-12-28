import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Điều khiển ba nhà máy điện sao cho lượng phát luôn bằng lượng thành phố cần, giữ tần số quanh 50 Hz. Bốn khu phố mất điện là hết ván.',
  keys: [
    ['Tăng, giảm công suất', 'Kéo cần gạt lên hoặc xuống', '↑ ↓ hoặc W S'],
    ['Chọn nhà máy', 'Bấm thẳng vào cần gạt của nó', '← → hoặc A D, Space (nhà máy kế)'],
  ],
  things: [
    ['Đường trắng', 'Lượng điện sắp cần trong 14 giây tới.'],
    ['Tần số', 'Phát thừa thì vượt 50 Hz, phát thiếu thì tụt xuống. Lệch ra ngoài vùng xanh khoảng sáu giây là một khu phố mất điện.'],
    ['Nhiệt điện', 'Mạnh nhất, 500 MW, nhưng đổi rất chậm. Phải đẩy trước.'],
    ['Thuỷ điện', 'Đổi rất nhanh, tối đa 300 MW, nhưng dùng nhiều thì cạn hồ.'],
    ['Tua bin khí', 'Nhanh, tối đa 200 MW. Dùng nhiều thì điểm lên chậm vì tốn tiền.'],
    ['Nốt vàng', 'Trôi tới cột nguồn đúng lúc phát vừa khớp thì bắt được. Tám nốt liền thì hồ thêm 8% nước.'],
    ['Hỏng máy', 'Có nhà máy bất ngờ chỉ còn chạy được một phần ba. Hai nhà máy kia phải gánh vài giây.'],
  ],
  hud: { hearts: 'Số khu phố còn được phép mất điện.', day: 'Ca thứ mấy, mỗi ca 32 giây.', lake: 'Nước còn trong hồ thuỷ điện.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Tần số ở trong vùng xanh thì điểm tăng đều, càng sát 50 Hz càng nhanh.', 'Bắt được nốt 12 điểm, khớp chuẩn 20, bắt liền thì nhân dần tới x5.', 'Cứ 10 giây giữ được trong vùng xanh thì hệ số thêm một, cao nhất x5. Qua mỗi ca được 100.'],
  tips: ['Cần gạt kéo tới gần mức vừa đủ thì tự bám theo đường tải.', 'Để nhiệt điện gánh phần nền, thuỷ điện lo những chỗ nhọn.', 'Hồ dưới 30% thì chuyển bớt sang tua bin khí cho nước về.'],
  long: [
    'Nghề điều độ: 48 ca trực trong hai năm, mỗi ca là một ngày 24 giờ.',
    'Than rẻ mà chậm, khí nhanh mà đắt, nước gần như không mất tiền nhưng hồ có hạn. Lãi hay lỗ nằm ở cách chia phần.',
    'Từ 17 tới 20 giờ điện bán đắt hơn gần một nửa. Để dành nước hồ cho lúc đó.',
    'Một sao khi giữ lưới tới hết ca, hai sao khi tần số xanh 85% thời gian, ba sao khi đạt 96% và không mất điện lần nào.',
  ],
  longHud: [['Lúc', 'Giờ trong ngày.'], ['Lãi (tỉ)', 'Tiền lãi của ca này.'], ['Xanh', 'Phần thời gian tần số nằm trong vùng xanh.'], ['Hồ', 'Nước còn trong hồ thuỷ điện.'], ['Lưới', 'Số lần còn được phép mất điện.']],
};
