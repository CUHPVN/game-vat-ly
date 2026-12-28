import type { Guide } from '../../src/guide/types';

const files = import.meta.glob<Guide>('../../src/{games,big}/*/guide.ts', { eager: true, import: 'GUIDE' });
/** Hướng dẫn của mọi game, theo tên thư mục. */
export const GUIDES: Record<string, Guide> = Object.fromEntries(Object.entries(files).map(([k, g]) => [k.split('/').at(-2) as string, g]));
/** Mọi câu người chơi đọc, trừ cột phím vì máy cảm ứng không hiện cột đó. */
export const wordsOf = (g: Guide): string[] => [g.goal, ...g.keys.flatMap(([a, b]) => [a, b]), ...[...g.things, ...(g.later ?? []), ...(g.longHud ?? [])].flat(), ...Object.values(g.hud), ...g.score, ...g.tips, ...(g.long ?? [])];
