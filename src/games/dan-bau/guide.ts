import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Gảy dây đàn cho sâu văng đi trước khi chúng gặm đứt dây. Dây còn 0% là hết ván.',
  keys: [
    ['Chọn chỗ chạm trên dây', 'Rê chuột tới một vạch chia', '← → hoặc 1 tới 7'],
    ['Gảy đàn', 'Bấm chuột', 'Space'],
  ],
  things: [
    ['Chỗ chạm', 'Chạm ở nửa dây thì dây rung thành 2 bụng, ở một phần ba dây thì 3 bụng, cứ thế.'],
    ['Bụng và nút', 'Chỗ rung mạnh nhất là bụng, sâu ở đó bị hất văng. Chỗ đứng yên là nút, nằm ở đó thì không sao.'],
    ['Sâu sừng', 'Bám chắc, phải nằm gần đỉnh bụng sóng mới văng.'],
    ['Bọ rùa', 'Là bạn. Hất trúng thì dây yếu đi 9%. Chọn cách gảy để bọ rùa nằm ở nút.'],
    ['Sâu vàng', 'Nhiều điểm nhất.'],
    ['Khổ nhạc mới', 'Cứ 28 giây. Dây được căng lại 25% và mở thêm một chỗ chạm, tối đa 7 bụng.'],
  ],
  hud: { string: 'Dây đàn còn chắc bao nhiêu.', n: 'Số bụng sóng nếu gảy bây giờ.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Sâu thường 15 điểm, sâu sừng 30, sâu vàng 60. Bọ rùa nằm yên ở nút cho thêm 5.', 'Hất nhiều con trong một lần gảy thì tổng điểm nhân với số con.', 'Cứ bốn lần gảy trúng liền thì hệ số thêm một, cao nhất x6. Qua mỗi khổ nhạc được 150.'],
  tips: ['Rê qua từng vạch để xem hình sóng, rồi mới gảy.', 'Chờ hai, ba con cùng nằm vào bụng rồi gảy một lần.', 'Sâu mới bò lên chưa gặm ngay, còn vài giây để tính.'],
};
