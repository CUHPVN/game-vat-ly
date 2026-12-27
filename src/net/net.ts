import type { SafeStorage } from '../core/storage';
import { ANIMALS, GROUP, isNick, type Nick, TRAITS } from './names';
import { FIELDS } from './told';
import type { BoardReply, Sent } from './types';

/** Địa chỉ máy chủ. Để trống thì trang không gửi gì, không hỏi gì, và không hiện bảng xếp hạng. */
const SERVER = 'https://rlc-so-lieu.rlc-so-lieu.workers.dev';
/** Máy chủ chỉ nhận từ trang thật, nên bản tải về máy coi như không có máy chủ. */
const SITE = 'cuhpvn.github.io';
/** Khi thử trên máy có thể trỏ sang máy chủ đang chạy cùng máy. Địa chỉ khác thì bỏ qua. */
export const server = (search = location.search): string => {
  const alt = new URLSearchParams(search).get('server') ?? '';
  return /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(alt) ? alt : location.hostname === SITE ? SERVER : '';
};
export const online = (): boolean => server() !== '';

export interface Me { id: string; n: Nick; grp: string }
type Say = 'yes' | 'no' | '';
const ASKED = 'rlc_dong-y';
const WHO = 'rlc_toi';
const BOX = 'rlc_cho-gui';

/** Người chơi đã trả lời câu hỏi gửi số liệu chưa. Chưa trả lời thì coi như không. Đồng ý với bản kể thiếu mục thì cũng là chưa. */
export const consent = (st: SafeStorage): Say => {
  const v = st.getItem(ASKED) ?? '';
  if (v === 'no') return 'no';
  const heard = v.startsWith('yes:') ? v.slice(4).split(',') : [];
  return FIELDS.every((f) => heard.includes(f)) ? 'yes' : '';
};
/** Từng đồng ý, nhưng bản kể lúc đó thiếu mục: phải hỏi lại, và ngừng gửi cho tới khi có câu trả lời. */
export const lapsed = (st: SafeStorage): boolean => (st.getItem(ASKED) ?? '').startsWith('yes') && consent(st) !== 'yes';
const pick = (n: number): number => crypto.getRandomValues(new Uint32Array(1))[0] % n;
export const newNick = (): Nick => [pick(ANIMALS.length), pick(TRAITS.length), 1 + pick(99)];
export const newGroup = (): string => Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[pick(31)]).join('');

export function me(st: SafeStorage): Me | null {
  if (consent(st) !== 'yes') return null;
  const m = st.getJson<Partial<Me> | null>(WHO, null);
  if (m && /^[0-9a-f]{32}$/.test(m.id ?? '') && isNick(m.n)) return { id: m.id as string, n: m.n, grp: GROUP.test(m.grp ?? '') ? (m.grp as string) : '' };
  const fresh: Me = { id: [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''), n: newNick(), grp: '' };
  st.setJson(WHO, fresh);
  return fresh;
}
export const edit = (st: SafeStorage, change: Partial<Pick<Me, 'n' | 'grp'>>): Me | null => { const m = me(st); if (m) st.setJson(WHO, { ...m, ...change }); return me(st); };
export const agree = (st: SafeStorage): Me => { st.setItem(ASKED, `yes:${FIELDS.join()}`); return me(st) as Me; };
export const refuse = (st: SafeStorage): void => { st.setItem(ASKED, 'no'); st.removeItem(BOX); };

interface Box { plays: Sent[]; votes: Record<string, 1 | -1 | 0> }
const box = (st: SafeStorage): Box => { const b = st.getJson<Partial<Box> | null>(BOX, null); return { plays: Array.isArray(b?.plays) ? b.plays : [], votes: b?.votes ?? {} }; };

export class Refused extends Error { constructor(readonly status: number) { super(`máy chủ trả lời ${status}`); } }
export async function post<T>(path: string, body: object, keep = false): Promise<T> {
  // text/plain để trình duyệt khỏi phải hỏi trước một lượt nữa
  const res = await fetch(server() + path, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain' }, keepalive: keep, credentials: 'omit', referrerPolicy: 'no-referrer', signal: keep ? undefined : AbortSignal.timeout(8000) });
  if (!res.ok) throw new Refused(res.status);
  return (await res.json()) as T;
}

/** Cất vào hộp chờ. Mất mạng thì để đó, lần sau gửi tiếp. */
export function drop(st: SafeStorage, play: Sent | null, vote?: [string, 1 | -1 | 0]): void {
  if (!online() || consent(st) !== 'yes') return;
  const b = box(st);
  if (play) b.plays = [...b.plays.filter((p) => p.at !== play.at), play].slice(-50);
  if (vote) b.votes[vote[0]] = vote[1];
  st.setJson(BOX, b);
}
/** Gửi hết hộp chờ. Trả về true nếu máy chủ đã nhận. */
export async function flush(st: SafeStorage, keep = false): Promise<boolean> {
  const m = me(st);
  const b = box(st);
  if (!m || !online() || (!b.plays.length && !Object.keys(b.votes).length)) return !!m;
  try {
    await post('/play', { ...m, ...b }, keep);
  } catch (e) {
    // Máy chủ chê nội dung thì gửi lại cũng vậy, bỏ đi. Mất mạng hay quá tải thì giữ lại
    if (!(e instanceof Refused) || e.status !== 400) return false;
  }
  // Trong lúc gửi có thể đã có lượt mới, nên chỉ bỏ đúng những gì vừa gửi
  const sent = new Map(b.plays.map((p) => [p.at, JSON.stringify(p)]));
  const left = box(st);
  left.plays = left.plays.filter((p) => sent.get(p.at) !== JSON.stringify(p));
  for (const [g, v] of Object.entries(b.votes)) if (left.votes[g] === v) delete left.votes[g];
  if (left.plays.length || Object.keys(left.votes).length) st.setJson(BOX, left); else st.removeItem(BOX);
  return true;
}
export const board = (st: SafeStorage, day: string, grp = ''): Promise<BoardReply> => post<BoardReply>('/board', { id: me(st)?.id, day, grp });
/** Mã đã dùng để gửi trước đây, còn giữ cả khi đang tắt, để lúc nào cũng xoá được số liệu cũ. */
const oldId = (st: SafeStorage): string => { const id = st.getJson<Partial<Me> | null>(WHO, null)?.id ?? ''; return /^[0-9a-f]{32}$/.test(id) ? id : ''; };
export const hasSent = (st: SafeStorage): boolean => oldId(st) !== '';
/** Xoá mọi thứ đã gửi, rồi quên luôn mã của người này. Xoá không được thì báo lỗi, không coi như xong. */
export async function forget(st: SafeStorage): Promise<void> {
  const id = oldId(st);
  if (id) await post('/forget', { id });
  refuse(st);
  st.removeItem(WHO);
}
