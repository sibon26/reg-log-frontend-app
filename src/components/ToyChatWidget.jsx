import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { toyService } from '../services/toyService';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

const QUICK_PROMPTS = [
  'Show me STEM toys for 6-8 years under ₹1500 on the page',
  'Compare #1 and #2',
  'Add the cheapest STEM toy to my cart',
  'Check my latest order status',
];

function renderFormattedText(text) {
  if (!text) return null;
  return text.split('\n').map((line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <div key={lineIdx} style={{ minHeight: line.trim() ? 'auto' : '6px' }}>
        {tokens.map((tok, i) => {
          if (tok.startsWith('**') && tok.endsWith('**')) {
            return <strong key={i}>{tok.slice(2, -2)}</strong>;
          }
          if (tok.startsWith('`') && tok.endsWith('`')) {
            return (
              <code key={i} className="toy-chat-inline-code">
                {tok.slice(1, -1)}
              </code>
            );
          }
          return <span key={i}>{tok}</span>;
        })}
      </div>
    );
  });
}

export default function ToyChatWidget() {
  const { addToCart, setIsCartOpen } = useCart();
  const { setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [customSpaceUrl, setCustomSpaceUrl] = useState(() => {
    try {
      return localStorage.getItem('playwonder_hf_space_url') || '';
    } catch {
      return '';
    }
  });
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [ragStatus, setRagStatus] = useState(null);
  const [lastShownToyIds, setLastShownToyIds] = useState([]);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hi! I am **PlayWonder AI** 🤖. Ask me to **compare toys**, **filter the page**, **add toys to your Toy Box**, **save to wishlist**, **track/cancel orders**, or **switch Dark/Light mode**.',
      toys: [],
      citations: [],
      actions: [],
    },
  ]);

  const listEndRef = useRef(null);

  useEffect(() => {
    if (!open || ragStatus) return;
    toyService
      .getChatStatus()
      .then((res) => {
        if (res.success && res.data) setRagStatus(res.data);
      })
      .catch(() => {});
  }, [open, ragStatus]);

  useEffect(() => {
    if (open && listEndRef.current) {
      listEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, sending]);

  const executeActions = (actions) => {
    if (!Array.isArray(actions)) return;
    for (const action of actions) {
      if (!action.autoExecute) continue;
      const p = action.payload || {};
      switch (action.type) {
        case 'ADD_TO_CART':
          if (p.toy) addToCart(p.toy);
          break;
        case 'REFRESH_WISHLIST':
          window.dispatchEvent(new CustomEvent('playwonder-wishlist-sync'));
          toast.success(action.label || 'Updated wishlist');
          break;
        case 'APPLY_FILTER':
          if (location.pathname !== '/home') {
            navigate('/home');
            setTimeout(() => {
              window.dispatchEvent(new CustomEvent('playwonder-chat-filter', { detail: p }));
            }, 180);
          } else {
            window.dispatchEvent(new CustomEvent('playwonder-chat-filter', { detail: p }));
          }
          toast.success('Updated storefront filters');
          break;
        case 'OPEN_TOY_BOX':
          setIsCartOpen(true);
          break;
        case 'SET_THEME':
          if (p.theme === 'dark' || p.theme === 'light') {
            setTheme(p.theme);
            toast.success(`Switched to ${p.theme} mode`);
          }
          break;
        case 'NAVIGATE':
          if (p.path) navigate(p.path);
          break;
        default:
          break;
      }
    }
  };

  const handleSaveSpaceUrl = (e) => {
    e.preventDefault();
    const trimmed = customSpaceUrl.trim();
    try {
      if (trimmed) localStorage.setItem('playwonder_hf_space_url', trimmed);
      else localStorage.removeItem('playwonder_hf_space_url');
    } catch {
      // ignore
    }
    setShowSettings(false);
    toast.success(trimmed ? 'Connected Hugging Face Space URL for chat!' : 'Cleared custom Space URL');
  };

  const handleSend = async (customText) => {
    const text = (typeof customText === 'string' ? customText : input).trim();
    if (!text || sending) return;

    const nextHistory = messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, { role: 'user', content: text, toys: [], citations: [], actions: [] }]);
    if (typeof customText !== 'string') setInput('');
    setSending(true);

    try {
      const res = await toyService.sendChatMessage(text, nextHistory, lastShownToyIds, customSpaceUrl);
      if (res.success && res.data) {
        const returnedToys = res.data.suggestedToys || [];
        if (returnedToys.length > 0) {
          setLastShownToyIds(returnedToys.map((t) => t.id));
        }
        const actions = res.data.actions || [];
        executeActions(actions);

        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: res.data.reply,
            mode: res.data.mode,
            toys: returnedToys,
            citations: res.data.citations || [],
            actions,
          },
        ]);
      } else {
        toast.error(res.message || 'Assistant could not reply');
      }
    } catch (err) {
      const errMsg = err?.response?.data?.message || 'Unable to reach PlayWonder assistant right now.';
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: errMsg, toys: [], citations: [], actions: [] },
      ]);
    } finally {
      setSending(false);
    }
  };

  const activeMode = messages[messages.length - 1]?.mode || ragStatus?.mode;
  const modeBadgeLabel =
    customSpaceUrl.trim() || activeMode === 'HF_SPACE_RAG'
      ? '🤗 HF Space RAG'
      : activeMode === 'HF_ROUTER_RAG'
      ? '🤗 HF Router RAG'
      : '⚡ Local MySQL RAG (Add HF Space in ⚙️)';

  return (
    <div className="toy-chat-root">
      {open && (
        <section className="toy-chat-panel" aria-label="PlayWonder AI Toy Assistant">
          <header className="toy-chat-header">
            <div className="toy-chat-header-info">
              <span className="toy-chat-avatar">🤖</span>
              <div>
                <div className="toy-chat-title">PlayWonder AI Agent</div>
                <div className="toy-chat-mode-pill">{modeBadgeLabel}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                className="toy-chat-close"
                onClick={() => setShowSettings((s) => !s)}
                title="Connect Hugging Face Space URL"
                aria-label="Hugging Face Space settings"
              >
                ⚙️
              </button>
              <button
                type="button"
                className="toy-chat-close"
                onClick={() => setOpen(false)}
                aria-label="Close chatbot"
              >
                ✕
              </button>
            </div>
          </header>

          {showSettings && (
            <form className="toy-chat-settings-bar" onSubmit={handleSaveSpaceUrl}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                🤗 Connect Your Hugging Face Space URL
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="url"
                  className="toy-chat-input"
                  style={{ fontSize: '12px', padding: '6px 8px' }}
                  placeholder="https://username-playwonder-rag.hf.space"
                  value={customSpaceUrl}
                  onChange={(e) => setCustomSpaceUrl(e.target.value)}
                />
                <button type="submit" className="toy-chat-send" style={{ padding: '6px 10px', fontSize: '12px' }}>
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="toy-chat-quick-bar">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                className="toy-chat-chip"
                disabled={sending}
                onClick={() => handleSend(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <div className="toy-chat-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`toy-chat-msg-wrap ${m.role}`}>
                <div className={`toy-chat-bubble ${m.role}`}>
                  {renderFormattedText(m.content)}

                  {m.actions && m.actions.length > 0 && (
                    <div className="toy-chat-citations">
                      {m.actions.map((a, aIdx) => (
                        <span key={aIdx} className="toy-chat-action-pill">
                          ⚡ {a.label}
                        </span>
                      ))}
                    </div>
                  )}

                  {m.citations && m.citations.length > 0 && (
                    <div className="toy-chat-citations">
                      {m.citations.map((c) => (
                        <span key={c} className="toy-chat-citation-tag">
                          📚 {c}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {m.toys && m.toys.length > 0 && (
                  <div className="toy-chat-toy-results">
                    {m.toys.slice(0, 3).map((t, tIdx) => (
                      <div key={`chat-toy-${t.id}`} className="toy-chat-toy-card">
                        <Link
                          to={`/products/${t.id}`}
                          onClick={() => setOpen(false)}
                          className="toy-chat-toy-thumb-link"
                        >
                          <img src={t.imageUrl} alt={t.name} className="toy-chat-toy-thumb" />
                        </Link>
                        <div className="toy-chat-toy-meta">
                          <Link
                            to={`/products/${t.id}`}
                            onClick={() => setOpen(false)}
                            className="toy-chat-toy-name"
                          >
                            #{tIdx + 1} {t.name}
                          </Link>
                          <div className="toy-chat-toy-sub">
                            {formatINR(t.price)} • ★ {t.rating} • {t.ageGroup}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="toy-chat-toy-add"
                          disabled={t.stockQuantity <= 0}
                          onClick={() => addToCart(t)}
                          title="Add to Toy Box"
                        >
                          + Box
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="toy-chat-msg-wrap assistant">
                <div className="toy-chat-bubble assistant">Thinking &amp; running storefront tasks…</div>
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          <form
            className="toy-chat-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              className="toy-chat-input"
              placeholder="e.g. compare #1 and #2, add #1 to cart, dark mode…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="toy-chat-send" disabled={sending || !input.trim()}>
              Send
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="toy-chat-launcher"
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle PlayWonder AI Assistant"
      >
        <span>{open ? '✕' : '💬'}</span>
        <span>{open ? 'Close Chat' : 'Ask PlayWonder AI'}</span>
      </button>
    </div>
  );
}
