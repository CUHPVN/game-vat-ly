import { SeededRng } from '../../core/rng';
import { type ChoiceOption, clamp, type Input } from '../../core/types';
import { type Card, type Enemy, OhmSim } from './sim';
import { cardDesc, cardIcon, cardName, type Foe, FOES, isNtc, K, KITS, NTC, ohms, RELIC, RELICS, type Relic } from './tower-data';

export type NodeKind = 'fight' | 'elite' | 'shop' | 'rest' | 'event' | 'chest' | 'boss';
/** to: chỉ số các ô ở cột kế tiếp mà ô này đi tới được. */
export interface Node { kind: NodeKind; row: number; to: number[] }
/** Một chuyến leo tháp. Toàn số và chữ nên lưu lại rồi chơi tiếp được. */
export interface Run {
  rank: number; seed: number; kit: string; act: number; col: number; at: number; path: number[];
  deck: number[]; relics: string[]; hp: number; maxHp: number; gold: number; fuse: number;
  map: Node[][]; seen: string[]; floors: number; elites: number; exacts: number; removed: number; turns: number; score: number; twin: boolean;
}
export interface Plan { rank: number; seed: number; xp: number; resume: Run | null }
type FoeNow = Enemy & Omit<Foe, 'gnaw' | 'armor' | 'steal'>;
interface Offer { o: ChoiceOption; f: () => void }

export const COLS = 8;
export const spot = (col: number, row: number): { x: number; y: number } => ({ x: 92 + col * 111, y: col === COLS - 1 ? 246 : 166 + row * 80 });
export const QUIT = { x: 806, y: 492, w: 136, h: 38 };
const mix = (...n: number[]): number => n.reduce((a, b) => (Math.imul(a ^ (b + 0x9e3779b9), 0x85ebca6b) ^ (a >>> 13)) >>> 0, 77);

/** Leo tháp: bản đồ rẽ nhánh, bộ bài lớn dần, thua là làm lại từ đầu. Không có plan thì y hệt ván thường. */
export class TowerSim extends OhmSim {
  plan: Plan | null = null;
  run: Run | null = null;
  onMap = false;
  hover = -1;
  px = 0;
  py = 0;
  charge = 0;
  streak = 0;
  leds = 0;
  revived = false;
  /** Gọi mỗi khi tới bản đồ hoặc chuyến đi kết thúc, để lưu lại. */
  onSave: ((run: Run | null) => void) | null = null;
  won = false;
  /** Quái và linh kiện đã gặp trong lần chơi này, cho sổ sưu tầm. */
  met: string[] = [];

  has(id: string): boolean { return this.run?.relics.includes(id) ?? false; }
  get foeNow(): FoeNow { return this.enemy as FoeNow; }

  protected override init(): void {
    this.onMap = this.won = false;
    this.run = null;
    if (!this.plan) { super.init(); return; }
    const p = this.plan;
    this.enemy = { name: '', note: '', hp: 1, max: 1, volts: [1], armor: 0, gnaw: 0, steal: false };
    this.cards = [];
    this.busy = 0;
    this.turn = 0;
    if (p.resume) { this.run = structuredClone(p.resume); this.fit(); this.setScore(this.run.score); this.openMap(); return; }
    const kits = KITS.filter((k) => k.xp <= p.xp);
    if (kits.length === 1) { this.depart(kits[0].id); return; }
    this.ask('Mang bộ bài nào lên tháp?', 'Mỗi bộ có một lối đánh riêng.', KITS.map((k) => ({ icon: k.icon, title: k.name, desc: k.xp <= p.xp ? k.desc : `Leo tổng cộng ${k.xp} tầng để mở. Bạn đã leo ${p.xp}.`, disabled: k.xp > p.xp })), (i) => this.depart(KITS[i].id));
  }

  private depart(id: string): void {
    const p = this.plan as Plan;
    const kit = KITS.find((k) => k.id === id) ?? KITS[0];
    const maxHp = 50 - (p.rank >= 8 ? 6 : 0);
    this.run = {
      rank: p.rank, seed: p.seed, kit: kit.id, act: 0, col: -1, at: 0, path: [], deck: [...kit.deck, ...(p.rank >= 6 ? [K.chay] : [])], relics: [kit.relic],
      hp: maxHp, maxHp, gold: 40, fuse: 0, map: [], seen: [], floors: 0, elites: 0, exacts: 0, removed: 0, turns: 0, score: 0, twin: false,
    };
    this.run.map = this.chart(0);
    this.fit();
    this.openMap();
  }

