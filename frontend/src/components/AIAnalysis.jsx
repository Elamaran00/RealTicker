import React, { useState, useEffect } from "react";
import { stockAPI } from "../services/api";
import Loader from "./Loader";
import "./AIAnalysis.css";

const AIAnalysis = ({ stock, onBack }) => {
  const [analysis, setAnalysis] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (stock) {
      fetchAnalysis();
    }
  }, [stock]);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);

      const history = await stockAPI.getHistoricalData(stock.ticker);
      setHistoricalData(history);

      const analysisResult = await stockAPI.analyzeStock(stock.ticker, history);
      setAnalysis(analysisResult);
    } catch (err) {
      setError("Failed to analyze stock. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case "Upward":
        return "📈";
      case "Downward":
        return "📉";
      default:
        return "↔️";
    }
  };

  const getTrendClass = (trend) => {
    switch (trend) {
      case "Upward":
        return "trend-up";
      case "Downward":
        return "trend-down";
      default:
        return "trend-neutral";
    }
  };

  const getRiskClass = (risk) => {
    switch (risk) {
      case "High":
        return "risk-high";
      case "Medium":
        return "risk-medium";
      case "Low":
        return "risk-low";
      default:
        return "";
    }
  };

  const getActionIcon = (action) => {
    if (action.includes("Long-term")) return "✅";
    if (action.includes("Short-term")) return "👁️";
    return "⚠️";
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  const calculateMetrics = () => {
    if (!historicalData.length) return {};

    const prices = historicalData.map((d) => d.close);
    const changes = prices
      .slice(1)
      .map((price, i) => ((price - prices[i]) / prices[i]) * 100);

    return {
      avgChange: (changes.reduce((a, b) => a + b, 0) / changes.length).toFixed(
        2
      ),
      volatility: Math.sqrt(
        changes.reduce((a, b) => a + Math.pow(b, 2), 0) / changes.length
      ).toFixed(2),
      maxGain: Math.max(...changes).toFixed(2),
      maxLoss: Math.min(...changes).toFixed(2),
      avgVolume: (
        historicalData.reduce((sum, d) => sum + d.volume, 0) /
        historicalData.length /
        1000000
      ).toFixed(1),
    };
  };

  const metrics = calculateMetrics();

  if (loading) {
    return (
      <div className="loading-state">
        <Loader message="AI is analyzing stock data..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-message">
        <h3>❌ Analysis Failed</h3>
        <p>{error}</p>
        <button className="retry-button" onClick={fetchAnalysis}>
          Retry Analysis
        </button>
      </div>
    );
  }

  return (
    <div className="ai-analysis-container">
      {/* Back Button */}
      <button className="back-button" onClick={onBack}>
        ← Back to Stocks
      </button>

      {/* Stock Header */}
      <div className="stock-header">
        <div className="stock-header-content">
          <div className="stock-info">
            <div className="stock-avatar">{stock.ticker.charAt(0)}</div>
            <div className="stock-details">
              <h1>{stock.ticker}</h1>
              <p>{stock.company_name}</p>
            </div>
          </div>
          <div className="stock-price">
            <div className="price">{formatPrice(stock.current_price)}</div>
            <div
              className={`price-change ${
                stock.daily_change_percent > 0 ? "trend-up" : "trend-down"
              }`}
            >
              {stock.daily_change_percent > 0 ? "↑" : "↓"}
              {Math.abs(stock.daily_change_percent).toFixed(2)}%
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="quick-stats">
        <div className="stat-item">
          <span className="stat-label">Volume</span>
          <span className="stat-value">{stock.volume}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Sector</span>
          <span className="stat-value">{stock.sector}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Volatility</span>
          <span className="stat-value volatility">{metrics.volatility}%</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Market Cap</span>
          <span className="stat-value">
            $
            {(
              (stock.current_price * parseFloat(stock.volume) * 1000000) /
              1000000000
            ).toFixed(1)}
            B
          </span>
        </div>
      </div>

      {/* Analysis Content */}
      <div className="analysis-content">
        {analysis && (
          <>
            {/* AI Summary */}
            <div className="ai-summary-card">
              <div className="ai-summary-header">
                <div className="ai-icon">🤖</div>
                <div>
                  <h2 className="section-title">AI Analysis Summary</h2>
                  <p>
                    Powered by HuggingFace LLM • Based on 6 months historical
                    data
                  </p>
                </div>
              </div>

              <p className="reasoning-content">{analysis.summary}</p>
            </div>

            {/* Key Metrics */}
            <div className="metrics-grid">
              <div className="metric-card">
                <div className={`metric-icon ${getTrendClass(analysis.trend)}`}>
                  {getTrendIcon(analysis.trend)}
                </div>
                <div className="metric-value">{analysis.trend} Trend</div>
                <div className="metric-label">Price Direction</div>
              </div>

              <div className="metric-card">
                <div
                  className={`metric-icon ${getRiskClass(analysis.risk_level)}`}
                >
                  {analysis.risk_level === "High"
                    ? "🔥"
                    : analysis.risk_level === "Medium"
                    ? "⚠️"
                    : "🛡️"}
                </div>
                <div
                  className={`metric-value ${getRiskClass(
                    analysis.risk_level
                  )}`}
                >
                  {analysis.risk_level} Risk
                </div>
                <div className="metric-label">Investment Risk</div>
              </div>

              <div className="metric-card">
                <div className="metric-icon">
                  {getActionIcon(analysis.suggested_action)}
                </div>
                <div className="metric-value">{analysis.suggested_action}</div>
                <div className="metric-label">Suggested Action</div>
              </div>
            </div>

            {/* Detailed Reasoning */}
            <div className="reasoning-section">
              <h3 className="section-title">📋 Analysis Details</h3>
              <p className="reasoning-content">{analysis.reasoning}</p>

              <div style={{ marginTop: "24px" }}>
                <h4 style={{ margin: "0 0 12px 0", color: "#555" }}>
                  Key Factors Considered:
                </h4>
                <ul
                  style={{
                    marginLeft: "20px",
                    color: "#666",
                    lineHeight: "1.8",
                  }}
                >
                  <li>6-month price trend analysis</li>
                  <li>Volatility and risk assessment</li>
                  <li>Trading volume patterns</li>
                  <li>Market sector performance</li>
                  <li>Comparative analysis with peers</li>
                </ul>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="disclaimer">
              <div className="disclaimer-icon">⚠️</div>
              <div>
                <strong>Disclaimer:</strong> {analysis.disclaimer}
                <p style={{ margin: "4px 0 0 0", fontSize: "14px" }}>
                  This analysis is for educational purposes only and not
                  financial advice.
                </p>
              </div>
            </div>

            {/* Refresh Button */}
            <button className="refresh-button" onClick={fetchAnalysis}>
              🔄 Refresh AI Analysis
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default AIAnalysis;
