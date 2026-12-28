/**
 * Luật của Ba Giọng, thuần tính toán: không vẽ, không ngẫu nhiên, không phụ thuộc tệp nào khác,
 * nên game, kiểm thử và chương trình tìm màn cùng dùng một bản.
 *
 * Ba giọng là ba tần số: Trầm (thấp hơn f₀), Vừa (đúng f₀), Bổng (cao hơn f₀).
 *   Tụ C:      ZC = 1/(2πfC), tần số thấp thì cản mạnh   → giữ lại giọng Trầm.
 *   Cuộn L:    ZL = 2πfL, tần số cao thì cản mạnh        → giữ lại giọng Bổng.
 *   C rồi L trên cùng một đường sóng (nối tiếp)          → chỉ còn giọng Vừa, đúng tần số cộng hưởng.
 *   C và L đứng cạnh nhau, ngang đường sóng (song song)  → chính giọng Vừa bị chặn.
 */
export const T = 1;
export const V = 2;
export const B = 4;
export type Kind = 'C' | 'L' | 'S';
export const DX = [1, 0, -1, 0];
export const DY = [0, 1, 0, -1];

export interface Raw {
  name: string;
  /** '#' tường, '.' nền, '@' người, 'c' 'l' 's' hộp, '/' '\' gương, 'x' 'z' gương nửa, '>' 'v' '<' '^' đài phát,
   *  '1'…'7' loa cần đúng tổ hợp giọng (Trầm 1, Vừa 2, Bổng 4), 'A' 'B' cửa. */
  map: string[];
  /** Cửa nào mở khi những loa nào (đếm từ 0, theo thứ tự đọc) cùng sáng. */
  doors?: Partial<Record<'A' | 'B', number[]>>;
  /** Đài phát theo thứ tự đọc phát những giọng nào. Bỏ trống là cả ba. */
  emit?: number[];
}
export interface Tower { cell: number; dir: number; set: number }
export interface Speaker { cell: number; want: number }
export interface Box { kind: Kind; cell: number }
export interface Level {
  w: number; h: number;
  /** Ô không bước vào được: tường, gương, đài, loa. */
  solid: Uint8Array;
  wall: Uint8Array;
  /** 0 không có, 1 '/', 2 '\', 3 nửa '/', 4 nửa '\'. */
  mirror: Uint8Array;
  /** Số thứ tự loa + 1. */
  speakerAt: Uint8Array;
  /** Số thứ tự cửa + 1. */
  doorAt: Uint8Array;
  doors: { cell: number; by: number[] }[];
  towers: Tower[];
  speakers: Speaker[];
  boxes: Box[];
  start: number;
}
export interface Ray {
  from: number; to: number; dir: number; set: number;
  /** 1 hay -1: ba giọng xếp theo thứ tự thường hay đã bị gương lật. */
  side: number;
  /** Đã đi mấy ô từ đài tới `from`, để sóng nối liền qua gương và qua hộp. */
  run: number;
}
export interface Air { heard: number[]; lit: boolean[]; rays: Ray[]; /** Số thứ tự hộp đang đứng song song với bạn khác loại, theo một đường sóng nào đó. */ tank: number[]; hit: number[] }
export interface State { me: number; at: number[]; open: number }

export function parse(raw: Raw): Level {
  const h = raw.map.length;
  const w = Math.max(...raw.map.map((r) => r.length));
  const n = w * h;
  const lv: Level = { w, h, solid: new Uint8Array(n), wall: new Uint8Array(n), mirror: new Uint8Array(n), speakerAt: new Uint8Array(n), doorAt: new Uint8Array(n), doors: [], towers: [], speakers: [], boxes: [], start: 0 };
  raw.map.forEach((row, y) => [...row.padEnd(w, '#')].forEach((ch, x) => {
    const i = y * w + x;
    if (ch === '#') lv.solid[i] = lv.wall[i] = 1;
    else if (ch === '@') lv.start = i;
    else if ('cls'.includes(ch)) lv.boxes.push({ kind: ch.toUpperCase() as Kind, cell: i });
    else if ('/\\xz'.includes(ch)) { lv.solid[i] = 1; lv.mirror[i] = '/\\xz'.indexOf(ch) + 1; }
    else if ('>v<^'.includes(ch)) { lv.solid[i] = 1; lv.towers.push({ cell: i, dir: '>v<^'.indexOf(ch), set: raw.emit?.[lv.towers.length] ?? 7 }); }
    else if (ch >= '1' && ch <= '7') { lv.solid[i] = 1; lv.speakers.push({ cell: i, want: Number(ch) }); lv.speakerAt[i] = lv.speakers.length; }
    else if (ch === 'A' || ch === 'B') { lv.doors.push({ cell: i, by: raw.doors?.[ch] ?? [] }); lv.doorAt[i] = lv.doors.length; }
  }));
  return lv;
}

export const boxAt = (at: readonly number[], cell: number): number => at.indexOf(cell);