  /** Vẽ bản đồ một tầng tháp: tám cột, mỗi cột hai ba ô, đường nối không cắt nhau. */
  private chart(act: number): Node[][] {
    const g = new SeededRng(mix((this.run as Run).seed, act, 5));
    const cols: Node[][] = [];
    for (let c = 0; c < COLS - 1; c++) {
      const rows = [0, 1, 2];
      if (c > 0 && c < COLS - 2 && g.next() < 0.45) rows.splice(g.int(0, 3), 1);
      cols.push(rows.map((row) => {
        const q = g.next();
        let kind: NodeKind = 'fight';
        if (c === COLS - 2) kind = 'rest';
        else if (c > 0) kind = q < 0.42 ? 'fight' : q < 0.64 ? 'event' : q < 0.77 ? 'shop' : q < 0.9 ? (c > 1 ? 'elite' : 'fight') : c > 2 && c < 5 ? 'rest' : 'fight';
        return { kind, row, to: [] };
      }));
    }
    cols.push([{ kind: 'boss', row: 1, to: [] }]);
    // Tầng nào cũng có ít nhất một chợ, một rương và hai chỗ tinh anh
    const free = (): Node => { const c = g.int(2, COLS - 2); return cols[c][g.int(0, cols[c].length)]; };
    const put = (kind: NodeKind, n: number): void => { for (let i = 0; i < 40 && cols.flat().filter((q) => q.kind === kind).length < n; i++) { const q = free(); if (q.kind === 'fight' || q.kind === 'event') q.kind = kind; } };
    put('chest', 1); put('shop', 1); put('elite', 2);
    for (let c = 0; c < COLS - 1; c++) {
      const a = cols[c];
      const b = cols[c + 1];
      if (b.length === 1) { for (const n of a) n.to = [0]; continue; }
      // Bước bậc thang từ góc trên xuống góc dưới: ô nào cũng có lối vào lối ra mà không đường nào cắt nhau
      let i = 0;
      let j = 0;
      a[0].to.push(0);
      while (i < a.length - 1 || j < b.length - 1) {
        const can = ([[1, 0], [0, 1], [1, 1]] as const).filter(([x, y]) => i + x < a.length && j + y < b.length);
        const flat = can.filter(([x, y]) => Math.abs(a[i + x].row - b[j + y].row) <= 1);
        const pick = flat.length ? flat : can;
        const [x, y] = pick[g.int(0, pick.length)];
        i += x; j += y;
        a[i].to.push(j);
      }
    }
    return cols;
  }

  /** Các ô ở cột kế tiếp đang đi tới được. */
  get ways(): number[] {
    const r = this.run;
    if (!r) return [];
    return r.col < 0 ? r.map[0].map((_, i) => i) : r.map[r.col][r.at].to;
  }
  get floor(): number { return (this.run?.act ?? 0) * COLS + (this.run?.col ?? 0) + 1; }

  private fit(): void {
    const r = this.run as Run;
    this.body = 2 + (this.has('ung') ? 3 : 0) - (this.has('bcc') ? 1 : 0);
    this.handSize = 5 + (this.has('btay') ? 1 : 0) - (this.has('bdt') ? 1 : 0);
    this.fuseBonus = r.fuse + (this.has('bcc') ? 4 : 0);
    r.hp = Math.min(r.hp, r.maxHp);
    this.hp = r.hp;
    this.maxHp = r.maxHp;
    this.deck = r.deck;
    this.exacts = r.exacts;
    this.hud('gold', r.gold);
    this.hud('floor', `${Math.max(1, this.floor)}/${COLS * 3}`);
    this.hud('fuse', `${7 + this.fuseBonus}–${10 + this.fuseBonus} A`);
  }

  private openMap(): void {
    const r = this.run as Run;
    r.score = this.score;
    this.fit();
    this.onMap = true;
    this.hover = -1;
    this.cards = [];
    this.onSave?.(r);
  }

  protected override step(dt: number, input: Input): void {
    this.px = input.x;
    this.py = input.y;
    if (!this.run || !this.onMap) { super.step(dt, input); return; }
    const r = this.run;
    const ways = this.ways;
    this.hover = ways.find((i) => { const p = spot(r.col + 1, r.map[r.col + 1][i].row); return Math.hypot(input.x - p.x, input.y - p.y) < 38; }) ?? -1;
    const digit = input.keys.map((k) => /^Digit([1-3])$/.exec(k)).find(Boolean);
    if (digit) this.hover = ways[Number(digit[1]) - 1] ?? -1;
    if (this.hover >= 0 && (input.ptrPressed || digit)) { this.enterNode(this.hover); return; }
    if (input.ptrPressed && input.x > QUIT.x && input.x < QUIT.x + QUIT.w && input.y > QUIT.y && input.y < QUIT.y + QUIT.h) {
      this.ask('Bỏ chuyến này?', `Bạn đang ở tầng ${Math.max(1, this.floor)}. Số tầng đã leo vẫn được tính.`, [{ icon: '↩', title: 'Leo tiếp', desc: 'Quay lại bản đồ.' }, { icon: '✕', title: 'Bỏ chuyến', desc: 'Kết thúc ở đây, lần sau leo từ đầu.' }], (i) => { if (i === 1) this.fall('Bỏ chuyến'); });
    }
  }

