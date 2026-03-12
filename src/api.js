const BASE = '/api'

export async function testConnection() {
  const r = await fetch(`${BASE}/test-connection`)
  return r.json()
}

export async function fetchTables() {
  const r = await fetch(`${BASE}/tables`)
  return r.json()
}

export async function fetchSchema() {
  const r = await fetch(`${BASE}/schema`)
  return r.json()
}

export async function sendChat(message, history) {
  const r = await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history })
  })
  if (!r.ok) throw new Error(`Server error: ${r.status}`)
  return r.json()
}
