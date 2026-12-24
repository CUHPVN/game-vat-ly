import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

export type Ray = 'thuong' | 'ngoai' | 'tim' | 'x';
export const RAYS: { k: Ray; name: string; lam: string; use: string }[] = [
  { k: 'thuong', name: 'Ánh sáng', lam: '0,4–0,76 μm', use: 'mắt thường' },
  { k: 'ngoai', name: 'Hồng ngoại', lam: 'dài hơn, thấy hơi ấm', use: 'thú sống' },
  { k: 'tim', name: 'Tử ngoại', lam: 'ngắn hơn, làm phát quang', use: 'tem giả' },
  { k: 'x', name: 'Tia X', lam: 'rất ngắn, xuyên thấu', use: 'kim loại' },
];
export type IK = 'meo' | 'rua' | 'gau' | 'ao' | 'giay' | 'sach' | 'chai' | 'dao' | 'sung' | 'thuoc' | 'chuoi';
/** ấm: hiện dưới hồng ngoại. đặc: cản tia X (kim loại). */
export const ITEMS: Record<IK, { name: string; warm: boolean; metal: boolean }> = {
  meo: { name: 'mèo thật', warm: true, metal: false }, rua: { name: 'rùa thật', warm: true, metal: false },
  gau: { name: 'gấu bông', warm: false, metal: false }, ao: { name: 'áo', warm: false, metal: false },
  giay: { name: 'giày', warm: false, metal: false }, sach: { name: 'sách', warm: false, metal: false },
  chai: { name: 'chai nước', warm: false, metal: false }, dao: { name: 'dao', warm: false, metal: true },
  sung: { name: 'súng', warm: false, metal: true }, thuoc: { name: 'thước gỗ', warm: false, metal: false },
  chuoi: { name: 'chuối', warm: false, metal: false },
};
const SAFE: IK[] = ['gau', 'ao', 'giay', 'sach', 'chai', 'thuoc', 'chuoi'];
export interface Thing { k: IK; x: number; y: number; r: number; bad: boolean; got: number }
/** Tem dán ngoài vali. Tem giả không phát quang hình sóng dưới tia tử ngoại. */
export interface Stamp { x: number; y: number; fake: boolean; got: number; hue: number }
export interface Bag { hue: number; things: Thing[]; stamps: Stamp[]; x: number; out: number; dose: number; ok: boolean }
export const BAG = { x: 480, y: 226, w: 560, h: 268 };
export const BTN_X = [118, 290, 462, 634];
export const OK_X = 842;
export const BAR_Y = 472;

/** Hải quan: mỗi loại tia thấy một thứ. Tìm đồ cấm, bấm trúng để giữ, sạch thì cho qua. */
export class HaiQuanSim extends Sim {
  bag: Bag = { hue: 0, things: [], stamps: [], x: 0, out: 0, dose: 0, ok: true };
  ray: Ray = 'thuong';
  mx = 480;
  my = 226;
  lens = 92;
  hearts = 5;
  done = 0;
  combo = 0;
  time = 0;
  max = 0;
  level = 1;
  shield = 1;
  slow = 1;
  hold = 0;

  protected init(): void {
    this.ray = 'thuong';
    this.mx = 480;
    this.my = 226;
    this.lens = 92;
    this.hearts = 5;
    this.done = this.combo = 0;
    this.level = 1;
    this.shield = this.slow = 1;
    this.hold = 0;
    this.hud('hearts', '♥♥♥♥♥');
    this.hud('done', 0);
    this.hud('combo', 'x1');
    this.make();
  }

  /** Những tia đang được phép dùng: mở dần cho người mới kịp quen. */
  get unlocked(): Ray[] { return this.done < 3 ? ['thuong', 'x'] : this.done < 7 ? ['thuong', 'ngoai', 'x'] : ['thuong', 'ngoai', 'tim', 'x']; }

