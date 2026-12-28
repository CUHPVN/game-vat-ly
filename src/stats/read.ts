import type { GameStat, LevelStat, StageStat } from '../net/types';

/** Dưới chừng này người thì chưa kết luận gì về một game. */
export const ENOUGH = 10;
export const rate = (a: number, b: number): number => (b ? a / b : 0);
/** Mức được thích từ 0 tới 100: nửa từ tỉ lệ người chơi lại, nửa từ lượt chấm. Ít người thì bị kéo về giữa để khỏi nhảy lung tung. */
export const love = (g: GameStat): number => Math.round(50 * ((g.again + 2.5) / (g.people + 5)) + 50 * ((g.up + 2.5) / (g.up + g.down + 5)));

export interface Flag { g: string; what: string; why: string }
const pc = (v: number): string => `${Math.round(v * 100)}%`;
const only = (v: number): string => (v ? `Chỉ ${pc(v)} người` : 'Chưa ai');
/** Những chỗ đáng xem lại, xếp game nhiều người chơi lên trước. */
export function flags(games: readonly GameStat[], stages: readonly StageStat[], levels: readonly LevelStat[] = []): Flag[] {
  const out: Flag[] = [];
  for (const g of [...games].sort((a, b) => b.people - a.people)) {
    if (g.people < ENOUGH) continue;
    if (rate(g.quick, g.plays) >= 0.35) out.push({ g: g.g, what: 'Nhiều ván bỏ ngay', why: `${pc(rate(g.quick, g.plays))} số ván thoát trong 25 giây đầu. Có thể luật chưa rõ hoặc vào chậm.` });
    if (rate(g.medals[0], g.people) < 0.25) out.push({ g: g.g, what: 'Có vẻ khó quá', why: `${only(rate(g.medals[0], g.people))} lấy được huy chương đồng.` });
    if (rate(g.medals[2], g.people) > 0.5) out.push({ g: g.g, what: 'Có vẻ dễ quá', why: `${pc(rate(g.medals[2], g.people))} người lấy được huy chương vàng.` });
    if (rate(g.again, g.people) < 0.2) out.push({ g: g.g, what: 'Chơi một lần rồi thôi', why: `${only(rate(g.again, g.people))} chơi ván thứ hai.` });
    if (g.up + g.down >= ENOUGH && rate(g.down, g.up + g.down) > 0.5) out.push({ g: g.g, what: 'Bị chê nhiều hơn khen', why: `${g.down} người chấm Không hợp, ${g.up} người chấm Hay.` });
  }
  // Màn dài mà đông người vào nhưng ít người qua
  for (const s of stages) if (s.people >= ENOUGH && rate(s.won, s.plays) < 0.2) out.push({ g: s.g, what: `Kẹt ở màn ${s.l}`, why: `${s.people} người thử ${s.plays} lần, qua được ${s.won} lần.` });
  // Level nối nhau, nên một level giữ lại nhiều người là mất luôn các level sau
  for (const l of levels) if (l.people >= ENOUGH && rate(l.done, l.people) < 0.6) out.push({ g: l.g, what: `Nhiều người dừng ở level ${l.n}`, why: `${l.people} người vào, ${l.done} người qua được.` });
  return out;
}
export const csv = (rows: (string | number)[][]): string => `\uFEFF${rows.map((r) => r.map((c) => { const s = String(c); return /^[=+@-]/.test(s) && typeof c === 'string' ? `"'${s.replaceAll('"', '""')}"` : /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; }).join(',')).join('\r\n')}`;
