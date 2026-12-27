// Đặt tia sáng cho từng phòng của Vệt Sáng. Vật cản do người đặt, chương trình đi thử ngẫu nhiên một đường an toàn,
// lấy vài điểm trên đường đó làm chỗ đặt tia, rồi giữ lại phòng đạt điều kiện của level.
// Chạy: node tools/vet-sang-tim-phong.mjs <số level> [số giây]
import { DOT, against, axes, spot, touches, U_MIN } from '../src/big/vet-sang/physics.ts';
import { lazy, solveRoom } from '../src/big/vet-sang/solve.ts';

let s = 1;
const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = { part: 'R' }; const C = { part: 'C', q: 1 }; const L = { part: 'L', q: 1 };
const nt = (q = 1) => ({ part: 'nt', q }); const ss = (q = 1) => ({ part: 'ss', q });
const o = (x, y, r) => ({ k: 'o', x, y, r });
const r = (x, y, w, h) => ({ k: 'r', x, y, w, h });
const v = (axis, a, b, T, at = 0, gap, half) => ({ k: 'v', axis, a, b, T, at, ...(half ? { gap, half } : {}) });
const k = (r0, r1, w, a0) => ({ k: 'k', r0, r1, w, a0 });
const q = (Rr, rr, w, a0) => ({ k: 'q', R: Rr, r: rr, w, a0 });
const van = (x1, y1, x2, y2) => ({ x1, y1, x2, y2 });
// Hai van chỉ cho đi ngược chiều kim đồng hồ (phải: đi lên; trái: đi xuống), và bản cho chiều kia
const ccw = [van(0.05, 0, 4.4, 0), van(-0.05, 0, -4.4, 0)];
const cw = [van(4.4, 0, 0.05, 0), van(-4.4, 0, -0.05, 0)];
// Van bên trái chỉ chắn phía ngoài: muốn qua sai chiều thì phải thu nhỏ lại. Van dưới chỉ cho đi theo chiều kim đồng hồ
const part12 = [ccw[0], van(-1.7, 0, -4.4, 0)];
const low = van(0, -3.9, 0, -0.05); const part17 = [low, van(0, 3.9, 0, 1.7)];
// Nhiễu chạy đúng một vòng khi đốm sáng chạy một vòng
const W1 = 1 / 2.4;