  private enterNode(i: number): void {
    const r = this.run as Run;
    r.col += 1;
    r.at = i;
    r.path.push(i);
    r.floors += 1;
    this.onMap = false;
    // Mỗi ô có mầm riêng: tắt máy vào lại thì ô đó vẫn như cũ
    this.rng.reset(mix(r.seed, r.act, r.col, i));
    this.fit();
    this.sfx('whoosh');
    const kind = r.map[r.col][i].kind;
    if (kind === 'fight' || kind === 'elite' || kind === 'boss') this.beginFight();
    else if (kind === 'rest') this.rest();
    else if (kind === 'shop') this.shop();
    else if (kind === 'chest') this.chest();
    else this.event();
  }

  // ---------- Trận đánh ----------
  protected override foe(): Enemy {
    const r = this.run;
    if (!r) return super.foe();
    const kind = r.map[r.col][r.at].kind;
    const pool = FOES[r.act][kind === 'boss' ? 'boss' : kind === 'elite' ? 'elite' : 'normal'];
    const start = r.act === 0 && r.col < 2 ? pool.slice(0, 3) : pool;
    let list = start.filter((f) => !r.seen.includes(f.name));
    if (!list.length) list = start.filter((f) => f.name !== r.seen[r.seen.length - 1]);
    const f = list[this.rng.int(0, list.length)];
    r.seen.push(f.name);
    this.met.push(f.name);
    const k = r.rank;
    const hp = Math.round(f.hp * (kind === 'fight' ? (k >= 2 ? 1.1 : 1) : kind === 'boss' ? (k >= 4 ? 1.15 : 1) : 1));
    const v = (k >= 3 ? 1.1 : 1) * (k >= 9 ? 1.1 : 1);
    this.charge = this.streak = this.leds = 0;
    this.revived = false;
    return { ...f, hp, max: hp, volts: f.volts.map((x) => Math.round(x * v)), armor: f.armor ?? 0, gnaw: f.gnaw ?? 0, steal: f.steal ?? false } as Enemy;
  }
  get kind(): NodeKind { const r = this.run; return r && r.col >= 0 ? r.map[r.col][r.at].kind : 'fight'; }

  override get u(): number {
    if (!this.run) return super.u;
    const pins = this.cards.filter((c) => c.zone === 'atk' && c.r === K.pin).length;
    return ((this.foeNow.alt && this.turn % 2 === 1) || (this.has('acquy') && this.turn === 1) ? 24 : 12) + pins * 6;
  }
  override get exMul(): number { return this.has('bduc') ? 2 : 1.5; }
  /** Dòng điện một lá góp vào mạch song song. */
  ampOf(r: number): number {
    if (r === K.cuon) return Math.min(8, this.turn * 2);
    const o = ohms(r);
    return o ? this.u / o : 0;
  }
  override get amps(): number {
    if (!this.run) return super.amps;
    const atk = this.inZone('atk');
    let sum = 0;
    const first = this.has('bdt') ? atk.find((c) => this.ampOf(c.r) > 0) : undefined;
    for (const c of atk) sum += this.ampOf(c.r) * (c === first ? 2 : 1);
    for (const c of atk) if (c.r === 0) sum += clamp(this.fuse - sum, 0, 6);
    return sum;
  }
  override get damage(): number {
    if (!this.run) return super.damage;
    const a = this.amps;
    if (this.blown || a === 0) return 0;
    const atk = this.inZone('atk');
    const n = (f: (c: Card) => boolean): number => atk.filter(f).length;
    let d = a * (this.exact ? this.exMul : this.foeNow.mirror ? 0.5 : 1);
    if (this.has('mot') && n((c) => c.r === 0 || ohms(c.r) > 0) === 1) d *= 1.6;
    if (this.has('nhiet') && this.hp < this.maxHp / 2) d *= 1.35;
    d = Math.ceil(d - 1e-9) + this.charge + n((c) => c.r === K.led) * 3 + this.streak * 2;
    if (this.has('bac')) d += n((c) => c.r === 1 || c.r === 2) * 3;
    if (this.has('soi') && atk.length >= 4) d += 7;
    if (this.has('sao') && this.inZone('def').length) d += 4;
    return Math.max(0, d - (n((c) => c.r === K.diot) ? 0 : this.enemy.armor));
  }
  override get enemyVolts(): number {
    const v = super.enemyVolts;
    return this.run ? v + (this.foeNow.grow ?? 0) * (this.turn - 1) : v;
  }
  private get jump(): boolean { const v = this.enemy.volts; return this.turn > 1 && this.enemyVolts > (v[(this.turn - 2) % v.length] + (this.foeNow.grow ?? 0) * (this.turn - 2)) * 1.3; }
  override get shield(): number {
    if (!this.run) return super.shield;
    const def = this.inZone('def');
    let s = def.reduce((a, c) => a + (c.r === 0 ? 12 : c.r === K.cuon ? (this.jump ? 30 : 10) : c.r === K.tu ? 4 : c.r === K.led ? 3 : ohms(c.r)), 0);
    const atk = this.inZone('atk').length;
    if (this.has('role') && !atk) s += 14;
    if (this.has('sao') && atk && def.length) s += 4;
    if (this.has('bsu')) s += 9;
    return s;
  }
  override get incoming(): number {
    if (!this.run) return super.incoming;
    const v = this.enemyVolts * (this.has('thu') && this.enemyVolts > 100 ? 0.6 : 1);
    const d = Math.round(v / (this.body + this.shield));
    return this.has('kim') && d <= 2 ? 0 : d;
  }

