/**
 * App — Root component. Renders the full chat interface.
 * Layout: fixed sidebar (branding + actions) + scrollable chat area + input bar.
 */

import React, { useState, useEffect, useRef } from 'react'
import MessageBubble  from './components/MessageBubble.jsx'
import ChatInput      from './components/ChatInput.jsx'
import TypingIndicator from './components/TypingIndicator.jsx'
import UploadPanel    from './components/UploadPanel.jsx'
import AdminDashboard from './components/AdminDashboard.jsx'
import { useChat }    from './hooks/useChat.js'

// Welcome message shown on first load
const WELCOME = {
  id:        'welcome',
  role:      'assistant',
  content:   "👋 Hello! I'm your AI support assistant. I can answer questions about our products and services using our knowledge base.\n\nHow can I help you today?",
  timestamp: new Date(),
}

export default function App() {
  const { messages, isLoading, sendMessage, clearChat, language, setLanguage } = useChat()
  const [showUpload, setShowUpload]   = useState(false)
  const [showAdmin, setShowAdmin]     = useState(false)
  const messagesEndRef                = useRef(null)

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const allMessages = messages.length === 0 ? [WELCOME] : messages

  return (
    <div style={s.root}>
      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside style={s.sidebar}>
        <div style={s.brand}>
          <div style={s.brandIcon}>✦</div>
          <div>
            <div style={s.brandName}>SupportAI</div>
            <div style={s.brandTag}>Powered by RAG</div>
          </div>
        </div>

        <div style={s.statusDot}>
          <span style={s.dot} />
          Online
        </div>

        <nav style={s.nav}>
          <button style={s.navBtn} onClick={() => setShowUpload(true)}>
            <span style={s.navIcon}>⬆</span>
            Ingest Docs
          </button>
          <button style={s.navBtn} onClick={() => setShowAdmin(true)}>
            <span style={s.navIcon}>📊</span>
            Analytics
          </button>
          <button style={{ ...s.navBtn, marginTop: 'auto' }} onClick={clearChat}>
            <span style={s.navIcon}>↺</span>
            New Chat
          </button>
        </nav>

        <div style={s.sidebarFooter}>
          <div style={s.footerLine}>RAG · OpenAI · Pinecone</div>
        </div>
      </aside>

      {/* ── Main chat area ─────────────────────────────────────── */}
      <main style={s.main}>
        {/* Header */}
        <header style={s.header}>
          <div>
            <div style={s.headerTitle}>Customer Support</div>
            <div style={s.headerSub}>Ask anything — I'll find the answer</div>
          </div>
          <div style={s.headerRight}>
            <div style={s.msgCount}>{messages.length} messages</div>
          </div>
        </header>

        {/* Messages */}
        <div style={s.messages}>
          {allMessages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <ChatInput
          onSend={sendMessage}
          isLoading={isLoading}
          language={language}
          onLanguageChange={setLanguage}
        />
      </main>

      {/* ── Modals ─────────────────────────────────────────────── */}
      {showUpload && <UploadPanel  onClose={() => setShowUpload(false)} />}
      {showAdmin  && <AdminDashboard onClose={() => setShowAdmin(false)} />}
    </div>
  )
}

const s = {
  root: {
    display:  'flex',
    height:   '100vh',
    overflow: 'hidden',
  },

  // ── Sidebar ──────────────────────────────────────────────────
  sidebar: {
    width:         '220px',
    flexShrink:    0,
    background:    'var(--surface)',
    borderRight:   '1px solid var(--border)',
    display:       'flex',
    flexDirection: 'column',
    padding:       '24px 16px',
    gap:           '20px',
  },

  brand: {
    display:    'flex',
    alignItems: 'center',
    gap:        '12px',
  },

  brandIcon: {
    width:          '36px',
    height:         '36px',
    borderRadius:   '10px',
    background:     'linear-gradient(135deg, var(--accent), var(--accent-2))',
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    fontSize:       '18px',
    color:          '#fff',
    flexShrink:     0,
    boxShadow:      '0 0 16px rgba(79,142,247,0.3)',
  },

  brandName: { fontSize: '15px', fontWeight: 700, color: 'var(--text-1)' },
  brandTag:  { fontSize: '10px', color: 'var(--text-3)', marginTop: '1px', fontFamily: 'var(--font-mono)' },

  statusDot: {
    display:    'flex',
    alignItems: 'center',
    gap:        '7px',
    fontSize:   '12px',
    color:      'var(--success)',
  },

  dot: {
    display:      'inline-block',
    width:        '7px',
    height:       '7px',
    borderRadius: '50%',
    background:   'var(--success)',
    boxShadow:    '0 0 6px var(--success)',
    animation:    'pulse 2s ease infinite',
  },

  nav: {
    display:       'flex',
    flexDirection: 'column',
    gap:           '6px',
    flex:          1,
  },

  navBtn: {
    display:      'flex',
    alignItems:   'center',
    gap:          '10px',
    padding:      '9px 12px',
    borderRadius: 'var(--radius-sm)',
    border:       '1px solid transparent',
    background:   'transparent',
    color:        'var(--text-2)',
    fontSize:     '13.5px',
    cursor:       'pointer',
    textAlign:    'left',
    transition:   'all 0.15s',
    fontFamily:   'var(--font-sans)',
  },

  navIcon: { fontSize: '14px', width: '20px', textAlign: 'center' },

  sidebarFooter: {
    paddingTop:  '16px',
    borderTop:   '1px solid var(--border)',
  },

  footerLine: {
    fontSize:   '10px',
    color:      'var(--text-3)',
    fontFamily: 'var(--font-mono)',
    lineHeight: 1.6,
  },

  // ── Main ─────────────────────────────────────────────────────
  main: {
    flex:          1,
    display:       'flex',
    flexDirection: 'column',
    overflow:      'hidden',
    background:    'var(--bg)',
  },

  header: {
    padding:        '16px 24px',
    borderBottom:   '1px solid var(--border)',
    display:        'flex',
    justifyContent: 'space-between',
    alignItems:     'center',
    background:     'var(--surface)',
  },

  headerTitle: { fontSize: '15px', fontWeight: 600, color: 'var(--text-1)' },
  headerSub:   { fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '12px' },

  msgCount: {
    fontSize:   '11px',
    color:      'var(--text-3)',
    fontFamily: 'var(--font-mono)',
    background: 'var(--surface-2)',
    border:     '1px solid var(--border)',
    padding:    '3px 8px',
    borderRadius: '20px',
  },

  messages: {
    flex:          1,
    overflowY:     'auto',
    padding:       '24px 28px',
    display:       'flex',
    flexDirection: 'column',
    gap:           '16px',
  },
}
