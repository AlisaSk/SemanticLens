import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { createAppDependencies } from './app/createAppDependencies'
import { DependenciesProvider } from './app/dependencies'
import './app/styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Root element not found')

createRoot(root).render(
  <StrictMode>
    <DependenciesProvider value={createAppDependencies()}>
      <App />
    </DependenciesProvider>
  </StrictMode>,
)
