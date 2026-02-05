import React, { useState } from "react";
import StockTable from "./components/StockTable";
import AIAnalysis from "./components/AIAnalysis";
import StockGraph from "./components/StockGraph"; 
import MarketTrends from "./components/MarketTrends";
import Loader from "./components/Loader";
import "./App.css";

function App() {
  const [selectedStock, setSelectedStock] = useState(null);
  const [viewMode, setViewMode] = useState("dashboard");
  const [loading, setLoading] = useState(false);

  const handleStockSelect = (stock, action = "details") => {
    setSelectedStock(stock);

    // Different views based on button clicked
    if (action === "graph") {
      setViewMode("graph");
    } else if (action === "analyze") {
      setViewMode("analysis");
    } else {
      setViewMode("details");
    }
  };

  const handleBackToDashboard = () => {
    setViewMode("dashboard");
    setSelectedStock(null);
  };

  const handleViewMarketTrends = () => {
    setViewMode("market-trends");
  };

  const handleStartAnalysis = () => {
    const stockTable = document.querySelector(".stock-table-container");
    if (stockTable) {
      stockTable.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleRefreshData = async () => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setLoading(false);
  };

  const renderContent = () => {
    switch (viewMode) {
      case "dashboard":
        return (
          <>
            {/* Hero Section */}
            <div className="hero-section">
              <h2>AI-Powered Stock Insights</h2>
              <p>
                Analyze 6 months of historical data with artificial
                intelligence. Get trend analysis, risk assessment, and
                investment recommendations.
              </p>
              <div className="hero-actions">
                <button
                  className="primary-btn"
                  onClick={handleStartAnalysis}
                  disabled={loading}
                >
                  {loading ? "⏳ Loading..." : "📊 Start Analysis"}
                </button>
                <button
                  className="secondary-btn"
                  onClick={handleViewMarketTrends}
                  disabled={loading}
                >
                  📈 View Market Trends
                </button>
              </div>
            </div>

            {/* Metrics */}
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-label">Market Performance</div>
                <div className="metric-value">+8.2%</div>
                <span className="metric-change change-up">+2.1%</span>
              </div>
              <div className="metric-card">
                <div className="metric-label">Average Volatility</div>
                <div className="metric-value">12.4%</div>
                <span className="metric-change change-down">-0.8%</span>
              </div>
              <div className="metric-card">
                <div className="metric-label">Top Gainers</div>
                <div className="metric-value">23</div>
                <span className="metric-change change-up">+5</span>
              </div>
              <div className="metric-card">
                <div className="metric-label">AI Accuracy</div>
                <div className="metric-value">87.5%</div>
                <span className="metric-change change-up">+3.2%</span>
              </div>
            </div>

            {/* Insights */}
            <div className="insights-section">
              <div className="insight-card">
                <h3>📊 Risk Assessment</h3>
                <div className="risk-meter">
                  <div className="meter-labels">
                    <span>Low</span>
                    <span>Medium</span>
                    <span>High</span>
                  </div>
                  <div className="meter-bar">
                    <div className="meter-fill" style={{ width: "65%" }}></div>
                  </div>
                </div>
              </div>
              <div className="insight-card">
                <h3>📈 Market Trend</h3>
                <div className="trend-display">
                  <div className="trend-icon-large">📈</div>
                  <div className="trend-text">
                    <h4>Bullish</h4>
                    <p>Overall market trending upward</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stock Table */}
            <StockTable onStockSelect={handleStockSelect} />
          </>
        );

      case "analysis":
        return (
          <AIAnalysis stock={selectedStock} onBack={handleBackToDashboard} />
        );

      case "graph":
        return (
          <StockGraph stock={selectedStock} onBack={handleBackToDashboard} />
        );

      case "market-trends":
        return <MarketTrends onBack={handleBackToDashboard} />;

      default:
        return null;
    }
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <div className="logo-icon">📈</div>
            <div className="logo-text">
              <h1>RealTicker</h1>
              <p>AI-Powered Stock Insights Platform</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="market-status">
              <span style={{ color: "#10b981" }}>●</span>
              Live Market
            </div>
            <button
              className="refresh-btn"
              onClick={handleRefreshData}
              disabled={loading}
            >
              {loading ? "🔄 Refreshing..." : "🔄 Refresh Data"}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {loading && viewMode === "dashboard" ? (
          <div className="loading-overlay">
            <Loader message="Refreshing market data..." />
          </div>
        ) : (
          renderContent()
        )}

        {/* Footer */}
        <footer className="app-footer">
          <div className="footer-content">
            <div className="disclaimer-box">
              <strong>Disclaimer:</strong> This platform provides AI-generated
              analysis for educational purposes only. Not financial advice. Past
              performance does not guarantee future results.
            </div>
            <div className="footer-info">
              © 2026 RealTicker • Powered by HuggingFace AI • Data updates every
              15 minutes
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
