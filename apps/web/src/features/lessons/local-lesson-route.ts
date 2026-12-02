import { LESSON_ID, LessonBodySchema, sentenceRefs, type LessonBody } from '@espanolcontim/content'
import type { APIRoute } from 'astro'
import { readFile } from 'node:fs/promises'

const PRIVATE_LESSONS = new URL('../../../../../content/private/lessons/', import.meta.url)
const headers = { 'Cache-Control': 'no-store' }
const missing = () => new Response(null, { status: 404, headers })

/** Подключается конфигурацией Astro только для dev-сервера. */
export const GET: APIRoute = async ({ clientAddress, params, url }) => {
  const { id, part } = params
  if (
    !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(clientAddress) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
    !id ||
    !LESSON_ID.test(id) ||
    (part !== 'notes' && part !== 'extras')
  ) {
    return missing()
  }

  const raw = await readFile(new URL(`${id}.json`, PRIVATE_LESSONS), 'utf8').catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return undefined
      throw error
    },
  )
  if (!raw) return missing()

  const body = LessonBodySchema.parse(JSON.parse(raw))
  const content = body[part]
  if (body.id !== id || !content) return missing()

  const preview: LessonBody = { id, [part]: content, sentences: [] }
  const refs = sentenceRefs(preview)
  preview.sentences = body.sentences.filter(({ id }) => refs.has(id))
  return Response.json(preview, { headers })
}
