import { Campaign, type Payout, type Stage, type Upgrade } from '../../core/campaign';
import { vn } from '../../core/types';
import { COST, GOALS } from './prices';
import type { DayChuyenSim, Plant } from './sim';

interface Reactor { id: string; name: string; note: string; value: number; twist?: Partial<Plant> }
/** Mốc năng lượng một ca để được một sao nằm trong GOALS. Hai sao gấp 2, ba sao gấp 5. */
export const REACTORS: Reactor[] = [
  { id: 'l1', name: 'Lò thí nghiệm', note: 'Nhỏ và hiền. Tập gom rồi mồi', value: 1 },
  { id: 'l2', name: 'Lò của làng', note: 'Đắt hơn, có thanh cađimi nuốt neutron', value: 3, twist: { rods: 2 } },
  { id: 'l3', name: 'Lò xenon', note: 'Hạt tách xong có khi để lại xenon, thứ nuốt neutron', value: 9, twist: { xenon: 0.35 } },
  { id: 'l4', name: 'Lò trên biển', note: 'Sóng đẩy hạt dạt qua dạt lại', value: 28, twist: { flow: 90, rods: 1 } },
  { id: 'l5', name: 'Lò tái sinh', note: 'Hạt xám phải nuốt một neutron rồi mới tách được', value: 90, twist: { fert: 0.45, cores: 10 } },
  { id: 'l6', name: 'Lò neutron nhanh', note: 'Neutron phóng vèo, khó bắt, nhưng hay bắn ra ba hạt', value: 280, twist: { fast: 1.45, third: 0.3 } },
  { id: 'l7', name: 'Lò nóng', note: 'Nguội rất chậm. Mồi dồn là lò tự dập', value: 900, twist: { cool: -0.05, xenon: 0.2 } },
  { id: 'l8', name: 'Lò quốc gia', note: 'Mọi thứ rắc rối cùng một chỗ', value: 3000, twist: { rods: 3, xenon: 0.25, fert: 0.25, flow: 50, cores: 8 } },
];

const from = (id: string) => (lv: number): number => COST[id]?.[lv] ?? Infinity;
const UPS: Upgrade[] = [
  { id: 'giau', icon: 'U', name: 'Làm giàu urani', group: 'Nhiên liệu', max: 24, desc: (l) => `Mỗi hạt cho ×${vn(1.25 ** l, 1)} năng lượng, mua thêm thành ×${vn(1.25 ** (l + 1), 1)}`, cost: from('giau') },
  { id: 'day', icon: '⣿', name: 'Nạp dày', group: 'Nhiên liệu', max: 10, desc: (l) => `Lò chứa ${26 + l * 4} hạt, mua thêm được 4 hạt`, cost: from('day') },
  { id: 'nap', icon: '»', name: 'Băng nạp nhanh', group: 'Nhiên liệu', max: 10, desc: () => 'Hạt mới vào lò nhanh hơn 25%', cost: from('nap') },
  { id: 'vang', icon: '×10', name: 'Hạt giàu', group: 'Nhiên liệu', max: 8, desc: (l) => `${l * 2}% số hạt cho năng lượng gấp 10, mua thêm được 2%`, cost: from('vang'), need: ['giau'] },
  { id: 'cham', icon: 'H₂O', name: 'Nước làm chậm', group: 'Neutron', max: 8, desc: () => 'Neutron chậm lại nên dễ bị hạt nhân bắt hơn', cost: from('cham') },
  { id: 'ba', icon: '3n', name: 'Neutron thứ ba', group: 'Neutron', max: 7, desc: (l) => `${25 + l * 8}% số lần tách bắn ra ba neutron, mua thêm được 8%`, cost: from('ba'), need: ['cham'] },
  { id: 'phan', icon: '↩', name: 'Vỏ phản xạ', group: 'Neutron', max: 3, desc: () => 'Neutron tới thành lò thì bật ngược vào thêm một lần', cost: from('phan'), need: ['cham'] },
  { id: 'doi', icon: 'k', name: 'Chuỗi dài', group: 'Neutron', max: 10, desc: (l) => `Mỗi đời sau cho thêm ${3 + l * 2}% năng lượng, mua thêm được 2%`, cost: from('doi'), need: ['ba'] },
  { id: 'tam', icon: '◎', name: 'Tầm gom rộng', group: 'Bẫy gom', max: 7, desc: () => 'Bẫy gom hạt từ xa hơn', cost: from('tam') },
  { id: 'lau', icon: '⏳', name: 'Bẫy khoẻ', group: 'Bẫy gom', max: 7, desc: () => 'Giữ được lâu hơn 0,4 giây', cost: from('lau'), need: ['tam'] },
  { id: 'sac', icon: '↻', name: 'Sạc bẫy nhanh', group: 'Bẫy gom', max: 7, desc: () => 'Bẫy hồi sức nhanh hơn 30%', cost: from('sac'), need: ['tam'] },
  { id: 'moi', icon: '✦', name: 'Nguồn mồi mạnh', group: 'Bẫy gom', max: 6, desc: (l) => `Mỗi lần mồi bắn ${5 + l} neutron`, cost: from('moi') },
  { id: 'ca', icon: '⏱', name: 'Ca dài hơn', group: 'Vận hành', max: 8, desc: (l) => `Ca ${20 + l * 3} giây, mua thêm được 3 giây`, cost: from('ca') },
  { id: 'mat', icon: '❄', name: 'Bơm làm mát', group: 'Vận hành', max: 9, desc: () => 'Lò nguội nhanh hơn, mồi dồn không bị tự dập', cost: from('mat') },
  { id: 'tu', icon: '⚙', name: 'Máy tự mồi', group: 'Vận hành', max: 6, desc: (l) => (l ? `Cứ ${vn(8 - l, 0)} giây máy tự mồi ở chỗ đông hạt nhất` : 'Máy tự mồi thay bạn, cứ 7 giây một lần'), cost: from('tu'), need: ['ca'] },
  { id: 'dem', icon: '☾', name: 'Tổ trực đêm', group: 'Vận hành', max: 5, desc: (l) => `Bạn tắt máy thì lò vẫn chạy ${vn((l + 1) * 0.4, 1)}% công suất, tối đa 8 giờ`, cost: from('dem'), need: ['tu'] },
];

