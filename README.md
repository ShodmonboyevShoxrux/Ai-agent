# 🤖 AI Agent

A full-featured web application for chatting with an AI agent. Users register, log in securely with JWT authentication, and interact in real time with a personal AI agent powered by Mistral AI.

## ✨ Features

- 🔐 Secure registration and login (JWT authentication, bcrypt password hashing)
- 💬 Real-time chat with an AI agent (Mistral AI integration)
- 🕓 Persistent chat history
- 📱 Responsive, modern UI (Tailwind CSS)
- 🗂️ Sidebar navigation — Chat, History, Agent Settings, Profile
- 🔒 Token-protected REST API endpoints

## 🛠️ Tech Stack

**Backend:**
- Python 3.11
- FastAPI — REST API framework
- SQLAlchemy — ORM
- MySQL — database
- Pydantic — data validation
- JWT (python-jose) — authentication
- Passlib + bcrypt — password hashing
- Mistral AI SDK — AI agent integration

**Frontend:**
- Jinja2 — server-side templating
- Tailwind CSS — styling
- Vanilla JavaScript (Fetch API) — dynamic interactivity

## 📁 Project Structure

\`\`\`
ai-agent/
├── app/
│   ├── main.py              # FastAPI application entry point
│   ├── database.py          # DB connection setup
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── auth.py              # JWT and password utilities
│   ├── dependencies.py      # Authentication dependencies
│   ├── routers/
│   │   ├── auth.py          # Login/Register endpoints
│   │   └── chat.py          # AI chat endpoints
│   ├── templates/           # HTML pages
│   └── static/                # CSS and JS files
├── requirements.txt
├── .env.example
└── README.md
\`\`\`

## 🚀 Getting Started

1. Clone the repository:
\`\`\`bash
git clone https://github.com/USERNAME/ai-agent.git
cd ai-agent
\`\`\`

2. Create and activate a virtual environment:
\`\`\`bash
python -m venv venv
venv\\Scripts\\activate
\`\`\`

3. Install dependencies:
\`\`\`bash
pip install -r requirements.txt
\`\`\`

4. Create the database in MySQL:
\`\`\`sql
CREATE DATABASE ai_agent;
\`\`\`

5. Copy `.env.example` to `.env` and fill in your own values:
\`\`\`bash
cp .env.example .env
\`\`\`

6. Run the server:
\`\`\`bash
uvicorn app.main:app --reload
\`\`\`

7. Open in your browser: `http://127.0.0.1:8000`

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|--------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| POST | `/api/chat/send` | Send a message to the AI agent |
| GET | `/api/chat/history` | Get chat history |

Full interactive API docs available at: `http://127.0.0.1:8000/docs`

## 📸 Screenshots

## 📸 Screenshots

### Login
![Login](screenshots/login.png)

### Register
![Register](screenshots/register.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

## 👤 Author
Shoxrux Shodmonboyev