  protected override rollFuse(): number {
    if (!this.run) return super.rollFuse();
    const f = this.foeNow;
    const base = f.wild ? this.rng.int(4, 15) : this.rng.int(7, 11);
    const eaten = this.enemy.gnaw + (f.gnawUp ? Math.min(4, f.gnawUp * (this.turn - 1)) : 0);
    const swing = this.has('bxc') ? (this.turn % 2 ? 9 : -1) : 0;
    return Math.max(this.has('onap') ? 9 : 4, base + this.fuseBonus - eaten + swing);
  }
  protected override get draws(): number {
    if (!this.run) return super.draws;
    return Math.max(2, super.draws + (this.has('den') && this.turn === 1 ? 2 : 0) + (this.has('ferit') && this.turn % 3 === 0 ? 2 : 0) + this.leds);
  }
  protected override spent(c: Card): number { return this.run && c.zone === 'atk' && isNtc(c.r) ? Math.min(c.r + 1, K.ntc + NTC.length - 1) : c.r; }
  protected override burnt(over: number): number { return this.has('quat') ? Math.min(2, over) : over; }

  protected override newTurn(): void {
    if (!this.run) { super.newTurn(); return; }
    if (this.turn > 0) {
      const atk = this.inZone('atk');
      const n = (r: number): number => (this.blown ? 0 : atk.filter((c) => c.r === r).length);
      if (this.amps > 0 && !this.blown) this.charge = 0;
      this.charge = Math.min(48, this.charge + n(K.tu) * (9 + (this.has('gom') ? 7 : 0)));
      this.leds = n(K.led);
    }
    this.run.turns += 1;
    const f = this.foeNow;
    if (f.burn && this.turn > 0 && this.turn % f.burn === 0) { this.draw.push(K.chay); this.fx('float', 480, 210, { text: 'Bộ bài dính một lá cháy', tone: 'bad', size: 22 }); }
    super.newTurn();
    if (this.has('vrtui') && this.turn === 1) this.cards.push({ id: this.nextId++, r: 0, zone: 'hand', x: 480, y: 620 });
    for (let i = 0; i < (f.freeze ?? 0); i++) { const live = this.cards.filter((c) => !c.stuck && c.r !== K.chay); if (live.length > 2) live[this.rng.int(0, live.length)].stuck = true; }
  }

