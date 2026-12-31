import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useApp } from './context/useApp.js'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Menu from './pages/Menu.jsx'
import TakeOrder from './pages/TakeOrder.jsx'
import Tables from './pages/Tables.jsx'
import Kitchen from './pages/Kitchen.jsx'
import Payment from './pages/Payment.jsx'
import Reports from './pages/Reports.jsx'

function RoleGuard({ roles, children }) {
  const { currentUser } = useApp()
  return roles.includes(currentUser?.role) ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/take-order" element={<RoleGuard roles={['Waiter', 'Manager']}><TakeOrder /></RoleGuard>} />
            <Route path="/tables" element={<RoleGuard roles={['Waiter', 'Manager']}><Tables /></RoleGuard>} />
            <Route path="/kitchen" element={<RoleGuard roles={['Kitchen', 'Manager']}><Kitchen /></RoleGuard>} />
            <Route path="/payment" element={<RoleGuard roles={['Waiter', 'Manager']}><Payment /></RoleGuard>} />
            <Route path="/menu" element={<RoleGuard roles={['Manager']}><Menu /></RoleGuard>} />
            <Route path="/reports" element={<RoleGuard roles={['Manager']}><Reports /></RoleGuard>} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
