import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Bật đồ điện cho khách đang chờ mà đừng để tổng công suất vượt sức cầu dao. Mất hết năm sao thì tiệc tan.',
  keys: [
    ['Bật hoặc tắt đồ điện của một phòng', 'Bấm vào phòng', '1 tới 8'],
  ],
  things: [
    ['Khách chờ', 'Hiện ở phòng có đồ họ cần. Bật đủ lâu thì xong và đồ tự tắt. Để chờ quá lâu họ bỏ về, mất một sao.'],
    ['Vạch đỏ', 'Sức chịu của cầu dao, lúc đầu là 2200 W. Mỗi món ghi sẵn công suất.'],
    ['Quá tải', 'Vượt vạch thì cầu dao nóng dần rồi nhảy: tối om ba giây, mất một sao. Vượt ít thì còn chịu được một lúc.'],
    ['Tủ lạnh', 'Thỉnh thoảng tự chạy, chiếm thêm 200 W.'],
    ['Giờ cao điểm', 'Từ 9 giờ tối, có lúc lưới điện yếu, chỉ dùng được khoảng hai phần ba trong 7 giây.'],
    ['Hết một giờ', 'Mỗi giờ dài 40 giây. Sau đó chọn một món: cầu dao to hơn, đồ đỡ tốn điện, lấy lại một sao và vài thứ khác.'],
  ],
  hud: { stars: 'Mỗi sao là một lần được phép làm hỏng.', hour: 'Càng khuya khách càng đông.', served: 'Số lượt khách đã xong.', score: 'Điểm của ván này.' },
  score: ['Mỗi khách từ 30 tới 70 điểm, càng ít phải chờ càng nhiều.', 'Khách xong đúng lúc nhà đang dùng trên 80% sức cầu dao mà không quá thì được thêm 30.', 'Mỗi khách liền nhau thêm 10%, tối đa gấp đôi. Qua mỗi giờ được 200 điểm.'],
  tips: ['Ghép món nặng với món nhẹ, đừng bật hai món nặng cùng lúc.', 'Máy sấy, ấm nước, lò vi sóng xong rất nhanh, bật xen vào giữa.', 'Luôn chừa chừng 200 W phòng khi tủ lạnh chạy.'],
};
