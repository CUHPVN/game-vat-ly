// Viết lại docs/bai-hoc-va-game.md từ registry, bài học và hồ sơ ý tưởng. Chạy: npm run docs
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const load = async (p) => (await runnerImport(resolve(root, p), { root, configFile: false, logLevel: 'error' })).module;
const [{ GAME_LIST, GAMES }, { LESSONS }, { PROFILES, SEGMENTS }, { STAGES }, { BETS, FACTS, LIMITS, SEG_NOTES }, { DOUBTS, GUIDES, LONG, REFS, RULES, SHORT }, { DIRECTIONS }] = await Promise.all(['src/games/registry.ts', 'src/lessons/index.ts', 'src/games/profiles.ts', 'src/hub/stages.ts', 'src/market/data.ts', 'src/longmode/data.ts', 'src/core/campaign.ts'].map(load));
const plain = (s) => s.replace(/<kbd>(.*?)<\/kbd>/g, '**$1**').replaceAll('|', '\\|');
const site = 'https://cuhpvn.github.io/game-vat-ly';
const out = [
  '# Bài học và game', '',
  `${GAME_LIST.length} bài, mỗi bài một game. Tệp này sinh tự động bằng \`npm run docs\`, đừng sửa tay. Bản đọc trên web: ${site}/bai-hoc.html`, '',
  'Nguồn bài: SGK Kết nối tri thức KHTN 6–9, Vật lí 10–12, Chuyên đề học tập Vật lí 12 (ghi tắt là Chuyên đề Vật lí 12) và tài liệu thực hành *Bài 4. Khảo sát mạch dao động điện từ*. Nội dung được viết lại ngắn gọn, không chép nguyên văn.', '',
  'Nguyên tắc chung: vật lí là **luật chơi**, không phải câu hỏi. Không game nào bắt trả lời trắc nghiệm. Chưa học vẫn chơi được, hiểu bài thì chơi giỏi hơn.', '',
  '| # | Bài | Game | Lấy ý từ | Hợp với |', '|---|---|---|---|---|',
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
    out.push(`**Game ${g.title}** (${g.genre.toLowerCase()})`, '', ...g.how.map((x) => `- ${plain(x)}`), `- Kiến thức nằm ở đâu: ${l.inGame}`, `- Lấy ý từ: ${p.from.map(([n, w]) => `*${n}* (${w})`).join('; ')}.`, `- Điểm riêng: ${p.only}`, `- Hợp với: ${SEGMENTS[p.seg].name.toLowerCase()}. ${p.fit}`);
  }
});
writeFileSync(resolve(root, 'docs/bai-hoc-va-game.md'), `${out.join('\n')}\n`);

const mk = [
  '# Ý tưởng và thị trường', '',
  `Sinh tự động bằng \`npm run docs\` từ \`src/market/data.ts\` và \`src/games/profiles.ts\`. Bản đọc trên web: ${site}/thi-truong.html`, '',
  'Số liệu lấy ngày 25/12/2026.', '', '## Ý tưởng và điểm riêng', '',
  '| Game | Nhóm | Lấy ý từ | Điểm riêng | Hợp với |', '|---|---|---|---|---|',
  ...ordered.map((g) => { const p = PROFILES[g.slug]; return `| [${g.title}](${site}/${g.slug}.html) | ${SEGMENTS[p.seg].name} | ${p.from.map(([n, w]) => `**${n}**: ${w}`).join('; ')} | ${p.only} | ${p.fit} |`; }),
  '', '## Năm nhóm người chơi',
  ...Object.entries(SEGMENTS).flatMap(([k, v]) => ['', `### ${v.name}`, '', v.who, '', `- Chơi ở đâu: ${SEG_NOTES[k].where}`, `- Cần gì: ${SEG_NOTES[k].need}`, `- Nên game phải: ${SEG_NOTES[k].rule}`, `- Game: ${ordered.filter((g) => PROFILES[g.slug].seg === k).map((g) => g.title).join(', ')}`]),
  '', '## Số liệu thị trường',
  ...FACTS.flatMap((f) => ['', `### ${f.group}`, '', ...f.rows.map((r) => `- ${r.what} **Rút ra:** ${r.so} Nguồn: [${r.src}](${r.url})${r.read ? '' : ' (mới đọc phần tóm tắt)'}`)]),
  '', '## Nên làm tiếp game nào', '', 'Phần này là nhận định của người làm, chưa phải số liệu.', '', ...BETS.map((b) => `- **${GAMES[b.slug].title}.** ${b.why} Rủi ro: ${b.risk}`),
  '', '## Chỗ còn chưa chắc', '', ...LIMITS.map((x) => `- ${x}`),
];
writeFileSync(resolve(root, 'docs/nghien-cuu-thi-truong.md'), `${mk.join('\n')}\n`);
const t = (s) => GAMES[s].title;
const lm = [
  '# Chế độ dài', '',
  `Sinh tự động bằng \`npm run docs\` từ \`src/longmode/\`. Bản đọc trên web: ${site}/mo-rong.html`, '',
  '| Game | Chế độ | Hướng | Có gì | Thời lượng | Nhìn về Steam |', '|---|---|---|---|---|---|',
  ...Object.entries(LONG).map(([s, l]) => `| [${t(s)}](${site}/${s}.html) | ${l.title} | ${DIRECTIONS[l.dir]} | ${l.size} | ${l.hours} (${l.sim ? 'giả lập' : 'ước lượng'}) | ${l.steam} |`),
  ...Object.entries(GUIDES).flatMap(([d, g]) => ['', `## ${DIRECTIONS[d]}`, '', `- Người chơi muốn: ${g.want}`, `- Bỏ vì: ${g.quit}`, `- Vòng ngắn: ${g.loop[0]}`, `- Vòng vừa: ${g.loop[1]}`, `- Vòng dài: ${g.loop[2]}`, `- Không làm: ${g.avoid}`, '',
    '| Cách giữ chân | Vì sao | Nằm ở đâu trong game |', '|---|---|---|', ...g.tactics.map((x) => `| ${x.do} | ${x.why} | ${x.where} |`), '', '**Game khác hợp hướng này**', '', ...g.next.map(([s, w]) => `- ${t(s)}: ${w}.`)]),
  '', '## Game nên giữ ngắn', '', ...SHORT.map((q) => `- ${q.why} ${q.slugs.map(t).join(', ')}.`),
  '', '## Điều không làm', '', ...RULES.map(([a, b]) => `- **${a}.** ${b}`),
  '', '## Nguồn', ...REFS.flatMap((f) => ['', `### ${f.group}`, '', ...f.rows.map((r) => `- ${r.what} **Rút ra:** ${r.so} Nguồn: [${r.src}](${r.url})`)]),
  '', '## Chỗ còn chưa chắc', '', ...DOUBTS.map((x) => `- ${x}`),
];
writeFileSync(resolve(root, 'docs/che-do-dai.md'), `${lm.join('\n')}\n`);
console.log(ordered.length, 'bài');
