import type { Campaign } from '../src/core/campaign';
import type { SafeStorage } from '../src/core/storage';
import { NhaMay } from '../src/games/day-chuyen/campaign';
import { DayChuyenSim } from '../src/games/day-chuyen/sim';
import { make } from './play';

// biome-ignore lint: các mô phỏng khác kiểu nhau
type AnyCampaign = Campaign<any>;
/** Các chế độ dài đo được bằng người chơi giả. */
export const CAREERS: Record<string, { make: (st: SafeStorage) => AnyCampaign; opt?: { cap?: number; overhead?: number } }> = {
  'day-chuyen': { make: (st) => new NhaMay(make('day-chuyen', DayChuyenSim), st) },
};
