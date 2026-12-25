import { vn } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { type Card, CH, CW, FIRE, ZONES } from './sim';
import { type NodeKind, QUIT, relicAt, spot, type TowerSim } from './tower';
import { cardIcon, isNtc, K, ohms, RELIC, SPECIAL } from './tower-data';

const INK = '#1E2A25';
const CREAM = '#F7EFDC';
/** Vạch màu điện trở thật: hai vạch số và một vạch nhân. */
const BANDS: Record<number, string[]> = {
  2: ['#C8372D', '#1A1A1A', '#C9A227'], 3: ['#E67E22', '#1A1A1A', '#C9A227'], 4: ['#F2C530', '#1A1A1A', '#C9A227'],
  6: ['#2F6FDB', '#1A1A1A', '#C9A227'], 12: ['#7A4A21', '#C8372D', '#1A1A1A'], 24: ['#C8372D', '#F2C530', '#1A1A1A'], 0: ['#8E44AD', '#8E44AD', '#8E44AD'],
};

const ACTS = ['Xưởng cũ', 'Cống ngầm', 'Tầng mây'];
const NODES: Record<NodeKind, { mark: string; name: string; tint: string }> = {
  fight: { mark: '⚔', name: 'trận thường', tint: '#F7EFDC' }, elite: { mark: '☠', name: 'tinh anh', tint: '#FF9C8A' }, shop: { mark: '₫', name: 'chợ', tint: '#FFD255' }, rest: { mark: '♥', name: 'trạm nghỉ', tint: '#8FE3B4' },
  event: { mark: '?', name: 'chuyện lạ', tint: '#9CCBF2' }, chest: { mark: '▣', name: 'rương', tint: '#E8B46A' }, boss: { mark: '⚡', name: 'trùm', tint: '#FF7A66' },
};
/** Cắt câu dài thành hai dòng ở chỗ trống gần giữa. */
const two = (s: string, max: number): string[] => { if (s.length <= max) return [s]; const k = s.lastIndexOf(' ', max); return [s.slice(0, k), s.slice(k + 1)]; };

