import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function OAuthCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { completeOAuthLogin } = useAuth()
  const [error, setError] = useState('')
  const token = searchParams.get('token')

  useEffect(() => {
    if (!token) {
      return
    }

    completeOAuthLogin(token)
      .then(() => {
        navigate('/', { replace: true })
      })
      .catch((requestError) => {
        setError(requestError.message || 'Unable to complete authentication. Please try again.')
      })
  }, [completeOAuthLogin, navigate, token])

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f2e9] px-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 shadow-lg">
          <h1 className="text-lg font-semibold text-rose-700">Social Login Failed</h1>
          <p className="mt-2 text-sm text-rose-600">Authentication token was not provided. Please try signing in again.</p>
          <Link
            to="/login"
            className="mt-4 inline-flex rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            Return to login
          </Link>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f2e9] px-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 shadow-lg">
          <h1 className="text-lg font-semibold text-rose-700">Social Login Failed</h1>
          <p className="mt-2 text-sm text-rose-600">{error}</p>
          <Link
            to="/login"
            className="mt-4 inline-flex rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            Return to login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f2e9] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#e8dbc8] bg-white p-6 text-center shadow-lg">
        <p className="text-sm font-medium text-[#7a6451]">Completing your secure sign in...</p>
      </div>
    </div>
  )
}

export default OAuthCallbackPage
