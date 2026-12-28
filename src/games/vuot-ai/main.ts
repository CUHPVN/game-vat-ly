import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { VuotAiSim } from './sim';
import { TOUR } from './tour';
import { VuotAiView } from './view';

mount(GAMES['vuot-ai'], GUIDE, TOUR, (m, st, seed) => new VuotAiSim(m, st, seed), (sim) => new VuotAiView(sim));
