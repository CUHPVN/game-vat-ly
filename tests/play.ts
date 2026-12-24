import type { Sim } from '../src/core/sim';
import { SafeStorage } from '../src/core/storage';
import { IDLE_INPUT, type GameMeta, type Input } from '../src/core/types';
import { GAMES } from '../src/games/registry';

export const DT = 1 / 60;
type Ctor<S> = new (meta: GameMeta, storage: SafeStorage, seed: number) => S;

export function make<S extends Sim>(slug: string, C: Ctor<S>, seed = 1): S {
  const sim = new C(GAMES[slug], new SafeStorage(null), seed);
  sim.start();
  return sim;
}

/** Bot chỉ trả về phần input muốn đổi; cạnh nhấn/nhả được suy ra tự động như tay người bấm. */
export function run<S extends Sim>(sim: S, think: (s: S, t: number) => Partial<Input>, choose: (s: S) => number, seconds: number): S {
  let btn = false;
  let alt = false;
  for (let i = 0; i < seconds * 60 && sim.phase === 'playing'; i++) {
    if (sim.choice) {
      let pick = choose(sim);
      if (sim.choice.options[pick]?.disabled) pick = sim.choice.options.findIndex((o) => !o.disabled);
      sim.choose(pick);
      btn = false;
      continue;
    }
    const p = think(sim, i * DT);
    const down = p.btnDown ?? false;
    const a = p.altDown ?? false;
    sim.update(DT, {
      ...IDLE_INPUT, ptrDown: down, ptrPressed: down && !btn, ptrReleased: !down && btn,
      btnPressed: down && !btn, btnReleased: !down && btn, altPressed: a && !alt, ...p,
    });
    btn = down;
    alt = a;
  }
  return sim;
}
