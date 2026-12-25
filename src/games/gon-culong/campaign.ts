import { Campaign, type Payout, type Stage } from '../../core/campaign';
import { HOLES } from './holes';
import type { GonSim } from './sim';

/** Bốn sân, bốn mươi lỗ thiết kế tay. Ba sao là ba việc khác nhau, làm ở ba lượt cũng được. */
export class GiaiGon extends Campaign<GonSim> {
  readonly dir = 'puzzle';
  readonly title = 'Bốn mươi lỗ';
  readonly pitch = 'Bốn sân, mỗi sân thêm một luật mới: cát và nước, cửa chỉ mở cho bóng đúng màu, tấm nối đất. Lỗ nào cũng có lời giải.';
  readonly how = [
    'Ba sao là ba việc: vào lỗ, vào lỗ trong số gậy chuẩn, và nhặt đủ ba xu. Không cần làm cả ba trong một lượt.',
    'Đứng yên thì đổi dấu bóng bao nhiêu lần cũng được. Lúc lăn chỉ được đổi một lần.',
    'Cát giữ bóng lại rất nhanh. Rơi xuống nước thì đánh lại từ chỗ cũ, vẫn mất gậy đó.',
    'Cửa đỏ chỉ cho bóng đỏ qua, cửa xanh chỉ cho bóng xanh qua. Khác màu thì nó là bức tường để dội.',
    'Tấm xám nối đất: bóng hết điện, cọc không kéo cũng không đẩy được nữa. Tấm đỏ, tấm xanh nạp điện lại.',
    'Thua một lỗ ba lần thì sân hiện gợi ý cú đánh đầu.',
  ];
  override get playLabel(): string { return 'Ra sân'; }
  override readonly stagesLabel = 'Các sân';
  override readonly altButton = 'Đổi dấu';
  override readonly hud = [{ key: 'par', label: 'Gậy / chuẩn' }, { key: 'bank', label: 'Còn' }, { key: 'got', label: 'Xu' }];
  readonly stages: Stage[] = HOLES.map((h, i) => ({ id: `g${i + 1}`, name: h.name, note: h.note, group: h.group, need: i ? [`g${i}`, ...(i > 1 ? [`g${i - 1}`] : [])] : undefined }));

  protected arm(st: Stage): void {
    const i = this.stages.indexOf(st);
    this.sim.course = { ...HOLES[i].hole, max: HOLES[i].max, no: i + 1 };
    this.sim.tries = this.save.flags[`${st.id}x`] ?? 0;
  }
  protected disarm(): void { this.sim.course = null; this.sim.prime(); }
  protected pay(st: Stage, quit: boolean): Payout {
    const s = this.sim;
    const f = this.save.flags;
    if (quit || !s.holeIn) {
      if (!quit) f[`${st.id}x`] = (f[`${st.id}x`] ?? 0) + 1;
      return { money: 0, stars: 0, lines: [] };
    }
    if (s.used <= s.par) f[`${st.id}p`] = 1;
    if (s.got === s.coins.length) f[`${st.id}c`] = 1;
    const lines: string[] = [];
    if (!f[`${st.id}p`]) lines.push(`Còn một sao cho ai vào lỗ trong ${s.par} gậy`);
    if (!f[`${st.id}c`]) lines.push('Còn một sao cho ai nhặt đủ ba xu trong một lượt');
    return { money: 0, stars: 1 + (f[`${st.id}p`] ?? 0) + (f[`${st.id}c`] ?? 0), lines };
  }
}
