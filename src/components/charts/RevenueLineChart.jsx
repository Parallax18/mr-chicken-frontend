import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'
import { formatNaira } from '../../utils/formatters'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surfaceAlt border border-border rounded-lg p-3 text-sm shadow-lg">
      <p className="text-muted mb-1">{label}</p>
      <p className="text-accent font-bold">{formatNaira(payload[0]?.value)}</p>
    </div>
  )
}

export function RevenueLineChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <defs>
          <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#F97316" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#3A3A3A" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: '#A3A3A3', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`}
          tick={{ fill: '#A3A3A3', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke="#F97316"
          strokeWidth={2}
          fill="url(#revenueGrad)"
          dot={false}
          activeDot={{ r: 5, fill: '#F97316', strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
