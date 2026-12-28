import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đẩy các hộp vào đường sóng để mỗi loa nghe đúng những giọng nhà ấy muốn. Mọi loa cùng sáng là qua level. Không đếm giờ, không có thua, đẩy hỏng thì lùi lại.',
  keys: [
    ['Đi một ô', 'Bấm vào ô muốn tới, nhân vật tự tìm đường', '← → ↑ ↓ hoặc W A S D'],
    ['Đẩy hộp', 'Bấm vào hộp ngay cạnh mình', 'Đi thẳng vào hộp'],
    ['Lùi lại một bước', 'Bấm nút Lùi lại', 'Z'],
    ['Bày lại từ đầu', 'Bấm nút Làm lại', 'R'],
    ['Xem cú đẩy kế tiếp', 'Bấm nút Gợi ý', 'H'],
  ],
  things: [
    ['Đài phát', 'Bắn sóng đi thẳng theo một hướng. Sóng mang theo ba giọng: Trầm (T), Vừa (V) và Bổng (B).'],
    ['Loa', 'Có ba đèn T, V, B. Đèn viền sáng là giọng nhà ấy muốn nghe. Thiếu hay thừa một giọng đều chưa được.'],
    ['Hộp', 'Chỉ đẩy được từng cái một, không kéo được. Đứng trong đường sóng thì nó giữ bớt giọng lại.'],
    ['Cuộn dây L', 'Giữ lại giọng Bổng.'],
    ['Nút Gợi ý', 'Chỉ ra hộp nào cần đẩy và đẩy về hướng nào. Dùng rồi thì level đó không được ba sao trong lượt này.'],
  ],
  later: [
    ['Tụ C', 'Giữ lại giọng Trầm.'],
    ['Khối sứ', 'Chặn hết mọi giọng. Dùng để bịt hẳn một đường sóng.'],
    ['Đài phát riêng giọng', 'Có đài chỉ phát một, hai giọng. Loa nghe được từ nhiều đài cùng lúc.'],
    ['Tụ và cuộn dây nối tiếp', 'Đứng trước sau trên cùng một đường sóng thì chỉ còn giọng Vừa đi qua.'],
    ['Tụ và cuộn dây song song', 'Đứng sát cạnh nhau, ngang đường sóng, thì chính giọng Vừa bị chặn.'],
    ['Gương', 'Bẻ sóng sang hướng khác.'],
    ['Gương nửa', 'Chia sóng làm hai: một phần đi thẳng, một phần rẽ.'],
    ['Hai đường sóng cắt nhau', 'Mỗi đường vẫn đi thẳng, không làm lẫn giọng của nhau.'],
    ['Cửa', 'Chỉ mở khi loa của nó đang sáng. Loa tắt là cửa đóng lại.'],
  ],
  hud: { level: 'Đang ở level nào.', push: 'Số lần đã đẩy hộp. Đi không thì không tính.', par: 'Số lần đẩy ít nhất để qua level.', lit: 'Số loa đang sáng trên tổng số loa.' },
  score: ['Chơi lại thì giữ lần nhiều sao nhất.', 'Qua một level thì mở hai level kế, nên kẹt một chỗ vẫn đi tiếp được.'],
  tips: ['Nhìn đèn viền sáng trước để biết loa cần giọng nào, rồi mới tìm hộp giữ các giọng còn lại.', 'Hộp đã vào góc tường thì không ra được nữa. Lùi lại ngay.', 'Kẹt thì đi ngược từ loa về: hộp cuối cùng phải đứng ở đâu, và mình phải đứng ở đâu để đẩy nó vào.'],
};
