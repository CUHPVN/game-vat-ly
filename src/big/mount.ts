import '../shell/style.css';
import './big.css';
import { AudioEngine } from '../core/audio';
import { InputManager } from '../core/input';
import { GameLoop } from '../core/loop';
import type { Sim } from '../core/sim';
import { SafeStorage } from '../core/storage';
import type { Phase } from '../core/types';
import { type Play, Recorder } from '../games/history';
import { askBox } from '../net/ask';
import { consent, drop, flush, lapsed, online } from '../net/net';
import { paper, watchLook } from '../shell/look';
import { Turn } from '../shell/turn';
import type { View } from '../shell/view';
import { guideHtml } from '../guide/render';
import { GuideSheet } from '../guide/sheet';
import type { Guide } from '../guide/types';
import { Hand } from '../tour/hand';
import type { Tour } from '../tour/types';
import type { BigMeta, Lines } from './kind';

/** Phần mà trang cần ở một game nhiều level. */
export interface BigSim { level: number; stars: number; command(id: string): void }
interface Save { stars: Record<string, number>; secs: number; runs: number; last: number }

export const esc = (s: string): string => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
/** Mở level nào: kẹt một level thì vẫn sang được level kế, nhưng không nhảy cóc xa hơn. */
export const isOpen = (stars: Record<string, number>, i: number): boolean => i < 1 || !!stars[i] || !!stars[i - 1] || (i > 1 && !!stars[i - 2]);

