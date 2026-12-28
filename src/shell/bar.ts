import type { SafeStorage } from '../core/storage';
import { online } from '../net/net';
import { lookButton } from './look';

export const SITE = 'Phòng chơi RLC';
/** Tên các trang, theo thứ tự trên thanh. Thanh, tiêu đề lớn và thẻ title đều lấy từ đây nên không lệch nhau. */
export const PAGES = {
  'huong-dan': 'Hướng dẫn',
  'bai-hoc': 'Bài học',
  'xep-hang': 'Bảng xếp hạng',
  'lich-su': 'Lịch sử chơi',
  'mo-rong': 'Chế độ dài',
  'thi-truong': 'Ý tưởng và thị trường',
} as const;
export type Page = keyof typeof PAGES;

/** Thanh trên cùng, giống hệt nhau ở mọi trang ngoài game. Bản chơi từ tệp không có máy chủ nên không có bảng xếp hạng. */
export function bar(st: SafeStorage, here: Page | 'index' | '' = ''): void {
  const mark = (p: string): string => (p === here ? ' aria-current="page"' : '');
  const list = (Object.keys(PAGES) as Page[]).filter((p) => p !== 'xep-hang' || online());
  const el = document.createElement('header');
  el.id = 'thanh';
  el.innerHTML = `<div><a class="hieu" href="./index.html"${mark('index')}>${SITE}</a><nav aria-label="Các trang">${list.map((p) => `<a href="./${p}.html"${mark(p)}>${PAGES[p]}</a>`).join('')}</nav></div>`;
  el.firstElementChild?.append(lookButton(st));
  document.body.prepend(el);
}

/** Mục lục: máy tính thì nằm bên trái và luôn mở, điện thoại thì gập lại dưới tiêu đề. */
export const toc = (list: string): string => `<nav class="muc" aria-label="Mục lục"><details><summary>Mục lục</summary>${list}</details></nav>`;
export function openToc(): void {
  const el = document.querySelector<HTMLDetailsElement>('.muc details');
  if (!el) return;
  const wide = matchMedia('(min-width: 961px)');
  const fit = (): void => { el.open = wide.matches; };
  wide.addEventListener('change', fit);
  el.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) fit(); });
  fit();
  // Nội dung vừa dựng xong nên phải tự cuộn tới mục được trỏ tới
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
