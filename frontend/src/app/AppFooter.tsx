const TEAM_NAME = 'Enjoyers'
const PROJECT_NAME = 'SemanticLens'

export function AppFooter({ year = new Date().getFullYear() }: { year?: number }) {
  return (
    <footer className="app-footer">
      © {year} {TEAM_NAME} · {PROJECT_NAME}
    </footer>
  )
}
