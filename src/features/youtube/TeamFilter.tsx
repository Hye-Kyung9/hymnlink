import { FilterChip } from '@/components/common/FilterChip'
import type { WorshipTeam } from '@/types/worshipTeam.types'

interface TeamFilterProps {
  teams: WorshipTeam[]
  selectedTeamId: string | null
  onSelect: (teamId: string | null) => void
}

export function TeamFilter({ teams, selectedTeamId, onSelect }: TeamFilterProps) {
  return (
    <div role="group" aria-label="워십팀별 탐색" className="flex flex-wrap gap-2">
      <FilterChip isSelected={selectedTeamId === null} onClick={() => onSelect(null)}>
        전체
      </FilterChip>
      {teams.map(({ id, name, thumbnailUrl }) => (
        <FilterChip key={id} isSelected={selectedTeamId === id} onClick={() => onSelect(id)}>
          {thumbnailUrl && (
            <img src={thumbnailUrl} alt="" className="-ml-1 size-6 rounded-full object-cover" />
          )}
          {name}
        </FilterChip>
      ))}
    </div>
  )
}
