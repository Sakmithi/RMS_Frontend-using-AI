import React, { useEffect, useMemo, useReducer } from 'react'
import { generateSeed } from '../data/seed.js'
import { AppContext } from './appContext.js'

const STORAGE_KEY = 'rms-state-v2'

function init() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.menuItems)) return parsed
    }
  } catch {
    // fall through to fresh seed
  }
  return generateSeed()
}

const nextId = (list) => list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
const round2 = (n) => Math.round(n * 100) / 100

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, currentUser: action.user }

    case 'ADD_MENU_ITEM':
      return { ...state, menuItems: [...state.menuItems, action.item] }

    case 'UPDATE_MENU_ITEM':
      return {
        ...state,
        menuItems: state.menuItems.map((m) => (m.id === action.id ? { ...m, ...action.data } : m)),
      }

    case 'DELETE_MENU_ITEM':
      return { ...state, menuItems: state.menuItems.filter((m) => m.id !== action.id) }

    case 'ADD_TABLE':
      return { ...state, tables: [...state.tables, action.table] }

    case 'CREATE_ORDER':
      return {
        ...state,
        orders: [...state.orders, action.order],
        orderItems: [...state.orderItems, ...action.items],
        tables: state.tables.map((t) => (t.id === action.order.tableId ? { ...t, status: 'Occupied' } : t)),
      }

    case 'UPDATE_ORDER_STATUS':
      return {
        ...state,
        orders: state.orders.map((o) => (o.id === action.id ? { ...o, status: action.status } : o)),
      }

    case 'PAY_ORDER':
      return {
        ...state,
        payments: [...state.payments, action.payment],
        orders: state.orders.map((o) => (o.id === action.orderId ? { ...o, status: 'Paid' } : o)),
        tables: state.tables.map((t) => (t.id === action.tableId ? { ...t, status: 'Free' } : t)),
      }

    case 'RESET':
      return generateSeed()

    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage full or unavailable — app still works in memory
    }
  }, [state])

  const actions = useMemo(() => {
    const login = (username, password) => {
      const user = state.staff.find(
        (s) => s.username === String(username).trim().toLowerCase() && s.password === password,
      )
      if (!user) return { ok: false, message: 'Invalid username or password.' }
      dispatch({ type: 'LOGIN', user })
      return { ok: true }
    }

    const logout = () => dispatch({ type: 'LOGIN', user: null })

    const addMenuItem = (data) => {
      const item = {
        id: nextId(state.menuItems),
        name: data.name.trim(),
        categoryId: Number(data.categoryId),
        price: round2(Number(data.price)),
        available: data.available !== false,
        emoji: data.emoji || '🍽️',
      }
      dispatch({ type: 'ADD_MENU_ITEM', item })
      return item
    }

    const updateMenuItem = (id, data) =>
      dispatch({
        type: 'UPDATE_MENU_ITEM',
        id,
        data: {
          name: data.name.trim(),
          categoryId: Number(data.categoryId),
          price: round2(Number(data.price)),
          available: data.available !== false,
          ...(data.emoji ? { emoji: data.emoji } : {}),
        },
      })

    const deleteMenuItem = (id) => dispatch({ type: 'DELETE_MENU_ITEM', id })

    const toggleAvailability = (id) => {
      const item = state.menuItems.find((m) => m.id === id)
      if (item) dispatch({ type: 'UPDATE_MENU_ITEM', id, data: { available: !item.available } })
    }

    const addTable = (data) => {
      const table = {
        id: nextId(state.tables),
        number: String(data.number).trim().toUpperCase(),
        seats: Number(data.seats) || 4,
        status: 'Free',
      }
      dispatch({ type: 'ADD_TABLE', table })
      return table
    }

    const createOrder = ({ tableId, staffId, customerId, lines }) => {
      const table = state.tables.find((t) => t.id === Number(tableId))
      if (!table || table.status !== 'Free') return { ok: false, message: 'Please choose a free table.' }
      if (!lines.length) return { ok: false, message: 'Add at least one item to the order.' }

      const id = nextId(state.orders)
      let itemId = nextId(state.orderItems)
      let total = 0
      const items = lines.map((line, idx) => {
        const menuItem = state.menuItems.find((m) => m.id === line.menuItemId)
        const unitPrice = menuItem ? menuItem.price : line.unitPrice
        total += unitPrice * line.quantity
        return {
          id: itemId++,
          orderId: id,
          menuItemId: line.menuItemId,
          itemName: line.itemName || menuItem?.name || 'Item',
          quantity: line.quantity,
          unitPrice: round2(unitPrice),
          lineNo: idx + 1,
        }
      })

      const order = {
        id,
        customerId: customerId || null,
        tableId: Number(tableId),
        staffId: staffId || null,
        orderDate: new Date().toISOString(),
        status: 'New',
        totalAmount: round2(total),
      }
      dispatch({ type: 'CREATE_ORDER', order, items })
      return { ok: true, order }
    }

    const updateOrderStatus = (id, status) => dispatch({ type: 'UPDATE_ORDER_STATUS', id, status })

    const processPayment = ({ orderId, method, cash }) => {
      const order = state.orders.find((o) => o.id === Number(orderId))
      if (!order) return { ok: false, message: 'Order not found.' }
      if (order.status === 'Paid') return { ok: false, message: 'This order has already been paid.' }
      const paidAmount = round2(Number(cash))
      if (method === 'Cash' && paidAmount < order.totalAmount) {
        return { ok: false, message: 'Not enough cash. Change cannot be negative.' }
      }
      const payment = {
        id: nextId(state.payments),
        orderId: order.id,
        method,
        amount: order.totalAmount,
        cash: method === 'Cash' ? paidAmount : order.totalAmount,
        change: method === 'Cash' ? round2(paidAmount - order.totalAmount) : 0,
        paymentDate: new Date().toISOString(),
      }
      dispatch({ type: 'PAY_ORDER', payment, orderId: order.id, tableId: order.tableId })
      return { ok: true, payment, order }
    }

    const resetDemo = () => dispatch({ type: 'RESET' })

    return {
      login,
      logout,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      toggleAvailability,
      addTable,
      createOrder,
      updateOrderStatus,
      processPayment,
      resetDemo,
    }
  }, [state])

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
