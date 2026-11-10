import type { CSSProperties } from 'react'

export interface TabItem<Id extends string> {
  id: Id
  label: string
}

interface TabsProps<Id extends string> {
  tabs: readonly TabItem<Id>[]
  activeTab: Id
  onChange: (tabId: Id) => void
}

export function Tabs<Id extends string>({ tabs, activeTab, onChange }: TabsProps<Id>) {
  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === activeTab),
  )
  // The indicator is positioned purely by CSS from these two values, so it can glide.
  const style = { '--tab-count': tabs.length, '--active-index': activeIndex } as CSSProperties

  return (
    <div role="tablist" className="tabs" style={style}>
      <span className="tabs-indicator" aria-hidden="true" />
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          type="button"
          aria-selected={tab.id === activeTab}
          className={tab.id === activeTab ? 'tab tab-active' : 'tab'}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
