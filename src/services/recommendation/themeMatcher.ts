import type { ThemeId } from '@/constants/themes'

export function matchThemes(baseThemes: ThemeId[], targetThemes: ThemeId[]): ThemeId[] {
  return baseThemes.filter((theme) => targetThemes.includes(theme))
}
