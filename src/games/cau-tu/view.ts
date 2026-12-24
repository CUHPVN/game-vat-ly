import { View } from '../../shell/view';
import { type CauTuSim, GROUND, type Item, type Kind, MAG_W, RAIL, SAND_X, TRUCK } from './sim';

const INK = '#3B2A2A';

export class CauTuView extends View<CauTuSim> {
  protected draw(c: CanvasRenderingContext2D): void {
    const s = this.sim;
    const sky = c.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, '#F4B98A');
    sky.addColorStop(1, '#FBE6C8');
    c.fillStyle = sky;
    c.fillRect(-20, -20, 1000, 580);
    this.disc(690, 170, 54, '#FFF3D6');
    this.poly([0, 480, 0, 330, 60, 330, 60, 270, 92, 270, 92, 330, 190, 330, 190, 380, 300, 340, 300, 380, 410, 340, 410, 480], '#E7A884');
    this.poly([520, 480, 520, 350, 548, 350, 556, 210, 576, 210, 584, 350, 700, 350, 700, 300, 860, 300, 860, 480], '#E7A884');
    for (let i = 0; i < 4; i++) this.disc(572 + i * 22 + Math.sin(this.time * 0.6 + i) * 6, 192 - i * 22, 12 + i * 5, 'rgba(255,246,230,.55)');
    c.fillStyle = '#A9714F';
    c.fillRect(-20, GROUND, 1000, 90);
    c.fillStyle = '#8F5B3E';
    c.fillRect(-20, GROUND, 1000, 7);
    // Hố cát dập bom
    this.poly([18, GROUND, SAND_X, GROUND, SAND_X - 16, GROUND + 34, 34, GROUND + 34], '#F0D08A');
    this.text('Hố cát', 84, GROUND + 18, 17, '#7A5320');
    this.truck();
    for (const it of s.items) if (!it.held) this.item(it);
    this.crane();
    for (const it of s.items) if (it.held) this.item(it);
    this.bar(20, 506, 210, 16, s.energy / 100, s.cut ? '#D64545' : '#2C8C86', 'rgba(59,42,42,.25)');
    this.text(s.cut ? 'Đang sạc lại…' : 'Pin', 240, 515, 17, '#FFF3E0', 'left');
    this.bar(400, 506, 170, 16, s.load / s.cap, '#D9822B', 'rgba(59,42,42,.25)');
    this.text('Sức giữ', 580, 515, 17, '#FFF3E0', 'left');
  }

  private crane(): void {
    const s = this.sim;
    const c = this.c;
    c.fillStyle = '#1F6F6B';
    c.fillRect(-20, RAIL - 26, 1000, 14);
    for (let x = 0; x < 960; x += 40) this.line([x, RAIL - 26, x + 20, RAIL - 12], '#2C8C86', 3);
    this.box(s.trolley.x - 34, RAIL - 18, 68, 24, 7, '#E3B23C', INK, 3);
    this.disc(s.trolley.x - 18, RAIL - 16, 6, INK);
    this.disc(s.trolley.x + 18, RAIL - 16, 6, INK);
    this.line([s.trolley.x, RAIL + 4, s.mag.x, s.mag.y - 26], INK, 4);
    const { x, y } = s.mag;
    if (s.on) {
      // Các đường sức từ
      for (let i = 0; i < 3; i++) {
        const k = (this.time * 1.4 + i / 3) % 1;
        c.globalAlpha = (1 - k) * 0.55;
        c.beginPath();
        c.arc(x, y + 10, 24 + k * (s.range - 24), 0.15 * Math.PI, 0.85 * Math.PI);
        c.strokeStyle = '#C8372D';
        c.lineWidth = 4;
        c.stroke();
      }
      c.globalAlpha = 1;
    } else {
      c.globalAlpha = 0.2;
      c.setLineDash([4, 10]);
      c.beginPath();
      c.arc(x, y + 10, s.range, 0.1 * Math.PI, 0.9 * Math.PI);
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
    }
    this.box(x - 16, y - 30, 32, 26, 4, '#7E8A91', INK, 3);
    const rows = Math.min(5, 2 + s.turns);
    for (let i = 0; i < rows; i++) this.line([x - 18, y - 27 + (i * 20) / rows, x + 18, y - 23 + (i * 20) / rows], s.on ? '#FF9B3D' : '#C46A2B', 4);
    this.box(x - MAG_W, y - 6, MAG_W * 2, 20, 6, s.on ? '#C8372D' : '#7E8A91', INK, 3);
    this.text(s.on ? 'BẬT' : 'TẮT', x, y + 5, 14, '#fff', 'center', 800);
  }

  private truck(): void {
    const s = this.sim;
    const c = this.c;
    const x = TRUCK.x + s.truckOff;
    const b = TRUCK.bed;
    s.cargo.slice(-26).forEach((k, i) => {
      const col = i % 9;
      const row = Math.floor(i / 9);
      this.shape(k, x - 80 + col * 19 + (row % 2) * 8, GROUND - 34 - row * 15, k === 'dam' ? 15 : 10, i);
    });
    this.box(x - TRUCK.half, b, 12, 56, 3, '#B23A2E', INK, 3);
    this.box(x + TRUCK.half - 20, b - 34, 64, 90, 8, '#C8473A', INK, 3);
    this.box(x + TRUCK.half + 2, b - 24, 30, 28, 4, '#BFE3E6', INK, 3);
    this.box(x - TRUCK.half, GROUND - 24, TRUCK.half * 2, 14, 3, '#8E2C22', INK, 3);
    for (const wx of [x - 66, x + 6, x + 100]) {
      this.disc(wx, GROUND - 4, 17, INK);
      this.disc(wx, GROUND - 4, 7, '#E9DCC6');
    }
    const f = Math.min(1, s.got / s.quota);
    this.bar(x - 88, b - 30, 150, 14, f, '#3E9E5B', 'rgba(59,42,42,.3)');
    if (s.truckOff < 20 && s.trucks === 0 && s.got === 0) {
      const dy = Math.sin(this.time * 5) * 6;
      c.globalAlpha = 0.9;
      this.poly([x - 26, b - 88 + dy, x + 6, b - 88 + dy, x - 10, b - 58 + dy], '#C8372D');
      c.globalAlpha = 1;
      this.text('Thả sắt vào đây', x - 10, b - 104 + dy, 19, INK);
    }
  }

  private item(it: Item): void {
    const c = this.c;
    c.save();
    c.translate(it.x, it.y);
    c.rotate(it.rot);
    this.shape(it.kind, 0, 0, it.r, it.id);
    c.restore();
    if (it.kind === 'bom') {
      this.text(String(Math.ceil(it.fuse)), it.x, it.y + 1, 18, it.fuse < 5 && Math.floor(this.time * 8) % 2 ? '#FF6A5C' : '#fff', 'center', 800);
    }
  }

  private shape(kind: Kind, x: number, y: number, r: number, id: number): void {
    const c = this.c;
    if (kind === 'vit') {
      const p: number[] = [];
      for (let i = 0; i < 6; i++) p.push(x + Math.cos((i / 6) * 6.283) * r, y + Math.sin((i / 6) * 6.283) * r);
      this.poly(p, '#9AA7AE');
      this.line(p, INK, 2.5, true);
      this.disc(x, y, r * 0.4, '#5E6B72');
    } else if (kind === 'rang') {
      for (let i = 0; i < 8; i++) {
        c.save();
        c.translate(x, y);
        c.rotate((i / 8) * 6.283);
        c.fillStyle = INK;
        c.fillRect(-4, -r, 8, 8);
        c.restore();
      }
      this.disc(x, y, r * 0.78, '#7C8B94', INK, 2.5);
      this.disc(x, y, r * 0.3, '#FBE6C8', INK, 2);
    } else if (kind === 'dam') {
      this.box(x - r, y - r * 0.55, r * 2, r * 1.1, 4, '#8794A0', INK, 3);
      this.box(x - r * 0.75, y - r * 0.2, r * 1.5, r * 0.4, 2, '#66737D');
      this.disc(x - r * 0.75, y - r * 0.36, 2, INK);
      this.disc(x + r * 0.75, y - r * 0.36, 2, INK);
    } else if (kind === 'chai') {
      this.box(x - r * 0.5, y - r * 0.6, r, r * 1.6, 5, id % 2 ? '#7CC7D9' : '#9ED08A', '#35677A', 2);
      this.box(x - r * 0.2, y - r, r * 0.4, r * 0.45, 2, '#F6F1E4', '#35677A', 2);
    } else if (kind === 'dong') {
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(x, y - r * 0.4 + i * r * 0.4, r, r * 0.45, 0, 0, 6.283);
        c.strokeStyle = i === 1 ? '#E08A4A' : '#C46A2B';
        c.lineWidth = 6;
        c.stroke();
      }
    } else if (kind === 'go') {
      this.box(x - r, y - r * 0.4, r * 2, r * 0.8, 5, '#C99557', '#7A5320', 2.5);
      this.line([x - r * 0.6, y - 2, x + r * 0.5, y - 2], '#A8773F', 2);
    } else {
      this.disc(x, y, r, '#2B2B33', INK, 3);
      this.line([x + r * 0.6, y - r * 0.7, x + r, y - r * 1.2], '#C46A2B', 4);
      this.disc(x + r, y - r * 1.2, 4 + Math.sin(this.time * 20) * 1.5, '#FFB43D');
    }
  }
}
