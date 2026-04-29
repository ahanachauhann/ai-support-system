# AI Customer Support Automation System

A production-ready RAG-powered chatbot that answers customer queries from your company's knowledge base, with confidence-based escalation, multi-language support, and an analytics dashboard.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         React Frontend                          │
│     Chat UI · Upload Panel · Admin Dashboard · Lang Selector    │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP (REST)
┌────────────────────────────▼────────────────────────────────────┐
│                      FastAPI Backend                            │
│                                                                 │
│  POST /api/ingest/file   POST /api/ingest/url                  │
│  POST /api/chat          GET  /api/admin/analytics             │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    RAG Pipeline                          │  │
│  │                                                          │  │
│  │  Query → Translate → Embed → Search → Score → Generate  │  │
│  │                                    ↓                    │  │
│  │                              Escalate if < threshold    │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────┬──────────────────────────────────┬────────────────────┘
         │                                  │
┌────────▼──────────┐            ┌──────────▼──────────┐
│   Pinecone        │            │    OpenAI API        │
│   Vector Store    │            │  Embeddings + GPT-4  │
│  (semantic search)│            │                      │
└───────────────────┘            └─────────────────────-┘
```

---

## Project Structure

```
ai-support-system/
├── backend/
│   ├── main.py                    # FastAPI app entry point
│   ├── config.py                  # Settings via pydantic-settings
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/
│   │   └── schemas.py             # Pydantic request/response models
│   ├── routes/
│   │   ├── chat.py                # POST /api/chat
│   │   ├── ingest.py              # POST /api/ingest/*
│   │   └── admin.py               # GET  /api/admin/*
│   ├── services/
│   │   ├── embedding_service.py   # OpenAI embeddings
│   │   ├── vector_store.py        # Pinecone CRUD
│   │   ├── retrieval_service.py   # Semantic search orchestration
│   │   ├── llm_service.py         # GPT-4 response generation
│   │   ├── ingestion_service.py   # PDF / TXT / URL ingestion
│   │   ├── escalation_service.py  # Low-confidence escalation
│   │   └── analytics_service.py   # Query logging & stats
│   └── utils/
│       ├── logger.py              # Structured logging
│       └── text_processing.py     # Cleaning & chunking
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx                # Root component
        ├── styles/global.css
        ├── utils/api.js           # Backend API calls
        ├── hooks/useChat.js       # Chat state management
        └── components/
            ├── MessageBubble.jsx  # Chat message rendering
            ├── ChatInput.jsx      # Input bar + language selector
            ├── TypingIndicator.jsx
            ├── UploadPanel.jsx    # File/URL ingestion modal
            └── AdminDashboard.jsx # Analytics slide-over panel
```

---

## Prerequisites

| Tool    | Version   | Install |
|---------|-----------|---------|
| Python  | 3.10+     | python.org |
| Node.js | 18+       | nodejs.org |
| pip     | latest    | bundled with Python |

**API Keys required:**
- [OpenAI API key](https://platform.openai.com/api-keys)
- [Pinecone API key](https://app.pinecone.io/) (free tier works)

---

## Setup Instructions

### 1. Clone / Download the Project

```bash
cd ai-support-system
```

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # macOS/Linux
# .\venv\Scripts\activate       # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your API keys (see Configuration section below)
```

### 3. Configure `.env`

Open `backend/.env` and fill in:

```env
OPENAI_API_KEY=sk-...           # Your OpenAI key
PINECONE_API_KEY=...            # Your Pinecone key
PINECONE_ENVIRONMENT=us-east-1  # Your Pinecone region
PINECONE_INDEX_NAME=ai-support-index

# Optional: email escalation alerts
SMTP_USER=your@gmail.com
SMTP_PASSWORD=your-app-password
ESCALATION_EMAIL=support@yourcompany.com
```

### 4. Start the Backend

```bash
# From the backend/ directory, with venv activated
python main.py
# Server starts at http://localhost:8000
# API docs at  http://localhost:8000/docs
```

### 5. Frontend Setup

```bash
cd ../frontend

npm install
npm run dev
# App opens at http://localhost:3000
```

---

## Using the System

### Ingest Documents

