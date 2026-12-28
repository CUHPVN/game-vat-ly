import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Bạn là một tín hiệu bay qua các linh kiện. Đổi tần số cho đúng để từng linh kiện cho lọt qua. Đâm vào cửa ba lần là hết ván.',
  keys: [
    ['Tăng tần số, bay lên', 'Giữ chuột', 'Giữ Space, ↑ hoặc W'],
    ['Giảm tần số, hạ xuống', 'Nhả chuột', 'Nhả phím'],
  ],
  things: [
    ['Cuộn dây L', 'Chặn tần số cao. Đi thấp thì lọt.'],
    ['Tụ C', 'Chặn tần số thấp. Đi cao thì lọt.'],
    ['LC nối tiếp', 'Chỉ cho lọt một khe hẹp ở giữa.'],
    ['LC song song', 'Chặn khúc giữa. Đi hẳn lên trên hoặc hẳn xuống dưới.'],
    ['Sao', 'Nằm đúng chỗ cửa cho lọt, cứ bay theo sao.'],
    ['Tim hồng', 'Hồi một mạng. Đang đủ mạng thì được 80 điểm.'],
    ['Cửa dịch chuyển', 'Có về sau, khe trôi lên trôi xuống.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', f: 'Tần số hiện tại của bạn.', passed: 'Số cửa đã qua.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Qua L hoặc C được 15 điểm, LC song song 25, LC nối tiếp 30. Sao 5.', 'Lách sát mép cửa được thêm 15.', 'Cứ năm cửa liền thì hệ số thêm một, cao nhất x5.'],
  tips: ['Đọc tên linh kiện từ xa rồi đổi độ cao sớm.', 'Tín hiệu có đà, nên nhả ra trước khi tới mức cần.', 'Muốn đi ngang thì bấm từng nhịp ngắn đều nhau.'],
};
