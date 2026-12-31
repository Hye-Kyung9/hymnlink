import { ROUTES } from '@/constants/routes'
import { HeroSearchForm } from '@/features/home/HeroSearchForm'

export function HeroSection() {
  return (
    <section className="page-container pt-14 pb-16 sm:pt-24 sm:pb-20">
      <h1 className="max-w-3xl font-serif text-4xl leading-snug font-semibold tracking-tight text-primary sm:text-5xl sm:leading-snug">
        오늘의 말씀에서, 예배의 찬양을 발견하세요.
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
        성경 말씀에 어울리는 찬양을 찾고, 찬양에 담긴 말씀을 만나고, 예배 콘티까지 한곳에서
        준비하세요.
      </p>
      <div className="mt-10 grid gap-10 sm:mt-14 md:grid-cols-2 md:gap-8">
        <HeroSearchForm
          route={ROUTES.BIBLE_SEARCH}
          label="말씀으로 찬양 찾기"
          placeholder="구절이나 본문"
          submitLabel="찬양 찾기"
          examples={['시편 23편', '이사야 40:31', '두려워 말라']}
        />
        <HeroSearchForm
          route={ROUTES.SONG_SEARCH}
          label="찬양으로 말씀 찾기"
          placeholder="제목, 아티스트, 주제"
          submitLabel="말씀 찾기"
          examples={['목마른 사슴', '손경민', '은혜']}
        />
      </div>
    </section>
  )
}
