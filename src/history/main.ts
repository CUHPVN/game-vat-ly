import './history.css';
import { BIG_LIST, levelsOf } from '../big/list';
import { SafeStorage } from '../core/storage';
import { ago, bigSave, brief, daysAgo, pack, type Play, readBook, span, unpack, vote, wipe } from '../games/history';
import { PROFILES, SEGMENTS, type Segment } from '../games/profiles';
import { dayOf, MEDAL_NAMES, medalAt } from '../games/progress';
import { played, tasteOf } from '../games/recommend';
import { GAME_LIST, GAMES } from '../games/registry';
import { LONG } from '../longmode/long';
import { nick } from '../net/names';
import { agree, consent, drop, flush, forget, hasSent, lapsed, me, online, refuse } from '../net/net';
import { KEPT, KIDS, SENT } from '../net/told';
import { bar, PAGES } from '../shell/bar';

const storage = new SafeStorage();
const esc = (s: string): string => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
const vn = (n: number): string => n.toLocaleString('vi-VN');
const app = document.getElementById('app') as HTMLElement;
app.className = 'hep';
let say = '';

/** Gộp các lượt cùng game trong một ngày thành một dòng. */
interface Line { g: string; long: boolean; n: number; s: number; p: number; st: number; l: string; cut: number; /** Level đã chơi: qua hay chưa, chỉ có ở game nhiều level. */ won: number[]; tried: number[] }
const big = (g: string): (typeof BIG_LIST)[number] | undefined => BIG_LIST.find((b) => b.slug === g);
function lines(plays: Play[]): Line[] {
  const m = new Map<string, Line>();
  for (const p of [...plays].reverse()) {
    if (!GAMES[p.g] && !big(p.g)) continue;
    const long = !!p.l && !big(p.g);
    const k = `${p.g}${long ? '+' : ''}`;
    const x = m.get(k) ?? { g: p.g, long, n: 0, s: 0, p: 0, st: 0, l: p.l ?? '', cut: 0, won: [], tried: [] };
    if (big(p.g)) (p.st ? x.won : x.tried).push(Number(p.l));
    x.n += 1; x.s += p.s; x.p = Math.max(x.p, p.p); x.st += p.st ?? 0; x.cut += p.e ? 0 : 1;
    m.set(k, x);
  }
  return [...m.values()];
}
const medal = (slug: string, score: number): string => { const m = medalAt(slug, score); return m ? `<i class="m${m - 1}">${MEDAL_NAMES[m - 1]}</i>` : ''; };
const link = (x: { g: string; long?: boolean }): string => `<a href="./${x.g}.html${x.long ? '#dai' : ''}">${(big(x.g) ?? GAMES[x.g]).title}</a>`;
const line = (x: Line): string => {
  const g = GAMES[x.g];
  const stuck = x.tried.filter((n) => !x.won.includes(n));
  const what = big(x.g) ? [x.won.length ? `Qua level ${brief(x.won)}` : '', stuck.length ? `${x.won.length ? 'chưa' : 'Chưa'} qua level ${brief(stuck)}` : ''].filter(Boolean).join(', ') : x.long ? `${LONG[x.g]?.title ?? 'Chế độ dài'}, gần nhất: ${esc(x.l)}` : x.p ? `Cao nhất ${vn(x.p)} ${g.scoreUnit ?? 'điểm'} ${medal(x.g, x.p)}` : '';
  return `<li style="--c:${g?.theme.accent ?? '#ffd24a'}"><b>${link(x)}</b><span>${what}</span><span class="n">${x.n} ván${x.cut ? `, bỏ dở ${x.cut}` : ''}</span><span class="n">${span(x.s)}</span></li>`;
};

