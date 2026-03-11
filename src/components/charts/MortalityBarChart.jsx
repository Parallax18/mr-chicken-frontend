import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surfaceAlt border border-border rounded-lg p-3 text-sm shadow-lg">
      <p className="text-muted mb-1">{label}</p>
      <p className="text-danger font-bold">{payload[0]?.value} birds</p>
    </div>
  )
}

export function MortalityBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#3A3A3A" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: '#A3A3A3', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#A3A3A3', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="count" name="Mortality" radius={[4, 4, 0, 0]}>
          {data?.map((_, i) => <Cell key={i} fill="#EF4444" fillOpacity={0.8} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
