import React from 'react'

const map = {
  New: ['new', 'New'],
  Preparing: ['preparing', 'Preparing'],
  Ready: ['ready', 'Ready'],
  Paid: ['paid', 'Paid'],
  Free: ['free', 'Free'],
  Occupied: ['occupied', 'Occupied'],
}

export default function StatusBadge({ status }) {
  const [cls, label] = map[status] || ['new', status]
  return <span className={`badge ${cls}`}>{label}</span>
}
