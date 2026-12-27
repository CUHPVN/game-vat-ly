import './ask.css';
import type { SafeStorage } from '../core/storage';
import { agree, refuse } from './net';
import { KEPT, KIDS, SENT } from './told';

/** Câu hỏi xin gửi số liệu. Hai nút to như nhau, bấm Không thì không hỏi lại. */
export function askBox(st: SafeStorage, why: string, done: (yes: boolean) => void): HTMLElement {
  const el = document.createElement('div');
  el.className = 'ask';
  el.innerHTML = `<p><b>${why}</b> Chỉ gửi: ${SENT.join(', ')}. Không gửi ${KEPT}. ${KIDS} <a href="./lich-su.html#so-lieu">Đọc thêm</a></p>
    <div><button type="button" data-ok="1">Đồng ý</button><button type="button" data-ok="0">Không</button></div>`;
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-ok]');
    if (!b) return;
    const yes = b.dataset.ok === '1';
    if (yes) agree(st); else refuse(st);
    el.remove();
    done(yes);
  });
  return el;
}
