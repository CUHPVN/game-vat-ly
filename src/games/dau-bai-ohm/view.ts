import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type Card, CH, CW, FIRE, type OhmSim, U, ZONES } from './sim';

const INK = '#1E2A25';
const CREAM = '#F7EFDC';
/** Vạch màu điện trở thật: hai vạch số và một vạch nhân. */
const BANDS: Record<number, string[]> = {
  2: ['#C8372D', '#1A1A1A', '#C9A227'], 3: ['#E67E22', '#1A1A1A', '#C9A227'], 4: ['#F2C530', '#1A1A1A', '#C9A227'],
  6: ['#2F6FDB', '#1A1A1A', '#C9A227'], 12: ['#7A4A21', '#C8372D', '#1A1A1A'], 24: ['#C8372D', '#F2C530', '#1A1A1A'], 0: ['#8E44AD', '#8E44AD', '#8E44AD'],
};

export class OhmView extends View<OhmSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#2E5A4B';
    c.fillRect(-20, -20, 1000, 580);
    c.fillStyle = '#2A5245';
    for (let y = 0; y < 560; y += 28) for (let x = (y / 28) % 2 ? 14 : 0; x < 970; x += 28) c.fillRect(x, y, 3, 3);
    if (!s.enemy) return;
    this.drawEnemy();
    this.zones();
    this.player();
    for (const card of s.cards) if (s.drag?.id !== card.id) this.card(card);
    const held = s.cards.find((k) => k.id === s.drag?.id);
    if (held) this.card(held, 1.06);
  }

  private zones(): void {
    const s = this.sim;
    const a = ZONES.atk;
    const d = ZONES.def;
    const over = s.blown;
    this.box(a.x, a.y, a.w, a.h, 16, over ? '#6B2B27' : s.exact ? '#7A6322' : '#234A3D', over ? '#FF6B5E' : s.exact ? '#FFD255' : '#4F8571', 3);
    this.box(d.x, d.y, d.w, d.h, 16, '#24435A', '#5C8FB3', 3);
    // Đường dây: song song có hai thanh ray, nối tiếp là một dây xuyên suốt
    this.line([a.x + 14, a.y + 32, a.x + a.w - 14, a.y + 32], '#C98A3A', 4);
    this.line([a.x + 14, a.y + a.h - 8, a.x + a.w - 14, a.y + a.h - 8], '#C98A3A', 4);
    this.line([d.x + 14, d.y + 82, d.x + d.w - 14, d.y + 82], '#C98A3A', 4);
    this.text('Song song: đánh', a.x + 16, a.y + 17, 19, CREAM, 'left', 800);
    this.text('Nối tiếp: đỡ', d.x + 16, d.y + 17, 19, CREAM, 'left', 800);
    const amps = s.amps;
    const label = amps === 0 ? 'thả bài vào đây' : over ? `${vn(amps, amps % 1 ? 1 : 0)} A > ${s.fuse} A, nổ cầu chì!` : `${vn(amps, amps % 1 ? 1 : 0)}/${s.fuse} A  →  sát thương ${s.damage}`;
    this.text(label, a.x + a.w - 16, a.y + 17, 19, over ? '#FFB3AB' : s.exact ? '#FFE28A' : CREAM, 'right', 700);
    this.text(`${s.body} + ${s.shield} Ω  →  mất ${s.incoming} máu`, d.x + d.w - 16, d.y + 17, 19, CREAM, 'right', 700);
    if (s.exact) this.text('Vừa khít ×1,5', a.x + a.w / 2, a.y - 14, 22, '#FFE28A', 'center', 800, INK);
    const ready = s.busy <= 0;
    this.box(FIRE.x, FIRE.y + 4, FIRE.w, FIRE.h, 18, '#8C5A12');
    this.box(FIRE.x, FIRE.y - (ready ? 3 : -2), FIRE.w, FIRE.h, 18, ready ? '#F5B83D' : '#A98E55');
    this.text('Đóng mạch', FIRE.x + FIRE.w / 2, FIRE.y + 36, 27, INK, 'center', 800);
    this.text('phím Space', FIRE.x + FIRE.w / 2, FIRE.y + 66, 17, INK, 'center', 600);
  }

  private player(): void {
    const s = this.sim;
    this.box(24, 410, 168, 104, 18, CREAM);
    this.text('Máu của bạn', 40, 432, 18, INK, 'left', 700);
    this.text(`${s.hp}`, 40, 466, 38, s.hp < 12 ? '#C8372D' : '#1E8A5B', 'left', 800);
    this.text(`/ ${s.maxHp}`, 92, 471, 19, INK, 'left', 600);
    this.bar(40, 490, 136, 12, s.hp / s.maxHp, s.hp < 12 ? '#C8372D' : '#1E8A5B', '#D8CBAE');
  }

  private card(card: Card, boost = 1): void {
    const c = this.c;
    const s = this.sim;
    const k = s.target(card).k * boost;
    c.save();
    c.translate(card.x, card.y);
    c.scale(k, k);
    this.box(-CW / 2, -CH / 2 + 4, CW, CH, 12, 'rgba(0,0,0,.3)');
    this.box(-CW / 2, -CH / 2, CW, CH, 12, CREAM, card.r === 0 ? '#8E44AD' : INK, 2.5);
    this.text(card.r ? `${card.r}` : 'VR', 0, -38, 34, INK, 'center', 800);
    this.text(card.r ? 'ôm' : 'biến trở', 0, -15, 16, '#5A675F', 'center', 600);
    this.line([-CW / 2 + 6, 13, CW / 2 - 6, 13], '#8A8F8C', 4);
    this.box(-27, 0, 54, 26, 11, '#E3C592', INK, 2);
    BANDS[card.r].forEach((b, i) => this.box(-16 + i * 12, 1, 6, 24, 0, b));
    if (card.r === 0) this.line([-24, 32, 22, -6], '#8E44AD', 4);
    const amps = card.r ? U / card.r : 0;
    this.text(card.r ? `đánh ${vn(amps, amps % 1 ? 1 : 0)} A` : 'tự vừa khít', 0, 44, 16, '#A5470F', 'center', 800);
    c.restore();
  }

  private drawEnemy(): void {
    const s = this.sim;
    const c = this.c;
    const e = s.enemy;
    const boss = s.fight === 5;
    this.text(e.name, 24, 78, 30, CREAM, 'left', 800);
    this.text(e.note, 24, 106, 19, '#CFE3D8', 'left', 600);
    this.bar(24, 126, 300, 20, e.hp / e.max, '#E5484D', '#1D3B31');
    this.text(`${e.hp} / ${e.max}`, 174, 137, 17, '#fff', 'center', 800);
    // Ý định đánh lượt này
    const big = s.enemyVolts > 60;
    this.box(664, 62, 272, 84, 16, big ? '#8C2A25' : '#1D3B31');
    this.text('Sắp phóng điện', 682, 84, 18, '#CFE3D8', 'left', 600);
    this.text(`${s.enemyVolts} V`, 682, 118, 36, big ? '#FFD255' : '#fff', 'left', 800);
    this.text(`I = ${s.enemyVolts} : ${s.body + s.shield} Ω`, 918, 120, 20, '#fff', 'right', 700);
    c.save();
    c.translate(480, 136 + Math.sin(this.time * 2.4) * 5 + s.lunge * 60);
    c.rotate(s.hurt > 0 ? Math.sin(s.hurt * 26) * 0.12 : 0);
    const dead = e.hp <= 0 ? Math.max(0, s.busy) : 1;
    c.scale(dead * (boss ? 1.15 : 1), dead * (boss ? 1.15 : 1));
    c.globalAlpha = dead;
    [this.spark, this.mouse, this.turtle, this.owl, this.ghost, this.thunder][s.fight]?.call(this);
    c.restore();
    c.globalAlpha = 1;
  }

  private eyes(dx: number, y: number, r: number): void {
    for (const k of [-1, 1]) {
      this.disc(k * dx, y, r, '#fff', INK, 2.5);
      this.disc(k * dx, y + 2, r * 0.45, INK);
    }
  }
  private spark(): void {
    const p: number[] = [];
    for (let i = 0; i < 20; i++) {
      const r = i % 2 ? 34 : 56 + Math.sin(this.time * 12 + i) * 5;
      p.push(Math.cos((i / 20) * TAU) * r, Math.sin((i / 20) * TAU) * r);
    }
    this.poly(p, '#FFD255');
    this.disc(0, 0, 32, '#FFF1B8');
    this.eyes(12, -4, 8);
    this.line([-8, 14, 0, 18, 8, 14], INK, 3);
  }
  private mouse(): void {
    this.disc(-36, -34, 22, '#B8A6A0', INK, 3);
    this.disc(36, -34, 22, '#B8A6A0', INK, 3);
    this.disc(0, 0, 46, '#CDBDB6', INK, 3);
    this.eyes(17, -8, 9);
    this.disc(0, 12, 7, '#E77C8E', INK, 2);
    this.box(-8, 20, 16, 14, 2, '#fff', INK, 2);
    this.line([-60, 34, -30, 30, 0, 36 + Math.sin(this.time * 20) * 2, 30, 30, 60, 36], '#E67E22', 6);
  }
  private turtle(): void {
    this.disc(0, 42, 22, '#9CCB86', INK, 3);
    this.c.beginPath();
    this.c.arc(0, 20, 60, Math.PI, 0);
    this.c.closePath();
    this.c.fillStyle = '#4C8B5B';
    this.c.fill();
    this.c.strokeStyle = INK;
    this.c.lineWidth = 3;
    this.c.stroke();
    for (const x of [-34, 0, 34]) this.disc(x, -4 - (x === 0 ? 12 : 0), 11, '#78B37A', INK, 2);
    this.c.save();
    this.c.translate(0, 40);
    this.eyes(9, 0, 6);
    this.c.restore();
  }
  private owl(): void {
    const f = Math.sin(this.time * 6) * 10;
    this.poly([-30, 0, -84, -20 + f, -34, 34], '#6D5A86');
    this.poly([30, 0, 84, -20 + f, 34, 34], '#6D5A86');
    this.disc(0, 6, 46, '#8B75A8', INK, 3);
    this.poly([-38, -20, -32, -52, -12, -34], '#8B75A8');
    this.poly([38, -20, 32, -52, 12, -34], '#8B75A8');
    this.eyes(18, -6, 15);
    this.poly([-7, 10, 7, 10, 0, 24], '#F5B83D');
  }
  private ghost(): void {
    const c = this.c;
    c.beginPath();
    c.arc(0, -8, 44, Math.PI, 0);
    for (let i = 0; i <= 6; i++) c.lineTo(44 - i * 14.6, 48 + (i % 2 ? -12 : 0) + Math.sin(this.time * 5 + i) * 3);
    c.closePath();
    c.fillStyle = 'rgba(220,240,255,.88)';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.stroke();
    this.eyes(15, -10, 10);
    this.disc(0, 14, 7, INK);
  }
  private thunder(): void {
    for (const [x, y, r] of [[-44, 4, 28], [44, 4, 28], [-20, -20, 32], [22, -20, 32], [0, 8, 38]]) this.disc(x, y, r, '#5B6785');
    this.eyes(20, -10, 12);
    this.line([-34, -32, -10, -24], INK, 6);
    this.line([34, -32, 10, -24], INK, 6);
    this.box(-16, 10, 32, 10, 5, INK);
    const y = Math.sin(this.time * 9) * 4;
    this.poly([-6, 34, 16, 34, 4, 54 + y, 18, 54 + y, -14, 88 + y, -2, 62 + y, -16, 62 + y], '#FFD255');
  }
}