**Via the UI:**
1. Click **"⬆ Ingest Docs"** in the sidebar
2. Drag & drop a PDF/TXT file, or paste a URL
3. Wait for the "Indexed N chunks" confirmation

**Via the API:**
```bash
# Upload a file
curl -X POST http://localhost:8000/api/ingest/file \
  -F "file=@company_faq.pdf" \
  -F "source_name=Company FAQ"

# Ingest a URL
curl -X POST http://localhost:8000/api/ingest/url \
  -H "Content-Type: application/json" \
  -d '{"url": "https://your-site.com/help", "source_name": "Help Center"}'
```

### Chat

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test-session",
    "message": "What is your refund policy?",
    "language": "en",
    "history": []
  }'
```

### View Analytics

```bash
curl http://localhost:8000/api/admin/analytics
```

---

## Configuration Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `OPENAI_API_KEY` | required | OpenAI secret key |
| `OPENAI_CHAT_MODEL` | `gpt-4o-mini` | Chat model (use `gpt-4o` for best quality) |
| `OPENAI_EMBEDDING_MODEL` | `text-embedding-3-small` | Embedding model |
| `PINECONE_API_KEY` | required | Pinecone secret key |
| `PINECONE_INDEX_NAME` | `ai-support-index` | Index will be auto-created |
| `CHUNK_SIZE` | `512` | Words per chunk |
| `CHUNK_OVERLAP` | `64` | Words of overlap between chunks |
| `TOP_K_RESULTS` | `5` | Number of chunks retrieved per query |
| `CONFIDENCE_THRESHOLD` | `0.60` | Below this → escalate to human |
| `MAX_CHAT_HISTORY` | `10` | Messages kept in memory per session |

---

## Deployment

### Local (Development)

Already covered in setup above. Backend on :8000, frontend on :3000 (Vite proxies `/api` to the backend).

### Docker (Recommended for Production)

**`docker-compose.yml`:**
```yaml
version: '3.9'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    env_file:
      - ./backend/.env
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
    restart: unless-stopped
```

**`backend/Dockerfile`:**
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**`frontend/Dockerfile`:**
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

```bash
docker-compose up --build
```

### Cloud Deployment

#### AWS (EC2 + Elastic Beanstalk)
1. Launch EC2 instance (t3.small minimum)
2. Install Docker + docker-compose
3. Copy project, create `.env`, run `docker-compose up -d`
4. Configure security group to open ports 80/443

#### Railway / Render (Zero-config PaaS)
1. Push to GitHub
2. Connect repo to Railway or Render
3. Set environment variables in the dashboard
4. Deploy — both platforms auto-detect Python and Node apps

#### Google Cloud Run (Serverless)
```bash
# Build and push backend image
gcloud builds submit --tag gcr.io/PROJECT_ID/support-backend ./backend
gcloud run deploy support-backend \
  --image gcr.io/PROJECT_ID/support-backend \
  --platform managed \
  --region us-central1 \
  --set-env-vars OPENAI_API_KEY=...,PINECONE_API_KEY=...
```

---

## How Confidence Scoring Works

```
User query
    │
    ▼
[Embed query] → [Search Pinecone] → [Get top-k matches with cosine similarity]
                                            │
                                    confidence = max(match.score)  [0.0–1.0]
                                            │
                              ┌─────────────┴─────────────┐
                         score ≥ 0.60                score < 0.60
                              │                           │
                     [Generate LLM answer]         [Escalate to human]
                     [Return with sources]         [Log for review]
```

**Tuning the threshold:**
- Raise `CONFIDENCE_THRESHOLD` (e.g. 0.75) → more escalations, higher answer quality
- Lower it (e.g. 0.45) → fewer escalations, more risk of low-quality answers

---

## Escalation System

When confidence is below the threshold:
1. A fallback message is returned to the user
2. The query is logged to `escalation_log.json`
3. An email alert is sent to `ESCALATION_EMAIL` (if SMTP is configured)

View escalations:
```bash
curl http://localhost:8000/api/admin/escalations
```

---

## Multi-Language Support

The system handles non-English queries automatically:
1. Frontend sends the language code (`es`, `fr`, `hi`, etc.) with each request
2. Backend translates the query to English before embedding (for consistent vector space)
3. LLM is instructed to respond in the original user language

---

## License

MIT — use freely in commercial and personal projects.
