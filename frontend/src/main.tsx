import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { NetworkBackground } from './shared/presentation/background/NetworkBackground'
import { createAppDependencies } from './app/createAppDependencies'
import { DependenciesProvider } from './app/dependencies'
import './app/styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Root element not found')

createRoot(root).render(
  <StrictMode>
    <NetworkBackground />
    <DependenciesProvider value={createAppDependencies()}>
      <App />
    </DependenciesProvider>
  </StrictMode>,
)
