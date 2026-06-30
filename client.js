const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export async function analyzeCase({ text, language, files }) {
  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language, files }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Something went wrong.' }))
    throw new Error(err.detail || 'Something went wrong.')
  }
  return res.json()
}

export function fileToAttachment(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = reader.result.split(',')[1]
      resolve({ name: file.name, mime_type: file.type || 'application/octet-stream', data_base64: base64 })
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
