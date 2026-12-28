import './guide.css';

/** Bảng hướng dẫn mở ngay trong game, từ màn đầu hay lúc tạm dừng. Đóng lại thì về đúng chỗ cũ. */
export class GuideSheet {
  private readonly el = document.createElement('section');
  private back: HTMLElement | null = null;

  /** `point` có thì đầu bảng thêm nút nhờ bàn tay chỉ lại cách chơi. */
  constructor(private readonly app: HTMLElement, title: string, private readonly html: () => string, private readonly point?: { can(): boolean; go(): void }) {
    this.el.className = 'card wide sheet';
    this.el.id = 's-guide';
    this.el.hidden = true;
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-labelledby', 'g-title');
    this.el.innerHTML = `<header><h2 id="g-title"></h2>${point ? '<button class="alt" id="g-point" type="button">Chỉ tay cho tôi</button>' : ''}<button class="go" id="g-close" type="button">Đóng</button></header><div class="gbody" tabindex="0"></div>`;
    (this.el.querySelector('#g-title') as HTMLElement).textContent = `Hướng dẫn ${title}`;
    app.append(this.el);
    (this.el.querySelector('#g-close') as HTMLButtonElement).onclick = () => this.close();
    const ask = this.el.querySelector<HTMLButtonElement>('#g-point');
    if (ask) ask.onclick = () => { this.close(); point?.go(); };
    // Đang đọc thì phím chỉ dùng để cuộn và đóng, không lọt xuống game
    window.addEventListener('keydown', (e) => {
      if (this.el.hidden) return;
      e.stopPropagation();
      if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); this.close(); }
    }, true);
  }

  /** `long` thì cuộn thẳng tới phần chế độ dài. */
  open(long = false): void {
    const body = this.el.querySelector('.gbody') as HTMLElement;
    if (!body.firstChild) body.innerHTML = this.html();
    this.back = document.activeElement as HTMLElement | null;
    this.el.querySelector('#g-point')?.toggleAttribute('hidden', !this.point?.can());
    this.el.hidden = false;
    for (const q of this.app.children) if (q !== this.el) (q as HTMLElement).inert = true;
    body.scrollTop = 0;
    if (long) body.querySelector('.dai')?.scrollIntoView();
    body.focus({ preventScroll: true });
  }
  close(): void {
    this.el.hidden = true;
    for (const q of this.app.children) (q as HTMLElement).inert = false;
    this.back?.focus({ preventScroll: true });
  }
}
