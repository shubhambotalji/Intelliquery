import { useRef, useEffect } from 'react'

export default function ChatInput({ onSend, disabled }) {
  const ref = useRef(null)

  useEffect(() => { ref.current?.focus() }, [])

  function autoResize() {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 130) + 'px'
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function submit() {
    const val = ref.current?.value.trim()
    if (!val || disabled) return
    onSend(val)
    ref.current.value = ''
    ref.current.style.height = 'auto'
  }

  return (
    <div style={{
      padding: '14px 22px 18px',
      borderTop: '1px solid var(--border)',
      background: 'var(--surface)',
    }}>
      <div style={{
        display: 'flex', gap: '10px', alignItems: 'flex-end',
        background: 'var(--surface2)',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        padding: '10px 14px',
        transition: 'border-color .2s',
      }}
        onFocus={e => e.currentTarget.style.borderColor = 'var(--accent)'}
        onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        <textarea
          ref={ref}
          rows={1}
          placeholder="Ask anything about your database..."
          onKeyDown={handleKey}
          onInput={autoResize}
          disabled={disabled}
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-display)',
            resize: 'none', minHeight: '24px', maxHeight: '130px', lineHeight: '1.55',
          }}
        />
        <button
          onClick={submit}
          disabled={disabled}
          style={{
            width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
            background: disabled
              ? 'var(--surface3)'
              : 'linear-gradient(135deg, var(--accent), var(--accent2))',
            border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px', transition: 'opacity .2s, transform .1s',
            opacity: disabled ? 0.4 : 1,
          }}
          onMouseDown={e => !disabled && (e.currentTarget.style.transform = 'scale(.94)')}
          onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
        >➤</button>
      </div>
      <div style={{
        fontSize: '11px', color: 'var(--muted)',
        textAlign: 'center', marginTop: '7px',
        fontFamily: 'var(--font-mono)',
      }}>
        Enter to send · Shift+Enter for new line · Read-only queries only
      </div>
    </div>
  )
}
