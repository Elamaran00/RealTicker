import React, { useState, useEffect } from "react";
import "./MarketTrends.css";

const MarketTrends = ({ onBack }) => {
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("1M");

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setTrends(generateMockTrends());
      setLoading(false);
    }, 1000);
  }, [timeframe]);

  const generateMockTrends = () => {
    const sectors = [
      "Technology",
      "Healthcare",
      "Finance",
      "Energy",
      "Consumer",
      "Industrial",
      "Utilities",
      "Real Estate",
    ];

    return sectors
      .map((sector) => ({
        sector,
        performance: (Math.random() * 20 - 5).toFixed(1), // -5% to +15%
        trend: Math.random() > 0.5 ? "up" : "down",
        volatility: (Math.random() * 15 + 5).toFixed(1), // 5-20%
        topPerformer: Math.random() > 0.7 ? "AAPL" : "MSFT",
        sentiment: Math.random() > 0.6 ? "Bullish" : "Neutral",
      }))
      .sort((a, b) => b.performance - a.performance);
  };

  if (loading) {
    return (
      <div className="market-trends-container">
        <button className="back-button" onClick={onBack}>
          ← Back to Dashboard
        </button>
        <div className="loading-state">
          <div className="loader"></div>
          <p>Loading market trends...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="market-trends-container">
      <button className="back-button" onClick={onBack}>
        ← Back to Dashboard
      </button>

      <div className="trends-header">
        <h1>📈 Market Trends Analysis</h1>
        <p>Comprehensive overview of market sector performance and trends</p>

        <div className="timeframe-selector">
          {["1D", "1W", "1M", "3M", "6M", "1Y"].map((tf) => (
            <button
              key={tf}
              className={`timeframe-btn ${timeframe === tf ? "active" : ""}`}
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="market-overview">
        <div className="overview-card">
          <div className="overview-icon">📊</div>
          <div className="overview-content">
            <h3>Overall Market</h3>
            <div className="overview-value positive">+8.2%</div>
            <p>Bullish trend continuing</p>
          </div>
        </div>

        <div className="overview-card">
          <div className="overview-icon">⚡</div>
          <div className="overview-content">
            <h3>Volume</h3>
            <div className="overview-value">4.2B</div>
            <p>+12% from yesterday</p>
          </div>
        </div>

        <div className="overview-card">
          <div className="overview-icon">📉</div>
          <div className="overview-content">
            <h3>Volatility Index</h3>
            <div className="overview-value">18.5</div>
            <p>Moderate market volatility</p>
          </div>
        </div>
      </div>

      <div className="sector-trends">
        <h2>Sector Performance</h2>

        <div className="trends-table">
          <table>
            <thead>
              <tr>
                <th>Sector</th>
                <th>Performance</th>
                <th>Trend</th>
                <th>Volatility</th>
                <th>Top Performer</th>
                <th>Sentiment</th>
              </tr>
            </thead>
            <tbody>
              {trends.map((trend, index) => (
                <tr key={trend.sector}>
                  <td>
                    <div className="sector-info">
                      <div
                        className="sector-color"
                        style={{
                          backgroundColor: `hsl(${index * 40}, 70%, 50%)`,
                        }}
                      ></div>
                      <span>{trend.sector}</span>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`performance ${
                        parseFloat(trend.performance) >= 0
                          ? "positive"
                          : "negative"
                      }`}
                    >
                      {trend.performance}%
                    </span>
                  </td>
                  <td>
                    <span className={`trend-indicator ${trend.trend}`}>
                      {trend.trend === "up" ? "↗" : "↘"}
                    </span>
                  </td>
                  <td>
                    <div className="volatility-bar">
                      <div
                        className="volatility-fill"
                        style={{
                          width: `${Math.min(100, trend.volatility * 5)}%`,
                        }}
                      ></div>
                      <span>{trend.volatility}%</span>
                    </div>
                  </td>
                  <td>
                    <span className="top-performer">{trend.topPerformer}</span>
                  </td>
                  <td>
                    <span
                      className={`sentiment ${trend.sentiment.toLowerCase()}`}
                    >
                      {trend.sentiment}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="key-insights">
        <h2>Key Insights</h2>
        <div className="insights-grid">
          <div className="insight-card">
            <h3>🏆 Leading Sector</h3>
            <p>
              Technology sector showing strongest growth at +
              {trends[0]?.performance || "15.2"}%
            </p>
          </div>
          <div className="insight-card">
            <h3>⚠️ Watch Out</h3>
            <p>Energy sector underperforming due to regulatory changes</p>
          </div>
          <div className="insight-card">
            <h3>📊 Market Sentiment</h3>
            <p>Overall bullish sentiment with increased retail participation</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketTrends;
