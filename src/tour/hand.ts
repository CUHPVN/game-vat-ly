import './hand.css';
import type { Sim } from '../core/sim';
import type { SafeStorage } from '../core/storage';
import type { Input } from '../core/types';
import { H, W } from '../core/types';
import { say } from '../shell/words';
import { TourRun } from './run';
import type { At, Spot, Tour } from './types';

const NS = 'http://www.w3.org/2000/svg';
/** Bàn tay chỉ một ngón, đầu ngón ở gốc toạ độ. */
const HAND = 'M-7 6C-7-3 7-3 7 6V34C9 30 19 30 20 37C23 33 32 34 32 41C35 38 43 40 43 47V66C43 84 33 94 16 94H10C0 94-6 90-12 82L-29 58C-34 50-25 43-18 49L-7 59Z';
const ease = (k: number): number => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };

interface Place { x: number; y: number; down: number; path: At[] | null }

/** Vẽ bàn tay và lời nhắc đè lên cảnh chơi. Không bắt chuột, nên người chơi bấm xuyên qua được. */
export class Hand<S extends Sim> {
  private readonly svg = document.createElementNS(NS, 'svg');
  private readonly trail = document.createElementNS(NS, 'path');
  private readonly wave = document.createElementNS(NS, 'circle');
  private readonly palm = document.createElementNS(NS, 'path');
  private readonly bubble = document.createElement('p');
  private run: TourRun<S> | null = null;
  private clock = 0;
  private kind = '';
  /** Bàn tay đã vắng mặt bao lâu, tính bằng giây. */
  private away = 0;
  private told = '';
  /** Chỗ lời nhắc đang đứng, và lời nhắc nào đang đứng ở đó. */
  private seat: At = [0, 0];
  private spotted = '';

  constructor(
    private readonly app: HTMLElement,
    private readonly canvas: HTMLElement,
    private readonly sim: S,
    private readonly storage: SafeStorage,
    private readonly slug: string,
    private readonly skip: HTMLElement,
    private readonly altButton = '',
  ) {
    this.svg.id = 'tay';
    this.svg.setAttribute('aria-hidden', 'true');
    this.trail.setAttribute('class', 'vet');
    this.wave.setAttribute('class', 'song');
    this.palm.setAttribute('class', 'ban');
    this.palm.setAttribute('d', HAND);
    this.svg.append(this.trail, this.wave, this.palm);
    this.bubble.id = 'tay-loi';
    this.bubble.setAttribute('role', 'status');
    this.app.append(this.svg, this.bubble);
    this.skip.onclick = () => { this.skip.blur(); this.finish(true); };
    this.show(false);
  }

  private key(part: string): string { return `rlc_${this.slug}_tay${part}`; }
  /** Xoá tiến trình thì chỉ lại từ đầu. */
  forget(parts: readonly string[]): void { for (const p of parts) this.storage.setItem(this.key(p), '0'); }
  /** Đã làm theo hết, hoặc đã bấm bỏ qua. */
  known(part = ''): boolean { return this.storage.getItem(this.key(part)) === '1'; }
  private part = '';

  /** Bắt đầu chỉ từ bước đầu. `fair` là ván hôm nay: vẫn chỉ nhưng ván không chậm lại. */
  begin(steps: Tour<S>, part = '', fair = false): void {
    this.part = part;
    this.run = steps.length ? new TourRun(steps, this.sim, fair) : null;
    this.clock = 0;
    this.skip.hidden = !this.run;
  }
  stop(): void { this.run = null; this.skip.hidden = true; this.show(false); }
  private finish(skipped: boolean): void {
    this.storage.setItem(this.key(this.part), '1');
    this.stop();
    if (!skipped) this.canvas.focus?.({ preventScroll: true });
  }

  get pace(): number { return this.run?.pace ?? 1; }
  saw(i: Input, dt: number): void {
    this.run?.saw(i, dt);
    if (this.run?.over) this.finish(false);
    // Chỉ còn mẹo hiếm gặp thì coi như đã biết chơi, ván sau không chỉ lại từ đầu
    else if (this.run?.learnt) this.storage.setItem(this.key(this.part), '1');
  }

