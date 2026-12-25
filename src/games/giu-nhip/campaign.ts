import { Campaign, type Payout, type Stage, type Upgrade } from '../../core/campaign';
import { vn } from '../../core/types';
import { PRICE } from './prices';
import { loadOf, PLOTS, seasonOf, SEASONS } from './shifts';
import type { GiuNhipSim, Shift } from './sim';

const from = (id: string) => (lv: number): number => PRICE[id]?.[lv] ?? Infinity;
const UPS: Upgrade[] = [
  { id: 'lohoi', icon: '♨', name: 'Lò hơi mềm', group: 'Nhà máy', max: 6, desc: (l) => `Nhiệt điện đổi ${vn(26 * 1.22 ** l, 0)} MW mỗi giây, mua thêm nhanh hơn 22%`, cost: from('lohoi') },
  { id: 'than2', icon: '+', name: 'Tổ máy than mới', group: 'Nhà máy', max: 4, desc: (l) => `Nhiệt điện tối đa ${500 + l * 110} MW, mua thêm được 110`, cost: from('than2') },
  { id: 'dap', icon: '💧', name: 'Nâng đập', group: 'Nhà máy', max: 6, desc: () => 'Cùng một lượng điện, thuỷ điện tốn ít nước hơn 11%', cost: from('dap') },
  { id: 'tuabin', icon: '+', name: 'Tua bin nước mới', group: 'Nhà máy', max: 4, desc: (l) => `Thuỷ điện tối đa ${300 + l * 60} MW, mua thêm được 60`, cost: from('tuabin'), need: ['dap'] },
  { id: 'khi2', icon: '+', name: 'Tua bin khí mới', group: 'Nhà máy', max: 4, desc: (l) => `Điện khí tối đa ${200 + l * 70} MW, mua thêm được 70`, cost: from('khi2') },
  { id: 'banhda', icon: '🎡', name: 'Bánh đà', group: 'Giữ nhịp', max: 5, desc: () => 'Rôto nặng hơn, tần số trôi chậm lại 14%', cost: from('banhda') },
  { id: 'pin', icon: '🔋', name: 'Pin lưu trữ', group: 'Giữ nhịp', max: 6, desc: (l) => `Tự bù chênh lệch tới ${20 + l * 6} MW, mua thêm được 6`, cost: from('pin') },
  { id: 'dubao', icon: '👁', name: 'Đài dự báo', group: 'Giữ nhịp', max: 5, desc: (l) => `Nhìn trước ${14 + l * 2} giây, mua thêm được 2 giây`, cost: from('dubao') },
  { id: 'baotri', icon: '🔧', name: 'Đội bảo trì', group: 'Giữ nhịp', max: 5, desc: () => 'Nhà máy hỏng được sửa xong sớm hơn 13%', cost: from('baotri') },
  { id: 'kep', icon: '♥', name: 'Đường dây kép', group: 'Giữ nhịp', max: 3, desc: (l) => `Chịu được ${3 + l} lần mất điện mới rã lưới, mua thêm một lần`, cost: from('kep') },
  { id: 'troi', icon: '☀', name: 'Cánh đồng pin mặt trời', group: 'Nắng và gió', max: 6, desc: (l) => `Thêm ${l * 28} MW nắng không tốn nhiên liệu, mua thêm được 28. Mây che là mất`, cost: from('troi') },
  { id: 'gio', icon: '🌀', name: 'Trang trại gió', group: 'Nắng và gió', max: 6, desc: (l) => `Thêm ${l * 26} MW gió, mua thêm được 26. Thổi cả ban đêm`, cost: from('gio'), need: ['troi'] },
  { id: 'kho', icon: '⇅', name: 'Kho pin lớn', group: 'Nắng và gió', max: 6, desc: (l) => `Trưa tự nạp ${l * 35} MW, tối xả ra lại từng ấy, mua thêm được 35. Bán đúng giờ đắt`, cost: from('kho'), need: ['troi', 'pin'] },
  { id: 'thanre', icon: '−₫', name: 'Than hợp đồng dài', group: 'Buôn bán', max: 5, desc: () => 'Than rẻ hơn 5%', cost: from('thanre') },
  { id: 'chutrinh', icon: '−₫', name: 'Chu trình hỗn hợp', group: 'Buôn bán', max: 5, desc: () => 'Tận dụng khí thải, điện khí rẻ hơn 10%', cost: from('chutrinh'), need: ['khi2'] },
  { id: 'ban', icon: '₫', name: 'Phòng bán điện', group: 'Buôn bán', max: 6, desc: () => 'Bán được giá hơn 3%', cost: from('ban') },
];
const OFFERS = [
  { icon: '🏭', title: 'Xưởng gạch', from: 8, to: 16, dem: 55, bonus: 1.4 }, { icon: '🧊', title: 'Kho lạnh', from: 1, to: 23, dem: 35, bonus: 1.6 }, { icon: '🎡', title: 'Công viên tối', from: 17, to: 22, dem: 70, bonus: 1.8 },
  { icon: '🚆', title: 'Tàu điện', from: 6, to: 20, dem: 60, bonus: 2.1 }, { icon: '⚙️', title: 'Xưởng thép ca đêm', from: 0.5, to: 6, dem: 90, bonus: 1.5 }, { icon: '🎤', title: 'Đêm nhạc', from: 19, to: 22, dem: 100, bonus: 2.2 },
];

