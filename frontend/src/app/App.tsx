import { ToxicityPage } from '@/features/toxicity/presentation/ToxicityPage'

export function App() {
  return (
    <main className="app">
      <header className="app-header">
        <h1>SemanticLens</h1>
        <p>Detect toxic language in individual comments or analyze many comments at once.</p>
      </header>
      <ToxicityPage />
    </main>
  )
}
