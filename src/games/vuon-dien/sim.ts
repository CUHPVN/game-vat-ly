import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export type DK = 'bep' | 'den' | 'binh' | 'rao' | 'pin';
export type EK = 'sau' | 'giap' | 'buom' | 'chau';
/** Mỗi máy là một tác dụng của dòng điện. R tính bằng ôm, mọi máy trên một luống mắc nối tiếp. */
export const DEV: Record<DK, { name: string; fx: string; R: number; cost: number }> = {
  bep: { name: 'Bếp', fx: 'nhiệt', R: 4, cost: 50 },
  den: { name: 'Đèn', fx: 'phát sáng', R: 6, cost: 50 },
  binh: { name: 'Bình mạ', fx: 'hoá học', R: 4, cost: 60 },
  rao: { name: 'Rào giật', fx: 'sinh lí', R: 2, cost: 40 },
  pin: { name: 'Pin 12 V', fx: 'thêm điện áp', R: 0, cost: 40 },
};
export const PAL: DK[] = ['bep', 'den', 'binh', 'rao', 'pin'];
export const BUG: Record<EK, { name: string; hp: number; v: number; pay: number }> = {
  sau: { name: 'Sâu', hp: 60, v: 32, pay: 9 },
  giap: { name: 'Bọ hung', hp: 150, v: 22, pay: 16 },
  buom: { name: 'Bướm đêm', hp: 80, v: 38, pay: 14 },
  chau: { name: 'Châu chấu', hp: 65, v: 62, pay: 13 },
};
export interface Dev { kind: DK; row: number; col: number; hp: number; cd: number; act: number; lv: number }
export interface Bug { kind: EK; row: number; x: number; hp: number; max: number; soft: number; slow: number; stun: number; flash: number; bite: number; ph: number; boss: boolean }
export const ROWS = 4;
export const COLS = 7;
export const X0 = 178;
export const CW = 92;
export const Y0 = 72;
export const RH = 86;
export const HOME = 150;
export const cx = (c: number): number => X0 + CW * (c + 0.5);
export const cy = (r: number): number => Y0 + RH * (r + 0.5);
export const palX = (i: number): number => 96 + i * 132;

/** Thủ vườn: mỗi luống là một mạch nối tiếp. Thêm máy thì R tăng, thêm pin thì U tăng, quá dòng thì cháy cầu chì. */
export class VuonDienSim extends Sim {
  devs: Dev[] = [];
  bugs: Bug[] = [];
  cash = 0;
  hearts = 5;
  wave = 0;
  sel: DK = 'pin';
  fuse = 4;
  /** Luống bị nổ cầu chì: số giây còn phải chờ. */
  blown = [0, 0, 0, 0];
  cur = { r: 0, c: 0 };
  hover = { r: -1, c: -1 };
  mult: Record<Exclude<DK, 'pin'>, number> = { bep: 1, den: 1, binh: 1, rao: 1 };
  base = 12;
  rest = 0;
  kills = 0;
  shots: { x0: number; y0: number; x1: number; y1: number; kind: DK; life: number }[] = [];
  private queue: { kind: EK; row: number; at: number; boss: boolean }[] = [];
  private waveT = 0;
  private pay = 1;

  protected init(): void {
    this.devs = [];
    this.bugs = [];
    this.shots = [];
    this.queue = [];
    this.cash = 215;
    this.hearts = 5;
    this.wave = this.kills = 0;
    this.sel = 'bep';
    this.fuse = 4;
    this.blown = [0, 0, 0, 0];
    this.cur = { r: 1, c: 0 };
    this.mult = { bep: 1, den: 1, binh: 1, rao: 1 };
    this.base = 12;
    this.pay = 1;
    this.rest = 9;
    this.hud('hearts', '♥♥♥♥♥');
    this.hud('wave', 1);
    this.hud('cash', this.cash);
  }

