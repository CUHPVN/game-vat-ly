import '../history/history.css';
import './board.css';
import { SafeStorage } from '../core/storage';
import { daily, dayOf } from '../games/progress';
import { GAMES } from '../games/registry';
import { askBox } from '../net/ask';
import { GROUP, nick } from '../net/names';
import { board, consent, edit, flush, me, newGroup, newNick, online, post, Refused } from '../net/net';
import type { BoardReply, GameBoard } from '../net/types';
import { bar, PAGES } from '../shell/bar';

const storage = new SafeStorage();
const app = document.getElementById('app') as HTMLElement;
const vn = (n: number): string => n.toLocaleString('vi-VN');
const dayAt = (back: number): string => { const d = new Date(); return dayOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() - back)); };
let back = 0;
let inGroup = false;
let data: BoardReply | null = null;
let trouble = '';
let note = '';
let turn = 0;

const invite = (grp: string): string => `${location.origin === 'null' ? 'file://' : location.origin}${location.pathname}#nhom=${grp}`;
const table = (b: GameBoard): string => {
  const g = GAMES[b.g];
  const unit = g.scoreUnit ?? 'điểm';
  const self = me(storage);
  const mine = b.me && !b.top.some((r) => r.me);
  // Bằng điểm thì cùng hạng
  const rows = b.top.map((r) => `<li class="${r.me ? 'me' : ''}"><i>${1 + b.top.filter((q) => q.p > r.p).length}</i><span>${nick(r.n)}</span><b>${vn(r.p)}</b></li>`).join('');
  return `<article style="--c:${g.theme.accent}"><h2>${g.title}</h2><p>${b.count ? `${b.count} người, tính bằng ${unit}` : 'Chưa ai có điểm'}</p>
    <ol>${rows}${mine && b.me ? `<li class="gap" aria-hidden="true">…</li><li class="me"><i>${b.me.rank}</i><span>${self ? nick(self.n) : 'Bạn'}</span><b>${vn(b.me.p)}</b></li>` : ''}</ol>
    ${back ? '' : `<a class="btn${b.me ? ' alt' : ''}" href="./${b.g}.html?tu=n#ngay">${b.me ? 'Chơi lại để lên hạng' : 'Chơi ván hôm nay'}</a>`}</article>`;
};
const empty = (): BoardReply => ({ day: dayAt(back), games: daily(dayAt(back)).map((g) => ({ g: g.slug, count: 0, top: [], me: null })) });

