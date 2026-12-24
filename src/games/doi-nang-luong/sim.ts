import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type En = 'the' | 'dong' | 'dien' | 'quang' | 'nhiet' | 'am' | 'hoa';
export const EN: Record<En, { name: string; col: string; icon: string }> = {
  the: { name: 'Thế năng', col: '#4C8FE0', icon: '▲' },
  dong: { name: 'Động năng', col: '#2FB59B', icon: '➤' },
  dien: { name: 'Điện năng', col: '#F4C22F', icon: '⚡' },
  quang: { name: 'Quang năng', col: '#FFF1A6', icon: '☀' },
  nhiet: { name: 'Nhiệt năng', col: '#EE5B44', icon: '♨' },
  am: { name: 'Năng lượng âm', col: '#B07CE0', icon: '♪' },
  hoa: { name: 'Hoá năng', col: '#8DBB45', icon: '⬢' },
};
export interface Kind { id: string; name: string; from: En; to: En; eff: number }
/** Hiệu suất làm tròn theo thiết bị thật. Tấm pin mặt trời được nới lên cho dễ chơi. */
export const KINDS: Kind[] = [
  { id: 'tuabin', name: 'Tua-bin nước', from: 'the', to: 'dong', eff: 0.9 },
  { id: 'mayphat', name: 'Máy phát', from: 'dong', to: 'dien', eff: 0.9 },
  { id: 'den', name: 'Đèn LED', from: 'dien', to: 'quang', eff: 0.8 },
  { id: 'am', name: 'Ấm điện', from: 'dien', to: 'nhiet', eff: 0.95 },
  { id: 'dongco', name: 'Động cơ', from: 'dien', to: 'dong', eff: 0.9 },
  { id: 'loa', name: 'Loa', from: 'dien', to: 'am', eff: 0.6 },
  { id: 'pinmt', name: 'Tấm pin mặt trời', from: 'quang', to: 'dien', eff: 0.5 },
  { id: 'cau', name: 'Cần cẩu', from: 'dong', to: 'the', eff: 0.85 },
  { id: 'xang', name: 'Máy xăng', from: 'hoa', to: 'dong', eff: 0.4 },
  { id: 'bep', name: 'Bếp ga', from: 'hoa', to: 'nhiet', eff: 0.6 },
  { id: 'acquy', name: 'Ắc quy', from: 'hoa', to: 'dien', eff: 0.85 },
];
export interface Machine { k: Kind; slot: number; x: number; y: number; flash: number }
export interface Source { en: En; name: string; y: number; cool: number }
export interface Guest { want: En; need: number; got: number; left: number; max: number; y: number; face: number; mood: number; glad: number }
export interface Orb { en: En; j: number; x: number; y: number; from: number; trail: number[]; steps: number }
export const SX = 66;
export const GX = 868;
export const MR = 37;
const ROWS = [138, 272, 406];
const COLS = [292, 446, 600];

/** Xưởng Đổi Năng Lượng: kéo một nét qua các máy để đổi dạng năng lượng, mỗi lần đổi lại hao một ít thành nhiệt. */
export class DoiNangLuongSim extends Sim {
  machines: Machine[] = [];
  sources: Source[] = [];
  guests: (Guest | null)[] = [null, null, null];
  orb: Orb | null = null;
  hearts = 4;
  wave = 1;
  served = 0;
  total = 0;
  combo = 0;
  heat = 0;
  care = 0;
  patience = 1;
  cx = 480;
  cy = 270;
  private inside = -1;
  private spawn = 0;

  protected init(): void {
    this.machines = [];
    this.sources = [{ en: 'the', name: 'Thác nước', y: ROWS[1], cool: 0 }];
    this.guests = [null, null, null];
    this.orb = null;
    this.hearts = 4;
    this.wave = 1;
    this.served = this.total = this.combo = this.heat = this.care = 0;
    this.patience = 1;
    this.cx = 480; this.cy = 270;
    this.inside = -1;
    this.spawn = 0.4;
    for (const id of ['tuabin', 'mayphat', 'den', 'am']) this.add(id);
    this.shuffle();
    this.hud('hearts', '♥♥♥♥');
    this.hud('served', '0/6');
    this.hud('combo', 'x1');
    this.hud('heat', '0%');
  }

