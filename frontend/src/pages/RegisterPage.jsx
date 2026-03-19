import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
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
  const [submitting, setSubmitting] = useState(false)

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
    <div className="min-h-screen bg-auth-gradient px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-3xl border border-white/45 bg-white/90 p-8 shadow-soft sm:p-10">
        <h1 className="text-3xl font-bold text-slate-900">Create your client account</h1>
        <p className="mt-2 text-sm text-slate-500">Registration creates a client role account with access to browsing and order management.</p>

        <form onSubmit={onSubmit} className="mt-6 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="First Name"
              name="fName"
              value={form.fName}
              onChange={(event) => setForm((current) => ({ ...current, fName: event.target.value }))}
              required
            />
            <Field
              label="Last Name"
              name="lName"
              value={form.lName}
              onChange={(event) => setForm((current) => ({ ...current, lName: event.target.value }))}
              required
            />
          </div>

          <Field
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            required
          />

          <Field
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            required
            placeholder="Minimum 6 characters"
          />

          <Field
            label="Address"
            name="address"
            value={form.address}
            onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
          />

          <Field
            label="Phone"
            name="tel"
            value={form.tel}
            onChange={(event) => setForm((current) => ({ ...current, tel: event.target.value }))}
          />

          {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </Button>
        </form>

        <p className="mt-5 text-sm text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage
