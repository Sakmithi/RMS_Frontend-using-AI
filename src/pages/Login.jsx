import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/useApp.js'
import { useToast } from '../components/Toast.jsx'

const demos = [
  { role: 'Waiter', username: 'waiter' },
  { role: 'Kitchen', username: 'kitchen' },
  { role: 'Manager', username: 'manager' },
]

export default function Login() {
  const { currentUser, login } = useApp()
  const { push } = useToast()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (currentUser) navigate('/', { replace: true })
  }, [currentUser, navigate])

  const submit = (e) => {
    e.preventDefault()
    setError('')
    const result = login(username, password)
    if (!result.ok) {
      setError(result.message)
      push(result.message, 'error')
      return
    }
    push('Welcome back!', 'success')
    navigate('/', { replace: true })
  }

  const fillDemo = (demo) => {
    setUsername(demo.username)
    setPassword('1234')
    setError('')
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="card login-card">
          <div className="login-brand">
            <div className="brand-logo">R</div>
            <h1>Restaurant Management System</h1>
            <p>Sign in to continue</p>
          </div>

          <form onSubmit={submit}>
            <div className="form-row">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                className="input"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="form-row">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                className="input"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
            <button className="btn btn-block" type="submit">Sign In</button>
          </form>

          <div className="demo-hint">
            <strong>Demo accounts</strong> · password <code>1234</code>
            <div className="demo-chips">
              {demos.map((d) => (
                <button key={d.username} className="demo-chip" onClick={() => fillDemo(d)}>
                  {d.role}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
