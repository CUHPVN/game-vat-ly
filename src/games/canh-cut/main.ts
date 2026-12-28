import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CanhCutSim } from './sim';
import { TOUR } from './tour';
import { CanhCutView } from './view';

mount(GAMES['canh-cut'], GUIDE, TOUR, (m, st, seed) => new CanhCutSim(m, st, seed), (sim) => new CanhCutView(sim));
