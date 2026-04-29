/**
 * MessageBubble — renders a single chat message with metadata.
 */

import React, { useState } from 'react'

const styles = {
  wrapper: (role) => ({
    display:       'flex',
    flexDirection: 'column',
    alignItems:    role === 'user' ? 'flex-end' : 'flex-start',
    animation:     'fadeUp 0.25s ease both',
    gap:           '6px',
  }),

  bubble: (role, isError, escalated) => ({
    maxWidth:      '78%',
    padding:       '12px 16px',
    borderRadius:  role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
    background:    isError
      ? 'rgba(240,82,82,0.12)'
      : escalated
      ? 'rgba(245,166,35,0.1)'
      : role === 'user'
      ? 'var(--user-bubble)'
      : 'var(--bot-bubble)',
    border:        `1px solid ${
      isError    ? 'rgba(240,82,82,0.3)'
      : escalated ? 'rgba(245,166,35,0.25)'
      : role === 'user' ? 'rgba(79,142,247,0.25)' : 'var(--border)'
    }`,
    color:         'var(--text-1)',
    fontSize:      '14.5px',
    lineHeight:    '1.65',
    whiteSpace:    'pre-wrap',
    wordBreak:     'break-word',
    boxShadow:     role === 'user' ? 'none' : 'var(--shadow-sm)',
  }),

  meta: {
    display:    'flex',
    alignItems: 'center',
    gap:        '8px',
    fontSize:   '11px',
    color:      'var(--text-3)',
    padding:    '0 4px',
  },

  confidenceBadge: (confidence) => ({
    padding:      '1px 7px',
    borderRadius: '20px',
    fontSize:     '10px',
    fontFamily:   'var(--font-mono)',
    background:   confidence >= 0.8 ? 'rgba(52,199,123,0.15)' : confidence >= 0.6 ? 'rgba(245,166,35,0.15)' : 'rgba(240,82,82,0.15)',
    color:        confidence >= 0.8 ? 'var(--success)' : confidence >= 0.6 ? 'var(--warning)' : 'var(--danger)',
    border:       `1px solid ${confidence >= 0.8 ? 'rgba(52,199,123,0.3)' : confidence >= 0.6 ? 'rgba(245,166,35,0.3)' : 'rgba(240,82,82,0.3)'}`,
  }),

  escalatedBadge: {
    padding:      '1px 7px',
    borderRadius: '20px',
    fontSize:     '10px',
    background:   'rgba(245,166,35,0.15)',
    color:        'var(--warning)',
    border:       '1px solid rgba(245,166,35,0.3)',
  },

  sourcesToggle: {
    background:   'none',
    border:       'none',
    color:        'var(--accent)',
    fontSize:     '11px',
    cursor:       'pointer',
    padding:      '0',
    fontFamily:   'var(--font-sans)',
  },

  sourcesPanel: {
    maxWidth:     '78%',
    background:   'var(--surface)',
    border:       '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    padding:      '10px 14px',
    fontSize:     '12px',
    color:        'var(--text-2)',
    animation:    'fadeIn 0.2s ease',
  },

  sourceItem: {
    padding:       '6px 0',
    borderBottom:  '1px solid var(--border-soft)',
    display:       'flex',
    gap:           '8px',
    alignItems:    'flex-start',
  },

  sourceScore: {
    fontFamily:  'var(--font-mono)',
    color:       'var(--accent)',
    fontSize:    '10px',
    whiteSpace:  'nowrap',
    paddingTop:  '2px',
  },
}

export default function MessageBubble({ message }) {
  const { role, content, confidence, escalated, sources, isError, timestamp } = message
  const [showSources, setShowSources] = useState(false)

  const time = timestamp
    ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : ''

  return (
    <div style={styles.wrapper(role)}>
      <div style={styles.bubble(role, isError, escalated)}>
        {content}
      </div>

      {/* Meta row — only for assistant messages */}
      {role === 'assistant' && (
        <div style={styles.meta}>
          <span>{time}</span>

          {confidence != null && !isError && (
            <span style={styles.confidenceBadge(confidence)}>
              {(confidence * 100).toFixed(0)}% confidence
            </span>
          )}

          {escalated && (
            <span style={styles.escalatedBadge}>⚡ Escalated</span>
          )}

          {sources && sources.length > 0 && (
            <button
              style={styles.sourcesToggle}
              onClick={() => setShowSources((s) => !s)}
            >
              {showSources ? '▲ Hide sources' : `▼ ${sources.length} source${sources.length > 1 ? 's' : ''}`}
            </button>
          )}
        </div>
      )}

      {/* Sources panel */}
      {showSources && sources?.length > 0 && (
        <div style={styles.sourcesPanel}>
          {sources.map((src, i) => (
            <div key={i} style={{ ...styles.sourceItem, ...(i === sources.length - 1 ? { borderBottom: 'none' } : {}) }}>
              <span style={styles.sourceScore}>{(src.score * 100).toFixed(0)}%</span>
              <div>
                <div style={{ color: 'var(--text-1)', fontWeight: 500, marginBottom: 2 }}>
                  {src.source}
                </div>
                <div style={{ color: 'var(--text-3)' }}>
                  {src.text.slice(0, 160)}…
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
