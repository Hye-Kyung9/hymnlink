import { cn } from 'cn'

import type { WorshipTeam } from '@/types/worshipTeam.types'

interface TeamFilterProps {
  teams: WorshipTeam[]
  selectedTeamId: string | null
  onSelect: (teamId: string | null) => void
}

export function TeamFilter({ teams, selectedTeamId, onSelect }: TeamFilterProps) {
  return (
    <div role="group" aria-label="워십팀별 탐색" className="flex flex-wrap gap-2">
      <TeamButton
        name="전체"
        thumbnailUrl={null}
        isSelected={selectedTeamId === null}
        onClick={() => onSelect(null)}
      />
      {teams.map(({ id, name, thumbnailUrl }) => (
        <TeamButton
          key={id}
          name={name}
          thumbnailUrl={thumbnailUrl}
          isSelected={selectedTeamId === id}
          onClick={() => onSelect(id)}
        />
      ))}
    </div>
  )
}

interface TeamButtonProps {
  name: string
  thumbnailUrl: string | null
  isSelected: boolean
  onClick: () => void
}

function TeamButton({ name, thumbnailUrl, isSelected, onClick }: TeamButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={cn(
        'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors',
        isSelected
          ? 'border-primary bg-primary text-primary-foreground'
          : 'bg-card hover:border-sage hover:bg-sage-soft active:bg-sage-soft/70',
      )}
    >
      {thumbnailUrl && (
        <img src={thumbnailUrl} alt="" className="-ml-1 size-6 rounded-full object-cover" />
      )}
      {name}
    </button>
  )
}
