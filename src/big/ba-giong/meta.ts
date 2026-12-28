import type { BigMeta } from '../kind';
import { BIG_LIST } from '../list.ts';

export const META: BigMeta = {
  ...BIG_LIST[1],
  learn: 'Tụ điện cản mạnh dòng tần số thấp: ZC = 1/(2πfC). Cuộn dây cản mạnh dòng tần số cao: ZL = 2πfL. Mắc nối tiếp thì tần số cộng hưởng f₀ đi qua dễ nhất, mắc song song thì chính f₀ bị chặn.',
  hud: [{ key: 'level', label: 'Level' }, { key: 'push', label: 'Đẩy' }, { key: 'par', label: 'Gọn nhất' }, { key: 'lit', label: 'Loa' }],
  tools: [['undo', 'Lùi lại', 'KeyZ'], ['reset', 'Làm lại', 'KeyR'], ['hint', 'Gợi ý', 'KeyH']],
  stars: ['Qua level', 'Đẩy không quá một lần rưỡi cách gọn nhất', 'Đẩy ít nhất có thể, không xem gợi ý'],
  theme: { bg: '#1B2440', panel: '#FFF4DF', ink: '#1B2440', accent: '#F2B632', accentInk: '#1B2440' },
  clusters: [
    { name: 'Cụm 1. Mỗi hộp giữ một giọng', about: 'Tụ giữ lại giọng Trầm, cuộn dây giữ lại giọng Bổng, khối sứ chặn hết.' },
    { name: 'Cụm 2. Nối tiếp', about: 'Hai hộp trên cùng một đường sóng. Gương bẻ hướng sóng.' },
    { name: 'Cụm 3. Song song', about: 'Hai hộp đứng cạnh nhau, ngang đường sóng: giọng Vừa bị chặn.' },
    { name: 'Cụm 4. Giữ sáng', about: 'Cửa chỉ mở khi loa của nó đang sáng. Gương nửa chia sóng làm hai.' },
  ],
};
