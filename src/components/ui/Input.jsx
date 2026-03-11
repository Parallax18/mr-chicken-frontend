const baseInput = `
  w-full bg-surfaceAlt border border-border rounded-md px-3 py-2 text-sm text-white
  placeholder-muted focus:outline-none focus:ring-1 focus:ring-accent/60 focus:border-accent/60
  transition-colors hover:border-dim
`

export function Input({ label, error, icon: Icon, className = '', hint, ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-xs text-muted font-medium">{label}</label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
            <Icon size={13} />
          </div>
        )}
        <input className={`${baseInput} ${Icon ? 'pl-8' : ''}`} {...props} />
      </div>
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}

export function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <label className="text-xs text-muted font-medium">{label}</label>}
      <select className={`${baseInput} appearance-none cursor-pointer`} {...props}>
        {children}
      </select>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}

export function Textarea({ label, error, className = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <label className="text-xs text-muted font-medium">{label}</label>}
      <textarea className={`${baseInput} resize-none`} rows={3} {...props} />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}
