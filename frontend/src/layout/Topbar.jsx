import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'

function Topbar({ searchTerm, setSearchTerm, onOpenSidebar }) {
  const { user, role, logout } = useAuth()

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <button className="rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden" onClick={onOpenSidebar}>
          Menu
        </button>

        <div className="relative flex-1">
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-300"
            placeholder="Search items by title, author, or category..."
          />
        </div>

        <div className="hidden items-center gap-3 sm:flex">
          <div className="rounded-xl bg-gradient-to-r from-brand-50 to-cyan-50 px-3 py-2 text-sm text-slate-700">
            {(user?.fName || 'User')} {(user?.lName || '')} ({role || 'guest'})
          </div>
          <Button variant="ghost" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}

export default Topbar
