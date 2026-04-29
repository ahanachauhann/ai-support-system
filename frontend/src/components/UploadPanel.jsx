/**
 * UploadPanel — drag-and-drop file upload + URL ingestion.
 */

import React, { useState, useRef } from 'react'
import { uploadFile, ingestURL } from '../utils/api'

export default function UploadPanel({ onClose }) {
  const [mode, setMode]         = useState('file') // 'file' | 'url'
  const [status, setStatus]     = useState(null)   // null | 'loading' | 'success' | 'error'
  const [message, setMessage]   = useState('')
  const [dragging, setDragging] = useState(false)
  const [url, setUrl]           = useState('')
  const fileRef                 = useRef()

  const handleFile = async (file) => {
    if (!file) return
    setStatus('loading')
    setMessage(`Uploading ${file.name}…`)
    try {
      const data = await uploadFile(file, file.name)
      setStatus('success')
      setMessage(`✓ Indexed ${data.chunks_indexed} chunks from "${data.source_name}"`)
    } catch (e) {
      setStatus('error')
      setMessage(`✗ ${e.message}`)
    }
  }

  const handleURL = async () => {
    if (!url.trim()) return
    setStatus('loading')
    setMessage(`Fetching ${url}…`)
    try {
      const data = await ingestURL(url.trim())
      setStatus('success')
      setMessage(`✓ Indexed ${data.chunks_indexed} chunks from "${data.source_name}"`)
      setUrl('')
    } catch (e) {
      setStatus('error')
      setMessage(`✗ ${e.message}`)
    }
  }

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.panel} onClick={(e) => e.stopPropagation()}>
        <div style={s.header}>
          <h3 style={s.title}>Ingest Knowledge</h3>
          <button style={s.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Mode tabs */}
        <div style={s.tabs}>
          {['file', 'url'].map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setStatus(null) }}
              style={s.tab(mode === m)}
            >
              {m === 'file' ? '📄 File Upload' : '🌐 Website URL'}
            </button>
          ))}
        </div>

        {mode === 'file' ? (
          <div
            style={s.dropZone(dragging)}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
            onClick={() => fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.txt"
              style={{ display: 'none' }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
            <div style={s.dropIcon}>📎</div>
            <div style={s.dropText}>Drag & drop PDF or TXT</div>
            <div style={s.dropSub}>or click to browse</div>
          </div>
        ) : (
          <div style={s.urlRow}>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-website.com/faq"
              style={s.urlInput}
              onKeyDown={(e) => e.key === 'Enter' && handleURL()}
            />
            <button
              onClick={handleURL}
              disabled={!url.trim() || status === 'loading'}
              style={s.urlBtn}
            >
              Ingest
            </button>
          </div>
        )}

        {/* Status message */}
        {status && (
          <div style={s.statusMsg(status)}>
            {status === 'loading' && <span style={s.spinner} />}
            {message}
          </div>
        )}
      </div>
    </div>
  )
}

const s = {
  overlay: {
    position:   'fixed',
    inset:      0,
    background: 'rgba(0,0,0,0.6)',
    display:    'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex:     1000,
    animation:  'fadeIn 0.15s ease',
    backdropFilter: 'blur(4px)',
  },

  panel: {
    width:        '440px',
    background:   'var(--surface)',
    border:       '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding:      '24px',
    boxShadow:    'var(--shadow-md)',
    animation:    'fadeUp 0.2s ease',
  },

  header: {
    display:        'flex',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:   '20px',
  },

  title: {
    fontSize:   '16px',
    fontWeight: 600,
    color:      'var(--text-1)',
  },

  closeBtn: {
    background: 'none',
    border:     'none',
    color:      'var(--text-3)',
    cursor:     'pointer',
    fontSize:   '16px',
    padding:    '4px 8px',
    borderRadius: 'var(--radius-sm)',
  },

  tabs: {
    display:      'flex',
    gap:          '8px',
    marginBottom: '20px',
  },

  tab: (active) => ({
    flex:         1,
    padding:      '8px 12px',
    borderRadius: 'var(--radius-sm)',
    border:       `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
    background:   active ? 'var(--accent-glow)' : 'transparent',
    color:        active ? 'var(--accent)' : 'var(--text-2)',
    cursor:       'pointer',
    fontSize:     '13px',
    transition:   'all 0.15s',
  }),

  dropZone: (dragging) => ({
    border:         `2px dashed ${dragging ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius:   'var(--radius)',
    padding:        '40px 20px',
    textAlign:      'center',
    cursor:         'pointer',
    background:     dragging ? 'var(--accent-glow)' : 'var(--surface-2)',
    transition:     'all 0.2s',
  }),

  dropIcon: { fontSize: '32px', marginBottom: '12px' },
  dropText: { color: 'var(--text-1)', fontWeight: 500, marginBottom: '4px' },
  dropSub:  { color: 'var(--text-3)', fontSize: '13px' },

  urlRow: {
    display: 'flex',
    gap:     '8px',
  },

  urlInput: {
    flex:        1,
    background:  'var(--surface-2)',
    border:      '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    color:       'var(--text-1)',
    fontSize:    '13.5px',
    padding:     '10px 12px',
    outline:     'none',
    fontFamily:  'var(--font-sans)',
  },

  urlBtn: {
    background:   'var(--accent)',
    border:       'none',
    borderRadius: 'var(--radius-sm)',
    color:        '#fff',
    padding:      '10px 18px',
    cursor:       'pointer',
    fontSize:     '13.5px',
    fontWeight:   500,
  },

  statusMsg: (status) => ({
    marginTop:    '16px',
    padding:      '10px 14px',
    borderRadius: 'var(--radius-sm)',
    fontSize:     '13px',
    display:      'flex',
    alignItems:   'center',
    gap:          '8px',
    background:   status === 'success' ? 'rgba(52,199,123,0.1)' : status === 'error' ? 'rgba(240,82,82,0.1)' : 'rgba(79,142,247,0.1)',
    color:        status === 'success' ? 'var(--success)' : status === 'error' ? 'var(--danger)' : 'var(--accent)',
    border:       `1px solid ${status === 'success' ? 'rgba(52,199,123,0.3)' : status === 'error' ? 'rgba(240,82,82,0.3)' : 'rgba(79,142,247,0.3)'}`,
  }),

  spinner: {
    display:      'inline-block',
    width:        '12px',
    height:       '12px',
    border:       '2px solid rgba(79,142,247,0.3)',
    borderTop:    '2px solid var(--accent)',
    borderRadius: '50%',
    animation:    'spin 0.7s linear infinite',
    flexShrink:   0,
  },
}
