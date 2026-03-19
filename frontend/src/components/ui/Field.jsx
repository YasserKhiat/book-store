function Field({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder,
  error,
  options = [],
  min,
  step,
  required,
}) {
  const commonClassName = `w-full rounded-xl border px-3 py-2 text-sm outline-none transition ${
    error ? 'border-rose-300 bg-rose-50/60' : 'border-slate-200 bg-white focus:border-brand-300'
  }`

  return (
    <label className="grid gap-1">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {type === 'select' ? (
        <select name={name} value={value} onChange={onChange} className={commonClassName} required={required}>
          <option value="">Select an option</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          className={commonClassName}
          placeholder={placeholder}
          min={min}
          step={step}
          required={required}
        />
      )}
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </label>
  )
}

export default Field
