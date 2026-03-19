/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  createBook,
  createCategory,
  createOrder,
  deleteBook,
  deleteCategory,
  deleteOrder,
  fetchBooks,
  fetchCategories,
  fetchClients,
  fetchOrders,
  updateBook,
  updateCategory,
  updateOrder,
} from '../api'
import { useAuth } from './AuthContext'

const AppDataContext = createContext(null)

export function AppDataProvider({ children }) {
  const { isAuthenticated, role, user } = useAuth()
  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [clients, setClients] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState({ type: 'info', message: '' })
  const toastTimeoutRef = useRef(null)

  const showToast = useCallback((type, message) => {
    setToast({ type, message })

    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current)
    }

    toastTimeoutRef.current = window.setTimeout(() => {
      setToast({ type: 'info', message: '' })
    }, 3500)
  }, [])

  const refreshData = useCallback(async () => {
    if (!isAuthenticated) {
      setBooks([])
      setCategories([])
      setClients([])
      setOrders([])
      setLoading(false)
      return
    }

    setLoading(true)

    try {
      const [booksRes, categoriesRes, ordersRes, clientsRes] = await Promise.all([
        fetchBooks(),
        fetchCategories(),
        fetchOrders(),
        role === 'admin' ? fetchClients() : Promise.resolve({ data: user ? [user] : [] }),
      ])

      setBooks(booksRes.data)
      setCategories(categoriesRes.data)
      setClients(clientsRes.data)
      setOrders(ordersRes.data)
    } catch (error) {
      showToast('error', error.response?.data?.message || 'Could not load data from API.')
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, role, showToast, user])

  useEffect(() => {
    refreshData()
  }, [refreshData])

  const mutate = useCallback(async (task, successMessage) => {
    setSubmitting(true)

    try {
      await task()
      await refreshData()
      showToast('success', successMessage)
      return true
    } catch (error) {
      showToast('error', error.response?.data?.message || 'Request failed')
      return false
    } finally {
      setSubmitting(false)
    }
  }, [refreshData, showToast])

  const searchBooks = useCallback(async (query) => {
    if (!isAuthenticated) {
      return []
    }

    try {
      const booksRes = await fetchBooks(query)
      return booksRes.data
    } catch (error) {
      showToast('error', error.response?.data?.message || 'Could not search books right now.')
      return null
    }
  }, [isAuthenticated, showToast])

  const actions = useMemo(
    () => ({
      createBook: (payload) => mutate(() => createBook(payload), 'Item created successfully.'),
      updateBook: (id, payload) => mutate(() => updateBook(id, payload), 'Item updated successfully.'),
      deleteBook: (id) => mutate(() => deleteBook(id), 'Item deleted successfully.'),
      createCategory: (payload) => mutate(() => createCategory(payload), 'Category created successfully.'),
      updateCategory: (id, payload) => mutate(() => updateCategory(id, payload), 'Category updated successfully.'),
      deleteCategory: (id) => mutate(() => deleteCategory(id), 'Category deleted successfully.'),
      createOrder: (payload) => mutate(() => createOrder(payload), 'Order created successfully.'),
      updateOrder: (id, payload) => mutate(() => updateOrder(id, payload), 'Order updated successfully.'),
      deleteOrder: (id) => mutate(() => deleteOrder(id), 'Order deleted successfully.'),
      refreshData,
      searchBooks,
      showToast,
    }),
    [mutate, refreshData, searchBooks, showToast],
  )

  const value = useMemo(
    () => ({
      books,
      categories,
      clients,
      orders,
      loading,
      submitting,
      toast,
      ...actions,
    }),
    [actions, books, categories, clients, loading, orders, submitting, toast],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const context = useContext(AppDataContext)

  if (!context) {
    throw new Error('useAppData must be used inside AppDataProvider')
  }

  return context
}
