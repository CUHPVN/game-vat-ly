import type { Sim } from '../core/sim';
import type { Input } from '../core/types';
import type { Seen, Spot, Step, Tour } from './types';

/** Ván chạy chậm lại chừng này trong lúc bàn tay đang chỉ, để người mới kịp đọc và làm theo. */
const SLOW = 0.4;
/** Chỉ mãi mà chưa làm theo thì thôi chậm, để ván không kéo lê. */
const PATIENCE = 14;
/** Khoảng nghỉ giữa hai bước, lúc hiện dấu đã làm được. */
const CHEER = 0.7;
/** Bấm lệch chừng này vẫn tính là bấm đúng chỗ bàn tay chỉ. */
const NEAR = 70;
const fresh = (mark: number): Seen => ({ t: 0, taps: 0, hits: 0, held: 0, now: 0, moved: 0, alt: 0, mark });

/** Diễn biến của một lượt chỉ tay. Không đụng tới màn hình, nên kiểm thử chạy được y như trong trang. */
export class TourRun<S extends Sim> {
  index = 0;
  spot: Spot | null = null;
  /** Đang hiện dấu đã làm được, tính bằng giây còn lại. */
  cheer = 0;
  private v: Seen;
  private last: { x: number; y: number } | null = null;

  constructor(readonly steps: Tour<S>, private readonly sim: S, /** Ván hôm nay thì không chạy chậm, để ai cũng như ai. */ private readonly fair = false) {
    this.v = fresh(steps[0]?.mark?.(sim) ?? 0);
    this.look();
  }

  get step(): Step<S> | undefined { return this.steps[this.index]; }
  get over(): boolean { return this.index >= this.steps.length && this.cheer <= 0; }
  /** Các bước bắt buộc đã xong, chỉ còn chuyện hiếm gặp. */
  get learnt(): boolean { return this.steps.slice(this.index).every((q) => q.later); }
  /** Độ nhanh của ván lúc này. */
  get pace(): number { return !this.fair && (this.spot || this.cheer > 0) && this.v.t < PATIENCE ? SLOW : 1; }

  private look(): void { this.spot = this.step && !this.sim.choice ? this.step.at(this.sim, this.v) : null; }

  /** Gọi sau mỗi nhịp của ván, với đúng input vừa dùng. */
  saw(i: Input, dt: number): void {
    if (this.sim.phase !== 'playing' || this.over) return;
    if (this.cheer > 0) {
      this.cheer -= dt;
      if (this.cheer > 0) return;
      this.v = fresh(this.step?.mark?.(this.sim) ?? 0);
      this.last = null;
      this.look();
      return;
    }
    const { step, v } = this;
    if (!step) return;
    if (this.spot) v.t += dt;
    if (i.usingPointer && this.last) v.moved += Math.hypot(i.x - this.last.x, i.y - this.last.y);
    this.last = { x: i.x, y: i.y };
    if (i.moveX || i.moveY) v.moved += 420 * dt;
    if (i.btnPressed) {
      v.taps += 1;
      const p = this.spot;
      if (p && (!i.ptrPressed || p.do === 'nút' || (p.do === 'kéo' ? Math.hypot(p.path[0][0] - i.x, p.path[0][1] - i.y) : Math.hypot(p.x - i.x, p.y - i.y)) < NEAR)) v.hits += 1;
    }
    if (i.altPressed) v.alt += 1;
    v.now = i.btnDown ? v.now + dt : 0;
    v.held = Math.max(v.held, v.now);
    if (step.done(this.sim, v)) {
      this.index += 1;
      this.cheer = CHEER;
      this.spot = null;
      return;
    }
    this.look();
  }
}
