import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handle } from '../../server/src/index';
import { SafeStorage } from '../../src/core/storage';
import { daily, dailySeed, dayOf } from '../../src/games/progress';
import { GAME_LIST, GAMES } from '../../src/games/registry';
import { agree, board, consent, drop, edit, flush, forget, hasSent, lapsed, me, newGroup, refuse, server } from '../../src/net/net';
import { FIELDS } from '../../src/net/told';
import { GROUP } from '../../src/net/names';
import type { GameStat, Sent } from '../../src/net/types';
import { csv, flags, love } from '../../src/stats/read';
import { fakeEnv } from '../d1';
import { simOf } from '../cases';
import { make } from '../play';
import { IDLE_INPUT as IDLE } from '../../src/core/types';

let env = fakeEnv();
let net: 'on' | 'off' | number = 'on';
let calls = 0;
const p = (at: number, more: Partial<Sent> = {}): Sent => ({ g: 'cau-ca', at, s: 60, p: 100, e: 1, ...more });
const rows = (t: string): number => (env.lite.prepare(`SELECT COUNT(*) n FROM ${t}`).all() as { n: number }[])[0].n;
beforeEach(() => {
  env = fakeEnv({ ORIGINS: 'http://127.0.0.1:1' }); net = 'on'; calls = 0;
  vi.stubGlobal('location', { search: '?server=http://127.0.0.1:8787' });
  vi.stubGlobal('fetch', async (url: string, o: RequestInit) => {
    calls += 1;
    if (net === 'off') throw new TypeError('mất mạng');
    if (typeof net === 'number') return new Response('{}', { status: net });
    return handle(new Request(url, { method: 'POST', body: o.body as string, headers: { Origin: 'http://127.0.0.1:1' } }), env);
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('xin phép trước khi gửi', () => {
  it('chưa hỏi hoặc từ chối thì không gửi, không cất, không tạo mã', async () => {
    for (const say of ['', 'no']) {
      const st = new SafeStorage(null);
      if (say) refuse(st);
      drop(st, p(Date.now()), ['cau-ca', 1]);
      expect(await flush(st)).toBe(false);
      expect([calls, me(st), st.getItem('rlc_toi'), st.getItem('rlc_cho-gui')]).toEqual([0, null, null, null]);
    }
  });
  it('đồng ý với bản kể thiếu thì ngừng gửi và được hỏi lại, trả lời xong thì vẫn là người cũ', async () => {
    for (const heard of ['yes', 'yes:g,s,p,votes,id', `yes:${FIELDS.slice(1).join()}`]) {
      const st = new SafeStorage(null); const id = agree(st).id;
      drop(st, p(Date.now() - 9000)); await flush(st);
      st.setItem('rlc_dong-y', heard); const n = calls;
      drop(st, p(Date.now()), ['cau-ca', 1]);
      expect([consent(st), lapsed(st), await flush(st), me(st), st.getItem('rlc_cho-gui'), calls - n], heard).toEqual(['', true, false, null, null, 0]);
      expect(agree(st).id).toBe(id);
      expect([consent(st), lapsed(st)]).toEqual(['yes', false]);
    }
    // Người đã từ chối thì không bị hỏi lại
    const st = new SafeStorage(null); refuse(st);
    expect([consent(st), lapsed(st)]).toEqual(['no', false]);
  });
  it('hỏi lại mà trả lời Không thì vẫn xoá được những gì đã gửi', async () => {
    const st = new SafeStorage(null); agree(st);
    drop(st, p(Date.now())); await flush(st);
    st.setItem('rlc_dong-y', 'yes'); refuse(st);
    expect([rows('plays'), hasSent(st), me(st)]).toEqual([1, true, null]);
    await forget(st);
    expect([rows('plays'), rows('players'), hasSent(st)]).toEqual([0, 0, false]);
  });
  it('chỉ nhận máy chủ thử trên chính máy này', () => {
    expect(server('?server=http://localhost:8787')).toBe('http://localhost:8787');
    for (const bad of ['https://ke-xau.com', 'http://localhost:8787.ke-xau.com', 'http://127.0.0.1:80@ke-xau.com', 'http://localhost:1/x', '//ke-xau.com']) expect(server(`?server=${encodeURIComponent(bad)}`), bad).toBe(server(''));
  });
  it('xoá thì máy chủ sạch, mã cũ bị quên; mất mạng thì báo chứ không giả vờ xong', async () => {
    const st = new SafeStorage(null); const old = agree(st).id;
    drop(st, p(Date.now())); await flush(st);
    net = 'off';
    await expect(forget(st)).rejects.toThrow();
    expect(consent(st)).toBe('yes');
    net = 'on';
    await forget(st);
    expect([rows('plays'), rows('players'), consent(st)]).toEqual([0, 0, 'no']);
    expect(agree(st).id).not.toBe(old);
  });
});

describe('gửi', () => {
  it('mất mạng thì giữ lại, có mạng thì gửi đủ, không gửi trùng', async () => {
    const st = new SafeStorage(null); agree(st); const t = Date.now();
    net = 'off';
    for (let i = 0; i < 3; i++) { drop(st, p(t - i * 1000)); expect(await flush(st)).toBe(false); }
    net = 429; expect(await flush(st)).toBe(false);
    net = 'on'; expect(await flush(st)).toBe(true);
    expect(rows('plays')).toBe(3);
    const n = calls; await flush(st);
    expect(calls).toBe(n);
  });
  it('máy chủ chê nội dung thì bỏ, không kẹt mãi', async () => {
    const st = new SafeStorage(null); agree(st);
    drop(st, p(Date.now())); net = 400; await flush(st);
    net = 'on'; await flush(st);
    expect([rows('plays'), st.getItem('rlc_cho-gui')]).toEqual([0, null]);
  });
  it('lượt mới tới trong lúc đang gửi thì không bị bỏ mất', async () => {
    const st = new SafeStorage(null); agree(st); const t = Date.now();
    drop(st, p(t - 5000, { s: 10, e: 0 }));
    const go = flush(st);
    drop(st, p(t - 5000, { s: 80 })); drop(st, p(t));
    await go; await flush(st);
    expect(env.lite.prepare('SELECT s FROM plays ORDER BY at').all()).toEqual([{ s: 80 }, { s: 60 }]);
  });
  it('đổi tên, vào nhóm rồi lên bảng', async () => {
    const st = new SafeStorage(null); agree(st);
    for (let i = 0; i < 50; i++) expect(newGroup()).toMatch(GROUP);
    edit(st, { n: [0, 0, 42], grp: 'KM7QX' });
    const day = dayOf(new Date()); const g = daily(day)[0].slug;
    drop(st, p(Date.now(), { g, d: day })); await flush(st);
    const r = await board(st, day, 'KM7QX');
    expect(r.games[0]).toMatchObject({ g, count: 1, me: { rank: 1 }, top: [{ n: [0, 0, 42], me: true }] });
  });
});

describe('ván hôm nay', () => {
  it('mã ván đổi theo ngày và theo game', () => {
    const s = new Set(GAME_LIST.flatMap((g) => ['2027-01-01', '2027-01-02', '2027-01-03'].map((d) => dailySeed(d, g.slug))));
    expect(s.size).toBeGreaterThan(235);
    for (const x of s) expect(Number.isInteger(x) && x > 0).toBe(true);
  });
  it('game nào cũng mở ra đúng một ván như nhau, dù trước đó vừa chơi ván khác', () => {
    const diff: string[] = [];
    for (const g of GAME_LIST) {
      const seed = dailySeed('2027-01-01', g.slug);
      const run = (warm: boolean): string => {
        const sim = make(g.slug, simOf(g.slug), warm ? 5 : seed);
        if (warm) { for (let i = 0; i < 600; i++) sim.update(1 / 60, IDLE); sim.seed = seed; sim.start(); }
        for (let i = 0; i < 480; i++) sim.update(1 / 60, IDLE);
        return JSON.stringify([sim.score, sim.phase, sim.debug()]);
      };
      if (run(true) !== run(false)) diff.push(GAMES[g.slug].title);
    }
    expect(diff).toEqual([]);
  });
});

describe('đọc số liệu', () => {
  const g = (more: Partial<GameStat>): GameStat => ({ g: 'cau-ca', people: 40, plays: 100, again: 25, mid: 60, secs: 6000, quick: 10, medals: [25, 12, 3], up: 12, down: 3, tips: 5, ...more });
  it('game ổn thì không bị nhắc, game có vấn đề thì nói đúng vấn đề', () => {
    expect(flags([g({})], [])).toEqual([]);
    expect(flags([g({ quick: 50 })], [])[0].what).toBe('Nhiều ván bỏ ngay');
    expect(flags([g({ medals: [5, 1, 0] })], [])[0].what).toBe('Có vẻ khó quá');
    expect(flags([g({ medals: [40, 38, 30] })], [])[0].what).toBe('Có vẻ dễ quá');
    expect(flags([g({ again: 3 })], [])[0].what).toBe('Chơi một lần rồi thôi');
    expect(flags([g({ people: 3, plays: 3, quick: 3, medals: [0, 0, 0] })], [])).toEqual([]);
    expect(flags([], [{ g: 'gon-culong', l: 'Hố cát', people: 20, plays: 90, won: 4 }])[0].what).toBe('Kẹt ở màn Hố cát');
    const lv = (people: number, done: number) => flags([], [], [{ g: 'ba-giong', n: 7, people, plays: 50, done, mid: 60, stars: 2 }]).map((f) => f.what);
    expect([lv(20, 11), lv(20, 15), lv(9, 0)]).toEqual([['Nhiều người dừng ở level 7'], [], []]);
  });
  it('một người khen chưa đủ để đứng đầu', () => {
    expect(love(g({ people: 1, again: 1, up: 1, down: 0 }))).toBeLessThan(love(g({ again: 30, up: 14, down: 1 })));
    expect(love(g({ people: 0, plays: 0, again: 0, up: 0, down: 0 }))).toBe(50);
  });
  it('tệp CSV mở bằng bảng tính không chạy công thức lạ', () => {
    expect(csv([['=HYPERLINK("x")', 5, 'a,b', -3]])).toBe('\uFEFF"\'=HYPERLINK(""x"")",5,"a,b",-3');
  });
});
