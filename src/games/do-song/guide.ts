import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Vặn mạch thu sóng cho trùng đài bí mật để chép đủ bản tin, trước khi bị dò ra vị trí. Mức bị dò đầy 100% là hết ván.',
  keys: [
    ['Vặn tụ xoay', 'Rê chuột sang ngang', '← → hoặc A D'],
    ['Cho mạch nhọn lại', 'Giữ chuột', 'Giữ Space'],
  ],
  things: [
    ['Đỉnh vàng', 'Tần số mạch của bạn đang nghe. Đưa nó trùng với đài đang phát.'],
    ['Mạch tù', 'Lúc không giữ. Nghe được vùng rộng, dễ tìm đài nhưng chép chậm.'],
    ['Mạch nhọn', 'Lúc đang giữ. Chép nhanh gấp mấy lần và làm mức bị dò tụt xuống, nhưng lệch một chút là mất đài.'],
    ['Đài phá sóng', 'Màu đỏ, có từ bản tin thứ hai. Đỉnh của bạn chạm vào thì mức bị dò tăng vọt.'],
    ['Đài di chuyển', 'Có đài trôi từ từ, có đài lượn qua lại, có đài nhảy hẳn sang chỗ khác.'],
    ['Xong bản tin', 'Mức bị dò giảm 45%. Cứ hai bản tin được chọn một món.'],
  ],
  hud: { msg: 'Đang chép bản tin thứ mấy.', freq: 'Tần số riêng của mạch bạn đang chỉnh.', q: 'Mạch đang nhọn hay tù.', trace: 'Mức bị dò. Đầy 100% là hết ván.', score: 'Điểm của ván này.' },
  score: ['Bám đúng đài thì điểm tăng đều. Bám liền càng lâu càng nhiều, tối đa gấp ba.', 'Xong bản tin được từ 240 điểm, mức bị dò càng thấp càng được thêm.'],
  tips: ['Tìm đài bằng mạch tù, bám được rồi mới giữ cho nhọn lại.', 'Đài phá sóng đi ngang thì nhả ra, né sang bên rồi quay lại.', 'Không cần chép một mạch: phần đã chép chỉ tụt rất chậm.'],
};
