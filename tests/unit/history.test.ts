import { describe, expect, it } from 'vitest';
import { SafeStorage, type StorageLike } from '../../src/core/storage';
import { ago, bigSave, brief, KEEP, pack, readBook, Recorder, unpack, vote, wipe, write } from '../../src/games/history';
import { KIND } from '../../src/games/kind';
import { medalsOf } from '../../src/games/progress';
import { alike, liking, nextUp, played, rank, tasteOf, tips, TOP } from '../../src/games/recommend';
import { PROFILES } from '../../src/games/profiles';
import { GAME_LIST } from '../../src/games/registry';
import { GUIDES, LONG, SHORT } from '../../src/longmode/data';

const NOW = new Date(2027, 0, 10, 20).getTime();
const DAY = 86_400_000;
const st = (): SafeStorage => new SafeStorage(null);
const play = (s: SafeStorage, g: string, secs: number, o: { at?: number; e?: 0 | 1; p?: number; n?: number } = {}): void => {
  for (let i = 0; i < (o.n ?? 1); i++) write(s, { g, at: (o.at ?? NOW - DAY) + i * 1000, s: secs, p: o.p ?? 1, e: o.e ?? 1 });
};

describe('lịch sử', () => {
  it('ghi một ván xong, một ván bỏ dở, và số cộng dồn', () => {
    const s = st();
    const r = new Recorder(s, 'cau-ca');
    r.open('', 1000); r.close(80.4, 120, true);
    r.open('', 200000); r.save(12, 30); r.save(18, 40); r.close(20, 50);
    const b = readBook(s);
    expect(b.plays).toEqual([{ g: 'cau-ca', at: 1000, s: 80, p: 120, e: 1 }, { g: 'cau-ca', at: 200000, s: 20, p: 50, e: 0 }]);
    expect(b.by['cau-ca']).toEqual({ n: 2, s: 100, q: 1, last: 200000 });
  });
  it('đóng trang giữa ván thì ghi, chơi tiếp tới hết thì vẫn là một ván', () => {
    const s = st();
    const r = new Recorder(s, 'dao-cuc');
    r.open('', 5); r.save(10, 1);
    expect(readBook(s).by['dao-cuc']).toMatchObject({ n: 1, s: 10, q: 1 });
    r.close(95, 9, true);
    expect(readBook(s).by['dao-cuc']).toMatchObject({ n: 1, s: 95, q: 0 });
    r.close(95, 9, true);
    expect(readBook(s).plays).toHaveLength(1);
  });
  it('vừa bấm vào đã thoát thì không ghi, nhưng thua ngay thì có', () => {
    const s = st();
    const r = new Recorder(s, 'dao-cuc');
    r.open('', 5); r.close(1, 0);
    expect(readBook(s).plays).toHaveLength(0);
    r.open('', 6); r.close(2, 0, true);
    expect(readBook(s).plays).toHaveLength(1);
  });
  it('màn của chế độ dài ghi kèm tên và sao', () => {
    const s = st();
    const r = new Recorder(s, 'gon-culong');
    r.open('Cú đầu tiên', 7); r.close(30, 100, true, 3);
    expect(readBook(s).plays[0]).toMatchObject({ l: 'Cú đầu tiên', st: 3 });
  });
  it('game nhiều level ghi từng level, qua hay bỏ dở', () => {
    const s = st(); const said: unknown[] = [];
    const r = new Recorder(s, 'ba-giong');
    r.onWrite = (p, left) => said.push([p.l, p.s, p.e, p.st ?? 0, left]);
    r.open('3', 7); r.save(12, 0, true); r.close(40, 0, true, 2);
    r.open('4', 8); r.close(20, 0); r.close(20, 0);
    expect(said).toEqual([['3', 12, 0, 0, true], ['3', 40, 1, 2, false], ['4', 20, 0, 0, false]]);
    expect(readBook(s).plays.map((p) => [p.l, p.s, p.e, p.st ?? 0])).toEqual([['3', 40, 1, 2], ['4', 20, 0, 0]]);
    expect(readBook(s).by['ba-giong']).toEqual({ n: 2, s: 60, q: 1, last: 8 });
  });
  it('lượt của game nhiều level có từ trước được lấy lại đúng một lần, xoá lịch sử rồi thì thôi', () => {
    const s = st(); s.setJson('rlc_vet-sang_ext', { stars: { 0: 3, 1: 2, 2: 0 }, runs: 5, secs: 400, last: 900 });
    expect(bigSave(s, 'vet-sang')).toMatchObject({ done: 2, sum: 5 });
    expect(readBook(s).by['vet-sang']).toEqual({ n: 5, s: 400, q: 0, last: 900 });
    const r = new Recorder(s, 'vet-sang');
    r.open('3', 1000); r.close(60, 0, true, 1);
    s.setJson('rlc_vet-sang_ext', { stars: { 0: 3, 1: 2, 2: 1 }, runs: 6, secs: 460, last: 1000 });
    expect(readBook(s).by['vet-sang']).toEqual({ n: 6, s: 460, q: 0, last: 1000 });
    wipe(s);
    expect(readBook(s)).toEqual({ plays: [], by: {} });
    expect(bigSave(s, 'vet-sang').done).toBe(3);
  });
  it('tiến trình hỏng thì coi như chưa chơi', () => {
    for (const bad of ['{', 'null', '[]', '{"stars":5,"runs":"x"}', '{"stars":{"0":"3"}}']) { const s = st(); s.setItem('rlc_ba-giong_ext', bad); expect(readBook(s).by, bad).toEqual({}); expect(bigSave(s, 'ba-giong').done, bad).toBe(0); }
  });
  it('dãy level viết gọn', () => {
    expect([[3, 1, 2, 5], [1, 2], [7], [], [4, 4, 5, 6, 9, 10]].map(brief)).toEqual(['1–3, 5', '1, 2', '7', '', '4–6, 9, 10']);
  });
  it('lượt cũ bị dọn bớt mà số cộng dồn vẫn đúng', () => {
    const s = st();
    play(s, 'dao-cuc', 10, { n: KEEP + 50, at: 1 });
    expect(readBook(s).plays).toHaveLength(KEEP);
    expect(readBook(s).by['dao-cuc']).toMatchObject({ n: KEEP + 50, s: (KEEP + 50) * 10 });
    expect(JSON.stringify(readBook(s)).length).toBeLessThan(40_000);
  });
  it('dữ liệu hỏng thì coi như chưa có, không sập', () => {
    for (const bad of ['{', 'null', '[]', '"x"', '{"plays":5,"by":3}', '{"plays":[null,{"g":1}],"by":{"a":null,"b":{"n":"x"}}}']) {
      const s = st(); s.setItem('rlc_history', bad);
      expect(readBook(s), bad).toEqual({ plays: [], by: {} });
      expect(tips(s, { now: NOW }), bad).toHaveLength(4);
    }
  });
  it('xoá lịch sử không đụng tới kỉ lục', () => {
    const s = st(); s.setNumber('rlc_cau-ca_best', 99); play(s, 'cau-ca', 50);
    wipe(s);
    expect(readBook(s).plays).toHaveLength(0);
    expect(s.getNumber('rlc_cau-ca_best')).toBe(99);
  });
  it('nói ngày theo lịch, không theo 24 giờ', () => {
    expect(ago(new Date(2027, 0, 9, 23, 50).getTime(), new Date(2027, 0, 10, 0, 10).getTime())).toBe('hôm qua');
    expect(ago(NOW - 3600_000, NOW)).toBe('hôm nay');
  });
});

