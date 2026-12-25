import './hub.css';
import { SafeStorage } from '../core/storage';
import type { GameMeta } from '../core/types';
import { PROFILES, SEGMENTS, type Segment } from '../games/profiles';
import { daily, dayOf, doneOn, MEDAL_NAMES, medalAt, medalsOf, streak } from '../games/progress';
import { GAME_LIST, GAMES } from '../games/registry';
import { readBook, span } from '../games/history';
import { played, rank, tasteOf, type Tip, tips } from '../games/recommend';
import { DIRECTIONS } from '../core/campaign';
import { LONG } from '../longmode/long';
import { askBox } from '../net/ask';
import { consent, flush, online } from '../net/net';
import { STAGES } from './stages';
import { lookButton } from '../shell/look';

const thumbs = import.meta.glob<string>('./thumbs/*.webp', { eager: true, query: '?inline', import: 'default' });
const storage = new SafeStorage();
const taste = tasteOf(storage);
const tried = GAME_LIST.some((g) => played(taste, g.slug));

const card = (g: GameMeta): string => {
  const best = storage.getNumber(`rlc_${g.slug}_best`, 0);
  const medal = medalAt(g.slug, best);
  const src = thumbs[`./thumbs/${g.slug}.webp`];
  return `<a class="game" data-seg="${PROFILES[g.slug]?.seg ?? ''}"${LONG[g.slug] ? ' data-long' : ''} href="./${g.slug}.html" style="--c:${g.theme.accent};--ci:${g.theme.accentInk}">
    <span class="shot" style="background:${g.theme.bg}">${src ? `<img src="${src}" alt="" width="480" height="270" />` : ''}</span>
    <span class="body">
      <b>${g.title}</b><span class="genre">${g.genre}</span>${LONG[g.slug] ? `<span class="long">Chế độ dài: ${DIRECTIONS[LONG[g.slug].dir]}</span>` : ''}
      <span>${g.tagline}</span>
      <span class="lesson">${g.lesson} <i>(${g.lessonRef})</i></span>
      ${best ? `<span class="best">${medal ? `<i class="m${medal - 1}">${MEDAL_NAMES[medal - 1]}</i>` : ''}Kỉ lục ${best.toLocaleString('vi-VN')} ${g.scoreUnit ?? 'điểm'}</span>` : ''}
    </span></a>`;
};

/** Gợi ý theo những gì đã chơi trên máy này. Người mới thì mỗi game một kiểu chơi. */
const forYou = (): string => {
  const list = tips(storage, { skip: daily(dayOf(new Date())).map((g) => g.slug) });
  const by = Object.values(readBook(storage).by);
  const runs = by.reduce((a, s) => a + s.n, 0);
  const fresh = !tried;
  const one = (x: Tip): string => `<a href="${x.href}"><img src="${thumbs[`./thumbs/${x.slug}.webp`] ?? ''}" alt="" width="480" height="270" /><em>${x.tag}</em><b>${GAMES[x.slug].title}</b><span>${x.why}</span></a>`;
  return `<section class="you"><h2>${fresh ? 'Nên thử trước' : 'Hợp với bạn'}</h2>
    <p>${fresh ? 'Bốn game, bốn kiểu chơi khác nhau. Chơi vài ván là chỗ này tự đổi theo ý bạn.' : `${runs ? `Dựa trên ${runs} ván, ${span(by.reduce((a, s) => a + s.s, 0))} bạn đã chơi trên máy này.` : 'Dựa trên các kỉ lục bạn đã có trên máy này.'} <a href="./lich-su.html">Xem lịch sử chơi</a>`}</p>
    <div class="three four">${list.map(one).join('')}</div></section>`;
};
/** Ba game của ngày, xong cả ba là giữ được chuỗi. */
const today = (): string => {
  const day = dayOf(new Date());
  const games = daily(day);
  const n = streak(storage);
  const left = games.filter((g) => !doneOn(storage, g.slug, day)).length;
  return `<section class="daily"><h2>Ba game hôm nay</h2>
    <p>${left ? `Lấy huy chương đồng ở cả ba${n ? ` để giữ chuỗi ${n} ngày` : ''}. Mai lại có ba game khác.` : `Xong cả ba! Chuỗi hiện tại: ${n} ngày.`}${online() ? ' Ai cũng gặp đúng những ván này. <a href="./xep-hang.html">Bảng xếp hạng</a>' : ''}</p>
    <div class="three">${games.map((g) => {
      const ok = doneOn(storage, g.slug, day);
      return `<a class="${ok ? 'ok' : ''}" href="./${g.slug}.html?tu=n#ngay"><img src="${thumbs[`./thumbs/${g.slug}.webp`] ?? ''}" alt="" width="640" height="360" /><b>${g.title}</b><span>${ok ? 'Xong' : `Cần ${medalsOf(g.slug)[0].toLocaleString('vi-VN')} ${g.scoreUnit ?? 'điểm'}`}</span></a>`;
    }).join('')}</div></section>`;
};
/** Đếm huy chương đã có trong cả bộ. */
const tally = (): string => {
  const got = GAME_LIST.map((g) => medalAt(g.slug, storage.getNumber(`rlc_${g.slug}_best`, 0)));
  if (!got.some(Boolean)) return '';
  return `<p class="tally">${[2, 1, 0].map((i) => `<span><i class="m${i}">${MEDAL_NAMES[i]}</i> ${got.filter((m) => m === i + 1).length}</span>`).join('')}<span>trên ${GAME_LIST.length} game</span></p>`;
};

