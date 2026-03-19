import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ItemForm from '../components/ui/ItemForm'
import { useAppData } from '../context/AppDataContext'

const defaultForm = {
  title: '',
  author: '',
  price: '',
  publishedAt: '',
  category: '',
}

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

function AddItemPage() {
  const navigate = useNavigate()
  const { categories, submitting, createBook } = useAppData()
  const [form, setForm] = useState(defaultForm)
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [errors, setErrors] = useState({})

  const preparedCategories = useMemo(() => categories, [categories])

  useEffect(() => {
    return () => {
      if (coverPreview) {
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

    const success = await createBook(payload)

    if (success) {
      navigate('/items')
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Add Item</h2>
        <p className="mt-2 text-sm text-slate-500">Create a new catalog item with complete details.</p>
      </div>

      <ItemForm
        form={form}
        errors={errors}
        onChange={(event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))}
        onCoverFile={(file) => {
          if (coverPreview) {
            URL.revokeObjectURL(coverPreview)
          }

          setCoverFile(file)

          if (!file) {
            setCoverPreview('')
            return
          }

          setCoverPreview(URL.createObjectURL(file))
        }}
        coverPreview={coverPreview}
        categories={preparedCategories}
        onSubmit={onSubmit}
        submitting={submitting}
        submitLabel="Create Item"
      />
    </div>
  )
}

export default AddItemPage
