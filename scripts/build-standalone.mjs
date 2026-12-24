// Gộp mỗi game thành MỘT file HTML tự chứa (JS + CSS + font), nên bấm đúp là chơi được, không cần máy chủ.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'choi-ngay');
const GAMES = ['cau-tu', 'khu-pho', 'dau-bai-ohm', 'hai-dang', 'du-cat-canh', 'luot-song', 'nhay-tu', 'trom-lissajous', 'cong-huong'];
const pages = [
  { file: 'index.html', entry: 'src/hub/main.ts' },
  ...GAMES.map((g) => ({ file: `${g}.html`, entry: `src/games/${g}/main.ts` })),
];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const { file, entry } of pages) {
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
    .replace('</head>', () => `  <style>${css}</style>\n  </head>`)
    .replace(/<script type="module" src="[^"]+"><\/script>/, () => `<script type="module">${js.replaceAll('</script', '<\\/script')}</script>`);
  await writeFile(resolve(out, file), page);
  console.log(`${file.padEnd(22)} ${(Buffer.byteLength(page) / 1024).toFixed(0)} KB`);
}
console.log(`\nXong. Mở ${resolve(out, 'index.html')}`);
