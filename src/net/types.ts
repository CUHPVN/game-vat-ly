import type { Nick } from './names';

/** Một lượt chơi gửi lên máy chủ. src cho biết vào game từ đâu: g là từ gợi ý, n là từ ba game hôm nay. */
export interface Sent { g: string; at: number; s: number; p: number; e: 0 | 1; l?: string; st?: number; d?: string; src?: 'g' | 'n' }
export interface PlayBody { id: string; n: Nick; grp: string; plays: Sent[]; votes: Record<string, 1 | -1 | 0> }
export interface BoardRow { n: Nick; p: number; me: boolean }
export interface GameBoard { g: string; count: number; top: BoardRow[]; me: { rank: number; p: number } | null }
export interface BoardReply { day: string; games: GameBoard[] }

export interface GameStat {
  g: string;
  /** Số người, số ván thường, số người chơi từ hai ván. */
  people: number; plays: number; again: number;
  /** Trung vị số giây một ván, tổng số giây. */
  mid: number; secs: number;
  /** Ván bỏ trong 25 giây đầu. */ quick: number;
  /** Số người đạt ít nhất đồng, bạc, vàng. */ medals: [number, number, number];
  up: number; down: number;
  /** Ván vào từ gợi ý. */ tips: number;
}
export interface StageStat { g: string; l: string; people: number; plays: number; won: number }
/** Một level của game nhiều level: số người vào, số lượt, số người qua được, số giây của một lượt qua (trung vị), sao trung bình của người đã qua. */
export interface LevelStat { g: string; n: number; people: number; plays: number; done: number; mid: number; stars: number }
export interface StatsReply {
  at: number; days: number; people: number; plays: number; secs: number;
  /** Số người quay lại chơi ở ít nhất hai ngày khác nhau. */ back: number;
  perDay: { day: number; people: number; plays: number }[];
  games: GameStat[]; stages: StageStat[]; levels: LevelStat[];
  /** Số người lên bảng xếp hạng trong khoảng này. */ ranked: number;
}
