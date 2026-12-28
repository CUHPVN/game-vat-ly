import '../history/history.css';
import './stats.css';
import { BIG_LIST } from '../big/list';
import { LEVELS as BA_GIONG } from '../big/ba-giong/levels';
import { LEVELS as VET_SANG } from '../big/vet-sang/levels';
import { SafeStorage } from '../core/storage';
import { span } from '../games/history';
import { GAMES } from '../games/registry';
import { LONG } from '../longmode/long';
import { online, post, Refused } from '../net/net';
import type { GameStat, LevelStat, StatsReply } from '../net/types';
import { bar } from '../shell/bar';
import { csv, ENOUGH, flags, love, rate } from './read';

/** Không bắt đầu bằng rlc_ để khoá không lọt vào tệp lưu tiến trình. */
const KEY = 'so_lieu_khoa';
const app = document.getElementById('app') as HTMLElement;
const esc = (s: string): string => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
const vn = (n: number, d = 0): string => n.toLocaleString('vi-VN', { maximumFractionDigits: d });
const NAMES: Record<string, readonly { name: string }[]> = { 'ba-giong': BA_GIONG, 'vet-sang': VET_SANG };
const nameOf = (g: string): string => GAMES[g]?.title ?? BIG_LIST.find((b) => b.slug === g)?.title ?? '';
const pc = (a: number, b: number): string => (b ? `${Math.round((100 * a) / b)}%` : '');
let key = '';
try { key = localStorage.getItem(KEY) ?? ''; } catch { /* chặn lưu trữ */ }
let days = 30;
let data: StatsReply | null = null;
let trouble = '';

type Col = { id: string; name: string; tip: string; v: (g: GameStat) => number; show: (g: GameStat) => string };
const COLS: Col[] = [
  { id: 'love', name: 'Được thích', tip: 'Từ 0 tới 100: nửa từ tỉ lệ người chơi lại, nửa từ lượt chấm. Ít người thì kéo về giữa.', v: love, show: (g) => `<span class="meter"><i style="width:${love(g)}%"></i></span>${love(g)}` },
  { id: 'people', name: 'Người', tip: 'Số người đã chơi ván thường', v: (g) => g.people, show: (g) => vn(g.people) },
  { id: 'per', name: 'Ván mỗi người', tip: 'Trung bình', v: (g) => rate(g.plays, g.people), show: (g) => vn(rate(g.plays, g.people), 1) },
  { id: 'again', name: 'Chơi lại', tip: 'Người chơi từ hai ván trở lên', v: (g) => rate(g.again, g.people), show: (g) => pc(g.again, g.people) },
  { id: 'quick', name: 'Bỏ sớm', tip: 'Ván thoát trong 25 giây đầu', v: (g) => rate(g.quick, g.plays), show: (g) => pc(g.quick, g.plays) },
  { id: 'mid', name: 'Một ván', tip: 'Nửa số ván dài hơn mức này, nửa ngắn hơn', v: (g) => g.mid, show: (g) => (g.plays ? span(g.mid) : '') },
  { id: 'm1', name: 'Có đồng', tip: 'Người đạt ít nhất huy chương đồng', v: (g) => rate(g.medals[0], g.people), show: (g) => pc(g.medals[0], g.people) },
  { id: 'm3', name: 'Có vàng', tip: 'Người đạt huy chương vàng', v: (g) => rate(g.medals[2], g.people), show: (g) => pc(g.medals[2], g.people) },
  { id: 'vote', name: 'Hay / Không hợp', tip: 'Lượt chấm từ trước tới nay', v: (g) => g.up - g.down, show: (g) => (g.up + g.down ? `${g.up} / ${g.down}` : '') },
];
let sort = 'love';
let down = true;

