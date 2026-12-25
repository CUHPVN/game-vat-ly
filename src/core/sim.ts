import { EventBus } from './eventBus';
import { SeededRng } from './rng';
import type { SafeStorage } from './storage';
import type { Choice, ChoiceOption, Fx, GameMeta, Input, Phase, Result, SfxName, SimEvents } from './types';

/**
 * Lớp nền cho mọi game: thuần TypeScript, không DOM, không Canvas, không Math.random().
 * HUD, âm thanh và hiệu ứng chỉ đi ra ngoài qua EventBus.
 */
export abstract class Sim {
  readonly bus = new EventBus<SimEvents>();
  readonly rng: SeededRng;
  phase: Phase = 'menu';
  choice: Choice | null = null;
  result: Result = { title: '', lines: [] };
  t = 0;
  tick = 0;
  score = 0;
  best: number;
  newBest = false;
  /** Đang ở chế độ chơi dài: không đụng tới kỉ lục và huy chương của chế độ cơ bản. */
  extended = false;
  private frozen = 0;
  private readonly hudCache = new Map<string, string>();
  private onChoose: ((index: number) => void) | null = null;

  constructor(readonly meta: GameMeta, protected readonly storage: SafeStorage, public seed = 1337) {
    this.rng = new SeededRng(seed);
    this.best = storage.getNumber(this.key('best'), 0);
  }

  protected abstract init(): void;
  protected abstract step(dt: number, input: Input): void;
  /** Trạng thái rút gọn cho kiểm thử tự động. */
  abstract debug(): Record<string, unknown>;

  protected key(name: string): string {
    return `rlc_${this.meta.slug}_${name}`;
  }

  /** Dựng sẵn màn chơi để vẽ sau menu, gọi trước khi có ai nghe bus. */
  prime(): void {
    this.rng.reset(this.seed);
    this.init();
    this.choice = null;
    this.onChoose = null;
    this.hudCache.clear();
  }

  start(): void {
    this.rng.reset(this.seed);
    // Thanh chỉ số có thể vừa được dựng lại, nên ván nào cũng báo lại từ đầu
    this.hudCache.clear();
    this.t = 0;
    this.tick = 0;
    this.score = 0;
    this.newBest = false;
    this.frozen = 0;
    this.setChoice(null);
    this.setPhase('playing');
    this.init();
    this.hud('score', '0');
    this.sfx('start');
  }

  /** Rời ván đang chơi, về lại menu. */
  toMenu(): void {
    this.setChoice(null);
    this.tone(0, 0);
    this.setPhase('menu');
  }

  togglePause(): void {
    if (this.phase === 'playing') this.setPhase('paused');
    else if (this.phase === 'paused') this.setPhase('playing');
    else return;
    this.tone(0, 0);
    this.sfx('pause');
  }

  update(dt: number, input: Input): void {
    if (this.phase !== 'playing' || this.choice) return;
    this.t += dt;
    this.tick += 1;
    this.step(dt, input);
  }

  choose(index: number): void {
    const option = this.choice?.options[index];
    if (!option || option.disabled || !this.onChoose) return;
    const handler = this.onChoose;
    this.setChoice(null);
    this.sfx('power');
    handler(index);
  }

  protected ask(title: string, sub: string, options: ChoiceOption[], onChoose: (i: number) => void): void {
    this.onChoose = onChoose;
    this.tone(0, 0);
    this.setChoice({ title, sub, options });
  }

  /** Khựng hình vài nhịp để cú va chạm có lực. Vòng lặp gọi `thaw()` mỗi nhịp. */
  protected hitStop(frames: number): void {
    this.frozen = Math.max(this.frozen, frames);
  }

  thaw(): boolean {
    if (this.frozen <= 0 || this.phase !== 'playing') return false;
    this.frozen -= 1;
    return true;
  }

  protected addScore(points: number): void {
    this.setScore(this.score + points);
  }

  protected setScore(value: number): void {
    this.score = Math.round(value);
    this.hud('score', this.score.toLocaleString('vi-VN'));
  }

  protected end(title: string, lines: string[], win = false): void {
    if (this.phase === 'over') return;
    if (this.score > this.best && !this.extended) {
      this.best = this.score;
      this.newBest = true;
      this.storage.setNumber(this.key('best'), this.best);
    }
    this.result = { title, lines };
    this.tone(0, 0);
    this.sfx(win ? 'win' : 'over');
    this.setPhase('over');
  }

  /** Chỉ phát sự kiện khi giá trị thật sự đổi, nên HUD không phải dò mỗi khung hình. */
  protected hud(key: string, value: string | number): void {
    const text = String(value);
    if (this.hudCache.get(key) === text) return;
    this.hudCache.set(key, text);
    this.bus.emit('hud', { key, value: text });
  }

  protected sfx(name: SfxName, pitch = 1): void {
    this.bus.emit('sfx', { name, pitch });
  }

  protected tone(freq: number, vol: number): void {
    this.bus.emit('tone', { freq, vol });
  }

  protected fx(kind: string, x: number, y: number, extra: Omit<Fx, 'kind' | 'x' | 'y'> = {}): void {
    this.bus.emit('fx', { kind, x, y, ...extra });
  }

  private setPhase(next: Phase): void {
    this.phase = next;
    this.bus.emit('phase', next);
  }

  private setChoice(next: Choice | null): void {
    if (this.choice === next) return;
    this.choice = next;
    this.bus.emit('choice', next);
  }
}
