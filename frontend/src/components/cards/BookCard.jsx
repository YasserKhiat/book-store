import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import { useAuth } from '../../context/AuthContext'

const fallbackCover =
  'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80'

function BookCard({ book, onDelete }) {
  const { role } = useAuth()

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition hover:-translate-y-0.5">
      <img
        src={book.coverImage || fallbackCover}
        alt={`${book.title} cover`}
        className="h-44 w-full object-cover"
        loading="lazy"
      />

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate-400">{book.category?.name || 'Uncategorized'}</p>
            <h3 className="mt-1 text-lg font-semibold text-slate-900">{book.title}</h3>
            <p className="text-sm text-slate-500">by {book.author}</p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">${Number(book.price).toFixed(2)}</span>
        </div>

        <p className="mt-4 text-sm text-slate-500">Published: {new Date(book.publishedAt).toLocaleDateString()}</p>

        {role === 'admin' ? (
          <div className="mt-5 flex gap-2">
            <Link to={`/items/${book._id}/edit`}>
              <Button variant="neutral">Edit</Button>
            </Link>
            <Button variant="danger" onClick={() => onDelete(book)}>
              Delete
            </Button>
          </div>
        ) : (
          <div className="mt-5">
            <Button variant="primary" className="w-full" onClick={() => onDelete(book)}>
              Order This Book
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}

export default BookCard
