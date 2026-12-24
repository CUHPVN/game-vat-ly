import { Sim } from '../../core/sim';
import { clamp, type Input, vn } from '../../core/types';

export type Kind = 'vit' | 'rang' | 'dam' | 'chai' | 'dong' | 'go' | 'bom';
export interface Item {
  id: number; kind: Kind; x: number; y: number; vx: number; vy: number; rot: number; vr: number;
  r: number; m: number; val: number; iron: boolean; held: boolean; ox: number; oy: number; fuse: number;
}
const SPEC: Record<Kind, { r: number; m: number; val: number; iron: boolean }> = {
  vit: { r: 12, m: 1, val: 1, iron: true },
  rang: { r: 18, m: 2, val: 2, iron: true },
  dam: { r: 26, m: 4, val: 5, iron: true },
  chai: { r: 15, m: 0.6, val: 0, iron: false },
  dong: { r: 17, m: 2, val: 0, iron: false },
  go: { r: 20, m: 1.2, val: 0, iron: false },
  bom: { r: 17, m: 2, val: 0, iron: true },
};
export const RAIL = 62;
export const GROUND = 478;
export const SAND_X = 150;
export const PILE = [190, 660] as const;
export const TRUCK = { x: 815, half: 100, bed: 412 };
export const MAG_W = 36;

/** Cẩu nam châm điện: có dòng điện thì có từ trường, ngắt dòng thì mất. */
export class CauTuSim extends Sim {
  items: Item[] = [];
  trolley = { x: 400, v: 0 };
  mag = { x: 400, y: 200, vx: 0, vy: 0 };
  on = false;
  cut = false;
  energy = 100;
  turns = 1;
  pins = 1;
  core = 1;
  wire = 0;
  time = 75;
  quota = 8;
  got = 0;
  trucks = 0;
  truckOff = 0;
  cargo: Kind[] = [];
  combo = 0;
  load = 0;
  private comboT = 0;
  private spawnT = 0;
  private bombT = 9;
  private leaving = false;
  private nextId = 1;

  get range(): number { return 92 + this.turns * 18; }
  get pull(): number { return 2300 + this.pins * 700; }
  get cap(): number { return 4 + this.core * 3 + this.pins * 1.5; }

  protected init(): void {
    this.items = [];
    this.trolley = { x: 400, v: 0 };
    this.mag = { x: 400, y: 200, vx: 0, vy: 0 };
    this.on = this.cut = this.leaving = false;
    this.energy = 100;
    this.turns = this.pins = this.core = 1;
    this.wire = 0;
    this.time = 75;
    this.quota = 8;
    this.got = this.trucks = this.truckOff = this.combo = this.load = 0;
    this.cargo = [];
    this.bombT = 5;
    this.spawnT = 0;
    this.nextId = 1;
    for (let i = 0; i < 20; i++) this.spawn(this.pick(), this.rng.range(PILE[0] + 20, PILE[1] - 20), this.rng.range(240, 450));
  }

  private pick(): Kind {
    const r = this.rng.next();
    const junk = Math.min(0.42, 0.25 + this.trucks * 0.03);
    if (r < junk) return (['chai', 'dong', 'go'] as const)[this.rng.int(0, 3)];
    const q = (r - junk) / (1 - junk);
    return q < 0.5 ? 'vit' : q < 0.85 ? 'rang' : 'dam';
  }

  spawn(kind: Kind, x: number, y: number): Item {
    const it: Item = {
      id: this.nextId++, kind, x, y, vx: this.rng.range(-40, 40), vy: 0, rot: this.rng.range(0, 6), vr: 0,
      ...SPEC[kind], held: false, ox: 0, oy: 0, fuse: kind === 'bom' ? 15 : 0,
    };
    this.items.push(it);
    return it;
  }

  protected step(dt: number, input: Input): void {
    this.time -= dt;
    if (this.time <= 0) return this.finish();
    if (this.time < 10 && Math.floor(this.time) !== Math.floor(this.time + dt)) this.sfx('tick');
    this.moveCrane(dt, input);
    this.moveItems(dt);
    this.truckLogic(dt);
    this.spawner(dt);
    this.hud('time', `${Math.ceil(this.time)} s`);
    this.hud('quota', `${Math.min(this.got, this.quota)}/${this.quota}`);
    this.hud('trucks', this.trucks);
  }

