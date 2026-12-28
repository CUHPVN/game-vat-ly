import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CoNamChamSim } from './sim';
import { TOUR } from './tour';
import { CoNamChamView } from './view';

mount(GAMES['co-nam-cham'], GUIDE, TOUR, (m, st, seed) => new CoNamChamSim(m, st, seed), (sim) => new CoNamChamView(sim));
