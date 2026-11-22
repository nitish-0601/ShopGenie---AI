import { useState, useRef, useEffect } from "react";
import { FAQS } from "./faqs";

export default function Chatbot({ onOpenProduct, onImageSearch }) {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! 👋 Welcome to ShopGenie. Type, Speak or Upload Image - I will find best deal for you." }
  ]);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState("");
  const fileRef = useRef(null);
  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isOpen]);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      const rec = new SR();
      rec.lang = "en-IN";
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = (event) => {
        let finalText = "";
        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) finalText += event.results[i][0].transcript;
          else setVoiceText(event.results[i][0].transcript);
        }
        if (finalText) {
          setInput(finalText);
          setVoiceText("");
          setIsListening(false);
          setIsOpen(true);
          setTimeout(() => handleSend(finalText), 500);
        }
      };
      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);
      recognitionRef.current = rec;
    }
  }, []);

  const startVoice = () => {
    if (!recognitionRef.current) { alert("Voice Chrome browser me chalega. Please Chrome use karo."); return; }
    if (isListening) { recognitionRef.current.stop(); setIsListening(false); }
    else { setVoiceText(""); setIsListening(true); try { recognitionRef.current.start(); } catch(e) { setIsListening(false); } }
  };

  const speakAnswer = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-IN"; u.rate = 1;
      window.speechSynthesis.speak(u);
    }
  };

  const sendBot = (text) => {
    setTimeout(() => { setMessages((prev) => [...prev, { from: "bot", text }]); speakAnswer(text); }, 600);
  };

  const handleSend = (text) => {
    const q = (text || input).trim();
    if (!q) return;
    setMessages((prev) => [...prev, { from: "user", text: q }]);
    setInput(""); setVoiceText("");
    const lower = q.toLowerCase();
    if (lower.includes("laptop")) { sendBot("Best laptop under 60000 is Laptop Pro i5 16GB - ₹59,999 (33% OFF). 16GB RAM + 512GB SSD. Opening it..."); setTimeout(() => onOpenProduct(1), 1200); }
    else if (lower.includes("phone") || lower.includes("mobile")) { sendBot("Best phone under 30000 is Phone X 108MP 5G - ₹27,999. Opening it..."); setTimeout(() => onOpenProduct(2), 1200); }
    else if (lower.includes("earbud")) { sendBot("Best earbuds under 2000 is Earbuds Pro ANC - ₹1,799. Opening it..."); setTimeout(() => onOpenProduct(3), 1200); }
    else if (lower.includes("deal")) { sendBot("🔥 Today's best deal: Laptop Pro at 33% OFF + Free Delivery!"); }
    else if (lower.includes("delivery")) { sendBot("🚚 Delivery FREE. Delhi/Mumbai in 2 days, others in 3-5 days."); }
    else if (lower.includes("return")) { sendBot("↩️ 7 days easy return. Full refund."); }
    else if (lower.includes("emi")) { sendBot("💳 Yes! No-Cost EMI for 3, 6 and 12 months."); }
    else if (lower.includes("hi") || lower.includes("hello") || lower.includes("hey")) { sendBot("Hi! 👋 Try saying: Best laptop under 60000"); }
    else { sendBot("I found best matches. Check Shop page. Or try: Best laptop under 60000"); }
  };

  const handleQuick = (f) => {
    setIsOpen(true);
    setMessages((prev) => [...prev, { from: "user", text: f.question }]);
    setTimeout(() => { setMessages((prev) => [...prev, { from: "bot", text: f.answer }]); speakAnswer(f.answer); }, 700);
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMessages((prev) => [...prev, { from: "user", text: "📷 Sent an image" }]);
    sendBot("Perfect! I found similar products. Opening results...");
    setTimeout(() => onImageSearch(url), 1200);
  };

  // INLINE STYLE - CSS ke bina bhi dikhega
  const voiceStyle = {
    background: isListening ? "#ef4444" : "linear-gradient(90deg,#7c3aed,#2563eb)",
    color: "#fff", border: "2px solid #fff", padding: "12px 16px", borderRadius: "100px",
    cursor: "pointer", fontWeight: "800", fontSize: "14px", whiteSpace: "nowrap", minWidth: "95px",
    display: "flex", alignItems: "center", justifyContent: "center", gap: "4px", flexShrink: 0
  };

  return (
    <>
      <div className="home-simple">
        <div className="hero-simple">
          <div className="pill-live">✨ AI SHOPPING ASSISTANT • LIVE</div>
          <h1>Shop Smarter.<br /><span>Find Best Deals Instantly.</span></h1>
          <p>Don't scroll endlessly. Type, Speak or Upload Image.</p>

          {/* SEARCH BAR - INLINE STYLE TAaki pakka dikhe */}
          <div style={{ display: "flex", gap: "8px", alignItems: "center", maxWidth: "700px", width: "100%", margin: "24px auto 0", background: "#fff", padding: "8px", borderRadius: "100px", boxShadow: "0 20px 40px rgba(0,0,0,0.3)", flexWrap: "wrap" }}>
            <input
              placeholder={isListening ? "🎤 Listening... Speak now..." : "Search products... e.g. Laptop under 60000"}
              value={voiceText || input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { setIsOpen(true); handleSend(); } }}
              style={{ flex: 1, minWidth: "180px", border: "none", outline: "none", padding: "12px 16px", fontSize: "15px", borderRadius: "100px", color: "#111" }}
            />

            {/* VOICE BUTTON - YE WALA */}
            <button onClick={startVoice} style={voiceStyle}>
              {isListening ? "⏹️ Stop" : "🎤 Voice"}
            </button>

            <button onClick={() => fileRef.current.click()} style={{ background: "linear-gradient(90deg,#f59e0b,#ef4444)", color: "#fff", border: "none", padding: "12px 16px", borderRadius: "100px", cursor: "pointer", fontWeight: "800", whiteSpace: "nowrap" }}>📷 Image</button>
            <input type="file" accept="image/*" ref={fileRef} hidden onChange={handleImage} />
            <button onClick={() => { setIsOpen(true); handleSend(); }} style={{ background: "#111", color: "#fff", border: "none", padding: "12px 20px", borderRadius: "100px", cursor: "pointer", fontWeight: "700", whiteSpace: "nowrap" }}>Search →</button>
          </div>

          {isListening && <p style={{ color: "#f87171", fontWeight: "700", marginTop: "10px" }}>🎤 Listening... Say "Best laptop under 60000"</p>}
          {!isListening && <p style={{ color: "#a78bfa", fontSize: "13px", fontWeight: "600", marginTop: "10px" }}>🎤 Try Voice: Click Voice button and speak - "Best laptop under 60000"</p>}

          <div className="hero-stats">
            <div><b>1L+</b><span>Happy Customers</span></div>
            <div><b>4.9 ⭐</b><span>Rating</span></div>
            <div><b>500+</b><span>Stores Mapped</span></div>
            <div><b>₹2,500</b><span>Avg. Saved</span></div>
          </div>
        </div>

        <div className="faq-simple">
          <h2>Popular Questions</h2>
          <p>Click any question, chatbot will answer with voice</p>
          <div className="faq-grid-simple">
            {FAQS.map((f) => (
              <button key={f.id} onClick={() => handleQuick(f)}><span>{f.question}</span><i>→</i></button>
            ))}
          </div>
        </div>
      </div>

      {!isOpen && (
        <button className="chat-fab" onClick={() => setIsOpen(true)}>💬 <span>Chat with Assistant</span><i className="chat-dot">1</i></button>
      )}

      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-header-left">
              <div className="chat-avatar">🤖</div>
              <div><b>ShopGenie Assistant</b><span>● Online • Voice Enabled</span></div>
            </div>
            <button className="chat-close" onClick={() => setIsOpen(false)}>✕</button>
          </div>
          <div className="chat-body">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "bot" ? "msg bot" : "msg user"}>{m.text}</div>
            ))}
            {isListening && <div className="msg bot">🎤 Listening... Speak now...</div>}
            <div ref={chatEndRef} />
          </div>
          <div className="chat-quick">
            <button onClick={() => handleSend("Best laptop under 60000")}>💻 Laptop</button>
            <button onClick={() => handleSend("Best phone under 30000")}>📱 Phone</button>
            <button onClick={() => handleSend("What is today's best deal?")}>🔥 Deals</button>
            <button onClick={() => fileRef.current.click()}>📷 Image</button>
          </div>
          <div className="chat-input-row">
            <button onClick={startVoice} style={{ background: isListening ? "#ef4444" : "#f1f5f9", border: "none", width: "42px", height: "42px", borderRadius: "100px", cursor: "pointer", fontSize: "18px" }}>{isListening ? "⏹️" : "🎤"}</button>
            <input placeholder={isListening ? "Listening..." : "Type or Speak..."} value={voiceText || input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }} />
            <button onClick={() => handleSend()}>Send →</button>
          </div>
        </div>
      )}
    </>
  );
}