  private moveCrane(dt: number, input: Input): void {
    let tx = input.x;
    let ty = input.y;
    if (!input.usingPointer) {
      tx = this.trolley.x + input.moveX * 170;
      ty = this.mag.y + input.moveY * 90;
    }
    tx = clamp(tx, 50, 915);
    this.trolley.v += ((tx - this.trolley.x) * 42 - this.trolley.v * 11) * dt;
    this.trolley.x += this.trolley.v * dt;
    const rope = clamp(ty - RAIL, 70, GROUND - RAIL - 22);
    const m = this.mag;
    m.vy += 1500 * dt;
    m.vx *= 1 - 1.4 * dt;
    m.vy *= 1 - 1.4 * dt;
    const px = m.x;
    const py = m.y;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    const dx = m.x - this.trolley.x;
    const dy = m.y - RAIL;
    const d = Math.hypot(dx, dy) || 1;
    // Dây cẩu không giãn: chỉ kéo khi căng, và cuộn dần về độ dài mong muốn.
    if (d > rope) {
      const k = Math.min(d - rope, 900 * dt) / d;
      m.x -= dx * k;
      m.y -= dy * k;
    }
    // Chặn góc văng, nếu không cục nam châm lộn ngược lên đường ray
    m.y = Math.max(RAIL + rope * 0.5, Math.min(m.y, GROUND - 16));
    if (m.x < 30 || m.x > 925) { m.x = Math.max(30, Math.min(925, m.x)); }
    m.vx = (m.x - px) / dt;
    m.vy = (m.y - py) / dt;

    const want = input.btnDown && !this.cut;
    if (want !== this.on) {
      this.on = want;
      this.sfx(want ? 'power' : 'clank', want ? 0.8 : 1.2);
      if (!want) this.drop();
    }
    if (this.on) {
      this.energy -= (15 - this.wire * 3) * dt;
      if (this.energy <= 0) {
        this.energy = 0;
        this.cut = true;
        this.on = false;
        this.drop();
        this.fx('float', m.x, m.y - 40, { text: 'Hết pin!', tone: 'bad' });
        this.sfx('error');
      }
    } else {
      this.energy = Math.min(100, this.energy + 30 * dt);
      if (this.cut && this.energy > 30) this.cut = false;
    }
  }

  private drop(): void {
    for (const it of this.items) {
      if (!it.held) continue;
      it.held = false;
      it.vx = this.mag.vx;
      it.vy = this.mag.vy;
      it.vr = this.rng.range(-4, 4);
    }
    this.load = 0;
  }

  private grab(it: Item): boolean {
    if (this.load + it.m > this.cap) return false;
    it.held = true;
    it.ox = it.x - this.mag.x;
    it.oy = Math.max(it.y - this.mag.y, it.r + 6);
    this.load += it.m;
    this.sfx('clank', 1.4 - it.r / 40);
    return true;
  }