const dayName = (d: number): string => new Date(d * 86_400_000).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
/** Cột số người mỗi ngày. Ngày không ai chơi vẫn có chỗ trống. */
const chart = (r: StatsReply): string => {
  const end = Math.floor((r.at + 7 * 3_600_000) / 86_400_000);
  const map = new Map(r.perDay.map((d) => [d.day, d]));
  const list = Array.from({ length: r.days }, (_, i) => map.get(end - r.days + 1 + i) ?? { day: end - r.days + 1 + i, people: 0, plays: 0 });
  const top = Math.max(4, ...list.map((d) => d.people));
  const step = Math.ceil(r.days / 8);
  return `<figure><figcaption>Số người chơi mỗi ngày, cao nhất ${Math.max(...list.map((d) => d.people))}</figcaption><div class="cols" style="--n:${list.length}">${list.map((d, i) => `<div class="col" tabindex="0" aria-label="${dayName(d.day)}: ${d.people} người, ${d.plays} ván"><span class="tip"><b>${d.people} người</b>${d.plays} ván, ${dayName(d.day)}</span><i style="height:${(d.people / top) * 100}%"></i>${i % step === 0 ? `<small>${dayName(d.day)}</small>` : ''}</div>`).join('')}</div></figure>`;
};
const stages = (r: StatsReply): string => {
  const by = new Map<string, StatsReply['stages']>();
  for (const s of r.stages) if (GAMES[s.g]) by.set(s.g, [...(by.get(s.g) ?? []), s]);
  if (!by.size) return '<p>Chưa ai chơi chế độ dài.</p>';
  return [...by].map(([g, list]) => {
    const top = Math.max(...list.map((s) => s.people));
    return `<details><summary>${GAMES[g].title}: ${esc(LONG[g]?.title ?? '')} <span>${top} người, ${list.length} màn đã có người vào</span></summary><ul class="bars stages">${list.map((s) => `<li><b>${esc(s.l)}</b><span class="bar"><i style="width:${(s.people / top) * 100}%"></i></span><span>${s.people} người, qua ${pc(s.won, s.plays)}</span></li>`).join('')}</ul></details>`;
  }).join('');
};
/** Từng level của hai game nhiều level, theo đúng thứ tự để thấy người chơi rơi rụng ở đâu. */
const levels = (list: LevelStat[]): string => BIG_LIST.map((b) => {
  const mine = list.filter((l) => l.g === b.slug);
  if (!mine.length) return `<h3><a href="./${b.slug}.html">${b.title}</a></h3><p>Chưa ai chơi.</p>`;
  const top = Math.max(...mine.map((l) => l.people));
  const far = mine[mine.length - 1].n;
  // Level bị bỏ qua vẫn có dòng, để nhìn liền mạch
  const rows = Array.from({ length: far }, (_, i): LevelStat => mine.find((l) => l.n === i + 1) ?? { g: b.slug, n: i + 1, people: 0, plays: 0, done: 0, mid: 0, stars: 0 });
  return `<h3><a href="./${b.slug}.html">${b.title}</a></h3><div class="scroll"><table class="wide lv"><thead><tr><th>Level</th><th>Người vào</th><th title="Số người đã qua được level này, trên số người vào">Qua được</th><th title="Người vào mà chưa qua được">Bỏ dở</th><th title="Tính cả lượt chơi lại">Lượt mỗi người</th><th title="Nửa số lượt qua dài hơn mức này, nửa ngắn hơn">Một lượt qua</th><th title="Sao cao nhất của từng người, lấy trung bình">Sao</th></tr></thead>
    <tbody>${rows.map((l) => `<tr class="${l.people < ENOUGH ? 'few' : ''}"><td>${l.n}. ${esc(NAMES[b.slug]?.[l.n - 1]?.name ?? '')}</td><td><span class="meter"><i style="width:${(l.people / top) * 100}%"></i></span>${vn(l.people)}</td><td>${pc(l.done, l.people)}</td><td>${l.people ? vn(l.people - l.done) : ''}</td><td>${l.people ? vn(rate(l.plays, l.people), 1) : ''}</td><td>${l.done ? span(l.mid) : ''}</td><td>${l.done ? vn(l.stars, 1) : ''}</td></tr>`).join('')}</tbody></table></div>${far < b.levels ? `<p class="het">Chưa ai vào từ level ${far + 1} trở đi.</p>` : ''}`;
}).join('');
const table = (r: StatsReply): string => {
  const col = COLS.find((c) => c.id === sort) ?? COLS[0];
  // Game ít người luôn nằm dưới, vì số của nó chưa nói lên gì
  const list = r.games.filter((g) => GAMES[g.g]).sort((a, b) => Number(b.people >= ENOUGH) - Number(a.people >= ENOUGH) || (down ? 1 : -1) * (col.v(b) - col.v(a)) || b.people - a.people);
  return `<div class="scroll"><table class="wide"><thead><tr><th>Game</th>${COLS.map((c) => `<th aria-sort="${c.id === sort ? (down ? 'descending' : 'ascending') : 'none'}"><button type="button" data-c="${c.id}" title="${c.tip}">${c.name}${c.id === sort ? (down ? ' ↓' : ' ↑') : ''}</button></th>`).join('')}</tr></thead>
    <tbody>${list.map((g) => `<tr class="${g.people < ENOUGH ? 'few' : ''}"><td><a href="./${g.g}.html">${GAMES[g.g].title}</a></td>${COLS.map((c) => `<td>${c.show(g)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
};

function draw(): void {
  if (!online()) { app.innerHTML = '<header><h1>Số liệu</h1></header><p class="empty">Máy chủ số liệu chưa mở.</p>'; return; }
  if (!key || !data) {
    app.innerHTML = `<header><h1>Số liệu</h1><p class="lead">Trang này chỉ dành cho người làm game. Nhập khoá bạn đã đặt cho máy chủ.</p></header>
      <form class="acts" id="in"><input type="password" id="key" autocomplete="current-password" aria-label="Khoá" /><button class="btn">Xem</button></form><p class="say" role="status" ${trouble ? '' : 'hidden'}>${trouble}</p>`;
    return;
  }
  const r = data;
  const lv = r.levels ?? [];
  const list = flags(r.games, r.stages, lv);
  app.innerHTML = `<header><h1>Số liệu</h1><p class="lead">Chỉ tính những người đã đồng ý gửi. Cập nhật lúc ${new Date(r.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}.</p></header>
    <div class="tabs"><div class="chon" role="group" aria-label="Khoảng thời gian">${[7, 30, 90].map((d) => `<button type="button" data-d="${d}" aria-pressed="${d === days}">${d} ngày</button>`).join('')}</div></div>
    <dl class="sum"><div><dt>Người chơi</dt><dd>${vn(r.people)}</dd></div><div><dt>Lượt chơi</dt><dd>${vn(r.plays)}</dd></div><div><dt>Tổng thời gian</dt><dd>${span(r.secs)}</dd></div><div><dt>Quay lại ngày khác</dt><dd>${pc(r.back, r.people) || '0%'}</dd></div><div><dt>Lên bảng xếp hạng</dt><dd>${vn(r.ranked)}</dd></div></dl>
    ${r.people < 30 ? `<p class="say">Mới có ${r.people} người. Từ khoảng 30 người trở lên thì các tỉ lệ dưới đây mới đáng tin.</p>` : ''}
    ${chart(r)}
    <h2>Chỗ nên xem lại</h2>${list.length ? `<ul class="flags">${list.slice(0, 12).map((f) => `<li><b>${nameOf(f.g)}: ${esc(f.what)}</b><span>${esc(f.why)}</span></li>`).join('')}</ul>` : `<p>Chưa thấy gì đáng lo. Mục này chỉ xét game và level có từ ${ENOUGH} người chơi.</p>`}
    <h2>Từng game</h2><p>Bấm tên cột để xếp lại. Game chưa đủ ${ENOUGH} người thì in mờ và nằm dưới. Chỉ tính ván thường.</p>${r.games.length ? table(r) : '<p>Chưa có ván nào.</p>'}
    <h2>Chế độ dài: người chơi dừng ở đâu</h2><p>Thanh dài là đông người vào màn đó. Chỗ thanh ngắn lại đột ngột là chỗ nhiều người bỏ.</p>${stages(r)}
    <h2>Hai game nhiều level</h2><p>Bỏ dở là người đã vào mà chưa qua được level đó. Level chưa đủ ${ENOUGH} người thì in mờ.</p>${levels(lv)}
    <h2>Lấy số liệu ra</h2><p class="acts"><button type="button" class="btn" id="csv">Tải bảng tính CSV</button><button type="button" class="btn alt" id="out">Thoát</button></p>`;
}
async function load(): Promise<void> {
  if (!key || !online()) { draw(); return; }
  try { data = await post<StatsReply>('/stats', { key, days }); trouble = ''; try { localStorage.setItem(KEY, key); } catch { /* chặn lưu trữ */ } } catch (e) {
    data = null;
    trouble = e instanceof Refused ? (e.status === 403 ? 'Khoá không đúng.' : e.status === 503 ? 'Máy chủ chưa đặt khoá.' : 'Máy chủ đang bận, thử lại sau.') : 'Chưa nối được máy chủ.';
    if (e instanceof Refused && e.status === 403) { key = ''; try { localStorage.removeItem(KEY); } catch { /* chặn lưu trữ */ } }
  }
  draw();
}
app.addEventListener('submit', (e) => { e.preventDefault(); key = (document.getElementById('key') as HTMLInputElement).value.trim(); void load(); });
app.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b) return;
  if (b.dataset.d) { days = Number(b.dataset.d); void load(); }
  else if (b.dataset.c) { if (sort === b.dataset.c) down = !down; else { sort = b.dataset.c; down = true; } const x = app.querySelector('.scroll')?.scrollLeft ?? 0; const y = scrollY; draw(); scrollTo(0, y); const s = app.querySelector('.scroll'); if (s) s.scrollLeft = x; app.querySelector<HTMLElement>(`[data-c="${sort}"]`)?.focus({ preventScroll: true }); }
  else if (b.id === 'out') { key = ''; data = null; try { localStorage.removeItem(KEY); } catch { /* chặn lưu trữ */ } draw(); }
  else if (b.id === 'csv' && data) {
    const rows = [['Game', 'Được thích', 'Người', 'Ván', 'Người chơi lại', 'Ván bỏ sớm', 'Giây một ván (trung vị)', 'Tổng giây', 'Có đồng', 'Có bạc', 'Có vàng', 'Hay', 'Không hợp', 'Ván từ gợi ý'], ...data.games.map((g) => [GAMES[g.g]?.title ?? g.g, love(g), g.people, g.plays, g.again, g.quick, g.mid, g.secs, ...g.medals, g.up, g.down, g.tips]), [], ['Chế độ dài', 'Màn', 'Người', 'Lượt', 'Lượt qua'], ...data.stages.map((s) => [GAMES[s.g]?.title ?? s.g, s.l, s.people, s.plays, s.won]), [], ['Game nhiều level', 'Level', 'Tên level', 'Người', 'Lượt', 'Người qua được', 'Giây một lượt qua (trung vị)', 'Sao trung bình'], ...(data.levels ?? []).map((l) => [nameOf(l.g), l.n, NAMES[l.g]?.[l.n - 1]?.name ?? '', l.people, l.plays, l.done, l.mid, Math.round(l.stars * 100) / 100])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv(rows)], { type: 'text/csv' }));
    a.download = `so-lieu-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
});
void load();
bar(new SafeStorage());
