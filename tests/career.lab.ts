import { it } from 'vitest';
import { SafeStorage } from '../src/core/storage';
import { career } from './career';
import { SKILLS } from './human';
import { CAREERS } from './careers';

declare const process: { env: Record<string, string | undefined> };

/** Đo chế độ dài: GAME=day-chuyen HOURS=4 SKILL=0 npx vitest run --config vitest.career.ts */
it('đường tiến trình', () => {
  const g = CAREERS[process.env.GAME ?? 'day-chuyen'];
  const k = SKILLS[Number(process.env.SKILL ?? 0)];
  const c = g.make(new SafeStorage(null));
  const r = career(c, k, Number(process.env.HOURS ?? 4), g.opt);
  const ups = c.upgrades.map((u) => `${u.id}${c.lv(u.id)}/${u.max}`).join(' ');
  console.log(`KQ ${process.env.GAME} ${k.name}: ${(r.secs / 3600).toFixed(2)} giờ, ${r.runs} ván, ${r.done ? 'xong' : 'chưa xong'}, sao ${c.allStars}/${c.stages.length * 3}, khô dài nhất ${Math.round(r.dry)} s\nKQ qua màn (phút): ${JSON.stringify(r.first)}\nKQ ${ups}`);
  const n = r.steps.length;
  console.log('KQ', r.steps.filter((_, i) => i % Math.max(1, Math.floor(n / 24)) === 0).map((s) => `${Math.round(s.at / 60)}':${s.stage}=${s.money > 1e6 ? (s.money / 1e6).toFixed(1) + 'M' : s.money}`).join(' '));
}, 600000);
