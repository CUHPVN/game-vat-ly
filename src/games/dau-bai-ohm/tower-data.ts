/** Dữ liệu của chế độ leo tháp: lá đặc biệt, linh kiện, quái, sự kiện. Không có luật chơi ở đây. */

/** Lá nào không phải điện trở thường thì mang mã từ 100 trở lên. */
export const K = { chay: 100, tu: 101, cuon: 102, diot: 103, pin: 104, led: 105, ntc: 110 } as const;
/** tag là hai dòng ngắn in trên lá; atk và def là lời đầy đủ khi chọn lá. */
export interface Special { name: string; short: string; atk: string; def: string; tag: [string, string]; tint: string }
export const SPECIAL: Record<number, Special> = {
  [K.chay]: { name: 'Lá cháy', short: 'CHÁY', atk: 'vô dụng', def: 'vô dụng', tag: ['vô dụng', ''], tint: '#6B625A' },
  [K.tu]: { name: 'Tụ điện', short: 'TỤ', atk: 'nạp +9 cho đòn sau', def: 'đỡ 4 Ω', tag: ['đòn sau +9', 'đỡ 4 Ω'], tint: '#2F6FDB' },
  [K.cuon]: { name: 'Cuộn cảm', short: 'CUỘN', atk: '2 A mỗi lượt đã qua', def: 'đỡ 10 Ω, đòn vọt mạnh lên thì 30 Ω', tag: ['mạnh dần', 'đỡ 10–30 Ω'], tint: '#B8651B' },
  [K.diot]: { name: 'Điôt', short: 'ĐIÔT', atk: 'xuyên vỏ giáp', def: 'dội lại 5 sát thương', tag: ['xuyên vỏ', 'dội lại 5'], tint: '#3B4650' },
  [K.pin]: { name: 'Pin phụ', short: 'PIN', atk: 'thêm 6 V cho mạch', def: 'đỡ 0 Ω', tag: ['thêm 6 V', 'đỡ 0 Ω'], tint: '#1E8A5B' },
  [K.led]: { name: 'Đèn LED', short: 'LED', atk: '+3, lượt sau rút thêm', def: 'đỡ 3 Ω', tag: ['+3, thêm lá', 'đỡ 3 Ω'], tint: '#C8372D' },
};
/** Nhiệt điện trở: mỗi lần cho dòng chạy qua là nóng lên, điện trở giảm một nấc. */
export const NTC = [12, 6, 4, 3, 2];
export const isNtc = (r: number): boolean => r >= K.ntc && r < K.ntc + NTC.length;
/** Điện trở thật của một lá, không phải điện trở thì trả về 0. */
export const ohms = (r: number): number => (isNtc(r) ? NTC[r - K.ntc] : r < 100 ? r : 0);
export const cardName = (r: number): string => (r === 0 ? 'Biến trở' : isNtc(r) ? 'Nhiệt điện trở' : SPECIAL[r]?.name ?? `Điện trở ${r} Ω`);
export const cardIcon = (r: number): string => (r === 0 ? 'VR' : isNtc(r) ? 'NTC' : SPECIAL[r]?.short ?? `${r} Ω`);
export const cardDesc = (r: number): string => {
  if (r === 0) return 'Đánh: tự chỉnh cho vừa khít cầu chì, tối đa 6 A. Đỡ: 12 Ω.';
  if (isNtc(r)) return 'Bắt đầu 12 Ω. Mỗi lần đem đánh thì nóng lên, điện trở tụt một nấc: 6, 4, 3, 2 Ω.';
  const s = SPECIAL[r];
  if (s) return `Đánh: ${s.atk}. Đỡ: ${s.def.replace('đỡ ', '')}.`;
  return `Đánh: góp ${(12 / r).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} A. Đỡ: thêm ${r} Ω.`;
};

