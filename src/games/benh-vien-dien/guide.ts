import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Tìm chỗ đứt trong dây của từng món đồ điện rồi hàn lại. Ca trực dài 100 giây, chữa khỏi thì được thêm giờ.',
  keys: [
    ['Đo điện áp ở một nút', 'Bấm vào nút tròn trên dây'],
    ['Hàn một khúc', 'Bấm vào khúc dây, công tắc, cầu chì hay đèn nằm giữa hai nút'],
    ['Thay pin', 'Bấm vào viên pin bên trái'],
  ],
  things: [
    ['Số đo', 'Trước chỗ đứt chỉ 12 V, sau chỗ đứt chỉ 0 V. Chỗ đứt nằm giữa hai số đó.'],
    ['Nhiều nhánh', 'Từ bệnh nhân thứ ba có hai nhánh, sau nữa là ba. Nhánh nào đèn sáng thì nhánh đó lành.'],
    ['Chập chờn', 'Dây tiếp xúc lỏng, lúc dính lúc hở. Đo lúc đèn đang tắt mới thấy.'],
    ['Hai chỗ đau', 'Bệnh nhân nói đau hai chỗ thì phải hàn cả hai.'],
    ['Pin yếu', 'Đèn nào cũng lờ mờ và đo chỉ được 4 V thì thay pin, không hàn dây nào.'],
  ],
  hud: { time: 'Số giây còn lại. Mỗi lần đo mất 1,5 giây, hàn nhầm mất 6 giây.', cured: 'Số bệnh nhân đã khỏi.', streak: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi bệnh nhân 100 điểm nhân với số người chữa liền không nhầm, cao nhất x5.', 'Đo ít lần nhất có thể thì được thêm 100 điểm và thêm giờ.'],
  tips: ['Đo ở giữa nhánh trước, mỗi lần bỏ được một nửa.', 'Nghe bệnh nhân kể: câu nói đầu tiên đã gợi ý loại bệnh.', 'Đừng đoán bừa. Đo thêm một lần rẻ hơn hàn nhầm.'],
};
