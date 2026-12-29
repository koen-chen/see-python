import type { TextbookLesson } from '../types';
import { TEXTBOOK_STAGE1 } from './textbook/stage1';

export const TEXTBOOK_CH01: Record<number, TextbookLesson> = {
  1: TEXTBOOK_STAGE1[1],
  2: TEXTBOOK_STAGE1[2],
  3: TEXTBOOK_STAGE1[3],
  4: TEXTBOOK_STAGE1[4],
  5: TEXTBOOK_STAGE1[5],
};
