import { Campaign, type Payout, type Stage } from '../../core/campaign';
import { PUZZLES } from './puzzles';
import type { SanDienSim } from './sim';

/** Bốn mươi bộ tụ đặt sẵn. Không có tim, làm lại bao nhiêu lần cũng được. */
export class SoTayThuKho extends Campaign<SanDienSim> {
  readonly dir = 'puzzle';
  readonly title = 'Sổ tay thủ kho';
  readonly pitch = 'Bốn mươi bộ tụ đặt sẵn, năm chương, mỗi chương thêm một luật. Không đếm giờ, không mất tim. Nghĩ xong hãy nối.';
  readonly how = [
    'Đưa tụ có cờ đỏ tới đúng vạch. Ba sao là làm trong số lần nối ít nhất và không xem gợi ý.',
    'Bấm <kbd>Lùi lại</kbd> bao nhiêu lần cũng được. Hết lượt nối thì bộ tụ được bày lại từ đầu.',
    'Ổ pin luôn giữ nguyên mức: nối vào nó thì tụ kia lên đúng bằng nó. Đất luôn ở mức không.',
    'Có chương chỉ nối được những cặp có dây vẽ sẵn. Có chương phải đúng hai vạch cùng một lúc.',
    'Mẹo: nghĩ ngược từ vạch đỏ. Mức cuối là trung bình của hai mức nào?',
  ];
  override get playLabel(): string { return 'Mở bộ tụ'; }
  override readonly stagesLabel = 'Sổ tay';
  override readonly hud = [{ key: 'moves', label: 'Còn nối' }, { key: 'par', label: 'Gọn nhất' }];
  readonly stages: Stage[] = PUZZLES.map((p, i) => ({ id: `d${i + 1}`, name: p.name, note: p.note, group: p.group, need: i ? [`d${i}`, ...(i > 1 ? [`d${i - 1}`] : [])] : undefined }));

  protected arm(st: Stage): void { this.sim.puzzle = PUZZLES[this.stages.indexOf(st)].puzzle; }
  protected disarm(): void { this.sim.puzzle = null; this.sim.prime(); }
  protected pay(_st: Stage, quit: boolean): Payout {
    const s = this.sim;
    if (quit || !s.solved) return { money: 0, stars: 0, lines: [] };
    const extra = s.used - s.lv.par;
    const stars = extra <= 0 && !s.asked ? 3 : extra <= 1 ? 2 : 1;
    return { money: 0, stars, lines: stars === 3 ? [] : [extra > 0 ? `Có cách chỉ nối ${s.lv.par} lần` : 'Làm lại mà không xem gợi ý thì được ba sao'] };
  }
}
