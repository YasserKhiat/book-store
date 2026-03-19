function Toast({ toast }) {
  if (!toast?.message) {
    return null
  }

  const tone = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    error: 'border-rose-200 bg-rose-50 text-rose-800',
    info: 'border-sky-200 bg-sky-50 text-sky-800',
  }

  return (
    <div className={`fixed right-5 top-5 z-50 rounded-xl border px-4 py-3 text-sm shadow-soft ${tone[toast.type] || tone.info}`}>
      {toast.message}
    </div>
  )
}

export default Toast
