import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Mở két bằng cách vặn núm cho hình trên màn dao động kí thành đúng dạng, và tắt máy mỗi khi bảo vệ đi qua. Có ba đêm, chỉ đồ đã mang về mới tính điểm.',
  keys: [
    ['Vặn núm', 'Giữ chuột rồi kéo ngang', 'Giữ ← → hoặc A D'],
    ['Vặn thật chậm', 'Kéo nhẹ tay', 'Giữ thêm E'],
    ['Tắt màn hình để trốn', 'Nhả chuột', 'Nhả hết phím'],
  ],
  things: [
    ['Khoá R', 'Hình là một vạch sáng. Vặn cho nghiêng đúng 45 độ.'],
    ['Khoá C và khoá L', 'Hình là một vòng bầu dục. Vặn cho thành hình tròn.'],
    ['Giữ yên', 'Đúng hình rồi thì dừng tay khoảng nửa giây cho khoá mở.'],
    ['Bảo vệ', 'Đi qua đi lại trước cửa. Màn hình còn sáng khi bảo vệ ở gần thì mức nghi ngờ tăng, đầy là bị bắt.'],
    ['Trời sáng', 'Mỗi đêm có hạn. Hết giờ cũng mất sạch túi như bị bắt.'],
    ['Mở xong két', 'Chọn mở két kế tiếp đáng giá hơn, hoặc chuồn ngay để cất đồ an toàn.'],
  ],
  hud: { night: 'Đang ở đêm thứ mấy trên ba đêm.', safe: 'Đang mở két thứ mấy của đêm nay.', dawn: 'Số giây còn lại tới lúc trời sáng.', bag: 'Giá trị đồ đang ở trong túi, chưa tính vào điểm.', score: 'Tài sản đã cất an toàn.' },
  score: ['Két đầu đáng giá 160, mỗi két sau thêm 60. Đêm sau đồ quý hơn đêm trước.', 'Mỗi ổ khoá mở được cộng ngay từ 10 điểm.', 'Bị bắt hoặc để trời sáng thì mất hết đồ trong túi.'],
  tips: ['Vặn nhanh cho gần đúng, rồi chỉnh nhẹ tay ở đoạn cuối.', 'Bảo vệ tới thì nhả ra ngay. Khoá đang mở dở chỉ tụt chút ít.', 'Túi đã nặng mà còn dưới 25 giây thì nên chuồn.'],
};
