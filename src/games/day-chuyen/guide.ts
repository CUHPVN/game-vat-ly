import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Gom các hạt nhân lại cho dày rồi thả neutron mồi để phản ứng tự lan ra. Tách đủ số hạt thì qua lượt, thiếu bốn lần là hết ván.',
  keys: [
    ['Chọn chỗ gom', 'Rê chuột', '← → ↑ ↓ hoặc W A S D'],
    ['Gom hạt nhân', 'Giữ chuột', 'Giữ Space'],
    ['Bắn neutron mồi', 'Nhả chuột', 'Nhả Space'],
  ],
  things: [
    ['Hạt nhân', 'Trúng neutron thì vỡ, bắn ra hai hoặc ba neutron mới. Hạt càng dày thì càng dễ trúng tiếp.'],
    ['Bẫy gom', 'Chỉ đủ sức cho gần ba giây mỗi lượt. Hết sức thì tự bắn luôn.'],
    ['Mỗi lượt', 'Có 14 giây để gom và chỉ được mồi một lần. Phản ứng tắt là chấm ngay.'],
    ['Quả Cd', 'Có từ lượt 3. Nuốt mọi neutron chạm vào nó, đừng gom ở gần.'],
    ['Cứ ba lượt', 'Chọn nước làm chậm, bẫy mạnh hoặc thêm mạng.'],
  ],
  hud: { hearts: 'Số lần còn được phép thiếu.', round: 'Đang ở lượt thứ mấy.', split: 'Số hạt đã tách trên số hạt cần.', k: 'Trung bình mỗi lần tách gây thêm mấy lần tách nữa. Trên 1 là phản ứng tự lan.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Hạt tách ở đời đầu được 3 điểm, mỗi đời sau thêm 1.', 'Qua lượt được 30 điểm và 8 điểm cho mỗi hạt vượt mức. Tách gần hết sạch thưởng 100.', 'Cứ hai lượt đạt liền thì hệ số thêm một, cao nhất x5.'],
  tips: ['Để con trỏ ở chỗ vốn đã đông, giữ hết sức bẫy rồi mới nhả.', 'Lúc phản ứng đang chạy, nếu bẫy còn sức thì giữ tiếp để kéo thêm hạt vào.', 'Nước làm chậm giúp neutron dễ trúng hơn, nên lấy sớm.'],
  long: [
    'Nhà máy dây chuyền: mỗi ca chừng 20 giây, không có thua. Trong một ca mồi bao nhiêu lần cũng được.',
    'Năng lượng làm ra đem mua nâng cấp để ca sau nổ to hơn. Đủ mức thì mở lò mới.',
    'Nhiệt đầy thì lò tự dập 3 giây. Muốn mồi dồn thì mua thêm bơm làm mát.',
    'Có tổ trực đêm thì tắt máy lò vẫn chạy, gom tối đa 8 giờ.',
  ],
  longHud: [['Còn', 'Số giây còn lại của ca.'], ['Năng lượng', 'Năng lượng làm ra trong ca, dùng để mua nâng cấp.'], ['Chuỗi', 'Phản ứng dài nhất trong ca lan qua mấy đời.']],
};
