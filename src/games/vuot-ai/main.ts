import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { VuotAiSim } from './sim';
import { VuotAiView } from './view';

mount(GAMES['vuot-ai'], (m, st, seed) => new VuotAiSim(m, st, seed), (sim) => new VuotAiView(sim));