  private wound(n: number, y: number, why: string): void {
    this.enemy.hp = Math.max(0, this.enemy.hp - n);
    this.fx('float', 480, y, { text: `${why} −${n}`, tone: 'gold', size: 24 });
  }
  private rise(): void {
    const f = this.foeNow;
    if (this.enemy.hp > 0 || !f.revive || this.revived) return;
    this.revived = true;
    this.enemy.hp = Math.round(this.enemy.max * f.revive);
    this.fx('boom', 480, 130, { tone: 'info', n: 30, size: 150 });
    this.fx('float', 480, 60, { text: 'Nó cháy lại!', tone: 'bad', size: 30 });
    this.sfx('error', 0.6);
  }
  protected override onHit(dmg: number): void {
    if (!this.run) return;
    if (this.exact) {
      this.run.exacts += 1;
      if (this.has('congto')) this.streak += 1;
      if (this.has('ampe')) this.hp = Math.min(this.maxHp, this.hp + 2);
    }
    this.rise();
    const thorn = this.foeNow.thorn ?? 0;
    if (thorn && dmg > 0) { this.hp -= thorn; this.fx('float', 120, 380, { text: `Bị giật −${thorn}`, tone: 'bad', size: 26 }); this.checkLoss(); }
  }
  protected override onStruck(dmg: number): void {
    if (!this.run) return;
    const back = this.inZone('def').filter((c) => c.r === K.diot).length * 5 + (this.has('cau') && dmg > 0 ? 4 : 0);
    if (back) this.wound(back, 190, 'Dội lại');
    const f = this.foeNow;
    this.rise();
    if (this.enemy.hp <= 0) { this.stage = 5; this.busy = 1; this.sfx('win'); return; }
    const heal = (f.regen ?? 0) + (f.drain ? dmg * 2 : 0);
    if (heal && this.enemy.hp < this.enemy.max) { this.enemy.hp = Math.min(this.enemy.max, this.enemy.hp + heal); this.fx('float', 330, 130, { text: `+${heal}`, tone: 'good', size: 26 }); }
  }
  protected override checkLoss(): void {
    if (!this.run) { super.checkLoss(); return; }
    if (this.hp > 0) return;
    this.hp = 0;
    this.fall(`Ngã ở tầng ${this.floor}`);
  }
  private fall(title: string): void {
    const r = this.run as Run;
    this.onSave?.(null);
    this.end(title, [title.startsWith('Bỏ') ? `Dừng ở tầng ${Math.max(1, this.floor)}` : `Gục trước ${this.enemy.name}`, `${r.exacts} lần khít cầu chì, hạ ${r.elites} tinh anh, ${r.relics.length} linh kiện`]);
  }

  protected override winFight(): void {
    const r = this.run;
    if (!r) { super.winFight(); return; }
    r.hp = this.hp;
    const kind = this.kind;
    this.addScore((kind === 'boss' ? 400 : kind === 'elite' ? 200 : 80) * (r.act + 1));
    const base = kind === 'boss' ? 60 : kind === 'elite' ? this.rng.int(28, 37) : this.rng.int(12, 19) + r.act * 4;
    this.earn(base);
    if (this.has('hop')) r.hp += 4;
    if (!(this.has('bsu') && kind === 'fight')) r.hp += 2;
    if (this.has('han')) r.deck = r.deck.filter((c) => c !== K.chay);
    this.fit();
    if (kind === 'boss') { this.bossDown(); return; }
    if (kind === 'elite') r.elites += 1;
    this.cardReward(() => { if (kind === 'elite') this.relicReward('Tinh anh đánh rơi linh kiện', 2, () => this.openMap()); else this.openMap(); });
  }
  private bossDown(): void {
    const r = this.run as Run;
    if (r.act === 2) {
      if (r.rank >= 10 && !r.twin) { r.twin = true; this.fx('float', 480, 200, { text: 'Còn một trùm nữa!', tone: 'bad', size: 34 }); this.fit(); this.beginFight(); return; }
      this.won = true;
      this.addScore(1000);
      this.onSave?.(null);
      this.end('Lên tới đỉnh tháp!', [`Còn ${r.hp}/${r.maxHp} máu, hạ ${r.elites} tinh anh`, `${r.exacts} lần khít cầu chì trong ${r.turns} lượt`], true);
      return;
    }
    const list = this.draft(RELICS.filter((x) => x.boss && !this.has(x.id)), 3);
    this.ask(`Hạ ${this.enemy.name}! Chọn một linh kiện trùm`, 'Món nào cũng được cái này mất cái kia. Lên tầng mới, cầu chì +1 A và hồi 60% số máu đã mất.', list.map((x) => ({ icon: x.icon, title: x.name, desc: x.desc })), (i) => {
      this.gain(list[i].id);
      r.act += 1; r.col = -1; r.at = 0; r.path = []; r.seen = []; r.fuse += 1;
      r.map = this.chart(r.act);
      r.hp += Math.round((r.maxHp - r.hp) * 0.6);
      this.openMap();
    });
  }

