import './ask.css';
import type { SafeStorage } from '../core/storage';
import { agree, lapsed, refuse } from './net';
import { KEPT, KIDS, SENT } from './told';

/** Câu hỏi xin gửi số liệu. Hai nút to như nhau, bấm Không thì không hỏi lại. Người từng đồng ý bản kể thiếu thì được nói rõ vì sao hỏi lại. */
export function askBox(st: SafeStorage, why: string, done: (yes: boolean) => void): HTMLElement {
  const again = lapsed(st);
  const el = document.createElement('div');
  el.className = 'ask';
  el.innerHTML = `<p><b>${again ? 'Lần trước trang kể thiếu vài thứ được gửi, như giờ chơi, biệt danh và mã nhóm. Bạn có đồng ý với danh sách đầy đủ này không?' : why}</b> ${again ? 'Đang tạm ngừng gửi cho tới khi bạn trả lời. ' : ''}Chỉ gửi: ${SENT.join(', ')}. Không gửi ${KEPT}. ${KIDS}${again ? ' Những gì đã gửi thì xoá được ở trang Lịch sử chơi.' : ''} <a href="./lich-su.html#so-lieu">Đọc thêm</a></p>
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
