import { useState, useEffect } from 'react'
import { testConnection, fetchTables } from '../api'

const styles = {
  sidebar: {
    width: '272px', minWidth: '272px',
    background: 'var(--surface)',
    borderRight: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column',
    height: '100%',
  },
  header: {
    padding: '22px 18px 16px',
    borderBottom: '1px solid var(--border)',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '3px' },
  logoIcon: {
    width: '38px', height: '38px',
    background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
    borderRadius: '11px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '20px', flexShrink: 0,
  },
  logoText: {
    fontSize: '21px', fontWeight: '700',
    background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.3px',
  },
  logoSub: {
    fontSize: '10.5px', color: 'var(--muted)',
    fontFamily: 'var(--font-mono)', marginLeft: '48px',
    letterSpacing: '0.05em',
  },
  connBox: {
    margin: '14px 16px',
    padding: '9px 13px',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    display: 'flex', alignItems: 'center', gap: '8px',
    cursor: 'pointer',
    transition: 'border-color .2s',
  },
  dot: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0, transition: 'background .3s' },
  sectionLabel: {
    padding: '10px 18px 6px',
    fontSize: '10px', fontWeight: '600',
    letterSpacing: '0.12em', color: 'var(--muted)',
    textTransform: 'uppercase',
  },
  tableList: { flex: 1, overflowY: 'auto', padding: '0 10px' },
  tableItem: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '8px 10px', borderRadius: '8px',
    fontSize: '13px', cursor: 'pointer',
    transition: 'background .15s', color: 'var(--text)',
    userSelect: 'none',
  },
  tableRows: {
    marginLeft: 'auto', fontSize: '10px',
    color: 'var(--muted)', fontFamily: 'var(--font-mono)',
  },
  footer: {
    padding: '14px 18px',
    borderTop: '1px solid var(--border)',
    fontSize: '11px', color: 'var(--muted)',
    fontFamily: 'var(--font-mono)',
  },
}

export default function Sidebar({ onTableClick }) {
  const [conn, setConn] = useState('idle') // idle | loading | ok | error
  const [connMsg, setConnMsg] = useState('Click to test connection')
  const [tables, setTables] = useState([])
  const [hovered, setHovered] = useState(null)

  const dotColor = { idle: 'var(--muted)', loading: 'var(--warn)', ok: 'var(--accent3)', error: 'var(--danger)' }
  const dotShadow = conn === 'ok' ? '0 0 7px var(--accent3)' : 'none'

  async function handleTest() {
    setConn('loading'); setConnMsg('Testing...')
    try {
      const d = await testConnection()
      if (d.status === 'success') {
        setConn('ok'); setConnMsg('Connected ✓')
        const td = await fetchTables()
        setTables(td.tables || [])
      } else {
        setConn('error'); setConnMsg('Connection failed')
      }
    } catch {
      setConn('error'); setConnMsg('Backend offline')
    }
  }

  return (
    <aside style={styles.sidebar}>
      <div style={styles.header}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>⚡</div>
          <span style={styles.logoText}>IntelliQuery</span>
        </div>
        <div style={styles.logoSub}>AI Database Agent v1.0</div>
      </div>

      <div
        style={{
          ...styles.connBox,
          borderColor: conn === 'ok' ? 'var(--accent3)' : conn === 'error' ? 'var(--danger)' : 'var(--border)',
          animation: conn === 'ok' ? 'pulse-glow 2.5s infinite' : 'none',
        }}
        onClick={handleTest}
        title="Click to test MySQL connection"
      >
        <div style={{ ...styles.dot, background: dotColor[conn], boxShadow: dotShadow }} />
        <span style={{ color: conn === 'ok' ? 'var(--accent3)' : conn === 'error' ? 'var(--danger)' : 'var(--text2)' }}>
          {connMsg}
        </span>
      </div>

      <div style={styles.sectionLabel}>Database Tables</div>

      <div style={styles.tableList}>
        {tables.length === 0 ? (
          <div style={{ padding: '10px', fontSize: '12px', color: 'var(--muted)' }}>
            {conn === 'ok' ? 'No tables found' : 'Connect to load tables...'}
          </div>
        ) : tables.map(t => (
          <div
            key={t.name}
            style={{
              ...styles.tableItem,
              background: hovered === t.name ? 'var(--surface2)' : 'transparent',
            }}
            onMouseEnter={() => setHovered(t.name)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onTableClick(t.name)}
          >
            <span style={{ color: 'var(--accent)', fontSize: '13px' }}>⬡</span>
            <span>{t.name}</span>
            <span style={styles.tableRows}>{t.rows ?? 0}</span>
          </div>
        ))}
      </div>

      <div style={styles.footer}>MySQL Workbench · localhost:3306</div>
    </aside>
  )
}
