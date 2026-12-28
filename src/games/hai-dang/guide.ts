import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Lắc nam châm qua cuộn dây để đèn hải đăng sáng, rọi tan lũ ma đang tới từ hai bên. Có năm mạng.',
  keys: [
    ['Đẩy vào, rút ra nam châm', 'Rê chuột sang ngang', '← → hoặc A D'],
  ],
  things: [
    ['Đèn đỏ', 'Sáng khi đẩy nam châm vào, rọi bên phải.'],
    ['Đèn vàng', 'Sáng khi rút nam châm ra, rọi bên trái.'],
    ['Tốc độ lắc', 'Lắc càng nhanh đèn càng sáng, rọi càng xa. Dừng tay là đèn tắt. Nam châm đi qua miệng cuộn dây thì sáng nhất.'],
    ['Bóng nóng', 'Lắc quá mạnh một lúc thì cháy bóng, tối hơn hai giây.'],
    ['Các loại ma', 'Ma thường, ma nhanh yếu nhưng chạy lẹ, ma to phải rọi lâu, ma giáp (từ đợt 4) chỉ sợ đèn thật sáng.'],
    ['Thuyền chài', 'Có từ đợt 2. Rọi sáng quá thì họ chói mắt, mất một mạng. Để họ cập bến an toàn thì được điểm.'],
    ['Hết đợt', 'Chọn thêm vòng dây, nam châm mạnh, cuộn dây rộng, hoặc sửa hải đăng.'],
  ],
  hud: { wave: 'Đang ở đợt thứ mấy.', lives: 'Số mạng còn lại.', score: 'Điểm của ván này.' },
  score: ['Ma thường và ma nhanh 10 điểm, ma giáp 25, ma to 30. Trừ liền tay thì con thứ hai nhân 2, con thứ ba nhân 3, cứ thế tăng.', 'Thuyền cập bến 80 điểm. Hết đợt được 50 điểm nhân với số đợt.'],
  tips: ['Muốn rọi bên phải thì đẩy vào thật nhanh, rồi rút ra thật chậm cho bên trái khỏi sáng.', 'Phía có thuyền chài thì đi chậm lại.', 'Thấy bóng nóng thì nghỉ tay một chút, cháy bóng còn mất thời gian hơn.'],
};
