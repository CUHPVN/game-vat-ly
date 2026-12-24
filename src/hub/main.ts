import './hub.css';
import { SafeStorage } from '../core/storage';
import type { GameMeta } from '../core/types';
import { PROFILES, SEGMENTS, type Segment } from '../games/profiles';
import { GAME_LIST } from '../games/registry';
import { STAGES } from './stages';

const thumbs = import.meta.glob<string>('./thumbs/*.webp', { eager: true, query: '?inline', import: 'default' });
const storage = new SafeStorage();

const card = (g: GameMeta): string => {
  const best = storage.getNumber(`rlc_${g.slug}_best`, 0);
  const src = thumbs[`./thumbs/${g.slug}.webp`];
  return `<a class="game" data-seg="${PROFILES[g.slug]?.seg ?? ''}" href="./${g.slug}.html" style="--c:${g.theme.accent};--ci:${g.theme.accentInk}">
    <span class="shot" style="background:${g.theme.bg}">${src ? `<img src="${src}" alt="" width="480" height="270" />` : ''}</span>
    <span class="body">
      <b>${g.title}</b><span class="genre">${g.genre}</span>
      <span>${g.tagline}</span>
      <span class="lesson">${g.lesson} <i>(${g.lessonRef})</i></span>
      ${best ? `<span class="best">Kỉ lục ${best.toLocaleString('vi-VN')} ${g.scoreUnit ?? 'điểm'}</span>` : ''}
    </span></a>`;
};

const app = document.getElementById('app');
if (app) {
  app.innerHTML = `
    <header><h1>Phòng chơi RLC</h1>
    <p>${GAME_LIST.length} game nhỏ, mỗi game lấy ý từ một bài vật lí. Đi từ trên xuống là đi từ cái lò xo lớp 6 tới mạch cộng hưởng.</p>
    <a class="to-lessons" href="./bai-hoc.html">Đọc bài học: mục tiêu, nội dung, thí nghiệm</a>
    <a class="to-lessons alt" href="./thi-truong.html">Ý tưởng từng game và thị trường</a></header>
    <div class="segs" role="group" aria-label="Lọc theo kiểu người chơi"><button type="button" data-f="" aria-pressed="true">Tất cả</button>${(Object.keys(SEGMENTS) as Segment[]).map((k) => `<button type="button" data-f="${k}" aria-pressed="false">${SEGMENTS[k].name}</button>`).join('')}<button type="button" id="lucky">Chọn giúp tôi</button></div>
    <p id="seg-note"></p>
    ${STAGES.map((s, i) => `<section><h2>${s.name}</h2><p>${s.note}</p>
      <div class="row">${GAME_LIST.filter((g) => g.stage === i + 1).map(card).join('')}</div></section>`).join('')}`;
  const buttons = [...app.querySelectorAll<HTMLButtonElement>('.segs button[data-f]')];
  // Bốc ngẫu nhiên trong nhóm đang lọc, ưu tiên game chưa chơi
  const lucky = document.getElementById('lucky');
  if (lucky) lucky.onclick = () => {
    const shown = [...app.querySelectorAll<HTMLAnchorElement>('a.game:not([hidden])')];
    const fresh = shown.filter((g) => !g.querySelector('.best'));
    const pool = fresh.length ? fresh : shown;
    location.href = pool[Math.floor(Math.random() * pool.length)].href;
  };
  for (const b of buttons) b.onclick = () => {
    const f = b.dataset.f ?? '';
    for (const o of buttons) o.setAttribute('aria-pressed', String(o === b));
    for (const g of app.querySelectorAll<HTMLElement>('a.game')) g.hidden = f !== '' && g.dataset.seg !== f;
    for (const sec of app.querySelectorAll<HTMLElement>('section')) sec.hidden = !sec.querySelector('a.game:not([hidden])');
    const note = document.getElementById('seg-note');
    if (note) note.textContent = f ? SEGMENTS[f as Segment].who : '';
  };
}
