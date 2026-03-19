import { useState } from 'react'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import Modal from '../components/ui/Modal'
import { useAppData } from '../context/AppDataContext'

function CategoriesPage() {
  const { categories, createCategory, updateCategory, deleteCategory, submitting } = useAppData()
  const [newCategory, setNewCategory] = useState('')
  const [editing, setEditing] = useState(null)
  const [candidate, setCandidate] = useState(null)

  async function submitCategory(event) {
    event.preventDefault()

    const name = newCategory.trim()

    if (!name) {
      return
    }

    const success = await createCategory({ name })

    if (success) {
      setNewCategory('')
    }
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-3xl font-bold text-slate-900">Categories</h2>
        <p className="mt-2 text-sm text-slate-500">Create, edit, and clean up your catalog taxonomy in seconds.</p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
        <form className="grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={submitCategory}>
          <Field
            label="New Category"
            name="category-name"
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
            placeholder="Science Fiction"
            required
          />
          <div className="self-end">
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Add Category'}
            </Button>
          </div>
        </form>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const isEditing = editing?._id === category._id

          return (
            <article key={category._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              {isEditing ? (
                <form
                  className="space-y-3"
                  onSubmit={async (event) => {
                    event.preventDefault()
                    const name = editing.name.trim()

                    if (!name) {
                      return
                    }

                    const success = await updateCategory(category._id, { name })

                    if (success) {
                      setEditing(null)
                    }
                  }}
                >
                  <Field
                    label="Category Name"
                    name="editing-category"
                    value={editing.name}
                    onChange={(event) => setEditing((current) => ({ ...current, name: event.target.value }))}
                    required
                  />
                  <div className="flex gap-2">
                    <Button type="submit" disabled={submitting}>
                      Save
                    </Button>
                    <Button type="button" variant="neutral" onClick={() => setEditing(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Category</p>
                  <h3 className="mt-2 text-xl font-semibold text-slate-900">{category.name}</h3>
                  <p className="mt-2 text-xs text-slate-400">Updated {new Date(category.updatedAt).toLocaleDateString()}</p>
                  <div className="mt-5 flex gap-2">
                    <Button variant="neutral" onClick={() => setEditing({ _id: category._id, name: category.name })}>
                      Edit
                    </Button>
                    <Button variant="danger" onClick={() => setCandidate(category)}>
                      Delete
                    </Button>
                  </div>
                </>
              )}
            </article>
          )
        })}
      </section>

      <Modal
        open={Boolean(candidate)}
        title="Delete category"
        description={candidate ? `Delete ${candidate.name}? This cannot be undone.` : ''}
        onClose={() => setCandidate(null)}
        onConfirm={async () => {
          if (!candidate) {
            return
          }

          const success = await deleteCategory(candidate._id)

          if (success) {
            setCandidate(null)
          }
        }}
        loading={submitting}
        confirmText="Delete"
      />
    </div>
  )
}

export default CategoriesPage
