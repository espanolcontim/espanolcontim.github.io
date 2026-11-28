import { ExtrasContent } from './ExtrasContent.tsx'
import { lessonPath } from './navigation.ts'
import { PaidNotice } from './PaidNotice.tsx'
import { usePaidBody } from './usePaidBody.ts'

/** Платные дополнительные материалы — React-остров: подписчику приходят из API, остальным — плашка. */
export default function PaidExtras({ lessonId, inside }: { lessonId: string; inside: string }) {
  const paid = usePaidBody(lessonId)
  if (paid.status === 'ready' && paid.body.extras) {
    const { extras } = paid.body
    return (
      <>
        {extras.pdf && (
          <p>
            <a
              className="button"
              href={`data:application/pdf;base64,${extras.pdf.base64}`}
              download={extras.pdf.filename}
            >
              Скачать PDF
            </a>
          </p>
        )}
        <ExtrasContent extras={extras} />
      </>
    )
  }
  return (
    <PaidNotice
      paid={paid.status === 'ready' ? { status: 'missing' } : paid}
      inside={inside}
      from={lessonPath(lessonId, 'extras')}
    />
  )
}
