import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layout/AppLayout'
import DashboardPage from './pages/DashboardPage'
import ItemsPage from './pages/ItemsPage'
import AddItemPage from './pages/AddItemPage'
import EditItemPage from './pages/EditItemPage'
import OrdersPage from './pages/OrdersPage'
import CategoriesPage from './pages/CategoriesPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import OAuthCallbackPage from './pages/OAuthCallbackPage'
import { useAuth } from './context/AuthContext'

function RequireAuth({ children }) {
  const { isAuthenticated, booting } = useAuth()

  if (booting) {
    return <div className="p-8 text-sm text-slate-500">Checking session...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

function RequireRole({ roles, children }) {
  const { role } = useAuth()

  if (!roles.includes(role)) {
    return <Navigate to="/" replace />
  }

  return children
}

function PublicOnly({ children }) {
  const { isAuthenticated, booting } = useAuth()

  if (booting) {
    return <div className="p-8 text-sm text-slate-500">Checking session...</div>
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return children
}

function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnly>
            <LoginPage />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <RegisterPage />
          </PublicOnly>
        }
      />
      <Route path="/auth/callback" element={<OAuthCallbackPage />} />

      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="items" element={<ItemsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route
          path="categories"
          element={
            <RequireRole roles={['admin']}>
              <CategoriesPage />
            </RequireRole>
          }
        />
        <Route
          path="items/new"
          element={
            <RequireRole roles={['admin']}>
              <AddItemPage />
            </RequireRole>
          }
        />
        <Route
          path="items/:id/edit"
          element={
            <RequireRole roles={['admin']}>
              <EditItemPage />
            </RequireRole>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
