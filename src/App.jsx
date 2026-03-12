import { useState, useRef, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import MessageBubble from './components/MessageBubble'
import ChatInput from './components/ChatInput'
import WelcomeScreen from './components/WelcomeScreen'
import TypingIndicator from './components/TypingIndicator'
import { sendChat, fetchSchema } from './api'

export default function App() {
  const [messages, setMessages] = useState([])
  const [history, setHistory]   = useState([])
  const [loading, setLoading]   = useState(false)
  const [showSchema, setShowSchema] = useState(false)
  const [schema, setSchema]     = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function handleSend(text) {
    setMessages(prev => [...prev, { role: 'user', text, result: null }])
    setLoading(true)

    try {
      const data = await sendChat(text, history)
      setMessages(prev => [...prev, { role: 'ai', text: data.reply, result: data.query_result }])
      setHistory(prev => [
        ...prev,
        { role: 'user', content: text },
        { role: 'assistant', content: data.reply },
      ])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'ai',
        text: `❌ **Could not reach IntelliQuery backend.**\n\nMake sure:\n- Backend is running: \`uvicorn main:app --reload --port 8000\`\n- MySQL Workbench is open\n- Your \`.env\` file is configured`,
        result: null,
      }])
    }
    setLoading(false)
  }

  function clearChat() {
    setMessages([]); setHistory([])
  }

  async function handleShowSchema() {
    if (schema) { setShowSchema(s => !s); return }
    try {
      const d = await fetchSchema()
      setSchema(d.schema)
      setShowSchema(true)
    } catch {
      alert('Could not load schema. Is the backend running?')
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar onTableClick={name => handleSend(`Show me the structure and sample data of the ${name} table`)} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <div style={{
          padding: '13px 22px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--surface)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{ fontSize: '15px', fontWeight: 600 }}>💬 Chat with your database</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <TopBtn onClick={handleShowSchema}>📋 Schema</TopBtn>
            <TopBtn onClick={clearChat} danger>🗑 Clear</TopBtn>
          </div>
        </div>

        {/* Schema drawer */}
        {showSchema && schema && (
          <div style={{
            background: 'var(--surface2)', borderBottom: '1px solid var(--border)',
            padding: '14px 22px', maxHeight: '220px', overflowY: 'auto',
            fontFamily: 'var(--font-mono)', fontSize: '12px',
            animation: 'fadeUp .2s ease both',
          }}>
            <div style={{ color: 'var(--accent)', marginBottom: '10px', fontWeight: 600 }}>📋 Database Schema</div>
            {Object.entries(schema).map(([tbl, cols]) => (
              <div key={tbl} style={{ marginBottom: '10px' }}>
                <div style={{ color: 'var(--accent2)', marginBottom: '3px' }}>▸ {tbl}</div>
                <div style={{ paddingLeft: '12px', color: 'var(--text2)', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {cols.map(c => (
                    <span key={c.column} style={{
                      padding: '2px 8px', borderRadius: '4px',
                      background: 'var(--surface3)', border: '1px solid var(--border)',
                      color: c.key === 'PRI' ? 'var(--warn)' : 'var(--text2)',
                    }}>
                      {c.column} <span style={{ color: 'var(--muted)' }}>{c.type}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: '22px',
          display: 'flex', flexDirection: 'column', gap: '18px',
        }}>
          {messages.length === 0 && !loading
            ? <WelcomeScreen onSuggestion={handleSend} />
            : messages.map((m, i) => (
              <MessageBubble key={i} role={m.role} text={m.text} result={m.result} />
            ))
          }
          {loading && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        <ChatInput onSend={handleSend} disabled={loading} />
      </div>
    </div>
  )
}

function TopBtn({ children, onClick, danger }) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '6px 13px', borderRadius: '7px', fontSize: '12px',
        border: `1px solid ${hov ? (danger ? 'var(--danger)' : 'var(--accent)') : 'var(--border)'}`,
        background: 'var(--surface2)',
        color: hov ? (danger ? 'var(--danger)' : 'var(--accent)') : 'var(--text)',
        cursor: 'pointer', fontFamily: 'var(--font-display)',
        transition: 'all .2s',
      }}
    >{children}</button>
  )
}
