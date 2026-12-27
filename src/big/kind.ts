/** Phần chữ của một level. Trang chơi và tài liệu thiết kế cùng đọc từ đây, nên không nói lệch nhau. */
export interface Lines {
  name: string;
  role: string;
  feel: string;
  goal: string;
  /** Người chơi ban đầu tưởng gì, vướng ở đâu, và cần nhận ra điều gì. */
  belief: string;
  snag: string;
  insight: string;
  story: string;
  /** [ai nói, nói gì] */
  talk: [string, string][];
  /** Lời thoại chỉ hiện sau khi qua level. */
  after?: [string, string][];
}
export interface Cluster { name: string; about: string }
export interface BigMeta {
  slug: string;
  title: string;
  genre: string;
  tagline: string;
  how: string[];
  /** Cách chơi khi chỉ có màn cảm ứng. */
  howTouch: string[];
  learn: string;
  hud: { key: string; label: string }[];
  /** Nút trên thanh đầu trang: [lệnh, chữ, phím tắt]. */
  tools: [string, string, string][];
  altButton?: string;
  /** Ba sao là những việc gì. */
  stars: string[];
  theme: { bg: string; panel: string; ink: string; accent: string; accentInk: string };
  clusters: Cluster[];
}
