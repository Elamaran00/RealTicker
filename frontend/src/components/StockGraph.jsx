import React, { useState, useEffect } from "react";
import { stockAPI } from "../services/api";
import Loader from "./Loader";
import "./StockGraph.css";

const StockGraph = ({ stock, onBack }) => {
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeframe, setTimeframe] = useState("6M");
  const [chartType, setChartType] = useState("line");

  useEffect(() => {
    fetchHistoricalData();
  }, [stock, timeframe]);

  const fetchHistoricalData = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await stockAPI.getHistoricalData(stock.ticker);
      setHistoricalData(data);
    } catch (err) {
      setError("Failed to fetch historical data. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getTimeframeData = () => {
    if (!historicalData.length) return [];

    let days;
    switch (timeframe) {
      case "1M":
        days = 30;
        break;
      case "3M":
        days = 90;
        break;
      case "6M":
        days = 180;
        break;
      case "1Y":
        days = 365;
        break;
      default:
        days = historicalData.length;
    }

    return historicalData.slice(-days);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  const calculateStats = () => {
    const data = getTimeframeData();
    if (!data.length) return {};

    const prices = data.map((d) => d.close);
    const volumes = data.map((d) => d.volume);

    const startPrice = prices[0];
    const endPrice = prices[prices.length - 1];
    const change = endPrice - startPrice;
    const changePercent = (change / startPrice) * 100;

    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const avgVolume = Math.round(
      volumes.reduce((a, b) => a + b, 0) / volumes.length
    );

    return {
      startPrice,
      endPrice,
      change,
      changePercent,
      high,
      low,
      avgVolume,
    };
  };

  const renderChart = () => {
    const data = getTimeframeData();
    if (!data.length) return null;

    const stats = calculateStats();
    const isPositive = stats.change >= 0;

    // Simple SVG chart implementation
    const width = 800;
    const height = 400;
    const padding = 60;

    const prices = data.map((d) => d.close);
    const dates = data.map((d) => d.date);

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;

    const xScale = (index) =>
      padding + (index / (prices.length - 1)) * (width - 2 * padding);
    const yScale = (price) =>
      height -
      padding -
      ((price - minPrice) / priceRange) * (height - 2 * padding);

    // Create path for line chart
    let path = "";
    prices.forEach((price, index) => {
      const x = xScale(index);
      const y = yScale(price);
      if (index === 0) {
        path = `M ${x} ${y}`;
      } else {
        path += ` L ${x} ${y}`;
      }
    });

    // Create area path
    let areaPath = path;
    areaPath += ` L ${xScale(prices.length - 1)} ${height - padding}`;
    areaPath += ` L ${padding} ${height - padding} Z`;

    return (
      <div className="chart-container">
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <g key={`grid-${i}`}>
              <line
                x1={padding}
                y1={height - padding - ratio * (height - 2 * padding)}
                x2={width - padding}
                y2={height - padding - ratio * (height - 2 * padding)}
                stroke="#e0e0e0"
                strokeWidth="1"
                strokeDasharray="4"
              />
              <text
                x={padding - 10}
                y={height - padding - ratio * (height - 2 * padding)}
                textAnchor="end"
                fill="#666"
                fontSize="12"
              >
                {formatPrice(minPrice + ratio * priceRange)}
              </text>
            </g>
          ))}

          {/* Area under line */}
          <path
            d={areaPath}
            fill={
              isPositive ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)"
            }
            stroke="none"
          />

          {/* Main line */}
          <path
            d={path}
            fill="none"
            stroke={isPositive ? "#10b981" : "#ef4444"}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {prices.map((price, index) => (
            <circle
              key={index}
              cx={xScale(index)}
              cy={yScale(price)}
              r="3"
              fill={isPositive ? "#10b981" : "#ef4444"}
              stroke="white"
              strokeWidth="2"
            />
          ))}

          {/* Axes */}
          <line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            stroke="#666"
            strokeWidth="2"
          />
          <line
            x1={padding}
            y1={padding}
            x2={padding}
            y2={height - padding}
            stroke="#666"
            strokeWidth="2"
          />

          {/* Date labels */}
          {dates
            .filter((_, i) => i % Math.floor(dates.length / 6) === 0)
            .map((date, i) => {
              const index = i * Math.floor(dates.length / 6);
              return (
                <text
                  key={date}
                  x={xScale(index)}
                  y={height - padding + 20}
                  textAnchor="middle"
                  fill="#666"
                  fontSize="12"
                >
                  {new Date(date).toLocaleDateString("en-US", {
                    month: "short",
                  })}
                </text>
              );
            })}
        </svg>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="stock-graph-container">
        <button className="back-button" onClick={onBack}>
          ← Back to Stocks
        </button>
        <div className="loading-state">
          <Loader message="Loading price chart..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="stock-graph-container">
        <button className="back-button" onClick={onBack}>
          ← Back to Stocks
        </button>
        <div className="error-message">
          <h3>❌ Failed to Load Chart</h3>
          <p>{error}</p>
          <button className="retry-button" onClick={fetchHistoricalData}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const stats = calculateStats();
  const isPositive = stats.change >= 0;

  return (
    <div className="stock-graph-container">
      <button className="back-button" onClick={onBack}>
        ← Back to Stocks
      </button>

      <div className="graph-header">
        <div className="stock-info-large">
          <div className="stock-avatar-large">{stock.ticker.charAt(0)}</div>
          <div>
            <h1>{stock.ticker}</h1>
            <p>{stock.company_name}</p>
          </div>
        </div>

        <div className="price-info-large">
          <div className="current-price-large">
            {formatPrice(stats.endPrice)}
          </div>
          <div
            className={`price-change-large ${
              isPositive ? "positive" : "negative"
            }`}
          >
            {isPositive ? "↗" : "↘"} {formatPrice(Math.abs(stats.change))} (
            {stats.changePercent.toFixed(2)}%)
          </div>
        </div>
      </div>

      <div className="chart-controls">
        <div className="timeframe-selector">
          {["1M", "3M", "6M", "1Y"].map((tf) => (
            <button
              key={tf}
              className={`timeframe-btn ${timeframe === tf ? "active" : ""}`}
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </button>
          ))}
        </div>

        <div className="chart-type-selector">
          <button
            className={`chart-type-btn ${chartType === "line" ? "active" : ""}`}
            onClick={() => setChartType("line")}
          >
            📈 Line
          </button>
        </div>
      </div>

      <div className="chart-wrapper">{renderChart()}</div>

      <div className="key-stats">
        <h2>📊 Key Statistics ({timeframe})</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Open</div>
            <div className="stat-value">{formatPrice(stats.startPrice)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">High</div>
            <div className="stat-value">{formatPrice(stats.high)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Low</div>
            <div className="stat-value">{formatPrice(stats.low)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Change</div>
            <div
              className={`stat-value ${isPositive ? "positive" : "negative"}`}
            >
              {isPositive ? "+" : ""}
              {stats.changePercent.toFixed(2)}%
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Volume</div>
            <div className="stat-value">
              {(stats.avgVolume / 1000000).toFixed(1)}M
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Range</div>
            <div className="stat-value">
              {formatPrice(stats.high - stats.low)}
            </div>
          </div>
        </div>
      </div>

      <div className="volume-section">
        <h3>📈 Trading Volume</h3>
        <div className="volume-bars">
          {getTimeframeData()
            .slice(-20)
            .map((day, index) => (
              <div key={index} className="volume-bar-container">
                <div
                  className="volume-bar"
                  style={{
                    height: `${Math.min(100, (day.volume / 10000000) * 100)}%`,
                    backgroundColor:
                      day.close >= day.open ? "#10b981" : "#ef4444",
                  }}
                />
                <div className="volume-date">
                  {new Date(day.date).getDate()}
                </div>
              </div>
            ))}
        </div>
      </div>

      <div className="chart-actions">
        <button className="action-btn primary" onClick={fetchHistoricalData}>
          🔄 Refresh Chart
        </button>
        <button
          className="action-btn secondary"
          onClick={() => {
            const stockWithAnalysis = { ...stock };
            onBack();
            setTimeout(() => {
              const event = new CustomEvent("analyzeStock", {
                detail: stockWithAnalysis,
              });
              window.dispatchEvent(event);
            }, 100);
          }}
        >
          🤖 Get AI Analysis
        </button>
      </div>
    </div>
  );
};

export default StockGraph;