/** Hướng sau khi đập vào gương. '/' đổi phải thành lên; '\' đổi phải thành xuống. */
const bounce = (dir: number, slash: boolean): number => (slash ? [3, 2, 1, 0][dir] : [1, 0, 3, 2][dir]);

export interface Rule { /** Tắt luật song song để kiểm tra màn nào thật sự cần tới nó. */ noTank?: boolean; /** Điều kiện thêm cho thế cuối, dùng khi thử xem một cách nghĩ có đi tới đích không. */ end?: (at: readonly number[]) => boolean }

/** Sóng đi tới đâu, loa nào nghe thấy gì, với các hộp và cửa đang như thế này. */
export function listen(lv: Level, at: readonly number[], open: number, rule: Rule = {}): Air {
  const heard = lv.speakers.map(() => 0);
  const rays: Ray[] = [];
  const tank = new Set<number>();
  const hit = new Set<number>();
  const seen = new Set<number>();
  const stack: [number, number, number, number, number][] = lv.towers.map((s) => [s.cell, s.dir, s.set, 1, 0]);
  while (stack.length) {
    const [from, dir, start, side, been] = stack.pop() as [number, number, number, number, number];
    let set = start;
    let a = from;
    let run = been;
    let gone = been;
    let x = from % lv.w;
    let y = (from / lv.w) | 0;
    for (;;) {
      x += DX[dir]; y += DY[dir]; gone++;
      const i = y * lv.w + x;
      const stop = (): void => { rays.push({ from: a, to: i, dir, set, side, run }); };
      if (x < 0 || y < 0 || x >= lv.w || y >= lv.h) { stop(); break; }
      if (lv.speakerAt[i]) { heard[lv.speakerAt[i] - 1] |= set; stop(); break; }
      if (lv.mirror[i]) {
        stop();
        const m = lv.mirror[i];
        const slash = m === 1 || m === 3;
        const turn = bounce(dir, slash);
        for (const d of m > 2 ? [dir, turn] : [turn]) {
          const key = ((i * 4 + d) << 3) | set;
          if (!seen.has(key)) { seen.add(key); stack.push([i, d, set, d === turn && slash ? -side : side, gone]); }
        }
        break;
      }
      if (lv.solid[i] || (lv.doorAt[i] && !((open >> (lv.doorAt[i] - 1)) & 1))) { stop(); break; }
      const k = at.indexOf(i);
      if (k < 0) continue;
      const kind = lv.boxes[k].kind;
      hit.add(k);
      stop();
      if (kind === 'S') break;
      let pair = -1;
      if (!rule.noTank) {
        for (const s of [1, 3]) {
          const q = (dir + s) & 3;
          const j = at.indexOf((y + DY[q]) * lv.w + x + DX[q]);
          if (j >= 0 && lv.boxes[j].kind !== 'S' && lv.boxes[j].kind !== kind) pair = j;
        }
      }
      if (pair >= 0) { tank.add(k); tank.add(pair); set &= ~V; } else set &= kind === 'C' ? ~T : ~B;
      if (!set) break;
      a = i;
      run = gone;
    }
  }
  return { heard, lit: heard.map((s, i) => s === lv.speakers[i].want), rays, tank: [...tank], hit: [...hit] };
}

/** Cửa mở khi các loa của nó cùng sáng. Có hộp hoặc có người đứng trong cửa thì cửa chưa đóng được. */
export function settle(lv: Level, at: readonly number[], open: number, me: number, rule: Rule = {}): { open: number; air: Air } {
  let air = listen(lv, at, open, rule);
  for (let k = 0; k < 6 && lv.doors.length; k++) {
    let next = 0;
    lv.doors.forEach((d, i) => { if (d.by.every((s) => air.lit[s]) || d.cell === me || at.includes(d.cell)) next |= 1 << i; });
    if (next === open) break;
    open = next;
    air = listen(lv, at, open, rule);
  }
  return { open, air };
}
export const begin = (lv: Level): State => { const at = lv.boxes.map((b) => b.cell); return { me: lv.start, at, open: settle(lv, at, 0, lv.start).open }; };
export const done = (air: Air): boolean => air.lit.every(Boolean);
const shut = (lv: Level, i: number, open: number): boolean => !!lv.solid[i] || (!!lv.doorAt[i] && !((open >> (lv.doorAt[i] - 1)) & 1));

/** Bước một ô, gặp hộp thì đẩy. Không bước được thì trả về null. */
export function move(lv: Level, s: State, dir: number, rule: Rule = {}): (State & { pushed: number }) | null {
  const step = DX[dir] + DY[dir] * lv.w;
  const to = s.me + step;
  if (shut(lv, to, s.open)) return null;
  const k = s.at.indexOf(to);
  let at = s.at;
  if (k >= 0) {
    const far = to + step;
    if (shut(lv, far, s.open) || s.at.includes(far)) return null;
    at = s.at.slice();
    at[k] = far;
  }
  return { me: to, at, open: settle(lv, at, s.open, to, rule).open, pushed: k };
}

