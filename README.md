# 🛒 ShopGenie AI

### AI-Powered Shopping Assistant

ShopGenie AI is an intelligent shopping assistant that helps users find suitable products using natural-language queries.

Instead of manually searching through products and applying multiple filters, users can simply describe what they need — for example:

> "Laptop under ₹60,000 for coding with good battery life"

ShopGenie uses Gemini AI to understand the user's requirements, extracts important preferences such as category, budget, and purpose, and then recommends the most suitable products from the available product database.

---

## ✨ Features

- 🧠 **AI-Powered Query Understanding**
  - Understands natural-language shopping requests.
  - Extracts category, budget, purpose, and preferences.

- 🔎 **Smart Product Search**
  - Searches products based on user requirements.
  - Filters products according to category and budget.

- 🎯 **Personalized Recommendations**
  - Recommends suitable products based on the user's query.
  - Sorts matching products by rating and price.

- ⭐ **Product Ratings**
  - Displays product ratings to help users compare options.

- 💰 **Budget-Based Filtering**
  - Supports queries such as:
    - "Phone under ₹25,000"
    - "Laptop under ₹60,000"
    - "Earbuds under ₹3,000"

- ⚡ **Natural Language Interface**
  - Users don't need to know specific product names or technical filters.

- 🌙 **Modern Dark UI**
  - Clean and attractive interface designed for a smooth shopping experience.

- 🔐 **Secure API Key Handling**
  - Gemini API credentials are stored using environment variables and excluded from GitHub using `.gitignore`.

---

## 🖥️ Demo Query

Example user request:

```text
Laptop under ₹60,000 for coding with good battery life
```

ShopGenie converts this request into structured requirements:

```json
{
  "category": "Laptop",
  "maximum_budget": 60000,
  "purpose": "coding",
  "important_preferences": ["good battery life"]
}
```

The recommendation engine then filters and ranks products based on these requirements.

---

## 🏗️ Project Architecture

```text
User
  │
  ▼
React Frontend
  │
  │ POST /api/ai-search
  ▼
Flask Backend
  │
  ▼
Gemini AI
  │
  │ Understands shopping query
  ▼
Structured Requirements
  │
  ▼
Recommendation Engine
  │
  ▼
Product Database
  │
  ▼
Recommended Products
  │
  ▼
React UI
```

---

## 🛠️ Tech Stack

### Frontend

- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend

- Python
- Flask
- Flask-CORS

### AI

- Google Gemini API
- Google GenAI Python SDK

### Data

- JSON-based product database

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Python Virtual Environment

---

## 📂 Project Structure

