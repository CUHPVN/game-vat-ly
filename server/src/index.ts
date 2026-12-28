import { BIG_LIST, levelsOf } from '../../src/big/list';
import { daily, medalAt, medalsOf } from '../../src/games/progress';
import { GAMES } from '../../src/games/registry';
import { GROUP, isNick, type Nick } from '../../src/net/names';
import type { BoardReply, GameBoard, GameStat, LevelStat, PlayBody, Sent, StageStat, StatsReply } from '../../src/net/types';

/** Phần của D1 mà tệp này dùng, để kiểm thử thay bằng SQLite có sẵn trong Node. */
export interface Stmt { bind(...v: unknown[]): Stmt; all<T>(): Promise<{ results: T[] }>; first<T>(): Promise<T | null>; run(): Promise<unknown> }
export interface Db { prepare(sql: string): Stmt; batch<T>(list: Stmt[]): Promise<{ results: T[] }[]> }
export interface Env { DB: Db; ORIGINS: string; STATS_KEY?: string; RL?: { limit(o: { key: string }): Promise<{ success: boolean }> } }

const DAY = 86_400_000;
const VN = 7 * 3_600_000;
/** Lượt chơi giữ 180 ngày, điểm xếp hạng giữ 60 ngày. */
const KEEP_PLAYS = 180;
const KEEP_SCORES = 60;
const vnDay = (t: number): number => Math.floor((t + VN) / DAY);
const iso = (t: number): string => new Date(t).toISOString().slice(0, 10);

class Bad extends Error { constructor(readonly status: number, message: string) { super(message); } }
const int = (v: unknown, lo: number, hi: number): number => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Bad(400, 'số không hợp lệ');
  return Math.max(lo, Math.min(hi, Math.round(v)));
};
const hash = async (s: string): Promise<string> => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
/** Máy chủ chỉ giữ mã băm, nên có lộ cơ sở dữ liệu cũng không ai giả làm người chơi được. */
const whoIs = async (id: unknown): Promise<string> => {
  if (typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id)) throw new Bad(400, 'mã người chơi không hợp lệ');
  return (await hash(`rlc:${id}`)).slice(0, 32);
};

/** Ngày của bảng xếp hạng. Máy người chơi có thể ở múi giờ khác nên cho lệch một ngày. */
const boardDay = (d: unknown, now: number, back = 1): string | null => (typeof d === 'string' && Array.from({ length: back + 2 }, (_, i) => iso(now + (1 - i) * DAY)).includes(d) ? d : null);
/** Điểm quá vô lí thì không cho lên bảng. Không chặn được hết người gian, chỉ chặn chuyện lộ liễu. */
export const sane = (g: string, p: number, s: number): boolean => p > 0 && s >= 5 && p <= medalsOf(g)[2] * 12;

/** Game nhiều level chỉ nhận số thứ tự level có thật, nên không có chữ lạ nào lọt vào. */
const known = (g: string, l: unknown): boolean => { const n = levelsOf(g); return n ? typeof l === 'string' && /^[1-9]\d?$/.test(l) && Number(l) <= n : Object.hasOwn(GAMES, g); };
const BIGS = BIG_LIST.map((g) => `'${g.slug}'`).join();

