import type { SafeStorage } from '../core/storage';

export const TURN_KEY = 'rlc_xoay';
/** `lock` chưa có trong thư viện kiểu, và Safari trên iPhone cũng không có. */
type Lockable = ScreenOrientation & { lock?: (to: 'landscape') => Promise<void> };
const is = (q: string): boolean => typeof matchMedia === 'function' && matchMedia(q).matches;
const upright = (): boolean => is('(orientation: portrait)');
export const isPhone = (): boolean => is('(pointer: coarse)') && Math.min(screen.width, screen.height) < 600;
const wait = (ms: number): Promise<void> => new Promise((ok) => { window.setTimeout(ok, ms); });

/**
 * Cảnh chơi khổ ngang, cầm dọc thì chỉ còn bằng một phần ba màn hình. Nên bấm Chơi trên điện thoại là chuyển sang ngang:
 * máy cho khoá hướng (Android) thì mở toàn màn hình rồi khoá, máy không cho (iPhone) thì vẽ nghiêng cả trang 90 độ,
 * người chơi xoay máy là vừa, kể cả khi máy đang tắt tự xoay. Xoay máy mà trang tự xoay theo thì thôi không nghiêng nữa.
 */
export class Turn {
  readonly phone = isPhone();
  tilted = false;
  private going = false;

  constructor(private readonly st: SafeStorage, private readonly app: HTMLElement, private readonly changed: () => void) {
    if (this.phone) matchMedia('(orientation: portrait)').addEventListener('change', () => this.fit());
  }

  /** Người chơi có thể chọn cầm dọc ở bảng Tạm dừng. */
  get tall(): boolean { return this.st.getItem(TURN_KEY) === 'doc'; }

  /** Gọi ngay trong lúc bấm nút, vì trình duyệt chỉ cho mở toàn màn hình khi đó. Trả về null nếu không phải chờ. */
  start(): Promise<void> | null {
    if (!this.phone || this.tall) return null;
    const root = document.documentElement;
    const lock = (screen.orientation as Lockable | undefined)?.lock;
    if (typeof root.requestFullscreen !== 'function' || !lock) {
      this.going = true;
      this.fit();
      return null;
    }
    const full = (async () => {
      try {
        if (!document.fullscreenElement) await root.requestFullscreen({ navigationUI: 'hide' });
        await lock.call(screen.orientation, 'landscape');
      } catch {
        // Máy không cho toàn màn hình hoặc không cho khoá hướng: vẽ nghiêng thay thế.
      }
      this.going = !this.tall;
      this.fit();
    })();
    return Promise.race([full, wait(900)]);
  }

  /** Đổi giữa chơi ngang và chơi dọc. */
  flip(): void {
    if (this.tall) {
      this.st.removeItem(TURN_KEY);
      void this.start();
      return;
    }
    this.st.setItem(TURN_KEY, 'doc');
    this.going = false;
    try { screen.orientation?.unlock?.(); } catch { /* Chưa khoá thì thôi. */ }
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    this.fit();
  }

  private fit(): void {
    const now = this.going && upright();
    if (now === this.tilted) return;
    this.tilted = now;
    this.app.classList.toggle('nghieng', now);
    this.changed();
  }
}
