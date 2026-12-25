import { Campaign, type Payout, type Stage, type Upgrade } from '../../core/campaign';
import { vn } from '../../core/types';
import { PRICE } from './prices';
import type { BayNhieuSim, Trip } from './sim';

interface Board { id: string; name: string; note: string; secs: number; coin: number; hp: number; dmg: number; rate: number; twist: Partial<Trip> }
export const BOARDS: Board[] = [
  { id: 'a', name: 'Bo mạch đồng', note: 'Rộng và lành. Chỗ tập lắp mạch', secs: 180, coin: 1, hp: 0.9, dmg: 0.85, rate: 1, twist: {} },
  { id: 'b', name: 'Bo tủ lạnh', note: 'Sàn đóng băng, đổi hướng là trượt. Có nhiễu bắn đạn', secs: 210, coin: 1.8, hp: 0.88, dmg: 0.72, rate: 0.95, twist: { ice: 0.85, shooters: 0.07 } },
  { id: 'c', name: 'Bo lò vi sóng', note: 'Ô đỏ sắp nổ, dụ bầy nhiễu vào đó. Có nhiễu tự nổ', secs: 240, coin: 2.9, hp: 1.04, dmg: 0.84, rate: 1, twist: { heat: 1, bombs: 0.12 } },
  { id: 'd', name: 'Bo quạt gió', note: 'Gió đổi hướng từ từ, đẩy bạn đi', secs: 270, coin: 4.4, hp: 1.14, dmg: 0.9, rate: 1.03, twist: { wind: 52, shooters: 0.08, bombs: 0.06 } },
  { id: 'e', name: 'Bo mẹ', note: 'Vừa trơn vừa nóng. Hết giờ thì Nhiễu Trắng ra mặt', secs: 270, coin: 7, hp: 1.24, dmg: 0.94, rate: 1.05, twist: { ice: 0.6, heat: 1, shooters: 0.07, bombs: 0.07, final: true } },
];
const HARD = [
  { name: 'Thường', hp: 1, dmg: 1, rate: 1, coin: 1 },
  { name: 'Dày', hp: 1.2, dmg: 1.1, rate: 1.05, coin: 1.6 },
  { name: 'Đặc', hp: 1.45, dmg: 1.2, rate: 1.1, coin: 2.5 },
];
const from = (id: string) => (lv: number): number => PRICE[id]?.[lv] ?? Infinity;
const pct = (a: number, l: number): string => `${Math.round(a * l * 100)}%`;
const UPS: Upgrade[] = [
  { id: 'cong', icon: '⚡', name: 'Nguồn khoẻ', group: 'Đánh', max: 12, desc: (l) => `Mọi vũ khí mạnh hơn ${pct(0.08, l)}, mua thêm được 8%`, cost: from('cong') },
  { id: 'doi', icon: '🔁', name: 'Đổi thẻ', group: 'Đánh', max: 4, desc: (l) => `Mỗi chuyến được chia lại thẻ ${l} lần, mua thêm một lần`, cost: from('doi') },
  { id: 'them', icon: '4', name: 'Khay rộng', group: 'Đánh', max: 2, desc: (l) => `Lên cấp được chọn trong ${3 + l} món, mua thêm một món`, cost: from('them'), need: ['doi'] },
  { id: 'ghep', icon: '☀', name: 'Sổ tay ghép mạch', group: 'Đánh', max: 1, desc: () => 'Vũ khí tối đa gặp đúng món phụ thì ghép thành đồ đời mới', cost: from('ghep'), need: ['cong'] },
  { id: 'dau', icon: '+1', name: 'Khởi động nóng', group: 'Đánh', max: 4, desc: (l) => `Vào chuyến được lên cấp ngay ${l} lần, mua thêm một lần`, cost: from('dau') },
  { id: 'mau', icon: '♥', name: 'Vỏ dày', group: 'Đỡ', max: 10, desc: (l) => `${100 + l * 12} máu, mua thêm được 12`, cost: from('mau') },
  { id: 'giap', icon: '🛡', name: 'Sơn cách điện', group: 'Đỡ', max: 7, desc: (l) => `Đòn nhẹ đi ${pct(0.05, l)}, mua thêm được 5%`, cost: from('giap'), need: ['mau'] },
  { id: 'hoi', icon: '✚', name: 'Tự hàn', group: 'Đỡ', max: 5, desc: (l) => `Mỗi giây hồi ${vn(l * 0.35, 2)} máu, mua thêm được 0,35`, cost: from('hoi'), need: ['mau'] },
  { id: 'song', icon: '🔋', name: 'Pin dự phòng', group: 'Đỡ', max: 2, desc: (l) => (l ? 'Gục được bật dậy một lần, mua thêm lần nữa' : 'Gục thì bật dậy một lần với 60% máu'), cost: from('song'), need: ['hoi'] },
  { id: 'chay', icon: '👟', name: 'Đế êm', group: 'Chạy và nhặt', max: 6, desc: (l) => `Chạy nhanh hơn ${pct(0.04, l)}, mua thêm được 4%`, cost: from('chay') },
  { id: 'hut', icon: '🧲', name: 'Lõi sắt', group: 'Chạy và nhặt', max: 5, desc: (l) => `Hút hạt xa hơn ${pct(0.2, l)}, mua thêm được 20%`, cost: from('hut') },
  { id: 'hoc', icon: '✎', name: 'Mau lên cấp', group: 'Chạy và nhặt', max: 8, desc: (l) => `Hạt sáng đáng giá hơn ${pct(0.07, l)}, mua thêm được 7%`, cost: from('hoc'), need: ['hut'] },
  { id: 'xu', icon: 'Cu', name: 'Nhặt mạt đồng', group: 'Chạy và nhặt', max: 8, desc: (l) => `Mạt đồng nhiều hơn ${pct(0.12, l)}, mua thêm được 12%`, cost: from('xu') },
  { id: 'c-cuon', icon: 'L', name: 'Chip Cuộn', group: 'Chip và đồ mới', max: 1, desc: () => 'Nhân vật mới: vào trận với cuộn dây cấp 2, thêm 25 máu, chạy chậm hơn chút', cost: from('c-cuon') },
  { id: 'led', icon: '🔦', name: 'Bản vẽ đèn LED', group: 'Chip và đồ mới', max: 1, desc: () => 'Thêm vũ khí thứ tư: tia sáng chiếu về hướng đang chạy', cost: from('led') },
  { id: 'c-nhiet', icon: 'R', name: 'Chip Nhiệt', group: 'Chip và đồ mới', max: 1, desc: () => 'Nhân vật mới: vào trận với điện trở cấp 2 và điốt cấp 1', cost: from('c-nhiet'), need: ['c-cuon'] },
  { id: 'c-sang', icon: 'LED', name: 'Chip Sáng', group: 'Chip và đồ mới', max: 1, desc: () => 'Nhân vật mới: đèn LED cấp 2, chạy nhanh hơn 12%, ít máu hơn', cost: from('c-sang'), need: ['led'] },
];
const CHIPS: Trip['chips'] = [
  { icon: 'C', title: 'Chip Tụ', desc: 'Vào trận với tụ điện cấp 1.', start: { C: 1 }, hp: 0, speed: 1 },
  { icon: 'L', title: 'Chip Cuộn', desc: 'Vào trận với cuộn dây cấp 2. Thêm 25 máu, chậm hơn 5%.', start: { L: 2 }, hp: 25, speed: 0.95 },
  { icon: 'R', title: 'Chip Nhiệt', desc: 'Vào trận với điện trở cấp 2 và điốt cấp 1. Thêm 10 máu.', start: { R: 2, diot: 1 }, hp: 10, speed: 1 },
  { icon: 'LED', title: 'Chip Sáng', desc: 'Vào trận với đèn LED cấp 2. Nhanh hơn 12%, bớt 15 máu.', start: { led: 2 }, hp: -15, speed: 1.12 },
];
const CHIP_ID = ['', 'c-cuon', 'c-nhiet', 'c-sang'];

