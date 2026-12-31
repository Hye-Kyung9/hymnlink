import type { ReactNode } from 'react'

import { LinkedReferenceItem } from '@/components/bible/LinkedReferenceItem'
import { SongGrid } from '@/components/song/SongGrid'
import type { SongDetail } from '@/services/song/songService'

interface SongConnectionsProps {
  detail: SongDetail
  /** 말씀과 비슷한 찬양 사이에 넣을 내용 */
  children?: ReactNode
}

/** 찬양에 담긴 말씀과 비슷한 찬양. 찬양 상세와 영상 상세가 함께 쓴다. */
export function SongConnections({
  detail: { song, similarSongs },
  children,
}: SongConnectionsProps) {
  return (
    <>
      {song.bibleReferences.length > 0 && (
        <section aria-labelledby="song-references" className="border-y bg-sage-soft/50">
          <div className="page-container py-14 sm:py-16">
            <h2
              id="song-references"
              className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              이 찬양에 담긴 말씀
            </h2>
            <ul className="mt-8 grid gap-5 lg:grid-cols-2">
              {song.bibleReferences.map((reference) => (
                <li key={reference.id} className="rounded-xl border bg-card p-5 sm:p-6">
                  <LinkedReferenceItem reference={reference} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {children}
      {similarSongs.length > 0 && (
        <section aria-labelledby="similar-songs" className="page-container py-14 sm:py-16">
          <h2
            id="similar-songs"
            className="mb-8 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            비슷한 주제의 찬양
          </h2>
          <SongGrid songs={similarSongs} />
        </section>
      )}
    </>
  )
}
