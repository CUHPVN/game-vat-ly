import { mountBig } from '../mount';
import { LEVELS, META } from './levels';
import { VetSangSim } from './sim';
import { VetSangView } from './view';

mountBig(META, LEVELS, (st, seed) => new VetSangSim(st, seed), (sim) => new VetSangView(sim));
