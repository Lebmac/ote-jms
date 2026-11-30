import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'

import { supabase } from '../lib/supabase'

export function ResetPasswordPage() {
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sessionReady, setSessionReady] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    const establishRecoverySession = async () => {
      if (!supabase) {
        setError('Supabase is not configured.')
        setCheckingSession(false)
        return
      }

      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')

      if (code) {
        const { error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code)

        if (exchangeError) {
          setError(exchangeError.message)
          setCheckingSession(false)
          return
        }

        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        )
      }

      const { data, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError) {
        setError(sessionError.message)
        setCheckingSession(false)
        return
      }

      if (!data.session) {
        setError(
          'Password recovery session is missing or expired. Please request a new recovery email.'
        )
        setCheckingSession(false)
        return
      }

      setSessionReady(true)
      setCheckingSession(false)
    }

    void establishRecoverySession()
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    if (!sessionReady) {
      setError(
        'Password recovery session is not ready. Please request a new recovery email.'
      )
      return
    }

    setSubmitting(true)

    const { error: updateError } =
      await supabase.auth.updateUser({
        password,
      })

    setSubmitting(false)

    if (updateError) {
      setError(updateError.message)
      return
    }

    navigate('/', { replace: true })
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <div className="login-brand">
          <div className="brand-mark brand-mark--inverse">F</div>
          <span>Fieldwork</span>
        </div>

        <div className="story-content">
          <p className="story-kicker">ACCOUNT SETUP</p>

          <h1>
            Set your <em>password.</em>
          </h1>

          <p>
            Create a password for your Fieldwork account to complete your
            workspace setup.
          </p>
        </div>

        <div className="story-footer">
          <span>PILOT ENVIRONMENT</span>
          <span>Secure by design</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-form-wrap">
          <div className="login-heading">
            <p>ACCOUNT SETUP</p>
            <h2>Create your password</h2>

            <span>
              {checkingSession
                ? 'Verifying your recovery link...'
                : 'Enter a password to activate your account.'}
            </span>
          </div>

          <form onSubmit={submit}>
            <label>
              New password

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter a new password"
                required
                minLength={8}
                autoComplete="new-password"
                disabled={!sessionReady}
              />
            </label>

            <label>
              Confirm password

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your new password"
                required
                minLength={8}
                autoComplete="new-password"
                disabled={!sessionReady}
              />
            </label>

            {error && (
              <div className="form-error">
                {error}
              </div>
            )}

            <button
              className="primary-button login-button"
              type="submit"
              disabled={
                submitting ||
                checkingSession ||
                !sessionReady
              }
            >
              {checkingSession
                ? 'Verifying recovery link...'
                : submitting
                  ? 'Setting password...'
                  : 'Set password'}

              <LockKeyhole size={17} />
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}