export function Divider({ label, className = '' }) {
  if (!label) return <hr className={`border-border my-4 ${className}`} />
  return (
    <div className={`flex items-center gap-3 my-4 ${className}`}>
      <hr className="flex-1 border-border" />
      <span className="text-xs text-muted">{label}</span>
      <hr className="flex-1 border-border" />
    </div>
  )
}
