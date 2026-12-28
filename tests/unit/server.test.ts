import { describe, expect, it } from 'vitest';
import { clean, type Env, handle, sane } from '../../server/src/index';
import { BIG_LIST, levelsOf } from '../../src/big/list';
import { MEDALS } from '../../src/games/medals';
import { daily, medalsOf } from '../../src/games/progress';
import { ANIMALS, GROUP, isNick, nick, TRAITS } from '../../src/net/names';
import type { BoardReply, Sent, StatsReply } from '../../src/net/types';
import { fakeEnv } from '../d1';

const NOW = Date.UTC(2027, 0, 10, 5);
const DAY = 86_400_000;
const TODAY = '2027-01-10';
const id = (n: number): string => n.toString(16).padStart(32, '0');
const ask = async <T>(env: Env, path: string, body: unknown, { now = NOW, origin = 'https://cuhpvn.github.io', method = 'POST' } = {}): Promise<{ status: number; body: T; res: Response }> => {
  const res = await handle(new Request(`https://x.dev${path}`, { method, headers: { Origin: origin, 'CF-Connecting-IP': '1.2.3.4' }, ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}) }), env, now);
  return { status: res.status, body: (await res.json()) as T, res };
};
const play = (env: Env, n: number, plays: Partial<Sent>[], more: object = {}, now = NOW) => ask<{ ok: boolean; took: number }>(env, '/play', { id: id(n), n: [n % ANIMALS.length, 1, 1 + (n % 99)], grp: '', votes: {}, plays: plays.map((p, i) => ({ g: 'cau-ca', at: now - 1000 * (i + 1), s: 60, p: 100, e: 1, ...p })), ...more }, { now });
const [G1] = daily(TODAY).map((g) => g.slug);

describe('biệt danh', () => {
  it('đủ nhiều, không trùng, và số lạ thì bị loại', () => {
    expect(new Set(ANIMALS).size * new Set(TRAITS).size * 99).toBeGreaterThan(30_000);
    expect(nick([0, 0, 42])).toBe('Cú Mèo Lanh Lẹ 42');
    for (const bad of [null, 'x', [1, 2], [99, 0, 1], [0, 0, 0], [0, 0, 100], [0.5, 0, 1], ['<b>', 0, 1]]) expect(isNick(bad), JSON.stringify(bad)).toBe(false);
  });
});

