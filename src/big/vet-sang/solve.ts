import { against, DOT, type Room, shown, SPARK, spot, touches, U_MIN } from './physics.ts';

/**
 * Bộ giải cho Vệt Sáng. Pha quay chỉ phụ thuộc thời gian, nên ở mỗi thời điểm trạng thái chỉ là
 * (núm, biên độ, đảo kênh, tia đã nhặt). Xét hết mọi cách vặn theo từng nấc 0,1 giây, không bỏ sót.
 */
export const STEP = 6;
const NT = 21;
const NU = 19;
const tOf = (i: number): number => -1 + i * 0.1;
const uOf = (i: number): number => U_MIN + i * 0.05;
/** Để yên tay trước, vặn một núm rồi mới tới vặn cả hai: cùng thời gian thì chọn cách nhàn hơn. */
const HANDS: [number, number][] = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export interface Limit {
  /** Không được đổi chiều vặn qua vị trí này của núm (cấm đi qua cộng hưởng). */
  stay?: boolean;
  noInv?: boolean;
  /** Giữ nguyên biên độ hoặc giữ nguyên núm (thử mọi giá trị). */
  fixU?: boolean;
  fixT?: boolean;
  /** Giải tiếp từ giữa chừng: đang ở nấc n, núm t0, biên độ u0 (theo số nấc), đã đảo kênh chưa, đã nhặt những tia nào. */
  from?: { n: number; t: number; u: number; inv: boolean; got: number };
}
export interface Way { secs: number; /** Mỗi phần tử là một nấc 0,1 giây: [vặn núm, vặn biên độ, có bấm đảo không]. */ acts: [number, number, boolean][] }

/** margin: chừa thêm khoảng hở quanh vật cản và bắt tia chặt hơn, để lời giải không đòi hỏi tay quá chuẩn. */
export function solveRoom(room: Room, lim: Limit = {}, maxSecs = 40, margin = 0.06): Way | null {
  const all = (1 << room.stars.length) - 1;
  const pad = DOT + margin;
  const reach = SPARK - Math.min(margin, 0.12);
  const edge = margin ? 1e-6 : 0;
  const go = (t0: number, u0: number, fixed: boolean): Way | null => {
    interface Node { s: number; got: number; prev: Node | null; act: [number, number, boolean] | null }
    let now = new Map<number, Node[]>();
    const side = Math.sign(tOf(t0));
    const first = lim.from?.n ?? 0;
    const s0 = (t0 * NU + u0) * 2 + (lim.from?.inv ? 1 : 0);
    now.set(s0, [{ s: s0, got: lim.from?.got ?? 0, prev: null, act: null }]);
    for (let n = first; n < first + maxSecs * 10; n++) {
      const next = new Map<number, Node[]>();
      for (const [s, list] of now) {
        const inv0 = !!(s & 1);
        const cell = s >> 1;
        const ti = (cell / NU) | 0;
        const ui = cell % NU;
        for (const flip of room.inv && !lim.noInv ? [false, true] : [false]) {
          const inv = inv0 !== flip;
          for (const [dt, du] of HANDS) {
            const tj = ti + dt; const uj = ui + du;
            if (tj < 0 || tj >= NT || uj < 0 || uj >= NU) continue;
            if ((lim.fixU && du) || (lim.fixT && dt) || (fixed && (dt || du))) continue;
            if (lim.stay && Math.sign(tOf(tj)) !== side && Math.abs(tOf(tj)) > 0.01) continue;
            let ok = true;
            const near: number[] = [];
            let [px, py] = spot(room.circuit, tOf(ti), uOf(ui), inv, (n * STEP) / 60);
            for (let k = 1; k <= STEP && ok; k++) {
              const time = (n * STEP + k) / 60;
              const [x, y] = spot(room.circuit, tOf(ti) + (dt * 0.1 * k) / STEP, uOf(ui) + (du * 0.05 * k) / STEP, inv, time);
              for (const h of room.noise) if (touches(h, x, y, time, pad)) { ok = false; break; }
              if (ok && room.valves) for (const v of room.valves) if (against(v, px, py, x, y, n + k > 1 ? edge : 0)) { ok = false; break; }
              if (!ok) break;
              room.stars.forEach((q, i) => { if (Math.hypot(x - q.x, y - q.y) < reach) near.push(i); });
              px = x; py = y;
            }
            if (!ok) continue;
            const key = (tj * NU + uj) * 2 + (inv ? 1 : 0);
            for (const node of list) {
              let got = node.got;
              for (const i of near) if (!((got >> i) & 1) && shown(room, i, got)) got |= 1 << i;
              const slot = next.get(key) ?? [];
              if (slot.some((m) => (m.got & got) === got)) continue;
              const fresh: Node = { s: key, got, prev: node, act: [dt, du, flip] };
              if (got === all) {
                const acts: Way['acts'] = [];
                for (let m: Node | null = fresh; m?.act; m = m.prev) acts.unshift(m.act);
                return { secs: (n + 1 - first) / 10, acts };
              }
              next.set(key, [...slot.filter((m) => (m.got & got) !== m.got), fresh]);
            }
          }
        }
      }
      if (!next.size) return null;
      now = next;
    }
    return null;
  };
  const t0 = lim.from?.t ?? Math.round(((room.t0 ?? 0) + 1) / 0.1);
  const u0 = lim.from?.u ?? Math.round(((room.u0 ?? U_MIN) - U_MIN) / 0.05);
  if (!lim.fixU && !lim.fixT) return go(t0, u0, false);
  for (let i = lim.fixT ? 0 : t0; i < (lim.fixT ? NT : t0 + 1); i++) for (let j = lim.fixU ? 0 : u0; j < (lim.fixU ? NU : u0 + 1); j++) {
    const w = go(i, j, !!lim.fixT && !!lim.fixU);
    if (w) return w;
  }
  return null;
}
/** Khoảng hở rộng nhất (tính bằng ô) mà vẫn còn đường đi: càng nhỏ thì phòng càng đòi khéo tay. */
export const WIDTHS = [0.4, 0.32, 0.25, 0.19, 0.14, 0.1, 0.06] as const;
export function widest(room: Room, secs = 14): { width: number; way: Way } | null {
  for (const width of WIDTHS) { const way = solveRoom(room, {}, secs, width); if (way) return { width, way }; }
  return null;
}
/** Giữ nguyên hai núm ở một chỗ nào đó từ đầu tới cuối thì có qua được không. */
export const lazy = (room: Room, secs = 20): boolean => solveRoom(room, { fixT: true, fixU: true, noInv: true }, secs, 0) !== null;
