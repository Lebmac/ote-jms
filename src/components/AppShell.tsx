import { ChevronDown, CircleHelp, LogOut, Menu, Search, Settings, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'

const pageLabels: Record<string, { title: string; eyebrow: string }> = {
  '/': { title: 'Operations overview', eyebrow: 'Workspace' },
  '/clients': { title: 'Clients', eyebrow: 'Client data' },
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, roles, signOut, isDemo } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const current = pageLabels[location.pathname] ?? pageLabels['/']
  const initials = (user?.user_metadata.full_name || user?.email || 'U')
    .split(/[ .@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase())
    .join('')

  return (
    <div className="app-layout">
      <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">F</div>
          <div><strong>Fieldwork</strong><span>Operations hub</span></div>
          <button className="icon-button sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <nav className="primary-nav" aria-label="Primary navigation">
          <span className="nav-caption">Workspace</span>
          <NavLink to="/" end onClick={() => setMobileOpen(false)}><span className="nav-dot" />Overview</NavLink>
          <NavLink to="/clients" onClick={() => setMobileOpen(false)}><span className="nav-dot" />Clients</NavLink>
          <span className="nav-caption nav-caption--spaced">Manage</span>
          <button disabled><span className="nav-dot" />Projects <em>Soon</em></button>
          <button disabled><span className="nav-dot" />Commercial <em>Soon</em></button>
          <button disabled><span className="nav-dot" />Delivery <em>Soon</em></button>
        </nav>

        <div className="sidebar-footer">
          {isDemo && <div className="demo-chip">Preview workspace</div>}
          <button className="user-menu" type="button">
            <span className="avatar">{initials}</span>
            <span className="user-menu-copy"><strong>{user?.user_metadata.full_name || 'Pilot user'}</strong><small>{roles.map((role) => role.label).join(', ') || 'Workspace member'}</small></span>
            <ChevronDown size={16} />
          </button>
          <button className="signout-link" onClick={() => void signOut()}><LogOut size={15} />Sign out</button>
        </div>
      </aside>

      {mobileOpen && <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
            <div><span>{current.eyebrow}</span><h1>{current.title}</h1></div>
          </div>
          <div className="topbar-actions">
            <button className="search-trigger"><Search size={17} /><span>Search workspace</span><kbd>⌘ K</kbd></button>
            <button className="icon-button" aria-label="Help"><CircleHelp size={19} /></button>
            <button className="icon-button" aria-label="Settings"><Settings size={19} /></button>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  )
}