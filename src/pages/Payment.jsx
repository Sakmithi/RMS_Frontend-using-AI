import React, { useState } from 'react'
import { useApp } from '../context/useApp.js'
import { useToast } from '../components/Toast.jsx'
import Modal from '../components/Modal.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { formatDateTime, money } from '../utils.js'

const methods = [
  { key: 'Cash', icon: '💵' },
  { key: 'Card', icon: '💳' },
  { key: 'QR', icon: '📱' },
]

export default function Payment() {
  const { orders, orderItems, tables, processPayment } = useApp()
  const { push } = useToast()

  const unpaid = orders.filter((o) => o.status !== 'Paid').sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
  const [selectedId, setSelectedId] = useState(null)
  const [method, setMethod] = useState('Cash')
  const [cash, setCash] = useState('')
  const [receipt, setReceipt] = useState(null)

  const order = orders.find((o) => o.id === selectedId)
  const lines = orderItems.filter((i) => i.orderId === order?.id)
  const tableNumber = (id) => tables.find((t) => t.id === id)?.number || '—'
  const cashValue = Number(cash) || 0
  const change = method === 'Cash' ? cashValue - (order?.totalAmount || 0) : 0

  const selectOrder = (id) => {
    setSelectedId(id)
    setMethod('Cash')
    setCash('')
  }

  const pay = () => {
    if (!order) {
      push('Select an order first.', 'error')
      return
    }
    const result = processPayment({ orderId: order.id, method, cash: cashValue })
    if (!result.ok) {
      push(result.message, 'error')
      return
    }
    setReceipt({ ...result.payment, order, lines })
    push(`Payment of ${money(result.payment.amount)} recorded.`, 'success')
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Payment</h2>
          <p>Collect payment, calculate change and free the table</p>
        </div>
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-title">Unpaid Orders ({unpaid.length})</div>
          {unpaid.map((o) => (
            <div
              key={o.id}
              className="cart-item"
              style={{
                cursor: 'pointer',
                padding: 12,
                borderRadius: 8,
                border: selectedId === o.id ? '2px solid var(--navy)' : '2px solid transparent',
              }}
              onClick={() => selectOrder(o.id)}
            >
              <div style={{ flex: 1 }}>
                <div className="cart-item-name">Order #{o.id}</div>
                <div className="cart-item-sub">Table {tableNumber(o.tableId)} · {formatDateTime(o.orderDate)}</div>
              </div>
              <StatusBadge status={o.status} />
              <strong>{money(o.totalAmount)}</strong>
            </div>
          ))}
          {!unpaid.length && <div className="empty">All orders have been paid.</div>}
        </div>

        <div className="card sticky-card">
          <div className="card-title">Payment Details</div>
          {!order ? (
            <div className="empty">Select an unpaid order to continue.</div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <strong>Order #{order.id}</strong>
                <StatusBadge status={order.status} />
              </div>
              <ul className="order-lines">
                {lines.map((l) => (
                  <li key={l.id}><span>{l.quantity} × {l.itemName}</span><span>{money(l.quantity * l.unitPrice)}</span></li>
                ))}
              </ul>

              <div className="pay-summary">
                <div className="menu-meta">Total to pay</div>
                <div className="pay-total">{money(order.totalAmount)}</div>
              </div>

              <div className="form-row"><label>Payment Method</label></div>
              <div className="method-grid">
                {methods.map((m) => (
                  <div key={m.key} className={`method-tile ${method === m.key ? 'selected' : ''}`} onClick={() => setMethod(m.key)}>
                    <div className="method-icon">{m.icon}</div>
                    <div className="method-name">{m.key}</div>
                  </div>
                ))}
              </div>

              {method === 'Cash' && (
                <div className="form-row">
                  <label>Cash Received ($)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    step="0.01"
                    value={cash}
                    onChange={(e) => setCash(e.target.value)}
                    placeholder="0.00"
                  />
                  <div className={`change-box ${change < 0 ? 'negative' : ''}`}>
                    Change: {money(Math.max(change, 0))}
                    {change < 0 && ' · Not enough cash'}
                  </div>
                </div>
              )}

              <button
                className="btn btn-block btn-success"
                onClick={pay}
                disabled={method === 'Cash' && change < 0}
              >
                ✓ Confirm Payment
              </button>
            </>
          )}
        </div>
      </div>

      {receipt && (
        <Modal
          title="Receipt"
          onClose={() => setReceipt(null)}
          width={400}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => window.print()}>🖨 Print</button>
              <button className="btn" onClick={() => setReceipt(null)}>Done</button>
            </>
          }
        >
          <div className="receipt">
            <div className="receipt-logo">🍽️</div>
            <h3>Restaurant Management System</h3>
            <p>Order #{receipt.order.id} · Table {tableNumber(receipt.order.tableId)}</p>
            <p>{formatDateTime(receipt.paymentDate)}</p>
            <div className="receipt-divider" />
            {receipt.lines.map((l) => (
              <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{l.quantity} × {l.itemName}</span>
                <span>{money(l.quantity * l.unitPrice)}</span>
              </div>
            ))}
            <div className="receipt-divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
              <strong>Total</strong><strong>{money(receipt.amount)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              <span>Method</span><strong>{receipt.method}</strong>
            </div>
            {receipt.method === 'Cash' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <span>Cash</span><span>{money(receipt.cash)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <span>Change</span><span>{money(receipt.change)}</span>
                </div>
              </>
            )}
            <div className="receipt-divider" />
            <p>Thank you for dining with us!</p>
          </div>
        </Modal>
      )}
    </>
  )
}
