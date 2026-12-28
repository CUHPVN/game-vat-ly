import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đấu sáu trận bằng các lá bài điện trở. Lá đặt ở ô đánh mắc song song để dòng điện mạnh, lá ở ô đỡ mắc nối tiếp để cản đòn. Hết 40 máu là thua, hạ Thần Sét là thắng.',
  keys: [
    ['Đưa lá bài vào ô đánh, hoặc rút về tay', 'Bấm vào lá bài', '1 tới 9, bấm lần nữa thì sang ô đỡ'],
    ['Đưa lá bài vào ô đỡ', 'Kéo lá bài thả vào ô bên phải (chuột phải cũng được)', '1 tới 9, bấm hai lần'],
    ['Đóng mạch, kết thúc lượt', 'Bấm nút Đóng mạch', 'Space'],
  ],
  things: [
    ['Dòng điện', 'Nguồn 12 V, mỗi lá góp 12 chia cho số ôm của nó: lá 2 Ω góp 6 A, lá 12 Ω góp 1 A. Tổng số ampe là sát thương.'],
    ['Cầu chì', 'Đổi mỗi lượt, từ 7 tới 10 A. Bằng đúng mức này thì đánh mạnh gấp rưỡi. Vượt quá thì nổ: đòn mất, bạn mất máu bằng phần vượt.'],
    ['Đòn của địch', 'Ghi bằng vôn. Lấy số vôn chia cho tổng ôm ở ô đỡ cộng 2 Ω của cơ thể thì ra số máu bạn mất.'],
    ['Biến trở (VR)', 'Đặt ở ô đánh thì tự chỉnh cho vừa khít cầu chì, góp tối đa 6 A.'],
    ['Tính nết của địch', 'Chuột gặm cầu chì, rùa trừ bớt sát thương, cú và Thần Sét cứ lượt thứ ba đánh rất mạnh, ma giấu bớt bài.'],
    ['Thắng một trận', 'Hồi 6 máu và chọn một món: thêm lá bài, cầu chì lớn hơn, rút thêm bài, hồi máu hoặc áo cách điện.'],
  ],
  hud: { fight: 'Đang ở trận thứ mấy trên sáu trận.', fuse: 'Mức cầu chì của lượt này.', score: 'Điểm của ván này.' },
  score: ['Mỗi điểm sát thương được 5 điểm. Vừa khít cầu chì được thêm 25.', 'Thắng trận được 100 điểm nhân với số trận, cộng gấp đôi số máu còn lại.', 'Hạ Thần Sét thưởng 500.'],
  tips: ['Số nhỏ để đánh, số lớn để đỡ.', 'Nhìn đòn của địch trước. Lượt nó đánh nhẹ thì dồn hết bài vào ô đánh.', 'Không có giới hạn giờ, cứ thử nhiều cách xếp rồi hãy đóng mạch.'],
  long: [
    'Leo tháp Sét: ba tầng, mỗi tầng tám chặng, đường đi do bạn chọn trên bản đồ. Ngã là làm lại từ đầu với một tháp khác.',
    'Tinh anh khó đánh nhưng luôn rơi linh kiện. Rê chuột lên linh kiện để xem nó làm gì.',
    'Có thêm lá đặc biệt: tụ tích rồi phóng, cuộn cảm chặn đòn vọt lên, nhiệt điện trở càng dùng càng nóng.',
    'Một sao khi lên tới đỉnh, hai sao khi hạ ít nhất bốn tinh anh, ba sao khi còn thêm nửa máu.',
    'Thoát lúc nào cũng được, lần sau leo tiếp từ ô đang đứng.',
  ],
  longHud: [['Chặng', 'Đang ở chặng thứ mấy trên 24 chặng.'], ['Cầu chì', 'Giới hạn dòng điện của một lượt. Vượt quá là cháy.'], ['Tiền', 'Tiền để mua đồ ở các trạm trên đường.']],
};
