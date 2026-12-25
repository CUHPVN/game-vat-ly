/** Biệt danh ghép từ hai danh sách có sẵn và một số, nên không lộ tên thật và không có tên bậy. Chỉ thêm vào cuối, đừng đổi thứ tự. */
export const ANIMALS = ['Cú Mèo', 'Cá Heo', 'Chồn Hương', 'Rùa Biển', 'Sóc Bay', 'Cáo Tuyết', 'Voi Con', 'Gấu Trúc', 'Tê Tê', 'Cò Trắng', 'Ong Mật', 'Mèo Mun', 'Nhím Xù', 'Sao La', 'Cánh Cụt', 'Hải Ly', 'Chim Sẻ', 'Cá Nóc', 'Kì Lân Biển', 'Vượn Cáo', 'Ếch Cây', 'Hươu Sao', 'Bạch Tuộc', 'Đom Đóm'] as const;
export const TRAITS = ['Lanh Lẹ', 'Tỉnh Bơ', 'Gan Dạ', 'Ham Chơi', 'Tò Mò', 'Vui Tính', 'Kiên Trì', 'Mê Ngủ', 'Khéo Tay', 'Hay Cười', 'Nhanh Trí', 'Điềm Đạm', 'Phiêu Lưu', 'Chăm Chỉ', 'Tinh Mắt', 'Háu Ăn'] as const;
/** Số thứ tự con vật, tính nết, và một số từ 1 tới 99. */
export type Nick = [number, number, number];
export const nick = ([a, b, c]: Nick): string => `${ANIMALS[a] ?? 'Bạn'} ${TRAITS[b] ?? 'Mới'} ${c}`;
export const isNick = (n: unknown): n is Nick => Array.isArray(n) && n.length === 3 && n.every(Number.isInteger) && n[0] >= 0 && n[0] < ANIMALS.length && n[1] >= 0 && n[1] < TRAITS.length && n[2] >= 1 && n[2] <= 99;
/** Mã nhóm: năm kí tự, bỏ những chữ dễ đọc nhầm. */
export const GROUP = /^[A-HJKMNP-Z2-9]{5}$/;
