import {
  Anchor,
  CloudRain,
  Crown,
  Flame,
  Gift,
  HandHeart,
  Heart,
  HeartHandshake,
  Hourglass,
  Leaf,
  LifeBuoy,
  Mountain,
  Sprout,
  Sun,
  Sunrise,
  Undo2,
  type LucideIcon,
} from 'lucide-react'

import type { CategoryIconName } from '@/types/category.types'

const ICONS: Record<CategoryIconName, LucideIcon> = {
  anchor: Anchor,
  sunrise: Sunrise,
  heart: Heart,
  gift: Gift,
  'hand-heart': HandHeart,
  undo: Undo2,
  'heart-handshake': HeartHandshake,
  leaf: Leaf,
  flame: Flame,
  'life-buoy': LifeBuoy,
  sun: Sun,
  mountain: Mountain,
  hourglass: Hourglass,
  sprout: Sprout,
  'cloud-rain': CloudRain,
  crown: Crown,
}

interface CategoryIconProps {
  name: CategoryIconName
  className?: string
}

export function CategoryIcon({ name, className }: CategoryIconProps) {
  const Icon = ICONS[name]
  return <Icon className={className} strokeWidth={1.5} aria-hidden="true" />
}