describe('lưu ra tệp', () => {
  it('mở lại đúng như lúc lưu', () => {
    const s = st(); play(s, 'cau-ca', 50, { n: 3 });
    const data = { rlc_history: s.getItem('rlc_history') ?? '', 'rlc_cau-ca_best': '77', 'rlc_dau-bai-ohm_ext': JSON.stringify({ money: 3, run: { ten: 'Bậc 1: Tầng "Xưởng cũ"'.replaceAll('"', '') } }) };
    expect(unpack(pack(data))).toMatchObject({ data, plays: 3 });
  });
  it('từ chối tệp lạ hoặc bị sửa', () => {
    for (const bad of ['', '{}', 'xin chào', '{"app":"khac","at":"2027-01-01","data":{"rlc_a":"1"}}', pack({}), pack({ token: 'x' }), pack({ rlc_a_best: '<img src=x onerror=alert(1)>' }), pack({ rlc_a_ext: JSON.stringify({ stars: { a: '1" onfocus="x' } }) }), '{"app":"phong-choi-rlc","at":"hôm nọ","data":{"rlc_a":"1"}}']) expect(unpack(bad), bad).toBeNull();
  });
});

describe('gợi ý', () => {
  it('bảng lối chơi khớp với trang phân tích', () => {
    for (const g of GAME_LIST) expect(KIND[g.slug], g.slug).toBeDefined();
    expect(Object.keys(KIND)).toHaveLength(GAME_LIST.length);
    for (const [k, g] of Object.entries(GUIDES)) for (const s of [...Object.keys(LONG).filter((q) => LONG[q].dir === k), ...g.next.map(([q]) => q)]) expect(KIND[s], s).toBe(k);
    for (const q of SHORT) expect(new Set(q.slugs.map((s) => KIND[s])).size).toBe(1);
    for (const s of TOP) expect(PROFILES[s], s).toBeDefined();
  });
  it('người mới: bốn game, bốn kiểu khác nhau', () => {
    const t = tips(st(), { now: NOW });
    expect(t).toHaveLength(4);
    expect(new Set(t.map((x) => PROFILES[x.slug].seg)).size).toBe(4);
    for (const x of t) expect(TOP).toContain(x.slug);
  });
  it('hay chơi giải đố thì được gợi ý giải đố, và nói rõ vì game nào', () => {
    const s = st();
    play(s, 'san-dien', 300, { n: 6 }); play(s, 'bap-benh', 200, { n: 4 }); play(s, 'dao-cuc', 5, { e: 0 });
    const [a] = rank(tasteOf(s, NOW));
    expect(KIND[a.slug]).toBe('puzzle');
    expect(['san-dien', 'bap-benh']).toContain(a.by);
    const fit = tips(s, { now: NOW }).find((x) => x.tag === 'Hợp với bạn');
    expect(fit?.why).toMatch(/San Điện|Bập Bênh/);
  });
  it('chỉ dựa vào game đã thích, không đổ cho game vừa vào đã bỏ', () => {
    const s = st(); play(s, 'dao-cuc', 5, { e: 0, n: 2 });
    expect(liking(tasteOf(s, NOW), 'dao-cuc')).toBeLessThan(0);
    for (const r of rank(tasteOf(s, NOW))) expect(r.by).toBeNull();
    const ord = rank(tasteOf(s, NOW)).map((r) => r.slug);
    expect(ord.slice(0, 10).filter((q) => KIND[q] === 'nut')).toHaveLength(0);
  });
  it('chấm "Không hợp" thì không bao giờ gợi ý lại', () => {
    const s = st(); play(s, 'san-dien', 300, { n: 5 });
    for (const g of ['gon-culong', 'chay-tau', 'xep-mach']) vote(s, g, -1);
    s.setNumber('rlc_gon-culong_best', medalsOf('gon-culong')[0] - 1);
    for (let d = 0; d < 30; d++) for (const x of tips(s, { now: NOW + d * DAY })) expect(['gon-culong', 'chay-tau', 'xep-mach']).not.toContain(x.slug);
  });
  it('chấm "Hay" nặng hơn việc chơi nhiều', () => {
    const s = st(); play(s, 'dao-cuc', 60, { n: 8 }); play(s, 'bep-dien', 60); vote(s, 'bep-dien', 1);
    const t = tasteOf(s, NOW);
    expect(liking(t, 'bep-dien')).toBeGreaterThan(liking(t, 'dao-cuc'));
    vote(s, 'bep-dien', 0);
    expect(liking(tasteOf(s, NOW), 'bep-dien')).toBeLessThan(liking(t, 'dao-cuc'));
  });
  it('đang chơi dở chế độ dài thì nhắc chơi tiếp đầu tiên', () => {
    const s = st(); s.setJson('rlc_giu-nhip_ext', { runs: 4, last: NOW - DAY, stars: { a: 2, b: 1 } });
    expect(tips(s, { now: NOW })[0]).toMatchObject({ slug: 'giu-nhip', tag: 'Chơi tiếp', href: './giu-nhip.html?tu=g#dai', why: expect.stringContaining('đã qua 2 màn, chơi lần cuối hôm qua') });
  });
  it('gần chạm huy chương thì nói đúng số còn thiếu', () => {
    const s = st(); const [d, b] = medalsOf('cau-ca'); s.setNumber('rlc_cau-ca_best', b - 1);
    expect(d).toBeLessThan(b);
    expect(tips(s, { now: NOW }).find((x) => x.tag === 'Sắp có huy chương')).toMatchObject({ slug: 'cau-ca', why: expect.stringMatching(/^Còn 1 .* bạc$/) });
  });
  it('luôn đủ bốn game khác nhau, có một kiểu lạ, kể cả khi đã chơi hết', () => {
    const s = st();
    for (const [i, g] of GAME_LIST.entries()) {
      play(s, g.slug, 60 + (i % 7) * 40, { n: 1 + (i % 4), p: 3 });
      s.setNumber(`rlc_${g.slug}_best`, medalsOf(g.slug)[i % 3]);
      if (i % 9) continue;
      const t = tips(s, { now: NOW, skip: ['dao-cuc', 'cau-ca'] });
      expect(new Set(t.map((x) => x.slug)).size, `sau ${i + 1} game`).toBe(4);
      expect(t.map((x) => x.slug)).not.toContain('dao-cuc');
      expect(t.some((x) => x.tag === 'Đổi gió')).toBe(true);
    }
    expect(GAME_LIST.every((g) => played(tasteOf(s, NOW), g.slug))).toBe(true);
    expect(tips(s, { now: NOW })).toHaveLength(4);
  });
  it('xong một game thì gợi ý game khác cùng kiểu, chê thì đổi kiểu', () => {
    let same = 0;
    for (const g of GAME_LIST) {
      const s = st(); play(s, g.slug, 200, { n: 2 });
      const a = nextUp(s, g.slug, NOW);
      expect(a.slug).not.toBe(g.slug);
      if (alike(g.slug, a.slug) >= 0.35) same++;
      vote(s, g.slug, -1);
      expect(alike(g.slug, nextUp(s, g.slug, NOW).slug), g.slug).toBeLessThan(0.35);
    }
    expect(same).toBeGreaterThan(70);
  });
  it('gợi ý trải đều, không dồn vào vài game', () => {
    const seen = new Map<string, number>();
    for (const g of GAME_LIST) { const s = st(); play(s, g.slug, 200, { n: 3 }); for (const x of tips(s, { now: NOW })) seen.set(x.slug, (seen.get(x.slug) ?? 0) + 1); }
    expect(seen.size).toBeGreaterThan(35);
  });
});

it('trình duyệt chặn lưu trữ thì vẫn chạy', () => {
  const no: StorageLike = { getItem: () => { throw new Error('chặn'); }, setItem: () => { throw new Error('chặn'); }, removeItem: () => { throw new Error('chặn'); } };
  const s = new SafeStorage(no); play(s, 'cau-ca', 50);
  expect(readBook(s).plays).toHaveLength(1);
  expect(tips(s, { now: NOW })).toHaveLength(4);
});