/** Nhà máy điện: ca ngắn, kiếm năng lượng, mua nâng cấp, mở lò lớn hơn. */
export class NhaMay extends Campaign<DayChuyenSim> {
  readonly dir = 'idle';
  readonly title = 'Nhà máy dây chuyền';
  readonly pitch = 'Mỗi ca chừng 20 giây, không có thua. Tách càng nhiều hạt càng nhiều năng lượng, rồi đem mua nâng cấp để ca sau nổ to hơn. Đủ mức thì mở lò mới.';
  readonly how = [
    'Giữ chuột để gom hạt, thả ra để mồi. Trong một ca mồi bao nhiêu lần cũng được.',
    'Chuỗi càng nhiều đời càng lời. Hệ số k trên 1 thì phản ứng tự chạy.',
    'Nhiệt đầy thì lò tự dập 3 giây. Muốn mồi dồn thì mua thêm bơm làm mát.',
    'Lò sau đáng giá gấp ba lò trước nhưng có thêm một rắc rối.',
    'Có tổ trực đêm thì tắt máy lò vẫn chạy, gom tối đa 8 giờ. Không vào chơi cũng không mất gì.',
  ];
  override readonly coin = { icon: '⚡', name: 'năng lượng' };
  override get playLabel(): string { return 'Vào ca'; }
  override readonly stagesLabel = 'Các lò';
  override readonly hud = [{ key: 'left', label: 'Còn' }, { key: 'energy', label: 'Năng lượng' }, { key: 'chain', label: 'Chuỗi' }];
  readonly stages: Stage[] = REACTORS.map((r, i) => ({ id: r.id, name: r.name, note: `${r.note}. Mốc: ${this.big(GOALS[i] ?? 0)}`, group: 'Lò phản ứng', need: i ? [REACTORS[i - 1].id] : undefined }));
  override readonly upgrades = UPS;

  private big(v: number): string { return v < 1e6 ? v.toLocaleString('vi-VN') : v < 1e9 ? `${vn(v / 1e6, 1)} triệu` : `${vn(v / 1e9, 1)} tỉ`; }

  config(r: Reactor): Plant {
    const l = (id: string): number => this.lv(id);
    const t = r.twist ?? {};
    return {
      secs: 20 + l('ca') * 3, cores: 26 + l('day') * 4 + (t.cores ?? 0), feed: 5 * 1.25 ** l('nap'), value: r.value * 1.25 ** l('giau'), gold: l('vang') * 0.02,
      slow: 1 + l('cham') * 0.09, third: Math.min(0.95, 0.25 + l('ba') * 0.08 + (t.third ?? 0)), bounce: l('phan'), chain: 0.03 + l('doi') * 0.02,
      reach: 170 + l('tam') * 22, trap: 1.8 + l('lau') * 0.4, regen: 0.7 * 1.3 ** l('sac'), cool: Math.max(0.04, 0.12 + l('mat') * 0.07 + (t.cool ?? 0)),
      auto: l('tu') ? 8 - l('tu') : 0, seeds: 5 + l('moi'), xenon: t.xenon ?? 0, fert: t.fert ?? 0, fast: t.fast ?? 1, flow: t.flow ?? 0, rods: t.rods ?? 0,
    };
  }
  private mark(r: Reactor): number { return GOALS[REACTORS.indexOf(r)] ?? 1; }
  private of(s: Stage): Reactor { return REACTORS.find((r) => r.id === s.id) ?? REACTORS[0]; }
  /** Đang kiếm tiền ở lò nào cũng là lò đắt nhất mở được. */
  override next(): Stage { return [...this.stages].reverse().find((s) => this.open(s)) ?? this.stages[0]; }
  override goal(): string {
    const r = this.of(this.next());
    const n = this.starsOf(r.id);
    return n >= 3 ? 'Mọi lò đều ba sao. Bạn là kĩ sư trưởng' : `${r.name}: một ca đạt ${this.big(this.mark(r) * [1, 2, 5][n])} để ${n ? 'thêm sao' : 'mở lò kế tiếp'}`;
  }
  override away(secs: number): number {
    const best = Math.max(0, ...Object.values(this.save.best));
    return (best / (20 + this.lv('ca') * 3)) * Math.min(secs, 8 * 3600) * 0.004 * this.lv('dem');
  }
  protected arm(s: Stage): void { this.sim.plant = this.config(this.of(s)); }
  protected disarm(): void { this.sim.plant = null; this.sim.prime(); }
  protected pay(s: Stage): Payout {
    const e = Math.round(this.sim.energy);
    const g = this.mark(this.of(s));
    const stars = e >= g * 5 ? 3 : e >= g * 2 ? 2 : e >= g ? 1 : 0;
    return { money: e, stars, lines: stars < 3 ? [`Còn ${this.big(Math.ceil(g * [1, 2, 5][stars] - e))} nữa là ${stars ? 'thêm một sao' : 'mở được lò kế tiếp'}`] : ['Đủ ba sao ở lò này'] };
  }
}
