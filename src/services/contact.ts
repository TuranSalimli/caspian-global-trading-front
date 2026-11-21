import { API_BASE } from './products'

export type ContactPayload = {
  name: string
  company: string
  email: string
  phone: string
  message: string
}

/** Sorğu formu — caspianglobaltrading.com-un istifadə etdiyi eyni endpoint */
export async function sendContact(payload: ContactPayload) {
  const res = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return true
}
