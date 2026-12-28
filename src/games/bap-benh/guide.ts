import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Cho từng con thú nhảy xuống thanh bập bênh sao cho hai bên thăng bằng. Để thanh lật ba lần thì hết ván.',
  keys: [
    ['Chọn chỗ', 'Rê chuột', '← →'],
    ['Cho con thú nhảy', 'Bấm chuột', 'Space'],
    ['Đổi hai con đứng đầu hàng', 'Bấm nút Đổi con (chuột phải cũng được)', 'E'],
  ],
  things: [
    ['Số trên con thú', 'Là cân nặng: chuột 1, mèo 2, chó 3, lợn 4, gấu 6, voi 8.'],
    ['Số dưới thanh', 'Là khoảng cách tới trục. Cân nặng nhân khoảng cách là sức đè của con đó.'],
    ['Thăng bằng', 'Tổng bên trái bằng tổng bên phải, có từ hai con thú trở lên. Cả đoàn chào khán giả rồi xuống.'],
    ['Thanh sắp lật', 'Lệch quá 17 và để yên hơn một giây rưỡi là lật, mất một mạng.'],
    ['Đồng hồ chờ', 'Mỗi con chờ khoảng 7 giây, về sau ngắn hơn. Hết giờ nó nhảy bừa ra đầu thanh.'],
    ['Tảng đá', 'Có từ màn 2, nằm sẵn trên thanh.'],
    ['Bóng bay', 'Có từ màn 3, kéo thanh lên nên tính là trừ 2.'],
    ['Trục lệch', 'Từ màn 4 trục có thể không nằm giữa, nhớ nhìn lại các số.'],
  ],
  hud: { hearts: 'Số mạng còn lại.', bal: 'Số lần đã thăng bằng.', moment: 'Đang lệch bao nhiêu và về bên nào.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi lần thăng bằng: tổng cân nặng nhân 5, và từ con thứ ba trở đi mỗi con thêm 30 điểm.', 'Thăng bằng liên tiếp thì hệ số thêm một mỗi lần, cao nhất x5. Lật thanh là về x1.'],
  tips: ['Con nhẹ ngồi xa cân được con nặng ngồi gần.', 'Cố ý để lệch một chút, gom thêm vài con rồi mới cho thăng bằng.', 'Nhìn ô Lệch: đang lệch 6 về trái thì cần đúng 6 ở bên phải.'],
};
