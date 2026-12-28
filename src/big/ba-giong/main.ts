import { mountBig } from '../mount';
import { GUIDE } from './guide';
import { LEVELS, META } from './levels';
import { BaGiongSim } from './sim';
import { BaGiongView } from './view';

mountBig(META, GUIDE, LEVELS, (st, seed) => new BaGiongSim(st, seed), (sim) => new BaGiongView(sim));
