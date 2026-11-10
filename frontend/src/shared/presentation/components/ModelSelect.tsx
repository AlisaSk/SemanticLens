import { useId, useRef, type KeyboardEvent } from 'react'
import type { ModelKind, ModelOption } from '@/shared/domain/models/ModelCatalog'
import { useModelSelectState } from '../hooks/useModelSelectState'
import { CheckIcon } from './icons/CheckIcon'
import { ChevronIcon } from './icons/ChevronIcon'
import { ChipIcon } from './icons/ChipIcon'

interface ModelSelectProps {
  options: readonly ModelOption[]
  value: ModelKind | undefined
  onChange: (model: ModelKind) => void
  isLoading?: boolean
}

function buttonLabel(isLoading: boolean, selectedOption: ModelOption | undefined): string {
  if (isLoading) return 'Loading models…'
  return selectedOption?.label ?? 'Default model'
}

interface ModelOptionItemProps {
  id: string
  option: ModelOption
  isSelected: boolean
  isActive: boolean
  onChoose: () => void
  onHover: () => void
}

function ModelOptionItem({
  id,
  option,
  isSelected,
  isActive,
  onChoose,
  onHover,
}: ModelOptionItemProps) {
  const classNames = ['model-option']
  if (isActive) classNames.push('model-option-active')
  if (!option.isAvailable) classNames.push('model-option-disabled')

  return (
    <li
      id={id}
      role="option"
      aria-selected={isSelected}
      aria-disabled={!option.isAvailable}
      className={classNames.join(' ')}
      onClick={onChoose}
      onMouseEnter={onHover}
    >
      <span className="model-option-main">
        <span className="model-option-label">{option.label}</span>
        {!option.isAvailable && <span className="model-option-badge">Coming soon</span>}
        {isSelected && <CheckIcon />}
      </span>
      <span className="model-option-description">{option.description}</span>
    </li>
  )
}

interface ModelSelectButtonProps {
  baseId: string
  label: string
  isOpen: boolean
  isDisabled: boolean
  activeOptionId: string | undefined
  onToggle: () => void
  onKeyDown: (event: KeyboardEvent) => void
}

function ModelSelectButton({
  baseId,
  label,
  isOpen,
  isDisabled,
  activeOptionId,
  onToggle,
  onKeyDown,
}: ModelSelectButtonProps) {
  const captionId = `${baseId}-caption`
  const valueId = `${baseId}-value`
  const chevronClass = isOpen
    ? 'model-select-chevron model-select-chevron-open'
    : 'model-select-chevron'

  return (
    <button
      type="button"
      role="combobox"
      className="model-select-button"
      aria-labelledby={`${captionId} ${valueId}`}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={isOpen ? `${baseId}-listbox` : undefined}
      aria-activedescendant={activeOptionId}
      disabled={isDisabled}
      onClick={onToggle}
      onKeyDown={onKeyDown}
      onKeyUp={(event) => event.key === ' ' && event.preventDefault()}
    >
      <span className="model-select-icon">
        <ChipIcon />
      </span>
      <span className="model-select-text">
        <span id={captionId} className="model-select-caption">
          Model
        </span>{' '}
        <span id={valueId} className="model-select-value">
          {label}
        </span>
      </span>
      <ChevronIcon className={chevronClass} />
    </button>
  )
}

export function ModelSelect({ options, value, onChange, isLoading = false }: ModelSelectProps) {
  const baseId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const selectedIndex = options.findIndex((option) => option.kind === value)
  const state = useModelSelectState(rootRef, options, selectedIndex, onChange)
  const optionId = (index: number) => `${baseId}-option-${index}`
  const hasActiveOption = state.isOpen && state.activeIndex >= 0

  return (
    <div ref={rootRef} className="model-select">
      <ModelSelectButton
        baseId={baseId}
        label={buttonLabel(isLoading, options[selectedIndex])}
        isOpen={state.isOpen}
        isDisabled={isLoading || options.length === 0}
        activeOptionId={hasActiveOption ? optionId(state.activeIndex) : undefined}
        onToggle={state.toggle}
        onKeyDown={state.handleKeyDown}
      />
      {state.isOpen && (
        <ul
          id={`${baseId}-listbox`}
          role="listbox"
          aria-label="Model"
          className="model-select-list"
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.map((option, index) => (
            <ModelOptionItem
              key={option.kind}
              id={optionId(index)}
              option={option}
              isSelected={index === selectedIndex}
              isActive={index === state.activeIndex}
              onChoose={() => state.choose(index)}
              onHover={() => state.hover(index)}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
