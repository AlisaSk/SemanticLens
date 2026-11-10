import { useState } from 'react'
import { Tabs, type TabItem } from '@/shared/presentation/components/Tabs'
import { BatchPanel } from './components/BatchPanel'
import { SingleCommentPanel } from './components/SingleCommentPanel'

enum ToxicityTab {
  Single = 'single',
  Batch = 'batch',
}

const TABS: readonly TabItem<ToxicityTab>[] = [
  { id: ToxicityTab.Single, label: 'Single Comment' },
  { id: ToxicityTab.Batch, label: 'Batch Analysis' },
]

export function ToxicityPage() {
  const [activeTab, setActiveTab] = useState(ToxicityTab.Single)

  return (
    <section>
      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
      {activeTab === ToxicityTab.Single ? <SingleCommentPanel /> : <BatchPanel />}
    </section>
  )
}
