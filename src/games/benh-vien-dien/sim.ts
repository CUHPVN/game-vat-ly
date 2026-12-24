import { Sim } from '../../core/sim';
import type { Input } from '../../core/types';

export type Part = 'day' | 'tai' | 'congtac' | 'cauchi' | 'giac';
export interface Seg { part: Part; broken: boolean; loose: boolean }
export type Kind = 'quat' | 'den' | 'radio' | 'robot' | 'maysay';
export const X0 = 330;
export const X1 = 900;
export const BAT = { x: 262, y: 288 };
export interface Patient { kind: Kind; name: string; rows: Seg[][]; volts: number; hurt: string; cured: boolean; best: number }
export interface Probe { row: number; node: number; v: number }

const NAMES: Record<Kind, string> = { quat: 'Bác Quạt', den: 'Cô Đèn Ngủ', radio: 'Ông Đài', robot: 'Bé Robot', maysay: 'Chị Máy Sấy' };
export const PART_NAME: Record<Part, string> = { day: 'dây', tai: 'đèn', congtac: 'công tắc', cauchi: 'cầu chì', giac: 'giắc cắm' };

/** Tìm chỗ đứt bằng vôn kế: que đen kẹp ở cực âm, que đỏ chấm vào từng nút. */
export class BenhVienSim extends Sim {
  p!: Patient;
  time = 100;
  probe: Probe | null = null;
  log: Probe[] = [];
  wait = 0;
  cured = 0;
  streak = 0;
  probes = 0;
  shock = 0;
  hover = { row: -1, node: -1, seg: -1 };

  protected init(): void {
    this.time = 100;
    this.cured = this.streak = this.shock = this.wait = 0;
    this.hud('cured', 0);
    this.hud('streak', 'x1');
    this.next();
  }

  rowY(r: number): number {
    const n = this.p.rows.length;
    return n === 1 ? 270 : n === 2 ? 195 + r * 150 : 146 + r * 94;
  }
  nodeX(row: number, node: number): number {
    return X0 + ((X1 - X0) * node) / this.p.rows[row].length;
  }

  private next(): void {
    const lvl = this.cured;
    const nRows = lvl < 2 ? 1 : lvl < 5 ? 2 : 3;
    const len = Math.min(8, 5 + Math.floor(lvl / 3) + (nRows === 1 ? 1 : 0));
    const rows = Array.from({ length: nRows }, () => {
      const parts: Part[] = Array.from({ length: len }, () => 'day');
      const load = this.rng.int(1, len - 1);
      const extra: Part[] = ['congtac', 'cauchi', 'giac'];
      for (let i = 0; i < len; i++) if (i !== load && this.rng.next() < 0.5) parts[i] = extra[this.rng.int(0, 3)];
      parts[load] = 'tai';
      return parts.map((part): Seg => ({ part, broken: false, loose: false }));
    });
    const kinds: Kind[] = ['den', 'quat', 'radio', 'robot', 'maysay'];
    const kind = kinds[(lvl + this.rng.int(0, 2)) % 5];
    this.p = { kind, name: NAMES[kind], rows, volts: 12, hurt: '', cured: false, best: 1 };
    const roll = lvl === 0 ? 0 : this.rng.next();
    if (lvl >= 3 && roll < 0.14) {
      this.p.volts = 4;
      this.p.hurt = 'Người tôi yếu xìu, đèn nào cũng lờ mờ...';
    } else {
      const dead = lvl >= 4 && roll > 0.7 ? 2 : 1;
      for (let i = 0; i < dead; i++) {
        const row = rows[this.rng.int(0, nRows)];
        const s = row[this.rng.int(0, len)];
        s.broken = true;
        if (lvl >= 3 && dead === 1 && roll > 0.42 && roll < 0.62) s.loose = true;
      }
      const loose = rows.flat().some((s) => s.loose);
      this.p.hurt = loose ? 'Lúc được lúc không, chập chờn lắm!' : dead === 2 ? 'Tôi đau hai chỗ bác sĩ ơi!' : ['Tự nhiên tôi tắt ngóm!', 'Ai đó dẫm lên dây tôi rồi!', 'Bác sĩ cứu tôi với!'][this.rng.int(0, 3)];
    }
    this.p.best = Math.ceil(Math.log2(len)) * this.breaks() + (this.p.volts < 12 ? 1 : 0);
    this.probe = null;
    this.log = [];
    this.probes = 0;
  }

  breaks(): number { return this.p.rows.flat().filter((s) => s.broken).length; }
  /** Chỗ tiếp xúc lỏng: có lúc dính, có lúc hở. */
  open(s: Seg): boolean { return s.broken && (!s.loose || Math.sin(this.t * 3.4) > -0.25); }
  lit(row: number): boolean { return !this.p.rows[row].some((s) => this.open(s)); }

