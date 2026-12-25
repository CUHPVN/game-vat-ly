import '../lessons/lessons.css';
import '../market/market.css';
import './longmode.css';
import { type Direction, DIRECTIONS } from '../core/campaign';
import { SafeStorage } from '../core/storage';
import { GAME_LIST, GAMES } from '../games/registry';
import { lookButton } from '../shell/look';
import { DOUBTS, GUIDES, LONG, REFS, RULES, SHORT } from './data';

const link = (slug: string): string => `<a href="./${slug}.html">${GAMES[slug].title}</a>`;
const DIRS: Direction[] = ['roguelike', 'roguelite', 'simulator', 'idle', 'puzzle'];
const of = (d: Direction): string[] => Object.keys(LONG).filter((s) => LONG[s].dir === d);

const app = document.getElementById('app');
if (app) {
  app.innerHTML = `
    <nav aria-label="Mục lục"><a class="home" href="./index.html">Tất cả game</a>
      <ul><li><a href="#cac-che-do">Tám chế độ dài</a></li>${DIRS.map((d) => `<li><a href="#${d}">${DIRECTIONS[d]}</a></li>`).join('')}<li><a href="#giu-ngan">Game nên giữ ngắn</a></li><li><a href="#nguyen-tac">Điều không làm</a></li><li><a href="#nguon">Nguồn</a></li><li><a href="#chua-chac">Chỗ còn chưa chắc</a></li></ul></nav>
    <main><h1>Chế độ dài và cách giữ người chơi</h1>
      <p class="lead">Game nào hợp đi hướng nào, người chơi hướng đó muốn gì, và mỗi cách giữ chân nằm ở đâu trong game. Ván thường của mọi game vẫn như cũ.</p>
      <h2 id="cac-che-do">${{ 8: 'Tám' }[Object.keys(LONG).length] ?? Object.keys(LONG).length} chế độ dài</h2>
      <div class="scroll"><table><thead><tr><th>Game</th><th>Chế độ</th><th>Hướng</th><th>Có gì</th><th>Thời lượng</th></tr></thead><tbody>
        ${DIRS.flatMap(of).map((s) => { const l = LONG[s]; return `<tr><td>${link(s)}</td><td>${l.title}</td><td>${DIRECTIONS[l.dir]}</td><td>${l.size}</td><td>${l.hours} <i>(${l.sim ? 'giả lập' : 'ước lượng'})</i></td></tr>`; }).join('')}
      </tbody></table></div>
      <h3>Nhìn về Steam</h3>
      <article class="seg"><ul>${DIRS.flatMap(of).map((s) => `<li>${link(s)}: ${LONG[s].steam}</li>`).join('')}</ul></article>
      ${DIRS.map((d) => { const g = GUIDES[d]; return `<h2 id="${d}">${DIRECTIONS[d]}</h2>
        <article class="seg"><p>Đã làm: ${of(d).map(link).join(', ')}</p>
          <dl><dt>Người chơi muốn</dt><dd>${g.want}</dd><dt>Bỏ vì</dt><dd>${g.quit}</dd><dt>Vòng ngắn</dt><dd>${g.loop[0]}</dd><dt>Vòng vừa</dt><dd>${g.loop[1]}</dd><dt>Vòng dài</dt><dd>${g.loop[2]}</dd><dt>Không làm</dt><dd>${g.avoid}</dd></dl></article>
        <div class="scroll"><table><thead><tr><th>Cách giữ chân</th><th>Vì sao</th><th>Nằm ở đâu trong game</th></tr></thead><tbody>${g.tactics.map((t) => `<tr><td><b>${t.do}</b></td><td>${t.why}</td><td>${t.where}</td></tr>`).join('')}</tbody></table></div>
        <article class="seg"><h3>Game khác hợp hướng này</h3><ul>${g.next.map(([s, w]) => `<li>${link(s)}: ${w}.</li>`).join('')}</ul></article>`; }).join('')}
      <h2 id="giu-ngan">Game nên giữ ngắn</h2>
      <article class="seg">${SHORT.map((q) => `<p><b>${q.why}</b></p><p>${q.slugs.map(link).join(', ')}</p>`).join('')}</article>
      <h2 id="nguyen-tac">Điều không làm</h2>
      <article class="seg"><dl>${RULES.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></article>
      <h2 id="nguon">Nguồn</h2>
      ${REFS.map((f) => `<article class="facts"><h3>${f.group}</h3>${f.rows.map((r) => `<section><p class="what">${r.what}</p><p><b>Rút ra:</b> ${r.so}</p><p class="src">Nguồn: <a href="${r.url}" rel="noopener" target="_blank">${r.src}</a></p></section>`).join('')}</article>`).join('')}
      <h2 id="chua-chac">Chỗ còn chưa chắc</h2>
      <article class="seg"><ul>${DOUBTS.map((x) => `<li>${x}</li>`).join('')}</ul><p>Tổng cộng ${GAME_LIST.length} game đã được xếp vào một trong các nhóm trên.</p></article></main>`;
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
lookButton(new SafeStorage());
