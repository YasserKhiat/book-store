function AuthInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  icon,
  rightSlot,
  error,
  required,
  autoComplete,
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="group relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-600">
          {icon}
        </span>

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className={`w-full rounded-2xl border bg-white/80 py-3 pl-11 pr-12 text-sm text-slate-800 outline-none backdrop-blur transition-all duration-200 placeholder:text-slate-400 focus:-translate-y-px focus:border-brand-300 focus:bg-white focus:shadow-[0_0_0_4px_rgba(24,119,242,0.13)] ${
            error ? 'border-rose-300 bg-rose-50/70 focus:border-rose-300 focus:shadow-[0_0_0_4px_rgba(244,63,94,0.14)]' : 'border-slate-200'
          }`}
        />

        {rightSlot ? <span className="absolute right-3 top-1/2 -translate-y-1/2">{rightSlot}</span> : null}
      </div>

      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </label>
  )
}

export default AuthInput
