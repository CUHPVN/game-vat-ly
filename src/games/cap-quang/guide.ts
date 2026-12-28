import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Kéo dây cáp quang từ trạm phát tới căn nhà đang chờ mạng, đừng bẻ dây quá gắt. Bốn khách bỏ đi là hết ván.',
  keys: [
    ['Kéo dây', 'Giữ chuột ở trạm phát bên trái rồi kéo tới căn nhà'],
    ['Bỏ dây đang kéo', 'Nhả chuột giữa đường, rồi kéo lại từ đầu'],
    ['Kéo tiếp từ một nhà', 'Bấm giữ ở căn nhà vừa có mạng rồi kéo đi'],
  ],
  things: [
    ['Khúc cong đỏ', 'Bẻ gắt quá thì ánh sáng rò ra ngoài ở đó. Lượn vòng rộng thì không mất gì.'],
    ['Nhà thường', 'Cần ít nhất 55% ánh sáng.'],
    ['Bệnh viện', 'Có sau vài nhà đầu. Cần ít nhất 85% ánh sáng, đổi lại điểm gấp đôi.'],
    ['Ao', 'Dây chạm vào là hỏng, phải kéo lại.'],
    ['Máy xúc', 'Có từ cấp 3. Chạy ngang qua dây đang kéo là cắt đứt.'],
    ['Nhà đã có mạng', 'Trong 11 giây có thể kéo tiếp từ đó, nhưng ánh sáng chỉ còn bằng mức nhà đó nhận được.'],
  ],
  hud: { hearts: 'Số khách còn được phép bỏ đi.', linked: 'Số nhà đã nối.', sig: 'Ánh sáng còn lại trong dây đang kéo.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Mỗi nhà được từ 30 tới 100 điểm, tuỳ ánh sáng còn lại và khách phải chờ bao lâu.', 'Cứ hai nhà liền gần như không rò (từ 97%) thì hệ số thêm một, cao nhất x5.'],
  tips: ['Lượn vòng rộng quanh ao, thà dài một chút còn hơn gãy góc.', 'Dây hỏng không mất mạng, chỉ mất thời gian. Đừng ngại kéo lại.', 'Dây có hạn, nhà ở xa thì kéo tiếp từ một nhà gần đó.'],
};
