import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Thắp sáng đủ 40 nhà trong làng trước Tết. Bạn có 200 giây để quay tay lấy điện, xây máy phát rồi thắp dần từng nhà.',
  keys: [
    ['Quay tay lấy điện', 'Bấm liên tục vào tay quay ở góc dưới bên trái', 'Space'],
    ['Chọn món ở bảng bên phải', 'Bấm thẳng vào dòng đó là mua luôn', '↑ ↓'],
    ['Mua món đang chọn', 'Bấm nút Mua (chuột phải cũng được)', 'E'],
    ['Bắt bong bóng thời tiết', 'Bấm vào bong bóng', 'Space lúc nó sắp bay mất'],
  ],
  things: [
    ['Guồng nước', 'Chạy đều cả ngày lẫn đêm.'],
    ['Cối xay gió', 'Khoẻ hơn, nhưng gió lúc có lúc không.'],
    ['Pin mặt trời', 'Mạnh nhất vào giữa trưa, ban đêm thì nghỉ. Một ngày trong game dài 40 giây.'],
    ['Bình trữ điện', 'Tăng lượng điện cất được. Bình đầy thì điện làm ra thêm bị bỏ phí, và món đắt hơn sức chứa thì không mua được.'],
    ['Trạm tăng áp', 'Giảm điện mất trên đường dây, từ 40% xuống còn 4%.'],
    ['Bong bóng thời tiết', 'Bắt được thì nguồn đó mạnh gấp ba trong khoảng 7 giây.'],
    ['Quà của làng', 'Cứ 10 nhà sáng thì chọn đèn LED, hội trai làng hoặc đài khí tượng.'],
  ],
  hud: { time: 'Số giây còn lại tới Tết.', houses: 'Số nhà đã sáng.', loss: 'Phần điện mất trên đường dây.', score: 'Điểm của ván này.' },
  score: ['Thắp nhà được từ 22 điểm trở lên, nhà sau hơn nhà trước 2 điểm.', 'Xây một món 15 điểm, bắt bong bóng 25, mỗi vòng quay tay 1 điểm.', 'Sáng cả làng thưởng 500 điểm và 15 điểm cho mỗi giây còn dư.'],
  tips: ['Quay tay lấy guồng nước trước, rồi mới tới nhà.', 'Mua trạm tăng áp sớm: hao dây ăn mất gần một nửa số điện lúc đầu.', 'Có pin mặt trời thì phải có bình trữ đi kèm để dùng ban đêm.'],
};
