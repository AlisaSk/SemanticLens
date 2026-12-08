import type { ReactNode } from 'react'

interface TabPanelProps {
  label: string
  isActive: boolean
  children: ReactNode
}

/** Stays mounted while hidden, so typed text, files and results survive tab switches. */
export function TabPanel({ label, isActive, children }: TabPanelProps) {
  return (
    <div role="tabpanel" aria-label={label} hidden={!isActive} className="tab-panel">
      {children}
    </div>
  )
}
