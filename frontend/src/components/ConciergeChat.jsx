import { useState, useRef, useEffect } from 'react';
import { buildConciergeResponse, analyzeImageFile, formatINR } from '../engine/aiEngine';
import {
  IconX, IconSend, IconMic, IconCamera, IconVolume,
  IconSparkles, IconShoppingBag, IconBot, IconZap
} from './Icons';

export default function ConciergeChat({
  products,
  onSelectProduct,
  onAddToCart,
  onRunSearch,
  onOpenAutopilot,
  onRunCompare,
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [muted, setMuted] = useState(true);
  const [listening, setListening] = useState(false);
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      text: 'Hi! I am Clara — ShopGenie AI Concierge. Ask in English or Hinglish (e.g. "Laptop under 50k for coding" or "Behan ke liye gift under 2000").',
      products: [],
      followUps: ['Laptop under 50k for coding', 'Top deals today', 'Run Autopilot Setup'],
    },
  ]);

  const endRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, typing]);

  const speak = (text) => {
    if (muted || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-IN';
      u.rate = 1.04;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore speech synthesis restrictions
    }
  };

  const sendMessage = (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text) return;

    const lower = text.toLowerCase();
    if (lower.includes('autopilot')) {
      setOpen(false);
      onOpenAutopilot('');
      return;
    }
    if (lower.includes('compare these')) {
      const lastBotWithProds = [...messages].reverse().find((m) => m.products?.length >= 2);
      if (lastBotWithProds) {
        onRunCompare(lastBotWithProds.products.map((p) => p.id));
        setOpen(false);
        return;
      }
    }

    setMessages((prev) => [...prev, { id: Date.now(), from: 'user', text }]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      const reply = buildConciergeResponse(text, products);
      setMessages((prev) => [...prev, { id: Date.now() + 1, from: 'bot', ...reply }]);
      setTyping(false);
      speak(reply.text);
      if (reply.products?.length > 0 && reply.parsed?.categories?.length > 0) {
        onRunSearch(text, false);
      }
    }, 450);
  };

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), from: 'bot', text: 'Voice recognition works best in Chrome or Edge. Please type your query below!' },
      ]);
      return;
    }
    const rec = new SR();
    rec.lang = 'en-IN';
    setListening(true);
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setListening(false);
      sendMessage(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessages((prev) => [...prev, { id: Date.now(), from: 'user', text: `📷 Uploaded visual query: ${file.name}` }]);
    setTyping(true);
    const analysis = await analyzeImageFile(file);
    const matches = products.filter((p) => p.category === analysis.category).slice(0, 3);
    setTimeout(() => {
      const replyText = `Visual Scan Complete (${analysis.confidence}% confidence): Detected "${analysis.label}" (${analysis.dominantTone}). Here are the closest verified matches:`;
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, from: 'bot', text: replyText, products: matches, followUps: ['Compare these side-by-side'] },
      ]);
      setTyping(false);
      speak(replyText);
    }, 500);
    e.target.value = '';
  };

  return (
    <>
      {!open && (
        <button type="button" className="sg-chat-launcher" onClick={() => setOpen(true)}>
          <span className="sg-chat-pulse" />
          <IconBot size={20} />
          <span>Ask Clara AI</span>
        </button>
      )}

      {open && (
        <div className="sg-chat-panel">
          <div className="sg-chat-head">
            <div className="sg-chat-id">
              <div className="sg-chat-avatar"><IconSparkles size={16} /></div>
              <div>
                <b>Clara — ShopGenie AI</b>
                <small><span className="sg-live-dot" /> Online • Voice & Vision Ready</small>
              </div>
            </div>
            <div className="sg-chat-head-acts">
              <button
                type="button"
                title={muted ? 'Enable Voice Replies' : 'Mute Voice Replies'}
                onClick={() => setMuted((m) => !m)}
              >
                <IconVolume size={15} muted={muted} />
              </button>
              <button type="button" title="Launch Autopilot" onClick={() => { setOpen(false); onOpenAutopilot(''); }}>
                <IconZap size={15} />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">
                <IconX size={16} />
              </button>
            </div>
          </div>

          <div className="sg-chat-messages">
            {messages.map((m) => (
              <div key={m.id} className={`sg-chat-bubble-wrap ${m.from}`}>
                <div className={`sg-chat-bubble ${m.from}`}>{m.text}</div>

                {m.products?.length > 0 && (
                  <div className="sg-chat-cards">
                    {m.products.map((p) => (
                      <div key={p.id} className="sg-chat-pcard">
                        <img src={p.image} alt={p.shortName} onClick={() => onSelectProduct(p)} />
                        <div className="sg-chat-pinfo" onClick={() => onSelectProduct(p)}>
                          <b>{p.shortName}</b>
                          <span>{formatINR(p.price)} • ⭐ {p.rating}</span>
                        </div>
                        <button type="button" title="Add to cart" onClick={() => onAddToCart(p)}>
                          <IconShoppingBag size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {m.followUps?.length > 0 && (
                  <div className="sg-chat-chips">
                    {m.followUps.map((f) => (
                      <button key={f} type="button" onClick={() => sendMessage(f)}>{f}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="sg-chat-bubble bot sg-typing">
                <span /><span /><span />
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="sg-chat-composer">
            <button
              type="button"
              className={`sg-chat-tool ${listening ? 'recording' : ''}`}
              onClick={startVoice}
              title="Voice Search"
            >
              <IconMic size={16} />
            </button>
            <button
              type="button"
              className="sg-chat-tool"
              onClick={() => fileRef.current?.click()}
              title="Visual Image Search"
            >
              <IconCamera size={16} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder={listening ? 'Listening… speak now' : 'Ask Clara anything…'}
            />
            <button type="button" className="sg-chat-send" onClick={() => sendMessage()}>
              <IconSend size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
