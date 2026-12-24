import { clamp } from '../../core/types';
import { TAU, View } from '../../shell/view';
import { BAG, BAR_Y, BTN_X, type HaiQuanSim, type IK, ITEMS, OK_X, type Ray, RAYS } from './sim';

const INK = '#1E2A3A';
const HUE = ['#D9573F', '#2F8F8A', '#E0A02F', '#7A5BC7', '#3F78C9'];
const RC: Record<Ray, string> = { thuong: '#FFF3C4', ngoai: '#FF7A4D', tim: '#9A5BFF', x: '#7FD6FF' };

export class HaiQuanView extends View<HaiQuanSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    c.fillStyle = '#C6D2DA';
    c.fillRect(-20, -20, 1000, 580);
    for (let i = 0; i < 7; i++) this.box(i * 160 - 30, 58, 130, 70, 8, '#E9F1F5', '#A9BAC6', 4);
    this.box(-20, 352, 1000, 52, 0, '#4B5A6B', INK, 4);
    const off = (s.bag.x + (s.bag.out ? s.bag.out ** 2 * 900 : 0)) % 60;
    for (let i = -1; i < 18; i++) this.line([i * 60 + off, 356, i * 60 + off + 16, 400], '#3A4756', 5);
    c.save();
    c.translate(s.bag.x + (s.bag.out ? s.bag.out ** 2 * 900 : 0), 0);
    this.bag();
    c.restore();
    this.panel();
  }

  private bag(): void {
    const s = this.sim;
    const c = this.c;
    const b = s.bag;
    const col = HUE[b.hue];
    const x = BAG.x - BAG.w / 2;
    const y = BAG.y - BAG.h / 2;
    this.box(BAG.x - 60, y - 24, 120, 40, 14, '#5A4A3A', INK, 5);
    this.box(BAG.x - 42, y - 10, 84, 30, 8, '#C6D2DA', INK, 4);
    this.shell(col);
    for (const q of b.stamps) this.stamp(q.x, q.y, q.hue, false, q.fake, q.got);
    if (b.out || Math.abs(b.x) > 30) return;
    // Kính soi: vẽ lại bên trong theo loại tia
    if (s.ray !== 'thuong') {
      c.save();
      c.beginPath();
      c.arc(s.mx, s.my, s.lens, 0, TAU);
      c.clip();
      c.save();
      c.beginPath();
      c.roundRect(x, y, BAG.w, BAG.h, 30);
      c.clip();
      if (s.ray === 'ngoai') {
        this.box(x, y, BAG.w, BAG.h, 0, '#1B2A6B');
        for (const q of b.things) if (!q.got) {
          if (ITEMS[q.k].warm) { this.disc(q.x, q.y, 50 + Math.sin(this.time * 5) * 3, '#7A2A8A'); this.disc(q.x, q.y, 38, '#E8503A'); this.item(q.k, q.x, q.y, '#FFD84D', '#FFF6C0'); } else { c.globalAlpha = 0.25; this.item(q.k, q.x, q.y, '#2C4296', '#2C4296'); c.globalAlpha = 1; }
        }
      } else if (s.ray === 'x') {
        this.box(x, y, BAG.w, BAG.h, 0, '#0E2A3A');
        for (const q of b.things) if (!q.got) {
          const m = ITEMS[q.k].metal;
          c.globalAlpha = m ? 1 : 0.62;
          this.item(q.k, q.x, q.y, m ? '#F4FCFF' : '#3F8FB0', m ? '#fff' : '#7FC6E0');
          c.globalAlpha = 1;
        }
      } else {
        this.box(x, y, BAG.w, BAG.h, 0, '#2A1550');
        for (const q of b.stamps) this.stamp(q.x, q.y, q.hue, true, q.fake, q.got);
      }
      c.restore();
      c.restore();
      this.disc(s.mx, s.my, s.lens, 'rgba(0,0,0,0)', INK, 11);
      this.disc(s.mx, s.my, s.lens, 'rgba(0,0,0,0)', RC[s.ray], 6);
      if (b.dose > 0.05) { this.bar(s.mx - 40, s.my + s.lens + 10, 80, 10, b.dose, '#FF5A3C', INK); this.text('có con vật!', s.mx, s.my + s.lens + 34, 17, '#fff', 'center', 800, '#B3281A'); }
    }
    for (const q of [...b.things, ...b.stamps]) if (q.got && q.got < 0.8) { c.globalAlpha = 1 - q.got; this.text('✓', q.x, q.y - q.got * 40, 54, '#8FE36B', 'center', 800, INK); c.globalAlpha = 1; }
  }

  private shell(col: string): void {
    const x = BAG.x - BAG.w / 2;
    const y = BAG.y - BAG.h / 2;
    this.box(x, y, BAG.w, BAG.h, 30, col, INK, 6);
    for (const q of [0.2, 0.8]) this.box(x + BAG.w * q - 14, y + 3, 28, BAG.h - 6, 0, 'rgba(0,0,0,.16)');
    this.box(x + 14, y + 12, BAG.w - 28, 20, 10, 'rgba(255,255,255,.18)');
    this.box(BAG.x - 26, y - 6, 52, 22, 6, '#E8C24A', INK, 4);
    for (const [qx, qy] of [[x + 18, y + 18], [x + BAG.w - 18, y + 18], [x + 18, y + BAG.h - 18], [x + BAG.w - 18, y + BAG.h - 18]]) this.disc(qx, qy, 9, '#E8C24A', INK, 3);
  }

  private stamp(x: number, y: number, hue: number, uv: boolean, fake: boolean, got: number): void {
    if (got) return;
    const col = ['#F4EBD6', '#D7ECD9', '#F6D8D2', '#D8E2F6'][hue];
    this.box(x - 29, y - 22, 58, 44, 4, uv ? '#4A2E86' : col, INK, 3);
    if (!uv) { this.disc(x - 9, y, 11, 'rgba(0,0,0,.12)'); this.text(['HN', 'SG', 'ĐN', 'HP'][hue], x + 12, y + 1, 15, INK, 'center', 800); return; }
    // Tem thật có mực phát quang hình sóng
    if (fake) { this.text(['HN', 'SG', 'ĐN', 'HP'][hue], x, y + 1, 15, '#7A5CC0', 'center', 800); return; }
    for (const q of [-10, 0, 10]) { const p: number[] = []; for (let i = 0; i <= 10; i++) p.push(x - 23 + i * 4.6, y + q + Math.sin(i * 1.3 + this.time * 3) * 4); this.line(p, '#7CFFB2', 3.5); }
  }

  private item(k: IK, x: number, y: number, a: string, b: string): void {
    const L = (p: number[], w = 9): void => this.line(p, a, w);
    if (k === 'meo') { this.disc(x + 6, y + 10, 21, a); this.disc(x - 14, y - 8, 14, a); this.poly([x - 26, y - 12, x - 25, y - 30, x - 14, y - 20], a); this.poly([x - 13, y - 20, x - 4, y - 30, x - 2, y - 12], a); L([x + 24, y + 14, x + 34, y, x + 28, y - 12], 7); this.disc(x - 18, y - 9, 2.5, INK); this.disc(x - 9, y - 9, 2.5, INK); } else if (k === 'rua') { this.disc(x, y, 25, a); this.disc(x - 30, y + 4, 9, a); for (const [p, q] of [[-18, 22], [18, 22], [-16, -20], [18, -20]]) this.disc(x + p, y + q, 7, a); this.line([x - 12, y - 14, x + 12, y - 14, x + 18, y + 4, x, y + 17, x - 18, y + 4], b, 3, true); this.disc(x - 33, y + 2, 2.2, INK); } else if (k === 'gau') { this.disc(x, y + 12, 20, a); this.disc(x, y - 14, 16, a); this.disc(x - 13, y - 26, 7, a); this.disc(x + 13, y - 26, 7, a); this.disc(x - 20, y + 8, 7, a); this.disc(x + 20, y + 8, 7, a); this.line([x - 6, y + 12, x + 6, y + 12], b, 3); } else if (k === 'ao') { this.poly([x - 34, y - 16, x - 14, y - 28, x + 14, y - 28, x + 34, y - 16, x + 24, y - 2, x + 18, y - 8, x + 18, y + 28, x - 18, y + 28, x - 18, y - 8, x - 24, y - 2], a); this.line([x - 8, y - 27, x, y - 18, x + 8, y - 27], b, 3); } else if (k === 'giay') { this.poly([x - 32, y + 18, x - 32, y - 14, x - 12, y - 14, x - 2, y + 2, x + 30, y + 6, x + 34, y + 18], a); this.line([x - 32, y + 18, x + 34, y + 18], b, 5); } else if (k === 'sach') { this.box(x - 24, y - 30, 48, 60, 4, a); this.line([x - 16, y - 28, x - 16, y + 28], b, 3); this.line([x - 6, y - 14, x + 14, y - 14], b, 3); } else if (k === 'chai') { this.box(x - 14, y - 12, 28, 44, 7, a); this.box(x - 7, y - 32, 14, 22, 3, a); this.line([x - 12, y + 4, x + 12, y + 4], b, 3); } else if (k === 'dao') { this.poly([x - 34, y + 4, x + 6, y - 12, x + 10, y + 6, x - 22, y + 14], a); this.box(x + 6, y - 8, 30, 14, 4, b); } else if (k === 'sung') { this.box(x - 32, y - 16, 58, 17, 3, a); this.poly([x + 6, y - 2, x + 26, y - 2, x + 32, y + 28, x + 14, y + 28], a); this.line([x - 2, y + 2, x + 2, y + 13, x + 12, y + 12], a, 5); } else if (k === 'thuoc') { this.c.save(); this.c.translate(x, y); this.c.rotate(-0.4); this.box(-38, -8, 76, 16, 2, a); for (let i = -3; i <= 3; i++) this.line([i * 10, -8, i * 10, -1], b, 2.5); this.c.restore(); } else { this.c.beginPath(); this.c.arc(x, y - 22, 34, 0.35, Math.PI - 0.35); this.c.strokeStyle = a; this.c.lineWidth = 17; this.c.stroke(); this.disc(x + 32, y - 10, 5, b); }
  }

  private panel(): void {
    const s = this.sim;
    this.box(-20, 404, 1000, 160, 0, '#26384B', INK, 5);
    RAYS.forEach((r, i) => {
      const x = BTN_X[i];
      const open = s.unlocked.includes(r.k);
      const on = s.ray === r.k;
      this.box(x - 82, BAR_Y - 42, 164, 88, 14, on ? '#FFFBEF' : open ? '#B9C7D3' : '#53677A', on ? RC[r.k] : INK, on ? 6 : 4);
      if (!open) { this.text('chưa mở', x, BAR_Y, 17, '#9DB0C0', 'center', 700); return; }
      // Hình sóng: bước sóng ngắn dần theo thứ tự
      const n = [2.6, 1.5, 4.2, 8][i];
      const p: number[] = [];
      for (let q = 0; q <= 60; q++) p.push(x - 60 + q * 2, BAR_Y - 23 + Math.sin((q / 60) * n * TAU + this.time * 5) * 7);
      this.line(p, INK, 6);
      this.line(p, RC[r.k], 3);
      this.text(`${i + 1}. ${r.name}`, x, BAR_Y + 5, 19, INK, 'center', 800);
      this.text(`tìm ${r.use}`.replace('tìm mắt thường', 'nhìn bên ngoài'), x, BAR_Y + 28, 14, INK, 'center', 700);
    });
    const go = !s.bag.out;
    this.box(OK_X - 98, BAR_Y - 42, 196, 88, 16, go ? '#59C36B' : '#53677A', INK, 5);
    this.text('Cho qua', OK_X, BAR_Y - 8, 30, INK, 'center', 800);
    this.text('khi đã sạch', OK_X, BAR_Y + 22, 15, INK, 'center', 700);
    const f = clamp(s.time / s.max, 0, 1);
    this.bar(200, 372, 560, 13, f, f < 0.3 ? '#FF6A4D' : '#FFD84D', '#26384B');
    if (s.done === 0) this.text(s.ray === 'x' ? 'Rê kính tìm dao hoặc súng, thấy thì bấm vào' : 'Bấm nút Tia X bên dưới để soi vali', 480, 56, 20, INK, 'center', 800, '#fff');
    else if (s.done === 3) this.text('Kính hồng ngoại thấy con vật đang ấm. Đừng rọi tia X vào bé lâu!', 480, 56, 18, INK, 'center', 800, '#fff');
    else if (s.done === 7) this.text('Đèn tử ngoại: tem thật phát sáng hình sóng, tem giả thì không', 480, 56, 18, INK, 'center', 800, '#fff');
  }
}
