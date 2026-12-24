import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

/** 1 điểm ảnh là 1 km. Một giây chơi bằng 20 giây thật, nên 120 km mỗi giây chơi là 6 km/s. */
export const VP = 120;
export const VS = 70;
export const SLOW = 20;
export const GAIN = (VP * VS) / (VP - VS);
export const MAP = { x0: 30, y0: 60, x1: 930, y1: 420 };
export interface Station { x: number; y: number; col: number }
export interface City { x: number; y: number; name: string; state: 'yen' | 'cuu' | 'do' }

const NAMES = ['Sông Mây', 'Bến Lúa', 'Đồi Gió', 'Cát Vàng', 'Hồ Sen', 'Núi Voi', 'Vịnh Cá', 'Rừng Thông'];

/** Trạm Báo Động Đất: sóng dọc P tới trước, sóng ngang S tới sau. Khoảng trễ cho biết tâm chấn cách bao xa. */
export class DongDatSim extends Sim {
  stations: Station[] = [];
  cities: City[] = [];
  src = { x: 480, y: 240 };
  /** Thời gian từ lúc động đất, âm là đang yên. */
  q = -2;
  round = 0;
  hearts = 4;
  saved = 0;
  combo = 0;
  tol = 46;
  many = 3;
  shield = 0;
  cx = 480;
  cy = 240;
  guess: { x: number; y: number; ok: boolean; t: number } | null = null;
  show = 0;

  protected init(): void {
    this.round = this.saved = this.combo = this.shield = this.show = 0;
    this.hearts = 4;
    this.tol = 46;
    this.many = 3;
    this.cx = 480;
    this.cy = 240;
    this.guess = null;
    this.next();
    this.hud('hearts', '♥♥♥♥');
    this.hud('saved', 0);
    this.hud('combo', 'x1');
  }

  get mult(): number { return Math.min(5, 1 + Math.floor(this.combo / 2)); }
  dist(a: { x: number; y: number }): number { return Math.hypot(a.x - this.src.x, a.y - this.src.y); }
  /** Khoảng trễ S sau P tại một trạm cho tới lúc này, tính bằng giây chơi. */
  lag(s: Station): number { const d = this.dist(s); return Math.max(0, Math.min(d / VS, this.q) - d / VP); }
  /** Bán kính suy ra từ khoảng trễ. Khi S đã tới thì đúng bằng khoảng cách tới tâm chấn. */
  radius(s: Station): number { return this.lag(s) * GAIN; }
  sure(s: Station): boolean { return this.q >= this.dist(s) / VS; }
  get known(): number { return this.stations.filter((s) => this.sure(s)).length; }

  private spot(gap: number, list: { x: number; y: number }[]): { x: number; y: number } {
    for (let i = 0; ; i++) {
      const p = { x: this.rng.range(MAP.x0 + 60, MAP.x1 - 60), y: this.rng.range(MAP.y0 + 40, MAP.y1 - 30) };
      if (i > 80 || list.every((o) => Math.hypot(o.x - p.x, o.y - p.y) > gap)) return p;
    }
  }

  private next(): void {
    this.round += 1;
    this.guess = null;
    this.show = 0;
    // Lúc vòng thứ ba chốt xong vẫn phải còn thành phố chưa rung, nếu không thì chờ cũng vô ích
    const need = this.round < 4 ? 3 : this.round < 10 ? 2 : 1;
    for (let i = 0; i < 50; i++) {
      this.place();
      const third = this.stations.map((s) => this.dist(s)).sort((a, b) => a - b)[2];
      if (this.cities.filter((c) => this.dist(c) > third + 60).length >= need) break;
    }
    this.hud('round', this.round);
  }

  private place(): void {
    this.q = -this.rng.range(1, 1.8);
    // Ba trạm không được gần thẳng hàng, nếu không sẽ có hai đáp án
    for (let i = 0; i < 60; i++) {
      const a: Station[] = [];
      for (let k = 0; k < this.many; k++) a.push({ ...this.spot(210, a), col: k });
      const area = Math.abs((a[1].x - a[0].x) * (a[2].y - a[0].y) - (a[2].x - a[0].x) * (a[1].y - a[0].y));
      this.stations = a;
      if (area > 52000) break;
    }
    for (let i = 0; i < 80; i++) {
      this.src = this.spot(90, this.stations);
      if (Math.min(...this.stations.map((s) => this.dist(s))) < 420) break;
    }
    const n = 5 + Math.min(3, Math.floor(this.round / 3));
    this.cities = [];
    const names = [...NAMES];
    for (let i = 0; i < n; i++) {
      const name = names.splice(this.rng.int(0, names.length), 1)[0];
      let p = this.spot(76, [...this.stations, ...this.cities]);
      // Thành phố đầu tiên hay nằm gần tâm chấn hơn khi chơi lâu
      for (let k = 0; k < 30 && this.dist(p) < 150 - this.round * 4; k++) p = this.spot(70, [...this.stations, ...this.cities]);
      this.cities.push({ ...p, name, state: 'yen' });
    }
  }

