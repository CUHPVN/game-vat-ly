import type { Sim } from '../src/core/sim';
import { IDLE_INPUT, type Input } from '../src/core/types';
import { BOTS, type Hands } from './bots.js';
import { DT } from './play';

/** Tay người: thấy muộn, rê chuột có tốc độ tối đa, ngắm lệch, bấm không chuẩn. */
export interface Skill { name: string; delay: number; speed: number; aim: number; timing: number; think: number }
export const SKILLS: Skill[] = [
  { name: 'mới', delay: 0.42, speed: 900, aim: 22, timing: 0.11, think: 6 },
  { name: 'quen', delay: 0.26, speed: 1500, aim: 11, timing: 0.05, think: 3.5 },
];
/** Game bấm đúng nhịp thì người chơi đoán trước được, nên chỉ có sai số bấm chứ không có độ trễ. */
const RHYTHM = new Set(['du-cat-canh', 'nhay-tu', 'dao-cuc', 'canh-cut', 'thap-banh', 'dong-co', 'lat-song', 'dua-pin', 'vuot-ai', 'chai-hat', 'danh-lua', 'vuon-du', 'ech-song', 'tha-keo', 'bi-dien', 'nam-giay', 'dien-bao', 'quy-dao', 'bi-bang', 'tha-hang']);
/** Game bấm chọn: tay phải rê tới nơi rồi mới bấm. */
const CLICK = new Set(['khu-pho', 'dau-bai-ohm', 'benh-vien-dien', 'dem-tiec', 'san-sam', 'vuon-dien', 'bai-vecto', 'tiem-vong-mau', 'hai-quan', 'san-dien', 'bep-dien', 'co-nam-cham', 'phu-song', 'bap-benh', 'chim-chum']);

export interface Feel { secs: number; score: number; firstScore: number; firstHurt: number; modals: number; quiet: number; hurts: Record<string, number>; sim: Sim }

/** quiet là khoảng dài nhất không có điểm, không có chữ báo và không dính đòn. Chỉ đếm chữ thì game ghi điểm lặng lẽ sẽ bị chê oan. */
/** Chơi một ván bằng tay người và đo nhịp: lúc nào có điểm, lúc nào dính đòn, khoảng lặng dài nhất. */
export function humanPlay(sim: Sim, slug: string, k: Skill, seconds: number, seed = 1): Feel {
  const bot = BOTS[slug];
  const mem: Record<string, unknown> = {};
  const queue: Hands[] = [];
  const rhythm = RHYTHM.has(slug);
  const lag = rhythm ? 0 : Math.round(k.delay / DT);
  let n = seed * 7919;
  const rnd = (): number => { n = (n * 16807) % 2147483647; return n / 2147483647 - 0.5; };
  const out: Feel = { secs: 0, score: 0, firstScore: -1, firstHurt: -1, modals: 0, quiet: 0, hurts: {}, sim };
  let lastEvent = 0;
  let lastScore = 0;
  let goal: Hands | null = null;
  let press = 0;
  let rest = 0;
  sim.bus.on('fx', (e) => {
    if (e.kind === 'float') { out.quiet = Math.max(out.quiet, sim.t - lastEvent); lastEvent = sim.t; }
    if (e.tone === 'bad' && e.text) {
      if (out.firstHurt < 0) out.firstHurt = sim.t;
      const why = e.text.replace(/[\d−-]+/g, '#').slice(0, 22);
      out.hurts[why] = (out.hurts[why] ?? 0) + 1;
    }
  });
  let x = 480; let y = 270; let btn = false; let alt = false; let held = 0; let ox = 0; let oy = 0;
  for (let i = 0; i < seconds * 60 && sim.phase === 'playing'; i++) {
    const t = i * DT;
    if (sim.choice) {
      out.modals += 1;
      let c = bot.choose(sim);
      if (sim.choice.options[c]?.disabled) c = sim.choice.options.findIndex((o) => !o.disabled);
      sim.choose(c);
      queue.length = 0;
      btn = false;
      continue;
    }
    let h: Hands = {};
    if (CLICK.has(slug)) {
      rest -= DT;
      if (press > 0) {
        press -= 1;
        h = { btnDown: goal?.btnDown && press > 1, altDown: goal?.altDown && press > 1 };
        if (press === 0) { goal = null; rest = k.delay; }
      } else if (goal) {
        h = { x: goal.x, y: goal.y };
        if (Math.hypot((goal.x ?? x) - x, (goal.y ?? y) - y) < k.aim + 6) press = 5;
      } else if (rest <= 0) {
        const plan = mem.plan;
        const c = bot.think(sim, t, mem);
        // Đếm nhẩm không chuẩn: khoảng cách đoán được lệch vài phần trăm tới hơn chục phần trăm
        if (slug === 'san-sam' && c.btnDown && c.x !== undefined && c.y !== undefined) {
          const e = 1 + (rnd() + rnd()) * k.timing * 2.4;
          c.x = 480 + (c.x - 480) * e;
          c.y = 500 + (c.y - 500) * e;
        }
        // Vừa nghĩ ra một đường nối mới: người thật phải nhìn bàn vài giây
        if (mem.plan !== plan && (mem.plan as unknown[])?.length) rest = k.think;
        if (c.btnDown || c.altDown) goal = c;
      }
    } else {
      queue.push(bot.think(sim, t, mem));
      h = queue.length > lag ? queue.shift() ?? {} : {};
    }
    if (i % 40 === 0 && press === 0) { ox = rnd() * 2 * k.aim; oy = rnd() * 2 * k.aim; }
    // Không có ý định đi đâu thì tay để yên
    const dx = h.x === undefined ? 0 : h.x + ox - x;
    const dy = h.y === undefined ? 0 : h.y + oy - y;
    const d = Math.hypot(dx, dy) || 1;
    const m = Math.min(d, k.speed * DT);
    x += (dx / d) * m;
    y += (dy / d) * m;
    let want = h.btnDown ?? false;
    if (rhythm && want !== btn && held <= 0) held = Math.abs(rnd()) * 2 * k.timing;
    if (held > 0) { held -= DT; if (held > 0) want = btn; else want = !btn; }
    const a = h.altDown ?? false;
    const input: Input = { ...IDLE_INPUT, x, y, ptrDown: want, ptrPressed: want && !btn, ptrReleased: !want && btn, btnDown: want, btnPressed: want && !btn, btnReleased: !want && btn, altDown: a, altPressed: a && !alt };
    btn = want;
    alt = a;
    sim.update(DT, input);
    if (out.firstScore < 0 && sim.score > 0) out.firstScore = sim.t;
    if (sim.score > lastScore) { out.quiet = Math.max(out.quiet, sim.t - lastEvent); lastEvent = sim.t; lastScore = sim.score; }
  }
  out.quiet = Math.max(out.quiet, sim.t - lastEvent);
  out.secs = sim.t;
  out.score = sim.score;
  return out;
}
