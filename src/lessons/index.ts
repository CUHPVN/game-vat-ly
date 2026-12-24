import { THCS } from './thcs';
import type { Lesson } from './types';
import { VL11 } from './vl11';
import { VL12 } from './vl12';

export const LESSONS: Record<string, Lesson> = { ...THCS, ...VL11, ...VL12 };
