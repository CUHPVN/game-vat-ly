export interface Lesson {
  /** Mục tiêu cần đạt: học xong thì làm được gì. */
  goals: string[];
  /** Nội dung trọng tâm. */
  content: string[];
  /** Công thức và ý nghĩa các đại lượng. */
  formulas?: [string, string][];
  lab: { name: string; tools: string; steps: string[] };
  /** Câu hỏi tự kiểm tra và đáp án. */
  check: [string, string][];
  /** Bài này là mảnh ghép nào của mạch RLC. */
  rlc: string;
  /** Trong game, kiến thức nằm ở đâu. */
  inGame: string;
}
