/** Lối chơi của từng game, dùng để tìm game giống nhau. Khớp với bảng phân hướng ở src/longmode/data.ts (có bài kiểm tra). */
const LISTS = {
  roguelike: 'dau-bai-ohm bai-vecto bi-dien cong-huong',
  roguelite: 'bay-nhieu sung-giat vuon-dien hai-dang doan-electron tau-ngam ran-dong du-cat-canh doi-dan-duong',
  idle: 'day-chuyen lang-sang tha-tu co-la-dinh',
  simulator: 'giu-nhip bep-dien tiem-vong-mau phu-song tram-bien-ap benh-vien-dien dem-tiec doi-nang-luong truy-na dong-dat cau-ca do-kim-loai lan-xanh xe-trung hai-quan san-anh',
  puzzle: 'chay-tau gon-culong san-dien xep-mach tau-luon co-nam-cham bi-bang trung-hoa vit-qua-dam cap-quang bap-benh khu-pho nup-bong guong-doi trom-lissajous',
  nut: 'dao-cuc lat-song nhay-tu vuot-ai thap-banh canh-cut dua-pin danh-lua phanh-tu tha-keo quy-dao vuon-du voi-guoc ca-noc',
  nhip: 'chai-hat dan-bau luot-song dong-co dien-bao',
  kheo: 'cau-tu san-sam loc-bui do-song bong-ban-lc ech-song chem-mau ca-ban tha-hang vo-dap chim-chum guong-ma',
  hop: 'nam-giay',
} as const;
export type Kind = keyof typeof LISTS;
export const KIND: Record<string, Kind> = Object.fromEntries((Object.keys(LISTS) as Kind[]).flatMap((k) => LISTS[k].split(' ').map((s) => [s, k])));
