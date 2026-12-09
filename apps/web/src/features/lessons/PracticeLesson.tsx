import type { LessonBody, LessonMeta, NoteBlock } from '@espanolcontim/content'
import { Fragment, useMemo } from 'react'
import { buildPracticeSets } from '../practice/sets.ts'
import { TrainerContent } from '../practice/Trainer.tsx'
import { LessonProse } from './LessonProse.tsx'
import { Dialogue } from './notes/Dialogue.tsx'
import { Passage } from './notes/Passage.tsx'
import { WordList } from './notes/WordList.tsx'
import styles from './PracticeLesson.module.css'
import { usePaidBody } from './usePaidBody.ts'

/**
 * Практический урок — одна страница: что повторяем, тренажёр с группами фраз и проверкой,
 * ниже — рассказ и мини-диалог из видео. Теории и новых слов нет, поэтому нет и подразделов.
 * Конспект и группы фраз по подписке загружаются из API вместе.
 */
interface Props {
  meta: LessonMeta
  body: LessonBody
}

const precedingProse = (blocks: NoteBlock[], i: number) => {
  const previous = blocks[i - 1]
  return previous?.type === 'prose' ? previous.text : undefined
}

export default function PracticeLesson({ meta, body }: Props) {
  const sets = useMemo(() => buildPracticeSets(body, 'practice'), [body])
  const locked = { phrases: meta.parts.practice === 'paid' && !body.practice, extras: false }
  const paid = usePaidBody(meta.id, locked.phrases || meta.parts.notes === 'paid')
  const notes = body.notes ?? (paid.status === 'ready' ? paid.body.notes : undefined)
  const outcome = notes?.outcome
  const sections = notes?.sections ?? []
  const reminders = sections.flatMap(({ blocks }) =>
    blocks.flatMap((block, i) =>
      block.type === 'words' ? [{ block, intro: precedingProse(blocks, i) }] : [],
    ),
  )
  const passages = sections.flatMap(({ blocks }) =>
    blocks.flatMap((block, i) =>
      block.type === 'text' ? [{ block, intro: precedingProse(blocks, i) }] : [],
    ),
  )
  const dialogues = notes?.dialogues ?? []

  return (
    <>
      {outcome && outcome.bullets.length > 0 && (
        <section className={styles.repeat} aria-labelledby="practice-repeat">
          <h2 id="practice-repeat">Что повторим</h2>
          <ul>
            {outcome.bullets.map((bullet, i) => (
              <li key={i}>{bullet}</li>
            ))}
          </ul>
        </section>
      )}
      {reminders.map(({ block, intro }, i) => (
        <section key={i} className={styles.reminder} aria-labelledby={`practice-reminder-${i + 1}`}>
          <h2 id={`practice-reminder-${i + 1}`}>{block.title}</h2>
          {intro && <LessonProse text={intro} />}
          <WordList rows={block.rows} headers={block.headers} />
        </section>
      ))}
      <div className={styles.exercises}>
        <h2 id="practice-exercises">Упражнения</h2>
        <p className="ru">Переводите с русского на испанский — по группам, как в видео.</p>
      </div>
      <TrainerContent lessonId={meta.id} sets={sets} locked={locked} place="practice" paid={paid} />
      {(passages.length > 0 || dialogues.length > 0) && (
        <section className={styles.reading} aria-labelledby="practice-reading">
          <h2 id="practice-reading">Рассказ и мини-диалог</h2>
          <p className="ru">Те же, что в видео. Прочитайте их вслух: все слова вы уже знаете.</p>
          {passages.map(({ block, intro }, i) => (
            <Fragment key={i}>
              {intro && <LessonProse text={intro} />}
              <div className={`card ${styles.passage}`}>
                <Passage {...block} />
              </div>
            </Fragment>
          ))}
          {dialogues.map((dialogue, i) => (
            <Fragment key={i}>
              {dialogue.before && <LessonProse text={dialogue.before} />}
              <Dialogue title={dialogue.title} lines={dialogue.lines} />
              {dialogue.after && <LessonProse text={dialogue.after} />}
            </Fragment>
          ))}
        </section>
      )}
    </>
  )
}
