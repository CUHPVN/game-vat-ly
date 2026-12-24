import { Sim } from '../../core/sim';
import { type ChoiceOption, clamp, type Input } from '../../core/types';

export type ThingKind = 'dieu' | 'xu' | 'chim' | 'bong' | 'rom' | 'trau' | 'ao';
export interface Thing { kind: ThingKind; x: number; y: number; used: boolean }
export const PIVOT = { x: 0, y: -330 };
/** Mặt đất ở y = 0, trục y hướng xuống. 7 px = 1 m. */
export const PX_PER_M = 7;
const G_SWING = 1750;
const G_FLY = 520;
const MAX_JUMPS = 8;
export type UpKey = 'day' | 'truc' | 'chan' | 'du' | 'giay';

/** Nhún đúng nhịp riêng của đu thì biên độ lớn dần; ngừng nhún thì dao động tắt dần. */
export class DuSim extends Sim {
  mode: 'swing' | 'fly' | 'land' = 'swing';
  th = 0.4;
  om = 0;
  pumps = 0;
  pumped = false;
  jumps = 0;
  coins = 0;
  up: Record<UpKey, number> = { day: 0, truc: 0, chan: 0, du: 0, giay: 0 };
  p = { x: 0, y: 0, vx: 0, vy: 0 };
  glide = 0;
  open = false;
  dist = 0;
  streak = 0;
  things: Thing[] = [];
  bestJump = 0;
  history: number[] = [];
  private genAir = 0;
  private genGround = 0;
  private landT = 0;
  private gained = 0;

  get L(): number { return 195 + this.up.day * 18; }
  get damping(): number { return 0.15 * 0.72 ** this.up.truc; }
  get maxPumps(): number { return 8 + this.up.chan; }
  get glideMax(): number { return 1.2 + this.up.du * 0.7; }
  /** Tốc độ góc lớn nhất ứng với cơ năng hiện tại. */
  get omMax(): number { return Math.sqrt(this.om ** 2 + 2 * (G_SWING / this.L) * (1 - Math.cos(this.th))); }
  /** Biên độ góc hiện tại. */
  get amp(): number { return Math.acos(clamp(1 - (this.omMax ** 2 * this.L) / (2 * G_SWING), -1, 1)); }

  protected init(): void {
    this.up = { day: 0, truc: 0, chan: 0, du: 0, giay: 0 };
    this.jumps = 0;
    this.coins = 0;
    this.bestJump = 0;
    this.history = [];
    this.hud('coins', 0);
    this.startSwing();
  }

  private startSwing(): void {
    this.mode = 'swing';
    // Từ lượt hai bà con đẩy hộ một cái, đỡ phải nhún lại từ đầu
    this.th = this.jumps === 0 ? 0.4 : 0.62;
    this.om = 0;
    this.pumps = this.maxPumps;
    this.pumped = false;
    this.streak = 0;
    this.dist = 0;
    this.gained = 0;
    this.things = [];
    this.genAir = 500;
    this.genGround = 700;
    this.glide = this.glideMax;
    this.open = false;
    this.place();
    this.jumps += 1;
    this.hud('jump', `${this.jumps}/${MAX_JUMPS}`);
    this.hud('dist', '0 m');
  }

  private place(): void {
    const L = this.L;
    this.p = {
      x: PIVOT.x + Math.sin(this.th) * L,
      y: PIVOT.y + Math.cos(this.th) * L,
      vx: L * this.om * Math.cos(this.th),
      vy: -L * this.om * Math.sin(this.th),
    };
  }

  protected step(dt: number, input: Input): void {
    if (this.mode === 'swing') this.swing(dt, input);
    else if (this.mode === 'fly') this.fly(dt, input);
    else {
      this.landT -= dt;
      if (this.landT <= 0) this.afterLanding();
    }
  }

  private swing(dt: number, input: Input): void {
    const side = Math.sign(this.th);
    this.om += (-(G_SWING / this.L) * Math.sin(this.th) - this.damping * this.om) * dt;
    this.th += this.om * dt;
    if (Math.sign(this.th) !== side) {
      this.pumped = false;
      this.sfx('whoosh', 0.7 + this.amp * 0.4);
    }
    if (input.btnPressed && this.pumps > 0) this.pump();
    this.place();
    if (input.altPressed || input.keys.includes('Enter')) this.release();
  }

