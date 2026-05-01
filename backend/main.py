import asyncio
import json
import random
from datetime import datetime
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from transformers import pipeline

app = FastAPI(title="Stock Sentiment MVP")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load FinBERT pipeline
# Using ProsusAI/finbert which is standard for financial sentiment
sentiment_pipeline = pipeline("sentiment-analysis", model="ProsusAI/finbert")

# Simulated tickers and mock tweet templates
TICKERS = ["AAPL", "TSLA", "MSFT", "NVDA"]

TWEET_TEMPLATES = [
    "Just bought more ${ticker}, expecting a huge breakout soon! 🚀",
    "${ticker} is looking weak today, might see a pullback below support levels.",
    "Earnings report for ${ticker} was completely mixed. Not sure what to think.",
    "Massive volume on ${ticker} today. This is incredibly bullish.",
    "Selling my entire position in ${ticker}. The macro environment is too risky right now.",
    "${ticker} announces new product line. This could be a game changer.",
    "Analysts downgrade ${ticker} citing supply chain constraints.",
    "Consolidating around this price for ${ticker}. Waiting for a catalyst.",
]

def generate_mock_tweet():
    ticker = random.choice(TICKERS)
    template = random.choice(TWEET_TEMPLATES)
    text = template.replace("${ticker}", ticker)
    return {
        "id": random.randint(100000, 999999),
        "text": text,
        "ticker": ticker,
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }

async def process_stream(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # Generate 1 to 5 tweets per second
            num_tweets = random.randint(1, 5)
            batch = []
            for _ in range(num_tweets):
                tweet = generate_mock_tweet()
                # Analyze sentiment using FinBERT
                # FinBERT returns labels: 'positive', 'negative', 'neutral'
                result = sentiment_pipeline(tweet["text"])[0]
                
                # Format response
                sentiment_label = result['label'].lower()
                # Map to required terms
                if sentiment_label == 'positive':
                    sentiment = "Bullish"
                elif sentiment_label == 'negative':
                    sentiment = "Bearish"
                else:
                    sentiment = "Neutral"
                    
                processed_tweet = {
                    **tweet,
                    "sentiment": sentiment,
                    "score": result['score']
                }
                batch.append(processed_tweet)
            
            # Send batch over websocket
            await websocket.send_text(json.dumps(batch))
            
            # Wait a bit before sending next batch
            await asyncio.sleep(1)
            
    except Exception as e:
        print(f"WebSocket connection closed: {e}")

@app.websocket("/ws/sentiment")
async def websocket_endpoint(websocket: WebSocket):
    await process_stream(websocket)

@app.get("/health")
def health_check():
    return {"status": "ok"}
