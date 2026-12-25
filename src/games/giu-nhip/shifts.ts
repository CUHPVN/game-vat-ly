import type { Shift } from './sim';

/** Tải từng giờ so với đỉnh ngày. Dáng đường theo thói quen dùng điện: sáng sớm thấp, tối là đỉnh; mùa hè trưa chiều cũng cao vì điều hoà. */
const LOAD = {
  xuan: [0.52, 0.48, 0.46, 0.46, 0.5, 0.58, 0.68, 0.76, 0.8, 0.82, 0.82, 0.78, 0.7, 0.72, 0.76, 0.78, 0.8, 0.88, 1, 0.98, 0.92, 0.82, 0.7, 0.6],
  ha: [0.7, 0.66, 0.63, 0.62, 0.62, 0.66, 0.72, 0.82, 0.9, 0.95, 0.98, 0.97, 0.92, 0.95, 1, 1, 0.97, 0.94, 0.96, 0.97, 0.97, 0.94, 0.86, 0.77],
  thu: [0.54, 0.5, 0.48, 0.48, 0.5, 0.58, 0.68, 0.78, 0.84, 0.86, 0.85, 0.8, 0.72, 0.76, 0.8, 0.82, 0.84, 0.92, 1, 0.97, 0.9, 0.8, 0.7, 0.6],
  dong: [0.55, 0.5, 0.48, 0.48, 0.53, 0.66, 0.8, 0.88, 0.86, 0.82, 0.78, 0.76, 0.72, 0.72, 0.74, 0.78, 0.84, 0.95, 1, 0.97, 0.9, 0.8, 0.7, 0.62],
  tet: [0.6, 0.5, 0.42, 0.4, 0.4, 0.44, 0.5, 0.56, 0.6, 0.62, 0.62, 0.6, 0.55, 0.54, 0.55, 0.58, 0.64, 0.75, 0.86, 0.9, 0.95, 1, 1, 0.9],
};
export const SEASONS = [
  { key: 'xuan', name: 'Mùa xuân', tint: '#DDE9CF', sun: 20, wind: 0, rain: 1 }, { key: 'ha', name: 'Mùa hạ', tint: '#F3DFB4', sun: 45, wind: 0, rain: 0.75 },
  { key: 'thu', name: 'Mùa thu', tint: '#EBD3B0', sun: 30, wind: 25, rain: 1.35 }, { key: 'dong', name: 'Mùa đông', tint: '#D3DCE8', sun: 12, wind: 35, rain: 0.8 },
] as const;

