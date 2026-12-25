import { Campaign, type Payout, type Stage } from '../../core/campaign';
import { vn } from '../../core/types';
import { BOARDS } from './boards';
import type { ChayTauSim } from './sim';

/** Sa bàn điều độ: giờ đứng yên, xếp xong lịch mới cho tàu chạy. */
export class SaBan extends Campaign<ChayTauSim> {
  readonly dir = 'puzzle';
  readonly title = 'Sa bàn điều độ';
  readonly pitch = 'Giờ đứng yên cho bạn nghĩ. Kéo đồ thị của từng tàu cho hết chỗ đâm nhau, rồi bấm Chạy xem mình đoán đúng không. Kẹt một màn thì màn kế bên vẫn mở.';
  readonly how = [
    'Kéo một đường sang phải thì tàu đó chờ thêm ở ga trước. Kéo gần đúng thì đường tự bám.',
    'Bấm <kbd>Chạy</kbd> để tàu lăn bánh. Đâm thì quay lại bàn, lịch cũ còn nguyên.',
    'Tổng thời gian chờ càng ít càng nhiều sao. Mốc ba sao là lời giải tốt nhất máy tìm được, cộng nửa phút.',
    'Đường tô đậm là tàu tốc hành, không bắt chờ được. Ga xám đang sửa, hai tàu không tránh nhau ở đó được.',
    'Cờ hẹn là giờ phải về tới. Ô đen là lúc tàu buộc phải đỗ để lấy hàng, tính vào đó thì không mất công chờ.',
  ];
  override readonly altButton = 'Chạy';
  override readonly hud = [{ key: 'wait', label: 'Tổng chờ' }, { key: 'par', label: 'Ba sao' }, { key: 'tries', label: 'Lần chạy' }];
  readonly stages: Stage[] = BOARDS.map((b, i) => ({
    id: `sb${i + 1}`, name: b.name, note: b.note, group: b.group,
    // Mỗi màn mở khi qua một trong hai màn ngay trước
    need: i === 0 ? undefined : [`sb${i}`, ...(i > 1 ? [`sb${i - 1}`] : [])],
  }));

  protected arm(stage: Stage): void { this.sim.board = BOARDS[this.stages.indexOf(stage)].board; }
  protected disarm(): void { this.sim.board = null; this.sim.prime(); }
  protected pay(stage: Stage, quit: boolean): Payout {
    if (quit || this.sim.phase !== 'over') return { money: 0, stars: 0, lines: [] };
    const par = BOARDS[this.stages.indexOf(stage)].board.par;
    const cost = this.sim.cost;
    const two = par * 1.4 + 1.5;
    const stars = cost <= par + 0.55 ? 3 : cost <= two ? 2 : 1;
    return { money: 0, stars, lines: stars === 3 ? ['Không còn cách nào đỡ chờ hơn nữa'] : [`Bớt ${vn(cost - (stars === 2 ? par + 0.5 : two), 1)} phút chờ nữa là thêm một sao`] };
  }
}
