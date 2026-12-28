import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Dẫn đoàn electron chạy trong dây, gom cho đông rồi tới cuối dây thắp sáng đèn. Tới nơi mà thiếu số cần, hoặc mất cả đoàn, là hết ván.',
  keys: [
    ['Dẫn đoàn lên, xuống', 'Rê chuột lên xuống', '↑ ↓ hoặc W S'],
  ],
  things: [
    ['Cổng', 'Đi qua cổng nào thì đoàn đổi theo cổng đó. Mỗi cặp chỉ chọn được một.'],
    ['Cổng cộng và nhân', 'Thêm pin thì cộng, dây to thì nhân hai hoặc nhân ba.'],
    ['Cổng trừ và chia', 'Điện trở thì trừ, rẽ nhánh thì chia đôi.'],
    ['Ion đỏ', 'Chạm vào là mất hạt đó. Về sau chúng chạy lên xuống.'],
    ['Đám lỗ trống', 'Có từ màn 2. Mỗi lỗ nuốt một hạt. Lấp hết thì được điểm.'],
    ['Đoạn dây hẹp', 'Đoàn phải dàn dài ra và chạy nhanh hơn.'],
  ],
  hud: { level: 'Đang ở màn thứ mấy.', n: 'Số electron trong đoàn.', goal: 'Số electron cần tới đèn.', score: 'Điểm của ván này.' },
  score: ['Mỗi hạt được thêm ở cổng là 1 điểm, mỗi lỗ trống lấp được 3 điểm.', 'Sáng đèn được 40 điểm nhân với số màn, cộng 4 điểm cho mỗi hạt dư.'],
  tips: ['Đang ít thì chọn cộng, đang đông thì chọn nhân.', 'Đoàn đông thì phình to, nên né ion từ sớm.', 'Lỗ trống nuốt đúng bằng số của nó. Đoàn đông hơn nhiều thì cứ đi qua lấy điểm.'],
};
