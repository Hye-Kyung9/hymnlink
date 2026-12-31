/** 콘티 안의 한 순서. 같은 찬양을 두 번 넣을 수 있어 songId와 별도의 id를 가진다. */
export interface SetlistSong {
  id: string
  songId: string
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