  row(r: number): Dev[] { return this.devs.filter((d) => d.row === r); }
  U(r: number): number { return this.base + 12 * this.row(r).filter((d) => d.kind === 'pin').length; }
  R(r: number): number { return this.row(r).reduce((q, d) => q + DEV[d.kind].R, 0); }
  /** Dòng điện chung của cả luống. Đứt một chỗ là cả luống tắt. */
  I(r: number): number {
    const R = this.R(r);
    if (R === 0 || this.blown[r] > 0 || this.row(r).some((d) => d.hp <= 0)) return 0;
    return this.U(r) / R;
  }
  at(r: number, c: number): Dev | undefined { return this.devs.find((d) => d.row === r && d.col === c); }
  /** Thử đặt máy vào ô này thì dòng của luống thành bao nhiêu. */
  preview(kind: DK, r: number): number {
    const R = this.R(r) + DEV[kind].R;
    return R ? (this.U(r) + (kind === 'pin' ? 12 : 0)) / R : 0;
  }

  private money(d: number): void {
    this.cash += d;
    this.hud('cash', Math.floor(this.cash));
  }

  private nextWave(): void {
    this.wave += 1;
    this.hud('wave', this.wave);
    this.waveT = 0;
    const w = this.wave;
    const pool: EK[] = w < 3 ? ['sau'] : w < 5 ? ['sau', 'sau', 'buom'] : w < 7 ? ['sau', 'buom', 'giap'] : ['sau', 'sau', 'buom', 'giap', 'chau'];
    const n = 3 + Math.round(w * 1.7);
    let at = 0;
    for (let i = 0; i < n; i++) {
      this.queue.push({ kind: pool[this.rng.int(0, pool.length)], row: this.rng.int(0, ROWS), at, boss: false });
      at += this.rng.range(0.7, 1.4) * Math.max(0.45, 2.5 - w * 0.19);
    }
    if (w % 5 === 0) this.queue.push({ kind: pool[this.rng.int(0, pool.length)], row: this.rng.int(0, ROWS), at: at + 1, boss: true });
    this.fx('float', 520, 200, { text: `Đợt ${w}`, tone: 'info', size: 40 });
    this.sfx('power', 0.8);
  }

  private place(r: number, c: number): void {
    const old = this.at(r, c);
    if (old) {
      if (old.hp > 0) { this.better(old); return; }
      if (this.cash < 15) { this.fx('float', cx(c), cy(r) - 20, { text: 'Thiếu xu', tone: 'bad', size: 20 }); this.sfx('error'); return; }
      this.money(-15);
      old.hp = 100;
      this.fx('float', cx(c), cy(r) - 30, { text: 'Nối lại rồi', tone: 'good', size: 22 });
      this.sfx('good');
      return;
    }
    const d = DEV[this.sel];
    if (this.cash < d.cost) { this.fx('float', cx(c), cy(r) - 20, { text: `Cần ${d.cost} xu`, tone: 'bad', size: 20 }); this.sfx('error'); return; }
    this.money(-d.cost);
    this.devs.push({ kind: this.sel, row: r, col: c, hp: 100, cd: 0.4, act: 0, lv: 1 });
    this.fx('ring', cx(c), cy(r), { tone: 'gold', n: 40 });
    this.sfx('clank');
    if (this.I(r) > this.fuse) {
      this.blown[r] = 6;
      this.fx('boom', X0 + 4, cy(r), { text: 'Quá dòng, nổ cầu chì!', tone: 'bad', n: 26, size: 60 });
      this.sfx('boom');
    }
  }

  /** Giá nâng máy lên bậc kế, 0 nếu đã hết bậc. */
  upCost(d: Dev): number { return d.kind === 'pin' || d.lv >= 4 ? 0 : DEV[d.kind].cost * (d.lv + 1); }
  private better(d: Dev): void {
    const cost = this.upCost(d);
    if (!cost) return;
    if (this.cash < cost) { this.fx('float', cx(d.col), cy(d.row) - 20, { text: `Cần ${cost} xu`, tone: 'bad', size: 20 }); this.sfx('error'); return; }
    this.money(-cost);
    d.lv += 1;
    d.hp = 100;
    this.fx('float', cx(d.col), cy(d.row) - 30, { text: `${DEV[d.kind].name} bậc ${d.lv}`, tone: 'gold', size: 22 });
    this.fx('ring', cx(d.col), cy(d.row), { tone: 'gold', n: 46 });
    this.sfx('power', 0.9 + d.lv * 0.1);
  }

