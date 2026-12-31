import {
  LEGACY_MEDITATION_FIELDS,
  MEDITATION_FIELDS,
  type PreparationField,
} from '@/constants/preparationSteps'
import { WritingField } from '@/features/devotion/WritingField'
import type { PreparationChanges, PreparationDraft } from '@/types/preparation.types'

interface PreparationWritingStepProps {
  draft: PreparationDraft
  fields: PreparationField[]
  onChange: (changes: PreparationChanges) => void
  showLegacy?: boolean
}

export function PreparationMeditationStep({
  draft,
  onChange,
}: Omit<PreparationWritingStepProps, 'fields' | 'showLegacy'>) {
  return (
    <PreparationWritingStep
      draft={draft}
      fields={MEDITATION_FIELDS}
      onChange={onChange}
      showLegacy
    />
  )
}

function PreparationWritingStep({
  draft,
  fields,
  onChange,
  showLegacy = false,
}: PreparationWritingStepProps) {
  const legacy = showLegacy
    ? LEGACY_MEDITATION_FIELDS.filter(({ name }) => draft[name].trim() !== '')
    : []

  return (
    <div className="space-y-8">
      {fields.map((field) => (
        <div key={field.name}>
          {field.guide && <p className="mb-3 text-muted-foreground">{field.guide}</p>}
          <WritingField
            label={field.label}
            placeholder={field.placeholder}
            value={draft[field.name]}
            isSpacious={field.isSpacious}
            onChange={(value) => onChange({ [field.name]: value })}
          />
        </div>
      ))}
      {legacy.length > 0 && (
        <section className="space-y-8 border-t pt-8">
          <h3 className="font-semibold">이전에 적어 둔 묵상</h3>
          {legacy.map((field) => (
            <WritingField
              key={field.name}
              label={field.label}
              placeholder={field.placeholder}
              value={draft[field.name]}
              onChange={(value) => onChange({ [field.name]: value })}
            />
          ))}
        </section>
      )}
    </div>
  )
}