/** Viễn chinh: chết vẫn mang mạt đồng về, xưởng làm chuyến sau khá hơn chuyến trước. */
export class VienChinh extends Campaign<BayNhieuSim> {
  readonly dir = 'roguelite';
  readonly title = 'Viễn chinh bo mạch';
  readonly pitch = 'Năm bo mạch, mỗi bo ba mức nhiễu và một kiểu sàn riêng. Gục vẫn mang mạt đồng về xưởng: nguồn khoẻ hơn, vỏ dày hơn, chip mới, và những mạch ghép chỉ có ở đây.';
  readonly how = [
    'Chạy và nhặt hạt như ván thường. Mỗi con nhiễu rơi mạt đồng, gục giữa chừng vẫn giữ được hết.',
    'Nhiễu xanh lơ đứng xa bắn đạn. Nhiễu cam nhấp nháy tới gần là nổ, nổ trúng cả bầy của nó.',
    'Có Sổ tay ghép mạch thì vũ khí cấp tối đa gặp đúng món phụ sẽ lên đời. Thẻ nào ghép được với gì đều ghi trên thẻ.',
    'Một sao: trụ hết giờ. Hai sao: hạ hết trùm đã ra. Ba sao: thêm còn nửa máu.',
    'Mua chip mới trong xưởng thì đầu mỗi chuyến được chọn mang chip nào.',
  ];
  override readonly coin = { icon: 'Cu', name: 'mạt đồng' };
  override get playLabel(): string { return 'Lên đường'; }
  override readonly stagesLabel = 'Các bo mạch';
  override readonly upgradesLabel = 'Xưởng';
  override readonly hud = [{ key: 'hp', label: 'Máu' }, { key: 'time', label: 'Còn' }, { key: 'lv', label: 'Cấp' }, { key: 'coins', label: 'Mạt đồng' }];
  override readonly upgrades = UPS;
  readonly stages: Stage[] = BOARDS.flatMap((b, i) => HARD.map((h, j) => ({
    id: `${b.id}${j + 1}`, name: `${b.name}${j ? `, mức ${h.name.toLowerCase()}` : ''}`, note: j ? `Nhiễu ${h.name.toLowerCase()} hơn, mạt đồng ×${vn(h.coin, 1)}` : b.note, group: b.name,
    need: j ? [`${b.id}${j}`] : i ? [`${BOARDS[i - 1].id}1`] : undefined,
  })));

