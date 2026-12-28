// Thử phần số liệu và bảng xếp hạng với máy chủ đang chạy trên máy này.
// Trước đó: cd server, npm run db:local, npm run dev. Khoá xem số liệu lấy từ server/.dev.vars
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, root } from './browser.mjs';

const SERVER = 'http://127.0.0.1:8787';
const KEY = /STATS_KEY="([^"]+)"/.exec(await readFile(resolve(root, 'server/.dev.vars'), 'utf8'))?.[1] ?? '';
const shots = resolve(root, 'test-results');
await mkdir(shots, { recursive: true });
const fails = [];
const check = (ok, what) => { if (!ok) fails.push(what); };
let nth = 0;
// Thêm số thứ tự để mở lại cùng một trang thì trang thật sự tải lại
const url = (f, q = '', h = '') => `${pathToFileURL(resolve(root, 'choi-ngay', f)).href}?server=${SERVER}&lan=${++nth}${q}${h}`;
const browser = await launch();
async function person(w = 1000, h = 640) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  const errs = []; const sent = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('request', (r) => { if (r.url().startsWith(SERVER)) sent.push([new URL(r.url()).pathname, r.postData() ?? '']); });
  return { ctx, p, errs, sent };
}
/** Chơi một ván hôm nay tới hết với số điểm cho trước. */
const run = async (p, slug, score, secs = 30) => {
  await p.goto(url(`${slug}.html`, '&test=1&tu=n', '#ngay'));
  await p.click('#b-start');
  await p.evaluate(([sc, s]) => { const g = window.gameSim; window.advanceTime(500); g.t = s; g.setScore(sc); g.end('Xong', [], true); }, [score, secs]);
};
const a = await person();
await a.p.goto(url('index.html'));
check(!(await a.p.locator('.ask').count()), 'Người mới chưa chơi gì đã bị hỏi gửi số liệu');
const today = await a.p.locator('.daily .three a').evaluateAll((l) => l.map((x) => /([a-z0-9-]+)\.html/.exec(x.getAttribute('href'))[1]));
check((await a.p.locator('.daily a[href="./xep-hang.html"]').count()) === 1, 'Trang chủ thiếu liên kết bảng xếp hạng');

// Ván hôm nay: hai người khác nhau mở ra cùng một ván
const seeds = await Promise.all([a, await person()].map(async (x) => { await x.p.goto(url(`${today[0]}.html`, '', '#ngay')); const s = await x.p.locator('#m-day').innerText(); await x.p.goto(url(`${today[0]}.html`, '&test=1&seed=' + Math.ceil(Math.random() * 999), '#ngay')); await x.p.click('#b-start'); return [s, await x.p.evaluate(() => window.gameSim.seed)].join(); }));
check(seeds[0] === seeds[1] && seeds[0].includes('Ván hôm nay'), `Ván hôm nay khác nhau giữa hai người: ${seeds}`);

// Chưa đồng ý thì không gửi gì
await run(a.p, today[0], 120);
check(a.sent.length === 0, 'Chưa đồng ý mà đã gửi số liệu');
check(await a.p.locator('#o-rank .ask').isVisible(), 'Hết ván hôm nay không hỏi đưa lên bảng');
await a.p.screenshot({ path: resolve(shots, 'hoi-gui.png') });
await a.p.click('#o-rank [data-ok="1"]');
await a.p.waitForFunction(() => /Hạng/.test(document.getElementById('o-rank').textContent), null, { timeout: 8000 }).catch(() => {});
check(/Hạng \d+ trên \d+ người hôm nay/.test(await a.p.locator('#o-rank').innerText()), `Đồng ý xong không ra hạng: ${await a.p.locator('#o-rank').innerText()}`);
await a.p.screenshot({ path: resolve(shots, 'ra-hang.png') });
const body = a.sent.filter(([u]) => u === '/play').map(([, b]) => JSON.parse(b));
check(body.length > 0 && body.every((b) => Object.keys(b).sort().join() === 'grp,id,n,plays,votes'), `Gửi thừa thứ không khai: ${Object.keys(body[0] ?? {})}`);
check(body.flatMap((b) => b.plays).length > 0 && body.flatMap((b) => b.plays).every((q) => Object.keys(q).every((k) => ['g', 'at', 's', 'p', 'e', 'l', 'st', 'd', 'src'].includes(k))), 'Lượt chơi gửi thừa thông tin');

