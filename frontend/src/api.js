import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
})

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`
    return
  }

  delete api.defaults.headers.common.Authorization
}

export function login(payload) {
  return api.post('/auth/login', payload)
}

export function register(payload) {
  return api.post('/auth/register', payload)
}

export function fetchMe() {
  return api.get('/auth/me')
}

export function fetchClients() {
  return api.get('/clients')
}

export function fetchClientById(id) {
  return api.get(`/clients/${id}`)
}

export function createClient(payload) {
  return api.post('/clients', payload)
}

export function deleteClient(id) {
  return api.delete(`/clients/${id}`)
}

export function fetchCategories() {
  return api.get('/categories')
}

export function fetchCategoryById(id) {
  return api.get(`/categories/${id}`)
}

export function createCategory(payload) {
  return api.post('/categories', payload)
}

export function updateCategory(id, payload) {
  return api.put(`/categories/${id}`, payload)
}

export function deleteCategory(id) {
  return api.delete(`/categories/${id}`)
}

export function fetchBooks(search = '') {
  if (!search?.trim()) {
    return api.get('/books')
  }

  return api.get('/books', {
    params: {
      search: search.trim(),
    },
  })
}

export function fetchBookById(id) {
  return api.get(`/books/${id}`)
}

export function createBook(payload) {
  const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData

  return api.post('/books', payload, isFormData
    ? {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    : undefined)
}

export function updateBook(id, payload) {
  const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData

  return api.put(`/books/${id}`, payload, isFormData
    ? {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    : undefined)
}

export function deleteBook(id) {
  return api.delete(`/books/${id}`)
}

export function fetchOrders() {
  return api.get('/orders')
}

export function fetchOrderById(id) {
  return api.get(`/orders/${id}`)
}

export function createOrder(payload) {
  return api.post('/orders', payload)
}

export function updateOrder(id, payload) {
  return api.put(`/orders/${id}`, payload)
}

export function deleteOrder(id) {
  return api.delete(`/orders/${id}`)
}