  private moveItems(dt: number): void {
    const { x: mx, y: my } = this.mag;
    const items = this.items;
    for (const it of items) {
      if (it.fuse > 0) {
        it.fuse -= dt;
        if (it.fuse <= 0) {
          this.explode(it);
          break;
        }
      }
      if (it.held) {
        it.x = mx + it.ox;
        it.y = Math.min(my + it.oy, GROUND - it.r);
        it.vx = this.mag.vx;
        it.vy = this.mag.vy;
        continue;
      }
      it.vy += 950 * dt;
      if (this.on && it.iron) {
        const dx = mx - it.x;
        const dy = my + 12 - it.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < MAG_W + it.r - 4 && it.y > my) this.grab(it);
        else if (d < this.range) {
          const a = (this.pull * (1 - d / this.range) ** 1.1 + 900) / Math.sqrt(it.m);
          it.vx += (dx / d) * a * dt;
          it.vy += (dy / d) * a * dt;
        }
      }
      it.vx *= 1 - 0.6 * dt;
      it.x += it.vx * dt;
      it.y += it.vy * dt;
      it.rot += it.vr * dt;
    }
    for (let pass = 0; pass < 3; pass++) this.collide();
    for (const it of items) {
      if (it.held) continue;
      if (it.y > GROUND - it.r) {
        it.y = GROUND - it.r;
        it.vy *= -0.18;
        it.vx *= 0.86;
        it.vr = it.vx / it.r;
      }
      if (it.x < it.r + 8) { it.x = it.r + 8; it.vx = Math.abs(it.vx) * 0.4; }
      const wall = TRUCK.x - TRUCK.half - 12;
      if (it.y > TRUCK.bed - 8 && it.x > wall - it.r && it.x < wall + 20) { it.x = wall - it.r; it.vx = -Math.abs(it.vx) * 0.4; }
      // Chặn trước cabin, để đồ rơi quá tay vẫn lọt vào thùng
      const right = it.y > 330 ? TRUCK.x + TRUCK.half - 8 : 950 - it.r;
      if (it.x > right) { it.x = right; it.vx = -Math.abs(it.vx) * 0.4; }
    }
  }

  private collide(): void {
    const a = this.items;
    for (let i = 0; i < a.length; i++) {
      for (let j = i + 1; j < a.length; j++) {
        const p = a[i];
        const q = a[j];
        if (p.held && q.held) continue;
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const min = p.r + q.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min || d2 === 0) continue;
        // Sắt chạm vào cục sắt đang dính thì cũng nhiễm từ và dính theo.
        if (this.on && p.held !== q.held) {
          const loose = p.held ? q : p;
          if (loose.iron && this.grab(loose)) continue;
        }
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const ny = dy / d;
        const wp = p.held ? 0 : q.held ? 1 : q.m / (p.m + q.m);
        const over = min - d;
        p.x -= nx * over * wp;
        p.y -= ny * over * wp;
        q.x += nx * over * (1 - wp);
        q.y += ny * over * (1 - wp);
        const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        if (rel < 0) {
          const imp = rel * 1.1;
          if (!p.held) { p.vx += imp * nx * wp; p.vy += imp * ny * wp; }
          if (!q.held) { q.vx -= imp * nx * (1 - wp); q.vy -= imp * ny * (1 - wp); }
        }
      }
    }
  }

  private truckLogic(dt: number): void {
    this.comboT -= dt;
    if (this.comboT <= 0) this.combo = 0;
    if (this.leaving) {
      this.truckOff += 420 * dt;
      if (this.truckOff > 260) {
        this.leaving = false;
        this.truckOff = 260;
        this.cargo = [];
        this.got = 0;
        this.quota = Math.round(8 + this.trucks * 3.5);
        // Hai xe đầu cho nâng cấp ngay, sau đó hai xe một lần để không cắt mạch chơi
        if (this.trucks <= 2 || this.trucks % 2 === 0) this.upgrade();
      }
      return;
    }
    if (this.truckOff > 0) this.truckOff = Math.max(0, this.truckOff - 420 * dt);
    if (this.truckOff > 20) return;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (it.held) continue;
      if (Math.abs(it.x - TRUCK.x) < TRUCK.half - 4 && it.y > TRUCK.bed) {
        if (it.kind === 'bom') {
          this.explode(it);
          return;
        }
        this.items.splice(i, 1);
        if (!it.iron) continue;
        this.cargo.push(it.kind);
        this.got += it.val;
        this.combo += 1;
        this.comboT = 0.9;
        const pts = it.val * 10 + (this.combo - 1) * 5;
        if (this.combo === 6) {
          this.fx('shake', 0, 0, { n: 7 });
          this.fx('float', TRUCK.x - 60, 300, { text: 'Đổ cả chùm!', tone: 'good', size: 32 });
          this.sfx('land', 0.6);
        }
        this.addScore(pts);
        this.fx('burst', it.x, TRUCK.bed, { tone: 'gold', n: 6 });
        this.fx('float', it.x, TRUCK.bed - 36, { text: this.combo > 1 ? `x${this.combo}  +${pts}` : `+${pts}`, tone: 'gold', size: 20 + Math.min(16, this.combo * 2) });
        this.sfx('coin', 0.9 + this.combo * 0.06);
      } else if (it.kind === 'bom' && it.x < SAND_X - 10 && it.y > GROUND - it.r - 8) {
        this.items.splice(i, 1);
        this.time += 6;
        this.addScore(60);
        this.fx('float', it.x + 20, it.y - 40, { text: 'Gỡ bom +6 s', tone: 'good' });
        this.fx('burst', it.x, it.y, { tone: 'info', n: 12 });
        this.sfx('good');
      }
    }
    if (this.got >= this.quota) {
      this.trucks += 1;
      this.leaving = true;
      const bonus = Math.max(10, 19 - this.trucks);
      this.time += bonus;
      this.addScore(100 * this.trucks);
      this.fx('float', TRUCK.x - 30, 330, { text: `Đầy xe! +${bonus} s`, tone: 'good', size: 34 });
      this.sfx('perfect');
    }
  }

  private explode(bomb: Item): void {
    this.items = this.items.filter((i) => i !== bomb);
    this.fx('boom', bomb.x, bomb.y, { tone: 'bad', n: 40, size: 170 });
    this.sfx('boom');
    this.hitStop(5);
    this.drop();
    for (const it of this.items) {
      const dx = it.x - bomb.x;
      const dy = it.y - bomb.y - 20;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 260) {
        const k = (1 - d / 260) * 900;
        it.vx += (dx / d) * k;
        it.vy += (dy / d) * k - 200;
      }
    }
    this.time -= 8;
    this.fx('float', bomb.x, bomb.y - 60, { text: '−8 s', tone: 'bad', size: 34 });
    if (Math.abs(bomb.x - TRUCK.x) < 130) {
      this.got = Math.floor(this.got / 2);
      this.cargo.length = Math.floor(this.cargo.length / 2);
    }
  }

  private spawner(dt: number): void {
    this.spawnT -= dt;
    this.sweep();
    const loose = this.items.length;
    if (this.spawnT <= 0 && loose < 26) {
      this.spawnT = loose < 16 ? 0.18 : 0.45;
      this.spawn(this.pick(), this.rng.range(PILE[0] + 40, PILE[1] - 60), 90);
    }
    if (this.trucks < 2) return;
    this.bombT -= dt;
    if (this.bombT <= 0) {
      this.bombT = Math.max(7, 15 - this.trucks);
      const b = this.spawn('bom', this.rng.range(PILE[0] + 60, PILE[1] - 60), 90);
      this.fx('float', b.x, 130, { text: 'Bom! Thả vào hố cát', tone: 'bad', size: 22 });
      this.sfx('error');
    }
  }

  /** Phế liệu không nhiễm từ dồn nhiều quá thì dọn bớt cục cũ nhất, để đống sắt không bị nghẽn. */
  private sweep(): void {
    const junk = this.items.filter((i) => !i.iron && i.y > GROUND - 90);
    if (junk.length <= 8) return;
    const old = junk[0];
    this.items = this.items.filter((i) => i !== old);
    this.fx('burst', old.x, old.y, { tone: 'info', n: 8 });
  }

  private upgrade(): void {
    this.ask(`Xe thứ ${this.trucks} đã chạy`, 'Chọn một cách làm nam châm điện mạnh hơn', [
      { icon: 'N', title: 'Quấn thêm vòng dây', desc: 'Từ trường vươn xa hơn, hút từ xa hơn.' },
      { icon: '+ −', title: 'Lắp thêm pin', desc: 'Dòng điện lớn hơn: hút mạnh và giữ được nặng hơn.' },
      { icon: 'Fe', title: 'Lõi sắt non to hơn', desc: 'Giữ được nhiều sắt vụn hơn trong một lần cẩu.' },
      { icon: 'Cu', title: 'Dây đồng dày hơn', desc: 'Đỡ hao pin, bật nam châm được lâu hơn.', disabled: this.wire >= 3 },
    ], (i) => {
      if (i === 0) this.turns += 1;
      else if (i === 1) this.pins += 1;
      else if (i === 2) this.core += 1;
      else this.wire += 1;
      this.energy = 100;
      this.cut = false;
    });
  }

  private finish(): void {
    this.time = 0;
    this.end('Hết giờ!', [`Lấp đầy ${this.trucks} xe sắt vụn`, `Nam châm cuối: ${this.turns} lớp dây, ${this.pins} pin, lõi cỡ ${this.core}`, `Tầm hút ${vn(this.range)} px, giữ được ${vn(this.cap, 1)} đơn vị`], this.trucks >= 4);
  }

  debug(): Record<string, unknown> {
    return { time: +this.time.toFixed(2), trucks: this.trucks, got: this.got, quota: this.quota, load: this.load, on: this.on, energy: Math.round(this.energy), items: this.items.length };
  }
}
