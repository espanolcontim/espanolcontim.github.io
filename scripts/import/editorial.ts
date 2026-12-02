import { MarkedSchema, ProseSchema, type Notes } from '@espanolcontim/content'
import { z } from 'zod'

const Heading = z.string().min(1)

export const NoteProseSchema = z.strictObject({
  sections: z.record(Heading, z.record(Heading, ProseSchema)).optional(),
  dialogues: z
    .record(
      Heading,
      z.strictObject({ before: MarkedSchema.optional(), after: MarkedSchema.optional() }),
    )
    .optional(),
})

export const ExtraProseSchema = z.strictObject({
  storyIntro: MarkedSchema.optional(),
  storyAfter: ProseSchema.optional(),
  yourTurnTask: MarkedSchema.optional(),
})

/** Подставляет абзацы по заголовкам после склейки таблиц и диалогов. */
export function addNoteProse(notes: Notes, prose: z.infer<typeof NoteProseSchema>): string[] {
  const errors: string[] = []

  for (const [sectionTitle, paragraphs] of Object.entries(prose.sections ?? {})) {
    const [section, duplicateSection] = notes.sections.filter(({ title }) => title === sectionTitle)
    if (!section || duplicateSection) {
      errors.push(`ожидался один раздел «${sectionTitle}»`)
      continue
    }

    for (const [blockTitle, text] of Object.entries(paragraphs)) {
      const [index, duplicateIndex] = section.blocks.flatMap((block, i) => {
        if ('title' in block && block.title === blockTitle) return [i]
        if (block.type === 'conjugation' && block.verb === blockTitle) return [i]
        return []
      })
      if (index === undefined || duplicateIndex !== undefined) {
        errors.push(`в разделе «${sectionTitle}» ожидался один блок «${blockTitle}»`)
        continue
      }
      section.blocks.splice(index, 0, { type: 'prose', text })
    }
  }

  for (const [dialogueTitle, paragraphs] of Object.entries(prose.dialogues ?? {})) {
    const [dialogue, duplicateDialogue] = notes.dialogues.filter(
      ({ title }) => title === dialogueTitle,
    )
    if (!dialogue || duplicateDialogue) {
      errors.push(`ожидался один диалог «${dialogueTitle}»`)
      continue
    }
    Object.assign(dialogue, paragraphs)
  }

  return errors
}
