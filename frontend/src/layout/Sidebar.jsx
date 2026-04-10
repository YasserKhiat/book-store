import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Sidebar({ mobileOpen, onClose }) {
  const { role } = useAuth()

  const links = [
    { to: '/', label: 'Dashboard' },
    { to: '/items', label: 'Items' },
    { to: '/orders', label: 'Orders' },
    ...(role === 'admin'
      ? [
          { to: '/categories', label: 'Categories' },
          { to: '/items/new', label: 'Add Item' },
        ]
      : []),
  ]

  return (
    <>
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white p-5 lg:flex">
        <BrandSection role={role} />
        <NavMenu links={links} />
      </aside>

      {mobileOpen ? <button className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} /> : null}

      <aside
        className={`fixed left-0 top-0 z-40 h-screen w-72 border-r border-slate-200 bg-white p-5 transition lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <BrandSection role={role} />
        <NavMenu links={links} onNavigate={onClose} />
      </aside>
    </>
  )
}

function BrandSection({ role }) {
  const hubTitle = role === 'admin' ? 'Admin Hub' : 'Client Hub'

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-brand-600">Book Store</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">{hubTitle}</h1>
      <p className="mt-1 text-sm text-slate-500">Modern commerce operations</p>
    </div>
  )
}

function NavMenu({ links, onNavigate }) {
  return (
    <nav className="mt-8 space-y-1">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.to === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `block rounded-xl px-3 py-2 text-sm font-medium transition ${
              isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
            }`
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  )
}

export default Sidebar
