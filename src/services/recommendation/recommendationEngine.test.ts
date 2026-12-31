import { describe, expect, it } from 'vitest'

import { bibleRepository } from '@/data/repositories/bibleRepository'
import { songRepository } from '@/data/repositories/songRepository'
import { rankSongs } from '@/services/recommendation/recommendationEngine'
import type { RecommendationRequest } from '@/types/recommendation.types'
import { formatReference } from '@/utils/formatReference'

const references = await bibleRepository.findAll()

function toRequest(referenceId: string): RecommendationRequest {
  const reference = references.find(({ id }) => id === referenceId)
  if (!reference) throw new Error(`없는 구절: ${referenceId}`)
  const { themes, keywords } = reference
  return { referenceIds: [referenceId], label: formatReference(reference), themes, keywords }
}

const songs = await songRepository.findAll()

describe('rankSongs', () => {
  it('모든 구절에서 직접 연결된 찬양이 계산된 추천보다 앞에 온다', () => {
    for (const { id } of references) {
      const sources = rankSongs(songs, toRequest(id)).map(({ source }) => source)
      expect(sources[0], id).not.toBe('rule')
      expect(sources.lastIndexOf('ai'), id).toBeLessThan(
        sources.includes('rule') ? sources.indexOf('rule') : sources.length,
      )
    }
  })

  it('직접 연결된 찬양은 기록된 이유를 그대로 보여 준다', () => {
    const [first] = rankSongs(songs, toRequest('psalm-42-1-2'))
    expect(first?.song.id).toBe('as-the-deer')
    expect(first?.reason).toContain('시편 42편')
    // 구절 자신의 키워드가 아니라 찬양과 실제로 겹친 키워드만 근거가 된다.
    expect(first?.matchedKeywords).not.toContain('임재')
  })

  it('근거 데이터가 부족한 찬양은 추천하지 않는다', () => {
    const insufficient = songs.map((song) => ({
      ...song,
      recommendationStatus: 'insufficient_data' as const,
    }))
    expect(rankSongs(insufficient, toRequest('psalm-42-1-2'))).toEqual([])
  })

  it('주제 이름만 같은 찬양은 추천하지 않는다', () => {
    const request = { referenceIds: [], label: '입력한 본문', keywords: [] }
    expect(rankSongs(songs, { ...request, themes: ['faith', 'peace'] })).toEqual([])
  })

  it("'찬송'처럼 찬양 소개에 늘 나오는 말은 근거로 쓰지 않는다", () => {
    const ids = rankSongs(songs, toRequest('job-1-21')).map(({ song }) => song.id)
    expect(ids).not.toContain('a-mighty-fortress')
  })

  it('추천마다 근거가 있고, 겹친 말만 이유로 든다', () => {
    const results = rankSongs(songs, toRequest('2-corinthians-12-9'))
    const similar = results.filter(({ source }) => source === 'rule')
    expect(similar.length).toBeGreaterThan(0)
    for (const { reason, matchedKeywords } of similar) {
      expect(matchedKeywords).toEqual(['은혜'])
      expect(reason).toContain('‘은혜’가')
    }
  })
})
