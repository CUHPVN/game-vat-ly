import { mountBig } from '../mount';
import { LEVELS, META } from './levels';
import { BaGiongSim } from './sim';
import { BaGiongView } from './view';

mountBig(META, LEVELS, (st, seed) => new BaGiongSim(st, seed), (sim) => new BaGiongView(sim));
