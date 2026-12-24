/** Lưới ô dẫn điện: mỗi cạnh chung giữa hai ô dẫn là một điện trở 1 Ω. */
export interface Flow {
  /** Dòng điện chạy qua từng ô, 0 nếu là nhánh cụt hoặc ô rời. */
  current: number[];
  /** Điện trở tương đương nhìn từ hai cực. */
  R: number;
  /** Dòng tổng khi đặt U = 1 V. */
  I: number;
}

/** Giải mạch bằng phương trình nút: cực trái ở 1 V, cực phải ở 0 V. Trả về null nếu mạch hở. */
export function solve(cells: readonly boolean[], n: number, left: readonly number[], right: readonly number[]): Flow | null {
  const seen = new Set<number>();
  const stack = left.map((r) => r * n).filter((i) => cells[i]);
  stack.forEach((i) => seen.add(i));
  const near = (i: number): number[] => {
    const x = i % n;
    const out: number[] = [];
    if (x > 0) out.push(i - 1);
    if (x < n - 1) out.push(i + 1);
    if (i >= n) out.push(i - n);
    if (i < n * (n - 1)) out.push(i + n);
    return out.filter((j) => cells[j]);
  };
  while (stack.length) for (const j of near(stack.pop() as number)) if (!seen.has(j)) { seen.add(j); stack.push(j); }
  const L = new Set(left.map((r) => r * n));
  const R = new Set(right.map((r) => r * n + n - 1));
  if (![...R].some((i) => seen.has(i))) return null;
  const ids = [...seen];
  const at = new Map(ids.map((id, k) => [id, k]));
  const m = ids.map((id) => {
    const row = new Array<number>(ids.length + 1).fill(0);
    const k = at.get(id) as number;
    for (const j of near(id)) { row[k] += 1; row[at.get(j) as number] -= 1; }
    if (L.has(id)) { row[k] += 1; row[ids.length] += 1; }
    if (R.has(id)) row[k] += 1;
    return row;
  });
  // Khử Gauss có chọn trụ
  for (let c = 0; c < ids.length; c++) {
    let p = c;
    for (let r = c + 1; r < ids.length; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < ids.length; r++) {
      if (r === c || m[r][c] === 0) continue;
      const f = m[r][c] / m[c][c];
      for (let q = c; q <= ids.length; q++) m[r][q] -= f * m[c][q];
    }
  }
  const v = ids.map((_, k) => m[k][ids.length] / m[k][k]);
  const current = new Array<number>(cells.length).fill(0);
  let I = 0;
  ids.forEach((id, k) => {
    let sum = 0;
    for (const j of near(id)) sum += Math.abs(v[k] - v[at.get(j) as number]);
    if (L.has(id)) { sum += Math.abs(1 - v[k]); I += 1 - v[k]; }
    if (R.has(id)) sum += Math.abs(v[k]);
    current[id] = sum / 2 > 1e-9 ? sum / 2 : 0;
  });
  return { current, R: 1 / I, I };
}
