import { Sim } from '../../core/sim';
import { clamp, type Input } from '../../core/types';

const TAU = Math.PI * 2;
const RIVALS = ['Thuyền Thúng', 'Vịt Đạp', 'Ghe Chuối', 'Xuồng Ba Lá', 'Cano Mèo', 'Tàu Cá Voi', 'Rồng Con', 'Tia Chớp', 'Hải Âu', 'Vua Sông'];

/** Khung dây trong từ trường: moment = I·B·S·sinθ. Người chơi là cổ góp, bấm để đảo dòng khi khung qua vị trí đứng. */
export class DongCoSim extends Sim {
  th = 0.5;
  om = 0;
  /** Chiều dòng điện, 1 hoặc −1. */
  dir = 1;
  B = 1;
  x = 0;
  v = 0;
  rx = 0;
  rv = 0;
  goal = 100;
  duel = 1;
  hearts = 3;
  combo = 0;
  count = 2;
  phase2 = 0;
  after = 0;
  lastErr = 0;
  lastT = 9;
  perfects = 0;
  coils = 1;
  steady = 1;
  private lastTick = 3;
  private missed = 0;

  protected init(): void {
    this.duel = 1;
    this.hearts = 3;
    this.combo = this.perfects = 0;
    this.B = this.coils = this.steady = 1;
    this.hud('hearts', '♥♥♥');
    this.newDuel();
  }

  get rival(): string { return RIVALS[(this.duel - 1) % RIVALS.length]; }

  private newDuel(): void {
    this.th = 0.5;
    this.om = 0;
    this.dir = 1;
    this.x = this.v = this.rx = this.rv = 0;
    this.goal = 90 + this.duel * 12;
    this.count = 2.4;
    this.lastTick = 3;
    this.after = 0;
    this.missed = 0;
    this.hud('duel', this.duel);
    this.hud('dist', `0/${this.goal} m`);
  }

  /** Góc lệch so với lúc khung đứng gần nhất, đơn vị độ, âm là bấm sớm. */
  get err(): number {
    const k = this.th / Math.PI;
    return (k - Math.round(k)) * 180;
  }
  /** Chiều dòng đúng lúc này để moment dương. */
  get want(): number { return Math.sin(this.th) >= 0 ? 1 : -1; }
  get torque(): number { return this.dir * Math.sin(this.th) * this.B; }

  private flip(): void {
    const e = this.err;
    this.dir *= -1;
    this.lastErr = e;
    this.lastT = 0;
    const ok = Math.abs(e);
    const good = this.dir === (e < 0 ? -this.want : this.want);
    if (ok < 16 * this.steady && good) {
      this.combo += 1;
      this.perfects += 1;
      this.om += 0.28;
      const pts = 10 + Math.min(20, this.combo) * 2;
      this.addScore(pts);
      if (this.combo < 4 || this.combo % 5 === 0) this.fx('float', 745, 304, { text: this.combo > 1 ? `Chuẩn x${this.combo}` : 'Chuẩn!', tone: 'gold', size: 28 });
      this.sfx('good', 0.9 + Math.min(1, this.combo * 0.04));
      this.fx('ring', 300, 390, { tone: 'gold', n: 110 });
    } else if (ok < 38 * this.steady && good) {
      this.addScore(4);
      this.combo = Math.max(0, this.combo - 2);
      this.fx('float', 745, 304, { text: e < 0 ? 'Hơi sớm' : 'Hơi muộn', tone: 'info', size: 22 });
      this.sfx('click');
    } else {
      this.combo = 0;
      this.om *= 0.8;
      this.fx('float', 745, 304, { text: e < 0 ? 'Sớm quá, bị hãm!' : 'Muộn quá, bị hãm!', tone: 'bad', size: 24 });
      this.sfx('error');
    }
    this.hud('combo', this.combo);
  }