async function play(env: Env, body: Partial<PlayBody>, now: number): Promise<object> {
  const who = await whoIs(body.id);
  const n: Nick = isNick(body.n) ? body.n : [0, 0, 1];
  const grp = typeof body.grp === 'string' && GROUP.test(body.grp) ? body.grp : '';
  const plays = Array.isArray(body.plays) ? body.plays.slice(0, 60) : [];
  const jobs: Stmt[] = [env.DB.prepare(`INSERT INTO players (who,a,b,c,grp,seen) VALUES (?,?,?,?,?,?) ON CONFLICT(who) DO UPDATE SET a=excluded.a,b=excluded.b,c=excluded.c,grp=excluded.grp,seen=excluded.seen
    WHERE a<>excluded.a OR b<>excluded.b OR c<>excluded.c OR grp<>excluded.grp OR seen<>excluded.seen`).bind(who, ...n, grp, vnDay(now))];
  let took = 0;
  for (const q of plays as Partial<Sent>[]) {
    if (!q || typeof q.g !== 'string' || !known(q.g, q.l)) continue;
    const at = int(q.at, 0, Number.MAX_SAFE_INTEGER);
    if (at > now + 10 * 60_000 || at < now - 7 * DAY) continue;
    const s = int(q.s, 0, 6 * 3600);
    const p = int(q.p, 0, 1e9);
    const e = q.e ? 1 : 0;
    const l = typeof q.l === 'string' && q.l ? q.l.slice(0, 60) : null;
    took += 1;
    jobs.push(env.DB.prepare(`INSERT INTO plays (who,at,g,day,s,p,e,m,l,st,src) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(who,at) DO UPDATE SET s=excluded.s,p=excluded.p,e=excluded.e,m=excluded.m,st=excluded.st WHERE plays.g=excluded.g`)
      .bind(who, at, q.g, vnDay(at), s, p, e, l ? 0 : medalAt(q.g, p), l, int(q.st ?? 0, 0, 3), q.src === 'g' || q.src === 'n' ? q.src : null));
    if (q.d && e && !l) {
      // Ngày đã khoá sổ thì vẫn ghi lượt chơi, chỉ không lên bảng
      const day = boardDay(q.d, now);
      const slug = q.g;
      if (day && daily(day).some((g) => g.slug === slug) && sane(slug, p, s)) {
        jobs.push(env.DB.prepare('INSERT INTO scores (day,g,who,p,at) VALUES (?,?,?,?,?) ON CONFLICT(day,g,who) DO UPDATE SET p=excluded.p,at=excluded.at WHERE excluded.p>scores.p').bind(day, slug, who, p, now));
      }
    }
  }
  for (const [g, v] of Object.entries(body.votes ?? {}).slice(0, 90)) {
    if (!Object.hasOwn(GAMES, g)) continue;
    if (v === 1 || v === -1) jobs.push(env.DB.prepare('INSERT INTO votes (who,g,v) VALUES (?,?,?) ON CONFLICT(who,g) DO UPDATE SET v=excluded.v WHERE votes.v<>excluded.v').bind(who, g, v));
    else if (v === 0) jobs.push(env.DB.prepare('DELETE FROM votes WHERE who=? AND g=?').bind(who, g));
  }
  await env.DB.batch(jobs);
  return { ok: true, took };
}

async function board(env: Env, body: { id?: unknown; grp?: unknown; day?: unknown }, now: number): Promise<BoardReply> {
  const day = boardDay(body.day, now, 7);
  if (!day) throw new Bad(400, 'ngày không hợp lệ');
  const who = body.id ? await whoIs(body.id) : '';
  const grp = typeof body.grp === 'string' && GROUP.test(body.grp) ? body.grp : '';
  const slugs = daily(day).map((g) => g.slug);
  // Trong nhóm thì đi từ danh sách nhóm ra điểm, còn không thì đọc thẳng bảng điểm đã xếp sẵn
  const from = grp ? 'players p JOIN scores s ON s.who=p.who AND s.day=?1 AND s.g=?2 WHERE p.grp=?3' : "scores s JOIN players p ON p.who=s.who WHERE s.day=?1 AND s.g=?2 AND ?3=''";
  const res = await env.DB.batch<Record<string, number | string>>(slugs.flatMap((g) => [
    env.DB.prepare(`SELECT s.who,s.p,p.a,p.b,p.c FROM ${from} ORDER BY s.p DESC, s.at LIMIT 10`).bind(day, g, grp),
    env.DB.prepare(`SELECT COUNT(*) n FROM ${from}`).bind(day, g, grp),
    env.DB.prepare(`SELECT p,(SELECT COUNT(*) FROM ${from} AND s.p>me.p)+1 r FROM scores me WHERE me.day=?1 AND me.g=?2 AND me.who=?4`).bind(day, g, grp, who),
  ]));
  return { day, games: slugs.map((g, i): GameBoard => {
    const [top, count, me] = res.slice(i * 3, i * 3 + 3).map((r) => r.results);
    return { g, count: Number(count[0]?.n ?? 0), top: top.map((r) => ({ n: [Number(r.a), Number(r.b), Number(r.c)], p: Number(r.p), me: !!who && r.who === who })), me: me[0] ? { rank: Number(me[0].r), p: Number(me[0].p) } : null };
  }) };
}