/** Nói rõ gửi gì, giữ bao lâu, và cho bật tắt, xoá. */
const privacy = (): string => {
  const m = me(storage);
  return `<h2 id="so-lieu">Số liệu ẩn danh</h2><p>${m ? `Đang <b>bật</b>. Tên trên bảng xếp hạng của bạn là ${nick(m.n)}.` : lapsed(storage) ? 'Đang <b>tạm ngừng</b>, vì lần trước trang kể thiếu vài thứ được gửi. Đọc danh sách đầy đủ dưới đây, đồng ý thì bấm Bật.' : 'Đang <b>tắt</b>, không có gì được gửi đi.'} Bật hay tắt thì mọi game vẫn chơi như nhau.</p>
    <ul class="plain"><li><b>Bật thì gửi:</b> ${SENT.join(', ')}.</li>
    <li><b>Không bao giờ gửi:</b> ${KEPT}, và những ván chơi trước khi bật (trừ ván vừa chơi, khi trang hỏi ngay sau ván đó).</li>
    <li><b>Để làm gì:</b> biết game nào được thích, chỗ nào nhiều người bỏ, và xếp hạng ba game mỗi ngày. Không quảng cáo, không bán.</li>
    <li><b>Giữ bao lâu:</b> lượt chơi 180 ngày, điểm xếp hạng 60 ngày, biệt danh và lượt chấm 180 ngày từ lần chơi cuối, rồi tự xoá. Máy chủ đặt ở Cloudflare. Như mọi trang web, Cloudflare thấy địa chỉ mạng lúc nhận, nhưng địa chỉ đó không được ghi vào số liệu.</li>
    <li>${KIDS}</li></ul>
    <p class="acts">${m ? '<button type="button" class="btn alt" id="off">Tắt gửi</button><button type="button" class="btn alt" id="forget">Tắt và xoá số liệu đã gửi</button>' : `<button type="button" class="btn alt" id="on">Bật gửi số liệu ẩn danh</button>${lapsed(storage) ? '<button type="button" class="btn alt" id="off">Không gửi nữa</button>' : ''}${hasSent(storage) ? '<button type="button" class="btn alt" id="forget">Xoá số liệu đã gửi</button>' : ''}`}</p>`;
};