  protected step(dt: number, input: Input): void {
    this.lastT += dt;
    if (this.count > 0) {
      this.count -= dt * 1.2;
      const n = Math.ceil(this.count);
      if (n !== this.lastTick) { this.lastTick = n; this.sfx(n > 0 ? 'tick' : 'power', n > 0 ? 1 : 1.3); }
      return;
    }
    if (this.after > 0) {
      this.after -= dt;
      this.x += this.v * dt;
      this.rx += this.rv * dt;
      this.om *= 0.985;
      this.th += this.om * dt;
      if (this.after <= 0) this.next();
      return;
    }
    if (input.btnPressed) this.flip();
    this.om += (this.torque * 7.5 - this.om * (0.42 + this.duel * 0.012) - Math.sign(this.om) * 0.25) * dt;
    this.om = clamp(this.om, -3, 15.5);
    this.th = this.th + this.om * dt;
    // Đứng yên đúng điểm chết thì đẩy nhẹ cho quay tiếp
    if (Math.abs(this.om) < 0.12 && Math.abs(Math.sin(this.th)) < 0.12) this.om += 0.8 * dt * 10;
    this.v += (Math.max(0, this.om) * 0.62 * this.coils - this.v) * Math.min(1, dt * 2.2);
    this.x += this.v * dt;
    const pace = 2.6 + this.duel * 0.56;
    this.rv += (pace * (1 + 0.14 * Math.sin(this.t * 0.9 + this.duel)) - this.rv) * Math.min(1, dt * 0.9);
    this.rx += this.rv * dt;
    this.tone(this.om > 0.5 ? 45 + this.om * 16 : 0, 0.07);
    this.hud('dist', `${Math.min(this.goal, Math.floor(this.x))}/${this.goal} m`);
    this.hud('spin', `${(Math.max(0, this.om) / TAU).toFixed(1).replace('.', ',')} vòng/s`);
    if (this.x >= this.goal || this.rx >= this.goal) this.finish(this.x >= this.rx);
  }

  private finish(win: boolean): void {
    this.after = 1.6;
    this.missed = win ? 0 : 1;
    this.tone(0, 0);
    if (win) {
      const lead = Math.round(this.x - this.rx);
      const pts = 200 + this.duel * 60 + lead * 5;
      this.addScore(pts);
      this.fx('float', 480, 170, { text: `Thắng ${this.rival}! +${pts}`, tone: 'gold', size: 40 });
      this.sfx('win');
      return;
    }
    this.hearts -= 1;
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.fx('float', 480, 170, { text: `${this.rival} về trước`, tone: 'bad', size: 38 });
    this.fx('shake', 0, 0, { n: 8 });
    this.sfx('over');
  }

  private next(): void {
    if (this.missed) {
      if (this.hearts <= 0) {
        this.end('Thua ba chặng', [`Thắng ${this.duel - 1} thuyền, đảo dòng chuẩn ${this.perfects} lần`, 'Mẹo: nhìn khung dây dựng đứng thì bấm, đừng bấm theo cảm giác'], this.duel > 6);
        return;
      }
      this.newDuel();
      return;
    }
    this.duel += 1;
    if (this.duel % 2 === 1) {
      const pool = [
        { icon: '🧲', title: 'Nam châm mạnh', desc: 'Từ trường B tăng, lực đẩy khung mạnh hơn 15%', run: () => { this.B *= 1.15; } },
        { icon: '🧵', title: 'Quấn thêm vòng dây', desc: 'Chân vịt khoẻ hơn, thuyền nhanh hơn 10%', run: () => { this.coils *= 1.1; } },
        { icon: '🎯', title: 'Cổ góp rộng', desc: 'Bấm lệch một chút vẫn tính là chuẩn', run: () => { this.steady = Math.min(1.6, this.steady * 1.18); } },
      ];
      this.ask(`Thắng ${this.duel - 1} thuyền`, `Đối thủ kế tiếp: ${this.rival}`, pool.map(({ icon, title, desc }) => ({ icon, title, desc })), (i) => { pool[i].run(); this.newDuel(); });
    } else this.newDuel();
  }

  debug(): Record<string, unknown> {
    return { duel: this.duel, hearts: this.hearts, om: +this.om.toFixed(1), x: Math.round(this.x), rx: Math.round(this.rx), combo: this.combo };
  }
}
