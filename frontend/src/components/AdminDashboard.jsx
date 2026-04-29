/**
 * AdminDashboard — analytics panel for monitoring system performance.
 */

import React, { useEffect, useState } from 'react'
import { fetchAnalytics, fetchIndexStats } from '../utils/api'

export default function AdminDashboard({ onClose }) {
  const [analytics, setAnalytics] = useState(null)
  const [indexStats, setIndexStats] = useState(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const [a, i] = await Promise.all([fetchAnalytics(), fetchIndexStats()])
        setAnalytics(a)
        setIndexStats(i)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.panel} onClick={(e) => e.stopPropagation()}>
        <div style={s.header}>
          <div>
            <h2 style={s.title}>Admin Dashboard</h2>
            <p style={s.subtitle}>System analytics & monitoring</p>
          </div>
          <button style={s.closeBtn} onClick={onClose}>✕</button>
        </div>

        {loading && <div style={s.center}>Loading analytics…</div>}
        {error   && <div style={{ ...s.center, color: 'var(--danger)' }}>{error}</div>}

        {analytics && (
          <>
            {/* Stats grid */}
            <div style={s.grid}>
              <StatCard
                label="Total Queries"
                value={analytics.total_queries}
                icon="💬"
              />
              <StatCard
                label="Escalated"
                value={analytics.escalated_queries}
                icon="⚡"
                color="var(--warning)"
              />
              <StatCard
                label="Avg Confidence"
                value={`${(analytics.avg_confidence * 100).toFixed(1)}%`}
                icon="🎯"
                color={analytics.avg_confidence >= 0.7 ? 'var(--success)' : 'var(--warning)'}
              />
              {indexStats && (
                <StatCard
                  label="Vectors Indexed"
                  value={indexStats.total_vectors?.toLocaleString() ?? '—'}
                  icon="🗂️"
                  color="var(--accent)"
                />
              )}
            </div>

            {/* Languages */}
            {Object.keys(analytics.top_languages).length > 0 && (
              <div style={s.section}>
                <h4 style={s.sectionTitle}>Top Languages</h4>
                <div style={s.langRow}>
                  {Object.entries(analytics.top_languages).map(([lang, count]) => (
                    <div key={lang} style={s.langBadge}>
                      <span style={s.langCode}>{lang.toUpperCase()}</span>
                      <span style={s.langCount}>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent queries */}
            <div style={s.section}>
              <h4 style={s.sectionTitle}>Recent Queries</h4>
              <div style={s.queryList}>
                {analytics.recent_logs.length === 0 && (
                  <div style={s.empty}>No queries yet.</div>
                )}
                {analytics.recent_logs.map((log, i) => (
                  <div key={i} style={s.queryItem}>
                    <div style={s.queryTop}>
                      <span style={s.queryText}>{log.query.slice(0, 100)}{log.query.length > 100 ? '…' : ''}</span>
                      <div style={s.queryMeta}>
                        <span style={s.confBadge(log.confidence)}>
                          {(log.confidence * 100).toFixed(0)}%
                        </span>
                        {log.escalated && <span style={s.escBadge}>ESC</span>}
                      </div>
                    </div>
                    <div style={s.queryTime}>
                      {new Date(log.timestamp).toLocaleString()} · {log.language}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, color = 'var(--text-1)' }) {
  return (
    <div style={card.wrapper}>
      <div style={card.icon}>{icon}</div>
      <div style={{ ...card.value, color }}>{value}</div>
      <div style={card.label}>{label}</div>
    </div>
  )
}

const s = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.65)',
    display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end',
    zIndex: 1000,
    animation: 'fadeIn 0.15s ease',
    backdropFilter: 'blur(4px)',
  },
  panel: {
    width: '560px', height: '100%',
    background: 'var(--surface)',
    borderLeft: '1px solid var(--border)',
    overflowY: 'auto',
    padding: '28px 24px',
    animation: 'slideIn 0.25s ease',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: '28px',
  },
  title:    { fontSize: '20px', fontWeight: 600, color: 'var(--text-1)' },
  subtitle: { fontSize: '13px', color: 'var(--text-3)', marginTop: '2px' },
  closeBtn: {
    background: 'none', border: 'none', color: 'var(--text-3)',
    cursor: 'pointer', fontSize: '18px', padding: '4px 8px',
  },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' },
  section: { marginBottom: '24px' },
  sectionTitle: { fontSize: '12px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' },
  langRow: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  langBadge: { display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '4px 10px' },
  langCode: { fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontWeight: 600 },
  langCount: { fontSize: '11px', color: 'var(--text-3)' },
  queryList: { display: 'flex', flexDirection: 'column', gap: '8px' },
  queryItem: { background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' },
  queryTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' },
  queryText: { fontSize: '13px', color: 'var(--text-1)', flex: 1 },
  queryMeta: { display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0 },
  queryTime: { fontSize: '11px', color: 'var(--text-3)' },
  confBadge: (c) => ({
    fontSize: '10px', fontFamily: 'var(--font-mono)',
    padding: '1px 6px', borderRadius: '20px',
    background: c >= 0.7 ? 'rgba(52,199,123,0.15)' : 'rgba(245,166,35,0.15)',
    color: c >= 0.7 ? 'var(--success)' : 'var(--warning)',
  }),
  escBadge: { fontSize: '10px', fontFamily: 'var(--font-mono)', padding: '1px 6px', borderRadius: '20px', background: 'rgba(245,166,35,0.15)', color: 'var(--warning)' },
  center: { textAlign: 'center', padding: '40px', color: 'var(--text-2)' },
  empty: { color: 'var(--text-3)', fontSize: '13px', padding: '12px 0' },
}

const card = {
  wrapper: { background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 18px' },
  icon:    { fontSize: '22px', marginBottom: '10px' },
  value:   { fontSize: '26px', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '4px' },
  label:   { fontSize: '12px', color: 'var(--text-3)' },
}
