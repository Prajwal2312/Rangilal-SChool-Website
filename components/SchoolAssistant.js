'use client';
import { useEffect, useRef, useState } from 'react';
import { useLang, useT } from '@/lib/lang';

export default function SchoolAssistant() {
  const t = useT();
  const { lang } = useLang();
  const a = t.assistant;

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const listRef = useRef(null);

  useEffect(() => {
    setMessages([{ role: 'bot', text: a.greeting }]);
  }, [lang, a.greeting]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape' && open) setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function askQuestion(text) {
    const clean = (text || '').trim();
    if (!clean || typing) return;

    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setInput('');
    setTyping(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: clean, lang }),
      });
      const data = await res.json().catch(() => ({}));
      setTyping(false);

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: 'bot', text: data?.error || (lang === 'ne' ? 'अहिले उत्तर दिन सकिएन।' : 'Unable to answer right now.') },
        ]);
        return;
      }

      setMessages((prev) => [...prev, { role: 'bot', text: data.reply }]);
    } catch {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: lang === 'ne'
            ? 'नेटवर्क जडान हुन सकेन। कृपया विद्यालय कार्यालयमा सम्पर्क गर्नुहोस्।'
            : 'Network connection error. Please try again or contact the school office.',
        },
      ]);
    }
  }

  return (
    <>
      <button
        type="button"
        className="assistant-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={a.title}
      >
        🤖 <span>{a.fab}</span>
      </button>

      {open && (
        <div className="assistant-panel" role="dialog" aria-label={a.title}>
          <div className="assistant-header">
            <div>
              <strong style={{ display: 'block', fontSize: '0.98rem' }}>🤖 {a.title}</strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--c-gold)' }}>{a.subtitle}</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid var(--c-gold)',
                color: '#FFFFFF',
                borderRadius: '50%',
                width: 32,
                height: 32,
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              ✕
            </button>
          </div>

          <div className="assistant-messages" ref={listRef}>
            {messages.map((m, idx) => (
              <div key={idx} className={`assistant-msg ${m.role}`}>
                {m.text}
              </div>
            ))}
            {typing && (
              <div className="assistant-msg bot" aria-label="Typing">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            )}
          </div>

          <div className="assistant-suggestions">
            {a.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="assistant-chip"
                onClick={() => askQuestion(s)}
                disabled={typing}
              >
                {s}
              </button>
            ))}
          </div>

          <form
            className="assistant-form"
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
          >
            <input
              type="text"
              value={input}
              maxLength={400}
              onChange={(e) => setInput(e.target.value)}
              placeholder={a.placeholder}
              aria-label={a.placeholder}
            />
            <button type="submit" className="btn gold" style={{ padding: '8px 14px', minHeight: 44 }} disabled={typing || !input.trim()}>
              {a.send}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
