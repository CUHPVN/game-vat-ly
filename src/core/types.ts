export type Phase = 'menu' | 'playing' | 'paused' | 'over';

export type SfxName =
  | 'start' | 'pause' | 'click' | 'pickup' | 'good' | 'perfect' | 'hit' | 'boom'
  | 'zap' | 'jump' | 'land' | 'coin' | 'over' | 'win' | 'error' | 'power' | 'tick' | 'clank' | 'whoosh';

/** Một nhịp input đã gom sẵn. `btn*` = chuột HOẶC Space; `ptr*` = chỉ chuột/chạm. */
export interface Input {
  x: number;
  y: number;
  /** true nếu lần điều khiển gần nhất là chuột/chạm, false nếu là bàn phím. */
  usingPointer: boolean;
  ptrDown: boolean;
  ptrPressed: boolean;
  ptrReleased: boolean;
  btnDown: boolean;
  btnPressed: boolean;
  btnReleased: boolean;
  /** Chuột phải, phím E, Shift hoặc nút phụ trên màn hình. */
  altDown: boolean;
  altPressed: boolean;
  moveX: number;
  moveY: number;
  /** Mã phím vừa nhấn trong nhịp này. */
  keys: readonly string[];
}

export const IDLE_INPUT: Input = {
  x: 480, y: 270, usingPointer: true,
  ptrDown: false, ptrPressed: false, ptrReleased: false,
  btnDown: false, btnPressed: false, btnReleased: false,
  altDown: false, altPressed: false, moveX: 0, moveY: 0, keys: [],
};

export type Tone = 'good' | 'bad' | 'gold' | 'info';

/** Sự kiện hình ảnh do mô phỏng phát ra; lớp vẽ quyết định trông như thế nào. */
export interface Fx {
  kind: string;
  x: number;
  y: number;
  text?: string;
  tone?: Tone;
  n?: number;
  size?: number;
}

export interface ChoiceOption {
  icon: string;
  title: string;
  desc: string;
  price?: string;
  disabled?: boolean;
}

export interface Choice {
  title: string;
  sub: string;
  options: ChoiceOption[];
}

export interface Result {
  title: string;
  lines: string[];
}

export interface SimEvents {
  phase: Phase;
  hud: { key: string; value: string };
  sfx: { name: SfxName; pitch: number };
  tone: { freq: number; vol: number };
  fx: Fx;
  choice: Choice | null;
}

export interface GameMeta {
  slug: string;
  /** Chặng trên trang chính, xem STAGES trong src/hub/main.ts. */
  stage: number;
  title: string;
  genre: string;
  tagline: string;
  lesson: string;
  lessonRef: string;
  how: string[];
  learn: string;
  hud: { key: string; label: string }[];
  /** Nút phụ hiện trên màn hình (chạm hoặc bấm được bằng chuột). */
  altButton?: string;
  scoreLabel: string;
  scoreUnit?: string;
  theme: { bg: string; panel: string; ink: string; accent: string; accentInk: string };
}

export const W = 960;
export const H = 540;

export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Số kiểu Việt Nam: dấu phẩy thập phân. */
export const vn = (v: number, digits = 0): string => v.toFixed(digits).replace('.', ',');
