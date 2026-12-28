import { when, type Tour } from '../../tour/types';
import type { ThapBanhSim } from './sim';

const on = (s: ThapBanhSim): boolean => s.fall < 0 && Math.abs(s.shadow - s.lean - s.layers[s.layers.length - 1].x) < 12;
export const TOUR: Tour<ThapBanhSim> = [
  { say: 'Bánh vừa tới ngay trên đỉnh tháp thì bấm', at: (s) => (s.fall >= 0 ? null : when(on(s), 560, 300)), mark: (s) => s.layers.length, done: (s, v) => s.layers.length > v.mark },
  { say: 'Canh cho thẳng, phần thò ra ngoài sẽ bị cắt mất', at: (s) => (s.fall >= 0 ? null : when(on(s), 560, 300)), mark: (s) => s.layers.length, done: (s, v) => s.layers.length > v.mark + 1 },
];