  private sell(r: number, c: number): void {
    const d = this.at(r, c);
    if (!d) return;
    this.devs = this.devs.filter((o) => o !== d);
    this.money(Math.floor(DEV[d.kind].cost * 0.7));
    this.sfx('coin', 0.8);
    if (this.I(r) > this.fuse) {
      this.blown[r] = 6;
      this.fx('boom', X0 + 4, cy(r), { text: 'Quá dòng, nổ cầu chì!', tone: 'bad', n: 26, size: 60 });
    }
  }

  private control(input: Input): void {
    if (input.usingPointer) {
      const c = Math.floor((input.x - X0) / CW);
      const r = Math.floor((input.y - Y0) / RH);
      this.hover = c >= 0 && c < COLS && r >= 0 && r < ROWS ? { r, c } : { r: -1, c: -1 };
      if (this.hover.r >= 0) this.cur = { ...this.hover };
      if (input.btnPressed || input.ptrPressed) {
        if (input.y > 440) {
          const i = Math.round((input.x - 96) / 132);
          if (PAL[i] && Math.abs(input.x - palX(i)) < 62) { this.sel = PAL[i]; this.sfx('click'); }
        } else if (this.hover.r >= 0) this.place(r, c);
      }
    } else {
      for (const k of input.keys) {
        if (k === 'ArrowLeft' || k === 'KeyA') this.cur.c = Math.max(0, this.cur.c - 1);
        if (k === 'ArrowRight' || k === 'KeyD') this.cur.c = Math.min(COLS - 1, this.cur.c + 1);
        if (k === 'ArrowUp' || k === 'KeyW') this.cur.r = Math.max(0, this.cur.r - 1);
        if (k === 'ArrowDown' || k === 'KeyS') this.cur.r = Math.min(ROWS - 1, this.cur.r + 1);
      }
      this.hover = { ...this.cur };
      if (input.btnPressed) this.place(this.cur.r, this.cur.c);
    }
    for (const k of input.keys) { const i = Number(k.replace('Digit', '')) - 1; if (PAL[i]) { this.sel = PAL[i]; this.sfx('click'); } }
    if (input.altPressed) this.sell(this.cur.r, this.cur.c);
  }

  /** Dòng điện càng lớn thì tác dụng càng mạnh, thêm hệ số khắc chế. */
  private hurt(b: Bug, dmg: number, by: DK): void {
    const armor = b.kind === 'giap' && b.soft <= 0 ? 0.35 : 1;
    const love = b.kind === 'buom' ? (by === 'den' ? 2.2 : 0.55) : 1;
    b.hp -= dmg * armor * love;
    b.flash = 0.12;
    if (b.hp > 0) return;
    this.kills += 1;
    const pay = Math.round(BUG[b.kind].pay * this.pay * (b.boss ? 5 : 1));
    this.money(pay);
    this.addScore((b.boss ? 200 : 10) + BUG[b.kind].pay);
    this.fx('float', b.x, cy(b.row) - 26, { text: `+${pay}`, tone: 'gold', size: b.boss ? 34 : 19 });
    this.fx('burst', b.x, cy(b.row), { tone: 'gold', n: b.boss ? 40 : 9 });
    this.sfx('coin', 0.9 + this.rng.next() * 0.3);
  }

