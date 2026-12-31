import React, { useState } from 'react'
import { useApp } from '../context/useApp.js'
import { useToast } from '../components/Toast.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { formatDateTime, money } from '../utils.js'

const nextStatus = { New: 'Preparing', Preparing: 'Ready' }

export default function Kitchen() {
  const { orders, orderItems, tables, updateOrderStatus } = useApp()
  const { push } = useToast()
  const [filter, setFilter] = useState('all')

  const active = orders.filter((o) => o.status !== 'Paid')
  const visible = filter === 'all' ? active : active.filter((o) => o.status === filter)
  const sorted = [...visible].sort((a, b) => new Date(a.orderDate) - new Date(b.orderDate))
  const tableNumber = (id) => tables.find((t) => t.id === id)?.number || '—'

  const advance = (order) => {
    const status = nextStatus[order.status]
    if (!status) return
    updateOrderStatus(order.id, status)
    push(`Order #${order.id} is now ${status}.`, 'success')
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Kitchen Orders</h2>
          <p>Advance orders: New → Preparing → Ready</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="chip-tabs">
          {['all', 'New', 'Preparing', 'Ready'].map((f) => (
            <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f}
            </button>
          ))}
        </div>
        <span style={{ marginLeft: 'auto', color: 'var(--muted)' }}>{active.length} active order(s)</span>
      </div>

      <div className="grid grid-3">
        {sorted.map((order) => {
          const lines = orderItems.filter((i) => i.orderId === order.id)
          const action = nextStatus[order.status]
          return (
            <div className={`card kitchen-card ${order.status.toLowerCase()}`} key={order.id}>
              <div className="kitchen-head">
                <div>
                  <div className="order-no">Order #{order.id}</div>
                  <div className="menu-meta">Table {tableNumber(order.tableId)} · {formatDateTime(order.orderDate)}</div>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <ul className="order-lines">
                {lines.map((l) => (
                  <li key={l.id}><span>{l.quantity} × {l.itemName}</span><span>{money(l.quantity * l.unitPrice)}</span></li>
                ))}
              </ul>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 17 }}>{money(order.totalAmount)}</strong>
                {action ? (
                  <button className="btn btn-sm" onClick={() => advance(order)}>
                    {action === 'Preparing' ? '▶ Start Preparing' : '✓ Mark Ready'}
                  </button>
                ) : (
                  <span className="badge ready">Awaiting payment</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {!sorted.length && <div className="card empty">No orders in this status.</div>}
    </>
  )
}