export class OhmView extends View<TowerSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#2E5A4B';
    c.fillRect(-20, -20, 1000, 580);
    c.fillStyle = '#2A5245';
    for (let y = 0; y < 560; y += 28) for (let x = (y / 28) % 2 ? 14 : 0; x < 970; x += 28) c.fillRect(x, y, 3, 3);
    if (!s.enemy) return;
    if (s.run && s.onMap) { this.map(); return; }
    if (s.plan && !s.enemy.name) return;
    this.drawEnemy();
    this.zones();
    this.player();
    for (const card of s.cards) if (s.drag?.id !== card.id) this.card(card);
    const held = s.cards.find((k) => k.id === s.drag?.id);
    if (held) this.card(held, 1.06);
    if (s.run) this.relics();
  }

  private relics(): void {
    const s = this.sim;
    const r = s.run;
    if (!r) return;
    r.relics.forEach((id, i) => {
      const p = relicAt(i, s.onMap);
      const q = RELIC.get(id);
      this.box(p.x - 16, p.y - 16, 32, 32, 9, q?.boss ? '#FFB199' : '#FFE28A', INK, 2);
      this.text(q?.icon ?? '?', p.x, p.y + 1, (q?.icon.length ?? 1) > 2 ? 12 : 15, INK, 'center', 800);
    });
    const tip = s.tip;
    if (!tip) return;
    const y = s.onMap ? 384 : Math.min(300, s.py + 26);
    this.box(24, y, 560, 46, 12, 'rgba(20,34,29,.96)', '#FFE28A', 2);
    this.text(tip.name, 40, y + 15, 17, '#FFE28A', 'left', 800);
    this.text(tip.desc, 40, y + 34, 16, CREAM, 'left', 600);
  }

  private map(): void {
    const s = this.sim;
    const r = s.run;
    if (!r) return;
    this.text(`Tầng ${r.act + 1}: ${ACTS[r.act]}`, 24, 82, 30, CREAM, 'left', 800);
    this.text(r.col < 0 ? 'Bấm vào một ô sáng để đi. Nhìn trước cả đường rồi hãy chọn' : 'Chọn ô kế tiếp', 24, 112, 18, '#CFE3D8', 'left', 600);
    this.box(664, 62, 272, 52, 14, CREAM);
    this.text(`Máu ${r.hp}/${r.maxHp}`, 680, 79, 18, INK, 'left', 800);
    this.bar(680, 94, 240, 11, r.hp / r.maxHp, r.hp < r.maxHp * 0.3 ? '#C8372D' : '#1E8A5B', '#D8CBAE');
    const ways = s.ways;
    r.map.forEach((col, i) => col.forEach((n, j) => {
      const a = spot(i, n.row);
      const here = i < r.path.length && r.path[i] === j;
      for (const k of n.to) {
        const b = spot(i + 1, r.map[i + 1][k].row);
        const gone = here && r.path[i + 1] === k;
        const now = i === r.col && here;
        this.c.setLineDash(gone || now ? [] : [6, 8]);
        this.line([a.x, a.y, b.x, b.y], gone ? '#FFD255' : now ? '#FFF6D8' : 'rgba(247,239,220,.28)', gone || now ? 5 : 3);
      }
    }));
    this.c.setLineDash([]);
    r.map.forEach((col, i) => col.forEach((n, j) => {
      const p = spot(i, n.row);
      const k = NODES[n.kind];
      const been = i < r.path.length && r.path[i] === j;
      const can = i === r.col + 1 && ways.includes(j);
      const big = (n.kind === 'boss' ? 34 : 23) + (can ? Math.sin(this.time * 5) * 2 : 0) + (can && s.hover === j ? 5 : 0);
      this.c.globalAlpha = i <= r.col && !been ? 0.35 : 1;
      if (can) this.disc(p.x, p.y, big + 8, 'rgba(255,226,138,.35)');
      this.disc(p.x, p.y, big, been ? '#4F8571' : can ? k.tint : '#3B6B5B', can ? INK : k.tint, 3);
      this.text(k.mark, p.x, p.y + 1, n.kind === 'boss' ? 34 : 23, can ? INK : k.tint, 'center', 800);
      this.text(k.name, p.x, p.y + (n.kind === 'boss' ? 50 : 37), 14, can ? '#FFF6D8' : '#A9C9BC', 'center', 700);
      this.c.globalAlpha = 1;
    }));
    // Bộ bài đang có
    const kinds = [...new Set(r.deck)].sort((a, b) => a - b);
    this.text(`Bộ bài ${r.deck.length} lá`, 24, 492, 17, '#CFE3D8', 'left', 700);
    let x = 24;
    for (const q of kinds) {
      const t = `${cardIcon(q)} ×${r.deck.filter((d) => d === q).length}`;
      const w = 18 + t.length * 8.6;
      if (x + w > QUIT.x - 10) break;
      this.box(x, 504, w, 26, 8, SPECIAL[q]?.tint ?? (isNtc(q) || q === 0 ? '#8E44AD' : CREAM), INK, 1.5);
      this.text(t, x + w / 2, 518, 15, q >= 100 || q === 0 ? '#fff' : INK, 'center', 800);
      x += w + 6;
    }
    this.box(QUIT.x, QUIT.y, QUIT.w, QUIT.h, 11, '#234A3D', '#7FAE9C', 2);
    this.text('Bỏ chuyến', QUIT.x + QUIT.w / 2, QUIT.y + QUIT.h / 2 + 1, 17, CREAM, 'center', 700);
    this.relics();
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
    if (s.charge > 0) this.text(`Tụ đang tích, đòn sau +${s.charge}`, d.x + 16, d.y - 14, 19, '#9CCBF2', 'left', 800, INK);
    if (s.exact) this.text(`Vừa khít ×${vn(s.exMul, s.exMul % 1 ? 1 : 0)}`, a.x + a.w / 2, a.y - 14, 22, '#FFE28A', 'center', 800, INK);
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
    if (card.r >= 100) { this.special(card); c.restore(); return; }
    this.box(-CW / 2, -CH / 2, CW, CH, 12, CREAM, card.r === 0 ? '#8E44AD' : INK, 2.5);
    this.text(card.r ? `${card.r}` : 'VR', 0, -38, 34, INK, 'center', 800);
    this.text(card.r ? 'ôm' : 'biến trở', 0, -15, 16, '#5A675F', 'center', 600);
    this.line([-CW / 2 + 6, 13, CW / 2 - 6, 13], '#8A8F8C', 4);
    this.box(-27, 0, 54, 26, 11, '#E3C592', INK, 2);
    (BANDS[card.r] ?? BANDS[12]).forEach((b, i) => this.box(-16 + i * 12, 1, 6, 24, 0, b));
    if (card.r === 0) this.line([-24, 32, 22, -6], '#8E44AD', 4);
    const amps = card.r ? s.u / card.r : 0;
    this.text(card.r ? `đánh ${vn(amps, amps % 1 ? 1 : 0)} A` : 'tự vừa khít', 0, 44, 16, '#A5470F', 'center', 800);
    if (card.stuck) this.ice();
    c.restore();
  }
  private ice(): void {
    this.box(-CW / 2, -CH / 2, CW, CH, 12, 'rgba(150,215,255,.62)', '#E9F8FF', 3);
    this.text('đóng băng', 0, 0, 16, '#0F3B57', 'center', 800);
  }
  /** Lá không phải điện trở thường: tụ, cuộn cảm, điôt, pin, đèn, nhiệt điện trở, lá cháy. */
  private special(card: Card): void {
    const s = this.sim;
    const ntc = isNtc(card.r);
    const q = SPECIAL[card.r];
    const tint = ntc ? '#B0412E' : q.tint;
    this.box(-CW / 2, -CH / 2, CW, CH, 12, CREAM, tint, 4);
    this.box(-CW / 2 + 2, -CH / 2 + 2, CW - 4, 28, 9, tint);
    this.text(ntc ? 'NTC' : q.short, 0, -46, 18, '#fff', 'center', 800);
    this.line([-CW / 2 + 8, -14, CW / 2 - 8, -14], '#8A8F8C', 3);
    if (ntc) { this.box(-20, -24, 40, 20, 8, '#E08A5E', INK, 2); this.line([-24, -4, 20, -26], INK, 2.5); }
    else if (q.short === 'TỤ') { this.box(-8, -26, 16, 24, 0, CREAM); this.line([-7, -27, -7, -1], tint, 5); this.line([7, -27, 7, -1], tint, 5); }
    else if (q.short === 'CUỘN') for (let i = -2; i < 3; i++) { this.c.beginPath(); this.c.arc(i * 10, -14, 7, Math.PI, 0); this.c.strokeStyle = tint; this.c.lineWidth = 4; this.c.stroke(); }
    else if (q.short === 'ĐIÔT') { this.poly([-12, -26, -12, -2, 9, -14], tint); this.line([11, -27, 11, -1], tint, 4); }
    else if (q.short === 'PIN') { this.box(-6, -28, 12, 28, 0, CREAM); this.line([-6, -28, -6, 0], tint, 3); this.line([6, -21, 6, -7], tint, 6); }
    else if (q.short === 'LED') { this.disc(0, -14, 12, '#FF8A7A', tint, 3); for (const a of [-2.2, -1.6, -1]) this.line([Math.cos(a) * 15, -14 + Math.sin(a) * 15, Math.cos(a) * 21, -14 + Math.sin(a) * 21], tint, 2.5); }
    else this.line([-20, -4, -6, -22, 4, -6, 18, -24], tint, 5);
    const o = ohms(card.r);
    const amps = card.r === K.cuon ? s.ampOf(card.r) : ntc ? s.u / o : 0;
    const l = ntc ? [`đánh ${vn(amps, amps % 1 ? 1 : 0)} A`, `đỡ ${o} Ω`] : q.tag;
    this.text(amps && !ntc ? `đánh ${vn(amps, 0)} A` : l[0], 0, 20, 15, '#A5470F', 'center', 800);
    this.text(l[1], 0, 43, 15, '#24435A', 'center', 800);
    if (card.stuck) this.ice();
  }

  private drawEnemy(): void {
    const s = this.sim;
    const c = this.c;
    const e = s.enemy;
    const boss = s.run ? s.kind === 'boss' : s.fight === 5;
    const rows = s.run ? two(e.note, 34) : [e.note];
    const low = rows.length > 1 ? 16 : 0;
    this.text(e.name, 24, 78, 30, CREAM, 'left', 800);
    rows.forEach((t, i) => this.text(t, 24, 106 + i * 19 - low / 4, low ? 17 : 19, '#CFE3D8', 'left', 600));
    this.bar(24, 126 + low / 2, 300, 20, e.hp / e.max, '#E5484D', '#1D3B31');
    this.text(`${e.hp} / ${e.max}`, 174, 137 + low / 2, 17, '#fff', 'center', 800);
    // Ý định đánh lượt này
    const big = s.run ? s.incoming >= Math.max(8, s.hp * 0.3) || s.enemyVolts > Math.min(...e.volts) * 1.8 : s.enemyVolts > 60;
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
    if (e.art) this.beast(e.art); else [this.spark, this.mouse, this.turtle, this.owl, this.ghost, this.thunder][s.fight]?.call(this);
    c.restore();
    c.globalAlpha = 1;
  }

  private eyes(dx: number, y: number, r: number): void {
    for (const k of [-1, 1]) {
      this.disc(k * dx, y, r, '#fff', INK, 2.5);
      this.disc(k * dx, y + 2, r * 0.45, INK);
    }
  }
  private smile(y: number, w = 8): void { this.line([-w, y, 0, y + 4, w, y], INK, 3); }
  private bolt(x: number, y: number, k = 1): void { this.poly([x, y, x + 12 * k, y, x + 5 * k, y + 14 * k, x + 14 * k, y + 14 * k, x - 6 * k, y + 36 * k, x, y + 18 * k, x - 8 * k, y + 18 * k], '#FFD255', INK, 2); }
  /** Quái của chế độ leo tháp. */
  private beast(art: string): void {
    const T = this.time;
    const c = this.c;
    switch (art) {
      case 'spark': this.spark(); break;
      case 'mouse': this.mouse(); break;
      case 'turtle': this.turtle(); break;
      case 'owl': this.owl(); break;
      case 'ghost': this.ghost(); break;
      case 'thunder': this.thunder(); break;
      case 'fly': {
        const g = 0.5 + 0.5 * Math.sin(T * 7);
        this.disc(0, 26, 40, `rgba(255,226,90,${0.15 + g * 0.3})`);
        for (const k of [-1, 1]) { c.save(); c.rotate(k * (0.5 + Math.sin(T * 30) * 0.15)); this.disc(k * 34, -16, 24, 'rgba(210,235,255,.75)', INK, 2.5); c.restore(); }
        this.disc(0, 26, 24, g > 0.5 ? '#FFE25A' : '#C9B34A', INK, 3); this.disc(0, -10, 26, '#5B4A3A', INK, 3); this.eyes(10, -14, 8); this.smile(2, 6); break;
      }
      case 'hedge': {
        const p: number[] = []; for (let i = 0; i <= 22; i++) { const a = Math.PI + (i / 22) * Math.PI; const r = i % 2 ? 44 : 64; p.push(Math.cos(a) * r, 24 + Math.sin(a) * r); }
        this.poly([...p, 50, 40, -50, 40], '#6B4F3C', INK, 3); this.disc(0, 26, 28, '#E8C9A4', INK, 3); this.eyes(11, 18, 7); this.disc(0, 30, 6, INK); this.smile(38, 6); break;
      }
      case 'crab': {
        for (const k of [-1, 1]) { this.line([k * 34, 10, k * 58, -12], '#C8502E', 9); this.disc(k * 64, -26, 18, '#E8663C', INK, 3); this.poly([k * 64, -26, k * 56, -50, k * 74, -48], '#2E5A4B'); for (const y of [22, 34]) this.line([k * 34, y, k * 58, y + 14], '#C8502E', 6); }
        c.beginPath(); c.ellipse(0, 18, 48, 32, 0, 0, TAU); c.fillStyle = '#E8663C'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        for (const k of [-1, 1]) this.line([k * 14, -8, k * 16, -24], INK, 4); this.eyes(16, -28, 9); this.smile(24, 12); break;
      }
      case 'trafo': {
        const j = Math.sin(T * 40) * 1.5;
        this.box(-46 + j, -34, 92, 84, 8, '#8FA3A8', INK, 3.5); for (let i = 0; i < 5; i++) this.line([-34 + i * 17 + j, 22, -34 + i * 17 + j, 44], INK, 3);
        for (const x of [-28, 0, 28]) { this.box(x - 6 + j, -58, 12, 26, 4, '#D9E2E4', INK, 2.5); this.disc(x + j, -60, 6, '#FFD255', INK, 2); }
        this.eyes(18, -8, 11); this.line([-30, -26, -8, -18], INK, 5); this.line([30, -26, 8, -18], INK, 5); this.line([-14, 14, 14, 14], INK, 4); break;
      }
      case 'jelly': {
        for (let i = -3; i <= 3; i++) this.line([i * 13, 10, i * 13 + Math.sin(T * 4 + i) * 8, 34, i * 13 + Math.sin(T * 4 + i + 1) * 10, 62], i % 2 ? '#F2A6D8' : '#C77BE0', 5);
        c.beginPath(); c.arc(0, 8, 50, Math.PI, 0); c.closePath(); c.fillStyle = 'rgba(214,140,236,.92)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        this.eyes(16, -10, 10); this.disc(0, -30, 6, '#fff'); break;
      }
      case 'bat': {
        const f = Math.sin(T * 8) * 14;
        for (const k of [-1, 1]) this.poly([k * 20, 0, k * 60, -34 + f, k * 96, -4 + f, k * 74, 4 + f, k * 60, 22 + f, k * 44, 10, k * 24, 26], '#4B3B63', INK, 3);
        this.disc(0, 6, 32, '#6D5A86', INK, 3); for (const k of [-1, 1]) this.poly([k * 8, -20, k * 28, -16, k * 24, -46], '#6D5A86', INK, 3); this.eyes(12, 0, 9); for (const k of [-1, 1]) this.poly([k * 4, 18, k * 11, 18, k * 7, 28], '#fff', INK, 1.5); break;
      }
      case 'lizard': {
        this.line([30, 34, 62, 40, 78, 20 + Math.sin(T * 3) * 6, 66, 6], '#6FC7E8', 11); this.box(-44, 6, 88, 38, 19, '#8FDDF5', INK, 3); for (const x of [-26, 24]) this.box(x, 38, 14, 16, 5, '#6FC7E8', INK, 2.5);
        this.disc(-26, -8, 30, '#8FDDF5', INK, 3); for (let i = 0; i < 4; i++) this.poly([-12 + i * 15, 8, -2 + i * 15, 8, -7 + i * 15, -12], '#E9F8FF', INK, 2);
        c.save(); c.translate(-26, 0); this.eyes(12, -14, 9); this.smile(4, 9); c.restore(); break;
      }
      case 'monkey': {
        for (const k of [-1, 1]) this.disc(k * 42, -6, 16, '#E2B58A', INK, 3);
        this.disc(0, 0, 42, '#8A5A34', INK, 3); this.disc(0, 10, 30, '#E2B58A'); this.eyes(13, -6, 10); this.disc(0, 12, 4, INK); this.line([-14, 22, 0, 30, 14, 22], INK, 3.5);
        this.box(50, 22, 12, 34, 3, '#D9E2E4', INK, 2.5); this.line([56, 28, 56 + Math.sin(T * 6) * 16, 6], '#C8372D', 6); break;
      }
      case 'mirror': {
        c.beginPath(); c.ellipse(0, 0, 44, 58, 0, 0, TAU); c.fillStyle = '#E8B46A'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        c.beginPath(); c.ellipse(0, 0, 34, 48, 0, 0, TAU); c.fillStyle = '#BFE6F5'; c.fill(); c.stroke(); this.line([-18, 16, 8, -30], 'rgba(255,255,255,.9)', 6); this.line([-4, 22, 18, -16], 'rgba(255,255,255,.7)', 4); this.eyes(13, -4, 9); this.line([-9, 20, 9, 20], INK, 3.5); break;
      }
      case 'shroom': {
        for (let i = 0; i < 4; i++) this.disc(Math.sin(T * 0.9 + i * 2) * 60, -50 - ((T * 16 + i * 20) % 40), 4, 'rgba(60,50,45,.6)');
        this.box(-22, 0, 44, 50, 16, '#E9DCC2', INK, 3); c.beginPath(); c.arc(0, 4, 56, Math.PI, 0); c.closePath(); c.fillStyle = '#5A4A44'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); for (const [x, y, r] of [[-28, -16, 9], [4, -34, 11], [32, -12, 8]]) this.disc(x, y, r, '#FF8A4D'); this.eyes(9, 18, 7); this.smile(32, 6); break;
      }
      case 'eel': {
        const p: number[] = []; for (let i = 0; i <= 14; i++) p.push(-90 + i * 12, 24 + Math.sin(i * 0.75 + T * 4) * 20);
        this.line(p, INK, 34); this.line(p, '#3E8E7E', 28); this.line(p, '#FFE25A', 5); this.disc(84, 14 + Math.sin(14 * 0.75 + T * 4) * 14, 30, '#3E8E7E', INK, 3); c.save(); c.translate(86, 12 + Math.sin(14 * 0.75 + T * 4) * 14); this.eyes(11, -6, 9); this.line([-12, 12, 14, 12], INK, 4); c.restore(); this.bolt(-40, -50); this.bolt(20, -56, 0.8); break;
      }
      case 'ray': {
        const f = Math.sin(T * 3) * 12; this.line([0, 40, 6, 70, -4, 92], '#4A6FA5', 7); this.poly([0, -44, 44, -12, 104, 4 + f, 50, 26, 0, 46, -50, 26, -104, 4 + f, -44, -12], '#5E86C1', INK, 3.5); this.eyes(18, -10, 10); this.smile(14, 14); this.bolt(-66, -46 + f, 0.8); this.bolt(58, -46 + f, 0.8); break;
      }
      case 'bull': {
        for (const k of [-1, 1]) this.line([k * 30, -26, k * 62, -34, k * 66, -58], '#F0E6D0', 12);
        this.disc(0, 0, 46, '#7A3B2E', INK, 3); this.box(-26, 10, 52, 32, 14, '#D99A85', INK, 3); for (const k of [-1, 1]) this.disc(k * 11, 26, 5, INK); this.eyes(18, -12, 10); this.line([-32, -28, -10, -20], INK, 6); this.line([32, -28, 10, -20], INK, 6); for (const k of [-1, 1]) this.disc(k * (20 + ((T * 30) % 24)), 40, 6, 'rgba(255,255,255,.5)'); break;
      }
      case 'robot': {
        this.box(-40, -36, 80, 58, 10, '#C9543A', INK, 3.5); this.box(-30, 26, 60, 30, 8, '#A23F2A', INK, 3); this.line([0, -36, 0, -54], INK, 4); this.disc(0, -58, 7, Math.sin(T * 9) > 0 ? '#FFE25A' : '#8C5A12', INK, 2.5); this.box(-28, -24, 56, 22, 6, '#2B1A16', INK, 2); for (const k of [-1, 1]) this.disc(k * 14, -13, 7, '#FFB03B'); for (let i = 0; i < 4; i++) this.line([-18 + i * 12, 6, -18 + i * 12, 14], INK, 4); break;
      }
      case 'phoenix': {
        const f = Math.sin(T * 7) * 12; for (const k of [-1, 1]) this.poly([k * 16, 4, k * 70, -46 + f, k * 88, -14 + f, k * 66, 2 + f, k * 70, 20 + f, k * 26, 28], '#FF8A3D', INK, 3); for (const x of [-14, 0, 14]) this.poly([x - 8, 30, x + 8, 30, x + Math.sin(T * 5 + x) * 6, 74], '#FFD255', INK, 2); this.disc(0, 8, 32, '#FF6A3D', INK, 3); this.poly([-8, -20, 8, -20, 0, -52 + f * 0.4], '#FFD255', INK, 2.5); this.eyes(12, 2, 9); this.poly([-7, 14, 7, 14, 0, 26], '#FFE28A', INK, 2); break;
      }
      case 'tiger': {
        for (const k of [-1, 1]) this.disc(k * 34, -34, 16, '#F0A23C', INK, 3); this.disc(0, 0, 48, '#F0A23C', INK, 3); for (const k of [-1, 1]) for (const y of [-14, 0, 14]) this.line([k * 46, y, k * 30, y + 2], INK, 5); this.line([-10, -44, 0, -30, 10, -44], INK, 5); this.disc(0, 18, 20, '#FFF1D6'); this.eyes(18, -8, 11); this.disc(0, 8, 6, INK); for (const k of [-1, 1]) this.poly([k * 5, 24, k * 13, 24, k * 9, 38], '#fff', INK, 1.5); this.bolt(-6, -84, 0.8); break;
      }
      default: {
        const p: number[] = []; for (let i = 0; i <= 12; i++) p.push(-96 + i * 11, 36 + Math.sin(i * 0.8 + T * 3) * 18);
        this.line(p, INK, 32); this.line(p, '#C8372D', 26); for (let i = 1; i < 12; i += 2) this.poly([-102 + i * 11, 26 + Math.sin(i * 0.8 + T * 3) * 18, -90 + i * 11, 26 + Math.sin(i * 0.8 + T * 3) * 18, -96 + i * 11, 6 + Math.sin(i * 0.8 + T * 3) * 18], '#FFD255', INK, 1.5);
        this.disc(44, -8, 38, '#D9483B', INK, 3); for (const k of [-1, 1]) this.line([44 + k * 18, -38, 44 + k * 30, -66], '#FFD255', 8); c.save(); c.translate(44, -8); this.eyes(15, -8, 11); this.line([-28, -26, -8, -18], INK, 5); this.line([28, -26, 8, -18], INK, 5); this.box(-20, 12, 40, 12, 5, INK); c.restore(); break;
      }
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
