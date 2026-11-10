import { useEffect, useState, type KeyboardEvent, type RefObject } from 'react'
import type { ModelKind, ModelOption } from '@/shared/domain/models/ModelCatalog'
import { findNextAvailableIndex } from '../lib/findNextAvailableOption'

const OPEN_KEYS = new Set(['ArrowDown', 'ArrowUp', 'Enter', ' '])

/** Open/closed state, highlighted option and keyboard handling of the model dropdown. */
export function useModelSelectState(
  rootRef: RefObject<HTMLElement | null>,
  options: readonly ModelOption[],
  selectedIndex: number,
  onChange: (model: ModelKind) => void,
) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  useEffect(() => {
    if (!isOpen) return
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [isOpen, rootRef])

  const open = () => {
    const isSelectedUsable = options[selectedIndex]?.isAvailable
    setActiveIndex(isSelectedUsable ? selectedIndex : findNextAvailableIndex(options, -1, 1))
    setIsOpen(true)
  }

  const close = () => setIsOpen(false)

  const choose = (index: number) => {
    const option = options[index]
    if (!option?.isAvailable) return
    onChange(option.kind)
    close()
  }

  const moveActive = (step: 1 | -1) =>
    setActiveIndex(findNextAvailableIndex(options, activeIndex, step))

  const handleOpenListKey = (event: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowDown: () => moveActive(1),
      ArrowUp: () => moveActive(-1),
      Home: () => setActiveIndex(findNextAvailableIndex(options, -1, 1)),
      End: () => setActiveIndex(findNextAvailableIndex(options, options.length, -1)),
      Enter: () => choose(activeIndex),
      ' ': () => choose(activeIndex),
      Escape: close,
      Tab: close,
    }
    const action = actions[event.key]
    if (!action) return
    if (event.key !== 'Tab') event.preventDefault()
    action()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (isOpen) return handleOpenListKey(event)
    if (!OPEN_KEYS.has(event.key)) return
    event.preventDefault()
    open()
  }

  const toggle = () => (isOpen ? close() : open())
  const hover = (index: number) => options[index]?.isAvailable && setActiveIndex(index)

  return { isOpen, activeIndex, handleKeyDown, toggle, choose, hover }
}
