/** Các chặng đi từ bài lớp dưới tới mạch RLC, đúng thứ tự nên học. */
export const STAGES: { name: string; note: string }[] = [
  { name: 'Lò xo, âm và từ', note: 'Lớp 6 và 7. Lò xo giãn ra co lại, dao động tạo ra âm, dòng điện tạo ra từ trường.' },
  { name: 'Mạch điện đầu tiên', note: 'Lớp 8. Điện tích, mạch kín, đo I và U.' },
  { name: 'Điện trở, công suất, cảm ứng', note: 'Lớp 9. Mảnh ghép R, cách nam châm sinh ra dòng điện, điện xoay chiều và các nguồn điện sạch.' },
  { name: 'Dao động và sóng', note: 'Lớp 11. Cộng hưởng, tắt dần, giao thoa: những thứ mạch RLC cũng làm y như vậy.' },
  { name: 'Điện trường, tụ điện, nguồn điện', note: 'Lớp 11. Mảnh ghép C và nguồn nuôi cả mạch.' },
  { name: 'Từ trường và cảm ứng', note: 'Lớp 12. Mảnh ghép L, máy biến áp, sóng điện từ.' },
  { name: 'Mạch dao động RLC', note: 'Tài liệu Bài 4 và Chuyên đề lớp 12. Ráp mọi thứ lại.' },
];