export interface Plot {
  name: string; note: string;
  /** Đỉnh tải so với mức chung của ca đó, và số giây cho mỗi giờ trong ngày. */
  k?: number; hour?: number; load?: keyof typeof LOAD; clouds?: number; gust?: number; rain?: number; lake?: number; sun?: number; wind?: number; coal?: number; ramp?: number;
  events?: Shift['events']; faults?: Shift['faults'];
}
/** 48 ca trực trong hai năm, mỗi ca có một chuyện của riêng nó. */
export const PLOTS: Plot[] = [
  // Xuân
  { name: 'Ca đầu tiên', note: 'Ngày yên ả. Tập nhìn đường dự báo', hour: 3.6 },
  { name: 'Bữa sáng', note: 'Sáu giờ, cả phố cùng bật bếp', hour: 4, events: [{ from: 6, to: 7.6, name: 'Cả phố nấu bữa sáng', dem: 75 }] },
  { name: 'Mưa phùn', note: 'Hồ đầy. Dùng thuỷ điện cho đã', rain: 1.7, clouds: 0.8, events: [{ from: 11, to: 13, name: 'Mưa to, trời tối sầm', dem: 60 }] },
  { name: 'Chợ đêm', note: 'Đỉnh tối kéo dài hơn mọi hôm', events: [{ from: 19, to: 22.5, name: 'Chợ đêm lên đèn', dem: 95 }] },
  { name: 'Lò hơi trở chứng', note: 'Mười giờ sáng nhiệt điện hỏng', faults: [{ h: 10, i: 0, len: 8 }] },
  { name: 'Chung kết bóng đá', note: 'Hết hiệp là cả nước đun nước', events: [{ from: 20, to: 20.8, name: 'Hết hiệp một!', dem: 150 }, { from: 21.7, to: 22.5, name: 'Hết trận!', dem: 170 }, { from: 21, to: 21.7, name: 'Hiệp hai, ai cũng ngồi im', dem: -40 }] },
  { name: 'Xưởng thép thử lò', note: 'Lò hồ quang đóng ngắt liên tục', events: [{ from: 8, to: 9.4, name: 'Lò thép mẻ 1', dem: 120 }, { from: 11, to: 12.4, name: 'Lò thép mẻ 2', dem: 130 }, { from: 14, to: 15.4, name: 'Lò thép mẻ 3', dem: 140 }] },
  { name: 'Đêm giao thừa', note: 'Nhà máy nghỉ Tết, nửa đêm mới là đỉnh', load: 'tet', k: 0.95, events: [{ from: 19.5, to: 21, name: 'Nấu cỗ tất niên', dem: 90 }, { from: 22.4, to: 23, name: 'Đổ ra đường xem pháo hoa', dem: -130 }] },
  // Hạ
  { name: 'Nắng đầu hè', note: 'Trưa chiều cũng cao, không có lúc nghỉ' },
  { name: 'Bốn mươi mốt độ', note: 'Điều hoà chạy hết cỡ', k: 1.06, events: [{ from: 12, to: 16, name: 'Nóng 41 độ', dem: 110 }] },
  { name: 'Hồ cạn', note: 'Chỉ còn một phần ba hồ. Để dành cho tối', lake: 34, rain: 0.4 },
  { name: 'Cơn giông chiều', note: 'Nắng tắt trong vài phút', sun: 90, events: [{ from: 14.5, to: 16.5, name: 'Giông kéo tới, mất nắng', sun: -110, dem: -40 }, { from: 16.5, to: 18, name: 'Tạnh mưa, oi trở lại', dem: 80 }] },
  { name: 'Kẹt cửa nước', note: 'Thuỷ điện hỏng đúng giờ cao điểm', faults: [{ h: 17.5, i: 1, len: 8 }] },
  { name: 'Đêm oi', note: 'Khuya rồi mà tải không chịu xuống', events: [{ from: 21.5, to: 24, name: 'Không ai tắt điều hoà', dem: 130 }, { from: 0, to: 2, name: 'Đêm oi', dem: 60 }] },
  { name: 'Mây chạy', note: 'Pin mặt trời lên xuống theo từng đám mây', sun: 130, clouds: 0.95 },
  { name: 'Đỉnh mùa hè', note: 'Kỉ lục tải, tua bin khí lại hỏng', k: 1.1, events: [{ from: 13, to: 15.5, name: 'Kỉ lục nắng nóng', dem: 90 }], faults: [{ h: 14, i: 2, len: 8 }] },
  // Thu
  { name: 'Nước về', note: 'Hồ đầy ăm ắp. Xả đi kẻo phí', rain: 2.6 },
  { name: 'Khai trường', note: 'Sáng sớm đã bận', events: [{ from: 6, to: 8, name: 'Trường học mở cửa', dem: 110 }, { from: 11, to: 12, name: 'Tan trường', dem: -60 }] },
  { name: 'Gió mùa đầu tiên', note: 'Tua bin gió giật từng cơn', wind: 110, gust: 1.5 },
  { name: 'Bão số 5', note: 'Gió quá mạnh thì tua bin gió phải dừng', wind: 150, gust: 1, events: [{ from: 13, to: 19, name: 'Bão vào, tua bin gió tự dừng', wind: -95 }, { from: 15, to: 18, name: 'Nhiều nơi đóng cửa', dem: -70 }], faults: [{ h: 16, i: 1, len: 7 }] },
  { name: 'Rằm tháng Tám', note: 'Đèn lồng khắp phố', events: [{ from: 18.5, to: 22, name: 'Rước đèn', dem: 120 }] },
  { name: 'Bảo dưỡng lớn', note: 'Nhiệt điện chỉ còn hai phần ba công suất', coal: 0.66 },
  { name: 'Nhật thực', note: 'Mười giờ mặt trời biến mất, mười một giờ lại hiện', sun: 190, events: [{ from: 10, to: 11.4, name: 'Nhật thực!', sun: -230 }] },
  { name: 'Hai trận một ngày', note: 'Bóng đá trưa lẫn tối', events: [{ from: 12.5, to: 13.2, name: 'Hết hiệp trận trưa', dem: 150 }, { from: 20.5, to: 21.2, name: 'Hết hiệp trận tối', dem: 190 }, { from: 22.2, to: 23, name: 'Đi ngủ cả loạt', dem: -120 }] },
  // Đông
  { name: 'Rét đậm', note: 'Sáng tối đều bật sưởi', events: [{ from: 5.5, to: 8, name: 'Bình nóng lạnh buổi sáng', dem: 110 }, { from: 18, to: 21, name: 'Quạt sưởi', dem: 100 }] },
  { name: 'Than ướt', note: 'Lò hơi đổi công suất chậm một nửa', ramp: 0.5 },
  { name: 'Đứt đường dây', note: 'Chín giờ mất một phần tải, mười hai giờ nối lại', events: [{ from: 9, to: 12, name: 'Đứt dây, một tỉnh tách lưới', dem: -190 }, { from: 12, to: 13, name: 'Đóng điện trở lại', dem: 120 }] },
  { name: 'Trời đứng gió', note: 'Không nắng, không gió, chỉ còn ba cần gạt', sun: 0, wind: 0, clouds: 1, events: [{ from: 8, to: 18, name: 'Trời xám xịt, đứng gió', dem: 60 }] },
  { name: 'Tàu điện chạy thử', note: 'Mỗi lần đoàn tàu lăn bánh là tải nhảy vọt', events: [{ from: 7, to: 7.8, name: 'Tàu xuất bến', dem: 140 }, { from: 10, to: 10.8, name: 'Tàu xuất bến', dem: 150 }, { from: 13, to: 13.8, name: 'Tàu xuất bến', dem: 150 }, { from: 16, to: 16.8, name: 'Tàu xuất bến', dem: 160 }] },
  { name: 'Hồ đóng cửa', note: 'Sửa đập: hồ gần cạn, thuỷ điện chỉ cứu được vài lần', lake: 22, rain: 0.5, faults: [{ h: 13, i: 1, len: 8 }] },
  { name: 'Hoạ vô đơn chí', note: 'Hai nhà máy lần lượt hỏng', faults: [{ h: 8, i: 0, len: 8 }, { h: 18, i: 1, len: 7 }] },
  { name: 'Một năm tròn', note: 'Mọi chuyện của cả năm dồn vào một ngày', k: 1.08, sun: 120, wind: 90, clouds: 0.7, gust: 1.2, hour: 6.2, events: [{ from: 6, to: 7.5, name: 'Cả phố nấu bữa sáng', dem: 100 }, { from: 11, to: 12.4, name: 'Mây đen che kín', sun: -140 }, { from: 15, to: 16.4, name: 'Lò thép thêm một mẻ', dem: 140 }, { from: 20, to: 20.8, name: 'Hết hiệp một!', dem: 190 }, { from: 22.5, to: 24, name: 'Tắt đèn mừng năm mới', dem: -120 }], faults: [{ h: 13, i: 0, len: 7 }] },
  // Năm hai: than nghỉ hưu dần, nắng gió lên thay
  { name: 'Giao ước xanh', note: 'Than bắt đầu giảm. Nắng và gió nhiều hẳn lên', coal: 0.88, sun: 140, wind: 120 },
  { name: 'Tổ máy già', note: 'Lò than cuối đời, hỏng ngay giờ sáng', coal: 0.8, sun: 150, wind: 130, faults: [{ h: 7, i: 0, len: 9 }] },
  { name: 'Sương mù', note: 'Pin mặt trời gần như nghỉ cả ngày', coal: 0.76, sun: 170, clouds: 1, wind: 110, events: [{ from: 7, to: 11, name: 'Sương mù dày đặc', sun: -90, dem: 50 }] },
  { name: 'Ngày lễ', note: 'Nhà máy nghỉ, nắng lại to: coi chừng phát thừa', load: 'tet', coal: 0.72, sun: 260, wind: 130, clouds: 0.1 },
  { name: 'Nắng thừa', note: 'Trưa gần như không cần nhà máy nào', coal: 0.66, sun: 420, wind: 90, clouds: 0.1 },
  { name: 'Lưng con vịt', note: 'Nắng tắt đúng lúc cả nước về nhà. Đường cong dốc đứng', coal: 0.6, sun: 460, wind: 80, clouds: 0.1, events: [{ from: 17.5, to: 20.5, name: 'Mặt trời lặn, đèn bật', dem: 90 }] },
  { name: 'Khói cháy rừng', note: 'Khói che nắng từng đợt', coal: 0.56, sun: 380, wind: 100, events: [{ from: 9, to: 10.5, name: 'Khói che nắng', sun: -230 }, { from: 13, to: 14.5, name: 'Khói che nắng', sun: -260 }] },
  { name: 'Sóng nhiệt', note: 'Nóng cả ngày lẫn đêm, tua bin khí đuối sức', coal: 0.52, sun: 400, wind: 110, events: [{ from: 13, to: 17, name: 'Sóng nhiệt', dem: 110 }, { from: 22, to: 24, name: 'Đêm nóng', dem: 90 }], faults: [{ h: 19, i: 2, len: 8 }] },
  { name: 'Gió đêm', note: 'Nửa đêm gió mạnh hơn cả lượng điện cần', coal: 0.46, sun: 280, wind: 300, gust: 1.4 },
  { name: 'Bão chồng bão', note: 'Hai lần tua bin gió phải dừng', coal: 0.42, sun: 200, wind: 340, gust: 1.1, events: [{ from: 5, to: 9, name: 'Bão thứ nhất, dừng tua bin', wind: -190 }, { from: 15, to: 20, name: 'Bão thứ hai, dừng tua bin', wind: -200, dem: -90 }] },
  { name: 'Xe điện về nhà', note: 'Bảy giờ tối cả phố cùng cắm sạc', coal: 0.38, sun: 300, wind: 260, events: [{ from: 18.5, to: 22, name: 'Cả phố cắm sạc xe', dem: 190 }] },
  { name: 'Lũ về', note: 'Hồ tràn, thuỷ điện gánh thay than', coal: 0.32, rain: 3.4, sun: 220, wind: 280, clouds: 0.8 },
  { name: 'Lặng gió tối trời', note: 'Mùa đông không nắng không gió, nỗi lo của mọi lưới xanh', k: 0.95, coal: 0.5, sun: 90, wind: 60, clouds: 1, gust: 0.4, rain: 1.8 },
  { name: 'Lò than cuối cùng', note: 'Hai giờ chiều tắt lò, từ nay không bật lại', k: 0.84, coal: 0.4, rain: 1.8, sun: 260, wind: 330, faults: [{ h: 14, i: 0, len: 60 }] },
  { name: 'Cả nước xem chung kết', note: 'Ấm nước của mười triệu nhà', k: 0.84, coal: 0.22, rain: 1.9, sun: 280, wind: 360, events: [{ from: 20, to: 20.8, name: 'Hết hiệp một!', dem: 210 }, { from: 21.8, to: 22.6, name: 'Vô địch!', dem: 230 }] },
  { name: 'Lưới xanh', note: 'Không còn than. Nắng, gió, nước, pin và bạn', k: 0.82, coal: 0.06, rain: 2.2, sun: 380, wind: 440, gust: 1, hour: 6.4, clouds: 0.6, events: [{ from: 10, to: 11.4, name: 'Nhật thực!', sun: -330 }, { from: 15, to: 18, name: 'Gió lặng đột ngột', wind: -150 }, { from: 20, to: 20.8, name: 'Cả nước xem thời khắc này', dem: 170 }] },
];
/** Ca thứ i thuộc mùa nào: năm đầu mỗi mùa tám ca, năm hai mỗi mùa bốn ca. */
export const seasonOf = (i: number): number => (i < 32 ? i >> 3 : (i - 32) >> 2);
export const loadOf = (p: Plot, season: number): readonly number[] => LOAD[p.load ?? SEASONS[season].key];