  private fire(d: Dev, I: number, dt: number): void {
    d.act = Math.max(0, d.act - dt);
    d.cd -= dt;
    if (d.kind === 'pin' || d.cd > 0) return;
    const x = cx(d.col);
    const front = this.bugs.filter((b) => b.row === d.row && b.hp > 0 && b.x > x - 40 && b.x < 940).sort((a, b) => a.x - b.x);
    const P = I * 12 * this.mult[d.kind] * (1 + 0.55 * (d.lv - 1));
    const y = cy(d.row);
    if (d.kind === 'bep') {
      const b = front.find((q) => q.x < x + CW * 3.2 && (q.kind !== 'buom' || front.every((o) => o.kind === 'buom' || o.x > x + CW * 3.2)));
      if (!b) return;
      this.hurt(b, P * 0.5, 'bep');
      this.shots.push({ x0: x, y0: y, x1: b.x, y1: y, kind: 'bep', life: 0.18 });
      d.cd = 0.55;
    } else if (d.kind === 'den') {
      const seen = front.filter((q) => q.x > x);
      if (!seen.length) return;
      for (const b of seen) this.hurt(b, P * 0.17, 'den');
      this.shots.push({ x0: x, y0: y - 10, x1: 940, y1: y, kind: 'den', life: 0.25 });
      d.cd = 0.6;
    } else if (d.kind === 'binh') {
      const b = front.find((q) => q.x < x + CW * 4.2 && q.kind !== 'buom');
      if (!b) return;
      for (const o of front) if (Math.abs(o.x - b.x) < 60 && o.kind !== 'buom') {
        o.soft = 4;
        o.slow = 2.6;
        this.hurt(o, P * 0.3, 'binh');
      }
      this.shots.push({ x0: x, y0: y - 14, x1: b.x, y1: y, kind: 'binh', life: 0.35 });
      d.cd = 1.2;
    } else {
      const near = front.filter((q) => Math.abs(q.x - x) < CW * 0.75);
      if (!near.length) return;
      for (const b of near) { b.stun = Math.min(1.3, 0.25 + P * 0.03) * (b.boss ? 0.35 : 1); this.hurt(b, P * 0.9, 'rao'); }
      this.shots.push({ x0: x, y0: y, x1: near[0].x, y1: y, kind: 'rao', life: 0.2 });
      d.cd = 1.5;
    }
    d.act = 0.2;
    this.sfx(d.kind === 'rao' ? 'zap' : 'tick', d.kind === 'bep' ? 0.7 : d.kind === 'den' ? 1.5 : 1);
  }

  private walk(b: Bug, dt: number): void {
    b.flash = Math.max(0, b.flash - dt);
    b.soft = Math.max(0, b.soft - dt);
    b.slow = Math.max(0, b.slow - dt);
    b.ph += dt * 6;
    if (b.stun > 0) { b.stun -= dt; return; }
    // Bướm bay qua đầu máy, con khác gặp máy thì gặm. Gặm đứt một máy là cả luống tắt.
    const block = b.kind === 'buom' ? undefined : this.row(b.row).find((d) => d.hp > 0 && Math.abs(b.x - cx(d.col) - 34) < 12);
    if (block) {
      b.bite += dt;
      block.hp -= dt * (b.boss ? 45 : b.kind === 'giap' ? 26 : 16);
      if (block.hp <= 0) {
        block.hp = 0;
        this.fx('boom', cx(block.col), cy(b.row), { text: 'Đứt mạch!', tone: 'bad', n: 18, size: 60 });
        this.sfx('boom');
      }
      return;
    }
    b.bite = 0;
    b.x -= BUG[b.kind].v * (b.boss ? 0.6 : 1) * (b.slow > 0 ? 0.5 : 1) * dt;
    if (b.x < HOME) {
      b.hp = -1;
      this.hearts -= b.boss ? 2 : 1;
      this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
      this.fx('boom', HOME, cy(b.row), { text: 'Mất rau!', tone: 'bad', n: 20, size: 70 });
      this.sfx('error');
      if (this.hearts <= 0) this.end('Vườn rau tan hoang', [`Giữ được ${this.wave - 1} đợt, diệt ${this.kills} con`, 'Mẹo: thêm một pin thì thêm một máy, giữ dòng sát dưới 4 A là mạnh nhất'], this.wave > 8);
    }
  }

