import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ItemForm from '../components/ui/ItemForm'
import { useAppData } from '../context/AppDataContext'

function validate(form, coverFile) {
  const nextErrors = {}

  if (!form.title.trim()) {
    nextErrors.title = 'Title is required.'
  }

  if (!form.author.trim()) {
    nextErrors.author = 'Author is required.'
  }

  if (!form.price || Number(form.price) <= 0) {
    nextErrors.price = 'Price must be greater than 0.'
  }

  if (!form.publishedAt) {
    nextErrors.publishedAt = 'Publication date is required.'
  }

  if (!form.category) {
    nextErrors.category = 'Category is required.'
  }

  if (coverFile) {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png']

    if (!allowedTypes.includes(coverFile.type)) {
      nextErrors.coverImage = 'Cover image must be JPG, JPEG, or PNG.'
    }

    if (coverFile.size > 2 * 1024 * 1024) {
      nextErrors.coverImage = 'Cover image must be 2MB or less.'
    }
  }

  return nextErrors
}

function EditItemPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { books, categories, submitting, updateBook, refreshData, loading } = useAppData()

  const book = useMemo(() => books.find((candidate) => candidate._id === id), [books, id])

  useEffect(() => {
    if (!books.length) {
      refreshData()
    }
  }, [books.length, refreshData])

  if (loading && !book) {
    return <p className="text-sm text-slate-500">Loading item details...</p>
  }

  if (!book) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-soft">
        Item not found. It may have been deleted.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Edit Item</h2>
        <p className="mt-2 text-sm text-slate-500">Update title, pricing, and category details with validation.</p>
      </div>

      <EditItemForm
        key={book._id}
        book={book}
        categories={categories}
        submitting={submitting}
        onSave={async (payload) => {
          const success = await updateBook(book._id, payload)

          if (success) {
            navigate('/items')
          }
        }}
      />
    </div>
  )
}

function EditItemForm({ book, categories, submitting, onSave }) {
  const [form, setForm] = useState({
    title: book.title || '',
    author: book.author || '',
    price: book.price?.toString() || '',
    publishedAt: book.publishedAt ? new Date(book.publishedAt).toISOString().slice(0, 10) : '',
    category: book.category?._id || '',
  })
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState(book.coverImage || '')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    return () => {
      if (coverPreview?.startsWith('blob:')) {
        URL.revokeObjectURL(coverPreview)
      }
    }
  }, [coverPreview])

  async function onSubmit(event) {
    event.preventDefault()

    const validation = validate(form, coverFile)
    setErrors(validation)

    if (Object.keys(validation).length) {
      return
    }

    const payload = new FormData()
    payload.append('title', form.title.trim())
    payload.append('author', form.author.trim())
    payload.append('price', String(Number(form.price)))
    payload.append('publishedAt', form.publishedAt)
    payload.append('category', form.category)

    if (coverFile) {
      payload.append('coverImage', coverFile)
    }

    await onSave(payload)
  }

  return (
    <ItemForm
      form={form}
      errors={errors}
      onChange={(event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))}
      onCoverFile={(file) => {
        if (coverPreview?.startsWith('blob:')) {
          URL.revokeObjectURL(coverPreview)
        }

        setCoverFile(file)

        if (!file) {
          setCoverPreview(book.coverImage || '')
          return
        }

        setCoverPreview(URL.createObjectURL(file))
      }}
      coverPreview={coverPreview}
      categories={categories}
      onSubmit={onSubmit}
      submitting={submitting}
      submitLabel="Save Changes"
    />
  )
}

export default EditItemPage
