/**
 * API client utilities for communicating with the FastAPI backend.
 */

const BASE_URL = '/api'

/**
 * Send a chat message and receive an AI response.
 * @param {object} params
 * @param {string} params.sessionId
 * @param {string} params.message
 * @param {Array}  params.history
 * @param {string} params.language
 */
export async function sendChatMessage({ sessionId, message, history = [], language = 'en' }) {
  const response = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      session_id: sessionId,
      message,
      history,
      language,
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.detail || `Chat request failed (${response.status})`)
  }

  return response.json()
}

/**
 * Upload a PDF or text file for ingestion.
 * @param {File}   file
 * @param {string} sourceName - optional display name
 */
export async function uploadFile(file, sourceName = '') {
  const form = new FormData()
  form.append('file', file)
  if (sourceName) form.append('source_name', sourceName)

  const response = await fetch(`${BASE_URL}/ingest/file`, {
    method: 'POST',
    body: form,
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.detail || `Upload failed (${response.status})`)
  }

  return response.json()
}

/**
 * Ingest a website URL.
 * @param {string} url
 * @param {string} sourceName
 */
export async function ingestURL(url, sourceName = '') {
  const response = await fetch(`${BASE_URL}/ingest/url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, source_name: sourceName || url }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.detail || `URL ingestion failed (${response.status})`)
  }

  return response.json()
}

/**
 * Fetch admin analytics summary.
 */
export async function fetchAnalytics() {
  const response = await fetch(`${BASE_URL}/admin/analytics`)
  if (!response.ok) throw new Error('Failed to fetch analytics')
  return response.json()
}

/**
 * Fetch Pinecone index stats.
 */
export async function fetchIndexStats() {
  const response = await fetch(`${BASE_URL}/admin/index-stats`)
  if (!response.ok) throw new Error('Failed to fetch index stats')
  return response.json()
}
