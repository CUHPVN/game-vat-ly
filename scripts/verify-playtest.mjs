// Chơi thử mọi game trong trình duyệt thật, mở thẳng từ tệp (file://) như người dùng bấm đúp.
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { botPlay, GAMES, launch, openGame, root } from './browser.mjs';

const shots = resolve(root, 'test-results');
await mkdir(shots, { recursive: true });
const fails = [];
const check = (ok, what) => { if (!ok) fails.push(what); };
const browser = await launch();

async function desktop(slug) {
  const g = await openGame(browser, slug);
  check((await g.state()).phase === 'menu', `${slug}: chưa ở menu`);
  await g.page.click('#b-start');
  const r = await botPlay(g.page, slug, 25);
  check(r.score > 0, `${slug}: bot chơi 25 giây mà không có điểm`);
  await g.page.screenshot({ path: resolve(shots, `${slug}.png`) });
  if (r.phase === 'playing' && !(await g.state()).choice) {
    await g.page.keyboard.press('Escape');
    check((await g.state()).phase === 'paused', `${slug}: Esc không tạm dừng`);
    const before = (await g.state()).tick;
    await g.step(500);
    check((await g.state()).tick === before, `${slug}: tạm dừng mà vẫn chạy`);
    await g.page.click('#b-resume');
    check((await g.state()).phase === 'playing', `${slug}: không chơi tiếp được`);
  }
  check(g.errors.length === 0, `${slug}: ${g.errors.join(' | ')}`);
  await g.close();
  return r.score;
}

/** Chạy thật bằng requestAnimationFrame, màn hình điện thoại, chạm bằng ngón tay. */
async function phone(slug) {
  const g = await openGame(browser, slug, { width: 740, height: 360, query: 'seed=42', hasTouch: true, isMobile: true });
  await g.page.tap('#b-start');
  await g.page.waitForTimeout(600);
  await g.page.touchscreen.tap(370, 200);
  await g.page.waitForTimeout(900);
  const info = await g.page.evaluate(() => {
    const cv = document.querySelector('canvas').getBoundingClientRect();
    return { hud: !document.getElementById('hud').hidden, fit: cv.width <= innerWidth + 1 && cv.height <= innerHeight + 1, scroll: document.documentElement.scrollWidth <= innerWidth };
  });
  check(info.hud && info.fit && info.scroll, `${slug}: màn hình điện thoại bị lệch ${JSON.stringify(info)}`);
  check(g.errors.length === 0, `${slug} (điện thoại): ${g.errors.join(' | ')}`);
  await g.close();
}

