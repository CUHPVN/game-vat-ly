import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Lặn xuống nhặt đồ rồi nổi lên mặt nước để bán. Hết dưỡng khí hoặc đụng phải thứ nguy hiểm thì mất mạng. Có ba mạng.',
  keys: [
    ['Nổi lên', 'Giữ chuột để xả nước ra khỏi khoang', 'Giữ Space'],
    ['Chìm xuống', 'Nhả chuột, nước tự vào khoang', 'Nhả Space'],
    ['Lái sang ngang', 'Rê chuột sang trái, phải', '← → hoặc A D'],
    ['Vứt món nặng nhất', 'Bấm nút Vứt bớt (chuột phải cũng được)', 'E'],
  ],
  things: [
    ['Hai mũi tên', 'Xanh là lực đẩy của nước, đỏ là trọng lượng của tàu. Đỏ dài hơn thì chìm, xanh dài hơn thì nổi.'],
    ['Đồ dưới nước', 'Vỏ sò 1 kg 10 điểm, ngọc trai 1 kg 35, bình cổ 3 kg 50, thỏi vàng 6 kg 130, rương báu 9 kg 260. Càng sâu càng quý.'],
    ['Bọt khí', 'Thêm 9 giây dưỡng khí.'],
    ['Sứa, mìn, cá mập', 'Đụng vào mất một mạng. Mìn có từ chuyến thứ hai, cá mập từ chuyến thứ ba và sẽ bơi theo bạn.'],
    ['Nước mặn', 'Dưới 95 m nước nặng hơn nên lực đẩy lớn hơn một chút.'],
    ['Hết dưỡng khí', 'Mất một mạng, mất hết hàng và về lại mặt nước.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', air: 'Số giây dưỡng khí. Lên mặt nước thì đầy lại.', kg: 'Đang chở bao nhiêu trên mức còn nổi lên được dễ dàng.', trip: 'Đang ở chuyến thứ mấy.', score: 'Điểm của ván này.' },
  score: ['Đem lên mặt nước mới được tính điểm.', 'Bán càng nhiều món một lần càng lời: mỗi món thêm 12%, tối đa gấp hai rưỡi.'],
  tips: ['Chở nặng thì nổi chậm, nên quay về sớm hơn.', 'Lỡ nhặt quá tay thì vứt món nặng nhất, đừng cố.', 'Bán xong được nâng cấp một món. Vỏ tàu to hơn thì chở được nhiều hơn.'],
};
