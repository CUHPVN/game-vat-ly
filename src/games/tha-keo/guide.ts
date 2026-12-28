import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Cắt dây đúng lúc cho viên kẹo đang đung đưa rơi vào miệng bé quái. Rơi trượt hoặc để bé đói bốn lần là hết ván.',
  keys: [
    ['Cắt dây', 'Bấm chuột', 'Space'],
  ],
  things: [
    ['Đường rơi', 'Vệt chấm chỉ đoạn đầu của đường kẹo sẽ rơi nếu cắt ngay.'],
    ['Kẹo ở hai đầu', 'Đứng lại một thoáng, cắt lúc này thì rơi thẳng xuống.'],
    ['Kẹo ở giữa', 'Đang nhanh nhất, cắt lúc này thì văng xa nhất.'],
    ['Sao', 'Nằm trên đường bay đẹp nhất. Nhìn sao để đoán nên cắt lúc nào.'],
    ['Thanh gỗ', 'Có từ viên thứ năm. Kẹo vướng vào là mất.'],
    ['Miệng chạy qua lại', 'Có từ viên thứ bảy. Phải cắt sớm, đón chỗ miệng sắp tới.'],
    ['Cơn đói', 'Chờ khoảng 15 giây không cắt thì mất một mạng, về sau chờ được ít hơn.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', fed: 'Số kẹo bé quái đã ăn.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Vào miệng 35 điểm, vào ngay giữa 60. Mỗi ngôi sao 15.', 'Ăn hết sao trên đường bay thưởng 30.', 'Cứ ba viên liền không trượt thì hệ số thêm một, cao nhất x5.'],
  tips: ['Cứ để kẹo đung đưa một, hai nhịp mà nhìn vệt chấm quét qua chỗ nào.', 'Miệng ở xa thì cắt lúc kẹo đi ngang giữa, về phía miệng.', 'Cứ sáu viên được chọn miệng rộng, ngắm xa hoặc thêm mạng.'],
};