const queue = [...GAMES];
await Promise.all([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(async () => {
  for (let slug = queue.shift(); slug; slug = queue.shift()) {
    const score = await desktop(slug);
    await phone(slug);
    console.log(`${slug.padEnd(16)} điểm sau 25 giây: ${score}`);
  }
}));

/** Chế độ dài: vào bản đồ, chơi màn đầu, bỏ dở, mở lại trang vẫn còn tiến trình, và ván thường không bị ảnh hưởng. */
async function long(slug) {
  const g = await openGame(browser, slug);
  const p = g.page;
  await p.click('#b-camp');
  check(await p.locator('.camp').isVisible().catch(() => false) || await p.locator('#s-camp').isVisible(), `${slug}: không mở được chế độ dài`);
  await p.locator('[data-s]:not([disabled])').first().click();
  for (let i = 0; i < 20; i++) await p.evaluate(() => { const s = window.gameSim; if (s.choice) s.choose(Math.max(0, s.choice.options.findIndex((o) => !o.disabled))); window.advanceTime(250); });
  check(await p.evaluate(() => window.gameSim.extended), `${slug}: màn dài không chạy`);
  check(await p.evaluate(() => [...document.querySelectorAll('#hud-chips b')].every((b) => b.textContent !== '–')), `${slug}: thanh chỉ số còn dấu gạch`);
  await p.screenshot({ path: resolve(shots, `${slug}-dai.png`) });
  await p.evaluate(() => { window.gameSim.toMenu(); const c = window.campaign; c.settle(true); c.save.stars[c.stages[0].id] = 2; c.store(); });
  const key = `rlc_${slug}_ext`;
  check(await p.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}').runs >= 1, key), `${slug}: tiến trình không được lưu`);
  check(await p.evaluate(() => Object.values({ ...localStorage }).every((v) => !/[<\\]/.test(v))), `${slug}: dữ liệu lưu có kí tự lạ, tệp lưu sẽ không mở lại được`);
  check((await p.evaluate((s) => localStorage.getItem(`rlc_${s}_best`), slug)) === null, `${slug}: chế độ dài ghi đè kỉ lục ván thường`);
  await p.setViewportSize({ width: 390, height: 800 });
  await p.click('#b-camp');
  check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${slug}: bản đồ tràn ngang trên điện thoại`);
  check(g.errors.length === 0, `${slug} (chế độ dài): ${g.errors.join(' | ')}`);
  await g.close();
}
const longs = ['chay-tau', 'day-chuyen', 'dau-bai-ohm', 'bay-nhieu', 'giu-nhip', 'gon-culong', 'san-dien', 'xep-mach'];
// Lịch sử và gợi ý: dùng một trình duyệt như người thật, chơi rồi đóng giữa chừng, xem lịch sử, lưu ra tệp, mở ở máy khác
/** Nền tối: theo máy khi chưa chọn, nút đổi được, sang trang khác và vào game vẫn giữ. */
async function night() {
  const c = await browser.newContext({ viewport: { width: 390, height: 800 }, colorScheme: 'dark' });
  const p = await c.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const at = (f) => pathToFileURL(resolve(root, 'choi-ngay', f)).href;
  const mau = () => p.evaluate(() => [document.documentElement.dataset.mau, getComputedStyle(document.body).backgroundColor].join(' '));
  // Màu phải có trước khi phần chính của trang chạy, nếu không sẽ loé nền sáng
  await p.addInitScript(() => { new MutationObserver((_, o) => { if (document.body) { window.som = document.documentElement.dataset.mau; o.disconnect(); } }).observe(document, { childList: true, subtree: true }); });
  for (const f of ['index.html', 'bai-hoc.html', 'thi-truong.html', 'mo-rong.html', 'lich-su.html', 'xep-hang.html', 'so-lieu.html']) {
    await p.goto(at(f));
    check((await mau()) === 'toi rgb(20, 25, 30)' && (await p.evaluate(() => window.som)) === 'toi', `${f}: máy để nền tối mà trang không tối ngay: ${await mau()}`);
    const hit = await p.evaluate(() => { const b = document.getElementById('nen').getBoundingClientRect(); return [...document.querySelectorAll('h1, .home')].some((e) => { const r = document.createRange(); r.selectNodeContents(e); const line = e.getBoundingClientRect(); return [...r.getClientRects()].some((q) => q.right > b.left && q.left < b.right && Math.min(q.bottom, line.bottom) > b.top && Math.max(q.top, line.top) < b.bottom); }); });
    check(!hit, `${f}: nút đổi nền đè lên chữ`);
  }
  await p.goto(at('index.html'));
  await p.click('#nen');
  check((await mau()).startsWith('sang') && (await p.locator('#nen').innerText()) === 'Nền tối', 'Bấm nút không về nền sáng');
  await p.goto(at('cau-ca.html'));
  const day = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--panel'));
  await p.goto(at('index.html')); await p.click('#nen'); await p.goto(at('cau-ca.html'));
  const dark = await p.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue('--panel'), localStorage.getItem('rlc_giao-dien')]);
  check(dark[0] !== day && dark[1] === null, `Game không theo nền đã chọn: ${day} ${dark}`);
  check(errs.length === 0, `Nền tối có lỗi: ${errs.join(' | ')}`);
  await c.close();
}
async function history() {
  const url = (f) => pathToFileURL(resolve(root, 'choi-ngay', f)).href;
  const me = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await me.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const book = () => p.evaluate(() => JSON.parse(localStorage.getItem('rlc_history') ?? '{"plays":[],"by":{}}'));
  await p.goto(url('index.html'));
  check((await p.locator('.you a[href*=".html?tu=g"] img').count()) === 4 && (await p.locator('.you h2').innerText()) === 'Nên thử trước', 'Người mới không thấy bốn game nên thử');
  await p.goto(url('lich-su.html'));
  check(await p.locator('.empty').isVisible(), 'Lịch sử trống không có lời nhắn');
  // Chơi hết một ván, chấm Hay, rồi theo gợi ý
  await p.goto(`${url('san-dien.html')}?test=1&seed=42`);
  await p.click('#b-start');
  await p.evaluate(() => { window.advanceTime(9000); window.gameSim.end('Xong', ['thử'], true); });
  check(await p.locator('#s-over').isVisible() && (await p.locator('#o-tip').innerText()).startsWith('Thử '), 'Hết ván không có gợi ý');
  await p.click('.vote [data-v="1"]');
  check((await p.locator('.vote [aria-pressed="true"]').innerText()) === 'Hay', 'Chấm game không ăn');
  await p.screenshot({ path: resolve(shots, 'het-van.png') });
  await p.click('#o-tip');
  check(await p.locator('#b-start').isVisible() && !p.url().includes('san-dien'), 'Gợi ý sau ván không mở được game khác');
  // Bỏ dở bằng cách bấm về danh sách giữa ván
  await p.goto(`${url('cau-ca.html')}?test=1&seed=42`);
  await p.click('#b-start');
  await p.evaluate(() => window.advanceTime(8000));
  await p.keyboard.press('Escape');
  await p.click('#s-pause a.alt');
  const b = await book();
  check(b.plays.length === 2 && b.by['cau-ca']?.n === 1 && b.plays[1].e === 0 && b.plays[1].s === 8, `Bỏ dở giữa ván không được ghi đúng: ${JSON.stringify(b.plays)}`);
  check(b.by['san-dien']?.v === 1, 'Điểm chấm không được lưu');
  check((await p.locator('.you h2').innerText()) === 'Hợp với bạn' && (await p.locator('.you').innerText()).includes('San Điện'), 'Trang chủ không gợi ý theo game đã chấm Hay');
  await p.screenshot({ path: resolve(shots, 'goi-y.png') });
  // Trang lịch sử
  await p.goto(url('lich-su.html'));
  check((await p.locator('.day li').count()) === 2 && (await p.locator('tbody tr').count()) === 2, 'Trang lịch sử thiếu dòng');
  const [down] = await Promise.all([p.waitForEvent('download'), p.click('#save')]);
  const saved = resolve(shots, 'luu.json');
  await down.saveAs(saved);
  await p.click('[data-g="cau-ca"][data-v="-1"]');
  check((await book()).by['cau-ca'].v === -1, 'Chấm ở trang lịch sử không ăn');
  await p.click('#wipe'); await p.click('#wipe');
  check((await book()).plays.length === 0 && (await p.locator('.day li').count()) === 0, 'Xoá lịch sử không chạy');
  await me.close();
  // Máy khác, màn hình điện thoại
  const other = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const q = await other.newPage();
  await q.goto(url('lich-su.html'));
  await q.setInputFiles('#load', { name: 'la.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"khac"}') });
  check((await q.locator('#ask').innerText()).includes('không phải'), 'Tệp lạ không bị từ chối');
  await q.setInputFiles('#load', saved);
  await q.click('#yes');
  check((await q.locator('.day li').count()) === 2, 'Mở tệp đã lưu ở máy khác không ra lịch sử');
  check(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Trang lịch sử tràn ngang trên điện thoại');
  check(await q.locator('.vote button').first().evaluate((el) => el.getBoundingClientRect().right <= innerWidth), 'Nút chấm game nằm ngoài màn hình điện thoại');
  await q.screenshot({ path: resolve(shots, 'lich-su-nho.png'), fullPage: true });
  await q.goto(url('index.html'));
  check(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Trang chủ tràn ngang trên điện thoại');
  await q.screenshot({ path: resolve(shots, 'goi-y-nho.png') });
  check(errs.length === 0, `lịch sử: ${errs.join(' | ')}`);
  await other.close();
}
await Promise.all([...longs.map(long), history(), night()]);

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const hub = await ctx.newPage();
await hub.goto(pathToFileURL(resolve(root, 'choi-ngay/index.html')).href);
check((await hub.locator('a.game').count()) === GAMES.length, 'Trang chọn game không đủ số game');
await hub.evaluate(() => document.fonts.ready.then(() => true));
await hub.screenshot({ path: resolve(shots, 'index.png'), fullPage: true });
const links = [...GAMES];
await Promise.all([1, 2, 3, 4].map(async () => {
  const p = await ctx.newPage();
  for (let slug = links.shift(); slug; slug = links.shift()) {
    await p.goto(pathToFileURL(resolve(root, 'choi-ngay/index.html')).href);
    await p.click(`a[href="./${slug}.html"]`);
    check(await p.locator('#b-start').isVisible(), `Liên kết tới ${slug} hỏng`);
    await p.click('.back');
    check((await p.locator('a.game').count()) === GAMES.length, `${slug}: không quay lại được trang chọn`);
  }
  await p.close();
}));
await hub.click('#lucky');
check(await hub.locator('#b-start').isVisible(), 'Nút chọn giúp không mở được game');
// Trang bài học: đủ bài, bài nào cũng có mục tiêu, nội dung và dẫn đúng sang game
await hub.goto(pathToFileURL(resolve(root, 'choi-ngay/bai-hoc.html')).href);
const les = await hub.evaluate(() => [...document.querySelectorAll('article')].map((a) => ({ id: a.id, goals: a.querySelectorAll('.goals li').length, content: a.querySelectorAll('.content li').length, play: a.querySelector('a.play')?.getAttribute('href') })));
check(les.length === GAMES.length, `Trang bài học có ${les.length} bài, cần ${GAMES.length}`);
for (const l of les) check(l.goals >= 2 && l.content >= 3 && l.play === `./${l.id}.html`, `Bài ${l.id} thiếu nội dung`);
await hub.screenshot({ path: resolve(shots, 'bai-hoc.png') });
// Trang thị trường: game nào cũng có nguồn ý tưởng, số liệu nào cũng có liên kết nguồn, lọc theo nhóm chạy được
await hub.goto(pathToFileURL(resolve(root, 'choi-ngay/thi-truong.html')).href);
check((await hub.locator('.ideas article').count()) === GAMES.length, 'Trang thị trường thiếu game');
check((await hub.locator('.facts section').count()) === (await hub.locator('.facts .src a[href^="https://"]').count()), 'Có số liệu thiếu nguồn');
await hub.click('.pick button[data-f="quan"]');
check((await hub.locator('.ideas article:visible').count()) < GAMES.length, 'Bộ lọc nhóm người chơi không chạy');
await hub.setViewportSize({ width: 390, height: 800 });
check(await hub.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Trang thị trường bị tràn ngang trên điện thoại');
await hub.click('.pick button[data-f=""]');
await hub.screenshot({ path: resolve(shots, 'thi-truong-nho.png') });
await hub.setViewportSize({ width: 1280, height: 900 });
await hub.screenshot({ path: resolve(shots, 'thi-truong.png') });
// Trang chế độ dài: đủ game, nguồn nào cũng có liên kết, không tràn trên điện thoại. Bộ lọc "Chơi dài" ở trang chọn game đúng số
await hub.goto(pathToFileURL(resolve(root, 'choi-ngay/mo-rong.html')).href);
check((await hub.locator('table').first().locator('tbody tr').count()) === longs.length, 'Trang chế độ dài thiếu game');
check((await hub.locator('.facts section').count()) === (await hub.locator('.facts .src a[href^="https://"]').count()), 'Trang chế độ dài có số liệu thiếu nguồn');
await hub.screenshot({ path: resolve(shots, 'mo-rong.png'), fullPage: true });
await hub.setViewportSize({ width: 390, height: 800 });
check(await hub.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Trang chế độ dài bị tràn ngang trên điện thoại');
await hub.setViewportSize({ width: 1280, height: 900 });
await hub.goto(pathToFileURL(resolve(root, 'choi-ngay/index.html')).href);
// Bản chơi từ tệp không có máy chủ: không hỏi gửi số liệu, không chỉ sang bảng xếp hạng, nhưng vẫn có ván của ngày
check((await hub.locator('.ask, a[href="./xep-hang.html"]').count()) === 0 && (await hub.locator('.daily a[href$="#ngay"]').count()) === 3, 'Bản chơi từ tệp hiện nhầm phần xếp hạng');
await hub.click('.segs button[data-f="dai"]');
check((await hub.locator('a.game:visible').count()) === longs.length, 'Bộ lọc Chơi dài không đúng số game');
await browser.close();
if (fails.length) {
  console.error(`\nHỎNG ${fails.length} mục:\n- ${fails.join('\n- ')}`);
  process.exit(1);
}
console.log(`\nĐạt: ${GAMES.length} game chạy từ tệp, không lỗi console, tạm dừng và liên kết đều đúng.`);
