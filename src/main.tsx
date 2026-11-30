import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './state/AuthContext'
import './styles.css'

const app = (
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
)

const root = createRoot(document.getElementById('root')!)

function StrictModeWhenEnabled({ children }: { children: ReactNode }) {
  const strictModeEnabled = !import.meta.env.DEV

  return strictModeEnabled
    ? <StrictMode>{children}</StrictMode>
    : children
}

root.render(
  <StrictModeWhenEnabled>
    {app}
  </StrictModeWhenEnabled>
)