import { useState } from 'react'

function escHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function ResultTable({ result }) {
  if (!result || !result.columns || result.rows.length === 0) return null
  return (
    <div style={{ marginTop: '12px', overflowX: 'auto' }}>
      <table style={{
        width: '100%', borderCollapse: 'collapse',
        fontSize: '12px', fontFamily: 'var(--font-mono)',
      }}>
        <thead>
          <tr>
            {result.columns.map(c => (
              <th key={c} style={{
                background: 'rgba(0,229,255,0.08)',
                padding: '6px 11px', textAlign: 'left',
                color: 'var(--accent)', fontWeight: 600,
                border: '1px solid var(--border)', whiteSpace: 'nowrap',
              }}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.slice(0, 50).map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} style={{
                  padding: '5px 11px',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                  maxWidth: '180px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  background: i % 2 === 1 ? 'rgba(255,255,255,0.02)' : 'transparent',
                }}
                  title={String(cell ?? '')}
                >{String(cell ?? 'NULL')}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ fontSize: '11px', color: 'var(--accent3)', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
        ↩ {result.row_count} row(s) returned
      </div>
    </div>
  )
}

function SqlBlock({ sql }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(sql)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div style={{
      margin: '10px 0', background: '#080f1e',
      border: '1px solid var(--accent)', borderRadius: '9px', overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '5px 12px',
        background: 'rgba(0,229,255,0.07)',
        borderBottom: '1px solid var(--accent)',
        fontSize: '10px', fontFamily: 'var(--font-mono)',
        color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em',
      }}>
        <span>⚡ MySQL Query</span>
        <span
          onClick={copy}
          style={{ cursor: 'pointer', color: copied ? 'var(--accent3)' : 'var(--muted)', transition: 'color .2s' }}
        >{copied ? '✓ Copied' : 'Copy'}</span>
      </div>
      <pre style={{
        padding: '12px', color: '#93c5fd',
        fontSize: '12px', fontFamily: 'var(--font-mono)',
        whiteSpace: 'pre-wrap', wordBreak: 'break-all',
        lineHeight: 1.6,
      }}>{sql}</pre>
    </div>
  )
}

function parseMessage(text) {
  const parts = []
  const regex = /<SQL>([\s\S]*?)<\/SQL>/g
  let last = 0, m
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push({ type: 'text', content: text.slice(last, m.index) })
    parts.push({ type: 'sql', content: m[1].trim() })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ type: 'text', content: text.slice(last) })
  return parts
}

function RichText({ text }) {
  return (
    <span
      style={{ lineHeight: 1.65 }}
      dangerouslySetInnerHTML={{
        __html: text
          .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
          .replace(/`(.+?)`/g, `<code style="background:rgba(0,229,255,0.1);padding:1px 5px;border-radius:4px;font-family:var(--font-mono);font-size:11px;color:var(--accent)">$1</code>`)
          .replace(/\n/g, '<br/>')
      }}
    />
  )
}

export default function MessageBubble({ role, text, result }) {
  const isAI = role === 'ai'
  const parts = parseMessage(text)

  return (
    <div style={{
      display: 'flex',
      gap: '11px',
      flexDirection: isAI ? 'row' : 'row-reverse',
      maxWidth: '860px',
      alignSelf: isAI ? 'flex-start' : 'flex-end',
      animation: 'fadeUp .25s ease both',
    }}>
      <div style={{
        width: '34px', height: '34px', borderRadius: '10px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '16px', flexShrink: 0,
        background: isAI
          ? 'linear-gradient(135deg, var(--accent), var(--accent2))'
          : 'var(--surface3)',
        border: isAI ? 'none' : '1px solid var(--border)',
      }}>
        {isAI ? '⚡' : '👤'}
      </div>

      <div style={{
        padding: '13px 17px',
        borderRadius: isAI ? '14px 14px 14px 4px' : '14px 14px 4px 14px',
        fontSize: '14px',
        maxWidth: '700px',
        background: isAI ? 'var(--surface)' : 'linear-gradient(135deg, #1a3560, #1e2d45)',
        border: `1px solid ${isAI ? 'var(--border)' : '#2563eb33'}`,
      }}>
        {parts.map((p, i) =>
          p.type === 'sql'
            ? <SqlBlock key={i} sql={p.content} />
            : <RichText key={i} text={p.content} />
        )}
        {isAI && <ResultTable result={result} />}
      </div>
    </div>
  )
}
