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
  check((await p.evaluate((s) => localStorage.getItem(`rlc_${s}_best`), slug)) === null, `${slug}: chế độ dài ghi đè kỉ lục ván thường`);
  await p.setViewportSize({ width: 390, height: 800 });
  await p.click('#b-camp');
  check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${slug}: bản đồ tràn ngang trên điện thoại`);
  check(g.errors.length === 0, `${slug} (chế độ dài): ${g.errors.join(' | ')}`);
  await g.close();
}
const longs = ['chay-tau', 'day-chuyen', 'dau-bai-ohm', 'bay-nhieu', 'giu-nhip', 'gon-culong', 'san-dien', 'xep-mach'];
await Promise.all(longs.map(long));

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
await hub.click('.segs button[data-f="dai"]');
check((await hub.locator('a.game:visible').count()) === longs.length, 'Bộ lọc Chơi dài không đúng số game');
await browser.close();
if (fails.length) {
  console.error(`\nHỎNG ${fails.length} mục:\n- ${fails.join('\n- ')}`);
  process.exit(1);
}
console.log(`\nĐạt: ${GAMES.length} game chạy từ tệp, không lỗi console, tạm dừng và liên kết đều đúng.`);
