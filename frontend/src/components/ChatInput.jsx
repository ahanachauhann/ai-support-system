/**
 * ChatInput — message input bar with send button and language selector.
 */

import React, { useState, useRef, useEffect } from 'react'

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
  { code: 'de', label: 'DE' },
  { code: 'hi', label: 'HI' },
  { code: 'ar', label: 'AR' },
  { code: 'zh', label: 'ZH' },
  { code: 'ja', label: 'JA' },
]

export default function ChatInput({ onSend, isLoading, language, onLanguageChange }) {
  const [text, setText] = useState('')
  const textareaRef     = useRef(null)

  // Auto-grow textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'
  }, [text])

  const handleSend = () => {
    if (!text.trim() || isLoading) return
    onSend(text)
    setText('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div style={s.wrapper}>
      <div style={s.inner}>
        {/* Language selector */}
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          style={s.langSelect}
          title="Select language"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>{l.label}</option>
          ))}
        </select>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask anything…"
          style={s.textarea}
          rows={1}
          disabled={isLoading}
        />

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!text.trim() || isLoading}
          style={s.sendBtn(!!text.trim() && !isLoading)}
          title="Send message (Enter)"
        >
          {isLoading ? (
            <span style={s.spinner} />
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
      </div>

      <div style={s.hint}>
        Press <kbd style={s.kbd}>Enter</kbd> to send · <kbd style={s.kbd}>Shift+Enter</kbd> for new line
      </div>
    </div>
  )
}

const s = {
  wrapper: {
    padding:       '12px 20px 16px',
    borderTop:     '1px solid var(--border)',
    background:    'var(--surface)',
  },

  inner: {
    display:       'flex',
    alignItems:    'flex-end',
    gap:           '8px',
    background:    'var(--surface-2)',
    border:        '1px solid var(--border)',
    borderRadius:  'var(--radius)',
    padding:       '8px 8px 8px 12px',
    transition:    'border-color 0.2s',
  },

  langSelect: {
    background:   'var(--border)',
    border:       'none',
    borderRadius: 'var(--radius-sm)',
    color:        'var(--text-2)',
    fontSize:     '11px',
    fontFamily:   'var(--font-mono)',
    padding:      '4px 6px',
    cursor:       'pointer',
    outline:      'none',
    height:       '28px',
    flexShrink:   0,
  },

  textarea: {
    flex:          1,
    background:    'transparent',
    border:        'none',
    outline:       'none',
    color:         'var(--text-1)',
    fontSize:      '14.5px',
    fontFamily:    'var(--font-sans)',
    resize:        'none',
    lineHeight:    '1.6',
    paddingTop:    '4px',
    maxHeight:     '140px',
    overflowY:     'auto',
  },

  sendBtn: (active) => ({
    width:        '36px',
    height:       '36px',
    borderRadius: 'var(--radius-sm)',
    border:       'none',
    background:   active ? 'var(--accent)' : 'var(--border)',
    color:        active ? '#fff' : 'var(--text-3)',
    cursor:       active ? 'pointer' : 'not-allowed',
    display:      'flex',
    alignItems:   'center',
    justifyContent: 'center',
    transition:   'all 0.15s ease',
    flexShrink:   0,
    boxShadow:    active ? '0 0 12px rgba(79,142,247,0.35)' : 'none',
  }),

  spinner: {
    display:      'inline-block',
    width:        '14px',
    height:       '14px',
    border:       '2px solid rgba(255,255,255,0.3)',
    borderTop:    '2px solid white',
    borderRadius: '50%',
    animation:    'spin 0.7s linear infinite',
  },

  hint: {
    fontSize:    '11px',
    color:       'var(--text-3)',
    marginTop:   '8px',
    textAlign:   'center',
  },

  kbd: {
    background:   'var(--border)',
    border:       '1px solid var(--border-soft)',
    borderRadius: '3px',
    padding:      '1px 5px',
    fontSize:     '10px',
    fontFamily:   'var(--font-mono)',
  },
}
