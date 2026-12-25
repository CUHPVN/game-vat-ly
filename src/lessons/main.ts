import './lessons.css';
import { SafeStorage } from '../core/storage';
import { GAME_LIST } from '../games/registry';
import { PROFILES, SEGMENTS } from '../games/profiles';
import { STAGES } from '../hub/stages';
import { lookButton } from '../shell/look';
import { LESSONS } from './index';

const li = (xs: string[]): string => xs.map((x) => `<li>${x}</li>`).join('');

const article = (slug: string): string => {
  const g = GAME_LIST.find((x) => x.slug === slug);
  const l = LESSONS[slug];
  const p = PROFILES[slug];
  if (!g || !l || !p) return '';
  return `<article id="${slug}">
    <header><h3>${g.lesson}</h3><p class="ref">${g.lessonRef}</p></header>
    <div class="cols">
      <section class="goals"><h4>Mục tiêu cần đạt</h4><ul>${li(l.goals)}</ul></section>
      <section class="content"><h4>Nội dung</h4><ul>${li(l.content)}</ul></section>
    </div>
    ${l.formulas ? `<table><caption>Công thức</caption><tbody>${l.formulas.map(([f, m]) => `<tr><th scope="row">${f}</th><td>${m}</td></tr>`).join('')}</tbody></table>` : ''}
    <section class="lab"><h4>Thí nghiệm: ${l.lab.name}</h4><p><b>Dụng cụ.</b> ${l.lab.tools}</p><ol>${li(l.lab.steps)}</ol></section>
    <section class="check"><h4>Tự kiểm tra</h4>${l.check.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
    <p class="rlc"><b>Trong mạch RLC:</b> ${l.rlc}</p>
    <section class="game" style="--c:${g.theme.accent};--ci:${g.theme.accentInk}">
      <h4>Game: ${g.title}</h4><p>${l.inGame}</p><a class="play" href="./${slug}.html">Chơi ${g.title}</a>
      <dl>
        <dt>Lấy ý tưởng từ</dt><dd>${p.from.map(([n, w]) => `<b>${n}</b>: ${w}.`).join(' ')}</dd>
        <dt>Điểm khác biệt</dt><dd>${p.only}</dd>
        <dt>Hợp với</dt><dd><b>${SEGMENTS[p.seg].name}.</b> ${p.fit}</dd>
      </dl>
    </section>
  </article>`;
};

const app = document.getElementById('app');
if (app) {
  const groups = STAGES.map((s, i) => ({ ...s, games: GAME_LIST.filter((g) => g.stage === i + 1) })).filter((s) => s.games.length);
  app.innerHTML = `
    <nav aria-label="Danh sách bài"><a class="home" href="./index.html">Tất cả game</a>
      ${groups.map((s) => `<h2>${s.name}</h2><ul>${s.games.map((g) => `<li><a href="#${g.slug}">${g.lesson}</a></li>`).join('')}</ul>`).join('')}</nav>
    <main><h1>Bài học</h1>
      <p class="lead">Mỗi bài có mục tiêu cần đạt, nội dung chính, một thí nghiệm làm được và câu hỏi tự kiểm tra. Cuối bài là game đi kèm.</p>
      ${groups.map((s) => `<h2>${s.name}</h2><p class="note">${s.note}</p>${s.games.map((g) => article(g.slug)).join('')}`).join('')}</main>`;
  // Nội dung vừa dựng xong nên phải tự cuộn tới bài được trỏ tới
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
lookButton(new SafeStorage());
