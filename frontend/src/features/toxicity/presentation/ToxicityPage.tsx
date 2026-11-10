import { useState } from 'react'
import { useDependencies } from '@/app/dependencies'
import { useModelSelection } from '@/shared/presentation/hooks/useModelSelection'
import { TabPanel } from '@/shared/presentation/components/TabPanel'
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
  const { toxicity } = useDependencies()
  const [activeTab, setActiveTab] = useState(ToxicityTab.Single)
  const modelSelection = useModelSelection(toxicity.listModels)

  return (
    <section>
      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
      <TabPanel label="Single Comment" isActive={activeTab === ToxicityTab.Single}>
        <SingleCommentPanel modelSelection={modelSelection} />
      </TabPanel>
      <TabPanel label="Batch Analysis" isActive={activeTab === ToxicityTab.Batch}>
        <BatchPanel modelSelection={modelSelection} />
      </TabPanel>
    </section>
  )
}
