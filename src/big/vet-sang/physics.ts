/**
 * Vật lí của Vệt Sáng: màn dao động kí ở chế độ X–Y, theo thí nghiệm Bài 4.
 * X là điện áp trên R₀, Y là điện áp trên linh kiện Zx. Dòng điện chung nên
 *   x = U·cosθ·cosφ,  y = U·sinθ·sinφ,  tanθ = X/R₀   (X > 0: cảm kháng, X < 0: dung kháng)
 * θ = 0 là vạch ngang, 45° là hình tròn, 90° là vạch đứng. θ đổi dấu thì đốm sáng quay ngược lại.
 * Tệp này không phụ thuộc tệp nào khác, để game, bộ giải và kiểm thử dùng chung.
 */
export type Part = 'R' | 'C' | 'L' | 'nt' | 'ss';
/** Nửa bề ngang, nửa bề cao của màn hình, tính bằng ô. */
export const SX = 5;
export const SY = 4;
/** Đốm sáng đi hết một vòng trong chừng này giây (thật ra là hàng nghìn vòng mỗi giây, ở đây làm chậm lại). */
export const LAP = 2.4;
export const TICK = 1 / 60;
/** Tốc độ vặn núm mỗi giây. */
export const TURN = 1;
export const GAIN = 0.5;
export const U_MIN = 0.1;
export const DOT = 0.15;
export const SPARK = 0.36;

export interface Circuit {
  part: Part;
  /** Hệ số phẩm chất: càng lớn thì quanh cộng hưởng hình đổi càng gấp. */
  q?: number;
}
/** Núm t từ −1 tới 1. Núm là tần số (riêng mạch R là hộp điện trở R₀), mỗi nấc nhân đều. */
export const ratio = (t: number): number => 2 ** (1.5 * t);
export function theta(c: Circuit, t: number): number {
  const r = ratio(t);
  const q = c.q ?? 1;
  if (c.part === 'C') return -Math.atan(q / r);
  if (c.part === 'L') return Math.atan(q * r);
  if (c.part === 'nt') return Math.atan(q * (r - 1 / r));
  if (c.part === 'ss') return Math.PI / 2 - Math.atan(q * (1 / r - r));
  return 0;
}
/** Biên độ theo X và theo Y (có dấu), tính bằng ô. */
export function axes(c: Circuit, t: number, u: number): [number, number] {
  if (c.part === 'R') {
    // Hai điện trở chia nhau điện áp nguồn: a + b = U
    const r = ratio(t);
    return [(5.2 * u * r) / (1 + r), (5.2 * u) / (1 + r)];
  }
  const th = theta(c, t);
  return [3.8 * u * Math.cos(th), 3.8 * u * Math.sin(th)];
}
/** Vị trí đốm sáng ở giây `time`. Trục y hướng lên. */
export function spot(c: Circuit, t: number, u: number, inv: boolean, time: number): [number, number] {
  const [a, b] = axes(c, t, u);
  const ph = (time / LAP) * Math.PI * 2;
  // Mạch R: hai điện áp ngược pha nên vệt nghiêng trái, như Hình 6 của Bài 4
  const y = c.part === 'R' ? -b * Math.cos(ph) : b * Math.sin(ph);
  return [a * Math.cos(ph), inv ? -y : y];
}

/** Vật cản trên màn hình, toạ độ tính bằng ô, gốc ở giữa, y hướng lên. */
export type Noise =
  | { k: 'o'; x: number; y: number; r: number }
  /** Khối chữ nhật: tâm và nửa kích thước. */
  | { k: 'r'; x: number; y: number; w: number; h: number }
  /** Vạch quét: chạy qua lại giữa a và b, theo trục x (vạch đứng) hoặc y (vạch ngang), có khe hở quanh `gap`. */
  | { k: 'v'; axis: 'x' | 'y'; a: number; b: number; T: number; at?: number; gap?: number; half?: number }
  /** Kim quay quanh tâm từ bán kính r0 tới r1, w vòng mỗi giây, dương là ngược chiều kim đồng hồ. */
  | { k: 'k'; r0: number; r1: number; w: number; a0: number }
  /** Đốm nhiễu chạy tròn quanh tâm. */
  | { k: 'q'; R: number; r: number; w: number; a0: number };
