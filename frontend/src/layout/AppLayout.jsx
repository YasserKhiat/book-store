import { useMemo, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Toast from '../components/feedback/Toast'
import { useAppData } from '../context/AppDataContext'

function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const { toast } = useAppData()

  const search = useMemo(() => ({ searchTerm, setSearchTerm }), [searchTerm])

  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-h-screen w-full flex-col">
        <Topbar searchTerm={searchTerm} setSearchTerm={setSearchTerm} onOpenSidebar={() => setMobileOpen(true)} />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
          <Outlet context={search} />
        </main>
      </div>

      <Toast toast={toast} />
    </div>
  )
}

export default AppLayout