/** Dựng trang của một game nhiều level: bản đồ level, lời dẫn, thanh trên, tạm dừng, kết quả. */
export function mountBig<S extends Sim & BigSim>(meta: BigMeta, guide: Guide, tours: Readonly<Record<number, Tour<S>>>, levels: readonly Lines[], create: (st: SafeStorage, seed: number) => S, createView: (sim: S) => View<S>): void {
  const params = new URLSearchParams(location.search);
  const test = params.get('test') === '1';
  const storage = new SafeStorage();
  const audio = new AudioEngine(storage);
  const sim = create(storage, test ? 42 : Date.now() % 1_000_000);
  const KEY = `rlc_${meta.slug}_ext`;
  const save: Save = { stars: {}, secs: 0, runs: 0, last: 0, ...storage.getJson<Partial<Save>>(KEY, {}) };
  const per = levels.length / meta.clusters.length;
  const nextLevel = (): number => {
    const fresh = levels.findIndex((_, i) => isOpen(save.stars, i) && !save.stars[i]);
    if (fresh >= 0) return fresh;
    const more = levels.findIndex((_, i) => (save.stars[i] ?? 0) < 3);
    return more >= 0 ? more : 0;
  };
  sim.level = Math.min(levels.length - 1, Math.max(0, (Number(params.get('level')) || nextLevel() + 1) - 1));
  sim.prime();
  document.title = `${meta.title} – Phòng chơi RLC`;
  const app = document.getElementById('app') as HTMLElement;
  const t = meta.theme;
  watchLook(storage, (look) => { for (const [k, v] of Object.entries({ bg: t.bg, ...paper(t, look), accent: t.accent, 'accent-ink': t.accentInk })) document.documentElement.style.setProperty(`--${k}`, v); });
  app.innerHTML = `
    <div id="stage"></div>
    <header id="hud" hidden>
      <div class="chips">${meta.hud.map((h) => `<span class="chip">${esc(h.label)} <b data-hud="${h.key}">–</b></span>`).join('')}</div>
      <div class="chips">${meta.tools.map(([id, label]) => `<button class="chip btn tool" type="button" data-tool="${id}">${esc(label)}</button>`).join('')}
        <button class="chip btn" id="b-skip" type="button" hidden>Bỏ qua chỉ tay</button><button class="chip btn" id="b-mute" type="button"></button><button class="chip btn" id="b-pause" type="button">Dừng</button></div>
    </header>
    ${meta.altButton ? `<button id="b-alt" type="button" hidden>${esc(meta.altButton)}</button>` : ''}
    <section class="camp big" id="s-map"></section>
    <section class="card talk" id="s-intro" hidden></section>
    <section class="card small" id="s-pause" hidden>
      <h2>Tạm dừng</h2>
      <button class="go" id="b-resume" type="button">Chơi tiếp</button>
      <button class="alt" id="b-help" type="button">Hướng dẫn</button>
      <button class="alt" id="b-show" type="button">Chỉ tay cho tôi</button>
      <button class="alt" id="b-again" type="button">Chơi lại level này</button>
      <button class="alt" id="b-quit" type="button">Về bản đồ</button>
      <button class="alt" id="b-turn" type="button" hidden></button>
    </section>
    <section class="card talk" id="s-over" hidden></section>
    <p id="rotate">Xoay ngang điện thoại để chơi dễ hơn</p>`;
  const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
  const view = createView(sim);
  $('stage').appendChild(view.canvas);
  view.resize();
  const onResize = (): void => { view.resize(); view.render(0); };
  const turn = new Turn(storage, app, () => { view.tilted = turn.tilted; onResize(); });
  const turnText = (): void => {
    $('b-turn').hidden = !turn.phone;
    $('b-turn').textContent = turn.tall ? 'Chơi ngang màn hình' : 'Chơi dọc màn hình';
    $('rotate').hidden = turn.phone;
  };
  turnText();
  $('b-turn').onclick = () => { turn.flip(); turnText(); };
  const altBtn = document.getElementById('b-alt');
  const manual = (): string => guideHtml({ guide, hud: meta.hud, altButton: meta.altButton, scoring: 'Ba sao', goals: meta.stars, inGame: true });
  const sheet = new GuideSheet(app, meta.title, manual, { can: () => !!tours[sim.level], go: () => again() });
  const hand = new Hand(app, view.canvas, sim, storage, meta.slug, $('b-skip'), meta.altButton);
  const again = (): void => { sim.togglePause(); point(true); };
  $('b-show').onclick = again;
  /** Bàn tay chỉ thao tác mới ở level nào có thao tác mới. */
  const point = (forced = false): void => {
    const tour = tours[sim.level];
    const part = String(sim.level + 1);
    if (tour && (forced || (!hand.known(part) && (!test || params.get('tay') === '1')))) hand.begin(tour, part); else hand.stop();
  };
  $('b-help').onclick = () => sheet.open();
  const input = new InputManager(view.canvas, view.toWorld, () => sim.togglePause(), altBtn);

  const lines = (list: [string, string][]): string => `<dl>${list.map(([who, what]) => `<dt>${esc(who)}</dt><dd>${esc(what)}</dd>`).join('')}</dl>`;
  const stars = (n: number): string => `<span class="st" aria-label="${n} sao">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
  const all = (): number => Object.values(save.stars).reduce((a, b) => a + b, 0);
  // Gửi ẩn danh level nào được chơi, qua hay bỏ dở. Chưa đồng ý thì chỉ nhớ lượt vừa rồi trong lúc trang còn mở
  const log = new Recorder(storage, meta.slug);
  let last: Play | null = null;
  const report = (p: Play, left: boolean): void => { last = p; drop(storage, p); void flush(storage, left); };
  log.onWrite = report;
  const leave = (): void => log.close(sim.t, sim.score);
  /** Câu hỏi xin gửi. Chỉ hỏi người đã chơi thử, trả lời Không thì không hỏi lại. */
  const permit = (put: (box: HTMLElement) => void): void => {
    if (!online() || consent(storage) || !(last || all() || lapsed(storage))) return;
    put(askBox(storage, last ? 'Cho gửi ẩn danh level vừa chơi và các level sau, để biết chỗ nào khó quá nhé?' : 'Cho gửi ẩn danh các level bạn chơi từ giờ, để biết chỗ nào khó quá nhé?', (yes) => { if (yes && last) report(last, false); if (tab === 'how') map(); }));
  };
  let tab: 'map' | 'how' = 'map';
  const map = (): void => {
    const go = nextLevel();
    const tabs = [['map', 'Các level'], ['how', 'Hướng dẫn']] as const;
    $('s-map').innerHTML = `<header><a class="alt" href="./index.html">Tất cả game</a>
      <div><h1>${esc(meta.title)}</h1><p>${esc(meta.tagline)}</p></div>
      <span class="purse">★ ${all()}/${levels.length * 3}</span>
      <button type="button" class="go" data-s="${go}">${all() ? 'Chơi tiếp' : 'Bắt đầu'}: level ${go + 1}</button></header>
      <nav role="tablist">${tabs.map(([k, n]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-t="${k}">${n}</button>`).join('')}</nav>
      <div class="kbody">${tab === 'map' ? meta.clusters.map((c, k) => {
        const list = levels.slice(k * per, (k + 1) * per);
        const got = list.reduce((a, _, i) => a + (save.stars[k * per + i] ?? 0), 0);
        const seen = isOpen(save.stars, k * per);
        return `<h3>${esc(seen ? c.name : c.name.split('.')[0])} <span>${got}/${per * 3} ★</span></h3>${save.stars[k * per] ? `<p class="about">${esc(c.about)}</p>` : ''}<div class="lvls">${list.map((l, i) => {
          const n = k * per + i;
          const open = isOpen(save.stars, n);
          return `<button type="button" class="lvl${n === go ? ' next' : ''}" data-s="${n}" ${open ? '' : 'disabled'}><b>${n + 1}</b><strong>${open ? esc(l.name) : 'Chưa mở'}</strong>${open ? stars(save.stars[n] ?? 0) : ''}</button>`;
        }).join('')}</div>`;
      }).join('') : `<p>Level ${Object.keys(tours).map((k) => Number(k) + 1).join(' và ')} có bàn tay chỉ thao tác mới. Muốn xem lại thì vào level đó, bấm Dừng rồi Chỉ tay cho tôi.</p>${manual()}
        <h3>Vật lí trong game</h3><p>${esc(meta.learn)}</p>
        <p>Tiến trình được cất trong trình duyệt này.${online() ? ` Số liệu ẩn danh đang ${consent(storage) === 'yes' ? 'bật' : lapsed(storage) ? 'tạm ngừng, chờ bạn trả lời' : 'tắt'}. <a href="./lich-su.html#so-lieu">Xem gửi những gì, bật hoặc tắt</a>` : ''}</p>
        <button type="button" class="alt" id="k-reset">Xoá tiến trình và chơi lại từ đầu</button>`}</div>`;
    permit((box) => $('s-map').querySelector('.kbody')?.prepend(box));
  };
  const show = (which: 's-map' | 's-intro' | ''): void => { for (const id of ['s-map', 's-intro']) $(id).hidden = id !== which; };
  const toMap = (): void => { leave(); sim.toMenu(); map(); show('s-map'); };

  /** Lời dẫn trước mỗi level. Bấm một cái là vào chơi. */
  const intro = (i: number): void => {
    sim.toMenu();
    sim.level = i;
    sim.prime();
    const l = levels[i];
    $('s-intro').innerHTML = `<p class="no">Level ${i + 1}</p><h2>${esc(l.name)}</h2><p class="tale">${esc(l.story)}</p>
      ${lines(l.talk)}
      <button class="go" id="i-go" type="button">Vào level</button>`;
    show('s-intro');
    $('s-over').hidden = true;
    view.render(0);
    $('i-go').onclick = play;
    $('i-go').focus({ preventScroll: true });
  };
  let turning = false;
  const play = (): void => {
    if (turning) return;
    audio.unlock();
    (document.activeElement as HTMLElement | null)?.blur();
    const go = (): void => { show(''); input.releaseAll(); leave(); log.open(String(sim.level + 1)); sim.start(); point(); };
    const ready = turn.start();
    if (!ready) { go(); return; }
    turning = true;
    void ready.then(() => { turning = false; go(); });
  };
  let sure = false;
  $('s-map').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.id === 'k-reset') {
      if (!sure) { sure = true; b.textContent = 'Bấm lần nữa để xoá hẳn'; return; }
      Object.assign(save, { stars: {}, secs: 0, runs: 0 }); storage.setJson(KEY, save); hand.forget(Object.keys(tours).map((k) => String(Number(k) + 1))); tab = 'map'; map();
    } else if (b.dataset.t) { tab = b.dataset.t as typeof tab; map(); } else if (b.dataset.s) { audio.unlock(); intro(Number(b.dataset.s)); }
    sure = false;
  });

  let alt = meta.altButton ?? '';
  sim.bus.on('hud', ({ key, value }) => {
    if (key === 'alt' && altBtn) { alt = value; altBtn.textContent = value; altBtn.hidden = !value || sim.phase !== 'playing'; }
    for (const el of app.querySelectorAll(`[data-hud="${key}"]`)) {
      // Tên level bỏ bớt được khi màn hình hẹp, còn số thì không
      const cut = key === 'level' ? value.indexOf('.') : -1;
      if (cut < 0) { el.textContent = value; continue; }
      const name = document.createElement('i');
      name.textContent = value.slice(cut);
      el.replaceChildren(value.slice(0, cut), name);
    }
  });
  sim.bus.on('sfx', ({ name, pitch }) => audio.play(name, pitch));
  sim.bus.on('tone', ({ freq, vol }) => audio.tone(freq, vol));
  sim.bus.on('phase', (phase: Phase) => {
    $('hud').hidden = phase === 'menu';
    $('s-pause').hidden = phase !== 'paused';
    $('b-show').hidden = !tours[sim.level];
    $('s-over').hidden = phase !== 'over';
    if (altBtn) altBtn.hidden = phase !== 'playing' || !alt;
    if (phase !== 'playing') input.releaseAll();
    if (phase !== 'over') return;
    const i = sim.level;
    const l = levels[i];
    // Ghi lịch sử trước rồi mới cộng vào tiến trình, vì lịch sử lấy lượt cũ từ tiến trình ra: làm ngược lại thì ván này bị đếm hai lần
    log.close(sim.t, sim.score, true, sim.stars);
    save.runs += 1;
    save.secs = Math.round(save.secs + sim.t);
    save.last = Date.now();
    save.stars[i] = Math.max(save.stars[i] ?? 0, sim.stars);
    storage.setJson(KEY, save);
    const more = i + 1 < levels.length;
    $('s-over').innerHTML = `<p class="no">Level ${i + 1}. ${esc(l.name)}</p><h2>${esc(sim.result.title)}</h2><p class="final">${stars(sim.stars)}</p>
      ${l.after ? lines(l.after) : ''}
      <ul>${sim.result.lines.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      <p class="learn"><b>Điều vừa nhận ra.</b> ${esc(l.insight)}</p>
      ${more ? `<button class="go" id="o-next" type="button">Level ${i + 2}: ${esc(levels[i + 1].name)}</button>` : '<p class="tale">Hết rồi. Cảm ơn bạn đã đi tới cuối.</p>'}
      <div class="two"><button class="alt" id="o-again" type="button">Chơi lại</button><button class="alt" id="o-map" type="button">Về bản đồ</button></div>`;
    permit((box) => $('s-over').append(box));
    if (more) $('o-next').onclick = () => intro(i + 1);
    $('o-again').onclick = play;
    $('o-map').onclick = toMap;
    $(more ? 'o-next' : 'o-map').focus({ preventScroll: true });
  });
  for (const b of app.querySelectorAll<HTMLButtonElement>('.tool')) b.onclick = () => { b.blur(); sim.command(b.dataset.tool as string); };
  window.addEventListener('keydown', (e) => {
    const tool = meta.tools.find((x) => x[2] === e.code);
    if (tool && !e.ctrlKey && !e.metaKey) sim.command(tool[0]);
  });
  $('b-resume').onclick = () => sim.togglePause();
  $('b-pause').onclick = () => { $('b-pause').blur(); sim.togglePause(); };
  $('b-again').onclick = play;
  $('b-quit').onclick = toMap;
  const syncMute = (): void => { $('b-mute').textContent = audio.isMuted() ? 'Bật tiếng' : 'Tắt tiếng'; };
  syncMute();
  $('b-mute').onclick = () => { $('b-mute').blur(); audio.toggleMute(); syncMute(); };

  map();
  if (params.get('level')) intro(sim.level);
  const loop = new GameLoop(sim, input, (dt) => { hand.draw(dt); view.guided = hand.busy; view.render(dt); }, test);
  loop.coach = hand;
  window.addEventListener('resize', onResize);
  // Đóng trang hay đổi thẻ giữa level: gửi phần đã chơi. Chơi tiếp thì lượt đó được ghi đè
  window.addEventListener('pagehide', () => log.save(sim.t, sim.score, true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') log.save(sim.t, sim.score, true); if (document.visibilityState === 'hidden' && sim.phase === 'playing' && !test) sim.togglePause(); });
  void document.fonts?.load('700 20px "Baloo 2 Variable"', 'Điện áp').then(() => view.render(0));
  if (test || import.meta.env.DEV) {
    window.advanceTime = (ms) => loop.stepManual(ms);
    window.gameSim = sim;
    window.render_game_to_text = () => JSON.stringify({ game: meta.slug, phase: sim.phase, tick: sim.tick, ...sim.debug() });
  }
  loop.start();
  void flush(storage);
}