describe('nhận lượt chơi', () => {
  it('ghi được, gửi lại cùng lượt thì sửa chứ không thêm', async () => {
    const env = fakeEnv();
    expect((await play(env, 1, [{ at: NOW - 9000, s: 10, e: 0 }])).body).toEqual({ ok: true, took: 1 });
    await play(env, 1, [{ at: NOW - 9000, s: 95, p: medalsOf('cau-ca')[1] }]);
    expect(env.lite.prepare('SELECT s,e,m FROM plays').all()).toEqual([{ s: 95, e: 1, m: 2 }]);
  });
  it('không lưu mã gốc, địa chỉ mạng hay thứ gì ngoài các cột đã khai', async () => {
    const env = fakeEnv();
    await play(env, 77, [{ d: TODAY, g: G1 }], { email: 'a@b.c', name: 'Tên Thật' });
    const dump = JSON.stringify(['players', 'plays', 'scores', 'votes'].map((t) => env.lite.prepare(`SELECT * FROM ${t}`).all()));
    for (const s of [id(77), '1.2.3.4', 'a@b.c', 'Tên Thật']) expect(dump).not.toContain(s);
  });
  it('bỏ qua game lạ, giờ lạ, và kẹp số quá lớn', async () => {
    const env = fakeEnv();
    const r = await play(env, 1, [{ g: 'khong-co' }, { g: '__proto__' }, { at: NOW + DAY }, { at: NOW - 30 * DAY }, { s: 1e12, p: 1e15, at: NOW - 5 }]);
    expect(r.body.took).toBe(1);
    expect(env.lite.prepare('SELECT s,p FROM plays').all()).toEqual([{ s: 21600, p: 1e9 }]);
  });
  it('từ chối nơi lạ, mã sai, dữ liệu hỏng, gửi dồn dập', async () => {
    const env = fakeEnv();
    expect((await ask(env, '/play', {}, { origin: 'https://ke-xau.com' })).status).toBe(403);
    expect((await ask(env, '/play', {}, { origin: 'https://ke-xau.com' })).res.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect((await ask(env, '/play', { id: "' OR 1=1 --" })).status).toBe(400);
    expect((await ask(env, '/play', '{hỏng')).status).toBe(400);
    expect((await ask(env, '/play', 'null')).status).toBe(400);
    expect((await play(env, 1, [{ s: 'x' as unknown as number }])).status).toBe(400);
    expect((await ask(env, '/play', 'x'.repeat(30_000))).status).toBe(413);
    expect((await ask(env, '/la', {})).status).toBe(404);
    expect((await ask(env, '/play', '', { method: 'GET' })).status).toBe(405);
    expect((await play({ ...env, RL: { limit: async () => ({ success: false }) } }, 1, [{}])).status).toBe(429);
    expect(env.lite.prepare('SELECT COUNT(*) n FROM plays').all()).toEqual([{ n: 0 }]);
  });
});

describe('bảng xếp hạng', () => {
  const board = async (env: Env, n: number, grp = '', day = TODAY): Promise<BoardReply> => (await ask<BoardReply>(env, '/board', { id: id(n), day, grp })).body;
  it('xếp theo điểm cao nhất của từng người, biết mình hạng mấy dù ngoài top 10', async () => {
    const env = fakeEnv();
    for (let i = 1; i <= 14; i++) await play(env, i, [{ g: G1, d: TODAY, p: i * 10 }]);
    await play(env, 3, [{ g: G1, d: TODAY, p: 5, at: NOW - 77 }]);
    const [b] = (await board(env, 3)).games;
    expect(b).toMatchObject({ g: G1, count: 14, me: { rank: 12, p: 30 } });
    expect(b.top).toHaveLength(10);
    expect(b.top[0]).toEqual({ n: [14, 1, 15], p: 140, me: false });
    expect((await board(env, 14)).games[0].top[0].me).toBe(true);
    expect((await board(env, 99)).games[0].me).toBeNull();
  });
  it('chỉ nhận ván xong, đúng ba game của ngày, không phải chế độ dài, điểm không vô lí', async () => {
    const env = fakeEnv();
    const other = Object.keys(MEDALS).find((g) => !daily(TODAY).some((q) => q.slug === g)) as string;
    await play(env, 1, [{ g: G1, d: TODAY, e: 0 }, { g: other, d: TODAY }, { g: G1, d: TODAY, l: 'Màn 1' }, { g: G1 }, { g: G1, d: TODAY, p: medalsOf(G1)[2] * 50 }, { g: G1, d: TODAY, s: 1 }]);
    expect((await board(env, 1)).games.map((g) => g.count)).toEqual([0, 0, 0]);
    expect((await play(env, 1, [{ g: G1, d: '2026-12-01' }])).body.took).toBe(1);
    expect(env.lite.prepare('SELECT COUNT(*) n FROM scores').all()).toEqual([{ n: 0 }]);
    expect(sane(G1, medalsOf(G1)[2] * 3, 60)).toBe(true);
  });
  it('nhóm có bảng riêng, hạng tính trong nhóm', async () => {
    const env = fakeEnv();
    expect(GROUP.test('KM7QX') && !GROUP.test('km7qx') && !GROUP.test('KM0QX')).toBe(true);
    for (let i = 1; i <= 6; i++) await play(env, i, [{ g: G1, d: TODAY, p: i * 10 }], { grp: i % 2 ? 'KM7QX' : '' });
    const [b] = (await board(env, 3, 'KM7QX')).games;
    expect(b).toMatchObject({ count: 3, me: { rank: 2, p: 30 } });
    expect(b.top.map((r) => r.p)).toEqual([50, 30, 10]);
    expect((await board(env, 3)).games[0].me?.rank).toBe(4);
  });
  it('xem lại được bảy ngày, xa hơn thì không', async () => {
    const env = fakeEnv();
    expect((await ask(env, '/board', { day: '2027-01-04' })).status).toBe(200);
    expect((await ask(env, '/board', { day: '2026-12-20' })).status).toBe(400);
    expect((await ask(env, '/board', { day: 5 })).status).toBe(400);
  });
});

describe('quyền của người chơi', () => {
  it('xoá là mất hết dấu vết của mình, người khác còn nguyên', async () => {
    const env = fakeEnv();
    for (const n of [1, 2]) await play(env, n, [{ g: G1, d: TODAY }], { votes: { [G1]: 1 } });
    await ask(env, '/forget', { id: id(1) });
    for (const t of ['plays', 'votes', 'scores', 'players']) expect(env.lite.prepare(`SELECT COUNT(*) n FROM ${t}`).all(), t).toEqual([{ n: 1 }]);
  });
  it('dữ liệu quá hạn tự được dọn', async () => {
    const env = fakeEnv();
    await play(env, 1, [{ g: G1, d: TODAY }], { votes: { [G1]: 1 } });
    await clean(env, NOW + 61 * DAY);
    expect([env.lite.prepare('SELECT COUNT(*) n FROM scores').all(), env.lite.prepare('SELECT COUNT(*) n FROM plays').all()]).toEqual([[{ n: 0 }], [{ n: 1 }]]);
    await clean(env, NOW + 200 * DAY);
    for (const t of ['plays', 'votes', 'players']) expect(env.lite.prepare(`SELECT COUNT(*) n FROM ${t}`).all(), t).toEqual([{ n: 0 }]);
  });
});

describe('trang xem số liệu', () => {
  it('sai khoá hoặc chưa đặt khoá thì không xem được', async () => {
    expect((await ask(fakeEnv(), '/stats', { key: '' })).status).toBe(503);
    expect((await ask(fakeEnv({ STATS_KEY: 'dung' }), '/stats', { key: 'sai' })).status).toBe(403);
    expect((await ask(fakeEnv({ STATS_KEY: 'dung' }), '/stats', {})).status).toBe(403);
  });
  it('đếm đúng', async () => {
    const env = fakeEnv({ STATS_KEY: 'dung' });
    const [d, b] = medalsOf('cau-ca');
    await play(env, 1, [{ s: 10, e: 0, p: 5 }, { s: 60, p: d, src: 'g' }, { s: 90, p: b }], { votes: { 'cau-ca': 1 } });
    await play(env, 2, [{ s: 20, p: 1, e: 0 }], { votes: { 'cau-ca': -1, 'dao-cuc': 1 } });
    await play(env, 2, [{ g: 'gon-culong', l: 'Cú đầu', st: 3, s: 30 }, { g: 'gon-culong', l: 'Cú đầu', st: 0, s: 30 }, { g: 'gon-culong', l: 'Hố cát', st: 0, s: 40 }], { votes: { 'dao-cuc': 0 } }, NOW - 2 * DAY);
    const s = (await ask<StatsReply>(env, '/stats', { key: 'dung', days: 30 })).body;
    expect(s).toMatchObject({ people: 2, plays: 7, secs: 280, back: 1 });
    expect(s.perDay.map((x) => [x.people, x.plays])).toEqual([[1, 3], [2, 4]]);
    expect(s.games.find((g) => g.g === 'cau-ca')).toEqual({ g: 'cau-ca', people: 2, plays: 4, again: 1, mid: 40, secs: 180, quick: 2, medals: [1, 1, 0], up: 1, down: 1, tips: 1 });
    expect(s.games.find((g) => g.g === 'dao-cuc')).toBeUndefined();
    expect(s.stages).toEqual([{ g: 'gon-culong', l: 'Hố cát', people: 1, plays: 1, won: 0 }, { g: 'gon-culong', l: 'Cú đầu', people: 1, plays: 2, won: 1 }]);
    expect((await ask<StatsReply>(env, '/stats', { key: 'dung', days: 1 })).body.plays).toBe(4);
  });
  it('hai game nhiều level: đếm từng level, ai vào, ai qua, ai bỏ dở', async () => {
    const env = fakeEnv({ STATS_KEY: 'dung' });
    await play(env, 1, [{ g: 'ba-giong', l: '2', e: 0, s: 9, p: 0 }, { g: 'ba-giong', l: '1', st: 2, s: 50, p: 0 }, { g: 'ba-giong', l: '1', st: 3, s: 30, p: 0 }, { g: 'ba-giong', l: '1', e: 0, s: 12, p: 0 }]);
    await play(env, 2, [{ g: 'ba-giong', l: '1', st: 1, s: 90, p: 0 }, { g: 'ba-giong', l: '10', st: 1, s: 70, p: 0 }, { g: 'vet-sang', l: '3', e: 0, p: 0 }]);
    const s = (await ask<StatsReply>(env, '/stats', { key: 'dung' })).body;
    expect(s.levels).toEqual([
      { g: 'ba-giong', n: 1, people: 2, plays: 4, done: 2, mid: 50, stars: 2 }, { g: 'ba-giong', n: 2, people: 1, plays: 1, done: 0, mid: 0, stars: 0 },
      { g: 'ba-giong', n: 10, people: 1, plays: 1, done: 1, mid: 70, stars: 1 }, { g: 'vet-sang', n: 3, people: 1, plays: 1, done: 0, mid: 0, stars: 0 },
    ]);
    // Không lẫn vào bảng ván thường và bảng chế độ dài
    expect([s.plays, s.games, s.stages]).toEqual([7, [], []]);
  });
  it('level không có thật thì bỏ qua, và hai game này không lên bảng xếp hạng, không nhận lượt chấm', async () => {
    const env = fakeEnv();
    const bad = [undefined, '', '0', '21', '1.5', '01', ' 1', 'Tên Thật', 5 as unknown as string];
    expect((await play(env, 1, bad.map((l) => ({ g: 'vet-sang', l })))).body.took).toBe(0);
    expect((await play(env, 1, BIG_LIST.map((g) => ({ g: g.slug, l: String(levelsOf(g.slug)), d: TODAY })), { votes: { 'ba-giong': 1 } })).body.took).toBe(2);
    expect(['scores', 'votes'].map((t) => env.lite.prepare(`SELECT COUNT(*) n FROM ${t}`).all())).toEqual([[{ n: 0 }], [{ n: 0 }]]);
  });
  it('mười nghìn lượt vẫn trả lời nhanh', async () => {
    const env = fakeEnv({ STATS_KEY: 'dung' });
    env.lite.exec('BEGIN');
    const slugs = Object.keys(MEDALS);
    const ins = env.lite.prepare('INSERT INTO plays (who,at,g,day,s,p,e,m) VALUES (?,?,?,?,?,?,?,?)');
    for (let i = 0; i < 10_000; i++) ins.run(`w${i % 400}`, NOW - i * 1000, slugs[i % 80], Math.floor((NOW + 7 * 3600_000) / DAY) - (i % 20), 30 + (i % 90), i, i % 3 ? 1 : 0, i % 4);
    env.lite.exec('COMMIT');
    const t = performance.now();
    const s = (await ask<StatsReply>(env, '/stats', { key: 'dung' })).body;
    expect(s.games).toHaveLength(80);
    expect(performance.now() - t).toBeLessThan(2500);
  });
});
