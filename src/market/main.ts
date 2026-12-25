import '../lessons/lessons.css';
import './market.css';
import { SafeStorage } from '../core/storage';
import { PROFILES, SEGMENTS, type Segment } from '../games/profiles';
import { GAME_LIST, GAMES } from '../games/registry';
import { STAGES } from '../hub/stages';
import { lookButton } from '../shell/look';
import { BETS, FACTS, LIMITS, SEG_NOTES } from './data';

const SEGS = Object.keys(SEGMENTS) as Segment[];
const link = (slug: string): string => `<a href="./${slug}.html">${GAMES[slug].title}</a>`;
const ordered = STAGES.flatMap((_, i) => GAME_LIST.filter((g) => g.stage === i + 1));

const app = document.getElementById('app');
if (app) {
  app.innerHTML = `
    <nav aria-label="Mục lục"><a class="home" href="./index.html">Tất cả game</a>
      <ul><li><a href="#y-tuong">Ý tưởng và điểm riêng của từng game</a></li><li><a href="#nhom">Năm nhóm người chơi</a></li><li><a href="#so-lieu">Số liệu thị trường</a></li><li><a href="#lam-tiep">Nên làm tiếp game nào</a></li><li><a href="#gioi-han">Chỗ còn chưa chắc</a></li></ul></nav>
    <main><h1>Thị trường và ý tưởng</h1>
      <p class="lead">Mỗi game lấy ý từ đâu, khác game gốc ở chỗ nào, làm cho ai, và vì sao tin là có người chơi. Số liệu lấy ngày 25/12/2026.</p>
      <h2 id="y-tuong">Ý tưởng và điểm riêng của ${ordered.length} game</h2>
      <div class="pick" role="group" aria-label="Lọc theo nhóm người chơi"><button type="button" data-f="" aria-pressed="true">Tất cả</button>${SEGS.map((k) => `<button type="button" data-f="${k}" aria-pressed="false">${SEGMENTS[k].name}</button>`).join('')}</div>
      <div class="ideas">${ordered.map((g) => { const p = PROFILES[g.slug]; return `<article data-seg="${p.seg}" style="--c:${g.theme.accent};--ci:${g.theme.accentInk}">
        <h3>${link(g.slug)}</h3><p class="tag">${SEGMENTS[p.seg].name}</p>
        <dl><dt>Lấy ý từ</dt><dd>${p.from.map(([n, w]) => `<b>${n}</b>: ${w}.`).join(' ')}</dd><dt>Điểm riêng</dt><dd>${p.only}</dd><dt>Hợp với</dt><dd>${p.fit}</dd><dt>Bài học</dt><dd><a href="./bai-hoc.html#${g.slug}">${g.lesson}</a></dd></dl></article>`; }).join('')}</div>
      <h2 id="nhom">Năm nhóm người chơi</h2>
      ${SEGS.map((k) => `<article class="seg"><h3>${SEGMENTS[k].name}</h3><p>${SEGMENTS[k].who}</p>
        <dl><dt>Chơi ở đâu</dt><dd>${SEG_NOTES[k].where}</dd><dt>Cần gì</dt><dd>${SEG_NOTES[k].need}</dd><dt>Nên game phải</dt><dd>${SEG_NOTES[k].rule}</dd><dt>Game của nhóm</dt><dd>${ordered.filter((g) => PROFILES[g.slug].seg === k).map((g) => link(g.slug)).join(', ')}</dd></dl></article>`).join('')}
      <h2 id="so-lieu">Số liệu thị trường</h2>
      ${FACTS.map((f) => `<article class="facts"><h3>${f.group}</h3>${f.rows.map((r) => `<section><p class="what">${r.what}</p><p><b>Rút ra:</b> ${r.so}</p><p class="src">Nguồn: <a href="${r.url}" rel="noopener" target="_blank">${r.src}</a>${r.read ? '' : ' (mới đọc phần tóm tắt, chưa mở được bài gốc)'}</p></section>`).join('')}</article>`).join('')}
      <h2 id="lam-tiep">Nên làm tiếp game nào</h2>
      <p class="note">Phần này là nhận định của người làm, chưa phải số liệu.</p>
      ${BETS.map((b) => `<article class="seg"><h3>${link(b.slug)}</h3><p>${b.why}</p><p><b>Rủi ro:</b> ${b.risk}</p></article>`).join('')}
      <h2 id="gioi-han">Chỗ còn chưa chắc</h2>
      <article class="seg"><ul>${LIMITS.map((x) => `<li>${x}</li>`).join('')}</ul></article></main>`;
  const buttons = [...app.querySelectorAll<HTMLButtonElement>('.pick button')];
  for (const b of buttons) b.onclick = () => {
    const f = b.dataset.f ?? '';
    for (const o of buttons) o.setAttribute('aria-pressed', String(o === b));
    for (const a of app.querySelectorAll<HTMLElement>('.ideas article')) a.hidden = f !== '' && a.dataset.seg !== f;
  };
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
lookButton(new SafeStorage());
