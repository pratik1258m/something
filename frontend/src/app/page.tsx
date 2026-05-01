"use client";

import { useEffect, useState, useRef } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { Activity, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";

interface Tweet {
  id: number;
  text: string;
  ticker: string;
  timestamp: string;
  sentiment: "Bullish" | "Bearish" | "Neutral";
  score: number;
}

interface ChartData {
  time: string;
  bullish: number;
  bearish: number;
  neutral: number;
}

export default function Dashboard() {
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  
  const stats = {
    total: tweets.length,
    bullish: tweets.filter(t => t.sentiment === "Bullish").length,
    bearish: tweets.filter(t => t.sentiment === "Bearish").length,
  };

  useEffect(() => {
    // Connect to FastAPI websocket
    const ws = new WebSocket("ws://127.0.0.1:8000/ws/sentiment");

    ws.onopen = () => setIsConnected(true);
    ws.onclose = () => setIsConnected(false);

    ws.onmessage = (event) => {
      const newTweets: Tweet[] = JSON.parse(event.data);
      
      setTweets(prev => {
        const updated = [...newTweets, ...prev].slice(0, 100); // keep last 100
        return updated;
      });

      // Update chart data
      setChartData(prev => {
        const now = new Date();
        const timeLabel = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
        
        let bull = 0;
        let bear = 0;
        let neut = 0;
        
        newTweets.forEach(t => {
          if (t.sentiment === "Bullish") bull++;
          else if (t.sentiment === "Bearish") bear++;
          else neut++;
        });

        const newDataPoint = {
          time: timeLabel,
          bullish: bull,
          bearish: bear,
          neutral: neut
        };

        const updatedChart = [...prev, newDataPoint].slice(-20); // keep last 20 ticks
        return updatedChart;
      });
    };

    return () => ws.close();
  }, []);

  return (
    <div className="container">
      <header className="header">
        <Activity color="#3b82f6" size={32} />
        <h1>Live Market Sentiment</h1>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '10px', height: '10px', borderRadius: '50%',
            backgroundColor: isConnected ? '#10b981' : '#ef4444',
            boxShadow: `0 0 10px ${isConnected ? '#10b981' : '#ef4444'}`
          }} />
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {isConnected ? 'Live Stream Active' : 'Connecting...'}
          </span>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Processed Signals</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card" style={{ borderBottom: '3px solid var(--bullish)' }}>
          <div className="stat-label">Bullish Momentum</div>
          <div className="stat-value" style={{ color: 'var(--bullish)' }}>{stats.bullish}</div>
        </div>
        <div className="stat-card" style={{ borderBottom: '3px solid var(--bearish)' }}>
          <div className="stat-label">Bearish Pressure</div>
          <div className="stat-value" style={{ color: 'var(--bearish)' }}>{stats.bearish}</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="glass-panel">
          <div className="panel-header">
            Sentiment Flow (Real-time)
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBull" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorBear" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '14px' }}
                />
                <Area type="monotone" dataKey="bullish" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorBull)" />
                <Area type="monotone" dataKey="bearish" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorBear)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel">
          <div className="panel-header">
            Live Intelligence Feed
          </div>
          <div className="feed-container">
            {tweets.map(tweet => (
              <div key={tweet.id} className="tweet-card">
                <div className="tweet-header">
                  <span className="tweet-ticker">${tweet.ticker}</span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {new Date(tweet.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div className="tweet-text">
                  {tweet.text}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`sentiment-badge sentiment-${tweet.sentiment.toLowerCase()}`}>
                    {tweet.sentiment === 'Bullish' && <TrendingUp size={12} style={{ marginRight: '4px' }}/>}
                    {tweet.sentiment === 'Bearish' && <TrendingDown size={12} style={{ marginRight: '4px' }}/>}
                    {tweet.sentiment === 'Neutral' && <AlertCircle size={12} style={{ marginRight: '4px' }}/>}
                    {tweet.sentiment}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Conf: {(tweet.score * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
            {tweets.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
                Waiting for stream...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
