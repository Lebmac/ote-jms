import { AlertTriangle, Info, X } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import type { Client, ClientInput, ClientStatus } from '../types'

const emptyForm: ClientInput = { client_name: '', client_type: '', status: 'active', notes: '' }

type Props = {
  open: boolean
  client: Client | null
  saving: boolean
  onClose: () => void
  onSave: (input: ClientInput) => Promise<void>
}

export function ClientModal({ open, client, saving, onClose, onSave }: Props) {
  const [form, setForm] = useState<ClientInput>(emptyForm)

  useEffect(() => {
    setForm(client ? { client_name: client.client_name, client_type: client.client_type ?? '', status: client.status, notes: client.notes ?? '' } : emptyForm)
  }, [client, open])

  if (!open) return null

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void onSave({ ...form, client_name: form.client_name.trim(), client_type: form.client_type.trim(), notes: form.notes.trim() })
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="client-modal-title">
        <header className="modal-header"><div><span>{client ? 'UPDATE RECORD' : 'NEW RECORD'}</span><h2 id="client-modal-title">{client ? 'Edit client' : 'Add a client'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></header>
        <form onSubmit={submit}>
          <div className="modal-body">
            <div className="form-field form-field--full"><label htmlFor="client-name">Client name <em>Required</em></label><input id="client-name" autoFocus value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} placeholder="e.g. Northstar Fabrication" required maxLength={160} /></div>
            <div className="form-field"><label htmlFor="client-type">Client type</label><input id="client-type" value={form.client_type} onChange={(e) => setForm({ ...form, client_type: e.target.value })} placeholder="e.g. Industrial" maxLength={80} /></div>
            <div className="form-field"><label htmlFor="status">Status</label><select id="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ClientStatus })}><option value="active">Active</option><option value="prospect">Prospect</option><option value="on_hold">On hold</option><option value="archived">Archived</option></select></div>
            <div className="form-field form-field--full"><label htmlFor="notes">Operational notes</label><textarea id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Add non-sensitive context for the team…" maxLength={1000} rows={4} /></div>
            <div className="privacy-note"><AlertTriangle size={17} /><div><strong>Pilot data boundary</strong><span>Do not enter personal contact details or other sensitive information. Contact fields are intentionally hidden during the pilot.</span></div></div>
            {!client && <div className="ssid-note"><Info size={16} />A unique SSID will be assigned automatically when you save.</div>}
          </div>
          <footer className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={saving || !form.client_name.trim()}>{saving ? 'Saving…' : client ? 'Save changes' : 'Create client'}</button></footer>
        </form>
      </section>
    </div>
  )
}