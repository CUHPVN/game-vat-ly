import { say } from './words';
import type { AudioEngine } from '../core/audio';
import { type Campaign, DIRECTIONS, type Stage, type Upgrade } from '../core/campaign';
import type { Sim } from '../core/sim';
import { span } from '../games/history';

const esc = (s: string): string => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
const num = (v: number): string => (v < 1e6 ? Math.floor(v).toLocaleString('vi-VN') : v < 1e9 ? `${(v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} triệu` : `${(v / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} tỉ`);
/** Ngồi liền một mạch chừng này phút thì nhắc nghỉ mắt. */
const REST = 45;

interface Host { root: HTMLElement; audio: AudioEngine; play: (s: Stage) => void; close: () => void; guide: () => void }

/** Màn hình của chế độ chơi dài: bản đồ màn, cây nâng cấp, thành tích. */
export function campaignScreen<S extends Sim>(camp: Campaign<S>, host: Host): { open: () => void; /** Tính công và hiện kết quả, trả về số sao. */ over: () => number } {
  const { root, audio } = host;
  const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
  let tab: 'map' | 'up' | 'log' = 'map';
  const sat = Date.now();
  let rested = 0;

  const stars = (n: number): string => `<span class="st" aria-label="${n} sao">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
  const groups = <T extends { group: string }>(list: readonly T[]): [string, T[]][] => {
    const m = new Map<string, T[]>();
    for (const x of list) m.set(x.group, [...(m.get(x.group) ?? []), x]);
    return [...m];
  };
  const map = (): string => {
    const small = camp.stages.length > 15;
    const next = camp.next();
    return groups(camp.stages).map(([g, list]) => {
      const got = list.reduce((a, s) => a + camp.starsOf(s.id), 0);
      return `<h3>${esc(g)} <span>${got}/${list.length * 3} ★</span></h3><div class="${small ? 'lvls' : 'trips'}">${list.map((s, i) => {
        const open = camp.open(s);
        const n = camp.starsOf(s.id);
        const lock = s.gate && camp.allStars < s.gate ? `Cần ${s.gate} ★` : 'Chưa mở';
        return `<button type="button" class="lvl${s.id === next.id ? ' next' : ''}" data-s="${s.id}" title="${esc(s.note)}" ${open ? '' : 'disabled'}>${small ? `<b>${i + 1}</b>` : ''}<strong>${esc(s.name)}</strong>${small ? '' : `<span>${esc(s.note)}</span>`}${open ? stars(n) : `<em>${lock}</em>`}</button>`;
      }).join('')}</div>`;
    }).join('');
  };
  const card = (u: Upgrade): string => {
    const lv = camp.lv(u.id);
    const full = lv >= u.max;
    const seen = camp.shown(u);
    if (!seen) return `<div class="up lock"><span class="ico">?</span><b>${esc(u.name)}</b><span>Cần: ${esc((u.need ?? []).filter((n) => !camp.lv(n)).map((n) => camp.upgrades.find((q) => q.id === n)?.name ?? n).join(', '))}</span></div>`;
    return `<button type="button" class="up${full ? ' full' : ''}" data-u="${u.id}" ${full || !camp.canBuy(u) ? 'disabled' : ''}><span class="ico">${esc(u.icon)}</span><b>${esc(u.name)} <i>${lv}/${u.max}</i></b><span>${esc(u.desc(lv))}</span><em>${full ? 'Đã tối đa' : `${camp.coin.icon} ${num(camp.price(u))}`}</em></button>`;
  };
  const log = (): string => {
    const s = camp.save;
    return `<ul class="log"><li>Đã chơi <b>${span(s.secs)}</b>, <b>${s.runs}</b> ván</li><li>Qua <b>${camp.cleared}/${camp.stages.length}</b> màn, <b>${camp.allStars}/${camp.stages.length * 3}</b> sao</li>${camp.upgrades.length ? `<li>Kiếm được tổng cộng <b>${num(s.total)}</b> ${esc(camp.coin.name)}</li>` : ''}${camp.facts().map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      <h3>Cách chơi</h3><ol class="how">${camp.how.map((h) => `<li>${say(h, camp.altButton)}</li>`).join('')}</ol>
      <p><button type="button" class="alt" id="k-guide">Hướng dẫn đầy đủ</button></p>
      <p>Tiến trình nằm trong trình duyệt này. Nghỉ bao lâu cũng không bị trừ gì. Muốn mang sang máy khác thì vào <a href="./lich-su.html">Lịch sử chơi</a>, bấm Lưu ra tệp.</p>
      <button type="button" class="alt" id="k-reset">Xoá tiến trình và chơi lại từ đầu</button>`;
  };
  const draw = (): void => {
    const top = root.querySelector('.kbody')?.scrollTop ?? 0;
    const shop = camp.upgrades.length > 0;
    const ready = camp.upgrades.filter((u) => camp.canBuy(u)).length;
    const next = camp.next();
    root.innerHTML = `<header><button type="button" class="alt" id="k-back">Thoát</button>
      <div><h2>${esc(camp.title)}</h2><p>${esc(camp.goal())}</p></div>
      <span class="purse">${shop ? `${camp.coin.icon} ${num(camp.save.money)}` : `★ ${camp.allStars}/${camp.stages.length * 3}`}</span>
      <button type="button" class="go" id="k-go">${esc(camp.playLabel)}: ${esc(next.name)}</button></header>
      <nav role="tablist">${([['map', camp.stagesLabel], ...(shop ? [['up', `${camp.upgradesLabel}${ready ? ` (${ready})` : ''}`]] : []), ['log', 'Cách chơi và thành tích']] as [typeof tab, string][]).map(([k, n]) => `<button type="button" role="tab" data-t="${k}" aria-selected="${k === tab}">${esc(n)}</button>`).join('')}</nav>
      <div class="kbody">${tab === 'map' ? `<p class="pitch">${esc(camp.pitch)}</p>${map()}` : tab === 'up' ? groups(camp.upgrades).map(([g, l]) => `<h3>${esc(g)}</h3><div class="ups">${l.map(card).join('')}</div>`).join('') : log()}</div>`;
    const body = root.querySelector('.kbody');
    if (body) body.scrollTop = top;
  };
  const go = (id: string | undefined): void => {
    const s = camp.stages.find((q) => q.id === id);
    if (!s || !camp.open(s)) return;
    root.hidden = true;
    host.play(s);
  };
  let sure = false;
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.id !== 'k-reset') sure = false;
    if (b.id === 'k-back') { root.hidden = true; host.close(); return; }
    if (b.id === 'k-go') { go(camp.next().id); return; }
    if (b.id === 'k-guide') { host.guide(); return; }
    if (b.id === 'k-reset') {
      if (!sure) { sure = true; b.textContent = 'Bấm lần nữa để xoá hẳn'; return; }
      camp.reset(); sure = false; tab = 'map'; draw(); return;
    }
    if (b.dataset.t) { tab = b.dataset.t as typeof tab; const k = root.querySelector('.kbody'); if (k) k.scrollTop = 0; draw(); return; }
    if (b.dataset.s) { go(b.dataset.s); return; }
    const u = camp.upgrades.find((q) => q.id === b.dataset.u);
    if (u && camp.buy(u)) { audio.play('power', 1 + camp.lv(u.id) * 0.04); draw(); }
  });

  const open = (): void => {
    $('s-menu').hidden = true;
    $('s-over').hidden = true;
    const got = camp.enter();
    root.hidden = false;
    draw();
    const mins = (Date.now() - sat) / 60000;
    const say = got > 0 ? `Lúc bạn vắng: +${num(got)} ${camp.coin.name}` : mins - rested > REST ? `Bạn chơi được ${Math.floor(mins)} phút rồi, nghỉ mắt chút nhé` : '';
    if (say) {
      if (got <= 0) rested = mins;
      const el = $('toast');
      el.textContent = say; el.className = 'm2'; el.hidden = false;
      window.setTimeout(() => { el.hidden = true; }, 4200);
    }
  };
  const over = (): number => {
    const st = camp.now;
    const had = st ? camp.starsOf(st.id) : 0;
    const p = camp.settle();
    const sim = camp.sim;
    $('o-title').textContent = sim.result.title;
    $('o-score').innerHTML = camp.upgrades.length ? `+${num(p.money)}` : stars(p.stars);
    $('o-unit').textContent = camp.upgrades.length ? camp.coin.name : '';
    $('o-best').innerHTML = camp.upgrades.length && p.stars ? stars(p.stars) : p.stars > had && had ? 'Thêm sao mới!' : '';
    $('o-lines').innerHTML = [...sim.result.lines, ...p.lines].map((l) => `<li>${esc(l)}</li>`).join('');
    const next = camp.next();
    const more = p.stars > 0 && st && next.id !== st.id && camp.open(next);
    const b = $('b-next');
    b.hidden = !more;
    b.textContent = `Tiếp: ${next.name}`;
    b.onclick = () => go(next.id);
    $('b-restart').className = more ? 'alt' : 'go';
    // Mua được đồ thì mời vào xưởng luôn, khỏi phải tìm
    const ready = camp.upgrades.filter((u) => camp.canBuy(u)).length;
    if (ready) tab = 'up';
    $('b-map').textContent = ready ? `${camp.upgradesLabel} (${ready} món mua được)` : 'Về bản đồ';
    (more ? b : $('b-restart')).focus({ preventScroll: true });
    return p.stars;
  };
  root.setAttribute('aria-label', `${camp.title}, ${DIRECTIONS[camp.dir]}`);
  return { open, over };
}
