// Gộp mỗi game thành MỘT file HTML tự chứa (JS + CSS + font), nên bấm đúp là chơi được, không cần máy chủ.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { GAMES } from './games.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'choi-ngay');
/** Đặt nền tối hay sáng trước khi trang kịp vẽ, để không loé nền sáng. Cùng luật với src/shell/look.ts. */
const EARLY = `<script>try{var v=localStorage.getItem('rlc_giao-dien')}catch(e){}document.documentElement.dataset.mau=v==='toi'||v==='sang'?v:matchMedia('(prefers-color-scheme: dark)').matches?'toi':'sang'</script>`;
const pages = [
  { file: 'index.html', entry: 'src/hub/main.ts' },
  { file: 'bai-hoc.html', entry: 'src/lessons/main.ts' },
  { file: 'thi-truong.html', entry: 'src/market/main.ts' },
  { file: 'mo-rong.html', entry: 'src/longmode/main.ts' },
  { file: 'lich-su.html', entry: 'src/history/main.ts' },
  { file: 'xep-hang.html', entry: 'src/board/main.ts' },
  { file: 'so-lieu.html', entry: 'src/stats/main.ts' },
  ...GAMES.map((g) => ({ file: `${g}.html`, entry: `src/games/${g}/main.ts` })),
];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
async function bundle({ file, entry }) {
  const result = await build({
    root,
    configFile: false,
    logLevel: 'warn',
    build: {
      write: false,
      target: 'es2022',
      assetsInlineLimit: Number.MAX_SAFE_INTEGER,
      cssCodeSplit: false,
      rollupOptions: { input: resolve(root, entry) },
    },
  });
  const files = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output);
  const js = files.filter((f) => f.type === 'chunk').map((f) => f.code).join('\n');
  const css = files.filter((f) => f.type === 'asset' && f.fileName.endsWith('.css')).map((f) => String(f.source)).join('\n');
  const loose = files.filter((f) => f.type === 'asset' && !f.fileName.endsWith('.css'));
  if (loose.length) throw new Error(`${file}: còn tệp rời ${loose.map((f) => f.fileName).join(', ')}`);
  const html = await readFile(resolve(root, file), 'utf8');
  const page = html
    .replace('</head>', () => `  ${EARLY}\n  <style>${css}</style>\n  </head>`)
    .replace(/<script type="module" src="[^"]+"><\/script>/, () => `<script type="module">${js.replaceAll('</script', '<\\/script')}</script>`);
  await writeFile(resolve(out, file), page);
  return `${file} ${(Buffer.byteLength(page) / 1024).toFixed(0)} KB`;
}
// Build vài trang cùng lúc cho nhanh
const queue = [...pages];
const sizes = [];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let p = queue.shift(); p; p = queue.shift()) sizes.push(await bundle(p));
}));
console.log(sizes.sort().join('\n'));
console.log(`\nXong. Mở ${resolve(out, 'index.html')}`);
