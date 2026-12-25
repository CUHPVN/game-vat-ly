import type { Campaign } from '../src/core/campaign';
import type { SafeStorage } from '../src/core/storage';
import { VienChinh } from '../src/games/bay-nhieu/campaign';
import { BayNhieuSim } from '../src/games/bay-nhieu/sim';
import { DieuDo } from '../src/games/giu-nhip/campaign';
import { GiuNhipSim } from '../src/games/giu-nhip/sim';
import { NhaMay } from '../src/games/day-chuyen/campaign';
import { DayChuyenSim } from '../src/games/day-chuyen/sim';
import { make } from './play';

// biome-ignore lint: các mô phỏng khác kiểu nhau
type AnyCampaign = Campaign<any>;
/** Các chế độ dài đo được bằng người chơi giả. */
export const CAREERS: Record<string, { make: (st: SafeStorage) => AnyCampaign; opt?: { cap?: number; overhead?: number } }> = {
  'day-chuyen': { make: (st) => new NhaMay(make('day-chuyen', DayChuyenSim), st) },
  'bay-nhieu': { make: (st) => new VienChinh(make('bay-nhieu', BayNhieuSim), st), opt: { overhead: 10 } },
  'giu-nhip': { make: (st) => new DieuDo(make('giu-nhip', GiuNhipSim), st), opt: { overhead: 20 } },
};
