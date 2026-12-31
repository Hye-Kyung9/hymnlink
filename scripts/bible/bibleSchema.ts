import { z } from 'zod'

import type { BibleBookFile } from '../../src/types/bible.types.ts'

const verseNumber = z.int().positive()

const verseSchema = z.union([
  z.strictObject({ verse: verseNumber, text: z.string() }),
  z.strictObject({ verse: verseNumber, mergedInto: verseNumber }),
  z.strictObject({ verse: verseNumber, omitted: z.literal(true) }),
])

export const bibleBookSchema = z.strictObject({
  translation: z.literal('KRV'),
  bookId: z.string().regex(/^[1-3A-Z][A-Z]{2}$/),
  bookName: z.string().min(1),
  testament: z.enum(['OT', 'NT']),
  chapters: z.array(z.strictObject({ chapter: z.int().positive(), verses: z.array(verseSchema) })),
}) satisfies z.ZodType<BibleBookFile>

export const manifestSchema = z.object({
  /** 책 코드별 장마다의 절 수. 가져온 뒤에 파일이 잘려 나갔는지 확인한다. */
  verseCounts: z.record(z.string(), z.array(z.int().positive())),
})

export type BibleManifest = z.infer<typeof manifestSchema>
