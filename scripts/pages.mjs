// Sinh trang <slug>.html và main.ts còn thiếu cho mọi game trong registry. Chạy: npm run pages
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GAME_LIST } from '../src/games/registry.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const base = readFileSync(resolve(root, 'cau-tu.html'), 'utf8');
for (const g of GAME_LIST) {
  const html = base
    .replace(/<title>.*?<\/title>/, `<title>${g.title} – Phòng chơi RLC</title>`)
    .replace(/(name="description" content=")[^"]*/, `$1${g.tagline.replaceAll('"', '&quot;')}`)
    .replace(/games\/[a-z-]+\/main\.ts/, `games/${g.slug}/main.ts`);
  writeFileSync(resolve(root, `${g.slug}.html`), html);
  const dir = resolve(root, 'src/games', g.slug);
  const main = resolve(dir, 'main.ts');
  if (existsSync(main) || !readdirSync(dir).includes('view.ts')) continue;
  const sim = /export class (\w+) extends Sim/.exec(readFileSync(resolve(dir, 'sim.ts'), 'utf8'))[1];
  const view = /export class (\w+) extends View/.exec(readFileSync(resolve(dir, 'view.ts'), 'utf8'))[1];
  writeFileSync(main, `import { mount } from '../../shell/mount';\nimport { GAMES } from '../registry';\nimport { GUIDE } from './guide';\nimport { ${sim} } from './sim';\nimport { TOUR } from './tour';\nimport { ${view} } from './view';\n\nmount(GAMES['${g.slug}'], GUIDE, TOUR, (m, st, seed) => new ${sim}(m, st, seed), (sim) => new ${view}(sim));\n`);
}
console.log(GAME_LIST.length, 'trang');
