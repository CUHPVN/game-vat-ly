export interface Hands { x?: number; y?: number; btnDown?: boolean; altDown?: boolean }
export interface Bot { think(s: unknown, t: number, m: Record<string, unknown>): Hands; choose(s: unknown): number }
export const BOTS: Record<string, Bot>;
