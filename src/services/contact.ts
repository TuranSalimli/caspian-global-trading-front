/** Sorğu endpointi (Swagger: POST /api/Inquiries) */
const INQUIRIES_URL = 'http://caspianglobaltrading.runasp.net/api/Inquiries'

export type ContactPayload = {
  name: string
  company: string
  email: string
  phone: string
  message: string
}

/** Sorğu formu — CreateInquiryDTO: fullName, company, email, phone, message */
export async function sendContact(payload: ContactPayload) {
  const res = await fetch(INQUIRIES_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName: payload.name, company: payload.company, email: payload.email, phone: payload.phone, message: payload.message }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return true
}