  private add(id: string): void { const k = KINDS.find((q) => q.id === id); if (k) this.machines.push({ k, slot: 0, x: 0, y: 0, flash: 0 }); }
  /** Xếp lại chỗ máy mỗi đợt, để nét vẽ cũ không dùng lại được mãi. */
  private shuffle(): void {
    const free = Array.from({ length: 9 }, (_, i) => i);
    for (const m of this.machines) {
      m.slot = free.splice(this.rng.int(0, free.length), 1)[0];
      m.x = COLS[m.slot % 3];
      m.y = ROWS[Math.floor(m.slot / 3)];
    }
  }
  effOf(k: Kind): number { return Math.min(0.98, k.eff + this.care); }

  /** Đường đổi tốt nhất từ một nguồn tới dạng cần, theo lượng jun còn lại. */
  route(from: En, to: En): { path: Machine[]; j: number } | null {
    let top: { path: Machine[]; j: number } | null = from === to ? { path: [], j: 100 } : null;
    const go = (en: En, j: number, path: Machine[]): void => {
      if (en === to && (!top || j > top.j)) top = { path: [...path], j };
      if (path.length > 4) return;
      for (const m of this.machines) if (m.k.from === en && !path.includes(m)) { path.push(m); go(m.k.to, j * this.effOf(m.k), path); path.pop(); }
    };
    go(from, 100, []);
    return top;
  }

