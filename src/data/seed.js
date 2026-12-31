// Demo data for the Restaurant Management System.
// Mirrors the 8 entities from the Phase 2 ERD and the test cases from the report.

const today = new Date()

function at(daysAgo, hour, minute) {
  const d = new Date(today)
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

const round2 = (n) => Math.round(n * 100) / 100

export function generateSeed() {
  const categories = [
    { id: 1, name: 'Rice Dishes' },
    { id: 2, name: 'Noodles' },
    { id: 3, name: 'Drinks' },
    { id: 4, name: 'Desserts' },
    { id: 5, name: 'Starters' },
  ]

  const menuItems = [
    { id: 1, name: 'Fried Rice', categoryId: 1, price: 3.0, available: true, emoji: '🍚' },
    { id: 2, name: 'Chicken Rice', categoryId: 1, price: 4.5, available: true, emoji: '🍗' },
    { id: 3, name: 'Beef Fried Rice', categoryId: 1, price: 4.0, available: true, emoji: '🥩' },
    { id: 4, name: 'Seafood Fried Rice', categoryId: 1, price: 5.0, available: true, emoji: '🦐' },
    { id: 5, name: 'Pad Thai', categoryId: 2, price: 4.0, available: true, emoji: '🍜' },
    { id: 6, name: 'Beef Noodle Soup', categoryId: 2, price: 4.5, available: true, emoji: '🍲' },
    { id: 7, name: 'Iced Tea', categoryId: 3, price: 2.5, available: true, emoji: '🧋' },
    { id: 8, name: 'Coca-Cola', categoryId: 3, price: 2.0, available: true, emoji: '🥤' },
    { id: 9, name: 'Fresh Orange Juice', categoryId: 3, price: 3.0, available: true, emoji: '🍊' },
    { id: 10, name: 'Coffee', categoryId: 3, price: 2.5, available: true, emoji: '☕' },
    { id: 11, name: 'Spring Rolls', categoryId: 5, price: 3.5, available: true, emoji: '🥟' },
    { id: 12, name: 'Chicken Wings', categoryId: 5, price: 4.0, available: true, emoji: '🍖' },
    { id: 13, name: 'Ice Cream', categoryId: 4, price: 2.5, available: true, emoji: '🍦' },
    { id: 14, name: 'Fruit Cake', categoryId: 4, price: 3.5, available: false, emoji: '🍰' },
  ]

  const customers = [
    { id: 1, name: 'Dara', phone: '012 111 222' },
    { id: 2, name: 'Sophea', phone: '015 333 444' },
    { id: 3, name: 'Rith', phone: '077 555 666' },
  ]

  const tables = [
    { id: 1, number: 'T1', seats: 2, status: 'Free' },
    { id: 2, number: 'T2', seats: 2, status: 'Occupied' },
    { id: 3, number: 'T3', seats: 4, status: 'Free' },
    { id: 4, number: 'T4', seats: 4, status: 'Free' },
    { id: 5, number: 'T5', seats: 4, status: 'Occupied' },
    { id: 6, number: 'T6', seats: 6, status: 'Free' },
    { id: 7, number: 'T7', seats: 6, status: 'Free' },
    { id: 8, number: 'T8', seats: 2, status: 'Occupied' },
    { id: 9, number: 'T9', seats: 4, status: 'Free' },
    { id: 10, number: 'T10', seats: 4, status: 'Free' },
  ]

  const staff = [
    {
      id: 1,
      username: "waiter",
      password: "1234",
      role: "Waiter",
      name: "Sout Vatana",
    },
    {
      id: 2,
      username: "kitchen",
      password: "1234",
      role: "Kitchen",
      name: "Sok Soulyka",
    },
    {
      id: 3,
      username: "manager",
      password: "1234",
      role: "Manager",
      name: "Sot Sakmithi",
    },
  ];

  const orders = []
  const orderItems = []
  const payments = []

  // Active orders that occupy tables T2, T5 and T8.
  const active = [
    { id: 1001, tableId: 2, staffId: 1, customerId: 1, status: 'Preparing', date: at(0, 12, 15), lines: [[1, 2], [7, 1]] }, // $8.50 test case
    { id: 1002, tableId: 5, staffId: 1, customerId: 2, status: 'New', date: at(0, 12, 40), lines: [[5, 1], [8, 2]] },
    { id: 1003, tableId: 8, staffId: 1, customerId: 3, status: 'Ready', date: at(0, 13, 5), lines: [[2, 2], [10, 1]] },
  ]

  active.forEach((o) => {
    let total = 0
    o.lines.forEach(([itemId, qty], idx) => {
      const item = menuItems.find((m) => m.id === itemId)
      const unit = item.price
      total += unit * qty
      orderItems.push({
        id: orderItems.length + 1,
        orderId: o.id,
        menuItemId: itemId,
        itemName: item.name,
        quantity: qty,
        unitPrice: unit,
        lineNo: idx + 1,
      })
    })
    orders.push({
      id: o.id,
      customerId: o.customerId,
      tableId: o.tableId,
      staffId: o.staffId,
      orderDate: o.date,
      status: o.status,
      totalAmount: round2(total),
    })
  })

  // Paid history for the last 7 days so reports and charts have data.
  const methods = ['Cash', 'Card', 'QR']
  const combos = [
    [[1, 2], [7, 1]],
    [[2, 1], [8, 1], [11, 1]],
    [[5, 1], [9, 2]],
    [[3, 2], [10, 2]],
    [[6, 1], [12, 1]],
    [[1, 1], [4, 1], [7, 2]],
  ]

  let orderId = 2000
  for (let day = 0; day < 7; day++) {
    const perDay = day === 0 ? 5 : 4
    for (let j = 0; j < perDay; j++) {
      const lines = combos[(day + j) % combos.length]
      let total = 0
      lines.forEach(([itemId, qty], idx) => {
        const item = menuItems.find((m) => m.id === itemId)
        total += item.price * qty
        orderItems.push({
          id: orderItems.length + 1,
          orderId,
          menuItemId: itemId,
          itemName: item.name,
          quantity: qty,
          unitPrice: item.price,
          lineNo: idx + 1,
        })
      })
      total = round2(total)
      const method = methods[(day + j) % methods.length]
      const cash = method === 'Cash' ? Math.ceil(total / 5) * 5 : total
      orders.push({
        id: orderId,
        customerId: (day + j) % customers.length + 1,
        tableId: (day + j) % tables.length + 1,
        staffId: 1,
        orderDate: at(day, 11 + (j % 7), (j * 13) % 60),
        status: 'Paid',
        totalAmount: total,
      })
      payments.push({
        id: payments.length + 1,
        orderId,
        method,
        amount: total,
        cash: round2(cash),
        change: round2(cash - total),
        paymentDate: at(day, 12 + (j % 6), (j * 11) % 60),
      })
      orderId++
    }
  }

  return {
    currentUser: null,
    categories,
    menuItems,
    customers,
    tables,
    staff,
    orders,
    orderItems,
    payments,
  }
}