  /** Màn nên chơi: bo mới ở mức thường trước, rồi quay lại mức dày, đặc. */
  override next(): Stage {
    const open = this.stages.filter((s) => this.open(s) && !this.starsOf(s.id));
    const order = (s: Stage): number => Number(s.id[1]) * 1.7 + 'abcde'.indexOf(s.id[0]);
    return open.sort((a, b) => order(a) - order(b))[0] ?? super.next();
  }
  private get chips(): Trip['chips'] { return CHIPS.filter((_, i) => !CHIP_ID[i] || this.lv(CHIP_ID[i]) > 0); }
  override facts(): string[] { return [`Có ${this.chips.length}/${CHIPS.length} chip`, `Đã hạ ${(this.save.flags.kills ?? 0).toLocaleString('vi-VN')} con nhiễu, ${this.save.flags.boss ?? 0} trùm`]; }

  config(st: Stage): Trip {
    const b = BOARDS['abcde'.indexOf(st.id[0])];
    const h = HARD[Number(st.id[1]) - 1];
    const l = (id: string): number => this.lv(id);
    return {
      secs: b.secs, hp: 100 + l('mau') * 12, hpMul: b.hp * h.hp, dmgMul: b.dmg * h.dmg, rate: b.rate * h.rate, coin: b.coin * h.coin * (1 + l('xu') * 0.12),
      power: 1 + l('cong') * 0.08, speed: 1 + l('chay') * 0.04, magnet: 1 + l('hut') * 0.2, armor: l('giap') * 0.05, regen: l('hoi') * 0.35, xp: 1 + l('hoc') * 0.07,
      picks: 3 + l('them'), swaps: l('doi'), revive: l('song'), head: l('dau'), evos: l('ghep') > 0, led: l('led') > 0, chips: this.chips,
      ice: b.twist.ice ?? 0, heat: b.twist.heat ?? 0, wind: b.twist.wind ?? 0, shooters: b.twist.shooters ?? 0, bombs: b.twist.bombs ?? 0, final: b.twist.final ?? false,
    };
  }
  protected arm(s: Stage): void { this.sim.trip = this.config(s); }
  protected disarm(): void { this.sim.trip = null; this.sim.prime(); }
  protected pay(): Payout {
    const s = this.sim;
    const f = this.save.flags;
    f.kills = (f.kills ?? 0) + s.kills;
    f.boss = (f.boss ?? 0) + s.downed;
    const won = s.phase === 'over' && s.hp > 0;
    const money = Math.round(s.coins * (won ? 1.25 : 1));
    const stars = !won ? 0 : s.downed < s.bossAll ? 1 : s.hp * 2 < s.maxHp ? 2 : 3;
    return { money, stars, lines: won ? ['Về đích: thêm 25% mạt đồng', ...(stars === 1 ? ['Hạ hết trùm là được hai sao'] : stars === 2 ? ['Còn nửa máu trở lên là được ba sao'] : [])] : [] };
  }
}