  private show(on: boolean): void {
    this.svg.toggleAttribute('hidden', !on);
    this.bubble.hidden = !on;
  }

  /** Toạ độ cảnh chơi đổi ra toạ độ trong #app. offset* không đổi khi trang vẽ nghiêng, nên cầm máy kiểu nào cũng đúng. */
  private put([x, y]: At): At {
    const c = this.canvas;
    return [c.offsetLeft + (x / W) * c.offsetWidth, c.offsetTop + (y / H) * c.offsetHeight];
  }

  private pose(p: Spot, size: number): Place | null {
    const t = this.clock;
    if (p.do === 'nút') {
      const b = document.getElementById('b-alt');
      if (!b || !b.offsetWidth) return null;
      const k = p.wait ? 0.12 : t % 1.2;
      const back = 1 - ease(k / 0.35) + ease((k - 0.6) / 0.4);
      return { x: b.offsetLeft + b.offsetWidth / 2 + back * 16 * size, y: b.offsetTop + b.offsetHeight / 2 + back * 22 * size, down: k > 0.33 && k < 0.62 ? 1 : 0, path: null };
    }
    if (p.do === 'kéo') {
      const path = p.path.map((q) => this.put(q));
      const k = t % 2.1;
      const legs = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1]));
      let go = ease((k - 0.35) / 1.15) * legs.reduce((a, b) => a + b, 0);
      let i = 0;
      while (i < legs.length - 1 && go > legs[i]) { go -= legs[i]; i++; }
      const f = legs[i] ? Math.min(1, go / legs[i]) : 0;
      const [a, b] = [path[i], path[i + 1] ?? path[i]];
      return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, down: k > 0.2 && k < 1.65 ? 1 : 0, path };
    }
    const [x, y] = this.put([p.x, p.y]);
    if (p.do === 'giữ') return { x, y, down: 1, path: null };
    if (p.do === 'rê') { const sway = Math.sin(t * 3.4) * 9 * size; return { x: x + sway, y, down: 0, path: null }; }
    const k = t % 1.1;
    const back = 1 - ease(k / 0.35) + ease((k - 0.6) / 0.4);
    return { x: x + back * 16 * size, y: y + back * 22 * size, down: k > 0.33 && k < 0.62 ? 1 : 0, path: null };
  }

  /** Bàn tay hoặc lời nhắc đang hiện. */
  get busy(): boolean { return !this.bubble.hidden; }

  /** Gọi mỗi khung hình. */
  draw(dt: number): void {
    const { run } = this;
    if (!run) return;
    const live = this.sim.phase === 'playing' && !this.sim.choice;
    if (this.sim.phase === 'menu' || this.sim.phase === 'over') { this.stop(); return; }
    this.away = run.spot || run.cheer > 0 ? 0 : this.away + dt;
    this.skip.hidden = this.sim.phase !== 'playing' || this.away > 1.5;
    const w = this.app.clientWidth;
    const h = this.app.clientHeight;
    const size = Math.max(0.62, Math.min(1.1, this.canvas.offsetHeight / 560));
    this.clock += dt;
    const p = run.spot;
    const kind = p ? `${run.index}${p.do}` : '';
    if (kind !== this.kind) { this.kind = kind; this.clock = 0; }
    const at = live && p ? this.pose(p, size) : null;
    if (run.cheer > 0 && live) {
      this.svg.toggleAttribute('hidden', true);
      this.bubble.hidden = false;
      this.write(run.index >= run.steps.length ? 'Vậy là biết chơi rồi!' : 'Đúng rồi!', true);
      return;
    }
    if (!at) { this.show(false); return; }
    this.show(true);
    this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    this.palm.setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(-18) scale(${(size * (at.down ? 0.68 : 0.78)).toFixed(3)})`);
    const beat = p?.do === 'giữ' ? (this.clock * 1.1) % 1 : at.down ? ((this.clock % 1.1) - 0.33) / 0.29 : 0;
    this.wave.setAttribute('cx', at.x.toFixed(1));
    this.wave.setAttribute('cy', at.y.toFixed(1));
    this.wave.setAttribute('r', (at.down ? (13 + Math.max(0, Math.min(1, beat)) * 25) * size : 12 * size).toFixed(1));
    this.wave.style.opacity = at.down ? String(1 - 0.75 * Math.max(0, Math.min(1, beat))) : p?.do === 'rê' ? '0.85' : '0';
    this.trail.setAttribute('d', at.path ? `M${at.path.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L')}` : '');
    this.write(run.step?.say ?? '', false);
    this.settle(at, size, w, h);
  }

  /** Lời nhắc tìm chỗ trống gần bàn tay rồi đứng yên cho dễ đọc, chỉ dời đi khi bị vướng. */
  private settle(at: Place, size: number, w: number, h: number): void {
    const bw = this.bubble.offsetWidth;
    const bh = this.bubble.offsetHeight;
    const roof = (this.skip.closest('header')?.offsetHeight ?? 40) + 4;
    const k = this.canvas.offsetWidth / W;
    /** Vùng phải chừa: x trái, y trên, x phải, y dưới, và mức nặng nhẹ. */
    const no: number[][] = [[at.x - 26 * size, at.y - 26 * size, at.x + 50 * size, at.y + 78 * size, 4]];
    for (const [x, y] of at.path ?? []) no.push([x - 16, y - 16, x + 16, y + 16, 3]);
    for (const q of this.run?.step?.keep?.(this.sim) ?? []) { const [x, y] = this.put(q); const r = 40 * k; no.push([x - r, y - r, x + r, y + r, 2]); }
    const b = document.getElementById('b-alt');
    if (b?.offsetWidth) no.push([b.offsetLeft, b.offsetTop, b.offsetLeft + b.offsetWidth, b.offsetTop + b.offsetHeight, 4]);
    const cost = (x: number, y: number): number => no.reduce((s, [x0, y0, x1, y1, m]) => s + Math.max(0, Math.min(x + bw, x1) - Math.max(x, x0)) * Math.max(0, Math.min(y + bh, y1) - Math.max(y, y0)) * m, 0);
    const same = this.spotted === this.told + bw + w;
    if (!same || cost(...this.seat) > 0) {
      const mid = at.path ? at.path.reduce((s, q) => s + q[0], 0) / at.path.length : at.x;
      const top = at.path ? Math.min(...at.path.map((q) => q[1])) : at.y;
      const low = at.path ? Math.max(...at.path.map((q) => q[1])) : at.y;
      const up = top - bh - 34 * size;
      const down = low + 86 * size;
      const tries: At[] = [
        [mid - bw / 2, up], [mid - bw / 2, down], [at.x + 60 * size, at.y - bh / 2], [at.x - bw - 40 * size, at.y - bh / 2],
        [mid - bw, up], [mid, up], [(w - bw) / 2, roof], [(w - bw) / 2, h - bh - 10], [8, roof], [w - bw - 8, roof], [8, h - bh - 10], [mid - bw / 2, up - 60 * size], [8, (h - bh) / 2], [w - bw - 8, (h - bh) / 2],
      ];
      let best = Infinity;
      tries.forEach(([x, y], i) => {
        const p: At = [Math.max(8, Math.min(w - bw - 8, x)), Math.max(roof, Math.min(h - bh - 6, y))];
        const c = cost(...p) + i * 0.5;
        if (c < best) { best = c; this.seat = p; }
      });
      this.spotted = this.told + bw + w;
    }
    this.bubble.style.transform = `translate(${this.seat[0].toFixed(0)}px, ${this.seat[1].toFixed(0)}px)`;
  }

  private write(s: string, good: boolean): void {
    const id = `${good}${s}`;
    if (this.told === id) return;
    this.told = id;
    this.bubble.textContent = say(s, this.altButton);
    this.bubble.className = good ? 'duoc' : '';
  }
}
