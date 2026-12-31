import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/useApp.js'
import StatusBadge from '../components/StatusBadge.jsx'
import { dateKey, formatDateTime, money, todayKey } from '../utils.js'

export default function Dashboard() {
  const { orders, payments, tables, currentUser } = useApp()
  const navigate = useNavigate()
  const canOrder = ['Waiter', 'Manager'].includes(currentUser?.role)

  const today = todayKey()
  const todayOrders = orders.filter((o) => dateKey(o.orderDate) === today)
  const todayPayments = payments.filter((p) => dateKey(p.paymentDate) === today)
  const todaySales = todayPayments.reduce((sum, p) => sum + p.amount, 0)
  const freeTables = tables.filter((t) => t.status === 'Free').length
  const activeOrders = orders.filter((o) => o.status !== 'Paid')

  const methodTotals = ['Cash', 'Card', 'QR'].map((method) => ({
    method,
    total: todayPayments.filter((p) => p.method === method).reduce((s, p) => s + p.amount, 0),
  }))

  const recent = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)).slice(0, 8)
  const tableNumber = (id) => tables.find((t) => t.id === id)?.number || '—'

  const stats = [
    { label: "Today's Orders", value: todayOrders.length, icon: '🧾', hint: 'orders placed today' },
    { label: "Today's Sales", value: money(todaySales), icon: '💰', hint: 'collected today' },
    { label: 'Free Tables', value: freeTables, icon: '🍽️', hint: `of ${tables.length} total` },
    { label: 'Active Orders', value: activeOrders.length, icon: '⏳', hint: 'not yet paid' },
  ]

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Today's activity at a glance</p>
        </div>
        {canOrder && <button className="btn" onClick={() => navigate('/take-order')}>＋ New Order</button>}
      </div>

      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        {stats.map((s) => (
          <div className="card stat-card" key={s.label}>
            <div className="stat-icon">{s.icon}</div>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-hint">{s.hint}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Recent Orders</div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr><th>Order</th><th>Table</th><th>Date</th><th>Status</th><th className="num">Total</th></tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td>{tableNumber(o.tableId)}</td>
                    <td>{formatDateTime(o.orderDate)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="num">{money(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom: 18 }}>
            <div className="card-title">Sales by Payment Method (Today)</div>
            {methodTotals.map((m) => {
              const pct = todaySales ? Math.round((m.total / todaySales) * 100) : 0
              return (
                <div key={m.method} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span>{m.method}</span>
                    <strong>{money(m.total)} · {pct}%</strong>
                  </div>
                  <div style={{ height: 10, background: 'var(--bg)', borderRadius: 6, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: 'var(--navy)' }} />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="card">
            <div className="card-title">Kitchen Status</div>
            <div className="grid grid-3" style={{ gap: 10 }}>
              {['New', 'Preparing', 'Ready'].map((status) => (
                <div key={status} style={{ textAlign: 'center', padding: 12, background: 'var(--bg)', borderRadius: 10 }}>
                  <div style={{ fontSize: 22, fontWeight: 'bold' }}>{activeOrders.filter((o) => o.status === status).length}</div>
                  <StatusBadge status={status} />
                </div>
              ))}
            </div>
            <button className="btn btn-outline btn-block" style={{ marginTop: 14 }} onClick={() => navigate('/kitchen')}>
              Open Kitchen Orders
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
