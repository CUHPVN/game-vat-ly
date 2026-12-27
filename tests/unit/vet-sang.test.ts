import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../src/big/vet-sang/levels';
import { axes, gate, LAP, type Room, spot, theta } from '../../src/big/vet-sang/physics';
import { reckon, target } from '../../src/big/vet-sang/sim';

const turnSign = (r: Room['circuit'], t: number): number => { const [x0, y0] = spot(r, t, 0.8, false, 0.3); const [x1, y1] = spot(r, t, 0.8, false, 0.32); return Math.sign(x0 * y1 - y0 * x1); };

describe('vật lí của Vệt Sáng', () => {
  it('hình tròn đúng lúc trở kháng bằng R₀', () => {
    for (const part of ['C', 'L'] as const) { const [a, b] = axes({ part, q: 1 }, 0, 1); expect(Math.abs(b)).toBeCloseTo(a, 9); }
  });
  it('tụ và cuộn dây quay ngược chiều nhau, và phản ứng ngược nhau khi tăng tần số', () => {
    expect(turnSign({ part: 'C' }, 0)).toBe(-turnSign({ part: 'L' }, 0));
    const tall = (part: 'C' | 'L', t: number): number => Math.abs(axes({ part }, t, 1)[1]);
    expect(tall('C', 0.5)).toBeLessThan(tall('C', 0));
    expect(tall('L', 0.5)).toBeGreaterThan(tall('L', 0));
  });
  it('nối tiếp cộng hưởng thì nằm ngang, song song thì dựng đứng, đi qua thì lật chiều quay', () => {
    expect(Math.abs(axes({ part: 'nt', q: 2 }, 0, 1)[1])).toBeLessThan(1e-9);
    expect(Math.abs(axes({ part: 'ss', q: 2 }, 0, 1)[0])).toBeLessThan(1e-9);
    for (const part of ['nt', 'ss'] as const) expect(turnSign({ part, q: 1 }, -0.4)).toBe(-turnSign({ part, q: 1 }, 0.4));
    // Dưới f₀ mạch nối tiếp quay như tụ, trên f₀ quay như cuộn dây; mạch song song thì ngược lại
    expect(turnSign({ part: 'nt', q: 1 }, -0.4)).toBe(turnSign({ part: 'C' }, 0));
    expect(turnSign({ part: 'ss', q: 1 }, -0.4)).toBe(turnSign({ part: 'L' }, 0));
  });
  it('mạch ít hao hụt thì quanh f₀ hình đổi gấp hơn', () => { expect(theta({ part: 'nt', q: 3 }, 0.1)).toBeGreaterThan(2 * theta({ part: 'nt', q: 1 }, 0.1)); });
  it('trên vạch thẳng, đốm nhanh ở giữa và chậm ở hai đầu', () => {
    const v = (time: number): number => { const [x0, y0] = spot({ part: 'R' }, 0, 1, false, time); const [x1, y1] = spot({ part: 'R' }, 0, 1, false, time + 0.01); return Math.hypot(x1 - x0, y1 - y0); };
    expect(v(LAP / 4)).toBeGreaterThan(5 * v(0.02));
  });
  it('số đo tính ngược ra đúng linh kiện', () => {
    for (const l of LEVELS) { const got = reckon(l.m, target(l.m)).value; const want = l.m.part === 'C' ? `${(l.m.real * 1e6).toFixed(3).replace('.', ',')} µF` : l.m.part === 'L' ? `${(l.m.real * 1e3).toFixed(1).replace('.', ',')} mH` : got; expect(got).toBe(want); }
    // Level 11 và 20 là cùng một cặp linh kiện của level 7 và 9
    const f0 = 1 / (2 * Math.PI * Math.sqrt(LEVELS[6].m.real * LEVELS[8].m.real));
    expect(LEVELS[10].m.real).toBeCloseTo(f0, 6);
    expect(LEVELS[19].m.real).toBeCloseTo(f0, 6);
  });
  it('van chỉ cho qua một chiều, và trượt dọc van thì chưa tính là đâm ngược', () => {
    const v = { x1: 0.05, y1: 0, x2: 4.4, y2: 0 };
    const go = (...ys: number[]): boolean => { let side = 0; let hit = false; let py = ys[0]; for (const y of ys) { const g = gate(v, side, 2, py, 2, y); side = g.side; hit ||= g.hit; py = y; } return hit; };
    expect(go(-1, 1)).toBe(false);
    expect(go(1, -1)).toBe(true);
    // Nằm sát van rồi rung qua lại vì sai số thì không sao, nhưng lách từng chút sang hẳn bên kia thì vẫn bị chặn
    expect(go(1, 0.01, -0.01, 0.01, -0.02, 0.5)).toBe(false);
    expect(go(1, 0.01, -0.01, -0.02, -0.2)).toBe(true);
    expect(go(-1, -0.01, 0.01, -0.01, -1)).toBe(false);
  });
});

describe('chữ của Vệt Sáng', () => {
  it('đủ 20 level, mỗi level ba phòng, lời kết chỉ hiện ở cuối', () => {
    expect(LEVELS.length).toBe(20);
    for (const l of LEVELS) for (const t of [l.belief, l.snag, l.insight, l.story, l.goal, ...l.rooms]) expect(t.length, l.name).toBeGreaterThan(12);
    expect(LEVELS.filter((l) => l.after).map((l) => l.name)).toEqual(['Tiếng hát']);
  });
});
