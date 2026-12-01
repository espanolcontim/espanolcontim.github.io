/** Уровни курса — те же, что в video-lessons (`LEVELS` в source.ts). */
export const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2'] as const
export type Level = (typeof LEVELS)[number]

/** Адрес урока в плане курса: «A0, урок 11». */
export interface LessonAddress {
  level: Level
  /** Номер урока внутри уровня, с 1. */
  planLesson: number
  /** Номер части, если урок разделён. */
  part?: number | undefined
}

/** Уроков в уровне по плану курса (video-lessons, docs/course-plan.md): «11/14». */
export const LEVEL_LESSONS: Partial<Record<Level, number>> = { A0: 14, A1: 26, A2: 25, B1: 20 }