  /** Nhún lúc đu đổi chiều (vận tốc gần 0) là đúng pha nhất. */
  private pump(): void {
    const q = 1 - Math.abs(this.om) / Math.max(0.01, this.omMax);
    this.pumps -= 1;
    if (this.pumped) {
      this.fx('float', this.p.x, this.p.y - 70, { text: 'Nhún một lần mỗi bên thôi', tone: 'info', size: 20 });
      return;
    }
    this.pumped = true;
    if (q < 0.34) {
      this.om *= 0.82;
      this.streak = 0;
      this.fx('float', this.p.x, this.p.y - 70, { text: 'Lệch nhịp', tone: 'bad' });
      this.sfx('error');
      return;
    }
    const perfect = q > 0.72;
    this.streak = perfect ? this.streak + 1 : 0;
    const gain = (0.17 + this.up.chan * 0.014) * (perfect ? 1 : 0.55);
    if (this.amp < 1.75) this.th += Math.sign(this.th) * gain;
    this.fx('float', this.p.x, this.p.y - 70, { text: perfect ? (this.streak > 2 ? `Cộng hưởng x${this.streak}!` : 'Đúng nhịp!') : 'Tạm được', tone: perfect ? 'gold' : 'info', size: perfect ? 26 + this.streak * 2 : 22 });
    this.fx('burst', this.p.x, this.p.y, { tone: perfect ? 'gold' : 'info', n: perfect ? 14 : 5 });
    this.sfx(perfect ? 'perfect' : 'jump', 0.8 + this.streak * 0.06);
  }

  private release(): void {
    this.mode = 'fly';
    this.p.vx *= 1.55;
    this.p.vy *= 1.55;
    this.sfx('jump', 0.7);
    this.sfx('whoosh');
    this.fx('ring', this.p.x, this.p.y, { tone: 'gold', n: 70 });
  }

  private generate(): void {
    while (this.genAir < this.p.x + 1300) {
      this.genAir += this.rng.range(150, 330);
      const r = this.rng.next();
      const y = -this.rng.range(110, 520);
      if (r < 0.42) for (let i = 0; i < 4; i++) this.things.push({ kind: 'xu', x: this.genAir + i * 38, y: y - Math.sin((i / 3) * Math.PI) * 26, used: false });
      else this.things.push({ kind: r < 0.68 ? 'dieu' : r < 0.86 ? 'chim' : 'bong', x: this.genAir, y, used: false });
    }
    while (this.genGround < this.p.x + 1300) {
      this.genGround += this.rng.range(330, 720);
      const r = this.rng.next();
      this.things.push({ kind: r < 0.5 ? 'rom' : r < 0.8 ? 'trau' : 'ao', x: this.genGround, y: 0, used: false });
    }
    if (this.things.length > 90) this.things = this.things.filter((t) => t.x > this.p.x - 500);
  }

  private fly(dt: number, input: Input): void {
    const p = this.p;
    this.generate();
    p.vy += G_FLY * dt;
    this.open = input.btnDown && this.glide > 0 && p.vy > -40;
    if (this.open) {
      this.glide -= dt;
      // Dù đổi độ cao thành quãng đường: rơi chậm lại, trượt tới trước.
      p.vy += (55 - p.vy) * Math.min(1, dt * 7);
      p.vx += 30 * dt;
    }
    p.vx *= 1 - 0.035 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    for (const t of this.things) this.touch(t);
    if (p.y > -18) this.bounce();
    this.dist = Math.max(this.dist, Math.round(p.x / PX_PER_M));
    this.hud('dist', `${this.dist} m`);
  }

  private touch(t: Thing): void {
    const p = this.p;
    if (t.used || t.y === 0) return;
    if (Math.hypot(t.x - p.x, t.y - p.y) > (t.kind === 'xu' ? 40 : 50)) return;
    t.used = true;
    if (t.kind === 'xu') {
      this.gained += 4;
      this.sfx('coin', 0.9 + (this.gained % 40) * 0.01);
      this.fx('burst', t.x, t.y, { tone: 'gold', n: 5 });
    } else if (t.kind === 'dieu') {
      p.vy = Math.min(p.vy, 0) - 360;
      p.vx += 80;
      this.sfx('jump', 1.2);
      this.fx('float', t.x, t.y - 30, { text: 'Diều nâng lên!', tone: 'good' });
      this.fx('ring', t.x, t.y, { tone: 'good' });
    } else if (t.kind === 'bong') {
      this.glide = this.glideMax;
      p.vy = Math.min(p.vy, 0) - 140;
      this.sfx('power');
      this.fx('float', t.x, t.y - 30, { text: 'Đầy dù!', tone: 'info' });
    } else {
      p.vx *= 0.8;
      this.sfx('hit', 1.3);
      this.fx('burst', t.x, t.y, { tone: 'info', n: 12 });
      this.fx('float', t.x, t.y - 30, { text: 'Va phải chim', tone: 'bad', size: 20 });
    }
  }

