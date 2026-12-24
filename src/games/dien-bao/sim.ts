import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export const MORSE: Record<string, string> = {
  E: '.', T: '-', A: '.-', I: '..', N: '-.', M: '--', S: '...', O: '---', R: '.-.', D: '-..', U: '..-', K: '-.-', G: '--.', W: '.--',
  H: '....', L: '.-..', C: '-.-.', V: '...-', P: '.--.', B: '-...',
};
/** Thứ tự học: chữ ngắn trước. */
export const ORDER = Object.keys(MORSE);
/** Giữ dưới mốc này là tích, từ mốc này trở lên là tè. */
export const LONG = 0.21;
const GAP = 0.5;
export const REEF = 232;
const LANES = [150, 224, 298, 372];
const WORDS = ['ET', 'AN', 'NAM', 'TIN', 'SOS', 'MAT', 'TAM', 'SAO', 'DEN', 'TOI', 'RONG', 'SEN', 'GIO', 'LAN', 'HAI', 'MUA', 'CAU', 'KET'];
export interface Ship { word: string; at: number; x: number; lane: number; v: number; col: number; away: number }

/** Điện Báo Viên: một phím, ngắn là tích, dài là tè. Đánh đúng tên tàu để tàu quay mũi khỏi đá ngầm. */
export class DienBaoSim extends Sim {
  ships: Ship[] = [];
  code = '';
  held = 0;
  quiet = 0;
  down = false;
  wave = 0;
  left = 0;
  next = 0;
  hearts = 4;
  combo = 0;
  sent = 0;
  slow = 1;
  horn = 0;
  know = 5;
  /** Đánh đúng mỗi chữ bao nhiêu lần. Đủ 3 lần thì gợi ý trên tàu tắt. */
  learnt: Record<string, number> = {};
  last = { text: '', ok: true, t: 0 };
  lock: Ship | null = null;

  protected init(): void {
    this.ships = [];
    this.code = '';
    this.held = this.quiet = this.wave = this.left = this.combo = this.sent = this.horn = 0;
    this.down = false;
    this.hearts = 4;
    this.slow = 1;
    this.know = 5;
    this.learnt = {};
    this.last = { text: '', ok: true, t: 0 };
    this.lock = null;
    this.fleet();
    this.show();
  }

  get mult(): number { return Math.min(5, 1 + Math.floor(this.combo / 5)); }
  hidden(ch: string): boolean { return (this.learnt[ch] ?? 0) >= 3; }

  private show(): void {
    this.hud('hearts', '♥'.repeat(Math.max(0, this.hearts)));
    this.hud('wave', this.wave);
    this.hud('sent', this.sent);
    this.hud('combo', `x${this.mult}`);
  }

  private fleet(): void {
    this.wave += 1;
    this.know = Math.min(ORDER.length, 3 + this.wave);
    this.left = 5 + this.wave;
    this.next = 1.2;
    this.show();
  }

  private name(): string {
    const pool = ORDER.slice(0, this.know);
    if (this.wave >= 3 && this.rng.next() < Math.min(0.55, 0.15 * (this.wave - 2))) {
      const ok = WORDS.filter((w) => [...w].every((c) => pool.includes(c)) && w.length <= 1 + Math.floor(this.wave / 2));
      if (ok.length) return ok[this.rng.int(0, ok.length)];
    }
    // Chữ mới học hiện nhiều hơn chữ đã thuộc
    const k = this.rng.next() < 0.45 ? this.rng.int(Math.max(0, pool.length - 3), pool.length) : this.rng.int(0, pool.length);
    return pool[k];
  }

  protected step(dt: number, input: Input): void {
    this.last.t = Math.max(0, this.last.t - dt);
    this.next -= dt;
    const busy = this.ships.filter((s) => !s.away);
    if (this.left > 0 && (this.next <= 0 || (!busy.length && this.next < 1.6)) && busy.length < LANES.length) this.spawn(busy);
    for (const s of this.ships) {
      if (s.away) { s.away += dt; s.x += 150 * dt; continue; }
      s.x -= s.v * dt;
      if (s.x > REEF) continue;
      s.away = 9;
      s.x = 9999;
      if (this.lock === s) this.lock = null;
      this.hearts -= 1;
      this.combo = 0;
      this.fx('boom', REEF, LANES[s.lane], { text: `Tàu ${s.word} đâm đá!`, tone: 'bad', n: 26, size: 90 });
      this.sfx('boom');
      this.show();
      if (this.hearts <= 0) { this.tone(0, 0); this.end('Biển tối đen', [`Cứu được ${this.sent} tàu, qua ${this.wave - 1} đợt`, `Thuộc ${ORDER.filter((c) => this.hidden(c)).length} chữ Morse`, 'Mẹo: tích thì gõ nhẹ, tè thì giữ dài gấp ba'], this.wave > 7); return; }
    }
    this.ships = this.ships.filter((s) => s.x < 1080);
    this.tap(dt, input);
    if (this.left <= 0 && this.ships.every((s) => s.away)) this.cleared();
  }

