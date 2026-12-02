import { splitMarks, type Prose } from '@espanolcontim/content'
import styles from './LessonProse.module.css'

/** В русском тексте испанские фразы отмечены **…**. */
export function TextWithSpanish({ text }: { text: string }) {
  return splitMarks(text).map((part, i) =>
    part.marked ? (
      <em key={i} lang="es" className={styles.emphasis}>
        {part.text}
      </em>
    ) : (
      part.text
    ),
  )
}

export function LessonProse({ text }: { text: Prose }) {
  const paragraphs = (typeof text === 'string' ? [text] : text).map((paragraph, i) => (
    <p key={i} className={styles.prose}>
      <TextWithSpanish text={paragraph} />
    </p>
  ))

  return typeof text === 'string' ? (
    paragraphs[0]
  ) : (
    <div className={styles.paragraphs}>{paragraphs}</div>
  )
}
