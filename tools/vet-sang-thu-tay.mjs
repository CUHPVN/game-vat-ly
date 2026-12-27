// Cho máy chơi thử Vệt Sáng với bàn tay giống người: mỗi lần đổi cách vặn thì một nửa số lần bị trễ 0,1–0,2 giây,
// lệch khỏi dự định thì 0,3 giây sau mới nhận ra để tính lại. In ra số lần chạm nhiễu trung bình tới khi qua phòng (chưa tính trợ giúp chạy chậm của game).
// Chạy: node tools/vet-sang-thu-tay.mjs [phần/tổng số phần] [số lượt mỗi phòng] [chỉ một phòng, ví dụ 12.2]
import { ROOMS } from '../src/big/vet-sang/rooms.ts';
import { DOT, gate, kept, SPARK, shown, spot, touches } from '../src/big/vet-sang/physics.ts';
import { solveRoom, widest } from '../src/big/vet-sang/solve.ts';

const [part, parts] = (process.argv[2] ?? '0/1').split('/').map(Number);
const RUNS = Number(process.argv[3] ?? 10);
let s = 7;
const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const plans = new Map();
function attempt(room, id, had) {
  let t = Math.round(((room.t0 ?? 0) + 1) * 10); let u = Math.round(((room.u0 ?? 0.1) - 0.1) * 20); let inv = false; let got = had;
  const w = plans.get(id) ?? widest(room, 20); plans.set(id, w); let plan = had ? solveRoom(room, { from: { n: 0, t, u, inv, got } }, 14, w.width) ?? solveRoom(room, { from: { n: 0, t, u, inv, got } }, 14, 0.06) : w.way;
  let at = 0; let act = [0, 0]; let late = 0; let off = -1;
  let [px, py] = spot(room.circuit, -1 + t / 10, 0.1 + u / 20, false, 0);
  let sides = (room.valves ?? []).map((v) => gate(v, 0, px, py, px, py).side);
  for (let n = 0; n < 400; n++) {
    if (off === 0 || at >= plan.acts.length) {
      const from = { n, t, u, inv, got }; const p = solveRoom(room, { from }, 12, w.width) ?? solveRoom(room, { from }, 12, w.width / 2) ?? solveRoom(room, { from }, 12, 0);
      if (!p) return { ok: false, secs: n / 10, got };
      plan = p; at = 0; off = -1;
    }
    const [dt, du, flip] = plan.acts[at++];
    if ((dt !== act[0] || du !== act[1]) && late <= 0 && rnd() < 0.5) late = 1 + (rnd() < 0.4 ? 1 : 0);
    let go = [dt, du]; let press = flip;
    if (late > 0) { late--; go = act; if (go[0] !== dt || go[1] !== du) { if (off < 0) off = 3; } }
    act = go;
    if (off > 0) off--;
    if (press) inv = !inv;
    const ddt = Math.min(20, Math.max(0, t + go[0])) - t; const ddu = Math.min(18, Math.max(0, u + go[1])) - u;
    if (press) [px, py] = spot(room.circuit, -1 + t / 10, 0.1 + u / 20, inv, n / 10);
    for (let k = 1; k <= 6; k++) {
      const time = (n * 6 + k) / 60; const [x, y] = spot(room.circuit, -1 + t / 10 + (ddt * k) / 60, 0.1 + u / 20 + (ddu * k) / 120, inv, time);
      let hit = room.noise.some((h) => touches(h, x, y, time, DOT));
      sides = (room.valves ?? []).map((v, i) => { const g = gate(v, sides[i], px, py, x, y); hit ||= g.hit; return g.side; });
      if (hit) return { ok: false, secs: time, got };
      room.stars.forEach((q, i) => { if (!((got >> i) & 1) && shown(room, i, got) && Math.hypot(x - q.x, y - q.y) < SPARK) got |= 1 << i; });
      if (got === (1 << room.stars.length) - 1) return { ok: true, secs: time };
      px = x; py = y;
    }
    t += ddt; u += ddu;
  }
  return { ok: false, secs: 40, got };
}
const jobs = ROOMS.flatMap((l, i) => l.map((room, j) => ({ id: `${i + 1}.${j + 1}`, room })));
jobs.forEach(({ id, room }, k) => {
  if (process.argv[4] ? process.argv[4] !== id : k % parts !== part) return;
  let hits = 0; let secs = 0; let stuck = 0;
  for (let i = 0; i < RUNS; i++) {
    let had = 0;
    for (let c = 0; ; c++) { const r = attempt(room, id, had); secs += r.secs + 1; if (r.ok) break; hits++; had = kept(room, r.got); if (c >= 11) { stuck++; break; } }
  }
  console.log(JSON.stringify({ id, best: plans.get(id).way.secs, wide: plans.get(id).width, hits: +(hits / RUNS).toFixed(1), stuck, secs: +(secs / RUNS).toFixed(1) }));
});