```text
ShopGenie-AI/
│
├── backend/
│   ├── .gitignore
│   ├── ai_agent.py
│   ├── app.py
│   ├── products.json
│   └── recommendation.py
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

---

# 🚀 Getting Started

Follow the steps below to run ShopGenie locally.

## 1. Clone the Repository

```bash
git clone https://github.com/nitish-0601/ShopGenie-AI.git
```

Move into the project directory:

```bash
cd ShopGenie-AI
```

---

# 🐍 Backend Setup

## 2. Open the Backend Folder

```bash
cd backend
```

## 3. Create a Virtual Environment

Windows:

```powershell
python -m venv venv
```

Activate it:

```powershell
.\venv\Scripts\Activate.ps1
```

If activation is blocked by PowerShell, you can use:

```powershell
venv\Scripts\activate
```

---

## 4. Install Python Dependencies

Install the required packages:

```bash
pip install flask flask-cors python-dotenv google-genai requests
```

---

## 5. Configure Gemini API

Create a file named:

```text
.env
```

inside the `backend` folder.

Add:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Replace `your_gemini_api_key_here` with your own Gemini API key.

### ⚠️ Security Notice

Never upload your `.env` file to GitHub.

The project `.gitignore` already excludes environment files.

---

## 6. Start the Flask Backend

From the `backend` directory:

```bash
python app.py
```

The backend should start at:

```text
http://127.0.0.1:5000
```

You can test the backend by opening:

```text
http://127.0.0.1:5000/
```

You should receive:

```json
{
  "message": "ShopGenie AI Backend is running!"
}
```

---

# ⚛️ Frontend Setup

## 7. Open a New Terminal

Go to the frontend directory:

```bash
cd frontend
```

## 8. Install Dependencies

```bash
npm install
```

## 9. Start the Frontend

```bash
npm run dev
```

Vite will provide a local development URL, usually:

```text
http://localhost:5173
```

Open the URL in your browser.

---

# 🔄 How It Works

ShopGenie follows a simple AI-powered workflow.

### Step 1 — User Input

The user enters a natural-language request:

```text
Laptop under ₹60,000 for coding with good battery life
```

### Step 2 — AI Understanding

The backend sends the request to Gemini.

Gemini identifies:

```text
Category → Laptop
Budget → ₹60,000
Purpose → Coding
Preference → Good battery life
```

### Step 3 — Product Filtering

The recommendation engine checks the available products and filters them according to:

- Category
- Maximum budget
- Product rating

### Step 4 — Ranking

Matching products are sorted using:

1. Higher rating
2. Lower price

### Step 5 — Results

The React frontend displays the recommended products in an easy-to-understand interface.

---

# 🔌 API Endpoints

## Health Check

```http
GET /
```

Returns the backend status.

---

## Test Endpoint

```http
POST /api/test
```

Used to verify that POST requests are working correctly.

---

## Normal Product Search

```http
GET /api/search?q=<query>
```

Example:

```text
/api/search?q=laptop
```

---

## AI Product Search

```http
POST /api/ai-search
```

Request body:

```json
{
  "query": "Laptop under 60000 for coding"
}
```

Example response:

```json
{
  "success": true,
  "query": "Laptop under 60000 for coding",
  "requirements": {
    "category": "Laptop",
    "maximum_budget": 60000,
    "purpose": "coding",
    "important_preferences": []
  },
  "products": []
}
```

---

# 💡 Example Queries

ShopGenie can understand queries such as:

```text
Laptop under ₹60,000 for coding
```

```text
Best phone under ₹25,000
```

```text
Wireless earbuds under ₹3,000
```

```text
Laptop for programming with good battery life
```

```text
Phone under ₹30,000 with a good camera
```

The goal is to allow users to communicate with the shopping assistant naturally instead of using complicated filters.

---

# 🔐 Environment Variables

The following environment variable is required:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Do not commit your `.env` file.

A recommended `.gitignore` includes:

```gitignore
.env
*.env

venv/
__pycache__/
*.pyc

node_modules/
dist/

.vscode/
```

---

# 📌 Current Limitations

This version of ShopGenie currently uses a local JSON product database.

Therefore:

- Product data is static.
- Prices may not represent real-time market prices.
- Product availability is not currently checked live.
- Recommendations are limited to products available in `products.json`.
- Product purchasing is not integrated yet.

---

# 🚀 Future Improvements

Planned improvements include:

- 🌐 Real-time product search
- 🛍️ Integration with e-commerce APIs
- 💰 Real-time price comparison
- 📦 Product availability tracking
- ⭐ Review and sentiment analysis
- ⚖️ Side-by-side product comparison
- ❤️ Wishlist functionality
- 👤 Personalized user preferences
- 💬 Conversational shopping assistant
- 🔗 Direct product purchase links
- 📊 Recommendation scoring
- 📱 Mobile-responsive improvements
- ☁️ Cloud deployment

---

# 🎯 Project Goals

ShopGenie was built to demonstrate how AI can simplify online shopping by combining:

```text
Natural Language Processing
        +
Generative AI
        +
Product Filtering
        +
Recommendation Logic
        +
Modern Web Development
```

The main goal is to create a simple interface where users can describe what they need and receive relevant product recommendations without manually applying multiple filters.

---

# 👨‍💻 Author

**Nitish Sharma**

B.Tech Computer Science & Engineering

Interested in:

- Artificial Intelligence
- Generative AI
- Data Analytics
- Web Development

---

# ⭐ Support

If you find this project useful, consider giving the repository a ⭐ on GitHub.

---

## 📄 License

This project is intended for educational and portfolio purposes.