  /** Điện áp giữa nút và cực âm. Nhánh hở: trước chỗ đứt đủ U, sau chỗ đứt bằng 0. Nhánh kín: sụt hết ở tải. */
  volt(row: number, node: number): number {
    const segs = this.p.rows[row];
    const cut = segs.findIndex((s) => this.open(s));
    const drop = cut >= 0 ? cut : segs.findIndex((s) => s.part === 'tai');
    return node <= drop ? this.p.volts : 0;
  }

  private touch(row: number, node: number): void {
    const v = this.volt(row, node);
    this.probe = { row, node, v };
    this.log.push({ row, node, v });
    this.probes += 1;
    this.time -= 1.5;
    this.sfx('tick', v > 6 ? 1.6 : v > 1 ? 1.1 : 0.6);
    this.fx('float', this.nodeX(row, node), this.rowY(row) - 26, { text: `${v} V`, tone: v > 6 ? 'good' : v > 1 ? 'gold' : 'bad', size: 26 });
  }

  private heal(ok: boolean, x: number, y: number): void {
    if (!ok) {
      this.time -= 6;
      this.streak = 0;
      this.shock = 0.6;
      this.hud('streak', 'x1');
      this.fx('float', x, y - 28, { text: 'Á! Chỗ này lành mà! −6 giây', tone: 'bad', size: 26 });
      this.fx('burst', x, y, { tone: 'bad', n: 14 });
      this.fx('shake', 0, 0, { n: 10 });
      this.sfx('zap', 0.7);
      this.sfx('error');
      return;
    }
    this.sfx('good');
    this.fx('burst', x, y, { tone: 'gold', n: 22 });
    this.log = [];
    this.probe = null;
    if (this.breaks() > 0 || this.p.volts < 12) {
      this.fx('float', x, y - 28, { text: 'Được một chỗ, còn nữa!', tone: 'gold', size: 26 });
      return;
    }
    this.cured += 1;
    this.streak += 1;
    const sharp = this.probes <= this.p.best;
    const gain = 100 * Math.min(5, this.streak) + (sharp ? 100 : 0);
    const plus = Math.max(0.5, 12 - this.cured * 0.8) + (sharp ? Math.max(0, 3 - this.cured * 0.2) : 0);
    this.time = Math.min(120, this.time + plus);
    this.addScore(gain);
    this.p.cured = true;
    this.wait = 1.5;
    this.hud('cured', this.cured);
    this.hud('streak', `x${Math.min(5, this.streak)}`);
    this.fx('float', 600, 130, { text: `${sharp ? 'Chẩn đoán thần tốc! ' : 'Khỏi bệnh! '}+${gain}`, tone: 'good', size: 36 });
    this.fx('ring', BAT.x, BAT.y, { tone: 'good', n: 300 });
    this.sfx(sharp ? 'perfect' : 'win');
    this.sfx('power');
  }

  protected step(dt: number, input: Input): void {
    this.shock = Math.max(0, this.shock - dt);
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait <= 0) this.next();
      return;
    }
    this.time -= dt;
    this.hud('time', `${Math.max(0, Math.ceil(this.time))} s`);
    if (this.time <= 0) {
      this.end('Hết ca trực', [`Chữa khỏi ${this.cured} bệnh nhân`, 'Mẹo: đo ở giữa nhánh trước, mỗi lần bỏ được một nửa'], this.cured >= 8);
      return;
    }
    this.hover = { row: -1, node: -1, seg: -1 };
    const rows = this.p.rows;
    for (let r = 0; r < rows.length; r++) {
      if (Math.abs(input.y - this.rowY(r)) > 32) continue;
      const u = (X1 - X0) / rows[r].length;
      const k = (input.x - X0) / u;
      if (k < -0.3 || k > rows[r].length + 0.3) continue;
      const near = Math.round(k);
      if (Math.abs(k - near) < 0.25) this.hover = { row: r, node: near, seg: -1 };
      else this.hover = { row: r, node: -1, seg: Math.floor(k) };
    }
    if (!input.ptrPressed) return;
    const h = this.hover;
    if (h.node >= 0) this.touch(h.row, h.node);
    else if (h.seg >= 0) {
      const s = rows[h.row][h.seg];
      const ok = s.broken;
      s.broken = s.loose = false;
      this.heal(ok, this.nodeX(h.row, h.seg + 0.5), this.rowY(h.row));
    } else if (Math.abs(input.x - BAT.x) < 44 && Math.abs(input.y - BAT.y) < 80) {
      const ok = this.p.volts < 12;
      this.p.volts = 12;
      this.heal(ok, BAT.x, BAT.y);
    }
  }

  debug(): Record<string, unknown> {
    return { time: Math.round(this.time), cured: this.cured, rows: this.p.rows.length, breaks: this.breaks(), volts: this.p.volts, probes: this.probes };
  }
}