export interface Relic { id: string; icon: string; name: string; desc: string; boss?: boolean; xp?: number }
/** xp: số tầng phải leo tổng cộng thì linh kiện mới xuất hiện trong tháp. Đây là mở thêm lựa chọn, không phải mạnh lên. */
export const RELICS: Relic[] = [
  { id: 'ampe', icon: 'A', name: 'Ampe kế vàng', desc: 'Mỗi lần khít cầu chì hồi 2 máu.' },
  { id: 'den', icon: 'ĐP', name: 'Đèn pin', desc: 'Lượt đầu mỗi trận rút thêm 2 lá.' },
  { id: 'ung', icon: 'Ω', name: 'Ủng cao su', desc: 'Cơ thể thêm 3 Ω, đòn nào cũng nhẹ đi.' },
  { id: 'hop', icon: '♥', name: 'Hộp cứu thương', desc: 'Thắng trận nào hồi thêm 4 máu trận đó.' },
  { id: 'nam', icon: 'N', name: 'Nam châm hút xu', desc: 'Tiền thưởng nhiều hơn 35%.' },
  { id: 'onap', icon: '≈', name: 'Ổn áp', desc: 'Cầu chì không bao giờ dưới 9 A.' },
  { id: 'bac', icon: 'Ag', name: 'Dây bạc', desc: 'Mỗi lá 2 Ω hoặc 1 Ω đem đánh thêm 3 sát thương.' },
  { id: 'role', icon: 'RL', name: 'Rơ le', desc: 'Lượt nào không đánh thì được thêm 14 Ω để đỡ.' },
  { id: 'kim', icon: 'K', name: 'Kìm cách điện', desc: 'Đòn chỉ lấy 1 hay 2 máu thì chặn hẳn.' },
  { id: 'congto', icon: 'kWh', name: 'Công tơ', desc: 'Trong một trận, mỗi lần khít làm các đòn sau thêm 2 sát thương.' },
  { id: 'thu', icon: '⚡', name: 'Cột thu lôi', desc: 'Đòn trên 100 V yếu đi 40%.' },
  { id: 'soi', icon: 'SĐ', name: 'Sợi đốt', desc: 'Đánh bằng bốn lá trở lên thì thêm 7 sát thương.' },
  { id: 'quat', icon: 'Q', name: 'Quạt tản nhiệt', desc: 'Nổ cầu chì mất nhiều nhất 2 máu.' },
  { id: 'cau', icon: 'CD', name: 'Cầu điôt', desc: 'Địch đánh trúng bạn thì bị dội lại 4.' },
  { id: 'mot', icon: '1', name: 'Mạch một nhánh', desc: 'Đánh đúng một lá điện trở thì ×1,6.' },
  { id: 'bang', icon: '+', name: 'Băng dính đen', desc: 'Máu tối đa thêm 12.' },
  { id: 'gom', icon: 'C', name: 'Tụ gốm', desc: 'Mỗi lá tụ nạp thêm 7.', xp: 12 },
  { id: 'ferit', icon: 'L', name: 'Lõi ferit', desc: 'Cứ lượt thứ ba rút thêm 2 lá.', xp: 12 },
  { id: 'nhiet', icon: '°C', name: 'Nhiệt kế', desc: 'Dưới nửa máu thì sát thương ×1,35.', xp: 12 },
  { id: 'acquy', icon: '24V', name: 'Ắc quy', desc: 'Lượt đầu mỗi trận mạch có 24 V thay vì 12 V.', xp: 45 },
  { id: 'vrtui', icon: 'VR', name: 'Biến trở bỏ túi', desc: 'Đầu trận có sẵn thêm một biến trở trên tay.', xp: 45 },
  { id: 'lup', icon: '4', name: 'Kính lúp', desc: 'Sau trận được chọn trong bốn lá thay vì ba.', xp: 45 },
  { id: 'han', icon: 'MH', name: 'Mỏ hàn', desc: 'Gỡ lá ở chợ chỉ còn nửa giá. Lá cháy tự biến mất sau trận.', xp: 100 },
  { id: 'sao', icon: 'Y', name: 'Đấu hình sao', desc: 'Có cả đánh lẫn đỡ trong một lượt thì thêm 4 sát thương và 4 Ω.', xp: 100 },
  { id: 'bcc', icon: '+4', name: 'Cầu chì công nghiệp', desc: 'Cầu chì thêm 4 A. Cơ thể bớt 1 Ω.', boss: true },
  { id: 'btay', icon: '+1', name: 'Tay máy', desc: 'Mỗi lượt thêm 1 lá. Chợ đắt hơn nửa.', boss: true },
  { id: 'bduc', icon: '×2', name: 'Lò đúc', desc: 'Khít cầu chì thành ×2. Máu tối đa bớt 12.', boss: true },
  { id: 'bxc', icon: '~', name: 'Dòng xoay chiều', desc: 'Cầu chì lượt lẻ thêm 9 A, lượt chẵn bớt 1 A.', boss: true },
  { id: 'bsu', icon: 'SỨ', name: 'Sứ cách điện', desc: 'Mỗi lượt được thêm 9 Ω. Không hồi máu sau trận thường.', boss: true },
  { id: 'bdt', icon: '2×', name: 'Dây đôi', desc: 'Lá đầu tiên đem đánh mỗi lượt tính hai lần. Rút ít hơn 1 lá.', boss: true },
];
export const RELIC = new Map(RELICS.map((r) => [r.id, r]));

