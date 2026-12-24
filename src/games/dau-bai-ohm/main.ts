import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { OhmSim } from './sim';
import { OhmView } from './view';

mount(GAMES['dau-bai-ohm'], (m, st, seed) => new OhmSim(m, st, seed), (sim) => new OhmView(sim));
