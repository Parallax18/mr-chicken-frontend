import { PackageOpen } from 'lucide-react'

export function EmptyState({ icon: Icon = PackageOpen, title = 'Nothing here yet', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mb-3">
        <Icon size={18} className="text-muted" />
      </div>
      <p className="text-sm font-medium text-white mb-1">{title}</p>
      {description && <p className="text-xs text-muted max-w-xs leading-relaxed">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
