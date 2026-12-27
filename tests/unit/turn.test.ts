import { afterEach, describe, expect, it, vi } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { Turn, TURN_KEY } from '../../src/shell/turn';

/** Dựng một cái máy giả: có phải điện thoại không, có cho toàn màn hình và khoá hướng không. */
function device(o: { touch?: boolean; full?: boolean; lock?: 'ok' | 'no' } = {}) {
  const d = { upright: true, classes: new Set<string>(), changes: 0, asked: [] as string[], turned: (): void => undefined };
  vi.stubGlobal('window', { setTimeout });
  vi.stubGlobal('screen', {
    width: 390, height: 844,
    orientation: o.lock ? { lock: async () => { d.asked.push('khoá'); if (o.lock === 'no') throw new Error('không cho'); d.upright = false; }, unlock: () => { d.asked.push('thả'); } } : undefined,
  });
  const doc = { fullscreenElement: null as unknown, exitFullscreen: async () => { doc.fullscreenElement = null; d.asked.push('thoát'); }, documentElement: { requestFullscreen: o.full ? async () => { d.asked.push('toàn màn hình'); doc.fullscreenElement = {}; } : undefined } };
  vi.stubGlobal('document', doc);
  vi.stubGlobal('matchMedia', (q: string) => ({ get matches() { return q.includes('coarse') ? o.touch !== false : d.upright; }, addEventListener: (_: string, f: () => void) => { d.turned = f; } }));
  const app = { classList: { toggle: (c: string, on: boolean) => { if (on) d.classes.add(c); else d.classes.delete(c); } } } as unknown as HTMLElement;
  const st = new SafeStorage(null);
  return { d, st, turn: new Turn(st, app, () => { d.changes += 1; }) };
}
afterEach(() => vi.unstubAllGlobals());

describe('chơi ngang trên điện thoại', () => {
  it('máy tính thì không đụng gì', () => {
    const { d, turn } = device({ touch: false, full: true, lock: 'ok' });
    expect(turn.start()).toBeNull();
    expect([turn.phone, turn.tilted, d.asked]).toEqual([false, false, []]);
  });
  it('iPhone: vẽ nghiêng ngay, máy tự xoay thì thôi nghiêng', () => {
    const { d, turn } = device();
    expect(turn.start()).toBeNull();
    expect([turn.tilted, [...d.classes], d.changes]).toEqual([true, ['nghieng'], 1]);
    d.upright = false; d.turned();
    expect([turn.tilted, d.classes.size, d.changes]).toEqual([false, 0, 2]);
  });
  it('Android: mở toàn màn hình, khoá hướng, không phải vẽ nghiêng', async () => {
    const { d, turn } = device({ full: true, lock: 'ok' });
    await turn.start();
    expect(d.asked).toEqual(['toàn màn hình', 'khoá']);
    expect(turn.tilted).toBe(false);
  });
  it('máy không cho khoá hướng thì vẽ nghiêng thay thế', async () => {
    const { turn } = device({ full: true, lock: 'no' });
    await turn.start();
    expect(turn.tilted).toBe(true);
  });
  it('chọn cầm dọc thì nhớ và không tự xoay nữa, chọn lại thì xoay', async () => {
    const { d, st, turn } = device();
    turn.start();
    turn.flip();
    expect([turn.tilted, turn.tall, st.getItem(TURN_KEY)]).toEqual([false, true, 'doc']);
    expect(turn.start()).toBeNull();
    expect(turn.tilted).toBe(false);
    turn.flip();
    expect([turn.tilted, turn.tall]).toEqual([true, false]);
    d.upright = false; d.turned();
    expect(turn.tilted).toBe(false);
  });
});