/** Van một chiều: đoạn thẳng chỉ cho qua theo hướng pháp tuyến bên trái của (x1,y1)→(x2,y2). */
export interface Valve { x1: number; y1: number; x2: number; y2: number }
export interface Star { x: number; y: number; /** Chỉ hiện khi đã nhặt hết các tia nhóm trước. */ g?: number }
export interface Room { circuit: Circuit; noise: Noise[]; valves?: Valve[]; stars: Star[]; t0?: number; u0?: number; /** Có nút đảo kênh 2 (CH2 INV). */ inv?: boolean }

export const swing = (h: { a: number; b: number; T: number; at?: number }, time: number): number => (h.a + h.b) / 2 + ((h.a - h.b) / 2) * Math.cos(((time / h.T) + (h.at ?? 0)) * Math.PI * 2);
export function touches(h: Noise, x: number, y: number, time: number, pad: number): boolean {
  if (h.k === 'o') return Math.hypot(x - h.x, y - h.y) < h.r + pad;
  if (h.k === 'r') return Math.hypot(Math.max(0, Math.abs(x - h.x) - h.w), Math.max(0, Math.abs(y - h.y) - h.h)) < pad;
  if (h.k === 'v') {
    const p = swing(h, time);
    const [d, o] = h.axis === 'x' ? [x - p, y] : [y - p, x];
    if (Math.abs(d) > 0.1 + pad) return false;
    return h.half === undefined || Math.abs(o - (h.gap ?? 0)) > h.half - pad;
  }
  const an = (h.a0 + h.w * time) * Math.PI * 2;
  if (h.k === 'q') return Math.hypot(x - h.R * Math.cos(an), y - h.R * Math.sin(an)) < h.r + pad;
  const along = Math.min(h.r1, Math.max(h.r0, x * Math.cos(an) + y * Math.sin(an)));
  return Math.hypot(x - along * Math.cos(an), y - along * Math.sin(an)) < 0.1 + pad;
}
/** Đi từ p tới q có đâm ngược van không. edge > 0: đứng sát mép van cũng coi như chưa qua, để bộ giải không dựa vào sai số làm tròn. */
export function against(v: Valve, px: number, py: number, qx: number, qy: number, edge = 0): boolean {
  const ex = v.x2 - v.x1; const ey = v.y2 - v.y1;
  const s0 = ex * (py - v.y1) - ey * (px - v.x1);
  const s1 = ex * (qy - v.y1) - ey * (qx - v.x1);
  if (!(s0 > -edge && s1 <= edge)) return false;
  const k = s0 === s1 ? 1 : Math.min(1, Math.max(0, s0 / (s0 - s1)));
  const x = px + (qx - px) * k; const y = py + (qy - py) * k;
  const m = ((x - v.x1) * ex + (y - v.y1) * ey) / (ex * ex + ey * ey);
  return m >= 0 && m <= 1;
}
/** Bề dày của van: ở trong khoảng này là đang trượt dọc van, chưa sang bên nào. */
const BAND = 0.03;
/**
 * Luật van khi chơi. Tới cộng hưởng thì hình dẹp lại trùng với van, nên phải nhớ lần cuối đốm ở hẳn bên nào,
 * và chỉ tính là đâm ngược khi đốm đã sang hẳn bên kia.
 */
export function gate(v: Valve, last: number, px: number, py: number, qx: number, qy: number): { side: number; hit: boolean } {
  const len = Math.hypot(v.x2 - v.x1, v.y2 - v.y1);
  const s = ((v.x2 - v.x1) * (qy - v.y1) - (v.y2 - v.y1) * (qx - v.x1)) / len;
  if (Math.abs(s) < BAND) return { side: last, hit: false };
  if (last <= 0 || s > 0) return { side: Math.sign(s), hit: false };
  return { side: -1, hit: against(v, px, py, qx, qy, 2 * BAND * len) };
}
/** Phòng từ sáu tia trở lên: nhặt xong một lượt thì chạm nhiễu không mất lượt đó. Trả về những tia còn giữ được. */
export const kept = (r: Room, got: number): number => (r.stars.length < 6 ? 0 : r.stars.reduce((m, s, i) => (r.stars.every((z, j) => (z.g ?? 0) !== (s.g ?? 0) || !!((got >> j) & 1)) ? m | (1 << i) : m), 0));
export const shown = (r: Room, i: number, got: number): boolean => r.stars.every((s, j) => (s.g ?? 0) >= (r.stars[i].g ?? 0) || !!((got >> j) & 1));
