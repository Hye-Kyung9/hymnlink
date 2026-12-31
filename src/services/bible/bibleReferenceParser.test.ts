import { describe, expect, it } from 'vitest'

import { bibleRepository } from '@/data/repositories/bibleRepository'
import { formatParsedReference, parseBibleReference } from '@/services/bible/bibleReferenceParser'
import { formatReference } from '@/utils/formatReference'

function parseToLabel(input: string) {
  const parsed = parseBibleReference(input)
  return parsed && formatParsedReference(parsed)
}

describe('parseBibleReference', () => {
  it.each([
    ['시편 23편 1절', '시편 23:1'],
    ['시편23:1-3', '시편 23:1-3'],
    ['시 23', '시편 23편'],
    ['창세기 28장 11절~12절', '창세기 28:11-12'],
    ['고전 15.10', '고린도전서 15:10'],
    ['요일 4:9', '요한일서 4:9'],
    ['요 3:16', '요한복음 3:16'],
    ['예레미야 애가 3:22', '예레미야애가 3:22'],
    ['  이사야 40:31 ', '이사야 40:31'],
    ['시편', '시편'],
  ])('%s → %s', (input, expected) => {
    expect(parseToLabel(input)).toBe(expected)
  })

  it.each(['사랑', '시', '두려워 말라', '여호와는 나의 목자시니', '시편 목자', ''])(
    '구절이 아닌 검색어는 null: %s',
    (input) => {
      expect(parseBibleReference(input)).toBeNull()
    },
  )

  it('화면에 표시하는 모든 구절 이름을 다시 해석할 수 있다', async () => {
    const labels = (await bibleRepository.findAll()).map(formatReference)
    expect(labels.map(parseToLabel)).toEqual(labels)
  })
})
