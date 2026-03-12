# ⚡ IntelliQuery — Vite + React Frontend

AI-powered MySQL database agent with a modern React UI.

---

## 🗂 Project Structure

```
intelliquery-react/
├── backend/                  ← FastAPI Python backend
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example          ← Copy to .env and fill in
│   ├── db/connector.py       ← MySQL connection
│   └── agent/query_agent.py  ← Claude AI agent
│
├── src/                      ← React frontend (Vite)
│   ├── main.jsx
│   ├── App.jsx               ← Main layout
│   ├── api.js                ← Backend API calls
│   ├── index.css             ← Global styles
│   └── components/
│       ├── Sidebar.jsx       ← Table list + connection status
│       ├── MessageBubble.jsx ← Chat messages with SQL + table rendering
│       ├── ChatInput.jsx     ← Auto-resizing input
│       ├── WelcomeScreen.jsx ← Suggestion chips
│       └── TypingIndicator.jsx
│
├── package.json
├── vite.config.js            ← Proxy /api → localhost:8000
└── index.html
```

---

## 🚀 How to Run

### Step 1 — Start Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux

pip install -r requirements.txt
cp .env.example .env         # Fill in your MySQL + Anthropic credentials
uvicorn main:app --reload --port 8000
```

### Step 2 — Start Frontend

Open a NEW terminal:

```bash
# Go to the root intelliquery-react folder
npm install
npm run dev
```

Open http://localhost:5173 in your browser 🎉

---

## ⚙️ .env Configuration

```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name
```

---

## 🔌 How the Proxy Works

Vite proxies all `/api/*` requests to `http://localhost:8000` automatically.
So `fetch('/api/chat')` in React → hits `http://localhost:8000/chat` on backend.
No CORS issues, no hardcoded URLs!