  protected step(dt: number, input: Input): void {
    this.control(input);
    this.money(dt * 2.2);
    for (let r = 0; r < ROWS; r++) if (this.blown[r] > 0) {
      this.blown[r] = Math.max(0, this.blown[r] - dt);
      if (this.blown[r] === 0 && this.R(r) > 0 && this.U(r) / this.R(r) > this.fuse) this.blown[r] = 3;
    }
    if (this.rest > 0) {
      this.rest -= dt;
      if (this.rest <= 0) this.nextWave();
    } else {
      this.waveT += dt;
      for (const q of this.queue) if (this.waveT >= q.at) {
        const k = (1 + (this.wave - 1) * 0.2 + Math.max(0, this.wave - 6) * 0.22) * (q.boss ? 7 : 1);
        const hp = BUG[q.kind].hp * k;
        this.bugs.push({ kind: q.kind, row: q.row, x: 965, hp, max: hp, soft: 0, slow: 0, stun: 0, flash: 0, bite: 0, ph: this.rng.next() * 6, boss: q.boss });
      }
      this.queue = this.queue.filter((q) => this.waveT < q.at);
    }
    for (const d of this.devs) { const I = this.I(d.row); if (I > 0) this.fire(d, I, dt); }
    for (const s of this.shots) s.life -= dt;
    this.shots = this.shots.filter((s) => s.life > 0);
    for (const b of this.bugs) { if (b.hp > 0) this.walk(b, dt); if (this.phase !== 'playing') return; }
    this.bugs = this.bugs.filter((b) => b.hp > 0);
    if (this.rest <= 0 && !this.queue.length && !this.bugs.length) {
      const bonus = 35 + this.wave * 6;
      this.money(bonus);
      this.addScore(this.wave * 25);
      this.fx('float', 520, 220, { text: `Sạch vườn! +${bonus} xu`, tone: 'gold', size: 32 });
      this.sfx('win', 1.2);
      this.rest = 6;
      const fresh = { 2: 'Sắp có bướm đêm: đèn trị được', 4: 'Sắp có bọ hung giáp dày: cần bình mạ', 6: 'Sắp có châu chấu rất nhanh: cần rào giật' }[this.wave];
      if (fresh) this.fx('float', 520, 300, { text: fresh, tone: 'info', size: 26 });
      if (this.wave % 2 === 0) this.upgrade();
    }
  }

  private upgrade(): void {
    const up = (k: Exclude<DK, 'pin'>, title: string, icon: string): { icon: string; title: string; desc: string; run: () => void } =>
      ({ icon, title, desc: `${DEV[k].name} mạnh thêm 35%`, run: () => { this.mult[k] *= 1.35; } });
    const all = [
      up('bep', 'Dây mayso', '🔥'), up('den', 'Bóng LED', '💡'), up('binh', 'Dung dịch đậm', '🧪'), up('rao', 'Lưới dày', '⚡'),
      { icon: '🧯', title: 'Cầu chì to', desc: 'Mỗi luống chịu thêm 1 A', run: () => { this.fuse += 1; } },
      { icon: '🔋', title: 'Nguồn 15 V', desc: 'Nguồn gốc mỗi luống thêm 3 V, coi chừng quá dòng', run: () => { this.base += 3; for (let r = 0; r < ROWS; r++) if (this.I(r) > this.fuse) this.blown[r] = 6; } },
      { icon: '🥬', title: 'Bán rau', desc: 'Diệt sâu được thêm 25% xu', run: () => { this.pay *= 1.25; } },
      { icon: '♥', title: 'Trồng lại', desc: 'Hồi hai tim', run: () => { this.hearts = Math.min(5, this.hearts + 2); this.hud('hearts', '♥'.repeat(this.hearts)); } },
    ];
    const used = (['bep', 'den', 'binh', 'rao'] as const).map((k) => this.devs.some((d) => d.kind === k));
    const pool = all.filter((_, i) => (i > 3 || used[i]) && (i !== 7 || this.hearts < 5));
    const opts: typeof all = [];
    while (opts.length < 3 && pool.length) opts.push(pool.splice(this.rng.int(0, pool.length), 1)[0]);
    this.ask(`Qua đợt ${this.wave}`, 'Chọn một nâng cấp', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => opts[i].run());
  }

  debug(): Record<string, unknown> {
    return { wave: this.wave, hearts: this.hearts, cash: Math.floor(this.cash), devs: this.devs.length, bugs: this.bugs.length, kills: this.kills };
  }
}
