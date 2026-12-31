import React, { useMemo, useState } from 'react'
import { useApp } from '../context/useApp.js'
import { useToast } from '../components/Toast.jsx'
import Modal from '../components/Modal.jsx'
import { money } from '../utils.js'

const emptyForm = { name: '', categoryId: 1, price: '', available: true, emoji: '🍽️' }

export default function Menu() {
  const { categories, menuItems, addMenuItem, updateMenuItem, deleteMenuItem, toggleAvailability } = useApp()
  const { push } = useToast()
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const filtered = useMemo(
    () =>
      menuItems.filter(
        (m) =>
          (category === 'all' || m.categoryId === Number(category)) &&
          m.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [menuItems, category, search],
  )

  const openAdd = () => {
    setEditing('new')
    setForm({ ...emptyForm, categoryId: categories[0]?.id || 1 })
  }

  const openEdit = (item) => {
    setEditing(item.id)
    setForm({
      name: item.name,
      categoryId: item.categoryId,
      price: String(item.price),
      available: item.available,
      emoji: item.emoji || '🍽️',
    })
  }

  const save = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !(Number(form.price) > 0)) {
      push('Enter a name and a valid price.', 'error')
      return
    }
    if (typeof editing === 'number') {
      updateMenuItem(editing, form)
      push('Menu item updated.', 'success')
    } else {
      addMenuItem(form)
      push('Menu item added.', 'success')
    }
    setEditing(null)
  }

  const remove = (item) => {
    if (!window.confirm(`Delete "${item.name}" from the menu?`)) return
    deleteMenuItem(item.id)
    push('Menu item deleted.', 'info')
  }

  const categoryName = (id) => categories.find((c) => c.id === id)?.name || 'Uncategorized'

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Menu Management</h2>
          <p>Manage categories, items, prices and availability</p>
        </div>
        <button className="btn" onClick={openAdd}>＋ Add Item</button>
      </div>

      <div className="menu-toolbar">
        <div className="chip-tabs">
          <button className={`chip ${category === 'all' ? 'active' : ''}`} onClick={() => setCategory('all')}>All</button>
          {categories.map((c) => (
            <button key={c.id} className={`chip ${category === String(c.id) ? 'active' : ''}`} onClick={() => setCategory(String(c.id))}>
              {c.name}
            </button>
          ))}
        </div>
        <input className="input" style={{ width: 240 }} placeholder="Search items…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-3">
        {filtered.map((m) => (
          <div className="card menu-card" key={m.id}>
            <div className="menu-emoji">{m.emoji}</div>
            <div className="menu-info">
              <div className="menu-name">{m.name}</div>
              <div className="menu-meta">{categoryName(m.categoryId)}</div>
              <div className="menu-price">{money(m.price)}</div>
            </div>
            <div className="menu-actions">
              <span className={`badge ${m.available ? 'yes' : 'no'}`}>{m.available ? 'Available' : 'Hidden'}</span>
              <button className="btn btn-sm btn-outline" onClick={() => openEdit(m)}>Edit</button>
              <button className="btn btn-sm btn-outline" onClick={() => toggleAvailability(m.id)}>
                {m.available ? 'Hide' : 'Show'}
              </button>
              <button className="btn btn-sm btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => remove(m)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
      {!filtered.length && <div className="card empty">No menu items match your filters.</div>}

      {editing !== null && (
        <Modal
          title={editing === 'new' ? 'Add Menu Item' : 'Edit Menu Item'}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn" onClick={save}>Save Item</button>
            </>
          }
        >
          <form onSubmit={save}>
            <div className="form-row">
              <label>Item Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Fried Rice" />
            </div>
            <div className="form-grid">
              <div className="form-row">
                <label>Category</label>
                <select className="select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-row">
                <label>Price ($)</label>
                <input className="input" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
              </div>
            </div>
            <div className="form-grid">
              <div className="form-row">
                <label>Emoji</label>
                <input className="input" value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} maxLength={4} />
              </div>
              <div className="form-row">
                <label>Availability</label>
                <select className="select" value={form.available ? 'yes' : 'no'} onChange={(e) => setForm({ ...form, available: e.target.value === 'yes' })}>
                  <option value="yes">Available</option>
                  <option value="no">Hidden</option>
                </select>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
