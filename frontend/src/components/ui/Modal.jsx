import Button from './Button'

function Modal({
  open,
  title,
  description,
  onClose,
  onConfirm,
  loading,
  confirmText = 'Confirm',
  confirmVariant = 'danger',
  children,
}) {
  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm">
      <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-soft motion-safe:animate-[modal-enter_220ms_ease-out]">
        <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
        {description ? <p className="mt-2 text-sm text-slate-500">{description}</p> : null}
        {children ? <div className="mt-4">{children}</div> : null}

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="neutral" onClick={onClose}>
            Cancel
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} disabled={loading}>
            {loading ? 'Working...' : confirmText}
          </Button>
        </div>
      </section>
    </div>
  )
}

export default Modal
