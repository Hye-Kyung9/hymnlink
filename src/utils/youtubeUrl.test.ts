import { describe, expect, it } from 'vitest'

import { parseYoutubeVideoId } from '@/utils/youtubeUrl'

describe('parseYoutubeVideoId', () => {
  it('여러 형태의 영상 주소에서 id를 찾는다', () => {
    const id = 'kcKkK5GPIqo'
    for (const url of [
      `https://www.youtube.com/watch?v=${id}`,
      `https://m.youtube.com/watch?app=desktop&v=${id}&t=30s`,
      `https://youtu.be/${id}?si=abc`,
      `youtube.com/shorts/${id}`,
      `https://www.youtube.com/live/${id}`,
    ]) {
      expect(parseYoutubeVideoId(url), url).toBe(id)
    }
  })

  it('영상 주소가 아니면 null이다', () => {
    expect(parseYoutubeVideoId('주 이름 찬양')).toBeNull()
    expect(parseYoutubeVideoId('https://www.youtube.com/@markers')).toBeNull()
    expect(parseYoutubeVideoId('https://example.com/watch?v=kcKkK5GPIqo')).toBeNull()
  })
})
