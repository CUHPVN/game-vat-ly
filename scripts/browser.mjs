// Dùng chung cho các kịch bản chơi thử: mở trình duyệt có sẵn và nạp game từ bản đã gộp (file://).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const GAMES = ['cau-tu', 'khu-pho', 'dau-bai-ohm', 'hai-dang', 'du-cat-canh', 'luot-song', 'nhay-tu', 'trom-lissajous', 'cong-huong'];

export async function launch() {
  for (const channel of [undefined, 'chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch {
      // Thử trình duyệt kế tiếp.
    }
  }
  throw new Error('Không tìm thấy Chromium, Chrome hay Edge. Chạy: npx playwright install chromium');
}

export async function openGame(browser, slug, { width = 960, height = 540, query = 'test=1&seed=42', ...rest } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, ...rest });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  await page.goto(`${pathToFileURL(resolve(root, 'choi-ngay', `${slug}.html`)).href}?${query}`);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  return {
    page, errors,
    state: () => page.evaluate(() => JSON.parse(window.render_game_to_text())),
    step: (ms) => page.evaluate((v) => window.advanceTime(v), ms),
    close: () => ctx.close(),
  };
}

const botCode = `${readFileSync(resolve(root, 'tests/bots.js'), 'utf8').replaceAll('export const', 'const')}; window.BOTS = BOTS;`;

/** Cho bot chơi `seconds` giây trong trang, bằng sự kiện chuột thật trên canvas. Dừng sớm nếu `until(state)` đúng. */
export async function botPlay(page, slug, seconds) {
  await page.evaluate((code) => window.BOTS ?? (0, eval)(`(() => { ${code} })()`), botCode);
  return page.evaluate(([game, secs]) => {
    const s = window.gameSim;
    const bot = window.BOTS[game];
    const cv = document.querySelector('canvas');
    const m = (window.botMem ??= { mem: {}, t: 0, btn: false, alt: false, x: 480, y: 270 });
    const fire = (type, button) => {
      const r = cv.getBoundingClientRect();
      cv.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button, clientX: r.left + (m.x / 960) * r.width, clientY: r.top + (m.y / 540) * r.height }));
    };
    for (let i = 0; i < secs * 60 && s.phase === 'playing'; i++) {
      if (s.choice) {
        let k = bot.choose(s);
        if (s.choice.options[k]?.disabled) k = s.choice.options.findIndex((o) => !o.disabled);
        document.querySelectorAll('#c-opts .opt')[k].click();
        m.btn = m.alt = false;
        continue;
      }
      const h = bot.think(s, m.t, m.mem);
      m.x = h.x ?? m.x;
      m.y = h.y ?? m.y;
      fire('pointermove', -1);
      if (!!h.btnDown !== m.btn) fire((m.btn = !!h.btnDown) ? 'pointerdown' : 'pointerup', 0);
      if (!!h.altDown !== m.alt) fire((m.alt = !!h.altDown) ? 'pointerdown' : 'pointerup', 2);
      window.advanceTime(1000 / 60);
      m.t += 1 / 60;
    }
    return { phase: s.phase, score: s.score, t: s.t };
  }, [slug, seconds]);
}
