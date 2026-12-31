import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/useApp.js'
import { useToast } from '../components/Toast.jsx'
import { money } from '../utils.js'

export default function TakeOrder() {
  const { menuItems, categories, tables, customers, currentUser, createOrder } = useApp()
  const { push } = useToast()
  const navigate = useNavigate()

  const [cart, setCart] = useState([])
  const [tableId, setTableId] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')

  const freeTables = tables.filter((t) => t.status === 'Free')
  const visibleItems = useMemo(
    () =>
      menuItems.filter(
        (m) =>
          m.available &&
          (category === 'all' || m.categoryId === Number(category)) &&
          m.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [menuItems, category, search],
  )

  const total = cart.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)

  const addToCart = (item) => {
    setCart((lines) => {
      const existing = lines.find((l) => l.menuItemId === item.id)
      if (existing) {
        return lines.map((l) => (l.menuItemId === item.id ? { ...l, quantity: l.quantity + 1 } : l))
      }
      return [...lines, { menuItemId: item.id, itemName: item.name, unitPrice: item.price, quantity: 1, emoji: item.emoji }]
    })
  }

  const changeQty = (id, delta) => {
    setCart((lines) =>
      lines
        .map((l) => (l.menuItemId === id ? { ...l, quantity: l.quantity + delta } : l))
        .filter((l) => l.quantity > 0),
    )
  }

  const submit = () => {
    if (!tableId) {
      push('Please select a free table.', 'error')
      return
    }
    const result = createOrder({
      tableId,
      staffId: currentUser.id,
      customerId: customerId || null,
      lines: cart.map(({ menuItemId, itemName, unitPrice, quantity }) => ({ menuItemId, itemName, unitPrice, quantity })),
    })
    if (!result.ok) {
      push(result.message, 'error')
      return
    }
    push(`Order #${result.order.id} sent to the kitchen.`, 'success')
    navigate('/')
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Take Order</h2>
          <p>Choose a table, add items, then send the order to the kitchen</p>
        </div>
      </div>

      <div className="order-layout">
        <div className="card">
          <div className="filter-bar">
            <div className="chip-tabs">
              <button className={`chip ${category === 'all' ? 'active' : ''}`} onClick={() => setCategory('all')}>All</button>
              {categories.map((c) => (
                <button key={c.id} className={`chip ${category === String(c.id) ? 'active' : ''}`} onClick={() => setCategory(String(c.id))}>
                  {c.name}
                </button>
              ))}
            </div>
            <input className="input" style={{ marginLeft: 'auto' }} placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          <div className="item-grid">
            {visibleItems.map((item) => (
              <button className="item-tile" key={item.id} onClick={() => addToCart(item)}>
                <div className="menu-emoji">{item.emoji}</div>
                <div className="item-tile-name">{item.name}</div>
                <div className="item-tile-price">{money(item.price)}</div>
              </button>
            ))}
          </div>
          {!visibleItems.length && <div className="empty">No available items match your filters.</div>}
        </div>

        <div className="card sticky-card">
          <div className="card-title">Current Order</div>

          <div className="form-row">
            <label>Table</label>
            <select className="select" value={tableId} onChange={(e) => setTableId(e.target.value)}>
              <option value="">— Select a free table —</option>
              {freeTables.map((t) => (
                <option key={t.id} value={t.id}>{t.number} · {t.seats} seats</option>
              ))}
            </select>
            {!freeTables.length && <small style={{ color: 'var(--danger)' }}>No free tables available.</small>}
          </div>

          <div className="form-row">
            <label>Customer (optional)</label>
            <select className="select" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">— Walk-in customer —</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8 }}>
            {cart.map((line) => (
              <div className="cart-item" key={line.menuItemId}>
                <span style={{ fontSize: 22 }}>{line.emoji}</span>
                <div className="cart-item-info">
                  <div className="cart-item-name">{line.itemName}</div>
                  <div className="cart-item-sub">{money(line.unitPrice)} each</div>
                </div>
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => changeQty(line.menuItemId, -1)}>−</button>
                  <strong>{line.quantity}</strong>
                  <button className="qty-btn" onClick={() => changeQty(line.menuItemId, 1)}>＋</button>
                </div>
                <strong style={{ width: 60, textAlign: 'right' }}>{money(line.unitPrice * line.quantity)}</strong>
              </div>
            ))}
            {!cart.length && <div className="empty" style={{ padding: '18px 0' }}>No items added yet.</div>}
          </div>

          <div className="cart-total">
            <span>Total</span>
            <span style={{ color: 'var(--navy)' }}>{money(total)}</span>
          </div>
          <button className="btn btn-block btn-success" onClick={submit} disabled={!cart.length}>Send to Kitchen</button>
        </div>
      </div>
    </>
  )
}
