import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useApp } from '../context/useApp.js'

export default function ProtectedRoute() {
  const { currentUser } = useApp()
  return currentUser ? <Outlet /> : <Navigate to="/login" replace />
}
