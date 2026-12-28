import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đặt máy điện lên bốn luống để chặn sâu bọ ăn rau. Mỗi luống là một mạch nối tiếp. Để lọt sâu năm lần thì mất hết rau và thua.',
  keys: [
    ['Chọn loại máy', 'Bấm vào máy ở hàng dưới', '1 tới 5'],
    ['Chọn ô', 'Rê chuột', '← → ↑ ↓ hoặc W A S D'],
    ['Đặt máy, nâng cấp máy đã có, nối lại máy hỏng', 'Bấm chuột vào ô', 'Space'],
    ['Bán máy', 'Đưa con trỏ tới máy rồi bấm nút Bán (chuột phải cũng được)', 'E'],
  ],
  things: [
    ['Bếp', '4 Ω, 50 xu. Đốt con gần nhất trong khoảng ba ô phía trước.'],
    ['Đèn', '6 Ω, 50 xu. Chiếu cả luống phía trước. Trị bướm đêm, thứ mà máy khác đánh rất yếu.'],
    ['Bình mạ', '4 Ω, 60 xu. Làm mềm giáp bọ hung và làm cả đám chậm lại.'],
    ['Rào giật', '2 Ω, 40 xu. Làm tê con đứng sát máy, hợp để chặn châu chấu.'],
    ['Pin 12 V', '40 xu. Thêm điện áp cho cả luống, dòng mạnh lên thì mọi máy mạnh lên.'],
    ['Cầu chì', 'Dòng của luống quá 4 A là nổ, cả luống tắt trong 6 giây.'],
    ['Đứt mạch', 'Sâu gặm hỏng một máy thì cả luống mất điện. Nối lại tốn 15 xu.'],
    ['Con đầu đàn', 'Cứ năm đợt có một con. Để lọt con này tính bằng hai lần.'],
  ],
  hud: { hearts: 'Số lần còn được để lọt sâu.', wave: 'Đang ở đợt thứ mấy.', cash: 'Tiền để đặt máy. Tự tăng chậm, diệt sâu và sạch đợt thì được thêm.', score: 'Điểm của ván này.' },
  score: ['Diệt sâu 19 điểm, châu chấu 23, bướm đêm 24, bọ hung 26. Con đầu đàn thêm khoảng 200.', 'Sạch một đợt được 25 điểm nhân với số đợt.'],
  tips: ['Thêm một máy thì thêm một pin. Giữ dòng sát dưới 4 A là mạnh nhất.', 'Bấm vào máy đã đặt để nâng bậc, tối đa bậc 4. Đỡ tốn chỗ và không làm tăng điện trở.', 'Giữa hai đợt có vài giây nghỉ, dùng lúc đó để sửa máy hỏng.'],
};
