import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Nhún đu cho thật cao rồi buông tay để bay thật xa. Có tám lượt, điểm là cú bay xa nhất.',
  keys: [
    ['Nhún', 'Bấm chuột lúc đu lên tới đỉnh', 'Space'],
    ['Buông tay để bay', 'Bấm nút Nhảy! (chuột phải cũng được)', 'E'],
    ['Bung dù lúc đang bay', 'Giữ chuột', 'Giữ Space'],
  ],
  things: [
    ['Nhún đúng nhịp', 'Nhún ngay lúc đu sắp đổi chiều thì văng cao thêm. Nhún lúc đu đang chạy nhanh thì bị hãm lại. Mỗi bên chỉ nhún một lần.'],
    ['Số lần nhún', 'Mỗi lượt có 8 lần, hết thì đu chậm dần. Tập chân để có thêm.'],
    ['Dù', 'Chỉ bung được khi đang rơi, và có hạn. Bóng bay làm đầy lại dù.'],
    ['Diều', 'Chạm vào thì được nâng lên cao và nhanh hơn.'],
    ['Chim', 'Va phải thì chậm lại.'],
    ['Dưới đất', 'Đống rơm nảy bạn lên, trâu húc bạn văng đi, ao nước làm bạn gần như dừng hẳn.'],
    ['Quán giữa các lượt', 'Dùng xu mua dây dài hơn, tra dầu trục, tập chân, dù to hoặc giày lò xo.'],
  ],
  hud: { jump: 'Đang ở lượt thứ mấy trên tám lượt.', dist: 'Cú bay này đang được bao xa.', coins: 'Số xu để mua đồ.', score: 'Cú bay xa nhất của ván này, tính bằng mét.' },
  score: ['Điểm là số mét của cú bay xa nhất, không cộng dồn các lượt.', 'Xu nhặt trên trời được 4, và cứ bay 6 m được thêm 1 xu.'],
  tips: ['Buông tay khi đang văng tới trước và chếch lên.', 'Giữ dù cho lúc đang rơi, đừng mở khi còn đang bay lên.', 'Mấy lượt đầu lo kiếm xu, dồn sức cho ba lượt cuối.'],
};
