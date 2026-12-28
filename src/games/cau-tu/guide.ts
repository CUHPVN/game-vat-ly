import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Dùng cần cẩu nam châm điện gom sắt vụn lên xe tải bên phải. Đầy xe thì có thêm giờ. Hết giờ là hết ván.',
  keys: [
    ['Lái cẩu', 'Rê chuột: ngang là chạy cẩu, dọc là thả hay cuộn dây', '← → ↑ ↓ hoặc W A S D'],
    ['Bật nam châm', 'Giữ chuột', 'Giữ Space'],
    ['Thả đồ', 'Nhả chuột', 'Nhả Space'],
  ],
  things: [
    ['Sắt vụn', 'Đinh vít, bánh răng và dầm thép. Đồ to nặng hơn nhưng lấp xe nhanh hơn. Sắt chạm vào cục đang dính cũng dính theo.'],
    ['Nhựa, đồng, gỗ', 'Không dính nam châm, lọt vào xe cũng không tính gì.'],
    ['Pin', 'Bật nam châm thì hao, tắt thì tự đầy lại. Cạn hẳn thì phải chờ một lúc mới bật được.'],
    ['Bom vỏ thép', 'Có sau hai xe đầu, nổ sau 15 giây. Cẩu nó thả vào hố cát bên trái thì được cộng 6 giây. Để nổ thì mất 8 giây, nổ gần xe còn mất nửa thùng.'],
    ['Nâng cấp', 'Sau xe 1, xe 2 rồi cứ hai xe một lần: hút xa hơn, hút mạnh hơn, giữ được nhiều hơn hoặc đỡ hao pin.'],
  ],
  hud: { time: 'Số giây còn lại. Đầy một xe được thêm từ 10 tới 18 giây.', quota: 'Lượng sắt đã lên xe trên lượng xe này cần.', trucks: 'Số xe đã đầy.', score: 'Điểm của ván này.' },
  score: ['Đinh vít 10 điểm, bánh răng 20, dầm thép 50.', 'Thả nhiều cục xuống xe cùng lúc thì cục sau được thêm 5 điểm so với cục trước.', 'Đầy xe được 100 điểm nhân với số xe. Gỡ một quả bom 60 điểm.'],
  tips: ['Gom cả chùm rồi hãy đi, đừng cẩu từng cục.', 'Dây cẩu đung đưa: thả sớm một chút lúc nó đang văng về phía xe.', 'Nhả nam châm lúc di chuyển không tải để pin đầy lại.'],
};