  // ---------- Phần thưởng và các ô khác ----------
  private earn(n: number): number {
    const r = this.run as Run;
    const got = Math.round(n * (this.has('nam') ? 1.35 : 1) * (r.rank >= 7 ? 0.75 : 1));
    r.gold += got;
    this.hud('gold', r.gold);
    return got;
  }
  private draft<T>(list: T[], n: number): T[] { const a = [...list]; const out: T[] = []; while (out.length < n && a.length) out.push(...a.splice(this.rng.int(0, a.length), 1)); return out; }
  private gain(id: string): void {
    const r = this.run as Run;
    r.relics.push(id);
    this.met.push(id);
    if (id === 'bang') { r.maxHp += 12; r.hp += 12; }
    if (id === 'bduc') r.maxHp -= 12;
    this.fit();
  }
  private relicPool(): Relic[] { return RELICS.filter((x) => !x.boss && !this.has(x.id) && (x.xp ?? 0) <= (this.plan?.xp ?? 0)); }
  private cardPool(): number[] {
    const act = (this.run as Run).act;
    return [2, 2, 3, 3, 4, 6, 24, 24, 0, K.tu, K.cuon, K.diot, K.pin, K.led, K.ntc, K.ntc, ...(act ? [1, 2, 48, 48, 0] : [])];
  }
  private threeCards(n: number): number[] { const out: number[] = []; for (let i = 0; i < 40 && out.length < n; i++) { const [c] = this.draft(this.cardPool(), 1); if (!out.includes(c)) out.push(c); } return out; }
  private menu(title: string, sub: string, list: Offer[]): void { this.ask(title, sub, list.map((l) => l.o), (i) => list[i].f()); }

  private cardReward(then: () => void): void {
    const r = this.run as Run;
    const list = this.threeCards(this.has('lup') ? 4 : 3);
    this.menu(`Thắng ${this.enemy.name}`, `Bộ bài đang có ${r.deck.length} lá. Bộ mỏng thì mau gặp lại lá tốt.`, [
      ...list.map((c) => ({ o: { icon: cardIcon(c), title: cardName(c), desc: cardDesc(c) }, f: () => { r.deck.push(c); then(); } })),
      { o: { icon: '+8', title: 'Không lấy lá nào', desc: 'Giữ bộ bài gọn, nhận thêm 8 tiền.' }, f: () => { this.earn(8); then(); } },
    ]);
  }
  private relicReward(title: string, n: number, then: () => void): void {
    const list = this.draft(this.relicPool(), n);
    if (!list.length) { this.earn(40); then(); return; }
    this.menu(title, 'Linh kiện có tác dụng suốt chuyến leo.', list.map((x) => ({ o: { icon: x.icon, title: x.name, desc: x.desc }, f: () => { this.gain(x.id); then(); } })));
  }
  /** Chọn một lá trong bộ để gỡ hoặc đổi. */
  private pickCard(title: string, sub: string, list: number[], f: (c: number) => void, back: () => void): void {
    const r = this.run as Run;
    this.menu(title, sub, [
      ...list.map((c) => ({ o: { icon: cardIcon(c), title: cardName(c), desc: `Đang có ${r.deck.filter((d) => d === c).length} lá.` }, f: () => f(c) })),
      { o: { icon: '↩', title: 'Thôi', desc: 'Không đụng vào bộ bài.' }, f: back },
    ]);
  }
  private get kinds(): number[] { return [...new Set((this.run as Run).deck)].sort((a, b) => a - b); }
  private drop(c: number): void { const r = this.run as Run; const i = r.deck.indexOf(c); if (i >= 0) r.deck.splice(i, 1); }

