import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Mèo lẻn vào nhà, lấy đủ cá rồi chạy ra cửa bên phải mà không bị đèn soi thấy. Bị tóm ba lần thì hết ván.',
  keys: [
    ['Chạy', 'Rê chuột, mèo chạy theo', '← → ↑ ↓ hoặc W A S D'],
    ['Chui vào hộp giấy', 'Giữ chuột', 'Giữ Space'],
  ],
  things: [
    ['Vùng tối', 'Ánh sáng đi thẳng nên sau thùng gỗ luôn có bóng tối. Đứng trong đó thì đèn không thấy.'],
    ['Thanh trên đầu mèo', 'Đầy dần khi bị soi, đầy hẳn là bị tóm. Vào chỗ tối thì vơi đi.'],
    ['Đèn đi tuần', 'Chạy qua chạy lại theo một đường cố định. Nhà càng về sau càng nhiều đèn, tối đa năm cái.'],
    ['Đèn ống', 'Có từ nhà thứ ba. Nguồn sáng rộng nên mép bóng nhập nhoạng, đứng ở mép vẫn bị soi một phần.'],
    ['Hộp giấy', 'Trốn được chừng hai giây, trong lúc đó không đi được. Để yên khoảng tám giây thì dùng lại được trọn vẹn.'],
    ['Cửa', 'Chỉ mở khi đã lấy hết cá.'],
  ],
  hud: { hearts: 'Số lần còn được phép bị tóm.', room: 'Đang ở nhà thứ mấy.', fish: 'Số cá đã lấy trên số cá trong nhà.', left: 'Số giây trước khi trời sáng. Hết giờ cũng mất một mạng.', score: 'Điểm của ván này.' },
  score: ['Mỗi con cá 40 điểm, nhân với chuỗi nhà không ai thấy (tối đa x5).', 'Thoát ra được 40 điểm, không bị soi lần nào thì được 150, cộng 3 điểm cho mỗi giây còn thừa.'],
  tips: ['Đi sát mép thùng ở phía xa đèn, chỗ đó luôn là vùng tối.', 'Nhìn nhịp đèn đi một vòng rồi hãy chạy.', 'Cứ ba nhà thì được chọn một món: chạy nhanh hơn, khó bị thấy hơn hoặc thêm mạng.'],
};
