import { Campaign, type Payout, type Stage } from '../../core/campaign';
import { JOBS } from './jobs';
import type { XepMachSim } from './sim';

/** Ba mươi bàn thợ vẽ tay: khối cho sẵn, nối sao cho đèn sáng hết và không thừa dây. */
export class BanTho extends Campaign<XepMachSim> {
  readonly dir = 'puzzle';
  readonly title = 'Bàn thợ';
  readonly pitch = 'Ba mươi bàn vẽ sẵn, số khối cho trước. Làm cho mọi bóng đèn cùng sáng, rồi thử lại sao cho không thừa mẩu dây nào.';
  readonly how = [
    'Khối không xoay được. Nối liền cực đỏ với cực xanh là mạch đóng, ô nào có dòng chạy qua thì biến mất.',
    'Một sao: mọi đèn đã sáng. Hai sao: thừa không quá ba ô dây. Ba sao: sạch bàn, dùng hết khối.',
    'Nhánh cụt không có dòng nên ở lại trên bàn. Đường vòng khép kín thì cả hai nhánh đều có dòng.',
    'Mạch nổ làm bong ô gỉ kề bên, có bàn phải đóng mạch hai ba lần mới tới được chỗ cần tới.',
    'Bấm <kbd>Lùi lại</kbd> bao nhiêu lần cũng được.',
  ];
  override get playLabel(): string { return 'Vào bàn'; }
  override readonly stagesLabel = 'Các bàn';
  override readonly altButton = 'Lùi lại';
  override readonly hud = [{ key: 'lamps', label: 'Đèn sáng' }, { key: 'stock', label: 'Khối còn' }];
  readonly stages: Stage[] = JOBS.map((j, i) => ({ id: `x${i + 1}`, name: j.name, note: j.note, group: j.group, need: i ? [`x${i}`, ...(i > 1 ? [`x${i - 1}`] : [])] : undefined }));

  protected arm(st: Stage): void { this.sim.job = JOBS[this.stages.indexOf(st)]; }
  protected disarm(): void { this.sim.job = null; this.sim.prime(); }
  protected pay(_st: Stage, quit: boolean): Payout {
    const s = this.sim;
    if (quit || !s.solved) return { money: 0, stars: 0, lines: [] };
    const w = s.waste;
    return { money: 0, stars: w === 0 ? 3 : w <= 3 ? 2 : 1, lines: w ? ['Có cách không thừa ô dây nào'] : [] };
  }
}
