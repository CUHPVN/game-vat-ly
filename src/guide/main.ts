import './trang.css';
import { SafeStorage } from '../core/storage';
import { GAME_LIST } from '../games/registry';
import { medalLine } from '../games/progress';
import { STAGES } from '../hub/stages';
import { LONG } from '../longmode/long';
import { online } from '../net/net';
import { bar, openToc, PAGES, toc } from '../shell/bar';
import { isTouch } from '../shell/words';
import { GUIDE as BA_GIONG } from '../big/ba-giong/guide';
import { META as BA_GIONG_META } from '../big/ba-giong/meta';
import { GUIDE as VET_SANG } from '../big/vet-sang/guide';
import { META as VET_SANG_META } from '../big/vet-sang/meta';
import { guideHtml, kbd } from './render';
import type { Guide } from './types';

const files = import.meta.glob<Guide>('../games/*/guide.ts', { eager: true, import: 'GUIDE' });
interface Item { slug: string; title: string; genre: string; accent: string; ink: string; html: string }
const items = new Map<string, Item>();
for (const g of GAME_LIST) {
  const guide = files[`../games/${g.slug}/guide.ts`];
  if (guide) items.set(g.slug, { slug: g.slug, title: g.title, genre: g.genre, accent: g.theme.accent, ink: g.theme.accentInk, html: guideHtml({ guide, hud: g.hud, altButton: g.altButton, goals: [medalLine(g.slug, g.scoreUnit)] }, 'h4') });
}
for (const [m, guide] of [[VET_SANG_META, VET_SANG], [BA_GIONG_META, BA_GIONG]] as const) items.set(m.slug, { slug: m.slug, title: m.title, genre: m.genre, accent: m.theme.accent, ink: m.theme.accentInk, html: guideHtml({ guide, hud: m.hud, altButton: m.altButton, scoring: 'Ba sao', goals: m.stars }, 'h4') });

const groups = [
  { name: 'Hai game nhiều level', slugs: [VET_SANG_META.slug, BA_GIONG_META.slug] },
  ...STAGES.map((s, i) => ({ name: s.name, slugs: GAME_LIST.filter((g) => g.stage === i + 1).map((g) => g.slug) })),
];
const article = (slug: string): string => {
  const q = items.get(slug);
  return q ? `<article id="${slug}" data-t="${plain(q.title)}">
    <header><div><h3>${q.title}</h3><p class="ref">${q.genre}</p></div><a class="play" style="--c:${q.accent};--ci:${q.ink}" href="./${slug}.html">Chơi</a></header>
    ${q.html}</article>` : '';
};
/** Bỏ dấu để gõ "rua vang" cũng tìm ra. */
const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd');

const touch = isTouch();
const common: [string, string][] = [
  ['Vào chơi', 'Bấm vào game ở trang chọn game rồi bấm Chơi. Không cần tài khoản.'],
  ['Bàn tay chỉ', 'Ván đầu của mỗi game có bàn tay chỉ từng bước, cứ làm theo là biết chơi. Không cần thì bấm Bỏ qua chỉ tay. Muốn xem lại thì bấm Chỉ tay cho tôi ở màn đầu hoặc lúc tạm dừng. Hai game nhiều level chỉ có bàn tay ở vài level đầu, chế độ dài thì không có.'],
  ['Xem hướng dẫn giữa ván', `Bấm Dừng${touch ? '' : ' (hoặc phím Esc, P)'} rồi bấm Hướng dẫn. Ván đang chơi đứng yên chờ bạn.`],
  ...(touch ? [] : [['Chuột và bàn phím', 'Dùng cái nào cũng được, đổi qua đổi lại giữa ván cũng được. Space thay cho bấm chuột, phím E và chuột phải thay cho nút phụ ở góc dưới.'] as [string, string]]),
  ['Trên điện thoại', 'Bấm Chơi thì màn hình tự chuyển sang ngang. Muốn chơi dọc thì bấm Dừng rồi chọn Chơi dọc màn hình.'],
  ['Chọn thẻ nâng cấp', `Game đứng yên trong lúc bạn chọn. Bấm vào thẻ${touch ? '' : ', hoặc phím 1, 2, 3 theo thứ tự'}.`],
  ['Tắt tiếng', 'Bấm nút ở góc trên bên phải. Mọi game cùng nhớ lựa chọn này.'],
  ['Huy chương', 'Mỗi game có ba mốc điểm: đồng, bạc, vàng. Lấy đồng ở cả ba game hôm nay thì giữ được chuỗi ngày.'],
  ['Chế độ dài', `${Object.keys(LONG).length} game có thêm chế độ dài với tiến trình riêng, mở bằng nút dưới nút Chơi. Điểm ở đó không tính huy chương.`],
  ['Tiến trình', 'Cất trong trình duyệt của máy này. Muốn mang sang máy khác thì vào Lịch sử chơi, bấm Lưu ra tệp.'],
  ...(online() ? [['Bảng xếp hạng', 'Chỉ tính ba game hôm nay, và chỉ khi bạn đồng ý gửi điểm. Không cần tên thật.'] as [string, string]] : []),
];

bar(new SafeStorage(), 'huong-dan');
const app = document.getElementById('app');
if (app) {
  app.innerHTML = `
    <header><h1>${PAGES['huong-dan']}</h1>
      <p class="lead">Cách chơi của ${GAME_LIST.length} game nhỏ và hai game nhiều level: phải làm gì, điều khiển ra sao, từng con số trên màn hình nghĩa là gì, điểm tính thế nào và vài mẹo.</p>
      <p class="tim"><label for="tim">Tìm game</label><input id="tim" type="search" autocomplete="off" placeholder="Gõ tên game" /><span id="so" role="status"></span></p></header>
    <div class="hai">${toc(`<h2>Mọi game</h2><ul><li><a href="#chung">Dùng chung cho mọi game</a></li></ul>${groups.map((s) => `<h2>${s.name}</h2><ul>${s.slugs.map((x) => `<li><a href="#${x}">${items.get(x)?.title}</a></li>`).join('')}</ul>`).join('')}`)}
    <div class="noi">
      <section><h2 id="chung">Dùng chung cho mọi game</h2><article class="guide"><dl>${common.map(([a, b]) => `<div><dt>${a}</dt><dd>${!touch && /phím/.test(b) ? kbd(b) : b}</dd></div>`).join('')}</dl></article></section>
      ${groups.map((s) => `<section><h2>${s.name}</h2>${s.slugs.map(article).join('')}</section>`).join('')}</div></div>`;
  const box = document.getElementById('tim') as HTMLInputElement;
  const filter = (): void => {
    const q = plain(box.value.trim());
    let n = 0;
    for (const sec of app.querySelectorAll<HTMLElement>('.noi > section')) {
      let any = false;
      for (const a of sec.querySelectorAll<HTMLElement>('article')) {
        a.hidden = !!q && !(a.dataset.t ?? '').includes(q);
        if (!a.hidden) { any = true; if (a.dataset.t) n++; }
      }
      sec.hidden = !any;
    }
    for (const li of app.querySelectorAll<HTMLElement>('.muc li')) li.hidden = !!q && !plain(li.textContent ?? '').includes(q);
    (document.getElementById('so') as HTMLElement).textContent = q ? (n ? `${n} game` : 'Không có game nào tên như vậy') : '';
  };
  box.addEventListener('input', filter);
  openToc();
}
