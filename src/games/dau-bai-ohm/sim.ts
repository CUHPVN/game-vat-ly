import { Sim } from '../../core/sim';
import { type ChoiceOption, clamp, type Input, vn } from '../../core/types';

export type Zone = 'hand' | 'atk' | 'def';
/** r = 0 là biến trở: tự chỉnh cho vừa khít cầu chì. */
export interface Card { id: number; r: number; zone: Zone; x: number; y: number; stuck?: boolean }
export interface Enemy { name: string; note: string; hp: number; max: number; volts: number[]; armor: number; gnaw: number; steal: boolean; art?: string }
export const U = 12;
export const CW = 88;
export const CH = 124;
export const ZONES = {
  atk: { x: 24, y: 236, w: 470, h: 142 },
  def: { x: 510, y: 236, w: 426, h: 142 },
} as const;
export const FIRE = { x: 768, y: 410, w: 168, h: 104 };

const ENEMIES: Omit<Enemy, 'max'>[] = [
  { name: 'Đốm Tĩnh Điện', note: 'Dễ thôi, làm quen nhé', hp: 18, volts: [16, 22], armor: 0, gnaw: 0, steal: false },
  { name: 'Chuột Cắn Dây', note: 'Gặm cầu chì: giới hạn giảm 2 A', hp: 30, volts: [26, 32], armor: 0, gnaw: 2, steal: false },
  { name: 'Rùa Cách Điện', note: 'Vỏ dày: mỗi đòn trừ 3 A', hp: 30, volts: [34, 40, 46], armor: 3, gnaw: 0, steal: false },
  { name: 'Cú Chập Mạch', note: 'Lượt thứ ba đánh gấp đôi', hp: 50, volts: [36, 42, 110], armor: 0, gnaw: 0, steal: false },
  { name: 'Ma Rò Điện', note: 'Mỗi lượt giấu mất 1 lá bài', hp: 56, volts: [48, 60], armor: 0, gnaw: 0, steal: true },
  { name: 'Thần Sét', note: 'Trùm: cứ lượt thứ ba là giáng sét', hp: 105, volts: [56, 66, 180], armor: 1, gnaw: 0, steal: false },
];
const START_DECK = [12, 12, 12, 6, 6, 6, 4, 4, 3, 3, 2, 24];

/** Song song để dòng điện mạnh lên (đánh), nối tiếp để cản dòng (thủ), không vượt cầu chì. */
export class OhmSim extends Sim {
  deck: number[] = [];
  draw: number[] = [];
  discard: number[] = [];
  cards: Card[] = [];
  enemy!: Enemy;
  fight = 0;
  turn = 0;
  hp = 40;
  maxHp = 40;
  body = 2;
  fuse = 8;
  fuseBonus = 0;
  handSize = 5;
  busy = 0;
  lunge = 0;
  hurt = 0;
  exacts = 0;
  drag: { id: number; x: number; y: number; sx: number; sy: number } | null = null;
  protected stage = 0;
  protected nextId = 1;

  protected init(): void {
    this.deck = [...START_DECK];
    this.fight = 0;
    this.hp = this.maxHp = 40;
    this.body = 2;
    this.fuseBonus = 0;
    this.handSize = 5;
    this.exacts = 0;
    this.nextId = 1;
    this.beginFight();
  }

  /** Các chỗ nối để chế độ leo tháp đổi luật. Ở ván thường chúng giữ nguyên luật cũ. */
  get u(): number { return U; }
  get exMul(): number { return 1.5; }
  protected foe(): Enemy { const e = ENEMIES[this.fight]; return { ...e, max: e.hp }; }
  protected rollFuse(): number { return Math.max(4, this.rng.int(7, 11) + this.fuseBonus - this.enemy.gnaw); }
  protected get draws(): number { return this.handSize - (this.enemy.steal ? 1 : 0); }
  /** Lá vừa dùng xong thì vào chồng bỏ thành lá gì. */
  protected spent(card: Card): number { return card.r; }
  protected burnt(over: number): number { return over; }
  protected onHit(_dmg: number): void { /* ván thường không có gì thêm */ }
  protected onStruck(_dmg: number): void { /* ván thường không có gì thêm */ }

  protected beginFight(): void {
    this.enemy = this.foe();
    this.draw = this.shuffle([...this.deck]);
    this.discard = [];
    this.cards = [];
    this.turn = 0;
    this.busy = 0;
    this.hud('fight', `${this.fight + 1}/${ENEMIES.length}`);
    this.newTurn();
  }