const app = document.getElementById('app');
if (app) {
  app.innerHTML = `
    <header><h1>Phòng chơi RLC</h1>
    <p>${GAME_LIST.length} game nhỏ, mỗi game lấy ý từ một bài vật lí. Đi từ trên xuống là đi từ cái lò xo lớp 6 tới mạch cộng hưởng.</p>
    <a class="to-lessons" href="./bai-hoc.html">Đọc bài học: mục tiêu, nội dung, thí nghiệm</a>
    <a class="to-lessons alt" href="./thi-truong.html">Ý tưởng từng game và thị trường</a>
    <a class="to-lessons alt" href="./mo-rong.html">Chế độ dài</a>
    <a class="to-lessons alt" href="./lich-su.html">Lịch sử chơi</a>${tally()}</header>
    ${forYou()}
    ${today()}
    <div class="segs" role="group" aria-label="Lọc theo kiểu người chơi"><button type="button" data-f="" aria-pressed="true">Tất cả</button>${(Object.keys(SEGMENTS) as Segment[]).map((k) => `<button type="button" data-f="${k}" aria-pressed="false">${SEGMENTS[k].name}</button>`).join('')}<button type="button" data-f="dai" aria-pressed="false">Chơi dài</button><button type="button" id="lucky">Chọn giúp tôi</button></div>
    <p id="seg-note"></p>
    ${STAGES.map((s, i) => `<section><h2>${s.name}</h2><p>${s.note}</p>
      <div class="row">${GAME_LIST.filter((g) => g.stage === i + 1).map(card).join('')}</div></section>`).join('')}`;
  // Chỉ hỏi người đã chơi thử, và chỉ hỏi một lần
  if (online() && tried && !consent(storage)) {
    const box = askBox(storage, 'Cho gửi số liệu ẩn danh để biết game nào cần sửa, và để bạn lên bảng xếp hạng nhé?', () => {});
    box.classList.add('top');
    app.querySelector('header')?.after(box);
  }
  void flush(storage);
  const buttons = [...app.querySelectorAll<HTMLButtonElement>('.segs button[data-f]')];
  // Bốc một trong sáu game hợp nhất của nhóm đang lọc
  const lucky = document.getElementById('lucky');
  if (lucky) lucky.onclick = () => {
    const shown = [...app.querySelectorAll<HTMLAnchorElement>('a.game:not([hidden])')];
    const of = (slug: string): HTMLAnchorElement | undefined => shown.find((a) => a.getAttribute('href') === `./${slug}.html`);
    const fit = rank(taste).map((r) => of(r.slug)).filter((a) => !!a).slice(0, 6);
    const pool = fit.length ? fit : shown;
    location.href = pool[Math.floor(Math.random() * pool.length)].href;
  };
  for (const b of buttons) b.onclick = () => {
    const f = b.dataset.f ?? '';
    for (const o of buttons) o.setAttribute('aria-pressed', String(o === b));
    for (const g of app.querySelectorAll<HTMLElement>('a.game')) g.hidden = f === 'dai' ? g.dataset.long === undefined : f !== '' && g.dataset.seg !== f;
    for (const sec of app.querySelectorAll<HTMLElement>('section:not(.daily, .you)')) sec.hidden = !sec.querySelector('a.game:not([hidden])');
    const note = document.getElementById('seg-note');
    if (note) note.textContent = f === 'dai' ? 'Những game có thêm chế độ một tới vài giờ: bản đồ màn, nâng cấp, tiến trình được lưu. Ván thường vẫn như cũ.' : f ? SEGMENTS[f as Segment].who : '';
  };
}
// Bấm nút Quay lại từ một game: trình duyệt có thể đưa lại trang cũ, nên tải lại cho đúng số mới
window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
lookButton(storage);
