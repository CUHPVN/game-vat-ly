// Người chơi giả cho cả kiểm thử mô phỏng (Vitest) lẫn trình duyệt thật (Playwright).
// Mỗi bot chỉ đọc trạng thái `s` và trả về thao tác tay: vị trí chuột, giữ chuột, giữ nút phụ.
const W0 = 480;
const angleTo = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/** Chọn đồ trong tháp Đấu Bài Ôm theo vài mẹo mà người chơi quen sẽ dùng. */
const towerPick = (s) => {
  const o = s.choice.options; const r = s.run; const f = r ? r.hp / r.maxHp : 1;
  const like = { '2 Ω': 6, '3 Ω': 5, '4 Ω': 3, '1 Ω': r && r.fuse > 2 ? 6 : 2, '6 Ω': 1, '24 Ω': 5.5, '48 Ω': 7, VR: 8, TỤ: 4, CUỘN: 4, ĐIÔT: 3.5, PIN: 3, LED: 5, NTC: 4.5, '+8': r && r.deck.length > 17 ? 5.2 : 0.5 };
  const drop = { CHÁY: 9, '12 Ω': 6, '6 Ω': 4, '4 Ω': 1, '↩': 0.5 };
  const rate = (x) => {
    const t = s.choice.title;
    if (x.disabled) return -99;
    if (/Gỡ lá nào|thợ già/.test(t)) return drop[x.icon] ?? 0;
    if (/Chợ/.test(t)) return x.icon === '→' ? 1 : x.icon === '♥' ? (f < 0.6 ? 6 : 0) : x.icon === '✂' ? 2 : /\d/.test(x.price ?? '') && parseInt(x.price, 10) > 60 ? 7 : (like[x.icon] ?? 0) - 4;
    if (/Trạm nghỉ/.test(t)) return x.icon === '♥' ? (f < 0.68 ? 9 : 0) : x.icon === '+1 A' ? 5 : 1;
    if (/Trạm sạc/.test(t)) return x.icon === '♥' ? (f < 0.6 ? 9 : 0) : 5;
    if (/Tủ điện/.test(t)) return x.icon === '→' ? 1 : f > 0.4 ? 5 : 0;
    if (/Vòng quay/.test(t)) return x.icon === '→' ? 2 : 1;
    if (/Cánh cửa/.test(t)) { const m = s.choice.sub.match(/Cắm (\d+) V, dòng chạy (\d+) A/); return parseFloat(x.title) === m[1] / m[2] ? 9 : 0; }
    if (/Máy hàn/.test(t)) return x.icon === '12+12' ? 6 : x.icon === '4∥4' ? 5 : x.icon === '6∥6' ? 4 : 1;
    if (/Cầu dao/.test(t)) return x.icon === '+2 A' ? 5 : 1;
    if (/Bỏ chuyến/.test(t)) return x.icon === '↩' ? 9 : 0;
    if (/linh kiện/i.test(t)) return x.icon === '₫' ? 1 : 5 + (x.title.length % 3) * 0.1;
    if (/bộ bài nào/.test(t)) return 1;
    return like[x.icon] ?? 1;
  };
  return o.reduce((a, x, i) => (rate(x) > rate(o[a]) ? i : a), 0);
};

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
      if (s.run && s.onMap) {
        // Leo tháp: khoẻ thì tìm tinh anh, yếu thì tìm chỗ nghỉ
        const r = s.run; const f = r.hp / r.maxHp;
        const val = (k) => ({ elite: f > 0.7 ? 5 : f > 0.5 ? 1 : -6, rest: f < 0.6 ? 6 : 2, shop: r.gold > 70 ? 5 : 1, chest: 5, event: 3, fight: f > 0.45 ? 2.5 : 0, boss: 0 })[k];
        const deep = (c, i, n) => { const q = r.map[c][i]; return val(q.kind) + (n && q.to.length ? 0.6 * Math.max(...q.to.map((k) => deep(c + 1, k, n - 1))) : 0); };
        const best = s.ways.reduce((a, b) => (deep(r.col + 1, b, 3) > deep(r.col + 1, a, 3) ? b : a));
        const n = r.map[r.col + 1][best];
        return { x: 92 + (r.col + 1) * 111, y: n.kind === 'boss' ? 246 : 166 + n.row * 80, btnDown: Math.floor(t * 4) % 2 === 1 };
      }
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
          const v = s.damage >= s.enemy.hp ? 1000 : s.damage - s.incoming * (s.hp < 15 ? 2 : 1.1) - (s.incoming >= s.hp ? 500 : 0) + (s.run ? s.cards.reduce((q, c) => q + (c.zone !== 'atk' ? 0 : c.r === 101 ? (s.has('gom') ? 12 : 7) : c.r === 105 ? 2 : 0), 0) : 0);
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
    choose: (s) => (s.run || s.plan ? towerPick(s) : 1),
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
  'dao-cuc': {
    think(s) {
      const wx = s.x + 230;
      const ahead = s.rocks.filter((r) => r.x > wx - 30 && r.x < wx + 360).sort((a, b) => a.x - b.x);
      const stars = s.stars.filter((q) => !q.got && q.x > wx && q.x < wx + 260);
      let target = stars.length ? stars[0].y : 280;
      if (ahead.length) {
        const near = ahead.filter((r) => r.x < ahead[0].x + 40);
        let best = -1e9;
        for (let y = 130; y <= 430; y += 10) {
          const v = Math.min(70, ...near.map((r) => Math.abs(s.rockY(r) - y) - r.r)) - Math.abs(y - 280) * 0.08 - Math.abs(y - s.y) * 0.06;
          if (v > best) { best = v; target = y; }
        }
      }
      const want = (target - s.y) * 5 - s.vy * 1.35 > 0 ? 1 : -1;
      const up = s.zoneAt(wx + 12).up;
      return { btnDown: s.pole * up !== want && s.tick % 5 < 2 };
    },
    choose: () => 0,
  },
  'doi-dan-duong': {
    think(s, t, m) {
      const bx = s.x + 250;
      let top = -99;
      let bot = 999;
      for (let q = 0; q <= 150; q += 13) { const k = s.colAt(bx + q); top = Math.max(top, k.top); bot = Math.min(bot, k.bot); }
      let y = (top + bot) / 2;
      const moth = s.moths.find((q) => !q.eaten && q.x > bx && q.x < bx + 170);
      if (moth) y = Math.max(top + 30, Math.min(bot - 30, moth.y));
      const owl = s.owls.some((o) => o.mode === 'ngu' && o.x > bx - 60 && o.x < bx + 480 && o.wake > 0);
      const go = t > (m.next ?? 0.3) && !owl;
      if (go) m.next = t + 1.1;
      return { x: 480, y, btnDown: go };
    },
    choose: () => 0,
  },
  'co-la-dinh': {
    think(s, t, m) {
      let gx;
      let gy;
      m.fill = s.charge < 25 ? true : s.charge > 72 ? false : m.fill;
      if (m.fill) {
        const g = s.rugs.map((r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2, w: r.w, h: r.h })).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
        const a = t * 2.6;
        gx = g.x + Math.cos(a) * g.w * 0.36;
        gy = g.y + Math.sin(a) * g.h * 0.34;
      } else {
        const need = { tat: 34, banh: 38, sach: 52, goi: 68, gau: 80, ghe: 104 };
        let best = 0;
        for (const i of s.items) {
          if (i.stuck || s.r < (need[i.kind] ?? 0) || s.metals.some((q) => Math.hypot(q.x - i.x, q.y - i.y) < q.r + s.r + 20)) continue;
          const v = i.pts / (60 + Math.hypot(i.x - s.x, i.y - s.y));
          if (v > best) { best = v; gx = i.x; gy = i.y; }
        }
        gx ??= 950; gy ??= 590;
      }
      let dx = gx - s.x;
      let dy = gy - s.y;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      for (const q of s.metals) {
        const ex = s.x - q.x;
        const ey = s.y - q.y;
        const e = Math.hypot(ex, ey);
        const near = q.r + s.r + 60;
        if (e < near) { const k = (near - e) / 26; dx += ((ex - ey * 0.7) / e) * k; dy += ((ey + ex * 0.7) / e) * k; }
      }
      const n = Math.hypot(dx, dy) || 1;
      return { x: 480 + (dx / n) * 170, y: 280 + (dy / n) * 170 };
    },
    choose: () => 0,
  },
  'xep-mach': {
    think(s, t, m) {
      if (s.flash > 0 || t < (m.next ?? 0.5)) return { btnDown: m.down ?? false, x: m.x, y: m.y };
      if (!m.goal) {
        const links = (cells) => {
          // Số ô trống ít nhất cần lấp để nối hai cực (Dijkstra 0–1)
          const dist = new Array(64).fill(99);
          const q = [];
          for (const r of s.left) if (s.grid[r * 8] !== 3) { dist[r * 8] = cells[r * 8] ? 0 : 1; q.push(r * 8); }
          while (q.length) {
            q.sort((a, b) => dist[a] - dist[b]);
            const i = q.shift();
            const x = i % 8;
            for (const j of [x > 0 ? i - 1 : -1, x < 7 ? i + 1 : -1, i - 8, i + 8]) {
              if (j < 0 || j > 63 || s.grid[j] === 3) continue;
              const d = dist[i] + (cells[j] ? 0 : 1);
              if (d < dist[j]) { dist[j] = d; q.push(j); }
            }
          }
          return Math.min(...s.right.map((r) => dist[r * 8 + 7]));
        };
        let best = -1e9;
        s.tray.forEach((p, i) => {
          if (!p) return;
          for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
            if (!s.fits(p, x, y)) continue;
            const f = s.preview(p, x, y);
            const cells = s.grid.map((g) => g === 1 || g === 2);
            for (const [a, b] of p.cells) cells[(y + b) * 8 + x + a] = true;
            let v = f ? 40 + f.current.filter((c) => c > 0).length * 3 : -links(cells) * 5;
            // Ưu tiên ô khít nhau để khỏi rải khắp bàn
            for (const [a, b] of p.cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const gx = x + a + dx;
              const gy = y + b + dy;
              if (gx < 0 || gy < 0 || gx > 7 || gy > 7 || s.grid[gy * 8 + gx]) v += 0.6;
            }
            if (v > best) { best = v; m.goal = { i, x, y, w: p.w, h: p.h }; }
          }
        });
        if (!m.goal) return {};
        m.step = 0;
      }
      const g = m.goal;
      m.step += 1;
      if (m.step < 8) Object.assign(m, { x: 850, y: [150, 290, 430][g.i], down: false });
      else if (m.step < 12) m.down = true;
      else if (m.step < 34) { m.x = 272 + (g.x + g.w / 2) * 52; m.y = 78 + (g.y + g.h / 2) * 52 + 34; }
      else { m.down = false; m.goal = null; m.next = t + 0.35; }
      return { x: m.x, y: m.y, btnDown: m.down };
    },
    choose: () => 0,
  },
  'benh-vien-dien': {
    think(s, t, m) {
      if (s.wait > 0 || t < (m.next ?? 1)) return {};
      m.next = t + 0.35;
      if (m.p !== s.p || m.cuts !== s.breaks()) { m.p = s.p; m.cuts = s.breaks(); m.lo = 0; m.row = undefined; }
      if (s.p.volts < 12) return { x: 262, y: 288, btnDown: true };
      if (m.row === undefined || m.row < 0) { m.row = s.p.rows.findIndex((_, r) => !s.lit(r)); if (m.row < 0) { m.next = t; return {}; } m.lo = 0; m.hi = s.p.rows[m.row].length; }
      if (s.lit(m.row)) { m.next = t; return {}; }
      if (m.hi - m.lo === 1) return { x: s.nodeX(m.row, m.lo + 0.5), y: s.rowY(m.row), btnDown: true };
      const mid = Math.floor((m.lo + m.hi) / 2);
      if (s.volt(m.row, mid) > 6) m.lo = mid; else m.hi = mid;
      return { x: s.nodeX(m.row, mid), y: s.rowY(m.row), btnDown: true };
    },
    choose: () => 0,
  },
  'ran-dong': {
    think(s) {
      let best = null;
      let bv = -1e9;
      for (const f of s.foods) {
        if (f.kind === 'set') continue;
        const w = f.kind === 'dong' ? (s.R > 1.6 ? 700 : 250) : f.kind === 'kim' ? (s.R > 4 ? 900 : -400) : f.kind === 'bac' ? 300 : 200;
        const v = w - Math.hypot(f.x - s.x, f.y - s.y);
        if (v > bv) { bv = v; best = f; }
      }
      const gx = best?.x ?? 480;
      const gy = best?.y ?? 290;
      const goal = Math.atan2(gy - s.y, gx - s.x);
      let ba = goal;
      let bs = -1e9;
      const speed = Math.min(235, 122 + s.eaten * 2.2);
      for (let k = -10; k <= 10; k++) {
        const a = goal + k * 0.3;
        let v = Math.cos(a - goal) * 60 - Math.abs(k);
        let h = s.a;
        let x = s.x;
        let y = s.y;
        for (let f = 0; f < 60; f += 3) {
          const df = Math.atan2(Math.sin(a - h), Math.cos(a - h));
          h += Math.max(-6, Math.min(6, df * 10)) / 20;
          x += (Math.cos(h) * speed) / 20;
          y += (Math.sin(h) * speed) / 20;
          if (x < 44 || x > 916 || y < 82 || y > 496) v -= 9;
          let hit = false;
          for (let i = 16; i < s.count - f / 3; i += 3) { const [px, py] = s.at(i); if (Math.hypot(px - x, py - y) < s.width * 0.5 + 7) { hit = true; break; } }
          if (hit) { v -= 400 - f * 5; break; }
          if (s.foods.some((q) => q.kind === 'set' && Math.hypot(q.x - x, q.y - y) < 40)) v -= 12;
        }
        if (v > bs) { bs = v; ba = a; }
      }
      return { x: s.x + Math.cos(ba) * 120, y: s.y + Math.sin(ba) * 120 };
    },
    choose: () => 0,
  },
  'dem-tiec': {
    think(s, t, m) {
      if (t < (m.next ?? 0.5) || s.dark > 0) return {};
      const spot = (i) => ({ x: 156 + (i % 4) * 216, y: i < 4 ? 158 : 352, btnDown: true });
      const idle = s.on.findIndex((v, i) => v && !s.wants[i]);
      m.next = t + 0.3;
      if (idle >= 0) return spot(idle);
      const room = (s.hour >= 3 ? s.base * 0.8 : s.limit) - 200 - s.load + s.fridge;
      const order = s.wants.map((w, i) => ({ w, i })).filter((o) => o.w && !s.on[o.i]).sort((a, b) => a.w.wait - b.w.wait);
      const pick = order.find((o) => s.watt[o.i] <= room);
      if (pick) return spot(pick.i);
      if (s.load > s.limit) { const i = s.on.map((v, k) => (v ? k : -1)).filter((k) => k >= 0).sort((a, b) => s.wants[b].need - s.wants[a].need)[0]; return spot(i); }
      m.next = t + 0.05;
      return {};
    },
    choose: () => 0,
  },
  'canh-cut': {
    think(s) {
      if (!s.air) return { btnDown: s.slope(s.x + 14) > 0.04 };
      // Đang bay: chỉ đè khi sẽ đáp trúng sườn xuống
      let x = s.x;
      let y = s.y;
      let vy = s.vy;
      for (let k = 0; k < 90 && y < s.ground(x); k++) { vy += 2700 / 60; y += vy / 60; x += s.vx / 60; }
      return { btnDown: s.slope(x) > 0.18 };
    },
    choose: () => 0,
  },
  'thap-banh': {
    think(s, t, m) {
      if (s.fall >= 0 || s.tau < 0.3) { m.down = false; return {}; }
      const top = s.layers[s.layers.length - 1];
      const off = s.shadow - s.lean - top.x;
      const go = Math.abs(off) < 7 || (m.off !== undefined && m.off * off < 0 && Math.abs(m.off - off) < 60);
      m.off = off;
      if (go) m.off = undefined;
      return { btnDown: go };
    },
    choose: () => 0,
  },
  'xe-trung': {
    think(s) {
      const p = s.partAt(s.x + 40);
      const z = { phang: 0.7, oga: 0.45, gonthua: 1.3, gonday: 0.1, bac: 0.6, cau: 0.7 }[p.kind];
      return { x: 180 + 600 * ((z - 0.06) / 1.9) ** (1 / 1.6), y: 300 };
    },
    choose: () => 0,
  },
  'vit-qua-dam': {
    think(s, t, m) {
      const ducks = s.ducks.filter((d) => !d.done && d.x < 930).sort((a, b) => a.hp * 400 + a.x - b.hp * 400 - b.x).slice(0, 4);
      if (!ducks.length) return {};
      let best = 1e9;
      let pick = null;
      [120, 82, 56].forEach((lam, li) => {
        for (const g of ducks) {
          const ref = s.path(g.x, g.y);
          let cost = li === s.li ? 0 : 0.18;
          ducks.forEach((d, k) => { cost += Math.abs(Math.sin((Math.PI * (s.path(d.x, d.y) - ref)) / lam)) * (1.5 - d.hp * 0.5) * (d.x < 420 ? 1.6 : 1) * (k ? 1 : 1.3); });
          for (const c of s.crocs) cost += (1 - Math.abs(Math.sin((Math.PI * (s.path(c.x, c.y) - ref)) / lam))) * 0.5;
          if (cost < best) { best = cost; pick = { li, g }; }
        }
      });
      const click = pick.li !== s.li && t > (m.next ?? 0);
      if (click) m.next = t + 0.3;
      return { x: pick.g.x, y: pick.g.y, btnDown: click };
    },
    choose: () => 0,
  },
  'dan-bau': {
    think(s, t, m) {
      if (s.cool > 0 || t < (m.next ?? 0.6)) return { x: m.x };
      let best = 0;
      let bn = 0;
      for (let n = 1; n <= s.maxN; n++) {
        let v = 0;
        for (const b of s.bugs) {
          if (b.out || b.age < 0.35) continue;
          const a = s.wave(b.x, n);
          if (b.kind === 'rua') v -= a > 0.45 ? 5 : 0;
          else if (a > (b.kind === 'sung' ? 0.88 : 0.7)) v += b.kind === 'vang' ? 3 : 1 + b.bite * 0.25;
        }
        if (v > best) { best = v; bn = n; }
      }
      const urgent = s.bugs.some((b) => !b.out && b.kind !== 'rua' && b.bite > 3.4);
      if (!bn || (best < 1.8 && !urgent)) return { x: m.x };
      m.x = s.touch(bn);
      m.next = t + 0.3;
      return { x: m.x, y: 400, btnDown: s.n === bn };
    },
    choose: () => 0,
  },
  'san-sam': {
    think(s, t, m) {
      const q = s.storms.find((k) => k.state === 'ngam' && k.wait > 0.25);
      if (!q || t < (m.next ?? 0)) return {};
      m.next = t + 0.4;
      const p = s.pos(q);
      return { x: p.x, y: p.y, btnDown: true };
    },
    choose: () => 0,
  },
  'gon-culong': {
    think(s, t, m) {
      if (s.moving || s.sink > 0) { m.shot = null; m.step = 0; return {}; }
      if (!m.shot) {
        let best = 1e9;
        for (let a = 0; a < 48; a++) for (let v = 110; v <= 680; v += 63) {
          const q = { x: s.ball.x, y: s.ball.y, vx: Math.cos((a / 48) * 6.2832) * v, vy: Math.sin((a / 48) * 6.2832) * v, sign: s.ball.sign };
          let d = 0;
          for (let i = 0; i < 130; i++) {
            if (s.move(q, 1 / 40) === 'cup') { d = -100 + i * 0.1; break; }
            if (q.vx === 0 && q.vy === 0) break;
          }
          if (!d) d = Math.hypot(q.x - s.cup.x, q.y - s.cup.y) + (s.posts.some((p) => Math.hypot(p.x - q.x, p.y - q.y) < 60) ? 300 : 0);
          if (d < best) { best = d; m.shot = { a: (a / 48) * 6.2832, v }; }
        }
        m.step = 0;
      }
      m.step += 1;
      const pull = m.shot.v / 3.6 + 14;
      const at = { x: s.ball.x - Math.cos(m.shot.a) * pull, y: s.ball.y - Math.sin(m.shot.a) * pull };
      if (m.step < 6) return { x: s.ball.x, y: s.ball.y };
      if (m.step < 30) return { ...at, btnDown: true };
      return at;
    },
    choose: () => 0,
  },
  'loc-bui': {
    think(s) {
      let top = 0;
      let u = 0;
      for (const d of s.dust) {
        if (d.done) continue;
        const b = s.bins.find((k) => k.q === d.q);
        const left = Math.max(0.12, (452 - d.y) / d.vy);
        const need = (d.q * d.m * (b.to - d.x)) / (215 * left);
        const slack = Math.abs(b.to - d.x) < b.w * 0.36 ? 0.35 : 1;
        const urge = (Math.abs(need) * slack + 0.05) / left;
        if (urge > top) { top = urge; u = Math.abs(b.to - d.x) < 8 ? 0 : need * 1.5; }
      }
      return { x: 480 + Math.max(-1, Math.min(1, u)) * 230, y: 300 };
    },
    choose: () => 0,
  },
  'tha-tu': {
    think(s, t, m) {
      if (s.cool > 0 || t < (m.next ?? 0.5)) return { x: m.x };
      m.next = t + 0.65;
      if (s.charge >= 100 && s.balls.some((b) => b.y - b.r < 260)) return { x: m.x, altDown: true };
      const r = s.radius(s.hold);
      const open = (x, b) => !s.balls.some((o) => o !== b && o.y < b.y && Math.abs(o.x - x) < o.r + r);
      let x = null;
      if (s.hold >= 0) {
        const same = s.balls.filter((b) => b.k === s.hold && open(b.x, b)).sort((a, b) => a.y - b.y)[0];
        if (same) x = same.x;
      } else x = s.balls.slice().sort((a, b) => a.y - a.r - b.y + b.r)[0]?.x;
      if (x === null || x === undefined) {
        // Không có đôi: thả vào chỗ thấp nhất, ưu tiên tụ to bên trái
        let best = -1e9;
        for (let q = 300 + r; q <= 660 - r; q += 12) {
          let h = 512;
          let under = null;
          for (const b of s.balls) if (Math.abs(b.x - q) < b.r + r) { const y = b.y - Math.sqrt((b.r + r) ** 2 - (b.x - q) ** 2); if (y < h) { h = y; under = b; } }
          const v = h * 0.6 - Math.abs(q - (620 - s.hold * 90)) * 0.25 - (under ? Math.abs(under.k - s.hold - 1) * 22 : 0);
          if (v > best) { best = v; x = q; }
        }
      }
      m.x = x;
      return { x, y: 300, btnDown: true };
    },
    choose: () => 0,
  },
  'dua-pin': {
    think(s) {
      const m = s.me;
      if (s.heat > 0.86) return {};
      let ok = true;
      for (let d = 0; d < 190; d += 14) {
        const lim = s.safe(m.s + d) * 0.97;
        if (m.v * m.v - 2 * 235 * d > lim * lim) ok = false;
      }
      return { btnDown: ok };
    },
    choose: () => 0,
  },
  'dong-co': {
    think(s, t, m) {
      if (s.count > 0 || s.after > 0) { m.done = undefined; return {}; }
      const k = Math.round(s.th / Math.PI + 0.02);
      const near = s.th + s.om / 60 >= k * Math.PI && Math.abs(s.th - k * Math.PI) < 0.5;
      if (near && m.done !== k && s.om > 0) {
        m.done = k;
        return { btnDown: true };
      }
      // Bị hãm nửa vòng thì sửa lại chiều dòng
      if (s.torque < -0.55 && s.lastT > 0.3) return { btnDown: true };
      return {};
    },
    choose: (s) => (s.duel % 4 === 1 ? 1 : 0),
  },
  'phanh-tu': {
    think(s) {
      const next = s.rocks.filter((r) => !r.hit && r.y > s.y - 40).sort((a, b) => a.y - b.y)[0];
      let x = 480;
      if (next) {
        const left = next.x0 - 250;
        const right = 710 - next.x1;
        x = left > right ? 250 + left / 2 : 710 - right / 2;
        if (next.y - s.y > 330) x = s.x;
      }
      const m = s.matAt(s.y);
      const gap = s.floor - s.y;
      const cur = s.segs.find((q) => s.y < q.y1);
      const late = next && Math.abs(x - s.x) / 430 > (next.y - s.y - 40) / Math.max(60, s.v);
      const brake = m !== 'da' && ((cur === s.segs[s.segs.length - 1] ? s.v > 125 && gap < 420 : false) || (late && s.v > 150) || (s.v > 520 && s.juice > 60));
      return { x, y: 300, btnDown: Boolean(brake) };
    },
    choose: (s) => (s.hull < 3 ? 2 : 0),
  },
  'tram-bien-ap': {
    think(s, t, m) {
      const live = s.houses.filter((h) => !h.gone);
      if (!live.length) return {};
      const cur = s.target;
      const pick = !cur || (cur.fill < 0.1 && live.some((h) => h.wait < 4 && h !== cur && cur.wait > 9)) ? live.sort((a, b) => a.wait - b.wait)[0] : cur;
      if (pick.slot !== s.sel) return { x: [130, 300, 470, 640, 810][pick.slot], y: 220, btnDown: (m.k = !m.k) };
      if (pick.far !== s.high) return { altDown: (m.a = !m.a) };
      const n = (pick.need / s.U1) * 100;
      return { x: 150 + (n / 400) * 660, y: 480 };
    },
    choose: (s) => (s.hearts < 4 ? 2 : 0),
  },
  'do-song': {
    think(s, t, m) {
      const jam = s.jams.some((j) => Math.abs(j.f - s.sig) < (s.sharp ? 0.55 : 2));
      const on = Math.abs(s.f - s.sig) < 0.5;
      if (on) m.hold = true;
      if (Math.abs(s.f - s.sig) > 1.5) m.hold = false;
      return { x: s.px(s.sig + s.sv * 0.09), y: 300, btnDown: Boolean(m.hold) || (jam && on) };
    },
    choose: () => 0,
  },
  'lat-song': {
    think(s) {
      const a = s.wave(s.x + s.speed / 60);
      if (s.part === 'lat') return { btnDown: a < 0 };
      return { btnDown: Math.abs(a) < Math.max(0.6, s.vc * 0.98) };
    },
    choose: (s) => (s.charge < 35 ? 1 : 0),
  },
  'bong-ban-lc': {
    think(s, t, m) {
      let best = null;
      let when = 9;
      for (const b of s.balls) {
        const d = b.vx < 0 ? (b.x - 106) / -b.vx : (854 - b.x) / b.vx;
        if (d < when) { when = d; best = b; }
      }
      if (!best) return {};
      let y = best.y + best.vy * when;
      for (let i = 0; i < 4; i++) { if (y < 88) y = 176 - y; if (y > 472) y = 944 - y; }
      // Đánh xoáy về phía con điện trở gần nhất
      if (m.for !== best.vx > 0) { m.for = best.vx > 0; m.off = (Math.floor(t * 97) % 7) / 7 - 0.5; }
      return { x: 480, y: y - m.off * s.half * 1.1, btnDown: when < 0.1 };
    },
    choose: () => 0,
  },
  'vuon-dien': {
    think(s, t, m) {
      const plan = [['bep', 5], ['den', 3], ['pin', 0], ['binh', 4], ['pin', 1], ['rao', 6], ['pin', 2]];
      const cell = (r, c) => ({ x: 178 + 92 * (c + 0.5), y: 72 + 86 * (r + 0.5), btnDown: (m.k = !m.k) });
      const dead = s.devs.find((d) => d.hp <= 0);
      if (dead) return s.cash >= 15 ? cell(dead.row, dead.col) : {};
      const danger = (r) => s.bugs.filter((b) => b.row === r).reduce((q, b) => q + b.hp * (b.x < 500 ? 2 : 1), 0);
      const rows = [0, 1, 2, 3].map((r) => ({ r, n: s.row(r).length })).filter((q) => q.n < 7).sort((a, b) => a.n - b.n || danger(b.r) - danger(a.r));
      const gun = s.devs.filter((d) => d.kind !== 'pin').sort((a, b) => a.lv - b.lv || danger(b.row) - danger(a.row))[0];
      if (!rows.length || (rows[0].n >= 3 && gun.lv < 2)) return gun && s.upCost(gun) && s.cash >= s.upCost(gun) + 15 ? cell(gun.row, gun.col) : {};
      const { r } = rows[0];
      const step = plan.find(([, c]) => !s.at(r, c));
      const [kind, c] = step;
      if (s.cash < { bep: 50, den: 50, binh: 60, rao: 40, pin: 40 }[kind] || s.preview(kind, r) > s.fuse) return {};
      if (s.sel !== kind) return { x: 96 + ['bep', 'den', 'binh', 'rao', 'pin'].indexOf(kind) * 132, y: 480, btnDown: (m.k = !m.k) };
      return cell(r, c);
    },
    choose: (s) => { const i = s.choice.options.findIndex((o) => /Dây|Bóng|Bán/.test(o.title)); return i < 0 ? 0 : i; },
  },
  'bai-vecto': {
    think(s, t, m) {
      if (s.busy > 0) { m.plan = null; return {}; }
      if (!m.plan) {
        const n = s.hand.length;
        let best = null;
        for (let mask = 1; mask < 1 << n; mask++) {
          const cards = s.hand.filter((_, i) => mask & (1 << i));
          if (cards.length > 5) continue;
          const r = s.evaluate(cards);
          if (!best || r.pts > best.pts) best = { pts: r.pts, ids: cards.map((c) => c.id) };
        }
        const need = (s.goal - s.got) / s.plays;
        // Bài chưa đủ mạnh thì giữ bộ tốt nhất, đổi những lá còn lại
        if (best.pts < need && s.swaps > 0) m.plan = { swap: true, ids: s.hand.filter((c) => !best.ids.includes(c.id)).slice(0, 4).map((c) => c.id) };
        else m.plan = { ids: best.ids };
        if (!m.plan.ids.length) m.plan = { ids: best.ids };
      }
      const n = s.hand.length;
      const at = (id) => { const i = s.hand.findIndex((c) => c.id === id); return { x: 480 + (i - (n - 1) / 2) * Math.min(104, 760 / n), y: 452, btnDown: (m.k = !m.k) }; };
      const extra = s.picked.find((id) => !m.plan.ids.includes(id));
      if (extra !== undefined) return at(extra);
      const next = m.plan.ids.find((id) => !s.picked.includes(id));
      if (next !== undefined) return at(next);
      const swap = m.plan.swap;
      m.k = !m.k;
      if (m.k) m.plan = null;
      return { x: 838, y: swap ? 334 : 262, btnDown: m.k };
    },
    choose: (s) => { const i = s.choice.options.findIndex((o) => /Hệ số Q|Tay dài|Đóng mạch|Lõi|Tụ|Tay rộng/.test(o.title)); return i < 0 ? 0 : i; },
  },
  'giu-nhip': {
    think(s, t, m) {
      const top = s.tops ?? [500, 300, 200];
      const y = (i, v) => 486 - (Math.max(0, Math.min(top[i], v)) / top[i]) * 156;
      const soon = (s.net(s.t + 5) + s.net(s.t + 8) + s.net(s.t + 2)) / 3;
      const coal = Math.max(0, Math.min(s.cap(0), soon - (s.lake > 45 ? 95 : 35)));
      const rest = s.net(s.t + 0.25) - s.out[0];
      const gas = s.lake < 25 ? rest * 0.75 : rest > Math.min(top[1] * 0.9, s.cap(1)) ? rest - Math.min(top[1] * 0.77, s.cap(1) - 10) : 0;
      const want = [coal, rest - s.out[2], gas];
      const err = [Math.abs(s.want[0] - coal) / 30, Math.abs(s.want[1] - want[1]) / 9, Math.abs(s.want[2] - gas) / 30];
      m.wait = (m.wait ?? 0) - 1;
      if (m.i === undefined || (m.wait <= 0 && err[m.i] < 1)) {
        const i = err.indexOf(Math.max(...err));
        if (i !== m.i) { m.i = i; m.wait = 40; m.reach = 16; }
      }
      // Rê tới cần mới rồi mới bấm
      m.reach = (m.reach ?? 0) - 1;
      // Nắm nhầm cần thì buông ra nắm lại
      if (m.reach < -50 && s.sel !== m.i) m.reach = 16;
      return { x: [112, 305, 498][m.i], y: y(m.i, want[m.i]), btnDown: m.reach <= 0 };
    },
    choose: (s) => (s.hearts < 4 ? 2 : 0),
  },
  'tiem-vong-mau': {
    think(s, t, m) {
      const live = s.guests.filter((g) => !g.gone).sort((a, b) => a.wait - b.wait);
      const paint = live.filter((g) => g.kind !== 'doc');
      const tap = (x, y) => ({ x, y, btnDown: (m.k = !m.k) });
      if (s.sent) return {};
      if (s.paint.length) {
        const g = paint.find((q) => s.paint.every((b, i) => q.bands[i] === b));
        return g ? tap(69 + g.bands[s.paint.length] * 91.4, 484) : tap(668, 366);
      }
      const g = live[0];
      if (!g) return {};
      if (g.kind === 'doc') return tap([150, 370, 590, 810][g.seat] + (g.opts.indexOf(g.ohm) - 1) * 66, 268);
      return tap(69 + g.bands[0] * 91.4, 484);
    },
    choose: (s) => (s.hearts < 4 ? 2 : 0),
  },
  'hai-quan': {
    think(s, t, m) {
      const b = s.bag;
      if (b.out || b.x < -20) return {};
      const tap = (x, y) => ({ x, y, btnDown: (m.k = !m.k) });
      const ray = (k) => tap([118, 290, 462, 634][['thuong', 'ngoai', 'tim', 'x'].indexOf(k)], 472);
      // Phải mất vài giây rê kính mới thấy hết
      const look = s.max - s.time;
      if (look < 1.8 + b.things.length * 0.22) return { x: 480 + Math.cos(t * 2.2) * 190, y: 226 + Math.sin(t * 3.1) * 60 };
      const beast = b.things.find((q) => q.bad && !q.got && (q.k === 'meo' || q.k === 'rua'));
      if (beast) return s.ray === 'ngoai' ? tap(beast.x, beast.y) : ray('ngoai');
      const fake = b.stamps.find((q) => q.fake && !q.got);
      if (fake) return s.ray === 'tim' ? tap(fake.x, fake.y) : ray('tim');
      const gun = b.things.find((q) => q.bad && !q.got);
      if (gun) return s.ray === 'x' ? tap(gun.x, gun.y) : ray('x');
      if (s.ray === 'x' && s.unlocked.includes('ngoai')) return ray('ngoai');
      return tap(842, 472);
    },
    choose: (s) => (s.hearts < 4 ? 2 : 0),
  },
  'san-dien': {
    think(s, t, m) {
      if (s.spark || s.win > 0) return {};
      const step = s.lv.path[s.used];
      if (!step) return { x: 78, y: 488, btnDown: (m.k = !m.k) };
      if (step.flip !== s.flip) return { x: 230, y: 488, btnDown: (m.k = !m.k) };
      const c = s.caps[s.sel < 0 ? step.a : s.sel === step.a ? step.b : s.sel];
      return { x: c.x, y: 300, btnDown: (m.k = !m.k) };
    },
    choose: () => 0,
  },
  'vuot-ai': {
    think(s) {
      const g = s.gates.find((q) => !q.done && q.x > s.x - 40);
      if (!g) return {};
      const [lo, hi] = s.span(g);
      let y = s.open(g);
      // Chọn chỗ gần nhất đủ rộng thay vì luôn đi giữa
      if (g.k === 'L') y = Math.max(lo + 46, Math.min(400, s.y));
      if (g.k === 'C') y = Math.min(hi - 46, Math.max(150, s.y));
      if (g.k === 'ss' && Math.min(lo - 74, 486 - hi) > 90) y = s.y < (lo + hi) / 2 ? lo - 46 : hi + 46;
      return { btnDown: s.y + s.vy * 0.24 > y };
    },
    choose: () => 0,
  },
  'bay-nhieu': {
    think(s) {
      let fx = 0;
      let fy = 0;
      for (const q of s.mobs) {
        const dx = s.x - q.x;
        const dy = s.y - q.y;
        const d = Math.hypot(dx, dy) - q.r;
        if (d < 210) { const k = (q.k === 'trum' ? 3 : 1) * ((210 - d) / 210) ** 2 * 2.2; fx += (dx / (d + q.r + 1)) * k; fy += (dy / (d + q.r + 1)) * k; }
      }
      let best = null;
      for (const g of s.gems) { const d = Math.hypot(g.x - s.x, g.y - s.y); if (!best || d / g.n < best.d) best = { d: d / g.n, g }; }
      if (best) { const d = Math.hypot(best.g.x - s.x, best.g.y - s.y) || 1; fx += ((best.g.x - s.x) / d) * 0.8; fy += ((best.g.y - s.y) / d) * 0.8; }
      const prize = s.drop ?? s.mobs.find((q) => q.k === 'vang');
      if (prize) { const d = Math.hypot(prize.x - s.x, prize.y - s.y) || 1; fx += ((prize.x - s.x) / d) * 1.1; fy += ((prize.y - s.y) / d) * 1.1; }
      // Viễn chinh: tránh ô sắp nổ, lách đạn, không đứng gần con sắp nổ
      for (const h of s.hot ?? []) { const dx = s.x - h.x; const dy = s.y - h.y; const d = Math.hypot(dx, dy) || 1; if (d < h.r + 40) { fx += (dx / d) * 3; fy += (dy / d) * 3; } }
      for (const b of s.shots ?? []) { const dx = s.x - b.x; const dy = s.y - b.y; const d = Math.hypot(dx, dy) || 1; if (d < 130 && dx * b.vx + dy * b.vy > 0) { const side = dx * b.vy - dy * b.vx > 0 ? 1 : -1; fx += (b.vy / 150) * side * 1.6; fy += (-b.vx / 150) * side * 1.6; } }
      if (s.cue?.kind === 'vay') { fx += Math.cos(s.cue.a) * 3; fy += Math.sin(s.cue.a) * 3; }
      // Lách ngang khi bị dồn thẳng mặt
      const l = Math.hypot(fx, fy) || 1;
      return { x: 480 + (fx / l) * 140, y: 285 + (fy / l) * 140 };
    },
    choose(s) {
      const order = ['GHÉP', 'Chip', 'Cuộn', 'Tụ', 'Đèn', 'Pin', 'Điện trở', 'Điốt', 'Dây', 'Nam'];
      let best = 0;
      let rank = 99;
      s.choice.options.forEach((o, i) => { const r = order.findIndex((k) => o.title.startsWith(k)); if (r < rank) { rank = r; best = i; } });
      return best;
    },
  },
  'chai-hat': {
    think(s) {
      const b = s.cur;
      if (!b || s.playing >= 0 || s.slide > 0 || (s.cue > 0 && !s.pouring)) return {};
      return { btnDown: s.fill < b.goal - 1.5 };
    },
    choose: () => 0,
  },
  'vuon-du': {
    think(s) {
      if (s.on) {
        const a = Math.atan2(-s.vy, s.vx);
        const v = Math.hypot(s.vx, s.vy);
        return { btnDown: !(s.vx > 0 && a > 0.6 && v > 335) };
      }
      return { btnDown: Boolean(s.aim) && s.vy > -90 };
    },
    choose: () => 0,
  },
  'ech-song': {
    think(s, t, m) {
      if (m.till > t) return { btnDown: true };
      if (s.air || s.hold > 0) return {};
      const u = (i, at) => { const z = s.zone(i); return z.A ? Math.sin(2 * Math.PI * (z.f * (at - z.t0) - (i - z.from) / z.n)) : 0.35; };
      const good = (i, d) => !s.pad(i).gone && Math.min(u(i, s.t + d), u(i, s.t + d + 0.35)) > -0.36;
      const press = (d) => { m.till = t + d; return { btnDown: true }; };
      const long = s.rock(s.at) ? 3 : s.here.n;
      const to = s.at + long;
      // Đáp xuống lá đang chìm cũng được, miễn lá kế nổi lên kịp để nhảy tiếp
      const farOk = !s.pad(to).gone && u(s.at, s.t + 0.22) > -0.6 && (good(to, 0.61) || (!s.pad(to + 1).gone && u(to + 1, s.t + 0.85) > -0.3));
      if (good(s.at + 1, 0.22)) {
        // Đừng nhảy vào chỗ cụt: sau lá kế mà mất lá thì nhảy xa luôn từ đây
        if (s.pad(s.at + 2).gone && farOk && !s.rock(s.at)) return press(0.2);
        return press(0.01);
      }
      if (farOk) return press(0.2);
      if (!s.pad(s.at + 1).gone && u(s.at, s.t + 0.15) < -0.42 && u(s.at + 1, s.t + 0.25) > u(s.at, s.t + 0.25)) return press(0.01);
      return {};
    },
    choose: () => 0,
  },
  'doan-electron': {
    think(s) {
      if (s.ending) return {};
      const r = 10 * Math.sqrt(s.n);
      const g = s.gates.filter((q) => !q.used && q.x > s.x).sort((a, b) => a.x - b.x).slice(0, 2);
      const best = g.length ? g.reduce((a, b) => (s.apply(s.n, b) > s.apply(s.n, a) ? b : a)) : null;
      let y = s.y;
      let top = 1e9;
      for (let q = 110; q <= 444; q += 14) {
        let c = Math.abs(q - s.y) * 0.02;
        for (const o of [...s.ions, ...s.foes.filter((f) => f.alive > 0).map((f) => ({ x: f.x, y: f.y, r: 20 + Math.sqrt(f.alive) * 7 }))]) {
          const d = o.x - s.x;
          if (d < -60 || d > 340) continue;
          c += Math.max(0, r + o.r + 8 - Math.abs(q - o.y)) * 0.5;
        }
        if (best && best.x - s.x < 300) c += Math.max(0, best.y0 + 30 - q, q - best.y1 + 30) * (best.x - s.x < 170 ? 3 : 0.4);
        if (c < top) { top = c; y = q; }
      }
      return { x: 480, y };
    },
    choose: (s) => (s.level < 6 ? 0 : 1),
  },
  'bep-dien': {
    think(s, t, m) {
      const W = [0, 500, 1000, 2000];
      const X = [150, 360, 570, 780];
      const tap = (x, y) => ({ x, y, btnDown: (m.k = !m.k) });
      if (s.dark > 0) return {};
      const ripe = s.pots.findIndex((q) => q.dish && q.e >= q.dish.E);
      if (ripe >= 0) return tap(X[ripe], 290);
      let sum = 0;
      const want = s.pots.map((q) => {
        if (!q.dish) return 0;
        let k = 3;
        while (k > 0 && (W[k] > q.dish.max || sum + W[k] > s.limit)) k -= 1;
        sum += W[k];
        return k;
      });
      const less = s.pots.findIndex((q, i) => q.p > W[want[i]]);
      if (less >= 0) return tap(X[less] - 69 + want[less] * 46, 430);
      const more = s.pots.findIndex((q, i) => q.p < W[want[i]]);
      if (more >= 0) return tap(X[more] - 69 + want[more] * 46, 430);
      const free = s.pots.findIndex((q) => !q.dish);
      if (free >= 0 && s.orders.length) return tap(X[free], 290);
      return {};
    },
    choose: (s) => (s.hearts < 4 ? 2 : s.limit < 5000 ? 0 : 1),
  },
  'danh-lua': {
    think(s) {
      const lead = -Math.log(1 - 0.84 / s.Imax) * s.tau * s.rps;
      return { btnDown: s.ph > s.aim - lead && s.ph < s.aim };
    },
    choose: (s) => (s.tau > 0.12 ? 1 : s.win < 0.06 ? 2 : 0),
  },
  'co-nam-cham': {
    think(s, t, m) {
      if (s.stage !== 'ban') { m.plan = null; return {}; }
      const X = (x) => 24 + (x + 0.5) * 68;
      const Y = (y) => 66 + (y + 0.5) * 68;
      const tap = (x, y) => ({ x: X(x), y: Y(y), btnDown: (m.k = !m.k) });
      if (!m.plan) {
        const p = s.think();
        if (!p) return { altDown: (m.a = !m.a) };
        m.plan = [p.car, p.x, p.y, p.bot];
        m.tries = 0;
      }
      const [i, x, y, id] = m.plan;
      const car = s.board.cars[i];
      const bot = s.board.bots.find((q) => q.id === id);
      if (car.shot || ((id < 0 || !bot) && car.x === x && car.y === y)) { m.plan = null; return {}; }
      // Bấm trượt thì bỏ kế hoạch cũ, nghĩ lại
      if (++m.tries > 14) { m.plan = null; return {}; }
      if (s.sel !== i) return tap(car.x, car.y);
      if (car.x !== x || car.y !== y) return tap(x, y);
      return tap(bot.x, bot.y);
    },
    choose: (s) => (s.lives < 4 ? 2 : s.force < 2 ? 0 : s.walk < 5 ? 1 : 2),
  },
  'phu-song': {
    think(s, t, m) {
      if (m.hold) { const h = m.hold; m.hold = null; return { ...h, btnDown: false }; }
      if (m.wait > t) return {};
      m.wait = t + 0.25;
      const count = (list) => {
        const load = list.map(() => 0);
        let n = 0;
        for (const h of s.homes) { const r = s.signal(h.x, h.y, list); if (r.sig === 'tot') { load[r.by] += 1; if (load[r.by] <= s.cap) n += 1; } }
        return n;
      };
      const press = (x, y) => { m.hold = { x, y }; return { x, y, btnDown: true }; };
      const now = s.towers.map((q) => ({ ...q, boot: 0 }));
      const base = count(now);
      if (base === s.homes.length) return {};
      let best = null;
      now.forEach((q, i) => { for (let k = 0; k < s.channels; k++) { if (k === q.ch) continue; const n = count(now.map((o, j) => (j === i ? { ...o, ch: k } : o))); if (n > base && (!best || n > best.n)) best = { n, i }; } });
      if (best) { const q = s.towers[best.i]; return press(q.x, q.y - 14); }
      if (s.stock > 0) {
        for (const h of s.homes) for (let a = 0; a < 8; a++) for (const r of [38, 78]) {
          const x = h.x + Math.cos(a * 0.785) * r;
          const y = h.y + Math.sin(a * 0.785) * r;
          if (!s.canPlace(x, y) || s.towers.some((q) => Math.hypot(q.x - x, q.y - 14 - y) < 31)) continue;
          for (let ch = 0; ch < s.channels; ch++) { const n = count([...now, { x, y, ch, boot: 0, load: 0 }]); if (n > base && (!best || n > best.n)) best = { n, x, y }; }
        }
        if (best) return press(best.x, best.y);
      }
      return {};
    },
    choose: (s) => (s.channels < 3 ? 1 : s.cap < 9 ? 2 : s.channels < 4 ? 1 : s.week % 3 ? 0 : 2),
  },
  'cau-ca': {
    think(s) {
      if (s.phase2 === 'keo') return { x: s.x, y: 300, btnDown: !s.rage && s.F < s.limit * 0.8 };
      if (s.phase2 !== 'tha') return {};
      const worth = [20, 45, 80, 140, 240, 420];
      const pull = [17, 25, 32, 39, 48, 58];
      let best = null;
      for (const f of s.fish) {
        if (f.y > s.depth || f.y < s.y - 160 || pull[f.k] > s.limit * 1.02) continue;
        const t = Math.abs(f.y - s.y) / 290;
        const fx = Math.max(60, Math.min(900, f.x + f.dir * 40 * t));
        const cost = Math.max(t, Math.abs(fx - s.x) / 300) + 4;
        const v = worth[f.k] / cost;
        if (!best || v > best.v) best = { v, f, fx };
      }
      if (!best) return { x: 480, y: 300 };
      return { x: best.fx, y: 300, btnDown: s.y > best.f.y };
    },
    choose: (s) => (s.limit < 50 ? 0 : s.depth < 1000 ? 1 : s.reel < 180 ? 2 : 0),
  },
  'trung-hoa': {
    think(s, t, m) {
      const at = (i) => ({ x: 208 + ((i % 8) + 0.5) * 68, y: 66 + (Math.floor(i / 8) + 0.5) * 68 });
      if (s.fall > 0) { m.plan = null; return {}; }
      if (!m.plan) {
        if (m.wait > t) return {};
        m.plan = s.find(6);
        m.k = 0;
        m.go = t + 0.9;
        m.off = 0;
      }
      if (!m.plan.length) { m.plan = null; return {}; }
      const p = at(m.plan[Math.min(m.k, m.plan.length - 1)]);
      if (t < m.go) return { ...p, btnDown: s.path.length > 0 };
      if (m.k >= m.plan.length) { if (!s.path.length || ++m.off > 40) { m.plan = null; m.wait = t + 0.4; } return { ...p, btnDown: false }; }
      if (s.path.length > m.k) { m.k += 1; m.go = t + 0.09; return { ...p, btnDown: true }; }
      // Kéo hụt thì nhả ra làm lại
      if (t > m.go + 1.6) { m.plan = null; m.wait = t + 0.4; return { btnDown: false }; }
      return { ...p, btnDown: true };
    },
    choose: (s) => (s.hearts < 3 ? 2 : 1),
  },
  'tha-keo': {
    think(s) {
      const q = s.candy;
      if (!q || q.free || s.swap > 0) return {};
      const p = s.pends[q.p];
      const path = s.drop(p, s.t);
      const off = Math.abs(path.x - s.mouthAt(s.t + path.t));
      const stars = s.stars.every((z) => { for (let i = 0; i < path.pts.length; i += 2) if (Math.hypot(path.pts[i] - z.x, path.pts[i + 1] - z.y) < 34) return true; return false; });
      return { btnDown: !path.hit && off < s.mouth.half * 0.4 && (stars || s.hunger < 0.5) };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.extra < 10 ? 0 : 1),
  },
  'dong-dat': {
    think(s, t, m) {
      if (m.round !== s.round) { m.round = s.round; m.at = 0; }
      if (s.guess || s.known < 3) return { x: 480, y: 240 };
      if (!m.at) m.at = t + 0.35;
      if (t < m.at) return { x: s.src.x, y: s.src.y };
      return { x: s.src.x, y: s.src.y, btnDown: Math.floor(t * 8) % 2 === 0 };
    },
    choose: (s) => (s.many < 5 ? 0 : s.shield < 2 ? 2 : 1),
  },
  'bi-dien': {
    think(s) {
      if (s.ready > 0) return { x: 480, y: 300, btnDown: s.ready < 2.4 };
      const b = s.ball;
      let hands = {};
      const soon = b.y + b.vy * 0.05;
      if (soon > 446 && b.vy > -40 && b.y < 520 && b.x > 384 && b.x < 576) hands = { x: b.x < 480 ? 340 : 620, y: 300, btnDown: true };
      const pull = s.bumps.find((o) => o.q !== s.sign && Math.hypot(o.x - b.x, o.y - b.y) < 44);
      const save = b.y > 380 && b.vy > 0 && s.bumps.some((o) => o.q === s.sign && Math.hypot(o.x - b.x, o.y - b.y) < 130);
      return { ...hands, altDown: s.cool <= 0 && Boolean(pull || save) };
    },
    choose: (s) => (s.balls < 3 ? 0 : s.coolMax > 0.6 ? 1 : 0),
  },
  'nam-giay': {
    think(s, t, m) {
      if (s.stage !== 'làm') { m.tap = 0; return { x: 480, y: 280 }; }
      const hit = (p) => { m.tap = m.tap || t + 0.25; return { x: p.x, y: p.y, btnDown: t > m.tap && Math.floor(t * 8) % 2 === 0 }; };
      switch (s.mini) {
        case 'dinh': return { btnDown: s.spot() > 0.93 };
        case 'tu': return { btnDown: s.a < s.goal + s.b * 0.4 };
        case 'khop': return { x: 200 + ((s.goal - 0.6) / 4.8) * 560, y: 430 };
        case 'chon': case 'dem': return hit(s.list.find((p) => p.i === s.goal));
        case 'du': return { btnDown: Math.cos(s.clock * s.b) < -0.86 };
        case 'bat': { const p = s.list.filter((q) => !q.i && !q.on).sort((a, b) => b.y - a.y)[0]; return p ? { x: p.x, y: 430 } : {}; }
        case 'cong': return { x: s.goal, y: 430 };
        case 'can': return { x: 480 - (s.a * 2.4 + s.v * 0.9) * 240, y: 300 };
        default: { const p = s.list.find((q) => q.on); return p ? { x: p.x, y: p.y, btnDown: Math.floor(t * 7) % 2 === 0 } : {}; }
      }
    },
    choose: (s) => (s.hearts < 4 ? 0 : 1),
  },
  'dien-bao': {
    think(s, t, m) {
      const MORSE = { E: '.', T: '-', A: '.-', I: '..', N: '-.', M: '--', S: '...', O: '---', R: '.-.', D: '-..', U: '..-', K: '-.-', G: '--.', W: '.--', H: '....', L: '.-..', C: '-.-.', V: '...-', P: '.--.', B: '-...' };
      if (m.until > t) return { btnDown: m.on };
      if (m.on) { m.on = false; m.until = t + 0.14; return { btnDown: false }; }
      if (m.code) { const c = m.code[0]; m.code = m.code.slice(1); m.on = true; m.until = t + (c === '-' ? 0.36 : 0.09); return { btnDown: true }; }
      if (s.code) return {};
      const list = (s.lock ? [s.lock] : s.ships.filter((q) => !q.away)).sort((a, b) => a.x - b.x);
      if (!list.length) return {};
      m.code = MORSE[list[0].word[list[0].at]];
      m.until = t + 1;
      m.on = false;
      return {};
    },
    choose: (s) => (s.hearts < 4 ? 0 : s.horn < 2 ? 2 : 1),
  },
  'lang-sang': {
    think(s, t, m) {
      if (s.bub && s.bub.life < 5) return { x: s.bub.x, y: s.bub.y, btnDown: Math.floor(t * 6) % 2 === 0 };
      if (!(m.next > t)) {
        m.next = t + 0.5;
        const h = s.has;
        const want = [];
        if (s.time > 60) {
          if (h.nuoc < 4) want.push(1);
          if (h.gio < 5) want.push(2);
          if (h.nuoc >= 3 && h.nang < 6) want.push(3);
          if (h.tram < 3 && s.gross > 8) want.push(5);
          if (h.nuoc < 9) want.push(1);
          if (h.gio < 12) want.push(2);
          if (h.nang < 14) want.push(3);
        }
        if (h.binh < 6 && Math.min(...[0, 1, 2, 3].map((i) => s.cost(i))) > s.cap * 0.55) want.unshift(4);
        const payback = (i) => { const add = i === 1 ? 1.3 : i === 2 ? 4.2 : i === 3 ? 5.4 : i === 5 ? s.gross * 0.11 : 1; return s.cost(i) / add; };
        want.sort((a, b) => (a === 4 ? -1 : b === 4 ? 1 : payback(a) - payback(b)));
        const top = want[0];
        m.buy = top !== undefined && payback(top) < s.time * 0.3 ? top : 0;
        if (s.cost(m.buy) > s.cap && h.binh < 7) m.buy = 4;
      }
      if (s.e >= s.cost(m.buy)) { m.go = m.go || t; return { x: 780, y: 62 + m.buy * 70 + 30, btnDown: t - m.go > 0.35 && Math.floor(t * 6) % 2 === 0 }; }
      m.go = 0;
      return { x: 92, y: 452, btnDown: Math.floor(t * 12) % 2 === 0 };
    },
    choose: (s) => (s.has.nha < 15 ? 0 : s.has.nha < 25 ? 1 : 0),
  },
  'bi-bang': {
    think(s, t, m) {
      const id = s.round * 10 + s.turn;
      if (s.mode === 'ngam') {
        if (m.id !== id) { m.id = id; m.p = s.plan(0, s.spin); m.foe = m.p.v > 450; }
        const goal = (m.p.v * (m.foe ? 1 : 0.97) - 220) / 480;
        return { x: 772, y: 290 + Math.tan(m.p.ang) * 676, btnDown: s.clock < 11 && s.wait <= 0 && !(s.charging && s.power >= goal) };
      }
      const q = s.cur;
      if (s.mode === 'truot' && q && q.on && q.who === 0 && s.wait <= 0) {
        const v = Math.hypot(q.vx, q.vy) || 1;
        return { x: 772, y: 290, btnDown: !m.foe && q.x + ((v * v) / 248) * (q.vx / v) < 764 };
      }
      return { x: 772, y: 290 };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.heavy < 1.5 ? 1 : 0),
  },
  'doi-nang-luong': {
    think(s, t, m) {
      const gate = 868;
      if (!s.orb) {
        if (m.press && t < m.press) return { x: 66, y: m.sy, btnDown: true };
        if (m.press) { m.press = 0; m.way = null; m.rest = t + 0.15; }
        if ((m.rest ?? 0) > t) return {};
        let top = null;
        for (const g of s.guests) {
          if (!g || g.glad > 0) continue;
          for (const src of s.sources) {
            const r = s.route(src.en, g.want);
            if (!r || src.cool > 0) continue;
            const v = Math.min(1, r.j / (g.need - g.got)) - r.path.length * 0.08 - (g.left / g.max) * 0.4;
            if (!top || v > top.v) top = { v, g, src, r };
          }
        }
        if (!top) return { x: 66, y: 272 };
        if (Math.hypot(s.cx - 66, s.cy - top.src.y) > 34) return { x: 66, y: top.src.y };
        // Tìm đường tránh những máy sẽ đổi nhầm
        const gridX = [150, 215, 369, 523, 690, 768];
        const gridY = [80, 205, 339, 470];
        const nodes = gridX.flatMap((x) => gridY.map((y) => ({ x, y })));
        const far = (a, b, c) => { const L = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1; const u = Math.max(0, Math.min(1, ((c.x - a.x) * (b.x - a.x) + (c.y - a.y) * (b.y - a.y)) / L)); return Math.hypot(c.x - a.x - (b.x - a.x) * u, c.y - a.y - (b.y - a.y) * u); };
        const walk = (a, b, en, skip) => {
          const free = (p, q) => s.machines.every((z) => z === skip || z.k.from !== en || far(p, q, z) > 52);
          if (free(a, b)) return [b];
          const all = [a, ...nodes, b];
          const dist = all.map(() => 1e9); const prev = all.map(() => -1); const done = all.map(() => false);
          dist[0] = 0;
          for (;;) {
            let k = -1;
            all.forEach((_, i) => { if (!done[i] && dist[i] < 1e9 && (k < 0 || dist[i] < dist[k])) k = i; });
            if (k < 0) return [b];
            if (k === all.length - 1) break;
            done[k] = true;
            all.forEach((p, i) => { const d = Math.hypot(p.x - all[k].x, p.y - all[k].y) + 12; if (!done[i] && d < 330 && dist[k] + d < dist[i] && free(all[k], p)) { dist[i] = dist[k] + d; prev[i] = k; } });
          }
          const out = [];
          for (let k = all.length - 1; k > 0; k = prev[k]) out.unshift(all[k]);
          return out;
        };
        m.way = [];
        let from = { x: 66, y: top.src.y };
        let en = top.src.en;
        for (const z of top.r.path) { m.way.push(...walk(from, { x: z.x, y: z.y, turn: z.k.to }, en, z)); from = z; en = z.k.to; }
        m.way.push(...walk(from, { x: gate, y: top.g.y }, en, null));
        m.press = t + 0.6; m.sy = top.src.y;
        return { x: 66, y: top.src.y, btnDown: true };
      }
      if (!m.way || !m.way.length) return { btnDown: false };
      const p = m.way[0];
      const d = Math.hypot(s.orb.x - p.x, s.orb.y - p.y);
      if (p.turn ? s.orb.en === p.turn && d < 34 : d < 20) { m.way.shift(); if (!m.way.length) return { x: p.x, y: p.y, btnDown: false }; }
      return { x: m.way[0].x, y: m.way[0].y, btnDown: true };
    },
    choose: (s) => (s.hearts < 3 ? 2 : 0),
  },
  'chay-tau': {
    think(s, t, m) {
      if (s.hold) {
        m.press = 0;
        if (m.go === undefined) return { btnDown: false };
        const done = Math.abs(s.cx - m.go) < 14;
        if (done) { m.go = undefined; m.next = t + 0.25; return { x: m.go, y: m.y, btnDown: false }; }
        return { x: m.go, y: m.y, btnDown: true };
      }
      if (m.press && t < m.press) return { x: m.px, y: m.y, btnDown: true };
      m.press = 0;
      m.go = undefined;
      if ((m.next ?? 0) > t) return {};
      if (m.plan && s.hover && s.hover.id === m.plan.id && s.hover.k === m.plan.k && Math.hypot(s.cx - m.plan.x, s.cy - m.plan.y) < 26) {
        m.go = Math.min(940, s.cx + m.plan.w * (730 / 18)); m.y = m.plan.y; m.px = s.cx; m.press = t + 0.6; m.plan = null;
        return { x: s.cx, y: s.cy, btnDown: true };
      }
      if (m.plan && t < m.plan.until) return { x: m.plan.x, y: m.plan.y };
      m.plan = null;
      m.next = t + 0.2;
      const c = s.clash[0];
      if (!c) return {};
      let top = null;
      for (const id of [c.a, c.b]) {
        const q = s.trains.find((z) => z.id === id);
        if (!q) continue;
        const n = s.nodes(q);
        for (let k = 0; k < n.length - 1; k++) {
          if (n[k].go < s.t + 0.5 || n[k].at > c.t || s.xOf(n[k].go) > 900) continue;
          for (let w = 0.5; w <= 9; w += 0.5) {
            const wait = [...q.wait]; wait[k] += w;
            const mine = s.nodes(q, wait);
            let bad = 0;
            for (const o of s.trains) if (o !== q) bad += s.crossings([mine, s.nodes(o)], s.t, [0, 1]).filter((z) => z.t < s.t + 15).length;
            const cost = bad * 14 + w;
            if (!top || cost < top.cost) top = { cost, id, k, w, x: s.xOf(n[k].go + 0.35), y: n[k].y + Math.sign(n[k + 1].y - n[k].y) * q.v * 0.35, until: t + 1.3 };
          }
        }
      }
      m.plan = top;
      return top ? { x: top.x, y: top.y } : {};
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.stations.length < 7 ? 0 : 1),
  },
  'guong-ma': {
    think(s) {
      const g = [...s.ghosts].sort((a, b) => (a.d - 40) / a.v - (b.d - 40) / b.v)[0];
      if (!g) return { btnDown: s.fog > 0 };
      const lamp = [...s.lamps].sort((a, b) => Math.abs(Math.atan2(Math.sin(a.a - g.a), Math.cos(a.a - g.a))) - Math.abs(Math.atan2(Math.sin(b.a - g.a), Math.cos(b.a - g.a))))[0];
      const n = s.aimFor(lamp.a, g.a);
      return { x: 480 + Math.cos(n) * 170, y: 296 + Math.sin(n) * 170, btnDown: s.fog > 0 };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.lamps.length < 3 ? 0 : 1),
  },
  'tau-luon': {
    think(s) {
      const next = s.feats.filter((f) => !f.done && f.x > s.front - 40).sort((a, b) => a.x - b.x);
      const f = next.find((q) => q.kind !== 'sao' && q.kind !== 'pin' && q.x < s.front + 230) ?? next[0];
      let h = 180;
      if (f) h = f.kind === 'nui' ? f.h + 34 : f.kind === 'dam' ? f.h - 78 : f.kind === 'cong' ? f.h * 0.55 : f.h - 20;
      h = Math.min(h, s.energyAt(s.front + 60) - 40);
      return { x: 700, y: 496 - Math.max(20, h) };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.loss > 0.03 ? 0 : 1),
  },
  'ca-ban': {
    think(s, t) {
      const b = s.bird;
      if (b && b.t > 0 && Math.abs(s.x - b.x) < 78) return { x: b.x > 480 ? b.x - 260 : b.x + 260, y: 200 };
      const list = s.bugs.filter((q) => q.kind !== 'ong' && q.x > 30 && q.x < 930).sort((p, q) => Math.abs(p.x - s.x) - Math.abs(q.x - s.x));
      const q = list.find((z) => !s.bugs.some((o) => o.kind === 'ong' && Math.abs(Math.atan2(o.x - s.x, 452 - o.y) - Math.atan2(z.x - s.x, 452 - z.y)) < 0.09));
      if (!q) return { x: 480, y: 200 };
      const lead = Math.hypot(q.x - s.x, 452 - q.y) / 980;
      const x = q.x + q.vx * lead * (q.kind === 'chuon' ? 0.5 : 1);
      return { x, y: q.y, btnDown: s.ammo > 0 && Math.abs(s.aim.x - x) < 26 && Math.floor(t * 5) % 2 === 0 };
    },
    choose: (s) => (s.hearts < 2 ? 2 : s.ammoMax < 9 ? 1 : 2),
  },
  'quy-dao': {
    think(s) {
      if (s.flying) return {};
      const i = s.target();
      if (i <= s.at) return {};
      const p = s.posts[i];
      const L = Math.hypot(s.vx, s.vy);
      return { btnDown: Math.abs((p.x - s.x) * s.vy - (p.y - s.y) * s.vx) / L < p.r * 0.55 };
    },
    choose: (s) => (s.hearts < 3 ? 2 : 1),
  },
  'do-kim-loai': {
    think(s, t, m) {
      if (m.day !== s.day) { m.day = s.day; m.known = new Set(); m.lane = 0; }
      for (const q of s.items) if (!q.dug && s.pullOf(q) > 0.13) m.known.add(q);
      const list = [...m.known].filter((q) => !q.dug && q.y > s.tide + 8).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y));
      if (list.length) return { x: list[0].x, y: list[0].y, btnDown: Math.hypot(list[0].x - s.x, list[0].y - s.y) < 18 };
      const step = s.coil * 0.95;
      const y = Math.min(384, Math.max(118 + Math.floor(m.lane / 2) * step, s.tide + 34));
      const x = [480, 880, 880, 80, 80, 880, 880, 80, 80, 880, 880, 80][Math.min(11, m.lane)];
      if (Math.abs(s.x - x) < 30 && Math.abs(s.y - y) < 30) m.lane += 1;
      return { x, y };
    },
    choose: (s) => (s.coil < 100 ? 0 : s.walk < 220 ? 2 : s.shovel < 1.6 ? 1 : 0),
  },
  'nup-bong': {
    think(s, t, m) {
      if (s.lit > 0.05 && s.alarm > 0.5 && s.cover > 0.12) return { x: s.x, y: s.y, btnDown: true };
      const list = s.fish.filter((f) => !f.got).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y));
      const goal = list[0] ?? { x: 900, y: 285 };
      if (m.room !== s.room || !m.path || t > m.next || m.goal !== goal.x + goal.y) {
        m.room = s.room; m.next = t + 0.3; m.goal = goal.x + goal.y;
        const NX = 28; const NY = 14; const px = (i) => 69 + (i % NX) * 30.4; const py = (i) => 84 + Math.floor(i / NX) * 30.8;
        const near = (x, y) => { let b = 0; let d = 1e9; for (let i = 0; i < NX * NY; i++) { const e = Math.hypot(px(i) - x, py(i) - y); if (e < d && s.free(px(i), py(i), 13)) { d = e; b = i; } } return b; };
        const dist = new Array(NX * NY).fill(1e9); const prev = []; const open = [near(goal.x, goal.y)]; const from = near(s.x, s.y); dist[open[0]] = 0;
        while (open.length) {
          let k = 0; for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[k]]) k = i;
          const a = open.splice(k, 1)[0]; if (a === from) break;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const x = (a % NX) + dx; const y = Math.floor(a / NX) + dy; if (x < 0 || y < 0 || x >= NX || y >= NY) continue;
            const b = y * NX + x; if (!s.free(px(b), py(b), 13)) continue;
            const w = dist[a] + 1 + s.lightAt(px(b), py(b)) * 9;
            if (w < dist[b]) { if (dist[b] === 1e9) open.push(b); dist[b] = w; prev[b] = a; }
          }
        }
        m.path = []; for (let i = from; i !== undefined && m.path.length < 90; i = prev[i]) m.path.push([px(i), py(i)]);
        m.path.push([goal.x, goal.y]);
      }
      let to = m.path[Math.min(1, m.path.length - 1)];
      for (let i = 2; i < Math.min(9, m.path.length); i++) {
        const [px, py] = m.path[i]; let ok = true;
        for (let k = 0; k <= 8 && ok; k++) ok = s.free(s.x + ((px - s.x) * k) / 8, s.y + ((py - s.y) * k) / 8, 11) && (s.lit > 0.05 || s.lightAt(s.x + ((px - s.x) * k) / 8, s.y + ((py - s.y) * k) / 8) < 0.05);
        if (ok) to = m.path[i];
      }
      return { x: to[0], y: to[1] };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.speed < 190 ? 0 : 1),
  },
  'guong-doi': {
    think(s) {
      const gems = s.gems.map((g) => [Math.hypot(g.u - s.me.u, g.v - s.me.v) - (g.big ? 60 : 0), g]).sort((a, b) => a[0] - b[0]);
      const g = gems[0]?.[1] ?? { u: 0, v: 110 };
      let best = -1e9; let at = s.me;
      for (let i = 0; i < 25; i++) {
        const a = (i / 24) * Math.PI * 2; const go = i === 24 ? 0 : s.speed;
        let k = 0; let last = s.me;
        // Nhẩm trước gần một giây: vừa đi vừa xem ma sẽ ở đâu
        for (const h of [0.1, 0.25, 0.4, 0.6, 0.8]) {
          const p = { u: s.me.u + Math.cos(a) * go * h, v: Math.max(12, s.me.v + Math.sin(a) * go * h) };
          const r = Math.hypot(p.u, p.v); if (r > 208) { p.u *= 208 / r; p.v *= 208 / r; }
          for (const q of s.ghosts) { const d = Math.hypot(p.u - q.u - q.vu * h, p.v - q.v - q.vv * h); if (d < 48) k -= (48 - d) * 9 * (1.2 - h); }
          if (h === 0.25) last = p;
        }
        k -= Math.hypot(last.u - g.u, last.v - g.v);
        if (k > best) { best = k; at = last; }
      }
      return s.world(at);
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.sense < 68 ? 0 : 1),
  },
  'tau-ngam': {
    think(s, t, m) {
      if (s.y < 30 && s.cargo.length) return { x: s.x, y: 200, btnDown: true };
      const kg = { so: 1, ngoc: 1, binh: 3, vang: 6, ruong: 9, khi: 0 };
      const worth = { so: 10, ngoc: 35, binh: 50, vang: 130, ruong: 260, khi: 60 };
      if (s.air > s.airMax - 1) m.home = false;
      if (s.air < s.y / 115 + 5 || s.kg >= s.cap) m.home = true;
      let goal = { x: s.x, y: -20 };
      if (!m.home) {
        const list = s.loot.filter((q) => !q.got && s.kg + kg[q.kind] <= s.cap && q.y / 115 + Math.abs(q.y - s.y) / 150 + 6 < s.air);
        list.sort((a, b) => (Math.abs(a.x - s.x) + Math.abs(a.y - s.y) + 60) / worth[a.kind] ** 0.6 - (Math.abs(b.x - s.x) + Math.abs(b.y - s.y) + 60) / worth[b.kind] ** 0.6);
        if (list.length) goal = list[0]; else m.home = true;
      }
      let x = goal.x;
      for (const f of s.foes) if (!f.dead) { const dx = s.x - f.x; const dy = f.y - s.y; if (Math.abs(dx) < 76 && Math.abs(dy) < 150 && dy * (s.vy || 1) > -30) x = s.x + (dx >= 0 ? 170 : -170); }
      return { x, y: 200, btnDown: s.y + s.vy * 0.8 > goal.y, altDown: s.kg > s.cap && Math.floor(t * 4) % 2 === 0 };
    },
    choose: (s) => (s.hearts < 3 ? 3 : s.airMax < 50 ? 1 : 0),
  },
  'bap-benh': {
    think(s, t, m) {
      if (s.falling > 0 || s.riders.some((r) => !r.on)) return {};
      // Cứ hai con thì dừng lại nhẩm một lần
      const turn = `${s.bal}/${Math.floor(s.riders.length / 2)}`;
      if (m.turn !== turn) { m.turn = turn; m.plan = [turn]; return {}; }
      const W = { chuot: 1, meo: 2, cho: 3, lon: 4, gau: 6, voi: 8, bong: -2 };
      const M = s.moment; const w = W[s.line[0]]; const w2 = W[s.line[1]];
      let best = -1e9; let at = 1;
      for (let c = -6; c <= 6; c++) {
        const d = c - s.piv; if (!d) continue;
        const a = M + w * d;
        let k = -Math.abs(a) * 0.5 - (Math.abs(a) > s.limit ? 500 : 0);
        if (a === 0 && s.riders.length) k += 200;
        for (let e = -6; e <= 6; e++) if (e !== s.piv && a + w2 * (e - s.piv) === 0) { k += 60; break; }
        if (k > best) { best = k; at = c; }
      }
      return { x: 480 + at * 58, y: 300, btnDown: Math.floor(t * 6) % 2 === 0 };
    },
    choose: (s) => (s.hearts < 3 ? 2 : 1),
  },
  'cap-quang': {
    think(s, t, m) {
      if (!s.drawing) {
        const list = s.houses.filter((h) => h.state === 'cho').sort((a, b) => a.left - b.left);
        if (!list.length) { m.at = null; return { x: 82, y: 292 }; }
        const h = list[0];
        const from = [{ x: 82, y: 292, sig: 1, left: 99 }, ...s.houses.filter((q) => q.state === 'noi' && q.left > 5 && q.sig > 0.93)].sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
        if (m.at === from.x + h.x * 1000) return { x: from.x, y: from.y, btnDown: t > m.wait };
        m.at = from.x + h.x * 1000; m.wait = t + 0.35;
        const N = 30; const P = [];
        for (let i = 0; i <= N; i++) P.push([from.x + ((h.x - from.x) * i) / N, from.y + ((h.y - from.y) * i) / N + Math.sin((i / N) * Math.PI) * 2]);
        const solid = [...s.rocks, ...s.houses.filter((q) => q !== h && q !== from && q.state === 'cho').map((q) => ({ x: q.x, y: q.y, r: 18 }))];
        for (let k = 0; k < 160; k++) for (let i = 1; i < N; i++) {
          P[i][0] += ((P[i - 1][0] + P[i + 1][0]) / 2 - P[i][0]) * 0.5; P[i][1] += ((P[i - 1][1] + P[i + 1][1]) / 2 - P[i][1]) * 0.5;
          for (const q of solid) { const dx = P[i][0] - q.x; const dy = P[i][1] - q.y; const d = Math.hypot(dx, dy) || 1; if (d < q.r + 30) { P[i][0] = q.x + (dx / d) * (q.r + 30); P[i][1] = q.y + (dy / d) * (q.r + 30); } }
          P[i][1] = Math.max(82, Math.min(512, P[i][1]));
        }
        m.path = P; m.i = 0;
        return { x: from.x, y: from.y, btnDown: t > m.wait };
      }
      m.at = null;
      const hx = s.pts[s.pts.length - 2]; const hy = s.pts[s.pts.length - 1];
      while (m.i < m.path.length - 1 && Math.hypot(m.path[m.i][0] - hx, m.path[m.i][1] - hy) < 46) m.i += 1;
      return { x: m.path[m.i][0], y: m.path[m.i][1], btnDown: true };
    },
    choose: (s) => (s.hearts < 4 ? 2 : s.n2 > 1.15 ? 0 : 1),
  },
  'chem-mau': {
    think(s, t, m) {
      const list = s.fruits.filter((f) => !f.cut && f.known && f.y > 80 && f.y < 500).sort((a, b) => b.vy - a.vy);
      if (!list.includes(m.f)) m.f = list[0];
      const f = m.f;
      if (!f) return { x: s.px, y: s.py };
      const fx = f.x + f.vx * 0.06; const fy = f.y + f.vy * 0.06;
      const dx = fx - s.px; const dy = fy - s.py; const d = Math.hypot(dx, dy) || 1;
      const ex = fx + (dx / d) * 90; const ey = fy + (dy / d) * 90;
      const bad = s.fruits.some((q) => { if (q.known || q.cut) return false; const k = Math.max(0, Math.min(1, ((q.x - s.px) * (ex - s.px) + (q.y - s.py) * (ey - s.py)) / ((d + 90) ** 2))); return Math.hypot(s.px + (ex - s.px) * k - q.x, s.py + (ey - s.py) * k - q.y) < 62; });
      if (bad) return { x: s.px + (f.x > 480 ? -200 : 200), y: Math.max(100, f.y - 60) };
      return { x: ex, y: ey, btnDown: true };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.missMax < 9 ? 1 : 0),
  },
  'san-anh': {
    think(s, t) {
      const q = s.subjects.filter((z) => !z.gone).sort((a, b) => (a.kind === 'chim' ? 5 : a.d) - (b.kind === 'chim' ? 5 : b.d))[0];
      if (!q) return { x: s.x, y: 180 };
      const d = q.kind === 'chim' ? q.d : Math.max(1.12, q.d - q.v * 0.12);
      const mm = (0.05 * d) / (d - 0.05) * 1000;
      const ready = q.kind === 'chim' || q.d < 3.4;
      return { x: q.x, y: 112 + ((mm - 50.1) / 2.4) * 364, btnDown: ready && s.sharp(q) > 0.78 && Math.abs(q.x - s.x) < 60 && Math.floor(t * 8) % 2 === 0 };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.depth < 0.24 ? 0 : 1),
  },
  'tha-hang': {
    think(s, t, m) {
      const q = s.sites.filter((z) => !z.done && !z.missed && z.x > s.x - 10).sort((a, b) => a.x - b.x)[0];
      let y = 235;
      for (const p of s.poles) if (p.x > s.x - 40 && p.x < s.x + 330) y = Math.min(y, 470 - p.h - 42);
      for (const b of s.birds) if (b.x > s.x - 40 && b.x < s.x + 300 && Math.abs(b.y - y) < 60) y = y > 130 ? b.y + 74 : b.y - 60;
      if (q && m.sent !== q) {
        const T = s.fallTime(s.y + 22, q.top);
        const tx = q.kind === 'xuong' ? q.x + q.v * T : q.kind === 'be' ? q.x0 + Math.sin((q.ph + T) * 1.1) * 36 : q.x;
        if (tx - s.x <= s.v * T + 4) { m.sent = q; m.up = t + 0.09; }
      }
      if (m.sent && !s.packs.length && t > m.up + 0.2 && !m.sent.done) m.sent = null;
      return { x: 480, y, btnDown: t < (m.up ?? 0) };
    },
    choose: (s) => (s.hearts < 4 ? 2 : 1),
  },
  'ca-noc': {
    think(s) {
      const near = s.shrimps.map((q) => [Math.hypot(q.x - s.x, q.y - s.y) - (q.big ? 120 : 0), q]).sort((a, b) => a[0] - b[0])[0]?.[1] ?? { x: 480, y: 290 };
      let danger = false;
      for (const f of s.foes) {
        if (f.dead || f.stun > 0) continue;
        const dx = s.x - f.x; const dy = s.y - f.y; const d = Math.hypot(dx, dy) || 1;
        if (f.kind === 'map') { if (d < 150) danger = true; continue; }
        if (f.wait > 0) continue;
        const v = Math.hypot(f.vx, f.vy); const along = (dx * f.vx + dy * f.vy) / v; const off = Math.abs(dx * f.vy - dy * f.vx) / v;
        if (along > -20 && off < 62 && (along - 45) / v < 0.42) danger = true;
      }
      for (const n of s.nets) { const g = (s.x - n.x) * Math.sign(n.v); if (!n.torn && g > -45 && g < 60) danger = false; }
      const net = s.nets.find((n) => !n.torn && (s.x - n.x) * Math.sign(n.v) > -45);
      const map = s.foes.find((f) => f.kind === 'map' && !f.dead && f.stun <= 0 && Math.hypot(f.x - s.x, f.y - s.y) < 190);
      if (net && map) return { x: s.x + (s.x - map.x), y: s.y + (s.y - map.y), btnDown: danger };
      return { x: near.x, y: near.y, btnDown: danger };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.airMax < 2.6 ? 1 : 0),
  },
  'lan-xanh': {
    think(s) {
      const w = s.windows(); let v = 14;
      if (w.length) {
        const best = w.filter(([a, b]) => b - a > 0.6 && a < 26).sort((a, b) => b[1] - a[1])[0] ?? w[0];
        v = best[1] >= 27.9 ? Math.max((best[0] + best[1]) / 2, Math.min(26, best[0] + 4)) : (best[0] + best[1]) / 2;
      }
      const room = [-1, 0, 1].map((l) => {
        let k = 60;
        for (const c of s.cars) if ((Math.abs(c.lane - l) < 0.62 || c.goal === l) && c.s > s.s - 7 && c.s - s.s < k && c.v < v + 1) k = c.s - s.s;
        const m = s.meals.some((q) => !q.got && q.lane === l && q.s > s.s + 2 && q.s - s.s < 34);
        return Math.min(34, k) - Math.abs(l - s.lane) * 5 + (m && k > 30 ? 7 : 0);
      });
      const l = room.indexOf(Math.max(...room)) - 1;
      const here = Math.min(99, ...s.cars.filter((c) => Math.abs(c.lane - s.lane) < 0.62 && c.s > s.s - 3).map((c) => c.s - s.s - (s.v - c.v) * 0.7));
      if (here < 9) v = 6;
      return { x: 480 + l * 92, y: 480 - ((v - 4) / 24) * 370 };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.wide < 1 ? 0 : 1),
  },
  'voi-guoc': {
    think(s) {
      const f = s.floors.find((q) => !q.done && q.y >= s.y - 1);
      if (!f) return { x: s.x, y: 270 };
      const nut = s.nuts.find((q) => !q.got && q.y > s.y - 60 && q.y < f.y);
      const cost = (i) => {
        const c = f.cells[i]; const x = 240 + i * 80 + 40;
        const v = Math.min(s.vmax, Math.sqrt(s.v * s.v + 2 * 640 * Math.max(0, f.y - s.y)));
        const need = { go: 1000, gach: 4000, betong: 8000 }[c.kind];
        const ok = !need || (s.force(v) / 0.01) >= need;
        return Math.abs(x - s.x) + (ok ? 0 : 900) - (nut && Math.abs(nut.x - x) < 40 ? 90 : 0) - (c.kind === 'betong' && ok ? 40 : 0);
      };
      let at = 0; for (let i = 1; i < 6; i++) if (cost(i) < cost(at)) at = i;
      const here = f.cells[Math.max(0, Math.min(5, Math.floor((s.x - 240) / 80)))];
      return { x: 240 + at * 80 + 40, y: 270, btnDown: here.kind !== 'goi' && here.kind !== 'ho' };
    },
    choose: (s) => (s.ski * 135 < (s.P + 2) * (1 + (s.vmax + 27) / 150) ? 1 : s.hearts < 6 ? 2 : 0),
  },
  'vo-dap': {
    think(s, t, m) {
      if (s.water < 170 && s.flood < 55) m.open = true;
      if (s.water > 215 || s.flood > 75) m.open = false;
      const jobs = [];
      for (const q of s.moles) if (!q.hit) jobs.push([Math.hypot(q.x - s.x, q.y - s.y) * 0.5 - 200, q]);
      for (const l of s.leaks) {
        const d = Math.hypot(l.x - s.x, l.y - s.y); const p = s.press(l.y);
        if (l.state === 'ro' && p > 0) jobs.push([d - s.jet(l) * 60, l]);
        else if (l.state === 'nut' && p > 0) jobs.push([d + 60, l]);
        else if (l.state === 'bit' && p > l.hold * 0.86 && l.hold < p + s.grip * 0.7) jobs.push([d + 20, l]);
      }
      jobs.sort((a, b) => a[0] - b[0]);
      const q = jobs[0]?.[1];
      if (!q) return { x: 480, y: 330, altDown: m.open };
      return { x: q.x, y: q.y, btnDown: Math.hypot(q.x - s.x, q.y - s.y) < 30, altDown: m.open };
    },
    choose: (s) => (s.work < 1.6 ? 0 : s.pump < 2 ? 2 : 1),
  },
  'chim-chum': {
    think(s, t) {
      const press = Math.floor(t * 8) % 2 === 0;
      const at = (i) => ({ x: s.cells[i].x, y: s.cells[i].y, btnDown: press });
      const all = s.cells.map((c, i) => [c.bird?.T, i]).filter(([T]) => T !== undefined);
      if (all.length < 2) return {};
      const net = (i) => { const r = s.rate(i); return r.body + r.touch + r.wind; };
      if (s.pick >= 0) {
        const P = s.cells[s.pick].bird.T; const mine = net(s.pick);
        const best = all.filter(([, i]) => i !== s.pick).map(([T, i]) => [Math.abs(T - P) + (P < 37 ? net(i) - mine : mine - net(i)) * 2.5 * ((P < 37) === (T > P) ? 1 : -1), i]).sort((a, b) => b[0] - a[0])[0];
        return at(best[1]);
      }
      const risk = all.map(([T, i]) => { const k = net(i); return [k < 0 ? (T - 30) / -k : k > 0 ? (42 - T) / k : 99, i]; }).sort((a, b) => a[0] - b[0]);
      return risk[0][0] < 9 ? at(risk[0][1]) : {};
    },
    choose: (s) => (s.hearts < 4 ? 2 : 0),
  },
  'truy-na': {
    think(s, t, m) {
      const key = `${s.got}/${s.max}/${s.hearts}/${s.bugs.length}`;
      if (m.key !== key) { m.key = key; m.seen = new Map(); m.goal = null; }
      const dt = Math.min(0.1, t - (m.t ?? t)); m.t = t;
      if (s.lift > 0.7) for (const b of s.bugs) if (Math.hypot(b.x - s.x, b.y - s.y) < s.field * 0.8) m.seen.set(b.id, (m.seen.get(b.id) ?? 0) + dt);
      const known = (b) => (m.seen.get(b.id) ?? 0) > 0.5;
      const w = s.bugs.find((b) => b.wanted && known(b) && !b.caught);
      if (w) return { x: w.x, y: w.y, btnDown: s.aimed() === w && Math.hypot(w.x - s.x, w.y - s.y) < 9 && Math.floor(t * 6) % 2 === 0 };
      if (!m.goal || known(m.goal)) {
        const zone = (b) => (s.hinting && Math.hypot(b.x - s.hint.x, b.y - s.hint.y) > s.hint.r ? 900 : 0);
        m.goal = s.bugs.filter((b) => !known(b)).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) + zone(a) - Math.hypot(b.x - s.x, b.y - s.y) - zone(b))[0];
      }
      return m.goal ? { x: m.goal.x, y: m.goal.y } : { x: 560, y: 290 };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.lens < 115 ? 0 : 1),
  },
  'sung-giat': {
    think(s, t, m) {
      const beat = Math.floor(t * 7) % 2 === 0;
      const cell = [...s.cells].sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
      const speed = Math.hypot(s.vx, s.vy);
      let best = null; let score = -1e9;
      for (const f of s.foes) {
        const d = Math.hypot(f.x - s.x, f.y - s.y); const k = d / 640;
        const x = f.x + (f.vx - s.vx) * k; const y = f.y + (f.vy - s.vy) * k;
        const ux = (x - s.x) / (d || 1); const uy = (y - s.y) / (d || 1);
        let g = -d * 0.012 + (d < 170 ? 4 : 0);
        if (cell) { const cd = Math.hypot(cell.x - s.x, cell.y - s.y) || 1; g -= ((cell.x - s.x) * ux + (cell.y - s.y) * uy) / cd * 1.6; }
        g += (s.vx * ux + s.vy * uy) / 90 * (speed > 160 ? 1.4 : 0.3);
        if (g > score) { score = g; best = { x, y, d }; }
      }
      if (best && (best.d < 230 || s.ammo > 2)) return { x: best.x, y: best.y, btnDown: beat };
      if (cell) {
        const dx = cell.x - s.x; const dy = cell.y - s.y; const d = Math.hypot(dx, dy) || 1;
        const ex = (dx / d) * 120 - s.vx; const ey = (dy / d) * 120 - s.vy;
        if (Math.hypot(ex, ey) > 60 && s.ammo > 1) return { x: s.x - ex * 3, y: s.y - ey * 3, btnDown: beat };
      }
      return { x: s.x + s.vx * 2 + 1, y: s.y + s.vy * 2, btnDown: speed > 190 && s.ammo > 3 && beat };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.spread < 3 ? 0 : 1),
  },
  'day-chuyen': {
    think(s, t, m) {
      if (s.plant && m.grab && (s.trap <= 0.3 || s.scram > 0)) { m.grab = false; m.p = null; m.rest = t + 0.1; return { x: s.x, y: s.y, btnDown: false }; }
      if (s.plant && !m.grab && (s.trap < Math.min(1.5, s.trapMax * 0.75) || s.heat > 0.72 || t < (m.rest ?? 0))) return { x: s.x, y: s.y, btnDown: false };
      if (s.mode === 'no') { m.p = null; m.grab = false; return { x: s.x, y: s.y, btnDown: s.trap > 0 }; }
      const live = s.cores.filter((c) => !c.dead);
      if (!m.p) {
        let best = -1e9;
        for (let x = 140; x <= 820; x += 40) for (let y = 130; y <= 400; y += 30) {
          let k = 0;
          for (const c of live) { const d = Math.hypot(c.x - x, c.y - y); if (d < s.reach) k += 1.2 - d / s.reach; }
          for (const r of s.rods) { const d = Math.hypot(r.x - x, r.y - y); if (d < s.reach) k -= 2 * (1.2 - d / s.reach); }
          if (k > best) { best = k; m.p = { x, y }; }
        }
      }
      if (Math.hypot(s.x - m.p.x, s.y - m.p.y) < 30) m.grab = true;
      if (s.trap <= 0.45) m.grab = false;
      return { x: m.p.x, y: m.p.y, btnDown: !!m.grab };
    },
    choose: (s) => (s.hearts < 3 ? 2 : s.slow < 1.3 ? 0 : 1),
  },
};