  private rest(): void {
    const r = this.run as Run;
    const heal = Math.round(r.maxHp * (r.rank >= 5 ? 0.22 : 0.3));
    this.menu('Trạm nghỉ', `Máu ${r.hp}/${r.maxHp}. Chỉ làm được một việc.`, [
      { o: { icon: '♥', title: 'Ngủ một giấc', desc: `Hồi ${heal} máu.` }, f: () => { r.hp += heal; this.openMap(); } },
      { o: { icon: '+1 A', title: 'Thay cầu chì', desc: 'Giới hạn dòng điện tăng 1 A tới hết chuyến.' }, f: () => { r.fuse += 1; this.openMap(); } },
      { o: { icon: '✂', title: 'Gỡ một lá', desc: 'Bỏ hẳn một lá khỏi bộ bài.' }, f: () => this.pickCard('Gỡ lá nào?', 'Lá bị gỡ không quay lại nữa.', this.kinds, (c) => { this.drop(c); this.openMap(); }, () => this.rest()) },
    ]);
  }
  private chest(): void {
    const list = this.draft(this.relicPool(), 2);
    this.menu('Rương linh kiện', 'Chọn một thứ.', [
      ...list.map((x) => ({ o: { icon: x.icon, title: x.name, desc: x.desc }, f: () => { this.gain(x.id); this.openMap(); } })),
      { o: { icon: '₫', title: 'Lấy tiền', desc: 'Nhận 45 tiền.' }, f: () => { this.earn(45); this.openMap(); } },
    ]);
  }
  private shop(): void {
    const k = this.has('btay') ? 1.5 : 1;
    const cards = this.threeCards(3).map((c) => ({ c, p: Math.round((c === 0 || c >= 100 ? 32 : 26) * k), sold: false }));
    const relics = this.draft(this.relicPool(), 2).map((x) => ({ x, p: Math.round(this.rng.int(66, 84) * k), sold: false }));
    let healed = false;
    const open = (): void => {
      const r = this.run as Run;
      const cut = Math.round((36 + r.removed * 14) * k * (this.has('han') ? 0.5 : 1));
      const deal = (p: number, sold: boolean): Pick<ChoiceOption, 'price' | 'disabled'> => ({ price: sold ? 'Đã mua' : `${p} tiền`, disabled: sold || r.gold < p });
      const pay = (p: number): void => { r.gold -= p; this.fit(); };
      this.menu('Chợ trời đồ điện', `Bạn có ${r.gold} tiền, ${r.hp}/${r.maxHp} máu.`, [
        ...cards.map((q) => ({ o: { icon: cardIcon(q.c), title: cardName(q.c), desc: cardDesc(q.c), ...deal(q.p, q.sold) }, f: () => { pay(q.p); q.sold = true; r.deck.push(q.c); open(); } })),
        ...relics.map((q) => ({ o: { icon: q.x.icon, title: q.x.name, desc: q.x.desc, ...deal(q.p, q.sold) }, f: () => { pay(q.p); q.sold = true; this.gain(q.x.id); open(); } })),
        { o: { icon: '✂', title: 'Gỡ một lá', desc: 'Lần sau gỡ sẽ đắt hơn.', ...deal(cut, false) }, f: () => this.pickCard('Gỡ lá nào?', `Giá ${cut} tiền.`, this.kinds, (c) => { pay(cut); r.removed += 1; this.drop(c); open(); }, open) },
        { o: { icon: '♥', title: 'Cơm hộp', desc: 'Hồi 10 máu.', ...deal(Math.round(20 * k), healed) }, f: () => { pay(Math.round(20 * k)); healed = true; r.hp += 10; this.fit(); open(); } },
        { o: { icon: '→', title: 'Đi tiếp', desc: 'Rời chợ, quay lại bản đồ.' }, f: () => this.openMap() },
      ]);
    };
    open();
  }

