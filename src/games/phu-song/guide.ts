import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Dựng trạm phát và chọn tần số để nhà nào cũng có sóng. Năm nhà bỏ mạng là hết ván.',
  keys: [
    ['Dựng trạm', 'Bấm vào đất trống', 'Space'],
    ['Đổi tần số của trạm', 'Bấm vào trạm', 'Space'],
    ['Dời trạm', 'Kéo trạm sang chỗ khác', 'Giữ Space rồi đi'],
    ['Gỡ trạm', 'Bấm nút Gỡ khi đang ở trên trạm (chuột phải cũng được)', 'E'],
    ['Di chuyển con trỏ', 'Rê chuột', '← → ↑ ↓ hoặc W A S D'],
  ],
  things: [
    ['Vòng tròn', 'Vùng phủ sóng của trạm, mỗi màu là một tần số.'],
    ['Nhiễu', 'Hai vòng cùng màu chồng lên nhau thì mọi nhà ở giữa đều bị rè.'],
    ['Nghẽn', 'Mỗi trạm chỉ phục vụ 5 nhà. Nhà thứ sáu trở đi không dùng được.'],
    ['Nhà sốt ruột', 'Mất sóng, bị rè hoặc nghẽn khoảng nửa phút thì bỏ mạng.'],
    ['Sông', 'Không dựng trạm được trên sông.'],
    ['Sang tuần mới', 'Cứ 24 giây. Được thêm một trạm và chọn: thêm trạm nữa, tần số mới hoặc trạm to.'],
  ],
  hud: { hearts: 'Số nhà còn được phép bỏ mạng.', week: 'Đang ở tuần thứ mấy.', homes: 'Số nhà có sóng tốt trên tổng số nhà.', stock: 'Số trạm còn trong kho.', score: 'Điểm của ván này.' },
  score: ['Nhà nào có sóng tốt cũng trả tiền đều, càng nhiều nhà điểm lên càng nhanh.', 'Sang tuần được từ 60 điểm, tuần sau hơn tuần trước. Nhà nào cũng có sóng thì thêm 80.'],
  tips: ['Hai trạm cạnh nhau phải khác màu.', 'Gỡ và dời trạm không mất gì, cứ sắp lại khi phố đông lên.', 'Lấy tần số thứ ba sớm, có ba màu thì xếp dễ hơn nhiều.'],
};
