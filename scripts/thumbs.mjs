// Chụp ảnh đại diện cho trang chọn game: cho bot chơi tới một khoảnh khắc đẹp rồi lưu canvas thành WebP.
// Chạy: npm run build && node scripts/thumbs.mjs && npm run build
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { botPlay, launch, openGame, root } from './browser.mjs';

const MOMENTS = {
  'cau-tu': [6, 's.load >= 5 && s.mag.y < 330 && s.mag.x > 350 && s.mag.x < 640'],
  'khu-pho': [4, "s.busy > 0.3 && s.busy < 0.6"],
  'dau-bai-ohm': [10, "s.exact && s.busy <= 0 && s.inZone('atk').length > 1 && s.fight === 3"],
  'hai-dang': [30, 'Math.abs(s.light) > 0.9 && s.foes.filter((f) => f.d < 420).length >= 3 && s.boats.some((b) => b.d < 420)'],
  'du-cat-canh': [8, "s.mode === 'fly' && s.open && s.things.some((t) => t.kind === 'dieu' && t.x > s.p.x + 60 && t.x < s.p.x + 420 && t.y > -420) && s.p.y > -420"],
  'luot-song': [16, 's.locked && s.combo > 20 && s.a > 90'],
  'nhay-tu': [1.5, 's.charging && s.u > 5.5 && s.jumps >= 1'],
  'trom-lissajous': [6, "s.on && s.lock.part !== 'R' && s.error > 0.1 && s.error < 0.25 && s.guardX > 0 && s.guardX < 0.3"],
  'cong-huong': [70, 's.crystals.filter((c) => Math.hypot(c.x - 480, (c.y - 282) * 1.6) < 440).length >= 6 && s.target?.resp > 0.8 && s.target.vib > 0.3'],
};
const only = process.argv.slice(2);
const browser = await launch();
await Promise.all(Object.entries(MOMENTS).filter(([slug]) => !only.length || only.includes(slug)).map(async ([slug, [from, test]]) => {
  const g = await openGame(browser, slug, { query: `test=1&seed=${slug === 'cong-huong' ? 7 : 42}` });
  await g.page.click('#b-start');
  await botPlay(g.page, slug, from);
  let found = false;
  for (let i = 0; i < 900 && !found; i++) {
    await botPlay(g.page, slug, 0.1);
    found = await g.page.evaluate((code) => { const s = window.gameSim; return s.phase === 'playing' && !s.choice && Boolean((0, eval)(`(s) => ${code}`)(s)); }, test);
  }
  const data = await g.page.evaluate(() => {
    const out = document.createElement('canvas');
    out.width = 640;
    out.height = 360;
    const c = out.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(document.querySelector('canvas'), 0, 0, 640, 360);
    return out.toDataURL('image/webp', 0.82);
  });
  await writeFile(resolve(root, 'src/hub/thumbs', `${slug}.webp`), Buffer.from(data.split(',')[1], 'base64'));
  console.log(slug, found ? 'ok' : 'không gặp đúng khoảnh khắc, lấy khung cuối', Math.round(data.length / 1370), 'KB');
  await g.close();
}));
await browser.close();
