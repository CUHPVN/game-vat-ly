// Chụp ảnh đại diện cho trang chọn game (public/anh) và ảnh hiện ra khi gửi liên kết (public/xem-truoc):
// cho bot chơi tới một khoảnh khắc đẹp rồi lưu canvas.
// Chạy: npm run build && node scripts/thumbs.mjs && npm run build
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { botPlay, launch, openGame, root } from './browser.mjs';

const MOMENTS = {
  'cau-tu': [6, 's.load >= 5 && s.mag.y < 330 && s.mag.x > 350 && s.mag.x < 640'],
  'doi-dan-duong': [14, "s.pulses.some((p) => p.r > 260 && p.r < 420) && s.moths.filter((m) => m.lit > 0.4 && !m.eaten && m.x > s.x + 280 && m.x < s.x + 900).length >= 2 && s.owls.some((o) => o.lit > 0.3 && o.x > s.x + 400 && o.x < s.x + 900)"],
  'dao-cuc': [12, 's.rocks.filter((r) => r.x > s.x + 280 && r.x < s.x + 800).length >= 2 && s.stars.filter((q) => !q.got && q.x > s.x + 260 && q.x < s.x + 900).length >= 2 && Math.abs(s.vy) > 60'],
  'co-la-dinh': [40, 's.r > 60 && s.charge > 32 && s.items.filter((i) => !i.stuck && Math.hypot(i.x - s.x, i.y - s.y) < 300).length > 16'],
  'xep-mach': [14, 's.flow && s.flash > 0.3 && s.flow.current.filter((c) => c > 0).length >= 10'],
  'benh-vien-dien': [14, 's.p.rows.length >= 2 && s.probes >= 2 && s.probe && s.wait <= 0 && !s.p.cured'],
  'ran-dong': [18, 's.len > 260 && s.glow > 0.45 && s.foods.length >= 5 && s.mice.length >= 1 && s.x > 300 && s.x < 700'],
  'dem-tiec': [50, 's.on.filter(Boolean).length >= 2 && s.wants.filter(Boolean).length >= 4 && s.load > s.limit * 0.6 && s.stars > 3'],
  'canh-cut': [14, 's.air && s.airT > 0.35 && s.ground(s.x) - s.y > 70 && s.y > 130 && (s.fish.some((f) => !f.got && f.x > s.x + 60 && f.x < s.x + 500) || s.gems.some((g) => !g.got && g.x > s.x + 60 && g.x < s.x + 500))'],
  'tha-tu': [45, 's.balls.length >= 13 && s.balls.some((b) => b.k >= 5) && s.balls.filter((b) => b.k >= 3).length >= 3'],
  'thap-banh': [9, 's.layers.length > 10 && s.layers.length < 17 && s.tau > 0.4 && Math.abs(s.pos - 480) > 90 && Math.abs(s.pos - 480) < 200'],
  'xe-trung': [6, "s.alive.length >= 5 && s.alive.some((e) => e.h > 9) && ['oga', 'gonthua', 'bac'].includes(s.partAt(s.x + 60).kind)"],
  'vit-qua-dam': [38, 's.ducks.filter((d) => !d.done && d.x < 860 && d.x > 220).length >= 3 && s.crocs.some((c) => c.x < 820)'],
  'dan-bau': [34, 's.amp > 0.75 && s.bugs.filter((b) => b.out && b.vy < -120).length >= 2 && s.bugs.length >= 5'],
  'san-sam': [30, "s.storms.some((q) => q.state === 'xong' && q.guess && q.shown > 0.3 && q.shown < 1) && s.flash <= 0 && s.storms.some((q) => q.state === 'im')"],
  'gon-culong': [22, 's.moving && s.posts.length >= 3 && s.walls.length >= 1 && s.flyT > 0.4'],
  'loc-bui': [24, 's.dust.filter((d) => !d.done && d.y > 130).length >= 4 && Math.abs(s.U) > 0.45'],
  'dua-pin': [9, 's.count <= 0 && s.me.v > 150 && s.me.s > 500 && s.cars.filter((c) => Math.abs(c.s - s.me.s) < 260).length >= 2'],
  'dong-co': [7, 's.count <= 0 && s.after <= 0 && s.x > 20 && Math.abs(s.rx - s.x) < 13 && Math.abs(Math.sin(s.th)) > 0.6 && Math.abs(Math.sin(s.th)) < 0.9'],
  'phanh-tu': [16, "s.braking && s.eddy > 900 && s.rocks.some((r) => !r.hit && r.y > s.y + 90 && r.y < s.y + 330) && s.gems.some((g) => !g.got && g.y > s.y && g.y < s.y + 340)"],
  'tram-bien-ap': [6, 's.houses.length >= 5 && s.target?.fill > 0.4'],
  'do-song': [44, 's.got > 0.45 && s.got < 0.8 && s.sharp && s.width < 0.6 && s.jams.length > 0 && Math.abs(s.f - s.sig) < 0.25'],
  'lat-song': [14, 's.flip && s.out > 0.6 && s.combo > 5'],
  'bong-ban-lc': [24, 's.mobs.length >= 4 && s.balls.length >= 2 && s.pause <= 0 && s.balls.every((b) => b.tail.length > 20)'],
  'vuon-dien': [170, 's.bugs.length >= 5 && s.shots.length >= 2 && s.rest <= 0 && new Set(s.bugs.map((b) => b.kind)).size >= 2'],
  'bai-vecto': [16, 's.busy > 0.3 && s.busy < 0.7 && s.last.mult >= 3 && s.shown.length >= 4 && s.owned.length >= 2'],
  'giu-nhip': [60, 's.events.length >= 1 && Math.abs(s.f - 50) < 0.5 && s.out[1] > 60 && s.stuck && s.chain > 3'],
  'tiem-vong-mau': [30, 's.paint.length === 2 && s.guests.filter((g) => !g.gone).length >= 3'],
  'hai-quan': [50, "s.ray === 'x' && s.bag.x > -4 && !s.bag.out && s.bag.things.some((q) => (q.k === 'dao' || q.k === 'sung') && !q.got && Math.hypot(q.x - s.mx, q.y - s.my) < 48)"],
  'san-dien': [10, 's.spark && s.spark.t > 0.3 && s.spark.t < 0.5 && s.caps.length >= 3 && Math.max(...s.caps.map((c) => c.shown)) > 7'],
  'vuot-ai': [14, "s.gates.filter((g) => g.x > s.x - 60 && g.x < s.x + 700).length >= 2 && s.gates.some((g) => g.k === 'nt' && g.x > s.x + 60 && g.x < s.x + 420)"],
  'chai-hat': [9, 's.pouring && s.fill > s.cur.goal * 0.72'],
  'vuon-du': [6, 's.on && s.vx > 200 && s.x > s.on.x - 20 && s.x < s.on.x + 60 && s.fruits.some((f) => f.x > s.x && f.x < s.x + 420)'],
  'ech-song': [4, 's.air > 1 && s.airT > 0.4 && s.airT < 0.6'],
  'doan-electron': [14, 's.n > 26 && !s.ending && s.gates.some((g) => !g.used && g.x > s.x + 200 && g.x < s.x + 420)'],
  'bep-dien': [95, 's.pots.filter((q) => q.dish && q.p).length >= 3 && s.orders.length >= 1 && s.pots.some((q) => q.dish && q.e / q.dish.E > 0.7)'],
  'danh-lua': [24, 's.fire > 0.75 && s.fireOk && s.rivals.some((r) => r.d > s.dist + 6 && r.d < s.dist + 60)'],
  'co-nam-cham': [1, "s.stage === 'ban' && s.board.bots.length >= 3"],
  'phu-song': [70, 's.towers.length >= 5 && s.homes.length > 18 && s.homes.filter((h) => h.sig !== "tot").length <= 4'],
  'bay-nhieu': [95, 's.waves.length && s.waves[0].r > 110 && s.waves[0].r < 170 && s.mobs.filter((m) => Math.hypot(m.x - s.x, m.y - s.y) < 330).length >= 22'],
  'khu-pho': [4, "s.busy > 0.3 && s.busy < 0.6"],
  'dau-bai-ohm': [10, "s.exact && s.busy <= 0 && s.inZone('atk').length > 1 && s.fight === 3"],
  'hai-dang': [30, 'Math.abs(s.light) > 0.9 && s.foes.filter((f) => f.d < 420).length >= 3 && s.boats.some((b) => b.d < 420)'],
  'du-cat-canh': [8, "s.mode === 'fly' && s.open && s.things.some((t) => t.kind === 'dieu' && t.x > s.p.x + 60 && t.x < s.p.x + 420 && t.y > -420) && s.p.y > -420"],
  'luot-song': [16, 's.locked && s.combo > 20 && s.a > 90'],
  'nhay-tu': [1.5, 's.charging && s.u > 5.5 && s.jumps >= 1'],
  'trom-lissajous': [6, "s.on && s.lock.part !== 'R' && s.error > 0.1 && s.error < 0.25 && s.guardX > 0 && s.guardX < 0.3"],
  'cong-huong': [70, 's.crystals.filter((c) => Math.hypot(c.x - 480, (c.y - 282) * 1.6) < 440).length >= 6 && s.target?.resp > 0.8 && s.target.vib > 0.3 && s.crystals.some((c) => c.kind === \'vang\' && c.life < 11)'],
  'cau-ca': [24, "s.phase2 === 'keo' && s.hooked && s.hooked.k >= 2 && s.F > s.limit * 0.6 && s.y > 200 && s.fish.filter((f) => Math.abs(f.y - s.y) < 230).length >= 6"],
  'trung-hoa': [60, 's.path.length >= 5 && s.level >= 3 && s.tiles.some((q) => q.bolt)'],
  'dien-bao': [70, 's.down && s.held > 0.2 && s.ships.filter((q) => !q.away && q.x < 860).length >= 3'],
  'lang-sang': [100, 's.has.nha >= 22 && s.bub && s.bub.life > 5 && s.sun < 0.5 && s.has.gio > 3'],
  'tha-keo': [34, 's.bars.length >= 1 && s.candy && s.candy.free && s.candy.y > 240 && s.candy.y < 360 && s.pends.length === 1'],
  'dong-dat': [5, '!s.guess && s.known === 3 && s.stations.length === 3 && s.cities.filter((c) => c.state === "yen").length >= 2'],
  'bi-dien': [40, 's.trail.length > 20 && s.speed > 420 && s.ball.y < 330 && s.ball.y > 150 && s.lamps.filter((l) => l.on).length >= 3'],
  'nam-giay': [12, "s.mini === 'chon' && s.stage === 'làm' && s.clock > 0.2"],
  'bi-bang': [50, "s.mode === 'truot' && s.cur.who === 0 && s.stones.filter((q) => q.on).length >= 3 && s.cur.x > 430 && s.cur.x < 640"],
  'doi-nang-luong': [70, 's.orb && s.orb.steps >= 2 && s.sources.length >= 2 && s.guests.filter(Boolean).length >= 2 && s.machines.length >= 6'],
  'chay-tau': [40, 's.trains.length >= 5 && s.clash.length >= 1 && s.hold && s.stations.length >= 5'],
  'guong-ma': [3, 's.ghosts.length >= 5 && s.rays().length >= 1 && s.ghosts.some((g) => g.hot > 0.5)'],
  'tau-luon': [16, "s.feats.some((f) => f.kind === 'nui' && f.x > s.x + 180 && f.x < s.x + 420) && s.feats.some((f) => f.kind !== 'nui' && !f.done && f.x > s.x + 430 && f.x < s.x + 700)"],
  'ca-ban': [26, 's.jets.length >= 1 && s.bugs.length >= 5 && s.goggles <= 0 && s.jets[0].y < 300'],
  'quy-dao': [16, 's.hops >= 6 && !s.flying && s.target() > s.at && s.stars.some((q) => !q.got && q.x > s.x)'],
  'do-kim-loai': [60, 's.found && s.found.life > 0.6 && s.found.life < 1 && s.tide > 130 && s.crabs.length >= 2'],
  'nup-bong': [30, 's.lamps.length >= 3 && s.alarm > 0.15 && s.alarm < 0.7 && !s.hidden && s.fish.some((f) => !f.got) && s.x > 260'],
  'guong-doi': [9, 's.ghosts.length >= 2 && s.gems.length >= 2 && s.reveal <= 0 && s.me.v > 70 && s.goalAng === s.ang'],
  'tau-ngam': [30, "s.y > 700 && s.blowing && s.loot.filter((q) => !q.got && Math.abs(q.y - s.y) < 230).length >= 3 && s.foes.some((f) => !f.dead && Math.abs(f.y - s.y) < 210)"],
  'bap-benh': [20, 's.riders.length >= 4 && s.riders.every((r) => r.on) && s.falling <= 0'],
  'cap-quang': [30, 's.drawing && s.pts.length > 50 && s.cables.length >= 1 && s.houses.length >= 3 && s.rocks.length >= 4'],
  'chem-mau': [30, 's.halves.length >= 2 && s.fruits.length >= 3 && s.trail.length > 4'],
  'san-anh': [40, "s.subjects.filter((q) => !q.gone).length >= 3 && s.aimed() && s.aimed().kind !== \'chim\' && s.sharp(s.aimed()) > 0.5 && s.aimed().d < 3.6 && s.album.length >= 4"],
  'tha-hang': [22, 's.packs.length >= 1 && s.packs[0].y > 330 && s.sites.some((q) => !q.done && Math.abs(q.x - s.packs[0].x) < 150)'],
  'ca-noc': [25, "s.puff && s.shrimps.length >= 4 && s.foes.some((f) => !f.dead && Math.hypot(f.x - s.x, f.y - s.y) < 170) && s.x > 260 && s.x < 700 && s.y > 160 && s.y < 420"],
  'lan-xanh': [30, 's.windows().length > 0 && s.lights.some((l) => l.at - s.s > 14 && l.at - s.s < 36) && s.cars.filter((c) => c.s - s.s > 3 && c.s - s.s < 40).length >= 2'],
  'voi-guoc': [20, "s.heel && s.v > 250 && s.deep > 24 && s.nuts.some((q) => !q.got && Math.abs(q.y - s.y) < 260)"],
  'vo-dap': [0, 's.busy'],
  'chim-chum': [5, 's.pick >= 0 && s.cells.filter((c) => c.bird).length >= 18 && s.cells.filter((c) => c.bird && c.bird.egg >= 0).length >= 1 && s.cells.some((c) => c.bird && c.bird.T < 34) && s.cells.some((c) => c.bird && c.bird.T > 37)'],
  'truy-na': [30, 's.lift > 0.95 && s.x > 380 && s.x < 760 && s.y > 200 && s.y < 400 && s.bugs.filter((b) => Math.hypot(b.x - s.x, b.y - s.y) < s.field * 0.8).length >= 2 && s.bugs.length > 16'],
  'sung-giat': [0, 's.shots.length >= 1 && s.kick > 0.02 && s.kick < 0.12'],
  'day-chuyen': [22, "s.mode === 'no' && s.neutrons.length >= 5 && s.split >= 6 && s.cores.some((c) => c.dead && c.t < 0.12)"],
};
// Bot quá nhanh nên bàn chơi hay trống: bày sẵn vài khách rồi mới chụp
const STAGE = {
  'guong-ma': "s.wave = 3; s.toSpawn = 9; s.spawn = 99; s.lamps = [{ a: -2.55, w: 0 }, { a: 2.3, w: 0 }]; s.ghosts = [['to', -0.42, 300], ['nho', 0.55, 250], ['doi', -1.1, 215], ['nho', 2.75, 330], ['suong', 0.1, 400], ['nho', -2.05, 260]].map(([kind, a, d], i) => ({ a, d, hp: kind === 'to' ? 1.1 : 0.6, max: kind === 'to' ? 1.5 : 0.7, v: 8, kind, ph: i, hot: 0, spat: true }))",
  'sung-giat': "s.x = 430; s.y = 320; s.vx = -60; s.vy = 40; s.safe = 0; s.foes = [['nhay', 640, 210, 20, 1], ['da', 760, 380, 38, 3], ['phun', 210, 170, 22, 2], ['nhay', 180, 420, 20, 1], ['da', 560, 130, 24, 1]].map(([kind, x, y, r, hp]) => ({ kind, x, y, vx: -20, vy: 10, m: 20, r, hp, max: hp, ph: x, wait: 2, dead: false })); s.cells = [[330, 440], [690, 290]].map(([x, y]) => ({ x, y, vx: 6, vy: 4, left: 9 }))",
  'vo-dap': "s.water = 176; s.flood = 34; s.leaks = [[210, 250, 'ro'], [330, 390, 'ro'], [610, 330, 'ro'], [760, 270, 'nut'], [420, 230, 'bit'], [700, 400, 'bit'], [140, 370, 'bit']].map(([x, y, state]) => ({ x, y, size: 1.3, state, t: 1, fix: 0, hold: s.press(y) + 50 })); s.moles = [{ x: 520, y: 220, t: 1, hit: false }]; s.x = 560; s.y = 350",
  'dien-bao': "s.ships = [['SOS', 700, 0], ['R', 480, 1], ['NAM', 620, 2], ['K', 800, 3]].map(([word, x, lane]) => ({ word, at: 0, x, lane, v: 12, col: lane, away: 0 })); s.lock = null; s.code = '';",
  'co-nam-cham': 's.round = 5; s.load(); for (const q of [...s.board.bots, ...s.board.cars]) { q.px = q.x; q.py = q.y; }',
  'hai-quan': "do s.make(); while (!s.bag.things.some((q) => q.k === 'dao' || q.k === 'sung')); s.bag.x = 0; s.ray = 'x';",
  'tiem-vong-mau': 's.guests = []; s.paint = []; s.sent = null; for (let i = 0; i < 4; i++) s.spawn(); s.spawnT = 9;',
  'tram-bien-ap': `s.houses = [['nha', 127, 0.8], ['quan', 220, 0.6], ['den', 36, 0.9], ['xuong', 380, 0.5], ['xa', 110, 0.75]].map(([kind, need, w], slot) => ({ slot, kind, need, far: kind === 'xa', wait: 60 * w, max: 60, fill: 0, hot: 0, gone: 0, ok: false })); s.sel = 1; s.speed = 0.4; s.spawnT = 99`,
};
/** Chụp canvas thành ảnh thẻ và ảnh xem trước. */
const shoot = (page) => page.evaluate(() => {
  const scene = document.querySelector('canvas');
  // Ảnh xem trước theo khổ 1,91 : 1 của Facebook và Zalo, nên bớt mỗi mép trên dưới 18 điểm
  const take = (w, h, cut, type) => {
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const c = out.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(scene, 0, cut, 960, 540 - 2 * cut, 0, 0, w, h);
    return out.toDataURL(type, 0.82);
  };
  return [take(640, 360, 0, 'image/webp'), take(960, 504, 18, 'image/jpeg')];
});
const only = process.argv.slice(2);
const browser = await launch();
await mkdir(resolve(root, 'public/xem-truoc'), { recursive: true });
const save = (file, data) => writeFile(resolve(root, 'public', file), Buffer.from(data.split(',')[1], 'base64'));
await Promise.all(Object.entries(MOMENTS).filter(([slug]) => !only.length || only.includes(slug)).map(async ([slug, [from, test]]) => {
  const g = await openGame(browser, slug, { query: `test=1&seed=${slug === 'cong-huong' ? 7 : 42}` });
  await g.page.click('#b-start');
  await botPlay(g.page, slug, from);
  if (STAGE[slug]) await g.page.evaluate((code) => (0, eval)(`(s) => { ${code} }`)(window.gameSim), STAGE[slug]);
  let found = false;
  for (let i = 0; i < 900 && !found; i++) {
    await botPlay(g.page, slug, 0.1);
    found = await g.page.evaluate((code) => { const s = window.gameSim; return s.phase === 'playing' && !s.choice && Boolean((0, eval)(`(s) => ${code}`)(s)); }, test);
  }
  const data = await shoot(g.page);
  await save(`anh/${slug}.webp`, data[0]);
  await save(`xem-truoc/${slug}.jpg`, data[1]);
  console.log(slug, found ? 'ok' : 'không gặp đúng khoảnh khắc, lấy khung cuối', data.map((d) => Math.round(d.length / 1370)).join(' + '), 'KB');
  await g.close();
}));
// Hai game nhiều level: mở đúng một level, dựng một khoảnh khắc rồi chụp
const BIG_MOMENTS = {
  'vet-sang': [14, 's.open(1); s.crash = () => {}; s.wait = 0; s.knob = 0.55; s.amp = 0.72;', 2300],
  'ba-giong': [13, "for (const d of '2223010323000103111122222330332210010323002110') s.update(1 / 60, { moveX: 0, moveY: 0, x: 0, y: 0, keys: [['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][d]] });", 900],
};
for (const [slug, [level, code, ms]] of Object.entries(BIG_MOMENTS)) {
  if (only.length && !only.includes(slug)) continue;
  const g = await openGame(browser, slug, { query: `test=1&level=${level}` });
  await g.page.click('#i-go');
  await g.page.evaluate(([a, b]) => { (0, eval)(`(s) => { ${a} }`)(window.gameSim); window.advanceTime(b); }, [code, ms]);
  await g.page.waitForTimeout(80);
  const data = await shoot(g.page);
  await save(`anh/${slug}.webp`, data[0]);
  await save(`xem-truoc/${slug}.jpg`, data[1]);
  console.log(slug, 'ok');
  await g.close();
}
// Ảnh chung cho trang chủ: tên trang trên nền sáu cảnh chơi
const COVER = ['canh-cut', 'bay-nhieu', 'dau-bai-ohm', 'gon-culong', 'tau-luon', 'doi-dan-duong'];
const uri = async (path, type) => `data:${type};base64,${(await readFile(resolve(root, path))).toString('base64')}`;
const [vn, latin] = await Promise.all(['vietnamese', 'latin'].map((k) => uri(`node_modules/@fontsource-variable/baloo-2/files/baloo-2-${k}-wght-normal.woff2`, 'font/woff2')));
const tab = await browser.newPage({ viewport: { width: 960, height: 504 } });
await tab.setContent(`<style>@font-face{font-family:B;font-weight:400 800;src:url(${latin})}@font-face{font-family:B;font-weight:400 800;src:url(${vn});unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0309,U+0323,U+1EA0-1EF9}
  body{margin:0;width:960px;height:504px;overflow:hidden;background:#24303a;color:#fffdf7;font-family:B,sans-serif}
  div{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:8px}img{display:block;width:100%;border-radius:12px}
  p{margin:0;padding:0 28px;font-weight:600;font-size:29px;line-height:1.2}b{display:block;font-weight:800;font-size:66px;line-height:1.1;padding-top:4px}</style>
  <div>${(await Promise.all(COVER.map((s) => uri(`public/anh/${s}.webp`, 'image/webp')))).map((s) => `<img src="${s}">`).join('')}</div>
  <p><b>Phòng chơi RLC</b>${Object.keys(MOMENTS).length} game nhỏ từ các bài vật lí, bấm vào là chơi</p>`);
await tab.evaluate(() => Promise.all([document.fonts.load('800 60px B', 'Phòng chơi'), ...[...document.images].map((i) => i.decode())]).then(() => true));
await tab.screenshot({ path: resolve(root, 'public/xem-truoc/index.jpg'), type: 'jpeg', quality: 84 });
await browser.close();