export interface Kit { id: string; icon: string; name: string; desc: string; deck: number[]; relic: string; xp: number }
export const KITS: Kit[] = [
  { id: 'tho', icon: 'Ω', name: 'Thợ điện', desc: 'Bộ bài cân bằng, có Ampe kế vàng.', deck: [12, 12, 12, 6, 6, 6, 4, 4, 3, 3, 2, 24], relic: 'ampe', xp: 0 },
  { id: 'pin', icon: 'PIN', name: 'Thợ pin', desc: 'Hai lá pin phụ, đánh rất đau nhưng khó khít. Có Ổn áp.', deck: [12, 12, 12, 6, 6, 4, 4, 4, 24, 24, K.pin, K.pin], relic: 'onap', xp: 25 },
  { id: 'tu', icon: 'C', name: 'Thợ tụ', desc: 'Nạp một lượt, phóng một lượt. Có Tụ gốm.', deck: [12, 12, 12, 6, 6, 4, 4, 3, 24, K.tu, K.tu, K.cuon], relic: 'gom', xp: 70 },
];
export const UNLOCKS: { at: number; what: string }[] = [
  { at: 12, what: 'ba linh kiện mới' }, { at: 25, what: 'bộ bài Thợ pin' }, { at: 45, what: 'ba linh kiện mới' }, { at: 70, what: 'bộ bài Thợ tụ' }, { at: 100, what: 'hai linh kiện mới' },
];