  private bounce(): void {
    const p = this.p;
    p.y = -18;
    const on = this.things.find((t) => t.y === 0 && !t.used && Math.abs(t.x - p.x) < 62);
    if (on) {
      on.used = true;
      if (on.kind === 'rom') {
        p.vy = -Math.max(330, Math.abs(p.vy) * 0.85);
        this.fx('float', on.x, -90, { text: 'Đống rơm nảy!', tone: 'gold' });
        this.sfx('jump');
      } else if (on.kind === 'trau') {
        p.vx += 190;
        p.vy = -330;
        this.fx('float', on.x, -110, { text: 'Trâu húc!', tone: 'gold', size: 32 });
        this.fx('shake', 0, 0, { n: 8 });
        this.sfx('hit', 0.8);
      } else {
        p.vx *= 0.35;
        p.vy = -90;
        this.fx('burst', on.x, -10, { tone: 'info', n: 26 });
        this.fx('float', on.x, -80, { text: 'Ùm!', tone: 'info', size: 32 });
        this.sfx('land', 0.6);
      }
      return;
    }
    // Mỗi lần nảy lại mất năng lượng: cũng là một dao động tắt dần.
    p.vy = -Math.abs(p.vy) * (0.36 + this.up.giay * 0.08);
    p.vx *= 0.7 + this.up.giay * 0.035;
    this.sfx('land');
    this.fx('burst', p.x, -6, { tone: 'info', n: 8 });
    if (Math.abs(p.vy) < 70 || p.vx < 26) {
      p.vx = p.vy = 0;
      this.open = false;
      this.mode = 'land';
      this.landT = 1.3;
      this.history.push(this.dist);
      const record = this.dist > this.bestJump;
      if (record) {
        this.bestJump = this.dist;
        this.setScore(this.dist);
      }
      this.gained += Math.round(this.dist / 6);
      this.coins += this.gained;
      this.hud('coins', this.coins);
      this.fx('float', p.x, -120, { text: `${this.dist} m${record && this.jumps > 1 ? '  Xa nhất!' : ''}`, tone: 'gold', size: 44 });
      this.sfx(record ? 'win' : 'good');
    }
  }

  private afterLanding(): void {
    if (this.jumps >= MAX_JUMPS) {
      this.end('Tan hội đu', [`Cú bay xa nhất: ${this.bestJump} m`, `Các lượt: ${this.history.join(' · ')} m`], this.bestJump >= 900);
      return;
    }
    this.shop();
  }

  price(k: UpKey): number {
    const base = { day: 30, truc: 22, chan: 26, du: 24, giay: 20 }[k];
    return Math.round(base * 1.55 ** this.up[k]);
  }

  private shop(): void {
    const defs: [UpKey, string, string, string][] = [
      ['day', 'l', 'Dây đu dài hơn', 'Văng nhanh hơn, nhưng nhịp đu chậm lại.'],
      ['truc', 'R', 'Tra dầu trục đu', 'Ít ma sát, dao động tắt chậm hơn.'],
      ['chan', 'F', 'Tập chân', 'Nhún khoẻ hơn và thêm 1 lần nhún.'],
      ['du', 'dù', 'Dù to hơn', 'Lượn được lâu hơn khi giữ phím.'],
      ['giay', 'k', 'Giày lò xo', 'Chạm đất nảy cao hơn.'],
    ];
    const options: ChoiceOption[] = defs.map(([k, icon, title, desc]) => {
      const lv = this.up[k];
      const price = this.price(k);
      return { icon, title: `${title}${lv ? ` (cấp ${lv})` : ''}`, desc, price: lv >= 5 ? 'Tối đa' : `${price} xu`, disabled: lv >= 5 || price > this.coins };
    });
    options.push({ icon: 'GO', title: 'Đu tiếp', desc: `Còn ${MAX_JUMPS - this.jumps} lượt.` });
    this.ask(`Bay được ${this.dist} m`, `Bạn có ${this.coins} xu. Mua bao nhiêu tuỳ thích rồi đu tiếp.`, options, (i) => {
      const d = defs[i];
      if (!d) {
        this.startSwing();
        return;
      }
      this.coins -= this.price(d[0]);
      this.up[d[0]] += 1;
      this.hud('coins', this.coins);
      this.shop();
    });
  }

  debug(): Record<string, unknown> {
    return { mode: this.mode, th: +this.th.toFixed(3), om: +this.om.toFixed(3), amp: +this.amp.toFixed(3), pumps: this.pumps, x: Math.round(this.p.x), y: Math.round(this.p.y), vy: Math.round(this.p.vy), dist: this.dist, jumps: this.jumps, coins: this.coins };
  }
}
