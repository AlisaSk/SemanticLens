export function Verdict({ isToxic }: { isToxic: boolean }) {
  return (
    <span data-testid="verdict" className={isToxic ? 'badge badge-toxic' : 'badge badge-clean'}>
      {isToxic ? 'Toxic' : 'Not toxic'}
    </span>
  )
}
