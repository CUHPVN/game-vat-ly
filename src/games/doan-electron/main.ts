import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DoanElectronSim } from './sim';
import { DoanElectronView } from './view';

mount(GAMES['doan-electron'], (m, st, seed) => new DoanElectronSim(m, st, seed), (sim) => new DoanElectronView(sim));
