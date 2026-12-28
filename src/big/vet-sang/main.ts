import { mountBig } from '../mount';
import { GUIDE } from './guide';
import { LEVELS, META } from './levels';
import { VetSangSim } from './sim';
import { TOURS } from './tour';
import { VetSangView } from './view';

mountBig(META, GUIDE, TOURS, LEVELS, (st, seed) => new VetSangSim(st, seed), (sim) => new VetSangView(sim));
