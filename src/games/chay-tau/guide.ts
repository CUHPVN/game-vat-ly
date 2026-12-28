import type { Guide } from '../../guide/types';

export const GUIDE: Guide = {
  goal: 'Tuyến chỉ có một đường ray, hai tàu chỉ tránh nhau được ở ga. Sửa lịch trên đồ thị để không tàu nào đâm nhau. Để xảy ra bốn vụ thì hết ván.',
  keys: [
    ['Bắt một tàu chờ thêm ở ga', 'Kéo đường của tàu đó sang phải', 'Đưa con trỏ tới đường bằng ← → ↑ ↓ hoặc W A S D, giữ Space rồi bấm →'],
    ['Bớt thời gian chờ', 'Kéo đường đó sang trái', 'Giữ Space rồi bấm ←'],
  ],
  things: [
    ['Đồ thị', 'Trục đứng là các ga, trục ngang là thời gian tính từ lúc này. Mỗi đường là hành trình sắp tới của một tàu.'],
    ['Độ dốc', 'Đường dốc là tàu nhanh, thoải là tàu chợ, nằm ngang là đang đứng chờ ở ga.'],
    ['Dấu ✕ đỏ', 'Hai tàu sẽ đâm nhau ở đó nếu bạn không làm gì.'],
    ['Dải xanh', 'Là ga. Hai đường cắt nhau trong dải xanh thì không sao, một tàu sẽ rẽ vào đường tránh. Mỗi ga chứa được ba tàu.'],
    ['Bản đồ ray bên trái', 'Tàu thật đang chạy tới đâu.'],
    ['Lên ca', 'Cứ chín chuyến về ga thì tàu chạy dày hơn, và được xin thêm ga tránh, giãn lịch hoặc thêm mạng.'],
  ],
  hud: { hearts: 'Số vụ đâm nhau còn được phép.', arrived: 'Số chuyến đã về ga cuối.', streak: 'Số chuyến liền nhau chờ dưới 4 phút.', score: 'Điểm của ván này.' },
  score: ['Mỗi chuyến về ga được 100 điểm, trừ khoảng 7 điểm cho mỗi phút phải chờ, thấp nhất là 20.', 'Chuỗi đúng giờ liền nhau cộng thêm 5 điểm mỗi chuyến, tối đa 50.'],
  tips: ['Kéo gần đúng thì đường tự bám vào chỗ tránh được nhau, khỏi canh từng chút.', 'Cho tàu chợ chờ thay vì tàu nhanh: tàu nhanh mà chờ thì dễ vướng thêm tàu khác.', 'Sửa dấu ✕ gần nhất trước, vì tàu đã rời ga là không bắt chờ được nữa.'],
  long: [
    'Sa bàn điều độ: giờ đứng yên cho bạn xếp lịch xong mới chạy. Bấm nút Chạy (phím E hoặc Enter) để tàu lăn bánh.',
    'Đâm nhau thì quay lại bàn, lịch cũ còn nguyên. Hụt ba lần thì có gợi ý hiện ra.',
    'Tổng thời gian chờ càng ít càng nhiều sao. Qua một màn thì mở hai màn kế.',
    'Đường tô đậm là tàu tốc hành, không bắt chờ được. Ga xám đang sửa, không tránh nhau ở đó được. Cờ hẹn là giờ phải về tới.',
  ],
  longHud: [['Tổng chờ', 'Tổng số phút các tàu phải đứng chờ.'], ['Ba sao', 'Chờ không quá chừng này thì được ba sao.'], ['Lần chạy', 'Đã cho tàu chạy mấy lần ở bàn này.']],
};
