import type { BigMeta } from '../kind';
import { BIG_LIST } from '../list.ts';

export const META: BigMeta = {
  ...BIG_LIST[0],
  learn: 'Đưa điện áp trên R₀ vào kênh X và điện áp trên linh kiện vào kênh Y thì màn hình vẽ ra một elíp. Hình tròn nghĩa là trở kháng của linh kiện bằng R₀. Khi RLC nối tiếp cộng hưởng, elíp bẹp thành vạch ngang; LC song song cộng hưởng thì thành vạch đứng.',
  hud: [{ key: 'level', label: 'Level' }, { key: 'room', label: 'Phòng' }, { key: 'left', label: 'Tia' }, { key: 'hit', label: 'Chạm nhiễu' }],
  tools: [['again', 'Làm lại phòng', 'KeyR']],
  altButton: 'Đảo kênh',
  stars: ['Qua level', 'Chạm nhiễu không quá năm lần', 'Đo sai không quá 2%'],
  theme: { bg: '#2C2A28', panel: '#F1E7D2', ink: '#26221E', accent: '#E8622C', accentInk: '#26221E' },
  clusters: [
    { name: 'Cụm 1. Vệt thẳng', about: 'Chỉ có điện trở. Hai điện áp cùng nhịp nên đốm chạy trên một vạch thẳng.' },
    { name: 'Cụm 2. Vòng quay', about: 'Tụ và cuộn dây làm hai điện áp lệch nhau một phần tư nhịp: vạch thẳng mở ra thành elíp.' },
    { name: 'Cụm 3. Bẹp ngang', about: 'Tụ, cuộn dây mắc nối tiếp. Có một tần số làm elíp bẹp thành vạch ngang.' },
    { name: 'Cụm 4. Đứng thẳng', about: 'Tụ, cuộn dây mắc song song. Vẫn tần số ấy, nhưng elíp lại dựng đứng lên.' },
  ],
};