/** grow: mỗi lượt đánh mạnh thêm từng ấy vôn. thorn: đánh nó thì bị giật lại. mirror: đòn không khít chỉ còn nửa. alt: lượt lẻ mạch 24 V. */
export interface Foe {
  name: string; note: string; art: string; hp: number; volts: number[];
  armor?: number; gnaw?: number; gnawUp?: number; steal?: boolean; grow?: number; regen?: number; thorn?: number; freeze?: number; mirror?: boolean; burn?: number; alt?: boolean; wild?: boolean; drain?: boolean; revive?: number;
}
export const FOES: { normal: Foe[]; elite: Foe[]; boss: Foe[] }[] = [
  {
    normal: [
      { name: 'Đốm Tĩnh Điện', note: 'Dễ thôi, làm quen nhé', art: 'spark', hp: 23, volts: [19, 26] },
      { name: 'Chuột Cắn Dây', note: 'Gặm cầu chì: giới hạn giảm 2 A', art: 'mouse', hp: 30, volts: [26, 33], gnaw: 2 },
      { name: 'Rùa Cách Điện', note: 'Vỏ dày: mỗi đòn trừ 3', art: 'turtle', hp: 28, volts: [31, 38], armor: 3 },
      { name: 'Đom Đóm Chập Chờn', note: 'Mỗi lượt đánh mạnh thêm 7 V', art: 'fly', hp: 34, volts: [17], grow: 7 },
      { name: 'Nhím Cực Nhọn', note: 'Đánh nó là bị giật lại 2 máu', art: 'hedge', hp: 30, volts: [24, 31], thorn: 2 },
    ],
    elite: [
      { name: 'Cú Chập Mạch', note: 'Lượt thứ ba đánh gấp đôi', art: 'owl', hp: 60, volts: [38, 45, 109] },
      { name: 'Cua Kẹp Điện', note: 'Vỏ trừ 4 mỗi đòn. Điôt xuyên được', art: 'crab', hp: 46, volts: [42, 50], armor: 4 },
    ],
    boss: [
      { name: 'Trạm Biến Áp Điên', note: 'Lượt lẻ nó tăng áp: mạch của bạn lên 24 V', art: 'trafo', hp: 101, volts: [45, 61], alt: true },
      { name: 'Vua Chuột', note: 'Mỗi lượt gặm thêm 1 A cầu chì, tối đa 4', art: 'mouse', hp: 97, volts: [42, 54, 71], gnawUp: 1 },
    ],
  },
  {
    normal: [
      { name: 'Ma Rò Điện', note: 'Mỗi lượt giấu mất 1 lá bài', art: 'ghost', hp: 52, volts: [42, 51], steal: true },
      { name: 'Sứa Phóng Điện', note: 'Đánh nó là bị giật lại 3 máu', art: 'jelly', hp: 50, volts: [38, 49], thorn: 3 },
      { name: 'Dơi Hút Pin', note: 'Lấy được bao nhiêu máu thì hồi gấp đôi', art: 'bat', hp: 56, volts: [44, 53], drain: true },
      { name: 'Thằn Lằn Băng', note: 'Mỗi lượt đóng băng 1 lá trên tay', art: 'lizard', hp: 44, volts: [40, 48], freeze: 1 },
      { name: 'Mối Gặm Mạch', note: 'Mỗi lượt gặm thêm 1 A cầu chì, tối đa 4', art: 'mouse', hp: 50, volts: [40, 48], gnawUp: 1 },
      { name: 'Khỉ Nghịch Cầu Dao', note: 'Cầu chì nhảy lung tung từ 4 tới 14 A', art: 'monkey', hp: 60, volts: [44, 57], wild: true },
    ],
    elite: [
      { name: 'Gương Siêu Dẫn', note: 'Đòn không khít cầu chì chỉ còn một nửa', art: 'mirror', hp: 82, volts: [49, 59, 72], mirror: true },
      { name: 'Nấm Khét', note: 'Mỗi hai lượt nhét một lá cháy vào bộ bài', art: 'shroom', hp: 90, volts: [51, 63], burn: 2 },
    ],
    boss: [
      { name: 'Lươn Điện', note: 'Cứ lượt thứ ba là phóng điện cực mạnh', art: 'eel', hp: 165, volts: [51, 63, 180] },
      { name: 'Cá Đuối Điện', note: 'Mỗi lượt đánh mạnh thêm 9 V và hồi 4 máu', art: 'ray', hp: 140, volts: [46], grow: 9, regen: 4 },
    ],
  },
  {
    normal: [
      { name: 'Bò Tót Cao Thế', note: 'Mỗi lượt đánh mạnh thêm 14 V', art: 'bull', hp: 81, volts: [58], grow: 14 },
      { name: 'Robot Quá Nhiệt', note: 'Vỏ trừ 6 mỗi đòn', art: 'robot', hp: 71, volts: [69, 81], armor: 6 },
      { name: 'Ma Hồ Quang', note: 'Đóng băng 1 lá, mỗi đòn trừ 2', art: 'ghost', hp: 65, volts: [58, 69], armor: 2, freeze: 1 },
      { name: 'Sứa Chúa', note: 'Giật lại 4 máu, mỗi lượt hồi 5', art: 'jelly', hp: 65, volts: [57, 70], thorn: 4, regen: 5 },
      { name: 'Phượng Hồ Quang', note: 'Gục một lần rồi cháy lại với nửa máu', art: 'phoenix', hp: 50, volts: [62, 73], revive: 0.5 },
    ],
    elite: [
      { name: 'Hổ Sấm', note: 'Cứ lượt thứ hai là vồ gấp đôi', art: 'tiger', hp: 113, volts: [63, 145] },
      { name: 'Gương Hai Mặt', note: 'Đòn không khít chỉ còn nửa, đánh trúng bị giật lại 3', art: 'mirror', hp: 108, volts: [74, 86], mirror: true, thorn: 3 },
    ],
    boss: [
      { name: 'Thần Sét', note: 'Trùm: cứ lượt thứ ba là giáng sét', art: 'thunder', hp: 210, volts: [74, 88, 255], armor: 2 },
      { name: 'Rồng Hồ Quang', note: 'Mỗi lượt mạnh thêm 12 V, gục rồi còn dậy một lần', art: 'dragon', hp: 140, volts: [64, 73], grow: 12, revive: 0.45 },
    ],
  },
];

/** Bậc tháp: mỗi bậc thêm một điều khó, giữ nguyên các điều trước. */
export const RANKS: { name: string; note: string }[] = [
  { name: 'Bậc 1', note: 'Tháp như thường. Hạ Thần Sét là xong' },
  { name: 'Bậc 2', note: 'Quái thường nhiều máu hơn 10%' },
  { name: 'Bậc 3', note: 'Quái đánh mạnh hơn 10%' },
  { name: 'Bậc 4', note: 'Trùm nhiều máu hơn 15%' },
  { name: 'Bậc 5', note: 'Nghỉ chỉ hồi 22% máu thay vì 30%' },
  { name: 'Bậc 6', note: 'Bộ bài có sẵn một lá cháy' },
  { name: 'Bậc 7', note: 'Tiền thưởng ít hơn 25%' },
  { name: 'Bậc 8', note: 'Bắt đầu với máu tối đa ít hơn 6' },
  { name: 'Bậc 9', note: 'Quái đánh mạnh hơn 10% nữa' },
  { name: 'Bậc 10', note: 'Phải hạ hai trùm cuối liên tiếp' },
];
