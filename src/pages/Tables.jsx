import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/useApp.js'
import { useToast } from '../components/Toast.jsx'
import Modal from '../components/Modal.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { formatDateTime, money } from '../utils.js'

export default function Tables() {
  const { tables, orders, orderItems, addTable } = useApp()
  const { push } = useToast()
  const navigate = useNavigate()
  const [selectedId, setSelectedId] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ number: '', seats: 4 })

  const selected = tables.find((t) => t.id === selectedId)
  const order = orders.find((o) => o.tableId === selectedId && o.status !== 'Paid')
  const lines = orderItems.filter((i) => i.orderId === order?.id)

  const saveTable = () => {
    if (!form.number.trim()) {
      push('Enter a table number.', 'error')
      return
    }
    const table = addTable(form)
    push(`Table ${table.number} added.`, 'success')
    setShowAdd(false)
    setForm({ number: '', seats: 4 })
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Tables</h2>
          <p>Green = Free · Orange = Occupied</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => navigate('/take-order')}>＋ New Order</button>
          <button className="btn" onClick={() => setShowAdd(true)}>＋ Add Table</button>
        </div>
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="table-grid">
            {tables.map((t) => (
              <div
                key={t.id}
                className={`table-tile ${t.status.toLowerCase()} ${selectedId === t.id ? 'selected' : ''}`}
                style={selectedId === t.id ? { boxShadow: '0 0 0 3px var(--navy)' } : undefined}
                onClick={() => setSelectedId(t.id)}
              >
                <div className="table-icon">{t.status === 'Free' ? '🟢' : '🟠'}</div>
                <div className="table-number">{t.number}</div>
                <div className="table-seats">{t.seats} seats</div>
                <div style={{ marginTop: 8 }}><StatusBadge status={t.status} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title">Table Details</div>
          {!selected ? (
            <div className="empty">Select a table to see its details.</div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div>
                  <h3 style={{ fontSize: 22, margin: 0 }}>{selected.number}</h3>
                  <div className="menu-meta">{selected.seats} seats</div>
                </div>
                <StatusBadge status={selected.status} />
              </div>
              {order ? (
                <>
                  <div className="menu-meta">Active order #{order.id} · {formatDateTime(order.orderDate)}</div>
                  <ul className="order-lines" style={{ marginTop: 12 }}>
                    {lines.map((l) => (
                      <li key={l.id}>
                        <span>{l.quantity} × {l.itemName}</span>
                        <span>{money(l.quantity * l.unitPrice)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="cart-total"><span>Total</span><strong>{money(order.totalAmount)}</strong></div>
                  <button className="btn btn-block" onClick={() => navigate('/payment')}>Go to Payment</button>
                </>
              ) : (
                <div>
                  <div className="empty" style={{ padding: '20px 0' }}>No active order on this table.</div>
                  <button className="btn btn-block btn-success" onClick={() => navigate('/take-order')}>Start an Order</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showAdd && (
        <Modal
          title="Add Table"
          onClose={() => setShowAdd(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn" onClick={saveTable}>Add Table</button>
            </>
          }
        >
          <div className="form-row">
            <label>Table Number</label>
            <input className="input" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} placeholder="e.g. T11" />
          </div>
          <div className="form-row">
            <label>Seats</label>
            <select className="select" value={form.seats} onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}>
              <option value={2}>2 seats</option>
              <option value={4}>4 seats</option>
              <option value={6}>6 seats</option>
              <option value={8}>8 seats</option>
            </select>
          </div>
        </Modal>
      )}
    </>
  )
}
