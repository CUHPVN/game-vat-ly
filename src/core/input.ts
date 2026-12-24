import type { Input } from './types';

const BLOCKED = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

/** Gom chuột, chạm và bàn phím thành một `Input` mỗi nhịp; cạnh nhấn/nhả không bao giờ bị mất. */
export class InputManager {
  private readonly held = new Set<string>();
  private keys: string[] = [];
  private x = 480;
  private y = 270;
  private usingPointer = true;
  private ptr = { down: false, pressed: false, released: false };
  private space = { down: false, pressed: false, released: false };
  private alt = { down: false, pressed: false };
  private readonly offs: (() => void)[] = [];

  constructor(
    private readonly surface: HTMLElement,
    private readonly toWorld: (cx: number, cy: number) => { x: number; y: number },
    private readonly onPause: () => void,
    altButton: HTMLElement | null,
  ) {
    const on = <K extends keyof WindowEventMap>(
      target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void,
    ): void => {
      target.addEventListener(type, fn as EventListener);
      this.offs.push(() => target.removeEventListener(type, fn as EventListener));
    };
    on(window, 'keydown', (e) => {
      if (e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.code === 'Enter')) return;
      if (BLOCKED.has(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'Escape' || e.code === 'KeyP') this.onPause();
      this.held.add(e.code);
      this.keys.push(e.code);
      if (e.code === 'Space') {
        this.space.down = true;
        this.space.pressed = true;
      } else if (e.code === 'KeyE' || e.code === 'ShiftLeft') this.setAlt(true);
      if (BLOCKED.has(e.code) || /^Key[WASD]$/.test(e.code)) this.usingPointer = e.code === 'Space' && this.usingPointer;
    });
    on(window, 'keyup', (e) => {
      this.held.delete(e.code);
      if (e.code === 'Space' && this.space.down) {
        this.space.down = false;
        this.space.released = true;
      } else if (e.code === 'KeyE' || e.code === 'ShiftLeft') this.setAlt(false);
    });
    on(window, 'blur', () => this.releaseAll());
    on(surface, 'pointerdown', (e) => {
      this.move(e);
      if (e.button === 2) {
        this.setAlt(true);
        return;
      }
      this.ptr.down = true;
      this.ptr.pressed = true;
      try {
        surface.setPointerCapture(e.pointerId);
      } catch {
        // Con trỏ tổng hợp trong kiểm thử không capture được, bỏ qua.
      }
    });
    on(surface, 'pointermove', (e) => this.move(e));
    const up = (e: PointerEvent): void => {
      if (e.button === 2) this.setAlt(false);
      else if (this.ptr.down) {
        this.ptr.down = false;
        this.ptr.released = true;
      }
    };
    on(surface, 'pointerup', up);
    on(surface, 'pointercancel', up);
    on(surface, 'contextmenu', (e) => e.preventDefault());
    if (altButton) {
      on(altButton, 'pointerdown', (e) => {
        e.preventDefault();
        this.setAlt(true);
      });
      on(altButton, 'pointerup', () => this.setAlt(false));
      on(altButton, 'pointerleave', () => this.setAlt(false));
      on(altButton, 'pointercancel', () => this.setAlt(false));
    }
  }

  private setAlt(down: boolean): void {
    if (down && !this.alt.down) this.alt.pressed = true;
    this.alt.down = down;
  }

  private move(e: PointerEvent): void {
    const p = this.toWorld(e.clientX, e.clientY);
    this.x = p.x;
    this.y = p.y;
    this.usingPointer = true;
  }

  /** Nhả hết phím; dùng khi mất focus hoặc khi hộp chọn/tạm dừng hiện ra. */
  releaseAll(): void {
    this.held.clear();
    this.keys = [];
    if (this.ptr.down) this.ptr.released = true;
    if (this.space.down) this.space.released = true;
    this.ptr.down = false;
    this.space.down = false;
    this.ptr.pressed = false;
    this.space.pressed = false;
    this.alt.down = false;
    this.alt.pressed = false;
  }

  read(): Input {
    const has = (...codes: string[]): number => (codes.some((c) => this.held.has(c)) ? 1 : 0);
    const out: Input = {
      x: this.x,
      y: this.y,
      usingPointer: this.usingPointer,
      ptrDown: this.ptr.down,
      ptrPressed: this.ptr.pressed,
      ptrReleased: this.ptr.released,
      btnDown: this.ptr.down || this.space.down,
      btnPressed: this.ptr.pressed || this.space.pressed,
      btnReleased: this.ptr.released || this.space.released,
      altDown: this.alt.down,
      altPressed: this.alt.pressed,
      moveX: has('ArrowRight', 'KeyD') - has('ArrowLeft', 'KeyA'),
      moveY: has('ArrowDown', 'KeyS') - has('ArrowUp', 'KeyW'),
      keys: this.keys,
    };
    this.keys = [];
    this.ptr.pressed = this.ptr.released = false;
    this.space.pressed = this.space.released = false;
    this.alt.pressed = false;
    return out;
  }

  dispose(): void {
    for (const off of this.offs) off();
    this.offs.length = 0;
    this.surface.style.cursor = '';
  }
}
