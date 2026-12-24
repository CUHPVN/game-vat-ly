// Người chơi giả cho cả kiểm thử mô phỏng (Vitest) lẫn trình duyệt thật (Playwright).
// Mỗi bot chỉ đọc trạng thái `s` và trả về thao tác tay: vị trí chuột, giữ chuột, giữ nút phụ.
const W0 = 480;
const angleTo = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export const BOTS = {
  'cau-tu': {
    think(s, t, m) {
      m.mode ??= 'go';
      m.tx ??= 400;
      if (m.mode === 'go') {
        const irons = s.items.filter((i) => i.iron && i.x < 700 && i.kind !== 'bom');
        const bomb = s.items.find((i) => i.kind === 'bom');
        if (Math.floor(t * 60) % 20 === 0) {
          let best = -1;
          for (const a of irons) {
            const n = irons.filter((b) => Math.abs(b.x - a.x) < 70).reduce((q, b) => q + b.val, 0) - (bomb && Math.abs(bomb.x - a.x) < 170 ? 99 : 0);
            if (n > best) { best = n; m.tx = a.x; }
          }
        }
        if (Math.abs(s.mag.x - m.tx) < 40 && s.mag.y > 340) { m.mode = 'pull'; m.at = t; }
        return { x: m.tx, y: 400 };
      }
      if (m.mode === 'pull') {
        if (t - m.at > 0.7 || s.load > s.cap - 1) { m.mode = 'carry'; m.at = t; }
        return { x: m.tx, y: 415, btnDown: true };
      }
      const held = s.items.some((i) => i.held);
      if ((!held && t - m.at > 0.3) || (Math.abs(s.mag.x - 815) < 50 && s.truckOff < 30)) { m.mode = 'go'; return { x: 815, y: 300 }; }
      return { x: 815, y: 290, btnDown: true };
    },
    choose: (s) => s.trucks % 4,
  },
  'khu-pho': {
    think(s, t, m) {
      const click = (i) => ({ x: 24 + ((i % 8) + 0.5) * 84, y: 70 + (Math.floor(i / 8) + 0.5) * 84, btnDown: true });
      if (t < (m.next ?? 1) || s.busy > 0) return {};
      m.next = t + 0.45;
      if (s.closed && s.status === 'ok') { m.plan = []; m.next = t + 2; return { x: 830, y: 420, btnDown: true }; }
      if (!m.plan?.some((i) => s.grid[i].house)) { s.showHint(); m.plan = s.hint; m.next = t + 1.5; return {}; }
      const dir = (a, b) => (b - a === 1 ? 0 : b - a === 8 ? 1 : b - a === -1 ? 2 : 3);
      for (let k = 1; k < m.plan.length; k++) {
        const cell = m.plan[k];
        const need = [dir(cell, m.plan[k - 1]), dir(cell, m.plan[(k + 1) % m.plan.length])].sort().join();
        const { type, rot } = s.grid[cell];
        const has = type === 'L' ? [(rot + 3) % 4, rot % 4] : rot % 2 ? [1, 3] : [0, 2];
        if (has.sort().join() !== need || s.reversed.has(cell)) return click(cell);
      }
      m.plan = [];
      return {};
    },
    choose: () => 0,
  },
  'dau-bai-ohm': {
    think(s, t, m) {
      if (s.busy > 0 || s.t < 0.6) { m.queue = null; m.next = t + 0.5; return {}; }
      if (t < (m.next ?? 0)) return {};
      m.next = t + 0.3;
      if (!m.queue) {
        const zones = ['hand', 'atk', 'def'];
        const before = s.cards.map((c) => c.zone);
        let best = -1e9;
        let mask = 0;
        for (let k = 0; k < 3 ** s.cards.length; k++) {
          let q = k;
          for (const c of s.cards) { c.zone = zones[q % 3]; q = Math.floor(q / 3); }
          if (s.blown) continue;
          const v = s.damage >= s.enemy.hp ? 1000 : s.damage - s.incoming * (s.hp < 15 ? 2 : 1.1) - (s.incoming >= s.hp ? 500 : 0);
          if (v > best) { best = v; mask = k; }
        }
        s.cards.forEach((c, i) => { c.zone = before[i]; });
        m.queue = s.cards.map((c, i) => ({ id: c.id, z: Math.floor(mask / 3 ** i) % 3 })).filter((o) => o.z > 0);
        return {};
      }
      const o = m.queue.shift();
      if (!o) { m.queue = null; return { x: 850, y: 460, btnDown: true }; }
      const c = s.cards.find((k) => k.id === o.id);
      return o.z === 1 ? { x: c.x, y: c.y, btnDown: true } : { x: c.x, y: c.y, altDown: true };
    },
    choose: () => 1,
  },
  'hai-dang': {
    think(s, _t, m) {
      m.s ??= 0.5;
      m.dir ??= 1;
      const near = (side) => Math.min(...s.foes.filter((f) => f.side === side).map((f) => f.d), 999);
      const slope = 0.46 * s.N * s.B * s.constructor.dPhi(m.s);
      let v = Math.min(3, 1.15 / slope);
      if (s.boats.some((b) => b.side === m.dir && b.d < 430)) v = 0.42 / slope;
      else if (near(m.dir) > 440) v = near(-m.dir) < 440 ? 5 : 1;
      if (s.heat > 0.6) v = Math.min(v, 1);
      m.s += (m.dir * v) / 60;
      if (m.s > 1) { m.s = 1; m.dir = -1; } else if (m.s < 0) { m.s = 0; m.dir = 1; }
      return { x: 330 + m.s * 300, y: 470 };
    },
    choose: (s) => (s.lives < 4 ? 3 : s.wave % 3),
  },
  'du-cat-canh': {
    think(s, _t, m) {
      if (s.mode === 'swing') {
        const peak = m.om && Math.sign(s.om) !== Math.sign(m.om);
        m.om = s.om;
        if (peak && s.pumps > 0) return { btnDown: true };
        return { altDown: s.pumps === 0 && s.om > 0 && s.th > 0.5 };
      }
      return { btnDown: s.mode === 'fly' && s.p.vy > 20 && s.p.y > -400 };
    },
    choose(s) {
      let best = 5;
      let cheap = 1e9;
      ['day', 'truc', 'chan', 'du', 'giay'].forEach((k, i) => {
        const p = s.price(k);
        if (p <= s.coins && s.up[k] < 5 && p < cheap) { cheap = p; best = i; }
      });
      return best;
    },
  },
  'luot-song': {
    think(s, t, m) {
      const seg = s.seg;
      m.f ??= 300;
      m.a ??= 60;
      if (seg !== m.seg) { m.seg = seg; m.at = t; }
      if (seg && t - m.at > 0.2) { m.f = seg.f * 1.02; m.a = seg.a - 8; }
      return { x: 300 + ((m.f - 240) / 280) * 620, y: 285 - m.a };
    },
    choose: () => 0,
  },
  'nhay-tu': {
    think(s, t, m) {
      if (s.mode !== 'stand') { m.hold = 0; m.wait = t + 0.4; return {}; }
      if (t < (m.wait ?? 0.5)) return {};
      const p = s.pad;
      const q = s.pads[s.cur + 1];
      if (!m.hold) {
        const S = s.constructor;
        m.n = (m.n ?? 0) + 1;
        m.hold = t + S.timeTo(Math.min(9.9, S.needed(q.x - s.x, q.y - p.y, p.C)), p.C) + Math.sin(m.n * 13) * 0.02;
      }
      return { btnDown: t < m.hold };
    },
    choose: () => 0,
  },
  'trom-lissajous': {
    think(s, _t, m) {
      m.x ??= W0;
      if (s.danger > 0.1) return { x: m.x, y: 300 };
      const e = Math.log(s.zNow / s.lock.r0);
      const dir = Math.sign(e) * (s.lock.knob === 'f' && s.lock.part === 'L' ? -1 : 1);
      if (Math.abs(e) > s.tol * 0.6) m.x += dir * (0.6 + Math.min(1, Math.abs(e) / 0.35) * 3);
      return { x: m.x, y: 300, btnDown: true };
    },
    choose: (s) => (s.choice.options.length === 1 ? 0 : s.safe >= 3 || s.dawn < 25 ? 1 : 0),
  },
  'cong-huong': {
    think(s, t, m) {
      m.a ??= 0;
      m.u ??= 0.5;
      const pos = (down) => ({ x: 480 + Math.cos(m.a) * (56 + m.u * 150), y: 282 + Math.sin(m.a) * (56 + m.u * 150), btnDown: down });
      const w = s.waves.find((k) => Math.hypot(k.x - 480, k.y - 282) < 48 + s.packetV * 1.8);
      if (w) { m.u += (w.u - m.u) * 0.12; return pos(true); }
      const d = (c) => Math.hypot(c.x - 480, c.y - 282);
      const c = s.crystals.filter((k) => !k.dead).sort((p, q) => d(p) - d(q))[0];
      if (!c) return pos(false);
      if (c.id !== m.id) { m.id = c.id; m.at = t; }
      if (t - m.at > 0.25) {
        m.a += angleTo(Math.atan2(c.y - 282, c.x - 480), m.a) * 0.2;
        m.u += (c.u + 0.02 - m.u) * 0.2;
      }
      return pos(false);
    },
    choose: (s) => s.wave % 3,
  },
};