// Người từ chối: không gửi gì, không bị hỏi lại, vẫn xem được bảng
const no = await person();
await run(no.p, today[0], 50);
await no.p.click('#o-rank [data-ok="0"]');
await run(no.p, today[0], 60);
check(!(await no.p.locator('#o-rank').isVisible()), 'Đã từ chối mà còn hỏi');
await no.p.goto(url('xep-hang.html'));
await no.p.waitForSelector('.boards:not(.wait) li');
check(no.sent.every(([u, b]) => u === '/board' && !('id' in JSON.parse(b))), 'Từ chối mà vẫn gửi mã người chơi');

// Bảng xếp hạng, nhóm và liên kết mời
await a.p.goto(url('xep-hang.html'));
await a.p.waitForSelector('.boards li.me');
const name = await a.p.locator('.who b').innerText();
await a.p.click('#rename');
await a.p.waitForFunction((n) => document.querySelector('.boards li.me span')?.textContent !== n && document.querySelector('.boards li.me span')?.textContent === document.querySelector('.who b')?.textContent, name, { timeout: 8000 }).catch(() => fails.push('Đổi tên không hiện lên bảng'));
await a.p.click('#make');
await a.p.waitForSelector('.code');
const code = await a.p.locator('.code').innerText();
await a.p.waitForSelector('.boards:not(.wait) li.me');
check((await a.p.locator('.boards article').first().locator('li').count()) === 1, 'Nhóm mới phải chỉ có một người');
const friend = await person(390, 800);
await friend.p.goto(url('xep-hang.html', '', `#nhom=${code}`));
await friend.p.click('.ask [data-ok="1"]');
await friend.p.waitForSelector('.code');
check((await friend.p.locator('.code').innerText()) === code, 'Liên kết mời không đưa vào nhóm');
await run(friend.p, today[0], 200);
await friend.p.waitForFunction(() => /Hạng/.test(document.getElementById('o-rank').textContent), null, { timeout: 8000 }).catch(() => fails.push('Bạn trong nhóm không ra hạng'));
await friend.p.goto(url('xep-hang.html'));
await friend.p.waitForSelector('#grp');
await friend.p.click('#grp');
await friend.p.waitForFunction(() => document.querySelectorAll('.boards article:first-child li').length === 2, null, { timeout: 8000 }).catch(() => fails.push('Bảng nhóm không đủ hai người'));
check(await friend.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Bảng xếp hạng tràn ngang trên điện thoại');
await friend.p.screenshot({ path: resolve(shots, 'xep-hang-nho.png'), fullPage: true });

// Đóng trang giữa ván vẫn gửi được, mất mạng thì gửi bù
await friend.p.goto(url('cau-tu.html', '&test=1&tu=g'));
await friend.p.click('#b-start');
await friend.p.evaluate(() => window.advanceTime(7000));
await friend.p.goto(url('index.html'));
await friend.p.waitForTimeout(800);
check(friend.sent.some(([, b]) => b.includes('"cau-tu"') && b.includes('"src":"g"')), 'Bỏ dở giữa ván không gửi được');
await friend.ctx.route(`${SERVER}/**`, (r) => r.abort());
await run(friend.p, today[1], 90);
await friend.p.waitForFunction(() => /Chưa nối được/.test(document.getElementById('o-rank').textContent), null, { timeout: 8000 }).catch(() => fails.push('Mất mạng không báo'));
await friend.ctx.unroute(`${SERVER}/**`);
await friend.p.goto(url('xep-hang.html'));
await friend.p.waitForFunction(() => document.querySelectorAll('.boards li.me').length === 2, null, { timeout: 8000 }).catch(() => fails.push('Có mạng lại mà không gửi bù'));

// Người đồng ý từ lúc bản kể còn thiếu: ngừng gửi, được hỏi lại ở trang chủ, đồng ý thì vẫn là người cũ, từ chối thì vẫn xoá được
const old = await person(390, 800);
await old.p.goto(url('lich-su.html'));
await old.p.click('#on');
await run(old.p, today[2], 70);
await old.p.waitForFunction(() => /Hạng/.test(document.getElementById('o-rank').textContent), null, { timeout: 8000 }).catch(() => fails.push('Người cũ chưa lên được bảng'));
const who = () => old.p.evaluate(() => JSON.parse(localStorage.getItem('rlc_toi')).id);
const id = await who();
await old.p.evaluate(() => localStorage.setItem('rlc_dong-y', 'yes'));
const before = old.sent.filter(([u]) => u === '/play').length;
await run(old.p, 'cau-tu', 80);
await old.p.goto(url('index.html'));
check(/kể thiếu/.test(await old.p.locator('.ask').innerText().catch(() => '')), 'Không hỏi lại người đồng ý bản cũ');
check(old.sent.filter(([u]) => u === '/play').length === before, 'Chưa trả lời lại mà vẫn gửi');
await old.p.screenshot({ path: resolve(shots, 'hoi-lai.png') });
await old.p.click('.ask [data-ok="1"]');
await old.p.goto(url('index.html'));
check(!(await old.p.locator('.ask').count()) && (await who()) === id, 'Đồng ý lại mà còn hỏi, hoặc bị đổi thành người khác');
await old.p.evaluate(() => localStorage.setItem('rlc_dong-y', 'yes'));
await old.p.goto(url('lich-su.html', '', '#so-lieu'));
check(/tạm ngừng/.test(await old.p.locator('header .lead').innerText()), 'Trang lịch sử không nói đang tạm ngừng');
await old.p.screenshot({ path: resolve(shots, 'tam-ngung.png') });
await old.p.click('#off');
check(await old.p.locator('#forget').isVisible(), 'Từ chối rồi thì không còn chỗ xoá số liệu cũ');
await old.p.click('#forget');
await old.p.waitForFunction(() => /Đã xoá mọi số liệu/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => fails.push('Tắt rồi thì không xoá được số liệu cũ'));
check(!(await old.p.locator('#forget').count()), 'Xoá xong vẫn còn nút xoá');

// Hai game nhiều level: chưa đồng ý thì không gửi, đồng ý thì gửi level vừa chơi, bỏ dở cũng biết
const big = await person(780, 360);
const level = async (p, slug, n, how) => {
  await p.goto(url(`${slug}.html`, `&test=1&level=${n}`));
  await p.click('#i-go');
  await p.evaluate(() => { window.advanceTime(500); window.gameSim.t = 40; });
  if (how === 'qua') await p.evaluate(() => { const g = window.gameSim; g.stars = 2; g.end('Xong', [], true); });
  if (how === 've') { await p.click('#b-pause'); await p.click('#b-quit'); }
};
const last = (x) => x.sent.filter(([u]) => u === '/play').flatMap(([, b]) => JSON.parse(b).plays).at(-1);
await big.p.goto(url('ba-giong.html'));
check(!(await big.p.locator('.ask').count()), 'Game nhiều level hỏi gửi số liệu khi chưa chơi gì');
await level(big.p, 'ba-giong', 1, 've');
check(await big.p.locator('#s-map .ask').isVisible(), 'Bỏ dở level rồi về bản đồ mà không hỏi');
await level(big.p, 'ba-giong', 1, 'qua');
check(big.sent.length === 0, 'Game nhiều level chưa đồng ý mà đã gửi');
check(await big.p.locator('#s-over .ask').isVisible(), 'Qua level không hỏi gửi số liệu');
check(await big.p.evaluate(() => { const c = document.getElementById('s-over').getBoundingClientRect(); const o = document.getElementById('o-next').getBoundingClientRect(); return o.top >= c.top && o.bottom <= c.bottom; }), 'Câu hỏi đẩy nút sang level kế ra khỏi màn hình điện thoại');
await big.p.screenshot({ path: resolve(shots, 'hoi-level.png') });
await big.p.click('#s-over [data-ok="1"]');
await big.p.waitForTimeout(500);
check(JSON.stringify(last(big), ['g', 'l', 's', 'e', 'st']) === '{"g":"ba-giong","l":"1","s":40,"e":1,"st":2}', `Đồng ý xong không gửi level vừa qua: ${JSON.stringify(last(big))}`);
check(big.sent.length === 1 && !(await big.p.locator('.ask').count()), 'Đồng ý xong mà còn hỏi, hoặc gửi cả lượt chơi trước đó');
await level(big.p, 'vet-sang', 2, 've');
await big.p.waitForTimeout(500);
check(last(big)?.g === 'vet-sang' && last(big).l === '2' && last(big).e === 0, `Bỏ dở level không gửi: ${JSON.stringify(last(big))}`);
await level(big.p, 'vet-sang', 3, '');
await big.p.goto(url('index.html'));
await big.p.waitForTimeout(800);
check(last(big)?.l === '3' && last(big).e === 0, 'Đóng trang giữa level không gửi được');
const book = await big.p.evaluate(() => JSON.parse(localStorage.getItem('rlc_history') ?? '{"plays":[],"by":{}}'));
const logged = book.plays.map((q) => `${q.g} ${q.l} ${q.st ?? 0}`);
check(['ba-giong 1 2', 'vet-sang 2 0', 'vet-sang 3 0'].every((q) => logged.includes(q)), `Lịch sử chơi thiếu level: ${logged.join('; ')}`);
check(['ba-giong', 'vet-sang'].every((g) => book.by[g]?.n === book.plays.filter((q) => q.g === g).length), `Lịch sử chơi đếm sai số lượt: ${JSON.stringify(book.by)}`);
await big.p.goto(url('lich-su.html'));
const page = await big.p.locator('#app').innerText();
check(['Ba Giọng', 'Vệt Sáng', 'Qua level 1', 'Chưa qua level 2, 3', '1/20 level'].every((w) => page.includes(w)), 'Trang Lịch sử chơi không hiện hai game nhiều level');
await no.p.goto(url('vet-sang.html'));
const quiet = no.sent.length;
await level(no.p, 'vet-sang', 1, 'qua');
check(!(await no.p.locator('.ask').count()) && no.sent.length === quiet, 'Đã từ chối mà game nhiều level còn hỏi hoặc còn gửi');
await no.p.click('#o-map'); await no.p.click('[data-t="how"]');
check(/Số liệu ẩn danh đang tắt/.test(await no.p.locator('.kbody').innerText()), 'Mục Cách chơi không nói số liệu đang tắt');

// Trang xem số liệu
const boss = await person(1280, 900);
await boss.p.goto(url('so-lieu.html'));
await boss.p.fill('#key', 'sai'); await boss.p.click('#in button');
await boss.p.waitForFunction(() => /không đúng/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => fails.push('Sai khoá không báo'));
await boss.p.fill('#key', KEY); await boss.p.click('#in button');
await boss.p.waitForSelector('.sum');
check((await boss.p.locator('.wide tbody tr').count()) > 0 && (await boss.p.locator('.cols .col').count()) === 30, 'Trang số liệu thiếu bảng hoặc biểu đồ');
check((await boss.p.locator('.lv').count()) === 2 && /^1\. Loa/.test(await boss.p.locator('.lv').last().locator('tbody td').first().innerText()), `Trang số liệu thiếu bảng từng level: ${await boss.p.locator('.lv').last().innerText().catch(() => 'không có')}`);
await boss.p.click('[data-c="people"]');
check((await boss.p.locator('th[aria-sort="descending"]').innerText()).startsWith('Người'), 'Bấm cột không xếp lại');
await boss.p.screenshot({ path: resolve(shots, 'so-lieu.png'), fullPage: true });
await boss.p.setViewportSize({ width: 390, height: 800 });
check(await boss.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Trang số liệu tràn ngang trên điện thoại');

// Xoá số liệu của mình
await friend.p.goto(url('lich-su.html', '', '#so-lieu'));
await friend.p.click('#forget');
await friend.p.waitForFunction(() => /Đã xoá mọi số liệu/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => fails.push('Xoá số liệu không báo xong'));
await a.p.goto(url('xep-hang.html'));
await a.p.waitForSelector('#grp'); await a.p.click('#grp');
await a.p.waitForFunction(() => document.querySelectorAll('.boards article:first-child li').length === 1, null, { timeout: 8000 }).catch(() => fails.push('Đã xoá mà vẫn còn trên bảng'));
await a.p.goto(url('xep-hang.html')); await a.p.setViewportSize({ width: 1280, height: 900 }); await a.p.waitForSelector('.boards:not(.wait) li.me');
await a.p.screenshot({ path: resolve(shots, 'xep-hang.png'), fullPage: true });
for (const x of [a, no, friend, old, big, boss]) check(x.errs.length === 0, `Lỗi trang: ${x.errs.join(' | ')}`);
await browser.close();
if (fails.length) { console.error(`\nHỎNG ${fails.length} mục:\n- ${fails.join('\n- ')}`); process.exit(1); }
console.log('\nĐạt: xin phép, ván hôm nay, xếp hạng, nhóm, gửi bù, từng level, xoá và trang số liệu đều chạy với máy chủ thật.');
