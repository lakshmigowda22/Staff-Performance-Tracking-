# ⚡ PerfTrack - Staff Performance Tracker

A full-stack Staff Performance Tracking application with a FastAPI backend and React/Vite frontend.

---

## 🗂️ Project Structure

```
perftrack/
├── backend/          ← FastAPI Python backend
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example  ← copy this to .env and fill values
│   └── venv/         ← created locally, not pushed
├── frontend/         ← React + Vite frontend
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── App.css
│   │   └── assets/
│   └── package.json
├── run.py            ← Single command launcher (runs both servers)
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start (Single Command)

> This launches **both** backend and frontend together automatically.

```bash
python run.py
```

Once running:
| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:5173        |
| Backend  | http://localhost:8000        |
| API Docs | http://localhost:8000/docs   |

Press `Ctrl+C` to stop all services.

---

## ⚙️ Setup Instructions

### Prerequisites
Make sure you have these installed:
- Python 3.10+
- Node.js 18+
- npm

---

### Step 1 — Clone the repository
```bash
git clone https://github.com/Jhansi813/perftrack.git
cd perftrack
```

---

### Step 2 — Backend Setup

```bash
cd backend
```

Create and activate virtual environment:
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python -m venv venv
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Setup environment variables:
```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Open `.env` and fill in your actual values (get from team lead).

---

### Step 3 — Frontend Setup

```bash
cd ../frontend
npm install
```

---

### Step 4 — Run the project

Go back to root folder and run:
```bash
cd ..
python run.py
```

This will:
1. Start the FastAPI backend on port 8000
2. Start the React/Vite frontend on port 5173
3. Automatically open the app in your browser

---

## 🔐 Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in the values.

Contact the team for the actual credential values — **never share `.env` publicly**.

```env
# Get these from your team lead
DB_PASSWORD=
REDIS_PASSWORD=
REDIS_URL=
SECRET_KEY=
...
```

---

## 🛠️ Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Frontend  | React + Vite            |
| Backend   | FastAPI (Python)        |
| Database  | Supabase (PostgreSQL)   |
| Cache     | Redis Cloud             |
| Auth      | JWT Tokens              |

---

## 📡 API Endpoints

Full interactive docs available at: **http://localhost:8000/docs**

---

## 👥 Team

| Role       | Responsibility              |
|------------|-----------------------------|
| Backend    | FastAPI + Redis + Supabase  |
| Frontend   | React + Vite UI             |
| Deployment | Cloud deployment            |

---

## ❓ Troubleshooting

**Backend not starting?**
- Make sure `venv` is created inside `backend/` folder
- Run `pip install -r requirements.txt` inside backend

**Frontend not starting?**
- Run `npm install` inside frontend folder
- Make sure Node.js 18+ is installed

**Port already in use?**
- Kill the process using port 8000 or 5173
- Windows: `netstat -ano | findstr :8000` then `taskkill /PID <pid> /F`

**`.env` missing?**
- Copy `.env.example` to `.env` and fill in values from team lead
