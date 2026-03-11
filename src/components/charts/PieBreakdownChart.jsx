import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { formatNaira } from '../../utils/formatters'

const COLORS = ['#F97316', '#3B82F6', '#22C55E', '#EAB308', '#EF4444', '#8B5CF6']

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surfaceAlt border border-border rounded-lg p-3 text-sm shadow-lg">
      <p className="text-white font-medium">{payload[0]?.name}</p>
      <p className="text-accent font-bold">{formatNaira(payload[0]?.value)}</p>
    </div>
  )
}

export function PieBreakdownChart({ data, height = 220 }) {
  if (!data?.length) return (
    <div className="flex items-center justify-center h-40 text-muted text-sm">No data</div>
  )
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 12, color: '#A3A3A3', paddingTop: 4 }}
          iconType="circle"
          iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
