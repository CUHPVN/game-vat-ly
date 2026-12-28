/** Một điểm trên cảnh chơi 960×540. */
export type At = readonly [number, number];
/**
 * Bàn tay đang làm mẫu gì, ở đâu:
 * bấm (chạm rồi nhả), giữ, kéo (giữ rồi đi theo các điểm), rê (đi tới mà không bấm), nút (bấm nút phụ ở góc màn hình).
 */
export type Spot =
  | { do: 'bấm' | 'giữ' | 'rê'; x: number; y: number }
  | { do: 'kéo'; path: readonly At[] }
  | { do: 'nút'; /** Chưa tới lúc: tay chỉ đứng chờ cạnh nút. */ wait?: boolean };

/** Những gì người chơi đã làm kể từ lúc bước này bắt đầu. */
export interface Seen {
  /** Bàn tay đã hiện được mấy giây. */
  t: number;
  /** Số lần bấm, và số lần bấm gần chỗ bàn tay chỉ (bấm bằng phím thì luôn tính). */
  taps: number;
  hits: number;
  /** Lần giữ dài nhất, và lần đang giữ, tính bằng giây. */
  held: number;
  now: number;
  /** Con trỏ đã đi bao xa, tính cả đi bằng phím. */
  moved: number;
  alt: number;
  /** Số đo lấy lúc bước bắt đầu, xem Step.mark. */
  mark: number;
}
/** Một bước chỉ tay. */
export interface Step<S> {
  /** Lời ngắn cạnh bàn tay, viết cho máy tính. Máy cảm ứng thì `say()` đổi chuột thành tay. */
  say: string;
  /** Bàn tay ở đâu lúc này. null là chưa có gì để chỉ: tay ẩn đi, ván chạy bình thường. */
  at: (s: S, v: Seen) => Spot | null;
  /** Một con số của ván lúc bước bắt đầu, để sau đó biết nó đã đổi chưa. */
  mark?: (s: S) => number;
  /** Những chỗ lời nhắc phải chừa ra, ví dụ nhân vật hay lá bài. */
  keep?(s: S): readonly At[];
  /** Chuyện chỉ gặp về sau trong ván. Kiểm thử không bắt phải tới được bước này ngay. */
  later?: boolean;
  /** Người chơi làm được chưa. */
  done: (s: S, v: Seen) => boolean;
}
export type Tour<S> = readonly Step<S>[];

export const tap = (x: number, y: number): Spot => ({ do: 'bấm', x, y });
export const hold = (x: number, y: number): Spot => ({ do: 'giữ', x, y });
export const move = (x: number, y: number): Spot => ({ do: 'rê', x, y });
export const drag = (...path: At[]): Spot => ({ do: 'kéo', path });
export const button: Spot = { do: 'nút' };
export const soon: Spot = { do: 'nút', wait: true };
/** Đúng lúc thì tay nhấn xuống, chưa tới lúc thì tay chờ sẵn ở đó. */
export const when = (now: boolean, x: number, y: number): Spot => ({ do: now ? 'giữ' : 'rê', x, y });
/** Phần tử có số đo nhỏ nhất. */
export const least = <T>(list: readonly T[], f: (q: T) => number): T | undefined => {
  let best: T | undefined;
  let low = Infinity;
  for (const q of list) { const v = f(q); if (v < low) { low = v; best = q; } }
  return best;
};
export const far = (ax: number, ay: number, bx: number, by: number): number => Math.hypot(ax - bx, ay - by);
