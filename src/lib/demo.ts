import type { Client } from '../types'

const KEY = 'fieldwork-demo-clients'

const seedClients: Client[] = [
  {
    id: 'demo-1',
    ssid: 'CL-001001',
    client_name: 'Northstar Fabrication',
    client_type: 'Industrial',
    status: 'active',
    notes: 'Pilot account for the workshop planning stream.',
    created_at: '2026-11-12T03:20:00.000Z',
    updated_at: '2026-11-22T01:10:00.000Z',
  },
  {
    id: 'demo-2',
    ssid: 'CL-001002',
    client_name: 'Cobalt Infrastructure',
    client_type: 'Infrastructure',
    status: 'prospect',
    notes: 'Qualification in progress. No contact details stored.',
    created_at: '2026-11-18T02:30:00.000Z',
    updated_at: '2026-11-18T02:30:00.000Z',
  },
  {
    id: 'demo-3',
    ssid: 'CL-001003',
    client_name: 'Aperture Engineering',
    client_type: 'Engineering',
    status: 'on_hold',
    notes: 'Awaiting revised scope.',
    created_at: '2026-11-20T05:45:00.000Z',
    updated_at: '2026-11-26T06:15:00.000Z',
  },
]

export function getDemoClients(): Client[] {
  const stored = localStorage.getItem(KEY)
  if (!stored) {
    localStorage.setItem(KEY, JSON.stringify(seedClients))
    return seedClients
  }
  return JSON.parse(stored) as Client[]
}

export function saveDemoClients(clients: Client[]) {
  localStorage.setItem(KEY, JSON.stringify(clients))
}

export function nextDemoSsid(clients: Client[]) {
  const max = clients.reduce((current, client) => {
    const value = Number(client.ssid.replace('CL-', ''))
    return Number.isFinite(value) ? Math.max(current, value) : current
  }, 1000)
  return `CL-${String(max + 1).padStart(6, '0')}`
}