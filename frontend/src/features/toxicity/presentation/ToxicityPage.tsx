import { useState } from 'react'
import { BatchPanel } from './components/BatchPanel'
import { SingleCommentPanel } from './components/SingleCommentPanel'

enum ToxicityTab {
  Single = 'single',
  Batch = 'batch',
}

const TAB_LABELS: Record<ToxicityTab, string> = {
  [ToxicityTab.Single]: 'Single Comment',
  [ToxicityTab.Batch]: 'Batch Analysis',
}

export function ToxicityPage() {
  const [activeTab, setActiveTab] = useState(ToxicityTab.Single)

  return (
    <section>
      <div role="tablist" className="tabs">
        {Object.values(ToxicityTab).map((tab) => (
          <button
            key={tab}
            role="tab"
            type="button"
            aria-selected={tab === activeTab}
            className={tab === activeTab ? 'tab tab-active' : 'tab'}
            onClick={() => setActiveTab(tab)}
          >
            {TAB_LABELS[tab]}
          </button>
        ))}
      </div>
      {activeTab === ToxicityTab.Single ? <SingleCommentPanel /> : <BatchPanel />}
    </section>
  )
}