function draw(): void {
  const t = tasteOf(storage);
  const { plays, by } = t.book;
  const slugs = GAME_LIST.map((g) => g.slug).filter((s) => played(t, s) || by[s]?.v);
  const bigs = BIG_LIST.map((g) => ({ ...g, q: by[g.slug], save: bigSave(storage, g.slug) })).filter((g) => g.q?.n || g.save.done);
  const tried = slugs.length + bigs.length;
  const secs = Object.values(by).reduce((a, s) => a + s.s, 0);
  const runs = Object.values(by).reduce((a, s) => a + s.n, 0);
  const medals = GAME_LIST.filter((g) => medalAt(g.slug, t.best[g.slug] ?? 0)).length;
  const days = new Map<string, Play[]>();
  for (const p of plays) { const d = dayOf(new Date(p.at)); days.set(d, [...(days.get(d) ?? []), p]); }
  const segs = (Object.keys(SEGMENTS) as Segment[]).map((k) => ({ k, s: GAME_LIST.filter((g) => PROFILES[g.slug].seg === k).reduce((a, g) => a + (by[g.slug]?.s ?? 0), 0) + bigs.filter((g) => g.seg === k).reduce((a, g) => a + (g.q?.s ?? 0), 0) })).sort((a, b) => b.s - a.s);
  const top = Math.max(1, segs[0].s);
  const order = [...slugs].sort((a, b) => (by[b]?.last ?? 0) - (by[a]?.last ?? 0));

  app.innerHTML = `<header><h1>${PAGES['lich-su']}</h1>
    <p class="lead">Lịch sử được cất trong trình duyệt này. ${!online() ? 'Không có gì được gửi đi.' : `<a href="#so-lieu">Số liệu ẩn danh</a> đang ${consent(storage) === 'yes' ? 'bật' : lapsed(storage) ? 'tạm ngừng, chờ bạn trả lời' : 'tắt'}.`}</p></header>
    ${say ? `<p class="say" role="status">${esc(say)}</p>` : ''}
    ${tried ? `<dl class="sum"><div><dt>Đã chơi</dt><dd>${span(secs)}</dd></div><div><dt>Số ván</dt><dd>${vn(runs)}</dd></div><div><dt>Game đã thử</dt><dd>${tried}/${GAME_LIST.length + BIG_LIST.length}</dd></div><div><dt>Game có huy chương</dt><dd>${medals}</dd></div></dl>`
    : `<p class="empty">Chưa có ván nào. Chơi thử một game rồi quay lại đây.</p><p><a class="btn" href="./index.html">Tất cả game</a></p>`}
    ${secs ? `<h2>Bạn hay chơi kiểu nào</h2><ul class="bars">${segs.map((q) => `<li><b>${SEGMENTS[q.k].name}</b><span class="bar"><i style="width:${(q.s / top) * 100}%"></i></span><span>${q.s ? span(q.s) : 'chưa chơi'}</span></li>`).join('')}</ul>` : ''}
    ${days.size ? `<h2>Theo ngày</h2>${[...days.keys()].sort().reverse().map((d, i) => {
      const list = days.get(d) ?? [];
      const n = daysAgo(list[0].at);
      const name = n <= 0 ? 'Hôm nay' : n === 1 ? 'Hôm qua' : new Date(list[0].at).toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });
      return `<details ${i < 3 ? 'open' : ''}><summary>${name} <span>${list.length} ván, ${span(list.reduce((a, p) => a + p.s, 0))}</span></summary><ul class="day">${lines(list).map(line).join('')}</ul></details>`;
    }).join('')}` : ''}
    ${order.length ? `<h2>Từng game</h2><p>Bấm Hay hoặc Không hợp để trang chủ gợi ý đúng ý hơn. Game bấm Không hợp sẽ không được gợi ý nữa.</p>
      <div class="scroll"><table><thead><tr><th>Game</th><th>Đã chơi</th><th>Kỉ lục</th><th>Lần cuối</th><th>Bạn thấy</th></tr></thead><tbody>${order.map((s) => {
        const q = by[s]; const b = t.best[s] ?? 0;
        return `<tr><td>${link({ g: s })}</td><td>${q?.n ? `${q.n} ván, ${span(q.s)}` : 'Trước khi có lịch sử'}</td><td>${b ? `${vn(b)} ${GAMES[s].scoreUnit ?? 'điểm'} ${medal(s, b)}` : ''}</td><td>${q?.last ? ago(q.last) : ''}</td>
          <td class="vote"><button type="button" data-g="${s}" data-v="1" aria-pressed="${q?.v === 1}">Hay</button><button type="button" data-g="${s}" data-v="-1" aria-pressed="${q?.v === -1}">Không hợp</button></td></tr>`;
      }).join('')}</tbody></table></div>` : ''}
    ${bigs.length ? `<h2>Game nhiều level</h2>
      <div class="scroll"><table><thead><tr><th>Game</th><th>Đã chơi</th><th>Đã qua</th><th>Sao</th><th>Lần cuối</th></tr></thead><tbody>${bigs.sort((a, b) => (b.q?.last ?? 0) - (a.q?.last ?? 0)).map((g) => `<tr><td>${link({ g: g.slug })}</td><td>${g.q?.n ? `${g.q.n} ván, ${span(g.q.s)}` : 'Trước khi có lịch sử'}</td><td>${g.save.done}/${levelsOf(g.slug)} level</td><td>${g.save.sum}/${levelsOf(g.slug) * 3}</td><td>${g.q?.last || g.save.last ? ago(g.q?.last || g.save.last) : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <h2>Giữ lại tiến trình</h2>
    <p>Đổi máy, đổi trình duyệt hay xoá dữ liệu trang là mất hết. Lưu ra tệp rồi mở lại ở máy mới thì kỉ lục, huy chương, các chế độ dài và lịch sử còn nguyên.</p>
    <p class="acts"><button type="button" class="btn" id="save">Lưu ra tệp</button><label class="btn alt">Mở tệp đã lưu<input type="file" id="load" accept=".json,application/json" /></label>${tried ? '<button type="button" class="btn alt" id="copy">Chép bản tóm tắt</button>' : ''}${plays.length || Object.keys(by).length ? '<button type="button" class="btn alt" id="wipe">Xoá lịch sử</button>' : ''}</p>
    <div id="ask" hidden></div>${online() ? privacy() : ''}`;
  say = '';
}

/** Mọi khoá của trang này trong trình duyệt. */
const all = (): Record<string, string> => {
  const out: Record<string, string> = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith('rlc_')) out[k] = localStorage.getItem(k) ?? ''; } } catch { /* Trình duyệt chặn lưu trữ */ }
  return out;
};
const summary = (): string => {
  const t = tasteOf(storage);
  const by = t.book.by;
  const list = GAME_LIST.map((g) => g.slug).filter((s) => played(t, s)).sort((a, b) => (by[b]?.s ?? 0) - (by[a]?.s ?? 0));
  const sum = Object.values(by);
  const bigs = BIG_LIST.map((g) => ({ g, q: by[g.slug], e: bigSave(storage, g.slug) })).filter((x) => x.q?.n || x.e.done);
  return [`Phòng chơi RLC, ${new Date().toLocaleDateString('vi-VN')}`, `Tổng: ${span(sum.reduce((a, s) => a + s.s, 0))}, ${sum.reduce((a, s) => a + s.n, 0)} ván, ${list.length + bigs.length} game`,
    ...list.map((s) => {
      const q = by[s]; const b = t.best[s] ?? 0; const m = medalAt(s, b); const e = t.ext[s];
      return `- ${GAMES[s].title}: ${[q?.n ? `${q.n} ván, ${span(q.s)}` : '', q?.q ? `bỏ sớm ${q.q} lần` : '', b ? `kỉ lục ${vn(b)}${m ? ` (${MEDAL_NAMES[m - 1].toLowerCase()})` : ''}` : '', e ? `${LONG[s].title} qua ${e.cleared} màn` : '', q?.v === 1 ? 'thấy hay' : q?.v === -1 ? 'không hợp' : ''].filter(Boolean).join(', ')}`;
    }),
    ...bigs.map(({ g, q, e }) => `- ${g.title}: ${[q?.n ? `${q.n} ván, ${span(q.s)}` : '', `qua ${e.done}/${g.levels} level`, `${e.sum}/${g.levels * 3} sao`].filter(Boolean).join(', ')}`)].join('\n');
};

