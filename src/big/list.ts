/** Hai game nhiều level. Tách riêng để trang chủ và máy chủ số liệu không phải tải cả nội dung hai game. */
export const BIG_LIST = [
  { slug: 'vet-sang', title: 'Vệt Sáng', levels: 20, seg: 'tay', genre: 'Uốn quỹ đạo, né nhiễu', tagline: 'Bạn là đốm sáng trên màn dao động kí. Vặn núm để uốn quỹ đạo, lách qua nhiễu và đổi chiều quay ngay tại cộng hưởng.' },
  { slug: 'ba-giong', title: 'Ba Giọng', levels: 20, seg: 'do', genre: 'Đẩy hộp giải đố', tagline: 'Loa phường hỏng, ba giọng hát lẫn vào nhau. Đẩy hộp tụ và cuộn dây vào đường sóng để nhà nào nghe đúng giọng nhà ấy.' },
] as const;
/** Số level của một game trong danh sách trên, game khác thì là 0. */
export const levelsOf = (slug: string): number => BIG_LIST.find((g) => g.slug === slug)?.levels ?? 0;
