import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đàn cánh cụt đứng chụm giữa bão tuyết. Đổi chỗ để không con nào quá lạnh hay quá nóng. Mất năm con là hết ván.',
  keys: [
    ['Đổi chỗ hai con', 'Bấm một con rồi bấm con khác, hoặc kéo con này thả vào con kia'],
    ['Bỏ chọn', 'Bấm lại con vừa chọn'],
  ],
  things: [
    ['Số trên bụng', 'Là thân nhiệt. Dưới 30 độ thì đông cứng, trên 42 độ thì bỏ đi. Cả hai đều mất một mạng.'],
    ['Con đứng rìa', 'Hở ra gió nên lạnh dần. Phía đón gió lạnh nhanh nhất.'],
    ['Con đứng giữa', 'Được che kín nên nóng dần lên.'],
    ['Gió đổi hướng', 'Có báo trước vài giây. Từ cấp 3 mỗi lần đổi hướng còn kèm một cơn gió mạnh.'],
    ['Trứng', 'Giữ con đang ấp ở khoảng 33 tới 41 độ đủ 13 giây thì trứng nở.'],
    ['Qua một cơn bão', 'Cứ 28 giây trời lạnh thêm 4 độ. Chọn lớp mỡ dày, nghỉ lấy sức hoặc thêm mạng. Từ cấp 5 đàn đông hơn.'],
  ],
  hud: { hearts: 'Số con còn được phép mất.', air: 'Nhiệt độ ngoài trời.', swaps: 'Số lần đã đổi chỗ.', hatched: 'Số trứng đã nở.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi độ chênh lệch giữa hai con vừa đổi được 4 điểm. Cứu con sắp đông cứng hoặc sắp bỏ đi được thêm 20.', 'Trứng nở được 120 điểm.', 'Cứ bốn lần đổi liền thì hệ số thêm một, cao nhất x5. Đổi hai con ấm như nhau, hoặc quá 7 giây không đổi, là về x1.'],
  tips: ['Đổi con nóng nhất với con lạnh nhất, một công đôi việc.', 'Nghe báo gió sắp đổi thì đưa con ấm ra phía gió sắp tới.', 'Để con ấp trứng ở vòng thứ hai, đừng để chính giữa vì dễ bị nóng.'],
};
