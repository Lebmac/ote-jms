import { AlertCircle, ArrowDownUp, Building2, CheckCircle2, ChevronDown, MoreHorizontal, Pencil, Plus, Search, Trash2, UsersRound, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ClientModal } from '../components/ClientModal'
import { getDemoClients, nextDemoSsid, saveDemoClients } from '../lib/demo'
import { supabase } from '../lib/supabase'
import { useAuth } from '../state/AuthContext'
import type { Client, ClientInput, ClientStatus } from '../types'

const statusLabel: Record<ClientStatus, string> = { active: 'Active', prospect: 'Prospect', on_hold: 'On hold', archived: 'Archived' }

export function ClientsPage() {
  const { isDemo, canManageClients } = useAuth()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | ClientStatus>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<Client | null>(null)
  const [toast, setToast] = useState('')

  const loadClients = useCallback(async () => {
    setLoading(true)
    setError('')
    if (isDemo) {
      setClients(getDemoClients())
      setLoading(false)
      return
    }
    if (!supabase) return
    const { data, error: loadError } = await supabase.from('clients').select('*').order('updated_at', { ascending: false })
    if (loadError) setError(loadError.message)
    else setClients((data ?? []) as Client[])
    setLoading(false)
  }, [isDemo])

  useEffect(() => { void loadClients() }, [loadClients])
  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(id)
  }, [toast])

  const visible = useMemo(() => clients.filter((client) => {
    const matchesStatus = status === 'all' || client.status === status
    const haystack = `${client.client_name} ${client.ssid} ${client.client_type ?? ''}`.toLowerCase()
    return matchesStatus && haystack.includes(query.toLowerCase())
  }), [clients, query, status])

  const saveClient = async (input: ClientInput) => {
    setSaving(true)
    setError('')
    if (isDemo) {
      const now = new Date().toISOString()
      const next = editing
        ? clients.map((client) => client.id === editing.id ? { ...client, ...input, client_type: input.client_type || null, notes: input.notes || null, updated_at: now } : client)
        : [{ id: crypto.randomUUID(), ssid: nextDemoSsid(clients), ...input, client_type: input.client_type || null, notes: input.notes || null, created_at: now, updated_at: now }, ...clients]
      setClients(next)
      saveDemoClients(next)
    } else if (supabase) {
      const payload = { ...input, client_type: input.client_type || null, notes: input.notes || null }
      const result = editing
        ? await supabase.from('clients').update(payload).eq('id', editing.id).select().single()
        : await supabase.from('clients').insert(payload).select().single()
      if (result.error) {
        setError(result.error.message)
        setSaving(false)
        return
      }
      await loadClients()
    }
    setSaving(false)
    setModalOpen(false)
    setEditing(null)
    setToast(editing ? 'Client updated' : 'Client created')
  }

  const deleteClient = async () => {
    if (!deleting) return
    if (isDemo) {
      const next = clients.filter((client) => client.id !== deleting.id)
      setClients(next)
      saveDemoClients(next)
    } else if (supabase) {
      const { error: deleteError } = await supabase.from('clients').delete().eq('id', deleting.id)
      if (deleteError) { setError(deleteError.message); return }
      await loadClients()
    }
    setDeleting(null)
    setToast('Client deleted')
  }

  const activeCount = clients.filter((client) => client.status === 'active').length
  const prospectCount = clients.filter((client) => client.status === 'prospect').length

  return (
    <div className="clients-page">
      <section className="clients-hero">
        <div><p className="eyebrow">CLIENT REGISTER</p><h2>A clear view of every client.</h2><span>Maintain the core records that connect your future commercial and delivery workflows.</span></div>
        {canManageClients && <button className="primary-button" onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={17} />New client</button>}
      </section>

      <section className="metric-row">
        <article><span className="metric-icon metric-icon--dark"><Building2 size={18} /></span><div><small>Total clients</small><strong>{clients.length}</strong></div></article>
        <article><span className="metric-icon metric-icon--green"><CheckCircle2 size={18} /></span><div><small>Active</small><strong>{activeCount}</strong></div></article>
        <article><span className="metric-icon metric-icon--blue"><UsersRound size={18} /></span><div><small>Prospects</small><strong>{prospectCount}</strong></div></article>
        <article className="privacy-metric"><span className="metric-icon metric-icon--amber"><AlertCircle size={18} /></span><div><small>Pilot policy</small><strong>No sensitive data</strong></div></article>
      </section>

      {error && <div className="error-banner"><AlertCircle size={17} /><span>{error}</span><button onClick={() => setError('')}><X size={16} /></button></div>}

      <section className="data-card">
        <div className="table-toolbar">
          <div className="table-search"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by client name or SSID…" />{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>}</div>
          <div className="table-filters"><label><span>Status</span><select value={status} onChange={(e) => setStatus(e.target.value as 'all' | ClientStatus)}><option value="all">All statuses</option><option value="active">Active</option><option value="prospect">Prospect</option><option value="on_hold">On hold</option><option value="archived">Archived</option></select><ChevronDown size={14} /></label><button className="sort-button"><ArrowDownUp size={15} />Recently updated</button></div>
        </div>

        <div className="table-wrap">
          <table>
            <thead><tr><th>Client</th><th>SSID</th><th>Type</th><th>Status</th><th>Last updated</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {loading ? Array.from({ length: 3 }).map((_, index) => <tr className="skeleton-row" key={index}><td colSpan={6}><span /></td></tr>) : visible.map((client) => (
                <tr key={client.id}>
                  <td><div className="client-name-cell"><span>{client.client_name.slice(0, 2).toUpperCase()}</span><div><strong>{client.client_name}</strong><small>{client.notes || 'No notes added'}</small></div></div></td>
                  <td><code>{client.ssid}</code></td>
                  <td>{client.client_type || <span className="muted">Not set</span>}</td>
                  <td><span className={`status-badge status-badge--${client.status}`}><i />{statusLabel[client.status]}</span></td>
                  <td>{new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(client.updated_at))}</td>
                  <td>{canManageClients ? <div className="row-actions"><button onClick={() => { setEditing(client); setModalOpen(true) }} aria-label={`Edit ${client.client_name}`}><Pencil size={15} /></button><button className="danger-action" onClick={() => setDeleting(client)} aria-label={`Delete ${client.client_name}`}><Trash2 size={15} /></button></div> : <MoreHorizontal size={18} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && visible.length === 0 && <div className="empty-state"><span><Search size={22} /></span><h3>No clients found</h3><p>Try another search or status filter.</p></div>}
        </div>
        <footer className="table-footer"><span>Showing {visible.length} of {clients.length} clients</span><span>Contact data is excluded from this pilot</span></footer>
      </section>

      <ClientModal open={modalOpen} client={editing} saving={saving} onClose={() => { setModalOpen(false); setEditing(null) }} onSave={saveClient} />

      {deleting && <div className="modal-backdrop"><section className="confirm-dialog" role="alertdialog"><span className="confirm-icon"><Trash2 size={20} /></span><h2>Delete client?</h2><p>This will permanently remove <strong>{deleting.client_name}</strong> and its SSID <code>{deleting.ssid}</code>.</p><div><button className="secondary-button" onClick={() => setDeleting(null)}>Cancel</button><button className="danger-button" onClick={() => void deleteClient()}>Delete client</button></div></section></div>}
      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  )
}