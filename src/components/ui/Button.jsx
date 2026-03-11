const variants = {
  primary: 'bg-accent hover:bg-accentHover text-white',
  ghost:   'bg-transparent hover:bg-white/5 text-white border border-border',
  danger:  'bg-transparent hover:bg-danger/10 text-danger border border-danger/20',
  success: 'bg-transparent hover:bg-success/10 text-success border border-success/20',
  muted:   'bg-white/5 hover:bg-white/8 text-muted border border-border',
}

const sizes = {
  xs: 'text-xs px-2.5 py-1.5 gap-1',
  sm: 'text-sm px-3 py-1.5 gap-1.5',
  md: 'text-sm px-4 py-2 gap-2',
  lg: 'text-sm px-5 py-2.5 gap-2',
}

export function Button({
  children, variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight,
  disabled = false, loading = false, onClick, type = 'button', className = '', fullWidth = false,
}) {
  const iconSize = size === 'xs' || size === 'sm' ? 13 : 14
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center font-medium rounded-md transition-colors
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${disabled || loading ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      {loading
        ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        : Icon ? <Icon size={iconSize} /> : null
      }
      {children}
      {IconRight && <IconRight size={iconSize} />}
    </button>
  )
}
