import './style.css';
import { paper, watchLook } from './look';
import { Turn } from './turn';
import { AudioEngine } from '../core/audio';
import { InputManager } from '../core/input';
import { GameLoop } from '../core/loop';
import type { Sim } from '../core/sim';
import { SafeStorage } from '../core/storage';
import type { Choice, GameMeta, Phase } from '../core/types';
import { daily, dailySeed, dayOf, MEDAL_NAMES, medalAt, medalLine, medalsOf, saveDay } from '../games/progress';
import { type Play, readBook, Recorder, vote } from '../games/history';
import { askBox } from '../net/ask';
import { nick } from '../net/names';
import { board, consent, drop, flush, me, online } from '../net/net';
import { nextUp } from '../games/recommend';
import { GAMES } from '../games/registry';
import { type Campaign, DIRECTIONS } from '../core/campaign';
import { campaignScreen } from './campaign';
import { say } from './words';
import { guideHtml } from '../guide/render';
import { GuideSheet } from '../guide/sheet';
import type { Guide } from '../guide/types';
import { Hand } from '../tour/hand';
import type { Tour } from '../tour/types';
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
  guide: Guide,
  tour: Tour<S>,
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
  const log = new Recorder(storage, meta.slug);
  // Vào game từ gợi ý hay từ ba game hôm nay, chỉ tính cho lượt đầu
  const from = ({ g: 'g', n: 'n' } as const)[params.get('tu') ?? ''];
  let first = 0;
  let last: Play | null = null;
  const report = (p: Play, left: boolean): void => {
    first ||= p.at;
    last = p;
    drop(storage, { ...p, ...(from && p.at === first ? { src: from } : {}) });
    void flush(storage, left);
  };
  log.onWrite = report;
  /** Đang ở ván hôm nay thì trả về ngày đó. */
  const dayGame = (d = dayOf(new Date())): string => (daily(d).some((g) => g.slug === meta.slug) ? d : '');
  const dayMode = (): string => (location.hash === '#ngay' ? dayGame() : '');
  document.title = `${meta.title} – Phòng chơi RLC`;

  const app = document.getElementById('app');
  if (!app) throw new Error('Thiếu #app');
  const t = meta.theme;
  watchLook(storage, (look) => {
    for (const [k, v] of Object.entries({ bg: t.bg, ...paper(t, look), accent: t.accent, 'accent-ink': t.accentInk })) document.documentElement.style.setProperty(`--${k}`, v);
  });
  app.innerHTML = `
    <div id="stage"></div>
    <header id="hud" hidden>
      <div class="chips" id="hud-chips">${hudChips(meta.hud)}</div>
      <div class="chips">
        <button class="chip btn" id="b-skip" type="button" hidden>Bỏ qua chỉ tay</button>
        <button class="chip btn" id="b-mute" type="button"></button>
        <button class="chip btn" id="b-pause" type="button">Dừng</button>
      </div>
    </header>
    ${meta.altButton || createCampaign ? `<button id="b-alt" type="button" hidden>${esc(meta.altButton ?? '')}</button>` : ''}
    <section class="card" id="s-menu">
      <div class="head"><a class="back" href="./index.html">Tất cả game</a>
      <h1>${esc(meta.title)}</h1>
      <p class="tag">${esc(meta.tagline)}</p></div>
      <div class="brief"><ol class="how">${meta.how.map((h) => `<li>${say(h, meta.altButton)}</li>`).join('')}</ol>
      <div class="two"><button class="alt" id="b-guide" type="button">Hướng dẫn đầy đủ</button><button class="alt" id="b-point" type="button">Chỉ tay cho tôi</button></div></div>
      <div class="foot"><p id="m-day" hidden></p><button class="go" id="b-start" type="button">Chơi</button>${camp ? `<button class="alt long" id="b-camp" type="button"><b>${esc(camp.title)}</b><span>Chế độ dài: ${DIRECTIONS[camp.dir]}, có lưu tiến trình</span></button>` : ''}
      <p class="medals" id="m-medals"></p>
      <p class="src">Từ bài: <a href="./bai-hoc.html#${meta.slug}">${esc(meta.lesson)}</a> <span>(${esc(meta.lessonRef)})</span></p></div>
    </section>
    <section class="card small" id="s-pause" hidden>
      <h2>Tạm dừng</h2>
      <button class="go" id="b-resume" type="button">Chơi tiếp</button>
      <button class="alt" id="b-help" type="button">Hướng dẫn</button>
      <button class="alt" id="b-show" type="button">Chỉ tay cho tôi</button>
      <button class="alt" id="b-again" type="button">Chơi lại từ đầu</button>
      <button class="alt" id="b-quit" type="button" hidden>Về bản đồ</button>
      <button class="alt" id="b-turn" type="button" hidden></button>
      <a class="alt" href="./index.html">Tất cả game</a>
    </section>
    <section class="card wide" id="s-choice" hidden>
      <h2 id="c-title"></h2><p class="tag" id="c-sub"></p><div id="c-opts"></div>
    </section>
    <section class="card" id="s-over" hidden>
      <div class="res"><h2 id="o-title"></h2>
      <p class="final"><b id="o-score"></b> <span id="o-unit">${esc(meta.scoreUnit ?? 'điểm')}</span></p>
      <p class="best" id="o-best"></p>
      <div id="o-rank" role="status" hidden></div>
      <p class="medals" id="o-medals"></p>
      <ul id="o-lines"></ul>
      <p class="vote" role="group" aria-label="Bạn thấy game này thế nào"><span>Bạn thấy game này:</span><button type="button" data-v="1">Hay</button><button type="button" data-v="-1">Không hợp</button></p></div><div class="act">
      <p class="learn">${meta.learn}</p>
      <button class="go" id="b-next" type="button" hidden></button>
      <button class="go" id="b-restart" type="button">Chơi lại</button>
      <button class="alt" id="b-map" type="button" hidden>Về bản đồ</button>
      <div class="more" id="o-more"><a class="alt" href="./bai-hoc.html#${meta.slug}">Bài học</a><a class="alt" id="o-tip" href="./index.html"></a><a class="alt" href="./index.html">Tất cả game</a></div></div>
    </section>
    ${camp ? '<section class="camp" id="s-camp" hidden></section>' : ''}
    <p id="toast" role="status" hidden></p>
    <p id="rotate">Xoay ngang điện thoại để chơi dễ hơn</p>`;

  const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
  const stage = $('stage');
  const view = createView(sim);
  stage.appendChild(view.canvas);
  view.resize();
  const onResize = (): void => {
    view.resize();
    view.render(0);
  };
  const turn = new Turn(storage, app, () => { view.tilted = turn.tilted; onResize(); });
  /** Nút đổi hướng và lời nhắc chỉ có nghĩa trên điện thoại. */
  const turnText = (): void => {
    $('b-turn').hidden = !turn.phone;
    $('b-turn').textContent = turn.tall ? 'Chơi ngang màn hình' : 'Chơi dọc màn hình';
    $('rotate').hidden = turn.phone && turn.tall;
    if (turn.phone) $('rotate').textContent = 'Bấm Chơi là màn hình chuyển sang ngang';
  };
  turnText();
  $('b-turn').onclick = () => { turn.flip(); turnText(); };
  let turning = false;
  /** Chuyển sang ngang xong mới vào ván, để không mất mấy giây đầu. */
  const whenWide = (go: () => void): void => {
    if (turning) return;
    audio.unlock();
    (document.activeElement as HTMLElement | null)?.blur();
    const ready = turn.start();
    if (!ready) { go(); return; }
    turning = true;
    void ready.then(() => { turning = false; go(); });
  };
  const altBtn = document.getElementById('b-alt');
  const sheet = new GuideSheet(app, meta.title, () => guideHtml({ guide, hud: meta.hud, altButton: meta.altButton ?? camp?.altButton, goals: [medalLine(meta.slug, meta.scoreUnit)], inGame: true }), { can: () => !sim.extended, go: () => again() });
  $('b-guide').onclick = () => sheet.open();
  const hand = new Hand(app, view.canvas, sim, storage, meta.slug, $('b-skip'), meta.altButton);
  /** Người chơi vừa nhờ chỉ lại, dù đã biết chơi. */
  let forced = false;
  /** Nhờ chỉ lại: đang dừng thì chỉ tiếp trong ván đó, ở màn đầu thì vào ván mới. */
  const again = (): void => {
    forced = true;
    if (sim.phase === 'paused') { sim.togglePause(); point(''); } else begin();
  };
  $('b-point').onclick = again;
  $('b-show').onclick = again;
  /** Bàn tay chỉ cách chơi ở những ván đầu, cho tới khi làm theo hết hoặc bấm bỏ qua. */
  const point = (day: string): void => {
    const want = !sim.extended && (forced || (!hand.known() && (!test || params.get('tay') === '1')));
    forced = false;
    if (want) hand.begin(tour, '', !!day); else hand.stop();
  };
  $('b-help').onclick = () => sheet.open(sim.extended);
  const input = new InputManager(view.canvas, view.toWorld, () => sim.togglePause(), altBtn);

  /** Gợi ý game kế tiếp, tính lại mỗi khi người chơi xong ván hoặc chấm game. */
  const suggest = (): void => {
    const tip = nextUp(storage, meta.slug);
    const a = $<HTMLAnchorElement>('o-tip');
    a.href = tip.href;
    a.title = tip.why;
    a.innerHTML = `<span>Thử ${esc(GAMES[tip.slug].title)}<small>${esc(tip.tag)}</small></span>`;
    const v = readBook(storage).by[meta.slug]?.v ?? 0;
    for (const b of app.querySelectorAll<HTMLButtonElement>('.vote button')) b.setAttribute('aria-pressed', String(Number(b.dataset.v) === v));
  };
  for (const b of app.querySelectorAll<HTMLButtonElement>('.vote button')) b.onclick = () => {
    const v = b.getAttribute('aria-pressed') === 'true' ? 0 : (Number(b.dataset.v) as 1 | -1);
    vote(storage, meta.slug, v);
    drop(storage, null, [meta.slug, v]);
    void flush(storage);
    audio.play('click');
    suggest();
  };

  /** Dòng nói về ván hôm nay ở menu, và chỗ đổi qua lại với ván thường. */
  const dayLine = (): void => {
    const el = $('m-day');
    const on = dayMode();
    el.hidden = !dayGame();
    el.innerHTML = on
      ? `<b>Ván hôm nay.</b> Ai cũng gặp đúng ván này${online() ? ', điểm cao nhất của bạn lên bảng xếp hạng' : ''}. <a href="#">Chơi ván thường</a>`
      : `Đây là một trong ba game hôm nay, ai cũng gặp cùng một ván. <a href="#ngay">Chơi ván hôm nay</a>`;
  };
  $('m-day').addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, '', a.getAttribute('href') === '#ngay' ? '#ngay' : location.pathname + location.search);
    dayLine();
  });
  dayLine();
  /** Hạng của ván vừa xong. Chưa hỏi gửi số liệu thì hỏi ở đây, vì đây là lúc câu hỏi có nghĩa. */
  let asked = 0;
  const showRank = async (day: string): Promise<void> => {
    const el = $('o-rank');
    const mine = ++asked;
    const said = consent(storage);
    el.hidden = !day || !online() || said === 'no';
    if (el.hidden) return;
    if (!said) {
      el.replaceChildren(askBox(storage, 'Đưa điểm này lên bảng xếp hạng nhé?', (yes) => { if (yes && last) report(last, false); void showRank(day); }));
      return;
    }
    el.textContent = 'Đang xếp hạng…';
    try {
      const sent = await flush(storage);
      const g = sent ? (await board(storage, day)).games.find((q) => q.g === meta.slug) : undefined;
      if (mine !== asked) return;
      const who = me(storage);
      el.innerHTML = g?.me && who ? `Hạng <b>${g.me.rank}</b> trên ${g.count} người hôm nay, tên bạn là ${esc(nick(who.n))}. <a href="./xep-hang.html">Xem bảng</a>` : sent ? 'Ván này không lên bảng.' : 'Chưa nối được máy chủ. Điểm đã cất lại, lần sau tự gửi.';
    } catch {
      if (mine === asked) el.textContent = 'Chưa nối được máy chủ. Điểm đã cất lại, lần sau tự gửi.';
    }
  };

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
      log.close(sim.t, sim.score, true, screen.over());
      suggest();
      void showRank('');
    } else if (phase === 'over') {
      $('o-title').textContent = sim.result.title;
      $('o-score').textContent = sim.score.toLocaleString('vi-VN');
      $('o-best').textContent = sim.newBest ? 'Kỉ lục mới!' : `Kỉ lục: ${sim.best.toLocaleString('vi-VN')}`;
      const got = medalAt(meta.slug, Math.max(sim.best, sim.score));
      $('o-medals').innerHTML = medals(Math.max(sim.best, sim.score)) + (got < 3 ? `<span class="goal">Còn ${(marks[got] - sim.score).toLocaleString('vi-VN')} ${esc(meta.scoreUnit ?? 'điểm')} nữa là ${MEDAL_NAMES[got].toLowerCase()}</span>` : '');
      $('toast').hidden = true;
      saveDay(storage, meta.slug, sim.score);
      log.close(sim.t, sim.score, true);
      suggest();
      void showRank(last?.d ?? '');
      $('o-lines').innerHTML = sim.result.lines.map((l) => `<li>${esc(say(l, meta.altButton))}</li>`).join('');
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

  const begin = (): void => whenWide(() => {
    if (!test) sim.seed = Date.now() % 1_000_000;
    const day = sim.extended ? '' : dayMode();
    if (day) sim.seed = dailySeed(day, meta.slug);
    input.releaseAll();
    had = medalAt(meta.slug, sim.best);
    log.close(sim.t, sim.score);
    log.open(sim.extended ? camp?.now?.name : '', Date.now(), day);
    if (sim.extended && camp?.now) camp.play(camp.now); else sim.start();
    point(day);
  });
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
    $('b-show').hidden = sim.extended;
    $('o-more').hidden = sim.extended;
    $('o-medals').hidden = sim.extended;
    if (!sim.extended) { $('b-next').hidden = true; $('b-restart').className = 'go'; }
  };
  const screen = camp && campaignScreen(camp, {
    root: $('s-camp'), audio,
    play: (st) => whenWide(() => {
      if (!test) sim.seed = Date.now() % 1_000_000;
      input.releaseAll();
      sim.extended = true;
      log.close(sim.t, sim.score);
      log.open(st.name);
      dress();
      camp.play(st);
      hand.stop();
    }),
    close: () => { camp.leave(); sim.toMenu(); dress(); view.render(0); },
    guide: () => sheet.open(true),
  });
  if (screen) {
    $('b-camp').onclick = () => { audio.unlock(); screen.open(); };
    $('b-quit').onclick = $('b-map').onclick = () => { log.close(sim.t, sim.score); camp?.settle(true); sim.toMenu(); screen.open(); };
    if (location.hash === '#dai') screen.open();
  }

  const loop = new GameLoop(sim, input, (dt) => { hand.draw(dt); view.guided = hand.busy; view.render(dt); }, test);
  loop.coach = hand;
  window.addEventListener('resize', onResize);
  // Đóng trang, đổi thẻ hay bấm về danh sách giữa ván: ghi phần đã chơi. Chơi tiếp thì lượt đó được ghi đè
  window.addEventListener('pagehide', () => log.save(sim.t, sim.score, true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') log.save(sim.t, sim.score, true);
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
