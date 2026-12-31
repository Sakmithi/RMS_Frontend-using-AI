import React from 'react'
import { money } from '../utils.js'

export default function BarChart({ data, color = 'var(--navy)' }) {
  if (!data.length) return <div className="empty">No data for the selected period.</div>
  const max = Math.max(...data.map((d) => d.value), 1)

  return (
    <div>
      <div className="chart-bars">
        {data.map((d) => (
          <div className="chart-col" key={d.label} title={`${d.label}: ${money(d.value)}`}>
            <span className="chart-value">{d.value ? money(d.value) : ''}</span>
            <div className="chart-bar" style={{ height: `${Math.max((d.value / max) * 170, 2)}px`, background: color }} />
            <span className="chart-label">{d.label}</span>
          </div>
        ))}
      </div>
      <div className="chart-legend">
        <span><i className="legend-dot" style={{ background: color }} /> Daily sales</span>
      </div>
    </div>
  )
}
