import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export const N1 = 100;
export const SLOTS = [130, 300, 470, 640, 810];
export const SLX0 = 150;
export const SLX1 = 810;
export type HK = 'den' | 'nha' | 'quan' | 'xuong' | 'xa';
export interface House { slot: number; kind: HK; need: number; far: boolean; wait: number; max: number; fill: number; hot: number; gone: number; ok: boolean }
export const KINDS: Record<HK, { name: string; need: number[]; pts: number }> = {
  den: { name: 'Đèn lồng', need: [24, 36, 48], pts: 40 },
  nha: { name: 'Nhà dân', need: [110, 127], pts: 50 },
  quan: { name: 'Quán chè', need: [200, 220, 240], pts: 60 },
  xuong: { name: 'Xưởng cưa', need: [330, 380], pts: 80 },
  xa: { name: 'Nhà trên núi', need: [110, 220], pts: 110 },
};

/** Máy biến áp lí tưởng: U₂ = U₁·N₂/N₁. Đường dài thì hao, phải tăng áp trước khi truyền. */
export class TramBienApSim extends Sim {
  n2 = 100;
  U1 = 110;
  houses: House[] = [];
  sel = -1;
  hearts = 5;
  served = 0;
  combo = 0;
  high = false;
  tol = 0.08;
  speed = 1;
  patience = 1;
  private spawnT = 0;
  private want1 = 110;
  private driftT = 0;

  protected init(): void {
    this.n2 = 100;
    this.U1 = this.want1 = 110;
    this.houses = [];
    this.sel = -1;
    this.hearts = 5;
    this.served = this.combo = 0;
    this.high = false;
    this.tol = 0.08;
    this.speed = this.patience = 1;
    this.spawnT = 0.4;
    this.driftT = 25;
    this.hud('hearts', '♥♥♥♥♥');
    this.hud('served', 0);
    this.hud('combo', 'x1');
  }

  get U2(): number { return (this.U1 * this.n2) / N1; }
  /** Điện áp tới nhà sau khi trừ hao dọc đường. */
  arrive(h: House): number { return this.U2 * (h.far && !this.high ? 0.55 + 0.05 * Math.sin(this.t * 5) : 1); }
  get target(): House | undefined { return this.houses.find((h) => h.slot === this.sel && !h.gone); }

  private spawn(): void {
    const free = SLOTS.map((_, i) => i).filter((i) => !this.houses.some((h) => h.slot === i));
    if (!free.length) return;
    const slot = free[this.rng.int(0, free.length)];
    const pool: HK[] = this.served < 3 ? ['nha', 'quan'] : this.served < 7 ? ['den', 'nha', 'quan', 'xuong'] : ['den', 'nha', 'quan', 'xuong', 'xa', 'xa'];
    const kind = pool[this.rng.int(0, pool.length)];
    const k = KINDS[kind];
    const max = Math.max(11, 24 - this.served * 0.3) * this.patience;
    this.houses.push({ slot, kind, need: k.need[this.rng.int(0, k.need.length)], far: kind === 'xa', wait: max, max, fill: 0, hot: 0, gone: 0, ok: false });
    if (this.sel < 0 || !this.target) this.sel = slot;
    this.sfx('pickup', 0.8);
  }

