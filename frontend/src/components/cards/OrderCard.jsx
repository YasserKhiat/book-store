import Button from '../ui/Button'

const statusStyles = {
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  SHIPPED: 'bg-emerald-100 text-emerald-700',
}

function nextStatus(status) {
  if (status === 'PENDING') {
    return 'CONFIRMED'
  }

  if (status === 'CONFIRMED') {
    return 'SHIPPED'
  }

  return 'SHIPPED'
}

function OrderCard({ order, onAdvance, onDelete, canAdvance = false, canDelete = false }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Order #{order._id.slice(-6).toUpperCase()}</h3>
          <p className="text-sm text-slate-500">{order.client?.fName} {order.client?.lName}</p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[order.status] || 'bg-slate-100 text-slate-600'}`}>
          {order.status}
        </span>
      </div>

      <p className="mt-3 text-sm text-slate-600">Total: ${Number(order.total).toFixed(2)}</p>
      <p className="mt-1 text-xs text-slate-500">{new Date(order.orderDate).toLocaleDateString()}</p>

      <ul className="mt-4 space-y-2 text-sm text-slate-600">
        {order.items.map((item) => (
          <li key={item._id} className="rounded-lg bg-slate-50 px-3 py-2">
            {item.book?.title || 'Unknown'} x {item.quantity}
          </li>
        ))}
      </ul>

      {canAdvance || canDelete ? (
        <div className="mt-4 flex gap-2">
          {canAdvance ? (
            <Button variant="neutral" onClick={() => onAdvance(order._id, nextStatus(order.status))}>
              Advance Status
            </Button>
          ) : null}
          {canDelete ? (
            <Button variant="danger" onClick={() => onDelete(order._id)}>
              Delete
            </Button>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}

export default OrderCard
