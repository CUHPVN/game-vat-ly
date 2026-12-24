import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { CanhCutSim } from './sim';
import { CanhCutView } from './view';

mount(GAMES['canh-cut'], (m, st, seed) => new CanhCutSim(m, st, seed), (sim) => new CanhCutView(sim));
