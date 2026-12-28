/** Máy chỉ có màn cảm ứng: không chuột, không bàn phím. */
export const isTouch = (): boolean => typeof matchMedia === 'function' && matchMedia('(hover: none) and (pointer: coarse)').matches;
const on = isTouch();

const RULES: [RegExp, string][] = [
  // Bỏ hẳn phần dành cho bàn phím và chuột phải
  [/ \((?:hoặc (?:giữ |phím |<kbd>)|phím |chuột phải)[^)]*\)/g, ''],
  [/,? hoặc (?:dùng )?phím (?:mũi tên|<kbd>[^<]+<\/kbd>(?: tới <kbd>[^<]+<\/kbd>)?)/g, ''],
  [/ ?Chuột hay <kbd>Space<\/kbd> đều được\./g, ''],
  [/ hoặc <kbd>Space<\/kbd>/g, ''],
  [/ ?(?:Trên bàn phím|Bàn phím|Phím <kbd>←<\/kbd>)[^.]*\./g, ''],
  // Phím tắt nào cũng có nút trên màn hình, nên chỉ sang nút đó
  [/Bấm <kbd>Space<\/kbd> hoặc <kbd>chuột<\/kbd>/g, '<kbd>Chạm</kbd>'],
  [/bấm <kbd>Space<\/kbd> để đóng công tắc/g, 'bấm <kbd>Đóng công tắc</kbd>'],
  [/Bấm <kbd>Space<\/kbd> để đóng mạch/g, 'Xếp xong thì bấm <kbd>Đóng mạch</kbd>'],
  [/<kbd>Z<\/kbd> để lùi, <kbd>H<\/kbd> để xin gợi ý/g, 'bấm <kbd>Lùi lại</kbd>, bí thì bấm <kbd>Gợi ý</kbd>'],
  [/<kbd>E<\/kbd>, <kbd>chuột phải<\/kbd> hoặc nút/g, 'nút'],
  [/<kbd>chuột phải<\/kbd> hoặc kéo/g, '<kbd>kéo</kbd>'],
  [/Phím <kbd>E<\/kbd>(?: hoặc <kbd>chuột phải<\/kbd>)?/g, 'Nút <kbd>@</kbd>'],
  [/phím <kbd>E<\/kbd>/g, 'nút <kbd>@</kbd>'],
  [/([Bb])ấm <kbd>E<\/kbd>/g, '$1ấm nút <kbd>@</kbd>'],
  // Chữ vẽ trong cảnh chơi
  [/^Phím E kết thúc lượt, phím H xem gợi ý$/g, 'Xong thì bấm Kết thúc lượt, bí thì bấm Gợi ý'],
  [/^(?:phím (?:Space|[A-Z])|E \/ chuột phải)$/g, ''],
  [/, phím [A-Z]$/g, ''],
  [/^E: /g, 'Nút '],
  [/Phím E /g, 'Nút @ '],
  // Chuột thành ngón tay. Chỉ đổi đúng các cụm này, vì trong vài game con chuột là con vật
  [/([Rr])ê chuột/g, '$1ê tay'],
  [/Di chuột/g, 'Rê tay'],
  [/Hướng chuột/g, 'Rê tay'],
  [/([Gg])iữ(<\/kbd>)? chuột/g, '$1iữ$2 tay'],
  [/Bấm chuột/g, 'Chạm'],
  [/(?:thả|nhả) chuột(?: ra)?/g, 'nhấc tay'],
  [/(?:Thả|Nhả) chuột(?: ra)?/g, 'Nhấc tay'],
  [/Khoảng cách chuột/g, 'Khoảng cách ngón tay'],
  [/về phía chuột/g, 'về phía ngón tay'],
  [/con trỏ/g, 'ngón tay'],
];

/** Đổi lời hướng dẫn viết cho máy tính thành lời cho màn cảm ứng. `button` là tên nút phụ của game, thay cho phím E. */
export const forTouch = (s: string, button = ''): string => RULES.reduce((t, [a, b]) => t.replace(a, b), s).replaceAll('@', (button || 'Gợi ý').replace(/!$/, ''));

const seen = new Map<string, string>();
/** Câu chữ đúng với thiết bị đang cầm. Cảnh chơi gọi hàm này ở mọi khung hình nên phải nhớ lại kết quả. */
export function say(s: string, button?: string): string {
  if (!on) return s;
  let t = seen.get(s);
  if (t === undefined) {
    if (seen.size > 600) seen.clear();
    seen.set(s, t = forTouch(s, button));
  }
  return t;
}
