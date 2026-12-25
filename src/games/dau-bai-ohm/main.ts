import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { LeoThap } from './campaign';
import { TowerSim } from './tower';
import { OhmView } from './view';

mount(GAMES['dau-bai-ohm'], (m, st, seed) => new TowerSim(m, st, seed), (sim) => new OhmView(sim), (sim, st) => new LeoThap(sim, st));
