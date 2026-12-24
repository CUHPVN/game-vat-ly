// Danh sách game lấy thẳng từ registry.ts (Node 24 tự bỏ phần kiểu), để không phải sửa nhiều chỗ.
import { GAME_LIST } from '../src/games/registry.ts';

export const GAMES = GAME_LIST.map((g) => g.slug);
