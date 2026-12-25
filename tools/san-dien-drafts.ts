export interface Draft { name: string; note: string; group: string; C: number[]; U: number[]; d: number; goals?: number; flip?: boolean; fix?: number[]; wires?: [number, number][] }
const A = 'Rót điện';
const B = 'Ai trước ai sau';
const C = 'Ngược cực';
const D = 'Ổ pin và đất';
const E = 'Dây có hạn, hai vạch';
/** Bộ tụ do người đặt, đích do máy dò chọn: mức tròn, tới được đúng d bước, càng ít lối càng tốt. */
export const DRAFTS: Draft[] = [
  { group: A, name: 'Chia đôi', note: 'Hai tụ như nhau, điện chia đều', C: [1, 1], U: [8, 0], d: 1 },
  { group: A, name: 'Thùng to thùng nhỏ', note: 'Tụ to gấp ba thì giữ mức dai hơn', C: [3, 1], U: [8, 0], d: 1 },
  { group: A, name: 'Ba anh em', note: 'Hai lần nối, chọn đúng thứ tự', C: [1, 1, 1], U: [8, 0, 0], d: 2 },
  { group: A, name: 'Bậc thang', note: 'Tụ to đổi mức chậm, tụ nhỏ đổi mức nhanh', C: [1, 2, 1], U: [12, 0, 6], d: 2 },
  { group: A, name: 'Rót ngược', note: 'Có khi phải làm thấp đi rồi mới lên được', C: [2, 1, 1], U: [4, 12, 0], d: 2 },
  { group: A, name: 'Người khổng lồ', note: 'Một tụ rất to đứng giữa', C: [1, 5, 1], U: [12, 0, 6], d: 2 },
  { group: A, name: 'Đi vòng', note: 'Nối thẳng là quá tay', C: [1, 1, 2], U: [12, 4, 0], d: 3 },
  { group: A, name: 'Ba lần chạm', note: 'Ba tụ, ba lần nối, không thừa lần nào', C: [1, 2, 3], U: [12, 0, 2], d: 3 },

  { group: B, name: 'Bốn thùng', note: 'Thêm một tụ là thêm rất nhiều lối', C: [1, 1, 1, 1], U: [12, 0, 0, 4], d: 2 },
  { group: B, name: 'Chuyền tay', note: 'Đưa điện qua người ở giữa', C: [1, 1, 1, 1], U: [12, 0, 0, 0], d: 3 },
  { group: B, name: 'Kẻ phá đám', note: 'Có một tụ không cần đụng tới', C: [2, 1, 3, 1], U: [6, 12, 0, 2], d: 3 },
  { group: B, name: 'Hai nguồn', note: 'Gom hay chia trước?', C: [1, 2, 2, 1], U: [12, 0, 0, 12], d: 3 },
  { group: B, name: 'Từng chút một', note: 'Bốn lần nối, mức xuống dần', C: [1, 1, 1, 2], U: [12, 0, 0, 0], d: 4 },
  { group: B, name: 'Cân bằng lệch', note: 'Mức đích nằm giữa hai mức dễ tới', C: [3, 1, 2, 1], U: [8, 0, 4, 12], d: 3 },
  { group: B, name: 'Tụ tí hon', note: 'Tụ nhỏ như cái thìa: múc từng thìa', C: [4, 1, 4], U: [10, 0, 0], d: 4 },
  { group: B, name: 'Mê cung bốn thùng', note: 'Nghĩ ngược từ vạch đỏ về', C: [1, 2, 3, 4], U: [12, 6, 0, 2], d: 4 },

  { group: C, name: 'Trừ nhau', note: 'Nối ngược cực thì điện tích trừ nhau', C: [1, 1], U: [10, 4], d: 1, flip: true },
  { group: C, name: 'Triệt tiêu', note: 'Trừ cho về không, rồi dùng tụ rỗng', C: [1, 1, 2], U: [8, 8, 6], d: 2, flip: true },
  { group: C, name: 'Lấy to trừ nhỏ', note: 'Tụ to thắng nhưng cũng hụt', C: [3, 1, 1], U: [6, 10, 0], d: 2, flip: true },
  { group: C, name: 'Cộng trước trừ sau', note: 'Đổi thứ tự là ra số khác', C: [1, 2, 1], U: [12, 6, 4], d: 3, flip: true },
  { group: C, name: 'Hạ nhiệt', note: 'Phải xuống thật thấp mà không có tụ rỗng', C: [2, 1, 1], U: [10, 8, 6], d: 3, flip: true },
  { group: C, name: 'Bốn dấu', note: 'Bốn tụ, cộng hay trừ tuỳ bạn', C: [1, 1, 2, 2], U: [12, 8, 4, 0], d: 3, flip: true },
  { group: C, name: 'Vừa đủ', note: 'Lệch nửa vôn cũng không xong', C: [1, 3, 2], U: [12, 4, 7], d: 3, flip: true },
  { group: C, name: 'Đảo chiều cuối', note: 'Bốn lần nối, ít nhất một lần ngược', C: [1, 2, 1, 3], U: [12, 0, 8, 4], d: 4, flip: true },

  { group: D, name: 'Ổ pin', note: 'Ổ pin không bao giờ cạn. Nối vào là lên đúng mức nó', C: [1, 1, 1], U: [0, 12, 0], d: 2, fix: [1] },
  { group: D, name: 'Nạp hai lần', note: 'Rót xong lại về ổ pin nạp tiếp', C: [1, 1, 1], U: [12, 0, 0], d: 4, fix: [0] },
  { group: D, name: 'Xuống đất', note: 'Đất rút sạch điện của tụ', C: [1, 1, 1, 1], U: [0, 12, 8, 4], d: 3, fix: [0] },
  { group: D, name: 'Múc từng thìa', note: 'Tụ nhỏ chở điện từ ổ pin sang tụ to', C: [1, 1, 2], U: [9, 0, 0], d: 4, fix: [0] },
  { group: D, name: 'Pin với đất', note: 'Lên được, xuống được, chỉ còn chọn lúc', C: [1, 1, 1, 1], U: [12, 0, 0, 0], d: 4, fix: [0, 3] },
  { group: D, name: 'Hai ổ pin', note: 'Mười hai vôn và ba vôn', C: [1, 2, 1, 1], U: [12, 0, 0, 3], d: 3, fix: [0, 3] },
  { group: D, name: 'Bơm ngược dốc', note: 'Đích cao hơn mức chia đôi', C: [1, 1, 2], U: [12, 0, 0], d: 6, fix: [0] },
  { group: D, name: 'Đo cho khéo', note: 'Chỉ có pin, đất và hai cái tụ', C: [1, 1, 2, 1], U: [12, 0, 0, 0], d: 5, fix: [0, 3] },

  { group: E, name: 'Hàng dọc', note: 'Chỉ nối được hai tụ đứng cạnh nhau', C: [1, 1, 1], U: [12, 0, 0], d: 3, wires: [[0, 1], [1, 2]] },
  { group: E, name: 'Hai vạch', note: 'Cả hai vạch đỏ phải đúng cùng lúc', C: [1, 1, 2], U: [12, 0, 0], d: 2, goals: 2 },
  { group: E, name: 'Ngã ba', note: 'Mọi thứ phải đi qua tụ ở giữa', C: [1, 2, 1, 1], U: [12, 0, 0, 6], d: 3, wires: [[0, 1], [1, 2], [1, 3]] },
  { group: E, name: 'Dây chuyền', note: 'Ổ pin ở đầu, vạch đỏ ở cuối', C: [1, 1, 1, 1], U: [12, 0, 0, 0], d: 5, fix: [0], wires: [[0, 1], [1, 2], [2, 3]] },
  { group: E, name: 'Song sinh', note: 'Hai tụ, hai mức khác nhau, đúng một lúc', C: [1, 2, 3], U: [12, 6, 0], d: 3, goals: 2 },
  { group: E, name: 'Vòng tròn', note: 'Bốn tụ thành vòng, không có đường chéo', C: [1, 2, 1, 2], U: [12, 0, 6, 0], d: 4, wires: [[0, 1], [1, 2], [2, 3], [0, 3]] },
  { group: E, name: 'Hai vạch ngược cực', note: 'Trừ đúng chỗ thì cả hai cùng đúng', C: [1, 1, 2, 1], U: [12, 8, 4, 0], d: 3, goals: 2, flip: true },
  { group: E, name: 'Nhà máy điện nhỏ', note: 'Pin, đất, dây có hạn và hai vạch', C: [1, 1, 2, 1, 1], U: [12, 0, 0, 0, 0], d: 5, goals: 2, fix: [0, 4], wires: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]] },
];
