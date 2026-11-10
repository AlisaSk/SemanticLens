import { useState } from 'react'
import { ToxicityPage } from '@/features/toxicity/presentation/ToxicityPage'
import { TopicsPanel } from '@/features/topics/presentation/components/TopicsPanel'
import { Tabs, type TabItem } from '@/shared/presentation/components/Tabs'
import { AppFooter } from './AppFooter'

enum AppSection {
  Toxicity = 'toxicity',
  Topics = 'topics',
}

const SECTIONS: readonly TabItem<AppSection>[] = [
  { id: AppSection.Toxicity, label: 'Toxicity Detection' },
  { id: AppSection.Topics, label: 'Topic Discovery' },
]

const SECTION_DESCRIPTIONS: Record<AppSection, string> = {
  [AppSection.Toxicity]:
    'Detect toxic language in individual comments or analyze many comments at once.',
  [AppSection.Topics]:
    'Discover what people are discussing. Similar comments are grouped into topics and displayed on an interactive map.',
}

export function App() {
  const [section, setSection] = useState(AppSection.Toxicity)

  return (
    <div className="app-shell">
      <main className="app">
        <header className="app-header">
          <h1>SemanticLens</h1>
          <p>{SECTION_DESCRIPTIONS[section]}</p>
        </header>
        <Tabs tabs={SECTIONS} activeTab={section} onChange={setSection} />
        {section === AppSection.Toxicity ? <ToxicityPage /> : <TopicsPanel />}
      </main>
      <AppFooter />
    </div>
  )
}
