# ShopGenie AI — Autonomous Shopping Intelligence Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel)](https://shopgenie-ai-sepia.vercel.app)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Python Flask](https://img.shields.io/badge/Python-Flask-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://flask.palletsprojects.com)
[![Google Gemini](https://img.shields.io/badge/Google-Gemini%20AI-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev)

**🌐 Live Production App:** [https://shopgenie-ai-sepia.vercel.app](https://shopgenie-ai-sepia.vercel.app)

ShopGenie AI is an autonomous AI-powered shopping assistant and live multi-store price intelligence platform. Instead of manually applying dozens of filters across multiple e-commerce websites, users describe what they want in natural **English or Hinglish** — via **Text, Voice, or Image Upload** — and ShopGenie extracts structured requirements, ranks products with explainable AI Match Scores, compares live store pricing, and automates deal hunting and coupon stacking.

---

## ✨ Key Capabilities & Automation

- **🧠 Natural-Language English & Hinglish NLP Search:** Understands queries like *"Laptop under 50k for coding with long battery"* or *"Behan ke liye gift under 2000"* and displays parsed constraints with AI Match % scores.
- **🤖 AI Autopilot (Autonomous Multi-Step Agent):** Give a multi-item goal (e.g., *"College Coding Setup under ₹50,000"* or *"YouTube Creator Kit under ₹85,000"*). Watch a 4-stage live execution trace (`Intent Extraction → Multi-Store Crawl → Spec Scoring → Coupon Optimizer`) and add the complete optimized bundle to cart in 1 click.
- **⚡ Autonomous Price-Drop & Restock Hub:** Arm target price alerts and back-in-stock triggers with optional **Auto-Add-to-Cart**, plus a **Live Market Price Drop Simulator** and real-time Execution Audit Log.
- **📊 30-Day Price History Telemetry & AI Buy Signal:** Interactive SVG area chart showing 30-day highs/lows alongside an AI buy-timing recommendation (`BUY NOW` vs `WATCH`).
- **⚖️ AI Side-by-Side Comparison Matrix:** Compare up to 3 products across live pricing, ratings, delivery speed, and technical specs with automatic metric-winner highlighting and an overall AI Verdict.
- **🏷️ Automated Coupon Optimizer & Smart Cart:** Tests 5 verified promo codes (`GENIE10`, `FIRST500`, `TECHMAX`, `HDFC15`, `BEAUTY20`), locks maximum savings, suggests AI bundle companions, supports Wallet Cashback, No-Cost EMI, and Razorpay / Express checkout.
- **🎙️ Voice Search, Visual Image Search & Clara AI Concierge:** Floating conversational AI concierge with Web Speech API voice input, optional voice replies, visual image matching, and inline product cards.
- **🌗 Enterprise Light & Dark Theme:** Responsive UI built with React 19, Vite, and modular CSS design tokens.

---

## 🏗️ Architecture

```text
User (Text / Voice / Vision / Autopilot Goal)
        │
        ▼
React 19 + Vite Frontend (Vercel Production)
  ├── Autonomous NLP & Ranking Engine (src/engine/aiEngine.js)
  ├── Live Multi-Store Telemetry & 30d Price Charts
  ├── Automation Hub & Coupon Optimizer
  └── Optional REST Bridge (/api/*) ──► Python Flask + Google Gemini API / Node Express + Razorpay
```

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite, JavaScript (ES6+), CSS3 Design System (Light/Dark)
- **Backend & AI:** Python, Flask, Flask-CORS, Google Gemini API (`google-genai`), Node.js / Express, Razorpay
- **Deployment:** Vercel

---

## 🚀 Run Locally

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Python Flask + Gemini Backend (Optional Live API)
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install flask flask-cors python-dotenv google-genai requests
# Add GEMINI_API_KEY in backend/.env
python app.py
```

---

## 👨‍💻 Author

**Nitish Sharma** — B.Tech Computer Science & Engineering  
- GitHub: [github.com/nitish-0601](https://github.com/nitish-0601)
- LinkedIn: [linkedin.com/in/nitishsharma006](https://www.linkedin.com/in/nitishsharma006)
