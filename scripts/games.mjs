// Danh sách game lấy thẳng từ registry.ts (Node 24 tự bỏ phần kiểu), để không phải sửa nhiều chỗ.
import { BIG_LIST } from '../src/big/list.ts';
import { GAME_LIST } from '../src/games/registry.ts';

export const GAMES = GAME_LIST.map((g) => g.slug);
/** Game nhiều level, mỗi game một thư mục trong src/big. */
export const BIG = BIG_LIST.map((g) => g.slug);
