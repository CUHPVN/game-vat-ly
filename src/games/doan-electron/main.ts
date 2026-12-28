import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DoanElectronSim } from './sim';
import { DoanElectronView } from './view';

mount(GAMES['doan-electron'], GUIDE, (m, st, seed) => new DoanElectronSim(m, st, seed), (sim) => new DoanElectronView(sim));
