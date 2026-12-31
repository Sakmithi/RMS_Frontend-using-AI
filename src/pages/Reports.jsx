import React, { useMemo, useState } from 'react'
import { useApp } from '../context/useApp.js'
import BarChart from '../components/BarChart.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { dateKey, downloadCSV, formatDateTime, money } from '../utils.js'

function localKey(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

function shift(key, days) {
  const [y, m, d] = key.split('-').map(Number)
  return localKey(new Date(y, m - 1, d + days))
}

function pretty(key) {
  const [y, m, d] = key.split('-')
  return `${m}/${d}`
}

export default function Reports() {
  const { orders, orderItems, payments, tables } = useApp()
  const today = localKey(new Date())
  const [range, setRange] = useState({ start: shift(today, -6), end: today })
  const [applied, setApplied] = useState(range)

  const data = useMemo(() => {
    const inRange = payments.filter((p) => {
      const k = dateKey(p.paymentDate)
      return k >= applied.start && k <= applied.end
    })
    const orderIds = new Set(inRange.map((p) => p.orderId))
    const paidOrders = orders.filter((o) => orderIds.has(o.id))

    const daily = []
    let cursor = applied.start
    let guard = 0
    while (cursor <= applied.end && guard < 366) {
      daily.push({
        label: pretty(cursor),
        value: inRange.filter((p) => dateKey(p.paymentDate) === cursor).reduce((s, p) => s + p.amount, 0),
      })
      cursor = shift(cursor, 1)
      guard++
    }

    const methods = ['Cash', 'Card', 'QR'].map((m) => ({
      method: m,
      total: inRange.filter((p) => p.method === m).reduce((s, p) => s + p.amount, 0),
      count: inRange.filter((p) => p.method === m).length,
    }))

    const sellers = new Map()
    orderItems.filter((i) => orderIds.has(i.orderId)).forEach((i) => {
      const entry = sellers.get(i.itemName) || { name: i.itemName, qty: 0, revenue: 0 }
      entry.qty += i.quantity
      entry.revenue += i.quantity * i.unitPrice
      sellers.set(i.itemName, entry)
    })
    const best = [...sellers.values()].sort((a, b) => b.qty - a.qty)

    const total = inRange.reduce((s, p) => s + p.amount, 0)
    return {
      inRange,
      paidOrders,
      daily,
      methods,
      best,
      total,
      average: paidOrders.length ? total / paidOrders.length : 0,
      orderRows: paidOrders.map((o) => {
        const payment = inRange.find((p) => p.orderId === o.id)
        return {
          'Order ID': o.id,
          'Order Date': formatDateTime(o.orderDate),
          'Table ID': tables.find((t) => t.id === o.tableId)?.number || o.tableId,
          Status: o.status,
          Method: payment?.method || '',
          Total: o.totalAmount.toFixed(2),
        }
      }),
    }
  }, [applied, orders, orderItems, payments, tables])

  const tableNumber = (id) => tables.find((t) => t.id === id)?.number || '—'

  const exportCSV = () => downloadCSV(`sales-report-${applied.start}-to-${applied.end}.csv`, data.orderRows)

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Sales & Reports</h2>
          <p>Choose a date range, generate the report, then export or print</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => window.print()}>🖨 Print / PDF</button>
          <button className="btn" onClick={exportCSV}>⬇ Export CSV</button>
        </div>
      </div>

      <div className="card filter-bar" style={{ marginBottom: 18 }}>
        <label style={{ fontWeight: 'bold' }}>From</label>
        <input className="input" type="date" value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} />
        <label style={{ fontWeight: 'bold' }}>To</label>
        <input className="input" type="date" value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} />
        <button className="btn" onClick={() => setApplied(range)}>Generate Report</button>
        <span style={{ marginLeft: 'auto', color: 'var(--muted)' }}>
          {applied.start} → {applied.end}
        </span>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <div className="card stat-card">
          <div className="stat-icon" style={{ color: 'var(--navy)' }}>💰</div>
          <div><div className="stat-label">Total Sales</div><div className="stat-value">{money(data.total)}</div></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">🧾</div>
          <div><div className="stat-label">Orders Paid</div><div className="stat-value">{data.paidOrders.length}</div></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">📊</div>
          <div><div className="stat-label">Average Order</div><div className="stat-value">{money(data.average)}</div></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon">🏆</div>
          <div>
            <div className="stat-label">Best Seller</div>
            <div className="stat-value" style={{ fontSize: 18 }}>{data.best[0]?.name || '—'}</div>
            <div className="stat-hint">{data.best[0]?.qty || 0} sold</div>
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-title">Sales by Day</div>
          <BarChart data={data.daily} />
        </div>
        <div className="card">
          <div className="card-title">Payment Method Breakdown</div>
          {data.methods.map((m) => {
            const pct = data.total ? Math.round((m.total / data.total) * 100) : 0
            return (
              <div key={m.method} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span><strong>{m.method}</strong> <span className="menu-meta">({m.count} payments)</span></span>
                  <strong>{money(m.total)} · {pct}%</strong>
                </div>
                <div style={{ height: 12, background: 'var(--bg)', borderRadius: 6, overflow: 'hidden', marginTop: 6 }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: m.method === 'Cash' ? 'var(--navy)' : m.method === 'Card' ? 'var(--preparing)' : 'var(--ready)' }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Orders in Period</div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Order</th><th>Table</th><th>Date</th><th>Status</th><th className="num">Total</th></tr></thead>
              <tbody>
                {data.paidOrders.map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{tableNumber(o.tableId)}</td>
                    <td>{formatDateTime(o.orderDate)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="num">{money(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.paidOrders.length && <div className="empty">No paid orders in this period.</div>}
          </div>
        </div>

        <div className="card">
          <div className="card-title">Best-Selling Items</div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>#</th><th>Item</th><th className="num">Qty Sold</th><th className="num">Revenue</th></tr></thead>
              <tbody>
                {data.best.map((b, idx) => (
                  <tr key={b.name}>
                    <td>{idx + 1}</td>
                    <td>{b.name}</td>
                    <td className="num">{b.qty}</td>
                    <td className="num">{money(b.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.best.length && <div className="empty">No sales in this period.</div>}
          </div>
        </div>
      </div>
    </>
  )
}
