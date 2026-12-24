import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { CaBanSim } from './sim';
import { CaBanView } from './view';

mount(GAMES['ca-ban'], (m, st, seed) => new CaBanSim(m, st, seed), (sim) => new CaBanView(sim));
