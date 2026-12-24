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
await Promise.all([1, 2, 3].map(async () => {
  for (let slug = queue.shift(); slug; slug = queue.shift()) {
    const score = await desktop(slug);
    await phone(slug);
    console.log(`${slug.padEnd(16)} điểm sau 25 giây: ${score}`);
  }
}));

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const hub = await ctx.newPage();
await hub.goto(pathToFileURL(resolve(root, 'choi-ngay/index.html')).href);
check((await hub.locator('a.game').count()) === GAMES.length, 'Trang chọn game không đủ số game');
await hub.evaluate(() => document.fonts.ready.then(() => true));
await hub.screenshot({ path: resolve(shots, 'index.png'), fullPage: true });
for (const slug of GAMES) {
  await hub.goto(pathToFileURL(resolve(root, 'choi-ngay/index.html')).href);
  await hub.click(`a[href="./${slug}.html"]`);
  check(await hub.locator('#b-start').isVisible(), `Liên kết tới ${slug} hỏng`);
  await hub.click('.back');
  check((await hub.locator('a.game').count()) === GAMES.length, `${slug}: không quay lại được trang chọn`);
}
// Trang bài học: đủ bài, bài nào cũng có mục tiêu, nội dung và dẫn đúng sang game
await hub.goto(pathToFileURL(resolve(root, 'choi-ngay/bai-hoc.html')).href);
const les = await hub.evaluate(() => [...document.querySelectorAll('article')].map((a) => ({ id: a.id, goals: a.querySelectorAll('.goals li').length, content: a.querySelectorAll('.content li').length, play: a.querySelector('a.play')?.getAttribute('href') })));
check(les.length === GAMES.length, `Trang bài học có ${les.length} bài, cần ${GAMES.length}`);
for (const l of les) check(l.goals >= 2 && l.content >= 3 && l.play === `./${l.id}.html`, `Bài ${l.id} thiếu nội dung`);
await hub.screenshot({ path: resolve(shots, 'bai-hoc.png') });
await browser.close();
if (fails.length) {
  console.error(`\nHỎNG ${fails.length} mục:\n- ${fails.join('\n- ')}`);
  process.exit(1);
}
console.log(`\nĐạt: ${GAMES.length} game chạy từ tệp, không lỗi console, tạm dừng và liên kết đều đúng.`);
