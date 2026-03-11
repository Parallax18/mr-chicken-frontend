import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export function StatBlock({ label, value, sub, delta, deltaLabel, size = 'md' }) {
  const deltaSign = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'

  const valueSize = size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-xl' : 'text-2xl'

  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-muted">{label}</p>
      <p className={`font-semibold text-white ${valueSize} leading-tight tracking-tight`}>
        {value}
      </p>
      {(sub || delta !== undefined) && (
        <div className="flex items-center gap-1.5 mt-0.5">
          {delta !== undefined && (
            <span className={`flex items-center gap-0.5 text-xs font-medium ${
              deltaSign === 'up' ? 'text-success' : deltaSign === 'down' ? 'text-danger' : 'text-muted'
            }`}>
              {deltaSign === 'up' ? <TrendingUp size={10} /> : deltaSign === 'down' ? <TrendingDown size={10} /> : <Minus size={10} />}
              {Math.abs(delta)}%
            </span>
          )}
          {sub && <span className="text-xs text-muted">{sub}</span>}
          {deltaLabel && <span className="text-xs text-muted">{deltaLabel}</span>}
        </div>
      )}
    </div>
  )
}
