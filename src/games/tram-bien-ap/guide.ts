import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Chỉnh số vòng dây của máy biến áp để điện tới từng nhà đúng số vôn ghi trên bảng. Cháy bóng hoặc để khách chờ quá lâu năm lần là hết ván.',
  keys: [
    ['Đổi số vòng cuộn ra N₂', 'Rê chuột ở thanh phía dưới', '← → hoặc A D'],
    ['Chuyển dây sang nhà khác', 'Bấm vào nhà đó', 'Space (sang nhà kế)'],
    ['Bật, tắt cao thế', 'Bấm nút Cao thế (chuột phải cũng được)', 'E'],
  ],
  things: [
    ['Cách tính', 'Điện ra bằng điện vào nhân N₂ chia 100. Điện vào 110 V, cần 220 V thì để N₂ là 200.'],
    ['Đúng mức', 'Lệch dưới 8% là được. Giữ khoảng một giây rưỡi thì nhà sáng.'],
    ['Quá áp', 'Cao hơn 30% khoảng một giây là cháy bóng.'],
    ['Lưới trồi sụt', 'Điện đầu vào thỉnh thoảng đổi, từ 80 tới 145 V, phải chỉnh lại.'],
    ['Nhà trên núi', 'Có từ nhà thứ 7. Ở xa nên hao gần một nửa điện, phải bật cao thế. Nhà gần mà bật cao thế thì sáng chậm hơn.'],
    ['Thanh chờ', 'Nhà đang nối dây thì chờ lâu hơn hẳn các nhà khác.'],
  ],
  hud: { hearts: 'Số lần còn được phép hỏng.', served: 'Số nhà đã sáng.', ratio: 'Tỉ số vòng dây cuộn ra trên cuộn vào.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Đèn lồng 40 điểm, nhà dân 50, quán chè 60, xưởng cưa 80, nhà trên núi 110. Làm nhanh được thêm tới 40.', 'Cứ bốn nhà liền không hỏng thì hệ số thêm một, cao nhất x5.'],
  tips: ['Kéo từ thấp lên cao, vượt quá mới nguy hiểm.', 'Cứ 110 V là 110 vòng khi điện vào là 100 V. Điện vào cao hơn thì bớt vòng.', 'Cứ 8 nhà được nâng cấp trạm một lần.'],
};
