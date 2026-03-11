import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surfaceAlt border border-border rounded-lg p-3 text-sm shadow-lg">
      <p className="text-muted font-medium mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: p.color }} />
          {p.name}: <strong>{p.value != null ? `${p.value} kg` : '—'}</strong>
        </p>
      ))}
    </div>
  )
}

export function GrowthCurveChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#3A3A3A" vertical={false} />
        <XAxis dataKey="week" tick={{ fill: '#A3A3A3', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tickFormatter={(v) => `${v}kg`}
          tick={{ fill: '#A3A3A3', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          domain={[0, 3]}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 12, color: '#A3A3A3', paddingTop: 8 }}
          iconType="circle"
          iconSize={8}
        />
        <Line
          type="monotone"
          dataKey="target"
          name="Target (Ross 308)"
          stroke="#3B82F6"
          strokeWidth={2}
          strokeDasharray="6 3"
          dot={false}
          connectNulls={false}
        />
        <Line
          type="monotone"
          dataKey="actual"
          name="Actual Weight"
          stroke="#F97316"
          strokeWidth={2.5}
          dot={{ fill: '#F97316', r: 4, strokeWidth: 0 }}
          activeDot={{ r: 6, fill: '#F97316' }}
          connectNulls={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
