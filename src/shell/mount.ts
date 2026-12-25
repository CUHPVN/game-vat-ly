import './style.css';
import { AudioEngine } from '../core/audio';
import { InputManager } from '../core/input';
import { GameLoop } from '../core/loop';
import type { Sim } from '../core/sim';
import { SafeStorage } from '../core/storage';
import type { Choice, GameMeta, Phase } from '../core/types';
import { MEDAL_NAMES, medalAt, medalsOf, nextGame, saveDay } from '../games/progress';
import { type Campaign, DIRECTIONS } from '../core/campaign';
import { campaignScreen } from './campaign';
import type { View } from './view';

declare global {
  interface Window {
    advanceTime?: (ms: number) => void;
    render_game_to_text?: () => string;
    chooseOption?: (i: number) => void;
    /** Chỉ có ở chế độ kiểm thử. */
    gameSim?: Sim;
    campaign?: Campaign;
  }
}

const hudChips = (list: readonly { key: string; label: string }[]): string => list.map((h) => `<span class="chip">${esc(h.label)} <b data-hud="${h.key}">–</b></span>`).join('');
export const esc = (s: string): string => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);

/** Dựng DOM (menu, HUD, tạm dừng, chọn nâng cấp, kết thúc) quanh một cặp mô phỏng + lớp vẽ. */
export function mount<S extends Sim>(
  meta: GameMeta,
  createSim: (meta: GameMeta, storage: SafeStorage, seed: number) => S,
  createView: (sim: S) => View<S>,
  createCampaign?: (sim: S, storage: SafeStorage) => Campaign<S>,
): void {
  const params = new URLSearchParams(location.search);
  const test = params.get('test') === '1';
  const seed = Number(params.get('seed')) || (test ? 42 : Date.now() % 1_000_000);
  const storage = new SafeStorage();
  const audio = new AudioEngine(storage);
  const sim = createSim(meta, storage, seed);
  sim.prime();
  const camp = createCampaign?.(sim, storage);
  document.title = `${meta.title} – Phòng chơi RLC`;

  const app = document.getElementById('app');
  if (!app) throw new Error('Thiếu #app');
  const t = meta.theme;
  for (const [k, v] of Object.entries({ bg: t.bg, panel: t.panel, ink: t.ink, accent: t.accent, 'accent-ink': t.accentInk })) {
    document.documentElement.style.setProperty(`--${k}`, v);
  }
  app.innerHTML = `
    <div id="stage"></div>
    <header id="hud" hidden>
      <div class="chips" id="hud-chips">${hudChips(meta.hud)}</div>
      <div class="chips">
        <button class="chip btn" id="b-mute" type="button"></button>
        <button class="chip btn" id="b-pause" type="button">Dừng</button>
      </div>
    </header>
    ${meta.altButton || createCampaign ? `<button id="b-alt" type="button" hidden>${esc(meta.altButton ?? '')}</button>` : ''}
    <section class="card" id="s-menu">
      <div class="head"><a class="back" href="./index.html">Tất cả game</a>
      <h1>${esc(meta.title)}</h1>
      <p class="tag">${esc(meta.tagline)}</p></div>
      <ol class="how">${meta.how.map((h) => `<li>${h}</li>`).join('')}</ol>
      <div class="foot"><button class="go" id="b-start" type="button">Chơi</button>${camp ? `<button class="alt long" id="b-camp" type="button"><b>${esc(camp.title)}</b><span>${DIRECTIONS[camp.dir]}, chơi dài, có lưu tiến trình</span></button>` : ''}
      <p class="medals" id="m-medals"></p>
      <p class="src">Từ bài: <a href="./bai-hoc.html#${meta.slug}">${esc(meta.lesson)}</a> <span>(${esc(meta.lessonRef)})</span></p></div>
    </section>
    <section class="card small" id="s-pause" hidden>
      <h2>Tạm dừng</h2>
      <button class="go" id="b-resume" type="button">Chơi tiếp</button>
      <button class="alt" id="b-again" type="button">Chơi lại từ đầu</button>
      <button class="alt" id="b-quit" type="button" hidden>Về bản đồ</button>
      <a class="alt" href="./index.html">Về danh sách game</a>
    </section>
    <section class="card wide" id="s-choice" hidden>
      <h2 id="c-title"></h2><p class="tag" id="c-sub"></p><div id="c-opts"></div>
    </section>
    <section class="card" id="s-over" hidden>
      <div class="res"><h2 id="o-title"></h2>
      <p class="final"><b id="o-score"></b> <span id="o-unit">${esc(meta.scoreUnit ?? 'điểm')}</span></p>
      <p class="best" id="o-best"></p>
      <p class="medals" id="o-medals"></p>
      <ul id="o-lines"></ul></div><div class="act">
      <p class="learn">${meta.learn}</p>
      <button class="go" id="b-next" type="button" hidden></button>
      <button class="go" id="b-restart" type="button">Chơi lại</button>
      <button class="alt" id="b-map" type="button" hidden>Về bản đồ</button>
      <div class="more" id="o-more"><a class="alt" href="./bai-hoc.html#${meta.slug}">Xem bài học</a><a class="alt" href="./${nextGame(meta.slug).slug}.html">Tiếp: ${esc(nextGame(meta.slug).title)}</a><a class="alt" href="./index.html">Tất cả game</a></div></div>
    </section>
    ${camp ? '<section class="camp" id="s-camp" hidden></section>' : ''}
    <p id="toast" role="status" hidden></p>
    <p id="rotate">Xoay ngang điện thoại để chơi dễ hơn</p>`;

  const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
  const stage = $('stage');
  const view = createView(sim);
  stage.appendChild(view.canvas);
  view.resize();
  const altBtn = document.getElementById('b-alt');
  const input = new InputManager(view.canvas, view.toWorld, () => sim.togglePause(), altBtn);

  const altLabel = (): string => (sim.extended ? camp?.altButton : meta.altButton) ?? '';
  const syncMute = (): void => {
    $('b-mute').textContent = audio.isMuted() ? 'Bật tiếng' : 'Tắt tiếng';
  };
  syncMute();

  sim.bus.on('hud', ({ key, value }) => {
    for (const el of app.querySelectorAll(`[data-hud="${key}"]`)) el.textContent = value;
  });
  // Huy chương: mốc nào đã có thì tô màu, qua mốc mới giữa ván thì báo ngay
  const marks = medalsOf(meta.slug);
  const medals = (score: number): string => marks.map((m, i) => `<span class="medal m${i} ${score >= m ? 'on' : ''}">${MEDAL_NAMES[i]} ${m.toLocaleString('vi-VN')}</span>`).join('');
  let had = 0;
  let toastEnd = 0;
  $('m-medals').innerHTML = medals(sim.best);
  sim.bus.on('hud', ({ key }) => {
    if (key !== 'score' || sim.phase !== 'playing' || sim.extended) return;
    const now = medalAt(meta.slug, sim.score);
    if (now <= had) return;
    had = now;
    const el = $('toast');
    el.textContent = `Huy chương ${MEDAL_NAMES[now - 1].toLowerCase()}!`;
    el.className = `m${now - 1}`;
    el.hidden = false;
    audio.play('win', 1.25);
    window.clearTimeout(toastEnd);
    toastEnd = window.setTimeout(() => { el.hidden = true; }, 2200);
  });
  sim.bus.on('sfx', ({ name, pitch }) => audio.play(name, pitch));
  sim.bus.on('tone', ({ freq, vol }) => audio.tone(freq, vol));
  sim.bus.on('phase', (phase: Phase) => {
    $('hud').hidden = phase === 'menu';
    $('s-menu').hidden = phase !== 'menu';
    $('s-pause').hidden = phase !== 'paused';
    $('s-over').hidden = phase !== 'over';
    if (altBtn) altBtn.hidden = phase !== 'playing' || !altLabel();
    if (phase !== 'playing') input.releaseAll();
    if (phase === 'over' && screen && sim.extended) {
      $('toast').hidden = true;
      screen.over();
    } else if (phase === 'over') {
      $('o-title').textContent = sim.result.title;
      $('o-score').textContent = sim.score.toLocaleString('vi-VN');
      $('o-best').textContent = sim.newBest ? 'Kỉ lục mới!' : `Kỉ lục: ${sim.best.toLocaleString('vi-VN')}`;
      const got = medalAt(meta.slug, Math.max(sim.best, sim.score));
      $('o-medals').innerHTML = medals(Math.max(sim.best, sim.score)) + (got < 3 ? `<span class="goal">Còn ${(marks[got] - sim.score).toLocaleString('vi-VN')} ${esc(meta.scoreUnit ?? 'điểm')} nữa là ${MEDAL_NAMES[got].toLowerCase()}</span>` : '');
      $('toast').hidden = true;
      saveDay(storage, meta.slug, sim.score);
      $('o-lines').innerHTML = sim.result.lines.map((l) => `<li>${esc(l)}</li>`).join('');
      $('b-restart').focus({ preventScroll: true });
    }
  });
  sim.bus.on('choice', (choice: Choice | null) => {
    $('s-choice').hidden = !choice;
    if (altBtn) altBtn.hidden = !!choice || sim.phase !== 'playing' || !altLabel();
    if (!choice) return;
    input.releaseAll();
    $('c-title').textContent = choice.title;
    $('c-sub').textContent = choice.sub;
    $('c-opts').innerHTML = choice.options
      .map((o, i) => `<button class="opt" type="button" data-i="${i}" ${o.disabled ? 'disabled' : ''}>
        <span class="ico">${esc(o.icon)}</span><b>${esc(o.title)}</b><span>${esc(o.desc)}</span>
        ${o.price ? `<em>${esc(o.price)}</em>` : ''}</button>`)
      .join('');
  });
  $('c-opts').addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.opt');
    if (btn) sim.choose(Number(btn.dataset.i));
  });
  window.addEventListener('keydown', (e) => {
    const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (n && sim.choice && sim.phase === 'playing') sim.choose(Number(n[1]) - 1);
  });

  const begin = (): void => {
    audio.unlock();
    (document.activeElement as HTMLElement | null)?.blur();
    if (!test) sim.seed = Date.now() % 1_000_000;
    input.releaseAll();
    had = medalAt(meta.slug, sim.best);
    if (sim.extended && camp?.now) camp.play(camp.now); else sim.start();
  };
  $('b-start').onclick = begin;
  $('b-restart').onclick = begin;
  $('b-again').onclick = begin;
  $('b-resume').onclick = () => sim.togglePause();
  $('b-pause').onclick = () => {
    $('b-pause').blur();
    sim.togglePause();
  };
  $('b-mute').onclick = () => {
    $('b-mute').blur();
    audio.toggleMute();
    syncMute();
  };

  /** Đổi thanh chỉ số và nút phụ theo chế độ đang chơi. */
  const dress = (): void => {
    $('hud-chips').innerHTML = hudChips((sim.extended && camp?.hud) || meta.hud);
    if (altBtn) altBtn.textContent = altLabel();
    for (const id of ['b-quit', 'b-map']) $(id).hidden = !sim.extended;
    $('o-more').hidden = sim.extended;
    $('o-medals').hidden = sim.extended;
    if (!sim.extended) { $('b-next').hidden = true; $('b-restart').className = 'go'; }
  };
  const screen = camp && campaignScreen(camp, {
    root: $('s-camp'), audio,
    play: (st) => {
      audio.unlock();
      (document.activeElement as HTMLElement | null)?.blur();
      if (!test) sim.seed = Date.now() % 1_000_000;
      input.releaseAll();
      sim.extended = true;
      dress();
      camp.play(st);
    },
    close: () => { camp.leave(); sim.toMenu(); dress(); view.render(0); },
  });
  if (screen) {
    $('b-camp').onclick = () => { audio.unlock(); screen.open(); };
    $('b-quit').onclick = $('b-map').onclick = () => { camp?.settle(true); sim.toMenu(); screen.open(); };
    if (location.hash === '#dai') screen.open();
  }

  const loop = new GameLoop(sim, input, (dt) => view.render(dt), test);
  const onResize = (): void => {
    view.resize();
    view.render(0);
  };
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && sim.phase === 'playing' && !test) sim.togglePause();
  });
  void document.fonts?.load('700 20px "Baloo 2 Variable"', 'Điện áp').then(() => view.render(0));

  if (test || import.meta.env.DEV) {
    window.advanceTime = (ms) => loop.stepManual(ms);
    window.chooseOption = (i) => sim.choose(i);
    window.gameSim = sim;
    window.campaign = camp as Campaign | undefined;
    window.render_game_to_text = () =>
      JSON.stringify({ game: meta.slug, phase: sim.phase, tick: sim.tick, score: sim.score, choice: sim.choice?.title ?? null, ...sim.debug() });
  }
  loop.start();
  window.addEventListener('beforeunload', () => {
    loop.dispose();
    input.dispose();
    audio.dispose();
    sim.bus.clear();
  }, { once: true });
}
