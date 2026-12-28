import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Chở vỉ trứng ra chợ trên con đường gập ghềnh. Chỉnh bộ giảm xóc mềm hay cứng cho hợp từng đoạn. Hết sạch trứng là hết ván.',
  keys: [
    ['Giảm xóc mềm hơn', 'Rê chuột sang trái', '← hoặc A'],
    ['Giảm xóc cứng hơn', 'Rê chuột sang phải', '→ hoặc D'],
  ],
  things: [
    ['Biển báo', 'Trước mỗi đoạn xóc có biển ghi tên đoạn đường và mức nên để.'],
    ['Gợn thưa', 'Xóc trùng nhịp riêng của lò xo nên xe nảy càng lúc càng mạnh. Để cứng.'],
    ['Gợn dày', 'Xóc nhanh và nhỏ. Để mềm cho lò xo nuốt hết.'],
    ['Ổ gà, bậc cao, cầu vồng', 'Để vừa: mềm quá thì chạm đáy, cứng quá thì hất trứng.'],
    ['Trứng', 'Văng khỏi khay là mất, rơi mạnh xuống khay thì nứt dần rồi vỡ.'],
    ['Tới chợ', 'Bán số trứng còn lại, nhận vỉ mới và chọn một món. Xe cũng chạy nhanh hơn.'],
  ],
  hud: { market: 'Đang ở chuyến thứ mấy.', eggs: 'Số trứng còn nguyên trên vỉ.', score: 'Điểm của ván này.' },
  score: ['Chạy êm qua đoạn xóc, cứ mỗi giây được 10 điểm cho mỗi quả trứng còn lại.', 'Tới chợ được 50 điểm mỗi quả, còn nguyên cả vỉ thưởng thêm 200.', 'Chọn trứng gà ta thì điểm của mỗi quả được nhân lên.'],
  tips: ['Đọc biển rồi chỉnh trước, đừng đợi xe bắt đầu nảy.', 'Hết đoạn xóc thì đưa về mức vừa.', 'Lót rơm giúp trứng chịu được cú rơi mạnh hơn hẳn.'],
};