  protected shuffle(a: number[]): number[] {
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.rng.int(0, i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  protected newTurn(): void {
    this.turn += 1;
    for (const c of this.cards) this.discard.push(this.spent(c));
    this.cards = [];
    this.fuse = this.rollFuse();
    const n = this.draws;
    for (let i = 0; i < n; i++) {
      if (this.draw.length === 0) this.draw = this.shuffle(this.discard.splice(0));
      const r = this.draw.pop();
      if (r === undefined) break;
      this.cards.push({ id: this.nextId++, r, zone: 'hand', x: 480, y: 620 });
    }
    this.sfx('whoosh', 1.3);
    this.syncHud();
  }

  protected syncHud(): void {
    this.hud('fuse', `${this.fuse} A`);
  }

  get enemyVolts(): number {
    return this.enemy.volts[(this.turn - 1) % this.enemy.volts.length];
  }
  inZone(z: Zone): Card[] {
    return this.cards.filter((c) => c.zone === z);
  }
  /** Dòng điện tổng của mạch song song: I = U/R1 + U/R2 + … */
  get amps(): number {
    const atk = this.inZone('atk');
    let sum = 0;
    for (const c of atk) if (c.r > 0) sum += U / c.r;
    for (const c of atk) if (c.r === 0) sum += clamp(this.fuse - sum, 0, 6);
    return sum;
  }
  get blown(): boolean { return this.amps > this.fuse + 0.01; }
  get exact(): boolean { return Math.abs(this.amps - this.fuse) < 0.01; }
  get damage(): number {
    if (this.blown || this.amps === 0) return 0;
    return Math.max(0, Math.ceil(this.amps * (this.exact ? this.exMul : 1)) - this.enemy.armor);
  }
  /** Điện trở nối tiếp của khiên: R = R1 + R2 + … */
  get shield(): number {
    return this.inZone('def').reduce((s, c) => s + (c.r || 12), 0);
  }
  get incoming(): number { return Math.round(this.enemyVolts / (this.body + this.shield)); }

  /** Vị trí đích của lá bài; lớp vẽ và phần bắt chuột dùng chung. */
  target(card: Card): { x: number; y: number; k: number } {
    const list = this.inZone(card.zone);
    const i = list.indexOf(card);
    if (card.zone === 'hand') return { x: 480 + (i - (list.length - 1) / 2) * (list.length > 6 ? 476 / (list.length - 1) : CW + 8), y: 462, k: 1 };
    const z = ZONES[card.zone];
    const gap = Math.min(84, (z.w - 90) / Math.max(1, list.length));
    return { x: z.x + z.w / 2 + (i - (list.length - 1) / 2) * gap, y: z.y + 82, k: 0.82 };
  }

  protected step(dt: number, input: Input): void {
    this.lunge = Math.max(0, this.lunge - dt * 2.4);
    this.hurt = Math.max(0, this.hurt - dt * 2.4);
    for (const c of this.cards) {
      const t = this.target(c);
      const k = Math.min(1, dt * 14);
      if (this.drag?.id === c.id) {
        c.x = this.drag.x;
        c.y = this.drag.y;
      } else {
        c.x += (t.x - c.x) * k;
        c.y += (t.y - c.y) * k;
      }
    }
    if (this.busy > 0) {
      this.busy -= dt;
      this.resolve();
      return;
    }
    if (input.ptrPressed || input.altPressed) {
      const hit = [...this.cards].reverse().find((c) => {
        const k = this.target(c).k;
        return Math.abs(input.x - c.x) < (CW * k) / 2 && Math.abs(input.y - c.y) < (CH * k) / 2;
      });
      if (hit && input.altPressed) this.move(hit, hit.zone === 'def' ? 'hand' : 'def');
      else if (hit) this.drag = { id: hit.id, x: hit.x, y: hit.y, sx: input.x, sy: input.y };
      else if (input.x > FIRE.x && input.x < FIRE.x + FIRE.w && input.y > FIRE.y && input.y < FIRE.y + FIRE.h) this.fire();
    }
    if (this.drag) {
      this.drag.x = input.x;
      this.drag.y = input.y;
      if (input.ptrReleased || !input.ptrDown) {
        const card = this.cards.find((c) => c.id === this.drag?.id);
        const moved = Math.hypot(input.x - this.drag.sx, input.y - this.drag.sy);
        this.drag = null;
        if (card) {
          if (moved < 10) this.move(card, card.zone === 'hand' ? 'atk' : 'hand');
          else this.move(card, input.y > 395 ? 'hand' : input.x < 502 ? 'atk' : 'def');
        }
      }
    }
    const digit = input.keys.map((k) => /^Digit([1-9])$/.exec(k)).find(Boolean);
    if (digit) {
      const card = this.cards[Number(digit[1]) - 1];
      if (card) this.move(card, card.zone === 'hand' ? 'atk' : card.zone === 'atk' ? 'def' : 'hand');
    }
    if (input.keys.includes('Space')) this.fire();
  }

  move(card: Card, zone: Zone): void {
    if (card.zone === zone || card.stuck) return;
    card.zone = zone;
    this.sfx(this.blown ? 'error' : this.exact ? 'good' : 'click', zone === 'def' ? 0.8 : 1);
  }

  fire(): void {
    if (this.busy > 0) return;
    this.busy = 1.7;
    this.stage = 0;
    this.drag = null;
  }

  protected resolve(): void {
    if (this.stage === 0) {
      this.stage = 1;
      if (this.amps === 0) return;
      if (this.blown) {
        const over = this.burnt(Math.ceil(this.amps - this.fuse));
        this.hp -= over;
        this.fx('boom', 250, 300, { tone: 'bad', n: 26, size: 140 });
        this.fx('float', 250, 230, { text: `Nổ cầu chì! Tự mất ${over} máu`, tone: 'bad', size: 28 });
        this.sfx('boom');
        this.checkLoss();
        return;
      }
      const dmg = this.damage;
      this.hurt = 1;
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (this.exact) {
        this.exacts += 1;
        this.hitStop(6);
        this.addScore(25);
        this.fx('float', 480, 200, { text: `Vừa khít cầu chì! ×${vn(this.exMul, this.exMul % 1 ? 1 : 0)}`, tone: 'gold', size: 32 });
        this.fx('boom', 480, 130, { tone: 'gold', n: 34, size: 160 });
        this.sfx('perfect');
      } else {
        this.fx('burst', 480, 130, { tone: 'gold', n: 16 });
        this.fx('shake', 0, 0, { n: 7 });
        this.sfx('zap');
      }
      this.fx('float', 560, 110, { text: `−${dmg}`, tone: 'bad', size: 44 });
      this.addScore(dmg * 5);
      this.onHit(dmg);
      if (this.enemy.hp <= 0) {
        this.busy = 1;
        this.stage = 5;
        this.sfx('win');
      }
    } else if (this.stage === 1 && this.busy < 0.9) {
      this.stage = 2;
      const dmg = this.incoming;
      this.lunge = 1;
      this.hp -= dmg;
      if (dmg === 0) this.fx('float', 120, 420, { text: 'Chặn hết!', tone: 'good', size: 30 });
      else {
        this.fx('float', 120, 420, { text: `−${dmg}`, tone: 'bad', size: 40 });
        this.fx('shake', 0, 0, { n: 4 + dmg });
      }
      this.sfx(dmg > 3 ? 'hit' : 'clank');
      this.checkLoss();
      if (this.hp > 0) this.onStruck(dmg);
    } else if (this.stage === 2 && this.busy <= 0) this.newTurn();
    else if (this.stage === 5 && this.busy <= 0) this.winFight();
  }

  protected checkLoss(): void {
    if (this.hp > 0) return;
    this.hp = 0;
    this.end('Cháy bảng mạch!', [`Dừng ở trận ${this.fight + 1}: ${this.enemy.name}`, `${this.exacts} lần đóng mạch vừa khít`]);
  }

  protected winFight(): void {
    this.addScore(100 * (this.fight + 1) + this.hp * 2);
    this.fight += 1;
    if (this.fight >= ENEMIES.length) {
      this.addScore(500);
      this.end('Đã hạ Thần Sét!', [`Còn ${this.hp} máu`, `${this.exacts} lần đóng mạch vừa khít`], true);
      return;
    }
    const pool: { o: ChoiceOption; f: () => void }[] = [
      { o: { icon: '2 Ω', title: 'Hai lá 2 Ω', desc: 'Điện trở nhỏ, mỗi lá góp 6 A khi đánh.' }, f: () => this.deck.push(2, 2) },
      { o: { icon: '24 Ω', title: 'Hai lá 24 Ω', desc: 'Điện trở lớn, làm khiên cực dày.' }, f: () => this.deck.push(24, 24) },
      { o: { icon: 'VR', title: 'Biến trở', desc: 'Khi đánh, tự chỉnh cho vừa khít cầu chì (tối đa 6 A).' }, f: () => this.deck.push(0) },
      { o: { icon: 'CC', title: 'Cầu chì lớn hơn', desc: 'Giới hạn dòng điện tăng 2 A ở mọi lượt.' }, f: () => { this.fuseBonus += 2; } },
      { o: { icon: '+1', title: 'Rút thêm bài', desc: 'Mỗi lượt có thêm 1 lá trên tay.' }, f: () => { this.handSize += 1; } },
      { o: { icon: '♥', title: 'Thay linh kiện cháy', desc: 'Hồi 20 máu.' }, f: () => { this.hp = Math.min(this.maxHp, this.hp + 20); } },
      { o: { icon: '+2 Ω', title: 'Áo cách điện', desc: 'Cơ thể có thêm 2 Ω, đòn nào cũng nhẹ hơn.' }, f: () => { this.body += 2; } },
    ];
    const picks: typeof pool = [];
    while (picks.length < 3) picks.push(...pool.splice(this.rng.int(0, pool.length), 1));
    this.ask(`Thắng ${ENEMIES[this.fight - 1].name}`, `Trận sau: ${ENEMIES[this.fight].name}. ${ENEMIES[this.fight].note}.`, picks.map((p) => p.o), (i) => {
      picks[i].f();
      this.hp = Math.min(this.maxHp, this.hp + 6);
      this.beginFight();
    });
  }

  debug(): Record<string, unknown> {
    return { fight: this.fight, turn: this.turn, hp: this.hp, enemyHp: this.enemy?.hp, fuse: this.fuse, amps: +this.amps.toFixed(2), incoming: this.incoming, hand: this.cards.map((c) => `${c.r}${c.zone[0]}`).join(' '), shieldText: vn(this.shield) };
  }
}
