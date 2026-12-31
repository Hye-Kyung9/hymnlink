import { CategorySection } from '@/features/home/CategorySection'
import { DailyPassageSection } from '@/features/home/DailyPassageSection'
import { HeroSection } from '@/features/home/HeroSection'
import { RecentSongsSection } from '@/features/home/RecentSongsSection'

export function HomePage() {
  return (
    <>
      <title>HymnLink | 말씀과 찬양을 잇다</title>
      <HeroSection />
      <CategorySection />
      <DailyPassageSection />
      <RecentSongsSection />
    </>
  )
}
