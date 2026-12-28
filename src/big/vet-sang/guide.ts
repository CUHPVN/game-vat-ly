import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Đốm sáng tự chạy theo hình trên màn dao động kí. Bạn vặn hai núm để uốn hình đó, cho đốm nhặt hết tia vàng mà không chạm nhiễu đỏ. Mỗi level có ba phòng, rồi một phép đo.',
  keys: [
    ['Vặn núm to (R₀ hoặc Tần số)', 'Giữ chuột ở chỗ nào cũng được rồi kéo sang trái, sang phải', '← → hoặc A D'],
    ['Vặn núm nhỏ (Biên độ)', 'Giữ chuột rồi kéo lên để hình to ra, kéo xuống để nhỏ lại', '↑ ↓ hoặc W S'],
    ['Chốt số ở phép đo', 'Bấm nút Chốt số', 'Space hoặc E'],
    ['Đảo kênh, ở phòng có nút này', 'Bấm nút Đảo kênh', 'Space hoặc E'],
    ['Bày lại phòng đang chơi', 'Bấm nút Làm lại phòng', 'R'],
  ],
  things: [
    ['Kéo để vặn', 'Kéo rồi giữ yên thì núm vặn tiếp. Kéo ngược lại thì vặn lùi. Không cần kéo trúng vào núm. Kéo chéo là vặn cả hai núm.'],
    ['Đốm sáng', 'Tự chạy, không lái được. Muốn nó tới đâu thì uốn hình đi qua chỗ đó.'],
    ['Nét mờ', 'Đường đốm sắp đi nếu bạn giữ yên hai núm.'],
    ['Núm to', 'Làm hình nghiêng đi, bẹt ra, tròn lại hoặc đứng lên. Mặt núm ghi R₀ hoặc Tần số tuỳ mạch.'],
    ['Núm Biên độ', 'Làm cả hình to ra hoặc thu nhỏ về giữa.'],
    ['Tia vàng', 'Nhặt hết là qua phòng. Phòng sáu tia chia làm hai lượt, xong lượt đầu thì giữ được.'],
    ['Nhiễu đỏ', 'Chạm vào là làm lại phòng ngay. Chạm năm lần trong một phòng thì đốm chạy chậm lại cho dễ hơn.'],
    ['Phép đo', 'Không có nhiễu. Vặn núm to cho hình khớp với lời nhắc rồi chốt. Chốt sai thì vặn tiếp, không mất gì.'],
  ],
  later: [
    ['Đảo kênh (INV)', 'Lật hình trên xuống dưới. Với hình có vòng quay thì đốm cũng đổi chiều chạy.'],
    ['Nhiễu di chuyển', 'Có loại quét ngang, quét dọc, có loại quay như kim đồng hồ, có loại chạy vòng. Chạy cùng chiều, cùng nhịp với nó thì không bao giờ gặp.'],
    ['Van một chiều', 'Chỉ cho đốm đi qua theo chiều mũi tên. Hình đúng mà vẫn bị chặn là đang chạy ngược chiều.'],
    ['Mạch nối tiếp', 'Vặn tần số tới f₀ thì hình bẹp thành vạch ngang. Đi qua f₀ thì đốm đổi chiều chạy.'],
    ['Mạch song song', 'Vặn tần số tới f₀ thì hình dựng thành vạch đứng. Đi qua f₀ cũng đổi chiều chạy.'],
    ['Khớp là thế nào', 'Đo điện trở: vạch nghiêng đúng 45°. Đo tụ hoặc cuộn dây: hình tròn. Tìm f₀: vạch ngang với mạch nối tiếp, vạch đứng với mạch song song.'],
  ],
  hud: { level: 'Đang ở level nào.', room: 'Phòng đang chơi: Làm quen, Then chốt, Làm chủ, rồi Đo.', left: 'Số tia đã nhặt trên số tia của phòng.', hit: 'Tổng số lần chạm nhiễu trong level này.' },
  score: ['Chơi lại thì giữ lần nhiều sao nhất.', 'Qua một level thì mở hai level kế, nên kẹt một chỗ vẫn đi tiếp được.'],
  tips: ['Muốn xoay qua chỗ có nhiễu thì thu nhỏ hình vào giữa trước, xoay xong mới kéo to ra.', 'Nhìn nét mờ chứ đừng nhìn đốm sáng.', 'Lúc đo, chạm nhẹ từng cái thì núm nhích từng chút, giữ lâu thì vặn nhanh dần.'],
};