  protected step(dt: number, input: Input): void {
    if (input.usingPointer) { this.cx = input.x; this.cy = input.y; } else {
      this.cx = Math.max(MAP.x0, Math.min(MAP.x1, this.cx + input.moveX * 420 * dt));
      this.cy = Math.max(MAP.y0, Math.min(MAP.y1, this.cy + input.moveY * 420 * dt));
    }
    const was = this.q;
    this.q += dt * (this.guess ? 2.2 : 1);
    if (was < 0 && this.q >= 0) this.sfx('tick', 0.5);
    for (const s of this.stations) {
      const d = this.dist(s);
      if (was < d / VP && this.q >= d / VP) { this.sfx('tick', 1.6); this.fx('float', s.x, s.y - 34, { text: 'Sóng P tới', tone: 'info', size: 20 }); }
      if (was < d / VS && this.q >= d / VS) { this.sfx('clank', 0.7 + s.col * 0.15); this.fx('burst', s.x, s.y, { tone: 'info', n: 10 }); if (!this.guess) this.fx('shake', 0, 0, { n: 3 }); }
    }
    for (const c of this.cities) if (c.state === 'yen' && this.q > this.dist(c) / VS) {
      c.state = 'do';
      this.fx('burst', c.x, c.y, { tone: 'bad', n: 14 });
      this.sfx('hit', 0.8);
    }
    if (this.guess) {
      this.show -= dt;
      if (this.show <= 0) this.wrap();
      return;
    }
    if (input.btnPressed && this.q > 0.15 && this.cy > MAP.y0 - 6 && this.cy < MAP.y1 + 8) { this.call(this.cx, this.cy); return; }
    if (this.cities.every((c) => c.state === 'do')) { this.guess = { ...this.src, ok: false, t: this.q }; this.show = 2; this.hurt('Báo động quá trễ!'); }
  }

  /** Bấm báo động tại một điểm trên bản đồ. */
  call(x: number, y: number): void {
    const off = Math.hypot(x - this.src.x, y - this.src.y);
    const ok = off <= this.tol;
    this.guess = { x, y, ok, t: this.q };
    this.show = 2.3;
    if (!ok) {
      this.sfx('error');
      this.hurt(off < this.tol * 2 ? `Lệch ${Math.round(off)} km, suýt đúng` : `Báo nhầm, lệch ${Math.round(off)} km`);
      return;
    }
    let live = this.cities.filter((c) => c.state === 'yen');
    // Nhà chống rung giữ được thêm vài thành phố dù báo trễ
    for (const c of this.cities.filter((o) => o.state === 'do').slice(0, this.shield)) { c.state = 'yen'; live = [...live, c]; }
    for (const c of live) { c.state = 'cuu'; this.fx('burst', c.x, c.y, { tone: 'good', n: 10 }); }
    this.saved += live.length;
    const early = Math.max(0, this.stations.length - this.known);
    this.combo += live.length ? 1 : 0;
    const pts = (live.length * 25 + early * 40 + (off < 14 ? 40 : 0)) * this.mult;
    this.addScore(pts);
    this.fx('float', x, y - 46, { text: off < 14 ? `Trúng tâm chấn! +${pts}` : `Đúng rồi! +${pts}`, tone: 'gold', size: 32 });
    this.fx('boom', x, y, { tone: 'gold', n: 26, size: 120 });
    this.sfx(live.length ? 'perfect' : 'good');
    this.hud('saved', this.saved);
    this.hud('combo', `x${this.mult}`);
    if (!live.length) this.hurt('Đúng nhưng đã muộn');
  }

  private hurt(text: string): void {
    this.hearts -= 1;
    this.combo = 0;
    this.hud('combo', 'x1');
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', 480, 110, { text, tone: 'bad', size: 30 });
    this.fx('shake', 0, 0, { n: 8 });
    this.sfx('hit');
  }

  private wrap(): void {
    if (this.hearts <= 0) { this.end('Trạm phải đóng cửa', [`Cứu được ${this.saved} thành phố qua ${this.round} trận`, 'Mẹo: hai vòng tròn cho hai điểm cắt. Đợi thêm vòng thứ ba, hoặc liều đoán để cứu thêm người'], this.round > 12); return; }
    if (this.round % 3 !== 0) { this.next(); return; }
    this.ask('Trung tâm được cấp thêm đồ', `Đã cứu ${this.saved} thành phố`, [
      { icon: '📟', title: 'Thêm trạm đo', desc: 'Bốn trạm, dễ có trạm ở gần hơn', disabled: this.many >= 5 },
      { icon: '🎯', title: 'Bản đồ kĩ hơn', desc: 'Cho phép lệch thêm 8 km' },
      { icon: '🏠', title: 'Nhà chống rung', desc: 'Mỗi trận giữ được thêm một thành phố', disabled: this.shield >= 2 },
    ], (i) => {
      if (i === 0) this.many += 1;
      else if (i === 1) this.tol += 8;
      else this.shield += 1;
      this.next();
    });
  }

  debug(): Record<string, unknown> {
    return { round: this.round, hearts: this.hearts, saved: this.saved, combo: this.combo, known: this.known };
  }
}
