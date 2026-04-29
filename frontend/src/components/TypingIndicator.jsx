/**
 * TypingIndicator — animated dots shown while AI is processing.
 */

import React from 'react'

export default function TypingIndicator() {
  return (
    <div style={s.wrapper}>
      <div style={s.bubble}>
        <span style={{ ...s.dot, animationDelay: '0ms' }} />
        <span style={{ ...s.dot, animationDelay: '180ms' }} />
        <span style={{ ...s.dot, animationDelay: '360ms' }} />
      </div>
      <span style={s.label}>AI is thinking…</span>
    </div>
  )
}

const s = {
  wrapper: {
    display:    'flex',
    alignItems: 'center',
    gap:        '8px',
    animation:  'fadeUp 0.2s ease both',
  },

  bubble: {
    display:      'flex',
    alignItems:   'center',
    gap:          '5px',
    padding:      '12px 16px',
    background:   'var(--bot-bubble)',
    border:       '1px solid var(--border)',
    borderRadius: '18px 18px 18px 4px',
  },

  dot: {
    display:         'block',
    width:           '6px',
    height:          '6px',
    borderRadius:    '50%',
    background:      'var(--accent)',
    animation:       'pulse 1.2s ease-in-out infinite',
    opacity:         0.6,
  },

  label: {
    fontSize: '12px',
    color:    'var(--text-3)',
  },
}
