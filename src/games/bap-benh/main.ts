import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { BapBenhSim } from './sim';
import { BapBenhView } from './view';

mount(GAMES['bap-benh'], (m, st, seed) => new BapBenhSim(m, st, seed), (sim) => new BapBenhView(sim));
