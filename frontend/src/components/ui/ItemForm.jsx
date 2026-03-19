import Button from './Button'
import Field from './Field'

function ItemForm({ form, errors, onChange, onCoverFile, coverPreview, categories, onSubmit, submitting, submitLabel }) {
  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">{submitLabel}</h2>
        <p className="mt-1 text-sm text-slate-500">Fill the form with accurate catalog information.</p>
      </div>

      <Field
        label="Title"
        name="title"
        value={form.title}
        onChange={onChange}
        placeholder="Atomic Habits"
        required
        error={errors.title}
      />

      <Field
        label="Author"
        name="author"
        value={form.author}
        onChange={onChange}
        placeholder="James Clear"
        required
        error={errors.author}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Price"
          name="price"
          type="number"
          value={form.price}
          onChange={onChange}
          min="0"
          step="0.01"
          placeholder="19.90"
          required
          error={errors.price}
        />

        <Field
          label="Published At"
          name="publishedAt"
          type="date"
          value={form.publishedAt}
          onChange={onChange}
          required
          error={errors.publishedAt}
        />
      </div>

      <Field
        label="Category"
        name="category"
        type="select"
        value={form.category}
        onChange={onChange}
        required
        options={categories.map((category) => ({ value: category._id, label: category.name }))}
        error={errors.category}
      />

      <label className="grid gap-1">
        <span className="text-sm font-medium text-slate-700">Upload Cover Image</span>
        <input
          type="file"
          name="coverImage"
          accept="image/*"
          onChange={(event) => onCoverFile?.(event.target.files?.[0] || null)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition file:mr-3 file:rounded-lg file:border-0 file:bg-brand-100 file:px-3 file:py-1.5 file:text-brand-700"
        />
        <span className="text-xs text-slate-500">JPG, JPEG, or PNG up to 2MB.</span>
        {errors.coverImage ? <span className="text-xs text-rose-600">{errors.coverImage}</span> : null}
      </label>

      {coverPreview ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img src={coverPreview} alt={`${form.title || 'Book'} cover preview`} className="h-52 w-full object-cover" />
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}

export default ItemForm