  private invite(slot: number): void {
    const wants: { en: En; j: number }[] = [];
    for (const en of Object.keys(EN) as En[]) {
      const j = Math.max(0, ...this.sources.map((q) => (q.en === en && en !== 'quang' ? 0 : this.route(q.en, en)?.j ?? 0)));
      if (j > 0 && !this.guests.some((g) => g?.want === en)) wants.push({ en, j });
    }
    if (!wants.length) return;
    const w = wants[this.rng.int(0, wants.length)];
    const hard = Math.min(1, this.wave / 8);
    const need = Math.round((w.j * this.rng.range(0.55, 0.95 + hard * 0.75)) / 5) * 5;
    const max = (30 - hard * 13) * this.patience + (need > w.j ? 8 : 0);
    this.guests[slot] = { want: w.en, need, got: 0, left: max, max, y: ROWS[slot], face: this.rng.int(0, 4), mood: 0, glad: 0 };
    this.sfx('pickup', 0.8);
  }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) { this.cx = input.x; this.cy = input.y; } else {
      this.cx = clamp(this.cx + input.moveX * 430 * dt, 20, 940);
      this.cy = clamp(this.cy + input.moveY * 430 * dt, 60, 500);
    }
    for (const q of this.sources) q.cool = Math.max(0, q.cool - dt);
    for (const m of this.machines) m.flash = Math.max(0, m.flash - dt * 2.5);
    this.heat = Math.max(0, this.heat - dt * 3.2);
    this.hud('heat', `${Math.round(this.heat)}%`);
    this.drag(input);
    this.guestsStep(dt);
    if (this.phase !== 'playing' || this.choice) return;
    this.spawn -= dt;
    if (this.spawn <= 0) {
      const free = this.guests.findIndex((g) => !g);
      if (free >= 0) this.invite(free);
      this.spawn = Math.max(1.6, 5.2 - this.wave * 0.5);
    }
  }

  private drag(input: Input): void {
    if (!this.orb) {
      if (!input.btnPressed) return;
      const i = this.sources.findIndex((q) => Math.hypot(this.cx - SX, this.cy - q.y) < 56);
      if (i < 0) return;
      if (this.sources[i].cool > 0) { this.sfx('error', 1.3); return; }
      this.sources[i].cool = 0.7;
      this.orb = { en: this.sources[i].en, j: 100, x: this.cx, y: this.cy, from: i, trail: [this.cx, this.cy], steps: 0 };
      this.inside = -1;
      this.sfx('pickup');
      return;
    }
    const o = this.orb;
    // Đi từng đoạn ngắn để kéo nhanh vẫn không nhảy cóc qua máy
    const d = Math.hypot(this.cx - o.x, this.cy - o.y);
    const n = Math.max(1, Math.ceil(d / 12));
    const x0 = o.x; const y0 = o.y;
    for (let i = 1; i <= n; i++) {
      o.x = x0 + ((this.cx - x0) * i) / n;
      o.y = y0 + ((this.cy - y0) * i) / n;
      this.pass(o);
    }
    if (d > 3) { o.trail.push(o.x, o.y); if (o.trail.length > 400) o.trail.splice(0, 2); }
    if (!input.btnDown) this.drop(o);
  }

  private pass(o: Orb): void {
    const i = this.machines.findIndex((m) => Math.hypot(m.x - o.x, m.y - o.y) < MR);
    if (i === this.inside) return;
    this.inside = i;
    if (i < 0) return;
    const m = this.machines[i];
    if (m.k.from !== o.en) { this.sfx('tick', 0.7); return; }
    const lost = o.j * (1 - this.effOf(m.k));
    o.j -= lost;
    o.en = m.k.to;
    o.steps += 1;
    m.flash = 1;
    this.addHeat(lost * 0.2, m.x, m.y);
    this.sfx('zap', 0.9 + o.steps * 0.18);
    this.fx('ring', m.x, m.y, { tone: 'gold', n: 62 });
    this.fx('float', m.x, m.y - 46, { text: `${EN[m.k.to].name} ${Math.round(o.j)} J`, tone: 'info', size: 19 });
  }

  private addHeat(n: number, x: number, y: number): void {
    if (n > 1) this.fx('burst', x, y, { tone: 'bad', n: Math.round(n) });
    this.heat += n;
    if (this.heat < 100) return;
    this.heat = 45;
    this.hurt('Xưởng quá nóng!', 480, 250);
  }

  private drop(o: Orb): void {
    this.orb = null;
    const g = this.guests.find((q) => q && !q.glad && Math.hypot(o.x - GX, o.y - q.y) < 72);
    if (!g) {
      if (o.steps || Math.hypot(o.x - SX, o.y - this.sources[o.from].y) > 80) { this.addHeat(o.j * 0.12, o.x, o.y); this.combo = 0; this.hud('combo', 'x1'); this.sfx('error'); }
      return;
    }
    if (g.want !== o.en) {
      this.combo = 0;
      this.hud('combo', 'x1');
      g.left = Math.max(1, g.left - 3);
      g.mood = 0.6;
      this.fx('float', GX - 20, g.y - 62, { text: `Mình cần ${EN[g.want].name.toLowerCase()} cơ!`, tone: 'bad', size: 21 });
      this.sfx('error');
      return;
    }
    g.got += o.j;
    if (g.got < g.need) { this.fx('float', GX - 20, g.y - 62, { text: `Còn thiếu ${Math.ceil(g.need - g.got)} J`, tone: 'info', size: 21 }); this.sfx('good', 0.8); return; }
    g.glad = 0.9;
    this.combo += 1;
    this.served += 1;
    this.total += 1;
    const mult = 1 + Math.min(4, Math.floor(this.combo / 3));
    const pts = Math.round((20 + g.need * 0.4 + (g.left / g.max) * 30) * mult);
    this.addScore(pts);
    this.hud('combo', `x${mult}`);
    this.hud('served', `${this.served}/${this.goal}`);
    this.fx('float', GX - 20, g.y - 62, { text: `+${pts}`, tone: 'gold', size: 30 });
    this.fx('burst', GX, g.y, { tone: 'gold', n: 16 });
    this.sfx('perfect', 0.9 + Math.min(0.6, this.combo * 0.04));
  }
  get goal(): number { return 5 + this.wave; }

  private hurt(text: string, x: number, y: number): void {
    this.hearts -= 1;
    this.combo = 0;
    this.hud('combo', 'x1');
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', x, y, { text, tone: 'bad', size: 28 });
    this.fx('shake', 0, 0, { n: 10 });
    this.sfx('hit');
    if (this.hearts <= 0) this.end('Xưởng đóng cửa', [`Phục vụ ${this.total} khách, tới đợt ${this.wave}`, 'Mẹo: đường càng ít máy thì càng ít hao. Vòng tránh những máy không cần'], this.wave >= 6);
  }

  private guestsStep(dt: number): void {
    for (let i = 0; i < 3; i++) {
      const g = this.guests[i];
      if (!g) continue;
      g.mood = Math.max(0, g.mood - dt);
      if (g.glad > 0) { g.glad -= dt; if (g.glad <= 0) { this.guests[i] = null; this.spawn = Math.min(this.spawn, 0.7); } continue; }
      g.left -= dt;
      if (g.left > 0) continue;
      this.guests[i] = null;
      this.hurt('Khách bỏ đi rồi', GX - 30, g.y - 40);
      if (this.phase !== 'playing') return;
    }
    if (this.served >= this.goal && !this.orb && !this.guests.some((g) => g && g.glad > 0)) this.next();
  }

  private next(): void {
    this.wave += 1;
    this.served = 0;
    this.sfx('win');
    this.addScore(50 * this.wave);
    this.guests = [null, null, null];
    this.spawn = 0.5;
    this.heat = 0;
    if (this.wave === 2) this.sources = [{ en: 'the', name: 'Thác nước', y: ROWS[0], cool: 0 }, { en: 'quang', name: 'Nắng', y: ROWS[2], cool: 0 }];
    if (this.wave === 4) { this.sources[1].y = ROWS[1]; this.sources.push({ en: 'hoa', name: 'Xăng, ga', y: ROWS[2], cool: 0 }); }
    this.hud('served', `0/${this.goal}`);
    const have = new Set(this.machines.map((m) => m.k.id));
    const pool = KINDS.filter((k) => !have.has(k.id) && (k.from !== 'hoa' || this.wave >= 4));
    const pick: Kind[] = [];
    while (pick.length < 2 && pool.length && this.machines.length < 9) pick.push(pool.splice(this.rng.int(0, pool.length), 1)[0]);
    const opts = pick.map((k) => ({ icon: '🔧', title: k.name, desc: `${EN[k.from].name} thành ${EN[k.to].name.toLowerCase()}, giữ được ${Math.round(this.effOf(k) * 100)}%` }));
    const more = [{ icon: '🛢️', title: 'Bảo dưỡng', desc: 'Mọi máy bớt hao 5%' }, { icon: '❤️', title: 'Thêm mạng', desc: 'Tối đa sáu mạng', disabled: this.hearts >= 6 }, { icon: '🍵', title: 'Mời trà', desc: 'Khách chờ lâu hơn 15%' }];
    while (opts.length < 3) opts.push(more[opts.length === 2 && pick.length === 2 ? (this.hearts < 3 ? 1 : 0) : opts.length - pick.length]);
    this.ask(`Đợt ${this.wave}`, 'Máy sẽ được xếp lại chỗ. Lấy thêm một món', opts, (i) => {
      const t = opts[i].title;
      if (i < pick.length) this.add(pick[i].id); else if (t === 'Bảo dưỡng') this.care += 0.05; else if (t === 'Mời trà') this.patience += 0.15; else { this.hearts += 1; this.hud('hearts', '♥'.repeat(this.hearts)); }
      this.shuffle();
    });
  }

  debug(): Record<string, unknown> {
    return { wave: this.wave, total: this.total, hearts: this.hearts, heat: Math.round(this.heat), machines: this.machines.length };
  }
}
