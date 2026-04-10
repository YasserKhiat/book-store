import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthInput from '../components/ui/AuthInput'
import { useAuth } from '../context/AuthContext'

const defaultForm = {
  fName: '',
  lName: '',
  email: '',
  password: '',
  address: '',
  tel: '',
}

function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState(defaultForm)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const oauthBaseUrl = (import.meta.env.VITE_OAUTH_BASE_URL || '').replace(/\/$/, '')

  function startOAuth(provider) {
    const oauthPath = `/auth/${provider}`
    window.location.assign(oauthBaseUrl ? `${oauthBaseUrl}${oauthPath}` : oauthPath)
  }

  async function onSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-auth-aurora px-4 py-7 font-auth-body sm:py-10">
      <div className="pointer-events-none absolute -top-20 left-8 h-56 w-56 rounded-full bg-amber-200/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-4 h-60 w-60 rounded-full bg-orange-200/30 blur-3xl" />

      <div className="auth-card-in mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-[#eadfce]/70 bg-[#fffdf8]/70 shadow-[0_30px_80px_rgba(61,42,22,0.18)] backdrop-blur-xl lg:grid-cols-[1.05fr_1fr]">
        <section className="relative min-h-[280px] overflow-hidden lg:min-h-[760px]">
          <img
            src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1600&q=80"
            alt="Open books and reading atmosphere"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1f140b]/85 via-[#2b1b10]/45 to-[#3a2518]/25" />

          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 lg:p-10">
            <div className="max-w-lg rounded-2xl border border-white/25 bg-white/10 p-5 text-[#fdf5e8] shadow-[0_18px_40px_rgba(0,0,0,0.28)] backdrop-blur-md">
              <p className="text-[0.68rem] uppercase tracking-[0.22em] text-amber-100/90">Book Store</p>
              <p className="mt-3 text-lg leading-relaxed font-book-display sm:text-xl">
                Start your next chapter with a personalized reading space.
              </p>
            </div>
          </div>
        </section>

        <section className="auth-form-in bg-[#fffaf2]/85 p-6 sm:p-10">
          <div className="mx-auto w-full max-w-md">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6a4428] to-[#9c6a3f] text-white shadow-md">
                <BookIcon />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#57351f]">Mundiapolis Bookstore</p>
                <p className="text-xs text-[#8a6a4b]">Premium digital bookstore</p>
              </div>
            </div>

            <h2 className="mt-7 text-3xl font-semibold leading-tight text-[#2f2318] font-book-display sm:text-[2.15rem]">Create Your Account</h2>
            <p className="mt-2 text-sm text-[#7a6451]">Register as a client and start ordering books in seconds.</p>

            <form onSubmit={onSubmit} className="mt-7 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <AuthInput
                  label="First Name"
                  name="fName"
                  value={form.fName}
                  onChange={(event) => setForm((current) => ({ ...current, fName: event.target.value }))}
                  placeholder="John"
                  required
                />

                <AuthInput
                  label="Last Name"
                  name="lName"
                  value={form.lName}
                  onChange={(event) => setForm((current) => ({ ...current, lName: event.target.value }))}
                  placeholder="Doe"
                  required
                />
              </div>

              <AuthInput
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="client@bookstore.local"
                autoComplete="email"
                icon={<MailIcon />}
                required
              />

              <AuthInput
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                icon={<LockIcon />}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="rounded-lg px-2 py-1 text-xs font-semibold text-[#6d533d] transition hover:bg-[#f3e7d8] hover:text-[#4f3b2c]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                }
                required
              />

              <AuthInput
                label="Address"
                name="address"
                value={form.address}
                onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
                placeholder="Your address (optional)"
              />

              <AuthInput
                label="Phone"
                name="tel"
                value={form.tel}
                onChange={(event) => setForm((current) => ({ ...current, tel: event.target.value }))}
                placeholder="Your phone number (optional)"
              />

              {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 w-full rounded-2xl bg-gradient-to-r from-[#3a2a1f] via-[#6a4428] to-[#9a6235] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(58,42,31,0.35)] transition duration-200 hover:-translate-y-px hover:scale-[1.01] hover:shadow-[0_18px_36px_rgba(58,42,31,0.4)] focus:outline-none focus:ring-4 focus:ring-[#d8b188]/45 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? 'Creating account...' : 'Register - Start Your Reading Journey'}
              </button>

              <div className="my-1 flex items-center gap-3">
                <span className="h-px flex-1 bg-[#dfcfbc]" />
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#9a826a]">Or</span>
                <span className="h-px flex-1 bg-[#dfcfbc]" />
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <SocialButton label="Google" icon={<GoogleIcon />} onClick={() => startOAuth('google')} />
                <SocialButton label="Discord" icon={<DiscordIcon />} onClick={() => startOAuth('discord')} />
                <SocialButton label="Facebook" icon={<FacebookIcon />} onClick={() => startOAuth('facebook')} />
              </div>
            </form>

            <p className="mt-6 text-center text-sm text-[#7a6451]">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-[#7a4d2b] transition hover:text-[#5e3b23] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

function SocialButton({ icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e2d3c0] bg-white/90 px-3 py-2.5 text-sm font-medium text-[#5b4330] shadow-sm transition duration-200 hover:-translate-y-px hover:bg-[#fff7ee] hover:shadow-md"
    >
      <span className="text-base leading-none">{icon}</span>
      <span>{label}</span>
    </button>
  )
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5a2.5 2.5 0 0 0-2.5-2.5H4z" />
      <path d="M4 5.5V21" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="11" width="16" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 1 1 8 0v3" />
    </svg>
  )
}

function GoogleIcon() {
  return <span aria-hidden="true">G</span>
}

function DiscordIcon() {
  return <span aria-hidden="true">D</span>
}

function FacebookIcon() {
  return <span aria-hidden="true">f</span>
}

export default RegisterPage
