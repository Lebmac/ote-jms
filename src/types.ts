export type ClientStatus = 'active' | 'prospect' | 'on_hold' | 'archived'

export interface Client {
  id: string
  ssid: string
  client_name: string
  client_type: string | null
  status: ClientStatus
  notes: string | null
  created_at: string
  updated_at: string
}

export interface ClientInput {
  client_name: string
  client_type: string
  status: ClientStatus
  notes: string
}

export interface UserRole {
  id: string
  name: string
  label: string
}