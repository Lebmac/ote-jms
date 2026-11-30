import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ClientsPage } from './pages/ClientsPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { useAuth } from './state/AuthContext'

function PrivateRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="brand-mark brand-mark--large">F</div>
        <div className="loading-bar">
          <span />
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}

export default function App() {
  const { user, loading } = useAuth()

  return (
    <Routes>
      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

      <Route
        path="/login"
        element={
          !loading && user
            ? <Navigate to="/" replace />
            : <LoginPage />
        }
      />

      <Route
        path="/*"
        element={<PrivateRoutes />}
      />
    </Routes>
  )
}