import React from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/useApp.js'
import { useToast } from './Toast.jsx'
import { roleLabel } from '../utils.js'

const navGroups = [
  {
    label: 'Workspace',
    items: [
      { to: '/', icon: '📊', label: 'Dashboard', roles: ['Waiter', 'Kitchen', 'Manager'] },
      { to: '/take-order', icon: '🧾', label: 'Take Order', roles: ['Waiter', 'Manager'] },
      { to: '/tables', icon: '🍽️', label: 'Tables', roles: ['Waiter', 'Manager'] },
      { to: '/kitchen', icon: '👨‍🍳', label: 'Kitchen Orders', roles: ['Kitchen', 'Manager'] },
      { to: '/payment', icon: '💳', label: 'Payment', roles: ['Waiter', 'Manager'] },
    ],
  },
  {
    label: 'Administration',
    items: [
      { to: '/menu', icon: '📋', label: 'Menu Management', roles: ['Manager'] },
      { to: '/reports', icon: '📈', label: 'Sales & Reports', roles: ['Manager'] },
    ],
  },
]

const titles = {
  '/': ['Dashboard', "Today's activity at a glance"],
  '/take-order': ['Take Order', 'Build an order and send it to the kitchen'],
  '/tables': ['Tables', 'Manage table availability'],
  '/kitchen': ['Kitchen Orders', 'Track orders from New to Ready'],
  '/payment': ['Payment', 'Collect payment and generate a receipt'],
  '/menu': ['Menu Management', 'Manage categories, items, prices and availability'],
  '/reports': ['Sales & Reports', 'Analyze sales, orders and best sellers'],
}

export default function Layout() {
  const { currentUser, logout, resetDemo } = useApp()
  const { push } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [title, subtitle] = titles[location.pathname] || ['RMS', 'Restaurant Management System']

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
    push('You have been logged out.', 'info')
  }

  const handleReset = () => {
    if (!window.confirm('Reset all demo data to its original state?')) return
    resetDemo()
    navigate('/login', { replace: true })
    push('Demo data has been reset.', 'success')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">R</div>
          <div>
            <div className="brand-title">Restaurant MS</div>
            <div className="brand-sub">RUPP · Group 10</div>
          </div>
        </div>

        <nav className="nav">
          {navGroups.map((group) => {
            const items = group.items.filter((i) => i.roles.includes(currentUser.role))
            if (!items.length) return null
            return (
              <React.Fragment key={group.label}>
                <div className="nav-label">{group.label}</div>
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </React.Fragment>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar">{currentUser.name.charAt(0)}</div>
            <div>
              <div className="sidebar-user-name">{currentUser.name}</div>
              <div className="sidebar-user-role">{roleLabel(currentUser.role)}</div>
            </div>
          </div>
          <button className="btn btn-sm btn-block btn-outline" onClick={handleLogout}>Logout</button>
          <button className="btn btn-sm btn-block btn-ghost" style={{ color: '#aebfe0', marginTop: 4 }} onClick={handleReset}>
            Reset demo data
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <div className="topbar-sub">{subtitle}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 'bold' }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
            <div className="topbar-sub">Signed in as {roleLabel(currentUser.role)}</div>
          </div>
        </header>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  )
}