let sure = false;
app.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b) return;
  if (b.id !== 'wipe') sure = false;
  if (b.dataset.g) {
    const at = scrollY;
    const v = b.getAttribute('aria-pressed') === 'true' ? 0 : (Number(b.dataset.v) as 1 | -1);
    vote(storage, b.dataset.g, v);
    drop(storage, null, [b.dataset.g, v]);
    void flush(storage);
    const pick = `[data-g="${b.dataset.g}"][data-v="${b.dataset.v}"]`;
    draw();
    scrollTo(0, at);
    app.querySelector<HTMLElement>(pick)?.focus({ preventScroll: true });
  } else if (b.id === 'save') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([pack(all())], { type: 'application/json' }));
    a.download = `phong-choi-rlc-${dayOf(new Date())}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } else if (b.id === 'copy') {
    const text = summary();
    navigator.clipboard?.writeText(text).then(() => { b.textContent = 'Đã chép'; }, () => show(text));
    if (!navigator.clipboard) show(text);
  } else if (b.id === 'wipe') {
    if (!sure) { sure = true; b.textContent = 'Bấm lần nữa để xoá. Kỉ lục vẫn giữ'; return; }
    sure = false; wipe(storage); say = 'Đã xoá lịch sử. Kỉ lục, huy chương và chế độ dài vẫn còn.'; draw(); scrollTo(0, 0);
  } else if (b.id === 'on' || b.id === 'off') {
    if (b.id === 'on') agree(storage); else refuse(storage);
    draw(); document.getElementById('so-lieu')?.scrollIntoView();
  } else if (b.id === 'forget') {
    b.disabled = true; b.textContent = 'Đang xoá…';
    forget(storage).then(() => { say = 'Đã xoá mọi số liệu của bạn trên máy chủ và tắt gửi.'; draw(); scrollTo(0, 0); }, () => { b.disabled = false; b.textContent = 'Chưa xoá được vì không nối được máy chủ. Bấm để thử lại'; });
  } else if (b.id === 'yes') {
    if (!file) return;
    try {
      for (const k of Object.keys(all())) localStorage.removeItem(k);
      for (const [k, v] of Object.entries(file.data)) localStorage.setItem(k, v);
      say = `Đã mở tệp lưu ngày ${file.at.toLocaleDateString('vi-VN')}.`;
    } catch { say = 'Trình duyệt này đang chặn lưu trữ nên không mở được.'; }
    file = null; draw(); scrollTo(0, 0);
  } else if (b.id === 'no') { file = null; draw(); }
});
const box = (html: string): void => { const el = document.getElementById('ask'); if (!el) return; el.innerHTML = html; el.hidden = false; el.scrollIntoView({ block: 'nearest' }); };
const show = (text: string): void => { box(`<p>Trình duyệt không cho chép tự động. Bôi đen rồi chép:</p><textarea readonly rows="8">${esc(text)}</textarea>`); document.querySelector('textarea')?.select(); };

let file: ReturnType<typeof unpack> = null;
app.addEventListener('change', async (e) => {
  const input = e.target as HTMLInputElement;
  const f = input.files?.[0];
  if (input.id !== 'load' || !f) return;
  file = f.size < 5_000_000 ? unpack(await f.text()) : null;
  input.value = '';
  if (!file) { box('<p>Tệp này không phải tệp lưu của Phòng chơi RLC, hoặc đã bị sửa.</p>'); return; }
  const now = Object.values(readBook(storage).by).reduce((a, s) => a + s.n, 0);
  box(`<p>Tệp lưu ngày ${file.at.toLocaleDateString('vi-VN')}, có ${file.plays} ván. Máy này đang có ${now} ván. Mở tệp sẽ <b>thay toàn bộ</b> tiến trình trên máy này.</p><p class="acts"><button type="button" class="btn" id="yes">Thay bằng tệp này</button><button type="button" class="btn alt" id="no">Thôi</button></p>`);
});
window.addEventListener('pageshow', (e) => { if (e.persisted) draw(); });
bar(storage, 'lich-su');
draw();
if (location.hash === '#so-lieu') document.getElementById('so-lieu')?.scrollIntoView();
