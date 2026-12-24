// Viết lại docs/bai-hoc-va-game.md từ registry, bài học và hồ sơ ý tưởng. Chạy: npm run docs
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const load = async (p) => (await runnerImport(resolve(root, p), { root, configFile: false, logLevel: 'error' })).module;
const [{ GAME_LIST }, { LESSONS }, { PROFILES, SEGMENTS }, { STAGES }] = await Promise.all(['src/games/registry.ts', 'src/lessons/index.ts', 'src/games/profiles.ts', 'src/hub/stages.ts'].map(load));
const plain = (s) => s.replace(/<kbd>(.*?)<\/kbd>/g, '**$1**').replaceAll('|', '\\|');
const site = 'https://cuhpvn.github.io/game-vat-ly';
const out = [
  '# Bài học và game', '',
  `${GAME_LIST.length} bài, mỗi bài một game. Tệp này sinh tự động bằng \`npm run docs\`, đừng sửa tay. Bản đọc trên web: ${site}/bai-hoc.html`, '',
  'Nguồn bài: SGK Kết nối tri thức KHTN 7–9, Vật lí 11–12, Chuyên đề Vật lí 12 và tài liệu *Bài 4. Khảo sát mạch dao động điện từ*. Nội dung được viết lại ngắn gọn, không chép nguyên văn.', '',
  'Nguyên tắc chung: vật lí là **luật chơi**, không phải câu hỏi. Không game nào bắt trả lời trắc nghiệm. Chưa học vẫn chơi được, hiểu bài thì chơi giỏi hơn.', '',
  '| # | Bài | Game | Lấy ý tưởng từ | Hợp với |', '|---|---|---|---|---|',
];
const ordered = STAGES.flatMap((_, i) => GAME_LIST.filter((g) => g.stage === i + 1));
ordered.forEach((g, i) => {
  const p = PROFILES[g.slug];
  out.push(`| ${i + 1} | ${g.lesson} (${g.lessonRef}) | [${g.title}](${site}/${g.slug}.html) | ${p.from.map((f) => f[0]).join('; ')} | ${SEGMENTS[p.seg].name} |`);
});
STAGES.forEach((s, i) => {
  const games = ordered.filter((g) => g.stage === i + 1);
  if (!games.length) return;
  out.push('', `## ${s.name}`, '', s.note);
  for (const g of games) {
    const l = LESSONS[g.slug];
    const p = PROFILES[g.slug];
    out.push('', `### ${g.lesson}`, '', `*${g.lessonRef}. Game: [${g.title}](${site}/${g.slug}.html)*`, '');
    out.push('**Mục tiêu cần đạt**', '', ...l.goals.map((x) => `- ${x}`), '', '**Nội dung**', '', ...l.content.map((x) => `- ${x}`), '');
    if (l.formulas?.length) out.push('**Công thức**', '', ...l.formulas.map(([f, m]) => `- \`${f}\`: ${m}`), '');
    out.push(`**Thí nghiệm: ${l.lab.name}.** Dụng cụ: ${l.lab.tools}`, '', ...l.lab.steps.map((x, k) => `${k + 1}. ${x}`), '');
    out.push('**Tự kiểm tra**', '', ...l.check.map(([q, a]) => `- ${q} *${a}*`), '', `**Trong mạch RLC:** ${l.rlc}`, '');
    out.push(`**Game ${g.title}** (${g.genre.toLowerCase()})`, '', ...g.how.map((x) => `- ${plain(x)}`), `- Kiến thức nằm ở đâu: ${l.inGame}`, `- Lấy ý tưởng từ: ${p.from.map(([n, w]) => `*${n}* (${w})`).join('; ')}.`, `- Điểm khác biệt: ${p.only}`, `- Hợp với: ${SEGMENTS[p.seg].name.toLowerCase()}. ${p.fit}`);
  }
});
writeFileSync(resolve(root, 'docs/bai-hoc-va-game.md'), `${out.join('\n')}\n`);
console.log(ordered.length, 'bài');
