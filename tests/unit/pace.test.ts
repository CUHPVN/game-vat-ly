import { describe, expect, it } from 'vitest';
import { IDLE_INPUT, type Input } from '../../src/core/types';
import { BayNhieuSim, RING } from '../../src/games/bay-nhieu/sim';
import { BANDS, CongHuongSim, TX, TY } from '../../src/games/cong-huong/sim';
import { GiuNhipSim, LX, LY0, LY1, PLANTS, TOL } from '../../src/games/giu-nhip/sim';
import { humanPlay, SKILLS } from '../human';
import { DT, make } from '../play';

const input = (p: Partial<Input> = {}): Input => ({ ...IDLE_INPUT, ...p });

describe('ba game từng có đoạn vắng', () => {
  const cases = { 'bay-nhieu': [BayNhieuSim, 12], 'giu-nhip': [GiuNhipSim, 14], 'cong-huong': [CongHuongSim, 14] } as const;
  for (const [slug, [Game, limit]] of Object.entries(cases)) it(`${slug}: không quá ${limit} giây mà chẳng có gì`, () => {
    for (const k of SKILLS) for (const seed of [1, 2, 3]) expect(humanPlay(make<BayNhieuSim | GiuNhipSim | CongHuongSim>(slug, Game, seed), slug, k, 200, seed).quiet).toBeLessThanOrEqual(limit);
  });
});

describe('Bầy Nhiễu: cảnh xen kẽ', () => {
  const wait = (ok: (s: BayNhieuSim) => boolean, seed: number): BayNhieuSim => {
    const s = make('bay-nhieu', BayNhieuSim, seed);
    for (let i = 0; i < 6000 && !ok(s); i++) {
      s.hp = 100;
      if (s.choice) s.choose(0); else s.update(DT, input());
    }
    return s;
  };
  it('vòng vây luôn chừa kẽ hở đúng hướng đã báo', () => {
    for (const seed of [1, 2, 3]) {
      const s = wait((q) => q.cue?.kind === 'vay', seed);
      const a = s.cue?.a ?? 0;
      s.mobs = []; s.gear.C = 0; s.gear.R = 0; s.gear.L = 0;
      while (s.cue) s.update(DT, input());
      const ring = s.mobs.filter((m) => m.k === 'nho' && Math.abs(Math.hypot(m.x - s.x, (m.y - s.y) / 0.75) - RING) < 12);
      expect(ring.length).toBeGreaterThan(10);
      for (const m of ring) { const d = Math.atan2((m.y - s.y) / 0.75, m.x - s.x) - a; expect(Math.abs(Math.atan2(Math.sin(d), Math.cos(d)))).toBeGreaterThan(Math.PI * 0.18); }
    }
  });
  it('tường nhiễu có lỗ đủ chui lọt', () => {
    for (const seed of [1, 2, 3]) {
      const s = wait((q) => q.cue?.kind === 'tuong', seed);
      const a = s.cue?.a ?? 0;
      s.mobs = [];
      while (s.cue) s.update(DT, input());
      const at = s.mobs.filter((m) => m.go).map((m) => -Math.sin(a) * (m.x - s.x) + Math.cos(a) * (m.y - s.y)).sort((p, q) => p - q);
      expect(at.length).toBeGreaterThan(6);
      expect(Math.max(...at.slice(1).map((v, i) => v - at[i]))).toBeGreaterThan(110);
    }
  });
});

describe('Giữ Nhịp 50: nốt và sự cố', () => {
  it('phát vừa khớp thì bắt được nốt, lệch nhiều thì hụt', () => {
    const play = (extra: number): GiuNhipSim => {
      const s = make('giu-nhip', GiuNhipSim);
      while (s.t < 12) { s.out = [s.net(s.t) + extra, 0, 0]; s.want = [...s.out]; s.update(DT, input()); }
      return s;
    };
    expect(play(0).caught).toBeGreaterThanOrEqual(3);
    expect(play(TOL * 2).caught).toBe(0);
  });
  it('kéo cần tới gần mức vừa đủ thì cần tự bám', () => {
    const s = make('giu-nhip', GiuNhipSim);
    const need = s.net(0.1) - s.out[0];
    const y = LY1 - ((need + 30) / PLANTS[1].max) * (LY1 - LY0);
    s.update(DT, input({ usingPointer: true, x: LX[1], y, btnDown: true, btnPressed: true, ptrDown: true, ptrPressed: true }));
    expect(s.stuck).toBe(true);
    expect(Math.abs(s.want[1] - need)).toBeLessThan(3);
  });
  it('nhà máy hỏng thì chỉ còn 35% công suất, hai nhà máy kia đủ sức gánh', () => {
    const s = make('giu-nhip', GiuNhipSim);
    s.fault = { i: 0, left: 5 };
    s.want = [400, 60, 0];
    for (let i = 0; i < 240; i++) s.update(DT, input());
    expect(s.out[0]).toBeLessThanOrEqual(PLANTS[0].max * 0.35 + 1);
    expect(s.cap(0) + s.cap(1) + s.cap(2)).toBeGreaterThan(600);
  });
});

describe('Tháp Cộng Hưởng: phát ra mọi hướng', () => {
  it('trúng mọi pha lê đúng tần số ở mọi phía, viên lệch tần số gần như không rung', () => {
    const s = make('cong-huong', CongHuongSim);
    s.crystals = [[1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 0]].map(([x, y, band], id) => ({ id, kind: 'thuong' as const, band, u: BANDS[band], x: TX + x * 180, y: TY + y * 150, v: 0, r: 20, hp: 99, vib: 0, q: 7, shot: 9, resp: 0, dead: false, a: 0, life: 0 }));
    s.omni = 5;
    const d = 56 + BANDS[2] * 150;
    for (let i = 0; i < 30; i++) s.update(DT, input({ usingPointer: true, x: TX + d, y: TY }));
    const vib = s.crystals.slice(0, 4).map((c) => c.vib);
    expect(Math.min(vib[0], vib[1], vib[2])).toBeGreaterThan(0.5);
    expect(vib[3]).toBeLessThan(vib[0] * 0.2);
  });
});
