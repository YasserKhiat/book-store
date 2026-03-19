import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import BookCard from '../components/cards/BookCard'
import CardSkeletonGrid from '../components/feedback/CardSkeletonGrid'
import Modal from '../components/ui/Modal'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'

function ItemsPage() {
  const { searchTerm } = useOutletContext()
  const { books, loading, submitting, deleteBook, searchBooks } = useAppData()
  const { role } = useAuth()
  const [selectedBook, setSelectedBook] = useState(null)
  const [searching, setSearching] = useState(false)
  const [visibleBooks, setVisibleBooks] = useState(books)

  const query = searchTerm.trim()
  const displayBooks = query ? visibleBooks : books

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!query) {
        return
      }

      setSearching(true)

      searchBooks(query)
        .then((results) => {
          if (Array.isArray(results)) {
            setVisibleBooks(results)
          }
        })
        .finally(() => {
          setSearching(false)
        })
    }, 300)

    return () => {
      window.clearTimeout(timer)
    }
  }, [query, searchBooks])

  return (
    <div className="space-y-5">
      <section>
        <h2 className="text-3xl font-bold text-slate-900">Catalog Items</h2>
        <p className="mt-2 text-sm text-slate-500">
          {role === 'admin'
            ? 'Browse, edit, and remove items using a card-based workflow.'
            : 'Browse your catalog items and discover available books by category.'}
        </p>
      </section>

      {loading || searching ? (
        <CardSkeletonGrid />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {displayBooks.length ? (
            displayBooks.map((book) => (
              <BookCard key={book._id} book={book} onDelete={(candidate) => setSelectedBook(candidate)} />
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 sm:col-span-2 xl:col-span-3">
              No items found for this search.
            </div>
          )}
        </section>
      )}

      {role === 'admin' ? (
        <Modal
          open={Boolean(selectedBook)}
          title="Delete item"
          description={selectedBook ? `Delete ${selectedBook.title}? This action cannot be undone.` : ''}
          onClose={() => setSelectedBook(null)}
          onConfirm={async () => {
            if (!selectedBook) {
              return
            }

            const success = await deleteBook(selectedBook._id)
            if (success) {
              setSelectedBook(null)
            }
          }}
          loading={submitting}
          confirmText="Delete"
        />
      ) : null}
    </div>
  )
}

export default ItemsPage