/** need: 'yên' giữ yên núm thì không qua; 'f0' không qua cộng hưởng thì không qua; 'đảo' không bấm đảo thì không qua; 'cỡ' không đổi biên độ thì không qua. */
export const SPECS = [
  [ // 1
    { circuit: R, u0: 0.5, noise: [], stars: [{ x: 1.4, y: -1.4 }, { x: -1.4, y: 1.4 }] },
    { circuit: R, u0: 0.6, noise: [], stars: [{ x: 3, y: -1.1 }, { x: -1.1, y: 3 }, { x: -3, y: 1.1 }, { x: 1.1, y: -3 }], need: ['yên'] },
    { circuit: R, t0: -0.8, noise: [o(2.3, -2.3, 0.55)], n: 5, need: ['yên'] },
  ],
  [ // 2
    { circuit: R, t0: -0.8, noise: [o(2.4, -2.4, 0.7)], stars: [{ x: 1.1, y: -3 }, { x: 3, y: -1.1 }], need: ['yên'] },
    { circuit: R, t0: -0.9, u0: 0.1, noise: [o(1.85, -1.85, 0.85), o(-1.85, 1.85, 0.85)], stars: [{ x: 1.15, y: -3.2 }, { x: -1.15, y: 3.2 }, { x: 3.2, y: -1.15, g: 1 }, { x: -3.2, y: 1.15, g: 1 }], need: ['yên', 'cỡ'] },
    { circuit: R, t0: 0, noise: [o(1.25, -2.4, 0.5), o(2.4, -1.25, 0.5), o(-1.25, 2.4, 0.5), o(-2.4, 1.25, 0.5)], n: 5, need: ['yên', 'cỡ'] },
  ],
  [ // 3
    { circuit: R, u0: 0.5, inv: true, noise: [], stars: [{ x: 1.8, y: 1.8 }, { x: -1.8, y: -1.8 }, { x: 1.8, y: -1.8, g: 1 }], need: ['đảo'] },
    { circuit: R, inv: true, noise: [o(2, -2, 0.9), o(-2, -2, 0.9)], stars: [{ x: 2, y: 2 }, { x: -2, y: 2 }], need: ['đảo'] },
    { circuit: R, inv: true, noise: [r(0, -2.6, 1.6, 0.7), o(2.6, 0.9, 0.4), o(-2.6, 0.9, 0.4)], n: 5, need: ['đảo', 'yên'] },
  ],
  [ // 4
    { circuit: R, u0: 0.1, noise: [k(0.7, 2.2, 0.15, 0.1)], n: 4 },
    { circuit: R, u0: 0.1, noise: [k(0.7, 2.6, 0.15, 0.3), k(0.7, 2.6, 0.15, 0.8)], n: 5, need: ['yên'] },
    { circuit: R, u0: 0.1, inv: true, noise: [k(0.7, 3, 0.25, 0), k(0.7, 3, 0.25, 0.5)], n: 6, need: ['yên'] },
  ],
  [ // 5
    { circuit: R, inv: true, noise: [v('x', 1.4, 4, 4.8), v('x', -1.4, -4, 4.8)], n: 4, need: ['yên'] },
    { circuit: R, inv: true, noise: [v('y', 1.2, 3.4, 3.6), v('y', -1.2, -3.4, 3.6), o(2.9, 0, 0.5)], n: 5, need: ['yên', 'đảo'] },
    { circuit: R, inv: true, noise: [k(1, 3.4, -0.2, 0.05), o(2, -2, 0.55), o(-2, 2, 0.55)], n: 6, need: ['yên', 'đảo'] },
  ],
  [ // 6
    { circuit: C, t0: 0, u0: 0.5, noise: [], stars: [{ x: 0, y: 2.2 }, { x: 0, y: -2.2 }, { x: 2.2, y: 0 }, { x: -2.2, y: 0 }] },
    { circuit: C, t0: 0, u0: 0.75, noise: [o(0, 0, 1.25)], stars: [{ x: 0, y: 3.2 }, { x: 3.2, y: 0, g: 1 }, { x: 0, y: -3.2, g: 2 }, { x: -3.2, y: 0, g: 3 }], need: ['yên'] },
    { circuit: C, t0: 0, u0: 0.8, noise: [o(0, 0, 1.4), o(2.9, 2.2, 0.5), o(-2.9, -2.2, 0.5)], n: 6, need: ['yên'] },
  ],
  [ // 7
    { circuit: C, t0: 0, u0: 0.8, noise: [o(0, 2.1, 0.6)], n: 4, need: ['yên'] },
    { circuit: C, t0: 0, u0: 0.3, noise: [o(0, 2.2, 0.45), o(0, -2.2, 0.45), o(2.2, 0, 0.45), o(-2.2, 0, 0.45)], stars: [{ x: 0, y: 3.2 }, { x: 3.2, y: 0 }, { x: 0, y: -3.2 }, { x: -3.2, y: 0 }], need: ['yên'] },
    { circuit: C, t0: 0, u0: 0.4, noise: [o(0, 0, 0.5), o(0, 2.2, 0.45), o(0, -2.2, 0.45), o(2.2, 0, 0.45), o(-2.2, 0, 0.45)], stars: [{ x: 0, y: 3.2 }, { x: 1.9, y: 1.9 }, { x: 3.2, y: 0 }, { x: 0, y: -3.2, g: 1 }, { x: -1.9, y: -1.9, g: 1 }, { x: -3.2, y: 0, g: 1 }], need: ['yên'] },
  ],
  [ // 8
    { circuit: C, t0: 0, u0: 0.7, inv: true, noise: [], valves: [ccw[0]], stars: [{ x: 0, y: 2.6 }, { x: 2.5, y: -0.9, g: 1 }, { x: 2.5, y: 0.9, g: 2 }], need: ['đảo'] },
    { circuit: C, t0: 0, u0: 0.7, inv: true, noise: [o(0, 0, 0.6)], valves: ccw, n: 5, need: ['đảo', 'yên'] },
    { circuit: C, t0: 0, u0: 0.7, inv: true, noise: [o(0, 0, 0.8), o(0, 3, 0.6)], valves: [ccw[0], cw[1]], n: 6, need: ['đảo', 'yên'] },
  ],
  [ // 9
    { circuit: C, t0: -0.6, u0: 0.6, noise: [r(0, 3.1, 2.6, 0.7), r(0, -3.1, 2.6, 0.7)], n: 4, need: ['yên'] },
    { circuit: L, t0: 0.6, u0: 0.6, noise: [r(0, 3.1, 2.6, 0.7), r(0, -3.1, 2.6, 0.7), o(0, 0, 0.6)], n: 5, need: ['yên'] },
    { circuit: L, t0: 0, u0: 0.75, noise: [o(0, 0, 0.8), v('y', 2.2, 3.8, 4.8), v('y', -2.2, -3.8, 4.8)], n: 6, need: ['yên'] },
  ],
  [ // 10
    { circuit: L, t0: 0, u0: 0.7, noise: [q(2.7, 0.45, W1, 0.5), q(2.7, 0.45, W1, 0.75)], n: 5, need: ['yên'] },
    { circuit: L, t0: 0, u0: 0.3, inv: true, noise: [q(2.7, 0.5, -W1, 0.25), q(2.7, 0.5, -W1, 0.5), q(2.7, 0.5, -W1, 0.75)], n: 5, need: ['yên', 'đảo'] },
    { circuit: C, t0: 0, u0: 0.7, inv: true, noise: [q(2.6, 0.45, -W1, 0.33), q(2.6, 0.45, -W1, 0.67), o(0, 0, 0.7)], n: 6, need: ['yên'] },
  ],
  [ // 11
    { circuit: nt(), t0: -0.7, u0: 0.5, noise: [], stars: [{ x: 0, y: 2.4 }, { x: 3.4, y: 0, g: 1 }, { x: -3.4, y: 0, g: 1 }], need: ['yên'] },
    { circuit: nt(), t0: -0.8, u0: 0.5, noise: [r(3, 1.5, 0.9, 0.75), r(3, -1.5, 0.9, 0.75), r(-3, 1.5, 0.9, 0.75), r(-3, -1.5, 0.9, 0.75)], stars: [{ x: 0, y: 3 }, { x: 0, y: -3 }, { x: 3.45, y: 0, g: 1 }, { x: -3.45, y: 0, g: 1 }], need: ['yên', 'cỡ?'] },
    { circuit: nt(), t0: -0.8, u0: 0.6, noise: [r(2.6, 1.2, 1.1, 0.5), r(2.6, -1.2, 1.1, 0.5), r(-2.6, 1.2, 1.1, 0.5), r(-2.6, -1.2, 1.1, 0.5), o(0, 1.6, 0.25)], n: 6, need: ['yên'] },
  ],
  [ // 12
    { circuit: nt(), t0: -0.6, u0: 0.7, noise: [], valves: [ccw[0]], stars: [{ x: 0, y: 2.4 }, { x: 2.7, y: -0.8, g: 1 }, { x: 2.7, y: 0.8, g: 2 }], need: ['f0'] },
    { circuit: nt(), t0: -0.4, u0: 0.5, noise: [o(0, 1.2, 0.3), o(0, -1.2, 0.3)], valves: part12, n: 5, need: ['yên', 'f0'] },
    { circuit: nt(), t0: -0.6, u0: 0.7, noise: [o(0, 1.2, 0.35), o(0, -1.2, 0.35), o(3.3, 1.6, 0.35), o(-3.3, -1.6, 0.35)], valves: part12, n: 6, need: ['yên', 'f0'] },
  ],
  [ // 13
    { circuit: nt(3), t0: -0.6, u0: 0.5, noise: [r(0, 3.2, 1, 0.5), r(0, -3.2, 1, 0.5)], n: 5, need: ['yên'] },
    { circuit: nt(3), t0: -0.6, u0: 0.4, noise: [r(2.3, 2.3, 0.6, 0.6), r(-2.3, 2.3, 0.6, 0.6), r(2.3, -2.3, 0.6, 0.6), r(-2.3, -2.3, 0.6, 0.6)], n: 5, need: ['yên'] },
    { circuit: nt(3), t0: -0.6, u0: 0.4, noise: [o(1.9, 1.1, 0.28), o(-1.9, -1.1, 0.28), o(1.9, -1.1, 0.28), o(-1.9, 1.1, 0.28)], valves: [ccw[0]], n: 6, need: ['yên', 'f0'] },
  ],
  [ // 14
    { circuit: nt(), t0: 0.6, u0: 0.7, noise: [q(2.7, 0.45, W1, 0.33), q(2.7, 0.45, W1, 0.67)], n: 5, need: ['yên'] },
    { circuit: nt(), t0: -0.6, u0: 0.3, noise: [q(2.7, 0.5, W1, 0.25), q(2.7, 0.5, W1, 0.5), q(2.7, 0.5, W1, 0.75)], n: 5, need: ['yên', 'f0'] },
    { circuit: nt(1.5), t0: -0.6, u0: 0.3, noise: [q(2.7, 0.45, W1, 0.33), q(2.7, 0.45, W1, 0.67), o(0, 1.5, 0.35)], n: 6, need: ['yên', 'f0'] },
  ],
  [ // 15
    { circuit: nt(1.5), t0: -0.7, u0: 0.6, noise: [k(0.9, 2.4, 0.15, 0.4), o(0, 2.9, 0.5)], n: 5, need: ['yên'] },
    { circuit: nt(1.5), t0: -0.7, u0: 0.6, noise: [k(1.2, 3, 0.15, 0.3)], valves: [ccw[0]], n: 5, need: ['yên', 'f0'] },
    { circuit: nt(2), t0: -0.7, u0: 0.4, noise: [q(2.7, 0.45, W1, 0.4), o(0, 1.4, 0.4), o(0, -1.4, 0.4)], valves: [ccw[0]], n: 6, need: ['yên', 'f0'] },
  ],
  [ // 16
    { circuit: ss(), t0: -0.8, u0: 0.5, noise: [], stars: [{ x: 2.6, y: 0 }, { x: 0, y: 3.4, g: 1 }, { x: 0, y: -3.4, g: 1 }], need: ['yên'] },
    { circuit: ss(), t0: -0.9, u0: 0.4, noise: [r(1.3, 2.4, 0.75, 1), r(-1.3, 2.4, 0.75, 1), r(1.3, -2.4, 0.75, 1), r(-1.3, -2.4, 0.75, 1)], stars: [{ x: 3.1, y: 0 }, { x: -3.1, y: 0 }, { x: 0, y: 3.4, g: 1 }, { x: 0, y: -3.4, g: 1 }], need: ['yên'] },
    { circuit: ss(), t0: -0.8, u0: 0.3, noise: [r(1.3, 2.5, 0.4, 0.7), r(-1.3, 2.5, 0.4, 0.7), r(1.3, -2.5, 0.4, 0.7), r(-1.3, -2.5, 0.4, 0.7), o(1.6, 0, 0.25)], stars: [{ x: 2.9, y: 1 }, { x: -2.9, y: -1 }, { x: 0, y: 3.4, g: 1 }, { x: 0, y: -3.4, g: 1 }, { x: 2.9, y: -1, g: 2 }, { x: -2.9, y: 1, g: 2 }], need: ['yên'] },
  ],
  [ // 17
    { circuit: ss(), t0: -0.6, u0: 0.7, noise: [], valves: [low], stars: [{ x: -2.4, y: 0 }, { x: 0.8, y: -2.6, g: 1 }, { x: -0.8, y: -2.6, g: 2 }], need: ['f0'] },
    { circuit: ss(), t0: -0.6, u0: 0.7, noise: [o(1.1, 0, 0.5), o(-1.1, 0, 0.5)], valves: part17, n: 5, need: ['yên', 'f0'] },
    { circuit: ss(1.5), t0: -0.5, u0: 0.6, noise: [o(1.2, 0, 0.35), o(-1.2, 0, 0.35), o(2.4, 2.4, 0.3), o(-2.4, -2.4, 0.3)], valves: part17, n: 6, need: ['yên', 'f0'] },
  ],
  [ // 18
    { circuit: ss(), t0: -0.6, u0: 0.5, noise: [v('y', -3.6, 3.6, 9.6, 0, 0, 1)], n: 4, need: ['yên'] },
    { circuit: ss(1.5), t0: -0.6, u0: 0.4, noise: [v('y', 3.6, 0.6, 4.8, 0, 0, 0.8), v('y', -3.6, -0.6, 4.8, 0, 0, 0.8)], n: 6, need: ['yên'] },
    { circuit: ss(1.5), t0: -0.6, u0: 0.4, noise: [v('y', 3.6, 0.6, 4.8, 0, 0, 0.8), v('y', -3.6, -0.6, 4.8, 0.5, 0, 0.8), o(2.6, 0, 0.4)], n: 6, need: ['yên'] },
  ],
  [ // 19
    { circuit: ss(2), t0: -0.6, u0: 0.5, noise: [k(1.1, 3.4, 0.12, 0.1), k(1.1, 3.4, 0.12, 0.6)], n: 5, need: ['yên'] },
    { circuit: nt(2), t0: -0.6, u0: 0.4, noise: [q(2.7, 0.5, W1, 0.3), q(2.7, 0.5, W1, 0.7), o(0, 1.4, 0.3), o(0, -1.4, 0.3)], valves: [ccw[0]], n: 5, need: ['yên', 'f0'] },
    { circuit: ss(2), t0: -0.6, u0: 0.4, noise: [q(2.7, 0.4, -W1, 0.3), q(2.7, 0.4, -W1, 0.7)], valves: [low], n: 6, need: ['yên', 'f0'] },
  ],
  [ // 20
    { circuit: C, t0: 0, u0: 0.7, inv: true, noise: [o(0, 0, 0.6)], valves: [ccw[0]], n: 5, need: ['yên', 'đảo'] },
    { circuit: nt(1.5), t0: -0.7, u0: 0.5, noise: [r(2.6, 1.2, 0.8, 0.4), r(-2.6, -1.2, 0.8, 0.4)], valves: [ccw[0]], n: 6, need: ['yên', 'f0'] },
    { circuit: ss(1.5), t0: -0.7, u0: 0.4, noise: [q(2.7, 0.4, -W1, 0.33), q(2.7, 0.4, -W1, 0.67)], n: 8, need: ['yên', 'f0'] },
  ],
];
const passes = (room, need = []) => need.every((x) => (x === 'yên' ? !lazy(room) : x === 'f0' ? !solveRoom(room, { stay: true }, 14, 0) : x === 'đảo' ? !solveRoom(room, { noInv: true }, 14, 0) : x === 'cỡ' ? !solveRoom(room, { fixU: true }, 14, 0) : true));
const changes = (acts) => { let n = 0; for (let i = 1; i < acts.length; i++) if (acts[i][0] !== acts[i - 1][0] && acts[i][0]) n++; return n + acts.filter((a) => a[2]).length * 2; };
/** Đi ngẫu nhiên một đường an toàn, trả về các điểm đã qua. */
function stroll(room, secs) {
  let t = room.t0 ?? 0; let u = room.u0 ?? U_MIN; let inv = false; let act = [0, 0]; let left = 0;
  const path = []; let n = 0;
  const seg = (t, u, inv, a, n) => {
    const out = []; let p = spot(room.circuit, t, u, inv, (n * 6) / 60);
    for (let i = 1; i <= 6; i++) {
      const time = (n * 6 + i) / 60; const c = spot(room.circuit, t + (a[0] * 0.1 * i) / 6, u + (a[1] * 0.05 * i) / 6, inv, time);
      if (room.noise.some((h) => touches(h, c[0], c[1], time, DOT + 0.1)) || (room.valves ?? []).some((w) => against(w, p[0], p[1], c[0], c[1], n + i > 1 ? 1e-6 : 0))) return null;
      out.push([c[0], c[1], time]); p = c;
    }
    return out;
  };
  const st = [];
  while (n < secs * 10) {
    if (left-- <= 0) { act = [Math.floor(rnd() * 3) - 1, Math.floor(rnd() * 3) - 1]; left = 2 + Math.floor(rnd() * 10); }
    let done = false;
    for (let g = 0; g < 12 && !done; g++) {
      const a = g ? [Math.floor(rnd() * 3) - 1, Math.floor(rnd() * 3) - 1] : act;
      const f = room.inv && rnd() < (g ? 0.35 : 0.07) ? !inv : inv;
      const t2 = +(t + a[0] * 0.1).toFixed(2); const u2 = +(u + a[1] * 0.05).toFixed(3);
      if (Math.abs(t2) > 1 || u2 < U_MIN || u2 > 1) continue;
      const p = seg(t, u, f, a, n);
      if (!p) continue;
      st.push([t, u, inv]); path.push(p); t = t2; u = u2; inv = f; n++; done = true;
    }
    if (!done) { if (st.length < 8) return null; for (let b = 0; b < 8; b++) { [t, u, inv] = st.pop(); path.pop(); n--; } if (rnd() < 0.1) return null; }
  }
  return path.flat();
}
export function find(spec, ms) {
  const { n, need, ...base } = spec;
  if (spec.stars) { const w = solveRoom(spec); return { room: base, secs: w?.secs, turns: w ? changes(w.acts) : 0, ok: !!w && passes(spec, need) }; }
  let best = null; const end = Date.now() + ms;
  while (Date.now() < end) {
    const room = { ...base, stars: [] };
    const path = stroll(room, 10 + n);
    if (!path) continue;
    for (let g = 0; g < 80 && room.stars.length < n; g++) {
      const p = path[Math.floor(rnd() * path.length)];
      const c = { x: +p[0].toFixed(1), y: +p[1].toFixed(1) };
      if (Math.hypot(c.x, c.y) < 1.1 || room.noise.some((h) => (h.k === 'o' || h.k === 'r') && touches(h, c.x, c.y, 0, 0.42)) || room.stars.some((z) => Math.hypot(z.x - c.x, z.y - c.y) < 1.3)) continue;
      room.stars.push(c);
    }
    if (room.stars.length < n) continue;
    // Chia hai lượt để người chơi không bị ngợp
    if (n >= 6) room.stars.forEach((z, i) => { if (i >= Math.ceil(n / 2)) z.g = 1; });
    const w = solveRoom(room, {}, 26);
    if (!w || w.secs < 2.4) continue;
    const quad = new Set(room.stars.map((z) => `${z.x > 0}${z.y > 0}`)).size;
    const score = changes(w.acts) * 1.2 + w.secs * 0.5 + quad;
    if (best && score <= best.score) continue;
    if (!passes(room, need)) continue;
    best = { room, secs: w.secs, turns: changes(w.acts), score, ok: true };
  }
  return best;
}
const [, , id, secs = '15'] = process.argv;
if (id) {
  const [a, b] = id.split('.').map(Number); s = 77 + a * 5 + b;
  const f = find(SPECS[a - 1][b - 1], Number(secs) * 1000);
  console.log(`${id} ${f ? `${f.ok ? 'đạt' : 'HỎNG'} ${f.secs} giây, đổi tay ${f.turns}` : 'KHÔNG RA'}`);
  if (f) console.log(`@@${JSON.stringify({ i: a - 1, j: b - 1, room: f.room })}`);
}
void axes;
