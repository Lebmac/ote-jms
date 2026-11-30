import { ArrowRight, Check, LockKeyhole } from 'lucide-react'
import { FormEvent, useState } from 'react'

import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { useAuth } from '../state/AuthContext'

export function LoginPage() {
  const { signIn, enterDemo } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [recovering, setRecovering] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()

    setError('')
    setMessage('')
    setSubmitting(true)

    const signInError = await signIn(email, password)

    if (signInError) {
      setError(signInError)
    }

    setSubmitting(false)
  }

  const resetPassword = async () => {
    setError('')
    setMessage('')

    if (!email) {
      setError('Enter your work email address first.')
      return
    }

    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    setRecovering(true)

    const { error: resetError } =
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}reset-password`,
      })

    setRecovering(false)

    if (resetError) {
      setError(resetError.message)
      return
    }

    setMessage(
      'Password recovery email sent. Check your inbox and follow the link to set your password.'
    )
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <div className="login-brand">
          <div className="brand-mark brand-mark--inverse">F</div>
          <span>Fieldwork</span>
        </div>

        <div className="story-content">
          <p className="story-kicker">ONE CONNECTED WORKSPACE</p>

          <h1>
            Make operational work <em>visible.</em>
          </h1>

          <p>
            Plan, price and deliver with one source of truth—built for teams
            who need clarity without the noise.
          </p>

          <ul>
            <li>
              <span><Check size={16} /></span>
              Structured client and project records
            </li>

            <li>
              <span><Check size={16} /></span>
              Role-based access for every team
            </li>

            <li>
              <span><Check size={16} /></span>
              A foundation that grows with your workflows
            </li>
          </ul>
        </div>

        <div className="story-footer">
          <span>PILOT ENVIRONMENT</span>
          <span>Secure by design</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-form-wrap">

          <div className="login-heading">
            <span className="mobile-login-brand">
              <span className="brand-mark">F</span>
              Fieldwork
            </span>

            <p>WELCOME BACK</p>
            <h2>Sign in to your workspace</h2>
            <span>Enter your work credentials to continue.</span>
          </div>

          <form onSubmit={submit}>
            <label>
              Work email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                autoComplete="email"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
            </label>

            {error && (
              <div className="form-error">
                {error}
              </div>
            )}

            {message && (
              <div className="form-success">
                {message}
              </div>
            )}

            <button
              className="primary-button login-button"
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
            >
              {submitting ? 'Signing in...' : 'Sign in'}
              <ArrowRight size={17} />
            </button>

            <button
              className="secondary-button"
              type="button"
              onClick={resetPassword}
              disabled={recovering || !isSupabaseConfigured}
            >
              {recovering
                ? 'Sending recovery email...'
                : 'Forgot password?'}
            </button>
          </form>

          {!isSupabaseConfigured && (
            <div className="preview-panel">
              <div>
                <strong>Preview the pilot</strong>
                <span>
                  Supabase credentials have not been added yet.
                </span>
              </div>

              <button
                className="secondary-button"
                type="button"
                onClick={enterDemo}
              >
                Enter preview
              </button>
            </div>
          )}

          <div className="security-note">
            <LockKeyhole size={15} />
            <span>
              Protected by Supabase authentication. Contact your workspace
              administrator if you need access.
            </span>
          </div>

        </div>
      </section>
    </main>
  )
}