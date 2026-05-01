# Real-time Stock Market Sentiment Dashboard

A minimal, precise MVP that simulates a real-time high-throughput social sentiment analysis pipeline for the stock market using AI (FinBERT).

## Architecture
- **Backend**: FastAPI, Websockets, HuggingFace Transformers (ProsusAI/finbert)
- **Frontend**: Next.js (App Router), Recharts, Lucide-React, Custom Glassmorphism UI
- **Model**: `ProsusAI/finbert` (accurate specifically for finance sentiment)

## How to Run

### 1. Start the Backend (AI Sentiment Engine)
Open a terminal and navigate to the backend folder:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
*Note: The first run might take a minute as it downloads the FinBERT model.*

### 2. Start the Frontend (Live Dashboard)
Open another terminal and navigate to the frontend folder:
```bash
cd frontend
npm install
npm run dev
```

### 3. View the Dashboard
Open [http://localhost:3000](http://localhost:3000) in your browser. You will see the WebSocket connect and real-time sentiment analysis streaming in!