/** Nghề điều độ: 48 ca trực trong hai năm. Bán điện, trả tiền nhiên liệu, đem lãi đi đầu tư. */
export class DieuDo extends Campaign<GiuNhipSim> {
  readonly dir = 'simulator';
  readonly title = 'Nghề điều độ';
  readonly pitch = 'Bốn mươi tám ca trực trong hai năm. Mỗi ca là một ngày 24 giờ với một chuyện của riêng nó. Bán điện lấy tiền, trả tiền than khí, rồi quyết định đầu tư vào đâu trước. Sang năm hai, lò than nghỉ hưu dần và bạn phải giữ nhịp bằng nắng, gió, nước.';
  readonly how = [
    'Vẫn ba cần gạt như ván thường. Đường trắng là lượng điện sắp cần trong những giờ tới.',
    'Than rẻ mà chậm. Khí nhanh mà đắt. Nước gần như không mất tiền nhưng hồ có hạn. Lãi hay lỗ nằm ở cách bạn chia phần.',
    'Từ 17 đến 20 giờ điện bán đắt hơn gần một nửa. Để dành nước hồ cho lúc đó.',
    'Pin mặt trời và gió chạy không tốn nhiên liệu, nhưng mây che hay gió lặng thì bạn phải bù ngay.',
    'Một sao: giữ lưới tới hết ca. Hai sao: tần số xanh 85% thời gian. Ba sao: 96% và không mất điện lần nào.',
    'Giá điện, giá than ở đây là số tròn cho dễ chơi, không phải số thật.',
  ];
  override readonly coin = { icon: '₫', name: 'triệu đồng' };
  override get playLabel(): string { return 'Nhận ca'; }
  override readonly stagesLabel = 'Lịch trực';
  override readonly upgradesLabel = 'Đầu tư';
  override readonly hud = [{ key: 'clock', label: 'Lúc' }, { key: 'profit', label: 'Lãi (tỉ)' }, { key: 'green', label: 'Xanh' }, { key: 'lake', label: 'Hồ' }, { key: 'hearts', label: 'Lưới' }];
  override readonly upgrades = UPS;
  readonly stages: Stage[] = PLOTS.map((p, i) => ({ id: `s${i + 1}`, name: p.name, note: p.note, group: `${i < 32 ? 'Năm đầu' : 'Năm hai'}, ${SEASONS[seasonOf(i)].name.toLowerCase()}`, need: i ? [`s${i}`] : undefined }));

