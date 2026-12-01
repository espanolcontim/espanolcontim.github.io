/**
 * Раскладка урока по доступу: бесплатные части — в content/public (коммитится),
 * платные — в content/private (в .gitignore, потом в приватный бакет).
 */
import {
  partAccess,
  PARTS,
  sentenceRefs,
  type Access,
  type LessonAddress,
  type LessonBody,
  type LessonMeta,
  type LessonParts,
  type Part,
} from '@espanolcontim/content'
import type { ConvertedLesson } from './convert.ts'
import type { LessonSource } from './source.ts'

/**
 * Какие части у урока есть и как они открыты — по access.ts.
 * @param address чей доступ: у урока — свой, у практики — урока, после которого она стоит
 */
export function lessonAccess(
  address: LessonAddress,
  converted: ConvertedLesson,
): Partial<Record<Part, Access>> {
  return Object.fromEntries(
    PARTS.filter((part) => converted.parts[part] !== undefined).map((part) => [
      part,
      partAccess(part, address),
    ]),
  )
}

/**
 * Предложение уходит в public, если на него ссылается бесплатная часть, и в private,
 * если платная: у фразы, на которую ссылаются обе, копии в обеих половинах. Платная
 * половина приходит в браузер без бесплатной и должна быть самодостаточной.
 * Часть, у которой доступ не указан, считается платной.
 */
export function splitLesson(
  id: string,
  converted: ConvertedLesson,
  access: Partial<Record<Part, Access>>,
): { free: LessonBody; paid?: LessonBody } {
  const freeParts: LessonParts = {}
  const paidParts: LessonParts = {}
  for (const part of PARTS) {
    const data = converted.parts[part]
    if (data === undefined) continue
    Object.assign(access[part] === 'free' ? freeParts : paidParts, { [part]: data })
  }

  const freeRefs = sentenceRefs(freeParts)
  const paidRefs = sentenceRefs(paidParts)
  const free: LessonBody = {
    id,
    ...freeParts,
    sentences: converted.sentences.filter((s) => freeRefs.has(s.id)),
  }
  if (Object.keys(paidParts).length === 0) return { free }
  const paid: LessonBody = {
    id,
    ...paidParts,
    sentences: converted.sentences.filter((s) => paidRefs.has(s.id)),
  }
  return { free, paid }
}

/** @param repeats у практики — какие уроки она повторяет */
export function lessonMeta(
  id: string,
  lesson: LessonSource,
  access: Partial<Record<Part, Access>>,
  youtubeUrl: string | undefined,
  repeats?: LessonMeta['repeats'],
): LessonMeta {
  return {
    id,
    number: lesson.number,
    level: lesson.level,
    planLesson: lesson.planLesson,
    part: lesson.part,
    title: lesson.title,
    grammar: lesson.newGrammar ?? [],
    youtubeUrl,
    parts: access,
    repeats,
  }
}