function draw(): void {
  const m = me(storage);
  const tab = (on: boolean, id: string, text: string): string => `<button type="button" id="${id}" aria-pressed="${on}">${text}</button>`;
  app.innerHTML = `<header><h1>${PAGES['xep-hang']}</h1>
    <p class="lead">Ba game hôm nay, ai cũng gặp đúng những ván giống nhau. Chơi bao nhiêu lần cũng được, chỉ tính lần cao nhất. Hết ngày là bảng mới.</p></header>
    ${online() ? `<div id="ask"></div>${m ? `<p class="who">Bạn là <b>${nick(m.n)}</b> <button type="button" class="btn alt small" id="rename">Đổi tên khác</button></p>` : consent(storage) === 'no' ? '<p class="who">Bạn đang xem mà không tham gia. Muốn lên bảng thì bật ở <a href="./lich-su.html#so-lieu">Lịch sử chơi</a>.</p>' : ''}
    <div class="tabs"><div class="chon" role="group" aria-label="Ngày">${tab(!back, 'd0', 'Hôm nay')}${tab(back === 1, 'd1', 'Hôm qua')}</div>${m?.grp ? `<div class="chon" role="group" aria-label="Bảng">${tab(!inGroup, 'all', 'Mọi người')}${tab(inGroup, 'grp', `Nhóm ${m.grp}`)}</div>` : ''}</div>
    ${trouble ? `<p class="say" role="status">${trouble}</p>` : ''}
    <div class="boards${data || trouble ? '' : ' wait'}">${(data ?? empty()).games.map(table).join('')}</div>
    ${m ? `<h2>Chơi theo nhóm</h2>${m.grp ? `<p>Bạn đang ở nhóm <b class="code">${m.grp}</b>. Gửi mã này hoặc liên kết cho bạn bè, cả lớp dùng chung một mã cũng được.</p><p class="acts"><button type="button" class="btn" id="share">Chép liên kết mời</button><button type="button" class="btn alt" id="leave">Rời nhóm</button></p>`
    : `<p>Có nhóm thì có bảng riêng cho bạn bè hay cả lớp. Ai có mã cũng vào được.</p><form class="acts" id="join"><input id="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Mã 5 kí tự" aria-label="Mã nhóm" /><button class="btn">Vào nhóm</button><button type="button" class="btn alt" id="make">Lập nhóm mới</button></form>`}
      <p id="g-note" role="status">${note}</p>` : ''}` : '<p class="empty">Bảng xếp hạng chưa mở. Bạn vẫn chơi được ba game hôm nay từ trang chủ.</p>'}`;
  note = '';
  if (online() && !consent(storage)) document.getElementById('ask')?.append(askBox(storage, 'Muốn có tên trên bảng này không?', (yes) => { if (yes) hash(); void load(); }));
}
async function load(): Promise<void> {
  const mine = ++turn;
  data = null; trouble = '';
  draw();
  if (!online()) return;
  await flush(storage);
  try {
    const m = me(storage);
    const got = await board(storage, dayAt(back), inGroup ? (m?.grp ?? '') : '');
    if (mine !== turn) return;
    data = got;
  } catch (e) {
    if (mine !== turn) return;
    trouble = e instanceof Refused && e.status === 429 ? 'Đông người quá, chờ một phút rồi tải lại nhé.' : 'Chưa nối được máy chủ. Kiểm tra mạng rồi tải lại trang.';
  }
  draw();
}
/** Mở từ liên kết mời thì vào nhóm luôn, nếu đã đồng ý gửi số liệu. */
function hash(): void {
  const g = /^#nhom=([A-Z0-9]{5})$/.exec(location.hash.toUpperCase().replace('#NHOM', '#nhom'))?.[1] ?? '';
  if (GROUP.test(g) && me(storage)) { edit(storage, { grp: g }); inGroup = true; void tell(); history.replaceState(null, '', location.pathname + location.search); }
}
/** Báo máy chủ tên hay nhóm mới. Không có lượt chơi nào cũng gửi được. */
async function tell(): Promise<void> {
  const m = me(storage);
  if (!m) return;
  await post('/play', { ...m, plays: [], votes: {} }).catch(() => {});
}
const join = async (grp: string): Promise<void> => { edit(storage, { grp }); inGroup = !!grp; await tell(); await load(); };

app.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b) return;
  if (b.id === 'd0' || b.id === 'd1') { back = Number(b.id[1]); await load(); }
  else if (b.id === 'all' || b.id === 'grp') { inGroup = b.id === 'grp'; await load(); }
  else if (b.id === 'rename') { edit(storage, { n: newNick() }); await tell(); await load(); document.getElementById('rename')?.focus(); }
  else if (b.id === 'make') await join(newGroup());
  else if (b.id === 'leave') await join('');
  else if (b.id === 'share') { const url = invite(me(storage)?.grp ?? ''); navigator.clipboard?.writeText(url).then(() => { b.textContent = 'Đã chép'; }, () => { const n = document.getElementById('g-note'); if (n) n.textContent = url; }); }
});
app.addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = (document.getElementById('code') as HTMLInputElement).value.trim().toUpperCase();
  if (GROUP.test(code)) await join(code);
  else { const n = document.getElementById('g-note'); if (n) n.textContent = 'Mã nhóm có 5 chữ hoặc số, không có O, 0, I, L, 1.'; }
});
window.addEventListener('pageshow', (e) => { if (e.persisted) void load(); });
bar(storage, 'xep-hang');
hash();
void load();
