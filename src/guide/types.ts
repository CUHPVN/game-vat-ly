/**
 * Hướng dẫn đầy đủ của một game. Màn đầu của game chỉ có ba dòng `how`, phần này là để tra khi cần.
 * Lời viết cho máy tính. Máy cảm ứng thì cột phím ẩn đi và `say()` đổi chuột thành ngón tay.
 */
export interface Guide {
  /** Phải làm gì, và khi nào thì hết ván. */
  goal: string;
  /** [làm gì, bằng chuột hoặc nút trên màn hình, bằng phím]. Không có phím thì bỏ ô cuối. */
  keys: [string, string, string?][];
  /** [tên, nghĩa là gì] của những thứ gặp trong game. */
  things: [string, string][];
  /** Những thứ chỉ gặp ở các level sau. Hiện trong khung gập lại, vì đọc trước là mất phần tự tìm ra. */
  later?: [string, string][];
  /** Ý nghĩa từng ô trên thanh chỉ số, đúng khoá và thứ tự trong registry. */
  hud: Record<string, string>;
  /** Điểm hoặc sao tính thế nào. */
  score: string[];
  tips: string[];
  /** Chế độ dài, nếu có. */
  long?: string[];
  /** [chữ trên ô, nghĩa là gì] của thanh chỉ số trong chế độ dài, đúng thứ tự trong campaign.ts. */
  longHud?: [string, string][];
}
