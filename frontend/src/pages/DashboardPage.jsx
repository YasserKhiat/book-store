import { Link } from 'react-router-dom'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import CardSkeletonGrid from '../components/feedback/CardSkeletonGrid'

const fallbackCover =
  'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80'

function DashboardPage() {
  const { books, orders, clients, categories, loading } = useAppData()
  const { role } = useAuth()

  const stats = [
    { label: 'Catalog Items', value: books.length, accent: 'bg-brand-50 text-brand-700' },
    { label: 'Total Orders', value: orders.length, accent: 'bg-indigo-50 text-indigo-700' },
    ...(role === 'admin' ? [{ label: 'Registered Clients', value: clients.length, accent: 'bg-emerald-50 text-emerald-700' }] : []),
    { label: 'Categories', value: categories.length, accent: 'bg-amber-50 text-amber-700' },
  ]

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-brand-100 bg-gradient-to-r from-brand-700 via-cyan-700 to-emerald-700 p-6 text-white shadow-soft">
        <p className="text-xs uppercase tracking-[0.18em] text-cyan-100">Dashboard</p>
        <h2 className="mt-2 text-3xl font-bold">Store Performance Overview</h2>
        <p className="mt-2 max-w-2xl text-sm text-cyan-50/90">
          Manage your product catalog, monitor order activity, and keep your bookstore inventory fresh from one unified workspace.
        </p>
        <div className="mt-5 flex gap-3">
          {role === 'admin' ? (
            <Link to="/items/new">
              <Button className="bg-white text-brand-700 hover:bg-brand-50">Create New Item</Button>
            </Link>
          ) : null}
          <Link to="/items">
            <Button variant="neutral" className="bg-white/15 text-white hover:bg-white/25">
              Browse Items
            </Button>
          </Link>
          {role === 'admin' ? (
            <Link to="/categories">
              <Button variant="neutral" className="bg-white/15 text-white hover:bg-white/25">
                Manage Categories
              </Button>
            </Link>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className={`mt-2 inline-flex rounded-lg px-2.5 py-1 text-2xl font-semibold ${stat.accent}`}>{stat.value}</p>
          </article>
        ))}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Recent Items</h3>
          <Link to="/items" className="text-sm text-brand-700 hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <CardSkeletonGrid />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {books.slice(0, 3).map((book) => (
              <article key={book._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
                <img src={book.coverImage || fallbackCover} alt={`${book.title} cover`} className="h-36 w-full object-cover" />
                <div className="p-5">
                  <p className="text-xs uppercase tracking-[0.12em] text-slate-400">{book.category?.name}</p>
                  <h4 className="mt-1 text-lg font-semibold text-slate-900">{book.title}</h4>
                  <p className="text-sm text-slate-500">{book.author}</p>
                  <p className="mt-3 text-sm font-medium text-slate-700">${Number(book.price).toFixed(2)}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default DashboardPage
