import { useMemo, useState } from 'react'
import OrderCard from '../components/cards/OrderCard'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'

const activeStatuses = new Set(['PENDING', 'CONFIRMED'])

function OrdersPage() {
  const { orders, clients, books, loading, createOrder, updateOrder, deleteOrder, submitting } = useAppData()
  const { role } = useAuth()
  const [form, setForm] = useState({
    client: '',
    status: 'PENDING',
    items: [{ book: '', quantity: 1 }],
  })

  const orderPreview = useMemo(() => {
    return form.items.reduce((sum, item) => {
      const book = books.find((candidate) => candidate._id === item.book)
      return sum + (book ? Number(book.price) * Number(item.quantity || 0) : 0)
    }, 0)
  }, [books, form.items])

  const currentOrders = useMemo(() => orders.filter((order) => activeStatuses.has(order.status)), [orders])
  const historyOrders = useMemo(() => orders.filter((order) => !activeStatuses.has(order.status)), [orders])

  async function submitOrder(event) {
    event.preventDefault()

    const normalizedItems = form.items
      .map((item) => ({
        book: item.book,
        quantity: Number(item.quantity),
      }))
      .filter((item) => item.book && item.quantity > 0)

    if ((role === 'admin' && !form.client) || !normalizedItems.length) {
      return
    }

    const success = await createOrder({
      ...(role === 'admin' ? { client: form.client } : {}),
      status: form.status,
      items: normalizedItems,
    })

    if (success) {
      setForm({
        client: '',
        status: 'PENDING',
        items: [{ book: '', quantity: 1 }],
      })
    }
  }

  function addItemRow() {
    setForm((current) => ({
      ...current,
      items: [...current.items, { book: '', quantity: 1 }],
    }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Orders</h2>
        <p className="mt-2 text-sm text-slate-500">
          {role === 'admin'
            ? 'Create and manage customer orders with full status control.'
            : 'View your current orders and full order history in one place.'}
        </p>
      </div>

      {role === 'admin' ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
          <h3 className="text-lg font-semibold text-slate-900">Create Order</h3>
          <form className="mt-4 grid gap-4" onSubmit={submitOrder}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Client"
                name="client"
                type="select"
                value={form.client}
                onChange={(event) => setForm((current) => ({ ...current, client: event.target.value }))}
                options={clients.map((client) => ({
                  value: client._id,
                  label: `${client.fName} ${client.lName}`,
                }))}
                required
              />

              <Field
                label="Status"
                name="status"
                type="select"
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                options={[
                  { value: 'PENDING', label: 'PENDING' },
                  { value: 'CONFIRMED', label: 'CONFIRMED' },
                  { value: 'SHIPPED', label: 'SHIPPED' },
                ]}
                required
              />
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-medium text-slate-700">Items</p>
              {form.items.map((item, index) => (
                <div key={index} className="grid gap-3 sm:grid-cols-[1fr_120px_auto]">
                  <Field
                    label={`Book ${index + 1}`}
                    name={`book-${index}`}
                    type="select"
                    value={item.book}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        items: current.items.map((candidate, itemIndex) =>
                          itemIndex === index ? { ...candidate, book: event.target.value } : candidate,
                        ),
                      }))
                    }
                    options={books.map((book) => ({ value: book._id, label: book.title }))}
                    required
                  />

                  <Field
                    label="Qty"
                    name={`qty-${index}`}
                    type="number"
                    value={item.quantity}
                    min="1"
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        items: current.items.map((candidate, itemIndex) =>
                          itemIndex === index ? { ...candidate, quantity: event.target.value } : candidate,
                        ),
                      }))
                    }
                    required
                  />

                  <div className="self-end">
                    <Button
                      type="button"
                      variant="neutral"
                      className="w-full"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          items: current.items.filter((_, itemIndex) => itemIndex !== index),
                        }))
                      }
                      disabled={form.items.length === 1}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}

              <Button variant="neutral" type="button" onClick={addItemRow}>
                Add Item Row
              </Button>
            </div>

            <p className="text-sm font-semibold text-slate-700">Estimated total: ${orderPreview.toFixed(2)}</p>
            <div className="flex justify-end">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Create Order'}
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-slate-900">{role === 'admin' ? 'All Orders' : 'Current Orders'}</h3>
        {loading ? (
          <p className="text-sm text-slate-500">Loading orders...</p>
        ) : (role === 'admin' ? orders : currentOrders).length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {(role === 'admin' ? orders : currentOrders).map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                canAdvance={role === 'admin'}
                canDelete={role === 'admin'}
                onAdvance={(id, status) => updateOrder(id, { status })}
                onDelete={deleteOrder}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
            No current orders yet.
          </div>
        )}
      </section>

      {role === 'client' ? (
        <section className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-900">Order History</h3>
          {loading ? null : historyOrders.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {historyOrders.map((order) => (
                <OrderCard key={order._id} order={order} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
              Your shipped or completed orders will appear here.
            </div>
          )}
        </section>
      ) : null}
    </div>
  )
}

export default OrdersPage
