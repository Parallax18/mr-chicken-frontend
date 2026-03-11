const variants = {
  success: 'text-success bg-success/10',
  warning: 'text-warning bg-warning/10',
  danger:  'text-danger  bg-danger/10',
  info:    'text-info    bg-info/10',
  accent:  'text-accent  bg-accent/10',
  muted:   'text-muted   bg-white/5',
  default: 'text-white   bg-white/8',
}

const dotColors = {
  success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger',
  info: 'bg-info', accent: 'bg-accent', muted: 'bg-muted', default: 'bg-dim',
}

export function Badge({ children, variant = 'default', size = 'sm', dot = false }) {
  const sz = size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5'
  return (
    <span className={`inline-flex items-center gap-1 rounded font-medium ${sz} ${variants[variant] || variants.default}`}>
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColors[variant] || 'bg-dim'}`} />
      )}
      {children}
    </span>
  )
}
