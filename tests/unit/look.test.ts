import { afterEach, describe, expect, it, vi } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { GAME_LIST } from '../../src/games/registry';
import { contrast, LOOK_KEY, lookOf, paper, setLook } from '../../src/shell/look';

const CSS = import.meta.glob('../../src/{hub,history,board,stats,lessons,market,longmode,net,shell}/*.css', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const page = Object.entries(CSS).find(([k]) => k.endsWith('/page.css'))?.[1] ?? '';
const set = (block: string): Record<string, string> => Object.fromEntries([...block.matchAll(/--([a-z-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const [light, dark] = [page.slice(page.indexOf(':root {'), page.indexOf(':root[')), page.slice(page.indexOf(':root['), page.indexOf('#nen'))].map(set);
const mix = (a: string, b: string, part: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * part + parseInt(b.slice(i, i + 2), 16) * (1 - part)).toString(16).padStart(2, '0')).join('')}`;
const machine = (night: boolean): void => { vi.stubGlobal('matchMedia', () => ({ matches: night, addEventListener: () => undefined })); };
afterEach(() => vi.unstubAllGlobals());

describe('chọn nền', () => {
  it('chưa chọn thì theo máy, chọn rồi thì giữ, chọn trùng máy thì lại theo máy', () => {
    const st = new SafeStorage(null);
    machine(true); expect(lookOf(st)).toBe('toi');
    machine(false); expect(lookOf(st)).toBe('sang');
    setLook(st, 'toi'); expect(lookOf(st)).toBe('toi');
    machine(true); expect(lookOf(st)).toBe('toi');
    setLook(st, 'sang'); expect(lookOf(st)).toBe('sang');
    setLook(st, 'toi'); expect(st.getItem(LOOK_KEY)).toBeNull();
  });
});
describe('chữ đọc được ở cả hai nền', () => {
  it('hai bộ màu có đủ tên như nhau, và mọi tên được gọi đều có', () => {
    expect(Object.keys(light).length).toBeGreaterThan(15);
    expect(Object.keys(dark)).toEqual(Object.keys(light));
    const used = new Set(Object.entries(CSS).filter(([k]) => !/shell\/style\.css$/.test(k)).flatMap(([, s]) => [...s.matchAll(/var\(--([a-z-]+)/g)].map((m) => m[1])));
    expect([...used].filter((n) => !(n in light) && !['c', 'ci', 'n'].includes(n))).toEqual([]);
  });
  it('các trang', () => {
    const bad: string[] = [];
    for (const [name, c] of Object.entries({ sáng: light, tối: dark })) {
      for (const [a, b, need] of [['chu', 'nen', 7], ['chu', 'giay', 7], ['chu', 'nhat', 4.5], ['chu', 'ranh', 4.5], ['chu', 'am', 4.5], ['lk', 'nen', 4.5], ['lk', 'giay', 4.5], ['dam-chu', 'dam', 4.5], ['chon-chu', 'chon', 4.5], ['mo', 'giay', 4.5], ['mo', 'nen', 4.5], ['dong', 'nen', 2.9], ['dong', 'giay', 3], ['xanh', 'giay', 3], ['net', 'nen', 3], ['net', 'giay', 3], ['vien', 'nen', 2.5], ['vien', 'giay', 2.4]] as const) {
        const got = contrast(c[a], c[b]); if (got < need) bad.push(`${name}: ${a} trên ${b} được ${got.toFixed(2)}, cần ${need}`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('bảng chọn của cả 80 game', () => {
    const bad: string[] = [];
    for (const { title, theme: t } of GAME_LIST) for (const look of ['sang', 'toi'] as const) {
      const p = paper(t, look);
      const got = [contrast(p.ink, p.panel), contrast(p.ink, mix(t.accent, p.panel, 0.24)), contrast(t.accentInk, t.accent)];
      if (got[0] < 7 || got[1] < 4.5 || contrast(p.over, t.bg) < 3) bad.push(`${title} ${look}: ${got.map((v) => v.toFixed(1)).join(' ')}`);
      if (look === 'toi') expect(contrast(p.panel, '#000000'), title).toBeLessThan(contrast(p.ink, '#000000'));
    }
    expect(bad).toEqual([]);
  });
  it('không trang nào còn ghi cứng màu nền sáng', () => {
    const left = Object.entries(CSS).filter(([k]) => !/shell\/|net\/ask/.test(k)).flatMap(([k, s]) => [...s.matchAll(/#(24303a|fffdf7|ece6d8|9a4513|ece3cf|ddd3bd|cfc5ae)\b/g)].map((m) => `${k} ${m[0]}`));
    expect(left).toEqual([]);
  });
});
