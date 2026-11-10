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
  return (
    <div role="tablist" className="tabs">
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
