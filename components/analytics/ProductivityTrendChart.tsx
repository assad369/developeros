'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { subDays, eachDayOfInterval, format } from 'date-fns'

interface Props {
  data: { _id: string; count: number }[]
}

export function ProductivityTrendChart({ data }: Props) {
  const range = eachDayOfInterval({ start: subDays(new Date(), 29), end: new Date() })
  const chartData = range.map((day) => {
    const key = format(day, 'yyyy-MM-dd')
    const found = data.find((d) => d._id === key)
    return { date: format(day, 'MMM d'), tasks: found?.count ?? 0 }
  })

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} interval={6} />
        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            fontSize: '12px',
          }}
          labelStyle={{ fontWeight: 600 }}
        />
        <Line
          type="monotone"
          dataKey="tasks"
          name="Tasks completed"
          stroke="#6366f1"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#6366f1' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
