import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Bơi đi ăn tép và sống càng lâu càng tốt. Bị đớp hoặc mắc lưới bốn lần thì hết ván.',
  keys: [
    ['Bơi', 'Rê chuột, cá bơi về phía con trỏ', '← → ↑ ↓ hoặc W A S D'],
    ['Phồng to, xù gai', 'Giữ chuột', 'Giữ Space'],
    ['Thon lại', 'Nhả chuột', 'Nhả Space'],
  ],
  things: [
    ['Tép', 'Chỉ ăn được lúc thon người. Thỉnh thoảng có con tép to, nhiều điểm gấp bốn.'],
    ['Vòng hơi quanh mình', 'Phồng được chưa tới hai giây là hụt hơi. Nhả ra thì hơi đầy lại dần.'],
    ['Cá nhồng', 'Dừng lại ngắm rồi lao thẳng một mạch. Phồng đúng lúc nó tới là nó bị đâm.'],
    ['Cá mập', 'Có từ cấp 3, bám theo bạn. Phải đâm ba lần nó mới chịu đi.'],
    ['Lưới', 'Quét ngang màn hình. Thon người thì chui lọt, đang phồng là mắc.'],
    ['Dòng nước', 'Dải nước chảy ngang, đẩy cả bạn lẫn tép.'],
    ['Lên cấp', 'Ăn đủ tép và đâm đủ cá dữ thì được chọn đuôi khoẻ, bụng to hoặc thêm mạng. Cá dữ cũng nhanh hơn.'],
  ],
  hud: { hearts: 'Số lần còn được phép dính đòn.', ate: 'Số tép đã ăn.', poked: 'Số kẻ săn mồi đã bị đâm.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Tép 10 điểm, tép to 40.', 'Đâm cá 25 điểm. Cá mập bỏ chạy được 150.', 'Phồng sát nút ngay trước khi bị đớp thì gấp đôi điểm và được trả lại một phần hơi.', 'Cứ sáu lần ăn hoặc đâm liền nhau thì hệ số thêm một, cao nhất x6. Dính đòn là về x1.'],
  tips: ['Phồng to thì nước cản gấp sáu lần, dùng làm phanh gấp cũng tốt.', 'Đừng giữ phồng sẵn để chờ. Đợi nó lao tới gần rồi mới phồng.', 'Có báo lưới tới thì thả tay ngay, đừng tham đâm cá.'],
};
