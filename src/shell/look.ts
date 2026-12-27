import type { SafeStorage } from '../core/storage';

export type Look = 'toi' | 'sang';
export const LOOK_KEY = 'rlc_giao-dien';
const machine = (): MediaQueryList | null => (typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null);
const byMachine = (): Look => (machine()?.matches ? 'toi' : 'sang');
/** Đã tự chọn thì theo lựa chọn, chưa thì theo cài đặt của máy. */
export const lookOf = (st: SafeStorage): Look => { const v = st.getItem(LOOK_KEY); return v === 'toi' || v === 'sang' ? v : byMachine(); };
/** Chọn trùng với máy thì bỏ lựa chọn đi, để sau này máy đổi thì trang đổi theo. */
export const setLook = (st: SafeStorage, want: Look): void => { if (want === byMachine()) st.removeItem(LOOK_KEY); else st.setItem(LOOK_KEY, want); };

/** Giữ trang đúng màu, kể cả khi máy hoặc một thẻ khác vừa đổi. */
export function watchLook(st: SafeStorage, change: (look: Look) => void = () => undefined): void {
  const paint = (): void => { const l = lookOf(st); document.documentElement.dataset.mau = l; change(l); };
  machine()?.addEventListener('change', paint);
  window.addEventListener('storage', (e) => { if (e.key === LOOK_KEY || e.key === null) paint(); });
  // Bấm Quay lại thì trình duyệt có thể lấy trang cũ ra, lúc đó nút ở trang khác đã đổi màu rồi
  window.addEventListener('pageshow', paint);
  paint();
}
/** Nút đổi nền trên thanh đầu trang. */
export function lookButton(st: SafeStorage): HTMLButtonElement {
  const b = document.createElement('button');
  b.id = 'nen'; b.type = 'button';
  watchLook(st, (l) => { b.textContent = l === 'toi' ? 'Nền sáng' : 'Nền tối'; });
  b.addEventListener('click', () => { setLook(st, lookOf(st) === 'toi' ? 'sang' : 'toi'); window.dispatchEvent(new Event('pageshow')); });
  return b;
}

const lin = (v: number): number => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const light = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin((n >> 16) / 255) + 0.7152 * lin(((n >> 8) & 255) / 255) + 0.0722 * lin((n & 255) / 255); };
export const contrast = (a: string, b: string): number => { const x = light(a); const y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export interface Paper { panel: string; ink: string; over: string }
/** Bảng chọn trong game: bản tối đổi chỗ màu giấy và màu mực, nên mỗi game vẫn giữ sắc riêng và độ rõ không đổi. */
export function paper(t: { bg: string; panel: string; ink: string }, look: Look): Paper {
  const swap = look === 'toi' && light(t.panel) > light(t.ink);
  return { panel: swap ? t.ink : t.panel, ink: swap ? t.panel : t.ink, over: contrast(t.panel, t.bg) >= contrast(t.ink, t.bg) ? t.panel : t.ink };
}