  private spawn(busy: Ship[]): void {
    const free = [0, 1, 2, 3].filter((l) => !busy.some((s) => s.lane === l));
    const lane = free[this.rng.int(0, free.length)];
    let word = this.name();
    for (let i = 0; i < 12 && busy.some((s) => s.word[0] === word[0]); i++) word = this.name();
    const slowWord = 1 / (1 + (word.length - 1) * 0.5);
    this.ships.push({ word, at: 0, x: 940, lane, v: (36 + this.wave * 4.6) * this.slow * slowWord, col: this.rng.int(0, 4), away: 0 });
    this.left -= 1;
    this.next = Math.max(1.4, 4.4 - this.wave * 0.32) + (word.length - 1) * 1.3;
  }

  /** Phím điện báo. Đóng mạch thì rơ le hút, còi kêu. Nhả thì ngắt. */
  private tap(dt: number, input: Input): void {
    if (input.btnDown && !this.down) { this.down = true; this.held = 0; }
    if (this.down) this.held += dt;
    if (this.down && !input.btnDown) {
      this.down = false;
      this.code += this.held >= LONG ? '-' : '.';
      this.quiet = 0;
      this.tone(0, 0);
      this.sfx('click', this.held >= LONG ? 0.7 : 1.5);
      const want = this.wants();
      const hit = want.some((w) => w === this.code);
      // Không còn chữ nào dài hơn mở đầu giống vậy thì chốt luôn, khỏi chờ
      if ((hit && !want.some((w) => w !== this.code && w.startsWith(this.code))) || !want.some((w) => w.startsWith(this.code))) this.commit();
      return;
    }
    if (this.down) { this.tone(620, 0.05); return; }
    if (!this.code) return;
    this.quiet += dt;
    if (this.quiet > GAP) this.commit();
  }

  /** Mã của các chữ đang cần đánh. Tàu đang đánh dở thì chỉ tính tàu đó. */
  wants(): string[] { return (this.lock ? [this.lock] : this.ships.filter((s) => !s.away)).map((s) => MORSE[s.word[s.at]]); }

  private commit(): void {
    const code = this.code;
    this.code = '';
    this.quiet = 0;
    const list = (this.lock ? [this.lock] : this.ships.filter((s) => !s.away)).filter((s) => MORSE[s.word[s.at]] === code).sort((a, b) => a.x - b.x);
    const letter = ORDER.find((c) => MORSE[c] === code) ?? '?';
    this.last = { text: letter, ok: list.length > 0, t: 1.1 };
    if (!list.length) {
      this.combo = 0;
      this.fx('float', 480, 446, { text: letter === '?' ? 'Mã này không có chữ' : `Đó là chữ ${letter}, chưa tàu nào cần`, tone: 'info', size: 22 });
      this.sfx('error');
      this.show();
      return;
    }
    const s = list[0];
    this.learnt[letter] = (this.learnt[letter] ?? 0) + 1;
    if (this.learnt[letter] === 3) this.fx('float', 480, 410, { text: `Thuộc chữ ${letter}! Từ giờ tàu ẩn mã`, tone: 'info', size: 22 });
    s.at += 1;
    if (s.at < s.word.length) { this.lock = s; s.x += 26; this.sfx('good', 0.9 + s.at * 0.12); this.fx('burst', s.x, LANES[s.lane], { tone: 'gold', n: 8 }); return; }
    this.lock = null;
    s.away = 0.01;
    this.combo += 1;
    this.sent += 1;
    const close = s.x < REEF + 150;
    const pts = (15 * s.word.length + (this.hidden(letter) ? 15 : 0) + (close ? 15 : 0)) * this.mult;
    this.addScore(pts);
    this.fx('float', s.x, LANES[s.lane] - 34, { text: `${close ? 'Phút chót! ' : ''}+${pts}`, tone: 'gold', size: 25 });
    this.fx('burst', s.x, LANES[s.lane], { tone: 'gold', n: 16 });
    this.sfx('perfect', 0.9 + this.mult * 0.06);
    if (this.horn) for (const o of this.ships) if (!o.away) o.x = Math.min(940, o.x + this.horn * 14);
    this.show();
  }

  private cleared(): void {
    this.addScore(this.wave * 30);
    this.sfx('win');
    const fresh = ORDER[Math.min(ORDER.length - 1, 3 + this.wave)];
    this.ask(`Yên đợt ${this.wave}`, `Đợt sau có thêm chữ ${fresh}: ${MORSE[fresh].replace(/\./g, '• ').replace(/-/g, '▬ ')}`, [
      { icon: '♥', title: 'Vá tàu', desc: 'Thêm một mạng', disabled: this.hearts >= 6 },
      { icon: '🌊', title: 'Biển lặng', desc: 'Tàu trôi chậm hơn 10%' },
      { icon: '📯', title: 'Còi vọng', desc: 'Mỗi tàu được cứu đẩy các tàu khác lùi ra một chút', disabled: this.horn >= 3 },
    ], (i) => {
      if (i === 0) this.hearts += 1;
      else if (i === 1) this.slow *= 0.9;
      else this.horn += 1;
      this.ships = [];
      this.fleet();
    });
  }

  debug(): Record<string, unknown> {
    return { wave: this.wave, hearts: this.hearts, sent: this.sent, combo: this.combo, learnt: ORDER.filter((c) => this.hidden(c)).length };
  }
}
export const laneY = (l: number): number => LANES[l];