async function forget(env: Env, body: { id?: unknown }): Promise<object> {
  const who = await whoIs(body.id);
  await env.DB.batch(['plays', 'votes', 'scores', 'players'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE who=?`).bind(who)));
  return { ok: true };
}

async function stats(env: Env, body: { key?: unknown; days?: unknown }, now: number): Promise<StatsReply> {
  if (!env.STATS_KEY) throw new Bad(503, 'máy chủ chưa đặt khoá xem số liệu');
  // So hai mã băm để thời gian trả lời không lộ khoá đúng tới đâu
  if (typeof body.key !== 'string' || (await hash(body.key)) !== (await hash(env.STATS_KEY))) throw new Bad(403, 'khoá không đúng');
  const days = int(body.days ?? 30, 1, KEEP_PLAYS);
  const since = vnDay(now) - days + 1;
  const q = (sql: string): Stmt => env.DB.prepare(sql).bind(since);
  const [sum, back, perDay, per, again, mid, votes, stages, ranked, levels, midL] = (await env.DB.batch<Record<string, number | string>>([
    q('SELECT COUNT(DISTINCT who) people, COUNT(*) plays, COALESCE(SUM(s),0) secs FROM plays WHERE day>=?'),
    q('SELECT COUNT(*) n FROM (SELECT who FROM plays WHERE day>=? GROUP BY who HAVING COUNT(DISTINCT day)>1)'),
    q('SELECT day, COUNT(DISTINCT who) people, COUNT(*) plays FROM plays WHERE day>=? GROUP BY day ORDER BY day'),
    q("SELECT g, COUNT(DISTINCT who) people, COUNT(*) plays, SUM(s) secs, SUM(e=0 AND s<25) quick, SUM(src='g') tips FROM plays WHERE day>=? AND l IS NULL GROUP BY g"),
    q('SELECT g, SUM(n>1) again, SUM(m>0) m1, SUM(m>1) m2, SUM(m>2) m3 FROM (SELECT g, who, COUNT(*) n, MAX(m) m FROM plays WHERE day>=? AND l IS NULL GROUP BY g, who) GROUP BY g'),
    q('SELECT g, AVG(s) mid FROM (SELECT g, s, ROW_NUMBER() OVER (PARTITION BY g ORDER BY s) r, COUNT(*) OVER (PARTITION BY g) n FROM plays WHERE day>=? AND l IS NULL) WHERE r IN ((n+1)/2, (n+2)/2) GROUP BY g'),
    env.DB.prepare('SELECT g, SUM(v=1) up, SUM(v=-1) down FROM votes GROUP BY g'),
    q(`SELECT g, l, COUNT(DISTINCT who) people, COUNT(*) plays, SUM(st>0) won FROM plays WHERE day>=? AND l IS NOT NULL AND g NOT IN (${BIGS}) GROUP BY g, l ORDER BY g, MIN(at) LIMIT 600`),
    env.DB.prepare('SELECT COUNT(DISTINCT who) n FROM scores WHERE day>=?').bind(iso(now - (days - 1) * DAY)),
    q(`SELECT g, l, COUNT(*) people, SUM(n) plays, SUM(st>0) done, SUM(st) stars FROM (SELECT g, l, who, COUNT(*) n, MAX(st) st FROM plays WHERE day>=? AND g IN (${BIGS}) GROUP BY g, l, who) GROUP BY g, l`),
    q(`SELECT g, l, AVG(s) mid FROM (SELECT g, l, s, ROW_NUMBER() OVER (PARTITION BY g, l ORDER BY s) r, COUNT(*) OVER (PARTITION BY g, l) n FROM plays WHERE day>=? AND g IN (${BIGS}) AND st>0) WHERE r IN ((n+1)/2, (n+2)/2) GROUP BY g, l`),
  ])).map((r) => r.results);
  const by = (list: Record<string, number | string>[]): Map<string, Record<string, number | string>> => new Map(list.map((r) => [String(r.g), r]));
  const A = by(again); const M = by(mid); const V = by(votes); const P = by(per);
  const n = (v: unknown): number => Number(v ?? 0);
  const slugs = [...new Set([...P.keys(), ...V.keys()])];
  return {
    at: now, days, people: n(sum[0]?.people), plays: n(sum[0]?.plays), secs: n(sum[0]?.secs), back: n(back[0]?.n), ranked: n(ranked[0]?.n),
    perDay: perDay.map((r) => ({ day: n(r.day), people: n(r.people), plays: n(r.plays) })),
    games: slugs.map((g): GameStat => { const p = P.get(g); const a = A.get(g); const v = V.get(g); return { g, people: n(p?.people), plays: n(p?.plays), again: n(a?.again), mid: n(M.get(g)?.mid), secs: n(p?.secs), quick: n(p?.quick), medals: [n(a?.m1), n(a?.m2), n(a?.m3)], up: n(v?.up), down: n(v?.down), tips: n(p?.tips) }; }),
    stages: stages.map((r): StageStat => ({ g: String(r.g), l: String(r.l), people: n(r.people), plays: n(r.plays), won: n(r.won) })),
    levels: levels.map((r): LevelStat => ({ g: String(r.g), n: n(r.l), people: n(r.people), plays: n(r.plays), done: n(r.done), mid: n(midL.find((m) => m.g === r.g && m.l === r.l)?.mid), stars: n(r.done) ? n(r.stars) / n(r.done) : 0 })).sort((a, b) => a.g.localeCompare(b.g) || a.n - b.n),
  };
}

export async function handle(req: Request, env: Env, now = Date.now()): Promise<Response> {
  const origin = req.headers.get('Origin') ?? '';
  const list = env.ORIGINS.split(',');
  const allowed = list.includes(origin) || list.includes('*');
  const head: Record<string, string> = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin', ...(allowed ? { 'Access-Control-Allow-Origin': origin || '*' } : {}) };
  const say = (v: object, status = 200): Response => new Response(JSON.stringify(v), { status, headers: head });
  try {
    if (!allowed) throw new Bad(403, 'chỉ nhận từ trang Phòng chơi RLC');
    if (req.method !== 'POST') throw new Bad(405, 'chỉ nhận POST');
    // Địa chỉ mạng chỉ dùng để đếm trong bộ nhớ, không ghi lại
    if (env.RL && !(await env.RL.limit({ key: req.headers.get('CF-Connecting-IP') ?? '' })).success) throw new Bad(429, 'gửi nhanh quá, chờ một phút');
    const text = await req.text();
    if (text.length > 24_000) throw new Bad(413, 'dài quá');
    let body: Record<string, unknown>;
    try { body = JSON.parse(text) as Record<string, unknown>; } catch { throw new Bad(400, 'không đọc được'); }
    if (!body || typeof body !== 'object') throw new Bad(400, 'không đọc được');
    switch (new URL(req.url).pathname) {
      case '/play': return say(await play(env, body as Partial<PlayBody>, now));
      case '/board': return say(await board(env, body, now));
      case '/forget': return say(await forget(env, body));
      case '/stats': return say(await stats(env, body, now));
      default: throw new Bad(404, 'không có');
    }
  } catch (e) {
    return e instanceof Bad ? say({ error: e.message }, e.status) : say({ error: 'máy chủ trục trặc' }, 500);
  }
}

/** Mỗi đêm dọn dữ liệu quá hạn. */
export async function clean(env: Env, now = Date.now()): Promise<void> {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM plays WHERE day<?').bind(vnDay(now) - KEEP_PLAYS),
    env.DB.prepare('DELETE FROM scores WHERE day<?').bind(iso(now - KEEP_SCORES * DAY)),
    env.DB.prepare('DELETE FROM votes WHERE who IN (SELECT who FROM players WHERE seen<?)').bind(vnDay(now) - KEEP_PLAYS),
    env.DB.prepare('DELETE FROM players WHERE seen<?').bind(vnDay(now) - KEEP_PLAYS),
  ]);
}

export default {
  fetch: (req: Request, env: Env): Promise<Response> => handle(req, env),
  scheduled: (_e: unknown, env: Env): Promise<void> => clean(env),
};