  private event(): void {
    const r = this.run as Run;
    const done = (): void => this.openMap();
    const leave: Offer = { o: { icon: '→', title: 'Bỏ đi', desc: 'Không đụng vào.' }, f: done };
    const list: { id: string; when?: boolean; go: () => void }[] = [
      { id: 'dien', go: () => this.menu('Tủ điện hở', 'Bên trong có thứ gì lấp lánh, nhưng dây thì trần.', [
        { o: { icon: '−7 ♥', title: 'Thò tay vào', desc: 'Mất 7 máu, được chọn một linh kiện.', disabled: r.hp <= 7 }, f: () => { r.hp -= 7; this.relicReward('Lấy được rồi', 2, done); } }, leave]) },
      { id: 'tho', go: () => this.pickCard('Bác thợ già', '“Để bác gỡ giúp cháu một lá, không lấy tiền.”', this.kinds, (c) => { this.drop(c); done(); }, done) },
      { id: 'duc', when: r.deck.filter((c) => c === 12).length > 1 || r.deck.filter((c) => c === 6).length > 1, go: () => {
        const two = (c: number): boolean => r.deck.filter((d) => d === c).length > 1;
        this.menu('Máy hàn mạch', 'Hai điện trở giống nhau hàn thành một. Song song thì còn một nửa, nối tiếp thì gấp đôi.', [
          { o: { icon: '6∥6', title: 'Hai lá 6 Ω song song', desc: 'Thành một lá 3 Ω.', disabled: !two(6) }, f: () => { this.drop(6); this.drop(6); r.deck.push(3); done(); } },
          { o: { icon: '12+12', title: 'Hai lá 12 Ω nối tiếp', desc: 'Thành một lá 24 Ω.', disabled: !two(12) }, f: () => { this.drop(12); this.drop(12); r.deck.push(24); done(); } },
          { o: { icon: '4∥4', title: 'Hai lá 4 Ω song song', desc: 'Thành một lá 2 Ω.', disabled: !two(4) }, f: () => { this.drop(4); this.drop(4); r.deck.push(2); done(); } }, leave]);
      } },
      { id: 'sac', go: () => this.menu('Trạm sạc công cộng', `Máu ${r.hp}/${r.maxHp}.`, [
        { o: { icon: '♥', title: 'Sạc đầy', desc: 'Trả 35 tiền, hồi đầy máu.', price: '35 tiền', disabled: r.gold < 35 }, f: () => { r.gold -= 35; r.hp = r.maxHp; done(); } },
        { o: { icon: '+5', title: 'Uống nước điện giải', desc: 'Máu tối đa tăng 5.' }, f: () => { r.maxHp += 5; r.hp += 5; done(); } }]) },
      { id: 'quay', when: r.gold >= 20, go: () => this.menu('Vòng quay may rủi', 'Trả 20 tiền quay một lần. Một phần tư ra linh kiện, một nửa ra tiền, còn lại dính lá cháy.', [
        { o: { icon: '◔', title: 'Quay', desc: '25% linh kiện, 50% được 45 tiền, 25% lá cháy.', price: '20 tiền' }, f: () => { r.gold -= 20; const q = this.rng.next(); if (q < 0.25) this.relicReward('Trúng linh kiện!', 1, done); else { if (q < 0.75) this.earn(45); else r.deck.push(K.chay); this.fx('float', 480, 200, { text: q < 0.75 ? 'Trúng tiền!' : 'Dính lá cháy', tone: q < 0.75 ? 'good' : 'bad', size: 30 }); done(); } } }, leave]) },
      { id: 'do', go: () => {
        const u = [12, 24, 6][this.rng.int(0, 3)]; const i = [2, 3, 1, 6][this.rng.int(0, 4)]; const right = u / i;
        const wrong = [...new Set([u * i, i / u < 1 ? right * 2 : right + 3, right + 1])].filter((x) => x !== right).slice(0, 2);
        const all = this.draft([right, ...wrong], 3);
        this.menu('Cánh cửa khoá số', `Trên cửa ghi: “Cắm ${u} V, dòng chạy ${i} A. Điện trở của ta là bao nhiêu?” Đúng thì cửa mở, sai cũng không sao.`, all.map((a) => ({ o: { icon: 'Ω', title: `${a} Ω`, desc: 'Vặn ổ khoá tới số này.' }, f: () => { if (a === right) this.relicReward(`Đúng rồi, ${u} : ${i} = ${right}`, 2, done); else { this.fx('float', 480, 200, { text: `Cửa im lìm. ${u} : ${i} = ${right} Ω`, tone: 'bad', size: 26 }); done(); } } })));
      } },
      { id: 'xe', go: () => { const c = this.draft([K.tu, K.cuon, K.diot, K.pin, K.led, K.ntc, 0], 3); this.menu('Xe bán linh kiện đổ', 'Đồ lăn đầy đường. Nhặt một món.', [...c.map((x) => ({ o: { icon: cardIcon(x), title: cardName(x), desc: cardDesc(x) }, f: () => { r.deck.push(x); done(); } })), { o: { icon: '₫', title: 'Dọn giúp chủ xe', desc: 'Nhận 30 tiền công.' }, f: () => { this.earn(30); done(); } }]); } },
      { id: 'tran', go: () => this.menu('Cầu dao cũ', 'Thay được, nhưng phải chịu một ít muội.', [
        { o: { icon: '+2 A', title: 'Lắp vào', desc: 'Cầu chì tăng 2 A, bộ bài thêm một lá cháy.' }, f: () => { r.fuse += 2; r.deck.push(K.chay); done(); } }, { o: { icon: '₫', title: 'Bán sắt vụn', desc: 'Nhận 25 tiền.' }, f: () => { this.earn(25); done(); } }]) },
      { id: 'chep', when: r.deck.length < 22, go: () => this.pickCard('Máy in mạch', 'In thêm một bản của lá bạn chọn.', this.kinds.filter((c) => c !== K.chay), (c) => { r.deck.push(c); done(); }, done) },
    ];
    const pool = list.filter((e) => e.when !== false && !r.seen.includes(`e:${e.id}`));
    const e = pool.length ? pool[this.rng.int(0, pool.length)] : list[1];
    r.seen.push(`e:${e.id}`);
    e.go();
  }

  /** Linh kiện dưới con trỏ, để hiện chú thích. */
  get tip(): Relic | undefined {
    const r = this.run;
    if (!r) return undefined;
    const i = r.relics.findIndex((_, k) => { const p = relicAt(k, this.onMap); return Math.abs(this.px - p.x) < 17 && Math.abs(this.py - p.y) < 17; });
    return i < 0 ? undefined : RELIC.get(r.relics[i]);
  }

  override debug(): Record<string, unknown> {
    if (!this.run) return super.debug();
    return { ...super.debug(), floor: this.floor, act: this.run.act, map: this.onMap, gold: this.run.gold, relics: this.run.relics.join(','), deck: this.run.deck.length, won: this.won };
  }
}
export const relicAt = (i: number, map: boolean): { x: number; y: number } => (map ? { x: 40 + i * 36, y: 448 } : { x: 40 + (i % 8) * 36, y: 170 + Math.floor(i / 8) * 36 });
