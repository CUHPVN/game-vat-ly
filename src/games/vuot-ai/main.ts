import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { VuotAiSim } from './sim';
import { VuotAiView } from './view';

mount(GAMES['vuot-ai'], GUIDE, (m, st, seed) => new VuotAiSim(m, st, seed), (sim) => new VuotAiView(sim));
