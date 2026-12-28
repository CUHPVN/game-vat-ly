import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Khách bên phải cần một dạng năng lượng. Kéo năng lượng từ nguồn bên trái qua các máy để đổi thành đúng dạng đó rồi giao cho họ. Hết bốn mạng thì xưởng đóng cửa.',
  keys: [
    ['Kéo năng lượng', 'Bấm giữ ở nguồn, kéo qua các máy, thả tay ở chỗ khách', 'Giữ Space rồi đi bằng ← → ↑ ↓ hoặc W A S D'],
    ['Chọn món quà cuối đợt', 'Bấm vào thẻ', '1 tới 3'],
  ],
  things: [
    ['Nguồn', 'Đợt đầu chỉ có Thác nước (thế năng). Đợt 2 thêm Nắng (quang năng), đợt 4 thêm Xăng, ga (hoá năng). Lấy xong phải chờ gần một giây mới lấy tiếp được.'],
    ['Máy', 'Màu nửa trái là dạng nhận vào, nửa phải là dạng cho ra. Đi qua máy không nhận dạng đang cầm thì không sao cả.'],
    ['Hao hụt', 'Mỗi lần lấy có 100 J, qua mỗi máy lại hao một ít. Ấm điện hao 5%, đèn LED 20%, loa 40%, tấm pin mặt trời 50%, máy xăng 60%.'],
    ['Khách', 'Vẽ sẵn dạng cần và số jun cần. Chưa đủ thì giao thêm chuyến nữa. Chờ lâu quá họ bỏ đi, mất một mạng.'],
    ['Độ nóng', 'Phần hao biến thành nhiệt, tự nguội dần. Tới 100% là mất một mạng.'],
    ['Cuối đợt', 'Chọn thêm máy mới hoặc đồ hỗ trợ. Sau đó các máy bị xếp lại chỗ.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', served: 'Số khách đã xong trên số khách của đợt.', heat: 'Độ nóng của xưởng.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi khách được 20 điểm, cộng thêm theo số jun họ cần và theo thời gian chờ còn lại.', 'Cứ ba khách liền không sai thì hệ số thêm một, cao nhất x5.', 'Giao sai dạng hoặc thả năng lượng giữa đường thì hệ số về x1.', 'Qua đợt được thưởng, đợt càng cao thưởng càng nhiều.'],
  tips: ['Đường càng ít máy thì càng ít hao. Kéo vòng để tránh những máy không cần.', 'Nhìn khách nào sắp hết kiên nhẫn thì làm trước.', 'Xưởng đang nóng thì đừng đi đường có tấm pin hay máy xăng.'],
};
