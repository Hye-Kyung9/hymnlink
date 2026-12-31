import { cn } from 'cn'

import type { SongRecord } from '@/types/song.types'

const TONES = [
  'bg-primary text-primary-foreground',
  'bg-sage-soft text-primary',
  'bg-gold-soft text-primary',
  'bg-sage text-primary-foreground',
]

/** 같은 곡은 어디서나 같은 색으로 보이도록 id로 색을 정한다. */
function getTone(songId: string) {
  const hash = Array.from(songId).reduce(
    (total, char) => (total * 31 + char.charCodeAt(0)) % 9973,
    0,
  )
  return TONES[hash % TONES.length]
}

interface SongCoverProps {
  song: Pick<SongRecord, 'id' | 'title'>
  className?: string
}

/** 저작권이 있는 앨범 이미지 대신 제목 첫 글자로 만든 커버 */
export function SongCover({ song, className }: SongCoverProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        '@container flex aspect-square items-center justify-center overflow-hidden rounded-lg select-none',
        getTone(song.id),
        className,
      )}
    >
      <span className="font-serif text-[44cqw] leading-none font-medium">
        {song.title.charAt(0)}
      </span>
    </div>
  )
}
