/** 콘티에 담은 YouTube 영상. 링크는 videoId로 만든다. */
export interface SetlistVideo {
  videoId: string
  /** 30일 안에 다시 확인하지 못했거나 볼 수 없게 된 영상이면 null */
  title: string | null
  channelTitle: string | null
  /** YouTube에서 제목을 마지막으로 확인한 시각 */
  checkedAt: string
}

/** 담을 내용. 등록된 찬양, YouTube 영상, 또는 특정 영상으로 부를 등록된 찬양이다. */
export interface SetlistItem {
  songId: string | null
  video: SetlistVideo | null
}

/** 콘티 안의 한 순서. 같은 찬양을 두 번 넣을 수 있어 별도의 id를 가진다. */
export interface SetlistSong extends SetlistItem {
  id: string
  /** 이 순서를 준비하며 남긴 메모 */
  memo: string
}

export interface Setlist {
  id: string
  title: string
  /** YYYY-MM-DD */
  date: string | null
  theme: string
  /** 중심 말씀. 등록되지 않은 구절도 적을 수 있도록 자유 입력으로 둔다. */
  bibleReference: string
  /** 배열 순서가 곧 찬양 순서다. */
  songs: SetlistSong[]
  createdAt: string
  updatedAt: string
}

/** 저장 시각이 정해지기 전의 콘티 */
export type SetlistDraft = Omit<Setlist, 'createdAt' | 'updatedAt'>
