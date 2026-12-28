import type { PlayBody, Sent } from './types';

/**
 * Lời kể đúng những gì được gửi đi. Bảng này buộc theo kiểu dữ liệu: thêm một thứ vào Sent hay PlayBody
 * mà quên kể ra đây thì không dịch được, nên lời xin phép không bao giờ nói thiếu.
 */
const PLAY: Record<keyof Sent, string> = {
  g: 'game', l: 'màn hoặc level', at: 'lúc chơi', s: 'chơi bao lâu', e: 'xong hay bỏ dở', p: 'điểm', st: 'sao', d: 'có phải ván hôm nay', src: 'có vào từ gợi ý',
};
const BODY: Record<Exclude<keyof PlayBody, 'plays'>, string> = {
  votes: 'lượt chấm Hay hay Không hợp', n: 'biệt danh máy bốc cho', grp: 'mã nhóm', id: 'một mã ngẫu nhiên để gộp các ván của cùng một người',
};
/** Tên các mục được gửi. Lời đồng ý lưu đúng danh sách này, nên thêm mục mới là người đã đồng ý được hỏi lại. */
export const FIELDS = [...Object.keys(PLAY), ...Object.keys(BODY)];
export const SENT = [...Object.values(PLAY), ...Object.values(BODY)];
export const KEPT = 'tên thật, email, trường lớp, vị trí';
export const KIDS = 'Bạn còn nhỏ thì hỏi bố mẹ hoặc thầy cô trước nhé.';
