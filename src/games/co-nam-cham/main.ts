import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { CoNamChamSim } from './sim';
import { CoNamChamView } from './view';

mount(GAMES['co-nam-cham'], (m, st, seed) => new CoNamChamSim(m, st, seed), (sim) => new CoNamChamView(sim));