export interface Solution { pushes: number; /** Chuỗi bước đi: 0 phải, 1 xuống, 2 trái, 3 lên. */ path: number[]; states: number; full: boolean }
/** Tìm lời giải ít lần đẩy nhất. Trả về null nếu không có; `full` = đã xét hết mọi cách. */
export function solve(lv: Level, rule: Rule = {}, limit = 400_000): Solution | { pushes: -1; states: number; full: boolean } {
  interface Node { me: number; at: number[]; open: number; prev: number; push: number; from: number }
  const kinds = lv.boxes.map((b) => b.kind);
  const near = (me: number, at: number[], open: number): Int32Array => {
    const from = new Int32Array(lv.w * lv.h).fill(-1);
    from[me] = me;
    const q = [me];
    for (let i = 0; i < q.length; i++) for (let d = 0; d < 4; d++) {
      const j = q[i] + DX[d] + DY[d] * lv.w;
      if (from[j] >= 0 || shut(lv, j, open) || at.includes(j)) continue;
      from[j] = q[i];
      q.push(j);
    }
    return from;
  };
  const keyOf = (from: Int32Array, at: number[], open: number): string => {
    let low = 0;
    while (from[low] < 0) low++;
    const g: Record<string, number[]> = { C: [], L: [], S: [] };
    at.forEach((c, i) => g[kinds[i]].push(c));
    return String.fromCharCode(low, open + 1, ...g.C.sort((p, q) => p - q), 999, ...g.L.sort((p, q) => p - q), 999, ...g.S.sort((p, q) => p - q));
  };
  const at0 = lv.boxes.map((b) => b.cell);
  const s0 = settle(lv, at0, 0, lv.start, rule);
  const nodes: Node[] = [{ me: lv.start, at: at0, open: s0.open, prev: -1, push: 0, from: -1 }];
  const seen = new Set<string>();
  const trace = (i: number): number[] => {
    const out: number[] = [];
    const chain: Node[] = [];
    for (let k = i; k >= 0; k = nodes[k].prev) chain.unshift(nodes[k]);
    for (let k = 1; k < chain.length; k++) {
      const p = chain[k - 1];
      const n = chain[k];
      const from = near(p.me, p.at, p.open);
      const walk: number[] = [];
      for (let c = n.from; c !== p.me; c = from[c]) walk.unshift(dirOf(c - from[c], lv.w));
      out.push(...walk, n.push);
      if (n.me !== n.from + DX[n.push] + DY[n.push] * lv.w) out.push(dirOf(n.me - (n.from + DX[n.push] + DY[n.push] * lv.w), lv.w));
    }
    return out;
  };
  if (done(s0.air)) return { pushes: 0, path: [], states: 1, full: true };
  let head = 0;
  const depth = [0];
  for (; head < nodes.length; head++) {
    if (nodes.length > limit) return { pushes: -1, states: nodes.length, full: false };
    const n = nodes[head];
    const from = near(n.me, n.at, n.open);
    const key = keyOf(from, n.at, n.open);
    if (seen.has(key)) continue;
    seen.add(key);
    for (let k = 0; k < n.at.length; k++) for (let d = 0; d < 4; d++) {
      const step = DX[d] + DY[d] * lv.w;
      const stand = n.at[k] - step;
      const far = n.at[k] + step;
      if (from[stand] < 0 || shut(lv, far, n.open) || n.at.includes(far)) continue;
      const at = n.at.slice();
      at[k] = far;
      const me = n.at[k];
      const s = settle(lv, at, n.open, me, rule);
      const put = (who: number, open: number): void => { nodes.push({ me: who, at, open, prev: head, push: d, from: stand }); depth.push(depth[head] + 1); };
      if (done(s.air) && (!rule.end || rule.end(at))) { put(me, s.open); return { pushes: depth[nodes.length - 1], path: trace(nodes.length - 1), states: seen.size, full: true }; }
      const door = lv.doorAt[me];
      // Đang đứng trong cửa sắp đóng: bước ra phía nào thì cửa đóng lại sau lưng
      if (door && !lv.doors[door - 1].by.every((q) => s.air.lit[q])) {
        for (let e = 0; e < 4; e++) { const j = me + DX[e] + DY[e] * lv.w; if (!shut(lv, j, s.open) && !at.includes(j)) { const r = settle(lv, at, s.open, j, rule); put(j, r.open); } }
      } else put(me, s.open);
    }
  }
  return { pushes: -1, states: seen.size, full: true };
}
const dirOf = (step: number, w: number): number => (step === 1 ? 0 : step === w ? 1 : step === -1 ? 2 : 3);
/** Đi theo một chuỗi bước, trả về trạng thái cuối. */
export function replay(lv: Level, path: readonly number[], rule: Rule = {}): { s: State; pushes: number; air: Air } | null {
  let s: State = begin(lv);
  let pushes = 0;
  for (const d of path) {
    const n = move(lv, s, d, rule);
    if (!n) return null;
    if (n.pushed >= 0) pushes++;
    s = n;
  }
  return { s, pushes, air: listen(lv, s.at, s.open, rule) };
}