  protected step(dt: number, input: Input): void {
    // Lưới điện đầu vào trồi sụt, càng về sau càng mạnh
    this.driftT -= dt;
    if (this.driftT <= 0) {
      this.driftT = Math.max(9, 20 - this.served * 0.2);
      this.want1 = Math.round(this.rng.range(80, 145) / 5) * 5;
      this.fx('float', 90, 350, { text: this.want1 > this.U1 ? 'Lưới tăng áp!' : 'Lưới sụt áp!', tone: 'info', size: 20 });
      this.sfx('tick', 0.7);
    }
    this.U1 += clamp(this.want1 - this.U1, -14 * dt, 14 * dt);
    if (input.usingPointer) {
      if (input.y > 395) this.n2 = clamp(((input.x - SLX0) / (SLX1 - SLX0)) * 400, 10, 400);
      else if (input.btnPressed || input.ptrPressed) {
        const i = SLOTS.findIndex((x) => Math.abs(x - input.x) < 82);
        if (i >= 0 && this.houses.some((h) => h.slot === i && !h.gone)) {
          this.sel = i;
          this.sfx('click');
        }
      }
    } else {
      this.n2 = clamp(this.n2 + input.moveX * 150 * dt, 10, 400);
      if (input.btnPressed) this.cycle();
    }
    if (input.altPressed) {
      this.high = !this.high;
      this.sfx('power', this.high ? 1.2 : 0.8);
      this.fx('float', 868, 392, { text: this.high ? 'Bật cao thế' : 'Tắt cao thế', tone: 'info', size: 20 });
    }
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawn();
      this.spawnT = this.t < 1 ? 2.5 : Math.max(2.5, 6.2 - this.served * 0.12);
    }
    for (const h of this.houses) {
      if (h.gone) { h.gone += dt; continue; }
      const on = h.slot === this.sel;
      if (!on) { h.fill = Math.max(0, h.fill - dt * 0.12); h.hot = Math.max(0, h.hot - dt); }
      h.wait -= dt * (on ? 0.35 : 1);
      if (on) this.feed(h, dt);
      if (this.phase !== 'playing') return;
      if (!h.gone && h.wait <= 0) this.fail(h, 'Chờ lâu quá!');
      if (this.phase !== 'playing') return;
    }
    this.houses = this.houses.filter((h) => h.gone < 0.8);
    this.hud('ratio', `${Math.round(this.n2)}/${N1}`);
  }

  private cycle(): void {
    for (let i = 1; i <= 5; i++) {
      const q = (this.sel + i + 5) % 5;
      if (this.houses.some((h) => h.slot === q && !h.gone)) { this.sel = q; this.sfx('click'); return; }
    }
  }

  private feed(h: House, dt: number): void {
    const e = this.arrive(h) / h.need - 1;
    if (Math.abs(e) < this.tol) {
      // Cao thế mà nối nhà gần thì phải hạ áp thêm một lần nữa nên chậm hơn
      const k = this.high && !h.far ? 0.55 : 1;
      h.fill += (dt / 1.5) * k * this.speed * (Math.abs(e) < this.tol * 0.4 ? 1.35 : 1);
      if (this.tick % 12 === 0) this.sfx('tick', 1 + h.fill * 0.8);
      h.hot = Math.max(0, h.hot - dt * 2);
      if (h.fill >= 1) this.serve(h);
    } else {
      h.fill = Math.max(0, h.fill - dt * 0.25);
      if (e > 0.3) {
        h.hot += dt * (e > 0.9 ? 1.5 : 1);
        if (h.hot > 1.1) this.fail(h, 'Quá áp, cháy bóng!');
      } else h.hot = Math.max(0, h.hot - dt);
    }
  }

  private serve(h: House): void {
    h.gone = 0.01;
    h.ok = true;
    this.served += 1;
    this.combo += 1;
    const k = Math.min(5, 1 + Math.floor(this.combo / 4));
    const pts = Math.round((KINDS[h.kind].pts + 40 * (h.wait / h.max)) * k);
    this.addScore(pts);
    this.hud('served', this.served);
    this.hud('combo', `x${k}`);
    this.fx('float', SLOTS[h.slot], 150, { text: `Sáng rồi! +${pts}`, tone: 'gold', size: 28 });
    this.fx('burst', SLOTS[h.slot], 210, { tone: 'gold', n: 18 });
    this.sfx('good', 0.9 + Math.min(1, this.combo * 0.05));
    this.nextSel();
    if (this.served % 8 === 0) this.upgrade();
  }

  private nextSel(): void {
    const n = this.houses.filter((h) => !h.gone).sort((a, b) => a.wait - b.wait)[0];
    if (n) this.sel = n.slot;
  }

  private fail(h: House, text: string): void {
    h.gone = 0.01;
    h.ok = false;
    this.combo = 0;
    this.hearts -= 1;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.hud('combo', 'x1');
    this.fx('float', SLOTS[h.slot], 150, { text, tone: 'bad', size: 26 });
    this.fx('boom', SLOTS[h.slot], 210, { tone: 'bad', n: 20, size: 70 });
    this.sfx('error');
    if (this.hearts <= 0) {
      this.end('Cả làng mất điện', [`Thắp sáng ${this.served} nhà`, 'Mẹo: nhân nhẩm U₂ = U₁ × N₂ ÷ 100, nhà trên núi thì bật cao thế'], this.served >= 25);
      return;
    }
    this.nextSel();
  }

  private upgrade(): void {
    const opts = [
      { icon: '🎚️', title: 'Tay quay nhạy', desc: 'Lệch nhiều hơn một chút vẫn được', run: () => { this.tol = Math.min(0.15, this.tol + 0.018); } },
      { icon: '⚡', title: 'Dây to', desc: 'Nạp điện nhanh hơn 25%', run: () => { this.speed *= 1.25; } },
      { icon: '🍵', title: 'Mời trà', desc: 'Khách mới chờ được lâu hơn 15%', run: () => { this.patience *= 1.15; } },
      { icon: '♥', title: 'Đội sửa chữa', desc: 'Hồi hai tim', run: () => { this.hearts = Math.min(5, this.hearts + 2); this.hud('hearts', '♥'.repeat(this.hearts)); } },
    ];
    opts.splice(this.hearts > 3 ? 3 : this.rng.int(0, 3), 1);
    this.ask(`Đã sáng ${this.served} nhà`, 'Nâng cấp trạm', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => opts[i].run());
  }

  debug(): Record<string, unknown> {
    return { hearts: this.hearts, served: this.served, U1: Math.round(this.U1), n2: Math.round(this.n2), high: this.high, houses: this.houses.length };
  }
}
