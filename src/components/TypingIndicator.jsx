export default function TypingIndicator() {
  return (
    <div style={{
      display: 'flex', gap: '11px', alignItems: 'flex-start',
      animation: 'fadeUp .2s ease both',
    }}>
      <div style={{
        width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0,
        background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px',
      }}>⚡</div>
      <div style={{
        padding: '14px 18px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '14px 14px 14px 4px',
        display: 'flex', gap: '5px', alignItems: 'center',
      }}>
        {[0, 0.2, 0.4].map((delay, i) => (
          <span key={i} style={{
            width: '6px', height: '6px', borderRadius: '50%',
            background: 'var(--accent)',
            display: 'inline-block',
            animation: `bounce 1.2s ${delay}s infinite`,
          }} />
        ))}
      </div>
    </div>
  )
}
