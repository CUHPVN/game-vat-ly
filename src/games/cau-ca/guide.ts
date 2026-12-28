import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Câu càng nhiều cá càng tốt. Ván bắt đầu với 75 giây và ba cuộn dây. Hết giờ hoặc đứt cả ba dây thì nghỉ.',
  keys: [
    ['Lái lưỡi câu sang trái, phải', 'Rê chuột', '← → hoặc A D'],
    ['Kéo lưỡi câu lên', 'Giữ chuột, nhả ra thì nó tự chìm', 'Giữ Space'],
    ['Cuộn dây khi cá đã cắn', 'Giữ chuột, nhả ra để thả dây', 'Giữ Space'],
  ],
  things: [
    ['Cá vùng, cá mệt', 'Con cá đổi qua lại giữa hai lúc này. Vùng chừng một giây, mệt từ một tới hai giây.'],
    ['Lực kế bên phải', 'Cho biết dây đang căng bao nhiêu niutơn. Ở lâu trong vùng đỏ là đứt dây, mất một cuộn.'],
    ['Dây chùng', 'Dây gần như không căng quá một giây thì cá tuột. Không mất cuộn dây nào.'],
    ['Độ sâu', 'Cá rô ở nông, rồi tới cá chép, cá trê, cá mú, cá kiếm và cá thần dưới đáy. Càng sâu cá càng khoẻ và càng nhiều điểm.'],
    ['Tiệm đồ câu', 'Cứ ba con thì được chọn một món: cần chịu lực hơn, dây dài hơn để thả sâu, hoặc cuộn nhanh hơn.'],
  ],
  hud: { lines: 'Số cuộn dây còn lại.', time: 'Số giây còn lại. Mỗi con cá cộng thêm ít nhất 6 giây, tối đa 90.', caught: 'Số cá đã câu.', combo: 'Hệ số nhân điểm.', score: 'Điểm của ván này.' },
  score: ['Cá rô 20 điểm, cá chép 45, cá trê 80, cá mú 140, cá kiếm 240, cá thần 420.', 'Cứ ba con liền không để sổng thì hệ số nhân thêm một, cao nhất là x4. Sổng một con là về x1.'],
  tips: ['Cá vùng thì nhả ra cho cần duỗi, cá mệt thì cuộn thật nhanh.', 'Mới vào nên câu cá rô, cá chép để lấy thêm giờ và ghé tiệm sớm.', 'Đừng nhả tay quá lâu khi cá đang mệt, dây chùng là mất cá.'],
};
