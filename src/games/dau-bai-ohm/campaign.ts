import { Campaign, type Payout, type Stage } from '../../core/campaign';
import type { Run, TowerSim } from './tower';
import { FOES, RANKS, RELICS, UNLOCKS } from './tower-data';

const ALL_FOES = FOES.flatMap((a) => [...a.normal, ...a.elite, ...a.boss]).map((f) => f.name);

/** Leo tháp: mỗi chuyến một bộ bài khác, thua là làm lại, chơi giỏi lên chứ không mạnh sẵn. */
export class LeoThap extends Campaign<TowerSim> {
  readonly dir = 'roguelike';
  readonly title = 'Leo tháp Sét';
  readonly pitch = 'Ba tầng tháp, tám chặng mỗi tầng, đường đi do bạn chọn. Nhặt lá mới, nhặt linh kiện, ghép thành bộ bài của riêng chuyến này. Ngã là làm lại từ đầu với một tháp khác.';
  readonly how = [
    'Trên bản đồ, bấm một ô sáng để đi. Tinh anh khó nhưng luôn rơi linh kiện. Trước trùm luôn có trạm nghỉ.',
    'Song song để đánh, nối tiếp để đỡ, như ván thường. Khít cầu chì thì đòn mạnh gấp rưỡi.',
    'Lá đặc biệt có tính nết như linh kiện thật: tụ tích rồi phóng, cuộn cảm chặn đòn vọt lên, nhiệt điện trở càng dùng càng nóng.',
    'Rê chuột lên một linh kiện để xem nó làm gì.',
    'Một sao: lên tới đỉnh. Hai sao: hạ ít nhất bốn tinh anh. Ba sao: thêm còn nửa máu.',
    'Leo được tầng nào thì tầng đó được cộng dồn để mở bộ bài và linh kiện mới. Chúng cho thêm lối chơi chứ không làm bạn mạnh sẵn.',
    'Thoát lúc nào cũng được, lần sau leo tiếp từ ô đang đứng.',
  ];
  override readonly stagesLabel = 'Bậc tháp';
  override readonly hud = [{ key: 'floor', label: 'Chặng' }, { key: 'fuse', label: 'Cầu chì' }, { key: 'gold', label: 'Tiền' }];
  readonly stages: Stage[] = RANKS.map((r, i) => ({ id: `b${i + 1}`, name: r.name, note: i ? `Thêm: ${r.note.toLowerCase()}` : r.note, group: 'Tháp Sét', need: i ? [`b${i}`] : undefined }));

  private get runs(): Record<string, Run> { return (this.save.run ??= {}) as Record<string, Run>; }
  get xp(): number { return this.save.flags.xp ?? 0; }
  override get playLabel(): string { return this.runs[this.next().id] ? 'Leo tiếp' : 'Leo'; }
  override next(): Stage {
    const mid = this.stages.find((s) => this.runs[s.id]);
    return mid ?? super.next();
  }
  override goal(): string {
    const run = this.runs[this.next().id];
    if (run) return `Đang ở tầng ${run.act + 1}, chặng ${Math.max(1, run.act * 8 + run.col + 1)}/24, còn ${run.hp} máu`;
    const u = UNLOCKS.find((q) => q.at > this.xp);
    return u ? `Leo thêm ${u.at - this.xp} chặng nữa mở ${u.what}` : this.done ? 'Đã qua cả mười bậc. Còn sao nào thì lấy nốt.' : 'Đã mở hết bộ bài và linh kiện';
  }
  override facts(): string[] {
    const f = this.save.flags;
    const seen = (l: string[]): number => l.filter((n) => f[`m:${n}`]).length;
    return [`Leo tổng cộng ${this.xp} chặng, xa nhất ${f.far ?? 0}/24`, `Đã gặp ${seen(ALL_FOES)}/${ALL_FOES.length} loại quái, cầm ${seen(RELICS.map((r) => r.id))}/${RELICS.length} linh kiện`];
  }

  protected arm(stage: Stage): void {
    const s = this.sim;
    s.plan = { rank: this.stages.indexOf(stage) + 1, seed: (this.save.runs + 1) * 7919 + this.xp * 31 + (s.seed % 97), xp: this.xp, resume: this.runs[stage.id] ?? null };
    s.met = [];
    s.onSave = (run) => { if (run) this.runs[stage.id] = structuredClone(run); else delete this.runs[stage.id]; this.store(); };
  }
  protected disarm(): void { this.sim.plan = null; this.sim.onSave = null; this.sim.prime(); }
  protected pay(_stage: Stage, quit: boolean): Payout {
    const s = this.sim;
    const f = this.save.flags;
    for (const m of s.met) f[`m:${m}`] = 1;
    const r = s.run;
    if (quit || s.phase !== 'over' || !r) return { money: 0, stars: 0, lines: [] };
    const before = this.xp;
    f.xp = before + r.floors;
    f.far = Math.max(f.far ?? 0, s.won ? 24 : s.floor);
    const lines = UNLOCKS.filter((u) => u.at > before && u.at <= this.xp).map((u) => `Mở ${u.what}!`);
    const u = UNLOCKS.find((q) => q.at > this.xp);
    if (u) lines.push(`Leo thêm ${u.at - this.xp} chặng nữa mở ${u.what}`);
    const stars = !s.won ? 0 : r.elites < 4 ? 1 : r.hp * 2 < r.maxHp ? 2 : 3;
    if (stars === 1) lines.push(`Hạ thêm ${4 - r.elites} tinh anh là được hai sao`);
    return { money: 0, stars, lines };
  }
}
