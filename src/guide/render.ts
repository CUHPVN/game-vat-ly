import { isTouch, say } from '../shell/words';
import type { Guide } from './types';

export interface GuideOf {
  guide: Guide;
  hud: readonly { key: string; label: string }[];
  altButton?: string;
  /** Dòng cuối phần tính điểm: mốc huy chương hoặc ba sao là những việc gì. */
  goals?: string[];
  /** Tên phần tính điểm. */
  scoring?: string;
  /** Trong game thì thêm dòng Tạm dừng, vì trang chung đã nói một lần cho mọi game. */
  inGame?: boolean;
}
const esc = (s: string): string => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
/** Tên phím trong câu thì đóng khung cho dễ thấy. */
export const kbd = (s: string): string => esc(s).replace(/Space|Enter|Backspace|Esc|[←→↑↓]|(?<![\p{L}\d#&])[A-Z](?!\p{L})|(?<![\p{L}\d#&])\d(?![\p{L}\d;])/gu, '<kbd>$&</kbd>');

/** Hướng dẫn của một game, dùng chung cho bảng trong game và trang Hướng dẫn. */
export function guideHtml(o: GuideOf, h: 'h3' | 'h4' = 'h3'): string {
  const { guide: g } = o;
  const touch = isTouch();
  const t = (s: string): string => esc(say(s, o.altButton));
  const head = (s: string, id = ''): string => `<${h}${id ? ` class="${id}"` : ''}>${s}</${h}>`;
  const pairs = (l: readonly (readonly [string, string])[]): string => `<dl>${l.map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${t(b)}</dd></div>`).join('')}</dl>`;
  const list = (l: readonly string[]): string => `<ul>${l.map((x) => `<li>${t(x)}</li>`).join('')}</ul>`;
  const keys: Guide['keys'] = o.inGame ? [...g.keys, ['Tạm dừng', 'Bấm nút Dừng', 'Esc hoặc P']] : g.keys;
  return `<div class="guide">
    <p class="goal">${t(g.goal)}</p>
    ${head('Điều khiển')}
    <table><thead><tr><th>Việc</th><th>${touch ? 'Trên màn hình' : 'Bằng chuột'}</th>${touch ? '' : '<th>Bằng phím</th>'}</tr></thead>
      <tbody>${keys.map(([a, m, k]) => `<tr><th scope="row">${t(a)}</th><td>${t(m)}</td>${touch ? '' : `<td>${k ? kbd(k) : ''}</td>`}</tr>`).join('')}</tbody></table>
    ${head('Trong game có gì')}${pairs(g.things)}
    ${g.later ? `<details><summary>Những thứ gặp ở level sau (đọc trước là mất phần tự tìm ra)</summary>${pairs(g.later)}</details>` : ''}
    ${head('Các con số ở trên cùng')}${pairs(o.hud.map((c) => [c.label || SIGN[c.key] || c.key, g.hud[c.key] ?? '']))}
    ${head(o.scoring ?? 'Tính điểm')}${list([...(o.goals ?? []), ...g.score])}
    ${head('Mẹo')}${list(g.tips)}
    ${g.long ? `${head('Chế độ dài', 'dai')}${list(g.long)}${g.longHud ? `<p class="sub">Các con số ở trên cùng trong chế độ này</p>${pairs(g.longHud)}` : ''}` : ''}
  </div>`;
}
/** Ô chỉ số chỉ có biểu tượng, không có chữ. */
const SIGN: Record<string, string> = { stars: 'Sao', hour: 'Giờ' };
