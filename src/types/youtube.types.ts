/** YouTube Data API에서 받은 정보. 화면에 보여 주는 동안만 쓰고 찬양 데이터에 저장하지 않는다. */
export interface YoutubeVideo {
  id: string
  title: string
  /** 검색과 말씀 비교에만 쓴다. 가사가 적혀 있을 수 있어 화면에 옮겨 싣지 않는다. */
  description: string
  channelId: string
  channelTitle: string
  publishedAt: string
  thumbnailUrl: string | null
  /** 다른 사이트에서 재생할 수 있는지. 목록 조회에는 이 정보가 없어 null이다. */
  isEmbeddable: boolean | null
}

/** 영상 하나를 조회했을 때만 아는 정보를 더한 것. 설명이 잘리지 않은 전체 글이다. */
export interface YoutubeVideoDetail extends YoutubeVideo {
  /** 실시간 방송 중이면 0 */
  durationSeconds: number
}

export interface YoutubeChannel {
  id: string
  title: string
  description: string
  thumbnailUrl: string | null
  uploadsPlaylistId: string
}

export interface YoutubeVideoPage {
  videos: YoutubeVideo[]
  nextPageToken: string | null
}

export interface YoutubeSearchRequest {
  query: string
  /** 비우면 YouTube 전체에서 찾는다. */
  channelId: string | null
  pageToken: string | null
}
