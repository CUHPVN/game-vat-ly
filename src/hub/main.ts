import './hub.css';
import { SafeStorage } from '../core/storage';
import type { GameMeta } from '../core/types';
import { GAME_LIST } from '../games/registry';

const thumbs = import.meta.glob<string>('./thumbs/*.webp', { eager: true, query: '?inline', import: 'default' });
const storage = new SafeStorage();

/** Bốn chặng đi từ bài lớp dưới tới mạch RLC, đúng thứ tự nên học. */
const STAGES: { name: string; note: string; from: number; to: number }[] = [
  { name: 'Làm quen với điện', note: 'Lớp 7 và 8. Dòng điện chạy khi nào, làm được gì.', from: 1, to: 2 },
  { name: 'Điện trở, cảm ứng, dòng xoay chiều', note: 'Lớp 9. Hai mảnh ghép R và L của mạch RLC.', from: 3, to: 4 },
  { name: 'Dao động, dao động kí, tụ điện', note: 'Lớp 11. Mảnh ghép C, cùng ý tưởng cộng hưởng nhìn thấy bằng mắt.', from: 5, to: 7 },
  { name: 'Mạch dao động RLC', note: 'Tài liệu Bài 4, Chuyên đề lớp 12. Ráp mọi thứ lại.', from: 8, to: 9 },
];

const card = (g: GameMeta): string => {
  const best = storage.getNumber(`rlc_${g.slug}_best`, 0);
  const src = thumbs[`./thumbs/${g.slug}.webp`];
  return `<a class="game" href="./${g.slug}.html" style="--c:${g.theme.accent};--ci:${g.theme.accentInk}">
    <span class="shot" style="background:${g.theme.bg}">${src ? `<img src="${src}" alt="" width="480" height="270" />` : ''}</span>
    <span class="body">
      <b>${g.title}</b><span class="genre">${g.genre}</span>
      <span>${g.tagline}</span>
      <span class="lesson">${g.lesson} <i>(${g.lessonRef})</i></span>
      ${best ? `<span class="best">Kỉ lục ${best.toLocaleString('vi-VN')} ${g.scoreUnit ?? 'điểm'}</span>` : ''}
    </span></a>`;
};

const app = document.getElementById('app');
if (app) {
  app.innerHTML = `
    <header><h1>Phòng chơi RLC</h1>
    <p>Chín game nhỏ, mỗi game lấy ý từ một bài thực hành vật lí. Đi từ trên xuống là đi từ nam châm điện lớp 7 tới mạch cộng hưởng.</p></header>
    ${STAGES.map((s) => `<section><h2>${s.name}</h2><p>${s.note}</p>
      <div class="row">${GAME_LIST.filter((g) => g.no >= s.from && g.no <= s.to).map(card).join('')}</div></section>`).join('')}`;
}
