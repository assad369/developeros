'use client'

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface Props {
  data: { name: string; rating: number; hours: number }[]
}

export function SkillGrowthChart({ data }: Props) {
  const chartData = data.slice(0, 8).map((s) => ({ subject: s.name, rating: s.rating }))

  if (chartData.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center text-sm text-muted-foreground">
        No skills tracked yet
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <RadarChart cx="50%" cy="50%" outerRadius={80} data={chartData}>
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
        <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fontSize: 9 }} tickCount={4} />
        <Radar name="Skill rating" dataKey="rating" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            fontSize: '12px',
          }}
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}