  override goal(): string {
    const s = this.next();
    return `${s.name}: ${s.note}`;
  }
  override facts(): string[] { const f = this.save.flags; return [`Bán ${Math.round(f.sold ?? 0).toLocaleString('vi-VN')} tỉ tiền điện, để mất điện ${f.outs ?? 0} lần`, `Giữ tần số xanh ${Math.round((f.green ?? 0) / 60)} phút`]; }

  config(st: Stage): Shift {
    const i = this.stages.indexOf(st);
    const p = PLOTS[i];
    const q = SEASONS[seasonOf(i)];
    const l = (id: string): number => this.lv(id);
    const wave = 1 + Math.min(32, i) * 0.06;
    const mend = 0.87 ** l('baotri');
    const offers = i < 2 ? [] : [0, 1].map((k) => { const o = OFFERS[(i * 5 + k * 3 + (i >> 3)) % OFFERS.length]; const bonus = o.bonus * wave; return { ...o, dem: Math.round(o.dem * (1 + i * 0.015)), bonus, desc: `Từ ${Math.floor(o.from)} tới ${Math.floor(o.to)} giờ thêm ${Math.round(o.dem * (1 + i * 0.015))} MW. Thưởng ${vn(bonus, 1)} tỉ.` }; });
    return {
      hour: p.hour ?? (i < 8 ? 5 : 5.8), peak: Math.round((i < 32 ? 430 + i * 29 : 1090 + (i - 32) * 16) * (p.k ?? 1)), load: loadOf(p, seasonOf(i)), sun: (p.sun ?? q.sun) + l('troi') * 28, wind: (p.wind ?? q.wind) + l('gio') * 26, gust: p.gust ?? 0.8, clouds: p.clouds ?? 0.35,
      rain: p.rain ?? q.rain, lake: p.lake ?? 90, events: p.events ?? [], faults: (p.faults ?? []).map((f) => ({ ...f, len: f.len * mend })),
      tops: [Math.round((500 + l('than2') * 110) * (p.coal ?? 1)), 300 + l('tuabin') * 60, 200 + l('khi2') * 70], ramps: [1.22 ** l('lohoi') * (p.ramp ?? 1), 1, 1], drain: 0.89 ** l('dap'),
      gov: 20 + l('pin') * 6, band: Math.max(0.28, 0.45 - i * 0.005), inertia: 1.14 ** l('banhda'), ahead: 14 + l('dubao') * 2, hearts: 3 + l('kep'), level: Math.min(8, 1 + (i >> 2)), store: l('kho') * 35, price: 2 * 1.03 ** l('ban'), cost: [1.35 * 0.95 ** l('thanre'), 0.35, 2.7 * 0.9 ** l('chutrinh')],
      bonus: 0, tint: q.tint, season: p.name, offers: offers.length ? [...offers, { icon: '✋', title: 'Không nhận', desc: 'Giữ lưới cho chắc.', from: 0, to: 0, dem: 0, bonus: 0 }] : [],
    };
  }
  protected arm(s: Stage): void { this.sim.shift = this.config(s); }
  protected disarm(): void { this.sim.shift = null; this.sim.prime(); }
  protected pay(_s: Stage, quit: boolean): Payout {
    const s = this.sim;
    const f = this.save.flags;
    f.sold = (f.sold ?? 0) + s.sold; f.outs = (f.outs ?? 0) + s.outs; f.green = (f.green ?? 0) + s.green;
    const full = !quit && s.phase === 'over' && s.hearts > 0;
    // Rã lưới hay bỏ ca vẫn được trả lương cứng và nửa phần lãi
    const money = Math.round((full ? Math.max(0.5, s.profit) : 0.4 + Math.max(0, s.profit) * 0.5) * 1000);
    const pct = s.t ? s.green / s.t : 0;
    const stars = !full ? 0 : pct >= 0.96 && !s.outs ? 3 : pct >= 0.85 ? 2 : 1;
    return { money, stars, lines: full && stars < 3 ? [stars === 1 ? 'Giữ xanh 85% thời gian là được hai sao' : 'Giữ xanh 96% và không mất điện là được ba sao'] : [] };
  }
}
