const suggestions = [
  'Show all tables',
  'Count records in each table',
  'Show top 5 customers by orders',
  'Find recent orders this month',
  'Show products low in stock',
  'Which columns are nullable?',
  'Show table relationships',
  'Find duplicate records',
]

export default function WelcomeScreen({ onSuggestion }) {
  return (
    <div style={{
      maxWidth: '560px', margin: '40px auto',
      textAlign: 'center', animation: 'fadeUp .4s ease both',
      padding: '0 16px',
    }}>
      <div style={{
        width: '64px', height: '64px',
        background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
        borderRadius: '18px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '30px', margin: '0 auto 20px',
        boxShadow: '0 0 30px rgba(0,229,255,0.2)',
      }}>⚡</div>

      <h2 style={{
        fontSize: '26px', fontWeight: '700',
        marginBottom: '10px', letterSpacing: '-0.3px',
        background: 'linear-gradient(135deg, var(--text), var(--text2))',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
      }}>
        Ask your database anything
      </h2>

      <p style={{
        color: 'var(--text2)', fontSize: '14px',
        lineHeight: 1.65, marginBottom: '28px',
      }}>
        IntelliQuery converts natural language into MySQL queries,
        runs them against your database, and explains the results — no SQL required.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
        {suggestions.map(s => (
          <button
            key={s}
            onClick={() => onSuggestion(s)}
            style={{
              padding: '7px 15px',
              border: '1px solid var(--border)',
              borderRadius: '20px',
              background: 'transparent',
              color: 'var(--text2)',
              fontSize: '12px',
              cursor: 'pointer',
              fontFamily: 'var(--font-display)',
              transition: 'all .2s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--accent)'
              e.currentTarget.style.color = 'var(--accent)'
              e.currentTarget.style.background = 'rgba(0,229,255,0.05)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border)'
              e.currentTarget.style.color = 'var(--text2)'
              e.currentTarget.style.background = 'transparent'
            }}
          >{s}</button>
        ))}
      </div>
    </div>
  )
}