  private make(): void {
    const n = Math.min(8, 4 + Math.floor(this.done / 5));
    const things: Thing[] = [];
    const spot = (r: number): { x: number; y: number } => {
      for (let i = 0; i < 60; i++) {
        const x = this.rng.range(BAG.x - BAG.w / 2 + r + 14, BAG.x + BAG.w / 2 - r - 14);
        const y = this.rng.range(BAG.y - BAG.h / 2 + r + 12, BAG.y + BAG.h / 2 - r - 12);
        if (things.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r - 6)) return { x, y };
      }
      return { x: this.rng.range(260, 700), y: this.rng.range(140, 310) };
    };
    const add = (k: IK, bad: boolean): void => { const r = 40; things.push({ k, ...spot(r), r, bad, got: 0 }); };
    const can = this.unlocked;
    let evil = this.done === 0 ? 1 : this.rng.next() < 0.3 ? 0 : this.rng.next() < 0.3 && this.done > 4 ? 2 : 1;
    let fake = false;
    while (evil-- > 0) {
      const kinds = [can.includes('ngoai') ? 'thu' : '', can.includes('tim') ? 'tem' : '', 'kim'].filter(Boolean);
      const q = kinds[this.rng.int(0, kinds.length)];
      if (q === 'thu') add(this.rng.next() < 0.5 ? 'meo' : 'rua', true);
      else if (q === 'tem' && !fake) fake = true;
      else add(this.rng.next() < 0.5 ? 'dao' : 'sung', true);
    }
    while (things.length < n) add(SAFE[this.rng.int(0, SAFE.length)], false);
    const stamps: Stamp[] = [];
    if (can.includes('tim')) {
      const m = Math.min(4, 2 + Math.floor(this.done / 14));
      const f = this.rng.int(0, m);
      for (let i = 0; i < m; i++) stamps.push({ x: BAG.x - 190 + i * 122 + this.rng.range(-18, 18), y: BAG.y + this.rng.range(-70, 70), fake: fake && i === f, got: 0, hue: this.rng.int(0, 4) });
    }
    this.bag = { hue: this.rng.int(0, 5), things, stamps, x: -760, out: 0, dose: 0, ok: true };
    this.max = Math.max(8.5, 21 - this.done * 0.28) * this.slow + (this.done === 0 ? 14 : 0);
    this.time = this.max;
    if (!can.includes(this.ray)) this.ray = 'thuong';
  }

  private pickRay(i: number): void {
    const r = RAYS[i]?.k;
    if (!r) return;
    if (!this.unlocked.includes(r)) { this.sfx('error'); return; }
    this.ray = r;
    this.sfx('click', 0.8 + i * 0.2);
  }

  private hurt(text: string, x: number, y: number): void {
    this.combo = 0;
    this.hud('combo', 'x1');
    this.hearts -= 1;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('boom', x, y, { text, tone: 'bad', n: 16, size: 70 });
    this.sfx('error');
    if (this.hearts <= 0) this.end('Bị điều sang gác cổng', [`Soi ${this.done} vali`, 'Mẹo: soi hồng ngoại trước, có thú sống thì đừng rọi tia X lâu'], this.done >= 25);
  }

  private tap(x: number, y: number): void {
    const b = this.bag;
    // Chỉ bấm được thứ đang nhìn thấy: tem ở ngoài, đồ bên trong phải có đúng tia
    const st = b.stamps.find((q) => !q.got && Math.hypot(q.x - x, q.y - y) < 32);
    if (st && (this.ray === 'tim' || this.ray === 'thuong')) {
      if (st.fake) { st.got = 0.01; this.good(st.x, st.y, 'Tem giả!'); } else this.hurt('Tem thật mà', st.x, st.y);
      return;
    }
    const seen = b.things.filter((q) => !q.got && Math.hypot(q.x - x, q.y - y) < q.r && ((this.ray === 'ngoai' && ITEMS[q.k].warm) || this.ray === 'x')).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
    if (!seen) return;
    if (seen.bad) { seen.got = 0.01; this.good(seen.x, seen.y, ITEMS[seen.k].warm ? 'Cứu được bé!' : `Giữ ${ITEMS[seen.k].name}!`); } else this.hurt(`Chỉ là ${ITEMS[seen.k].name}`, seen.x, seen.y);
  }

  private good(x: number, y: number, text: string): void {
    this.combo += 1;
    const k = Math.min(5, 1 + Math.floor(this.combo / 4));
    this.addScore(60 * k);
    this.hud('combo', `x${k}`);
    this.fx('float', x, y - 30, { text: `${text} +${60 * k}`, tone: 'gold', size: 25 });
    this.fx('burst', x, y, { tone: 'gold', n: 16 });
    this.sfx('perfect', 0.9 + Math.min(0.6, this.combo * 0.04));
  }

  private pass(): void {
    const b = this.bag;
    if (b.out || b.x < -20) return;
    const miss = b.things.find((q) => q.bad && !q.got) ?? b.stamps.find((q) => q.fake && !q.got);
    b.out = 0.01;
    b.ok = !miss;
    if (miss) { this.hurt('k' in miss ? `Lọt mất ${ITEMS[miss.k].name}!` : 'Lọt tem giả!', miss.x, miss.y); if (this.phase !== 'playing') return; } else {
      const k = Math.min(5, 1 + Math.floor(this.combo / 4));
      const pts = Math.round((30 + 50 * (this.time / this.max)) * k);
      this.combo += 1;
      this.hud('combo', `x${k}`);
      this.addScore(pts);
      this.fx('float', OK_X, 380, { text: `Cho qua +${pts}`, tone: 'good', size: 26 });
      this.sfx('good');
    }
    this.done += 1;
    this.hud('done', this.done);
  }

  protected step(dt: number, input: Input): void {
    const b = this.bag;
    b.x += (0 - b.x) * Math.min(1, dt * 7);
    for (const q of [...b.things, ...b.stamps]) if (q.got) q.got += dt;
    if (b.out) {
      b.out += dt * 2.6;
      if (b.out > 1.3) {
        const was = this.unlocked.length;
        this.make();
        if (this.unlocked.length > was || (this.done === 3 || this.done === 7)) this.fx('float', 480, 120, { text: this.done === 3 ? 'Có kính hồng ngoại!' : this.done === 7 ? 'Có đèn tử ngoại!' : '', tone: 'info', size: 30 });
        if (this.done % 8 === 0) this.upgrade();
      }
      return;
    }
    if (input.usingPointer) { this.mx = input.x; this.my = input.y; } else {
      this.mx = clamp(this.mx + input.moveX * 420 * dt, 190, 770);
      this.my = clamp(this.my + input.moveY * 420 * dt, 90, 360);
    }
    for (const k of input.keys) { const i = Number(k.replace('Digit', '')) - 1; if (k.startsWith('Digit')) this.pickRay(i); if (k === 'Enter') this.pass(); }
    if (input.altPressed) this.pass();
    if (b.out) return;
    if (input.ptrPressed || input.btnPressed) {
      if (input.usingPointer && this.my > 410) {
        if (Math.abs(this.mx - OK_X) < 100) this.pass();
        else this.pickRay(BTN_X.findIndex((x) => Math.abs(x - this.mx) < 82));
      } else this.tap(this.mx, this.my);
    }
    if (this.phase !== 'playing' || b.out) return;
    this.time -= dt;
    // Tia X là bức xạ ion hoá: rọi vào con vật sống lâu là có hại
    if (this.ray === 'x') for (const q of b.things) if (ITEMS[q.k].warm && !q.got && Math.hypot(q.x - this.mx, q.y - this.my) < this.lens * 0.8) {
      b.dose += (dt / 1.7) / this.shield;
      if (this.tick % 14 === 0) this.sfx('tick', 1.6);
      if (b.dose >= 1) { b.dose = -99; this.hurt('Rọi tia X lâu quá, bé ốm!', q.x, q.y); if (this.phase !== 'playing') return; }
    }
    if (this.time <= 0) {
      this.fx('float', 480, 110, { text: 'Hết giờ, vali tự trôi qua', tone: 'info', size: 24 });
      this.pass();
      if (this.phase === 'playing' && b.ok) { this.combo = 0; this.hud('combo', 'x1'); }
    }
  }

  private upgrade(): void {
    this.level += 1;
    const opts = [
      { icon: '🔍', title: 'Kính to', desc: 'Vùng soi rộng thêm 18%', run: () => { this.lens = Math.min(170, this.lens * 1.18); } },
      { icon: '🐢', title: 'Băng chuyền chậm', desc: 'Thêm 15% thời gian mỗi vali', run: () => { this.slow *= 1.15; } },
      { icon: '🛡️', title: 'Ống tia dịu', desc: 'Con vật chịu tia X lâu gấp rưỡi', run: () => { this.shield *= 1.5; } },
      { icon: '♥', title: 'Đổi ca', desc: 'Hồi hai tim', run: () => { this.hearts = Math.min(5, this.hearts + 2); this.hud('hearts', '♥'.repeat(this.hearts)); } },
    ];
    opts.splice(this.hearts > 3 ? 3 : this.rng.int(0, 3), 1);
    this.ask(`Đã soi ${this.done} vali`, 'Trạm được cấp thêm đồ', opts.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => opts[i].run());
  }

  debug(): Record<string, unknown> {
    return { hearts: this.hearts, done: this.done, ray: this.ray, evil: this.bag.things.filter((q) => q.bad && !q.got).length + this.bag.stamps.filter((q) => q.fake && !q.got).length };
  }
}
