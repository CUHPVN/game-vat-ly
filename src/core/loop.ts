import type { InputManager } from './input';
import type { Sim } from './sim';
import type { Input } from './types';

export const FIXED_DT = 1 / 60;
const MAX_FRAME_DELTA = 0.1;

/** Vòng lặp cố định 60 Hz (theo template) + bước thủ công cho kiểm thử tất định. */
export class GameLoop {
  /** Bàn tay đang chỉ cách chơi thì ván chạy chậm lại, và bàn tay được xem input của từng nhịp. */
  coach: { readonly pace: number; saw(i: Input, dt: number): void } | null = null;
  private rafId = 0;
  private last = 0;
  private acc = 0;

  constructor(
    private readonly sim: Sim,
    private readonly input: InputManager,
    private readonly draw: (dt: number) => void,
    private readonly manual: boolean,
  ) {}

  private readonly frame = (now: number): void => {
    this.rafId = requestAnimationFrame(this.frame);
    if (document.visibilityState === 'hidden') {
      this.last = now;
      return;
    }
    const delta = this.last === 0 ? 0 : Math.min(MAX_FRAME_DELTA, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.acc += delta;
    while (this.acc >= FIXED_DT) {
      this.step();
      this.acc -= FIXED_DT;
    }
    this.draw(delta);
  };

  private step(): void {
    if (this.sim.thaw()) return;
    const i = this.input.read();
    this.sim.update(FIXED_DT * (this.coach?.pace ?? 1), i);
    this.coach?.saw(i, FIXED_DT);
  }

  start(): void {
    this.draw(0);
    if (!this.manual) this.rafId = requestAnimationFrame(this.frame);
  }

  stepManual(ms: number): void {
    const steps = Math.max(1, Math.round(ms / (FIXED_DT * 1000)));
    for (let i = 0; i < steps; i++) this.step();
    this.draw(Math.min(0.1, ms / 1000));
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
  }
}
