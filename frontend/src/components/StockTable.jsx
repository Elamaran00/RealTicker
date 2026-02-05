import React, { useState, useEffect } from "react";
import { stockAPI } from "../services/api";
import Loader from "./Loader";
import "./StockTable.css";

const StockTable = ({ onStockSelect }) => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [criteria, setCriteria] = useState("volume");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedGraphTicker, setSelectedGraphTicker] = useState(null);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchTopStocks();
  }, [criteria]);

  const fetchTopStocks = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await stockAPI.getTopStocks(criteria);
      setStocks(data.stocks || []);
    } catch (err) {
      setError("Failed to fetch stocks. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleCriteriaChange = (e) => {
    setCriteria(e.target.value);
  };

  const handleViewGraph = async (stock) => {
    try {
      // Show loading for this specific stock
      const stockWithGraph = { ...stock, loadingGraph: true };
      onStockSelect(stockWithGraph, "graph");
    } catch (err) {
      console.error("Error preparing graph:", err);
    }
  };

  const handleAnalyzeStock = async (stock) => {
    try {
      const stockWithAnalysis = { ...stock, loadingAnalysis: true };
      onStockSelect(stockWithAnalysis, "analyze");
    } catch (err) {
      console.error("Error preparing analysis:", err);
    }
  };

  const filteredStocks = stocks.filter(
    (stock) =>
      stock.ticker.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stock.company_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredStocks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStocks = filteredStocks.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const getChangeColor = (change) => {
    if (change > 0) return "change-positive";
    if (change < 0) return "change-negative";
    return "change-neutral";
  };

  const getTrendIcon = (change) => {
    if (change > 0) return "↑";
    if (change < 0) return "↓";
    return "→";
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  if (loading) {
    return <Loader message="Loading stock data..." />;
  }

  if (error) {
    return (
      <div className="error-alert">
        <strong>Error:</strong> {error}
      </div>
    );
  }

  return (
    <div className="stock-table-container">
      {/* Header */}
      <div className="table-header">
        <h2>Top 10 Stocks</h2>
        <p>Click 📊 for price charts | Click 🤖 for AI analysis</p>
      </div>

      {/* Controls */}
      <div className="controls-row">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search stocks..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>

        <select
          className="sort-select"
          value={criteria}
          onChange={handleCriteriaChange}
        >
          <option value="volume">📈 Highest Volume</option>
          <option value="growth">🚀 Highest Growth</option>
          <option value="market_cap">💰 Market Cap</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="stock-table">
          <thead>
            <tr>
              <th>Ticker</th>
              <th>Company</th>
              <th>Price</th>
              <th>Change %</th>
              <th>Volume</th>
              <th>Sector</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedStocks.map((stock) => (
              <tr key={stock.ticker}>
                <td>
                  <div className="ticker-cell">
                    <div className="ticker-avatar">
                      {stock.ticker.charAt(0)}
                    </div>
                    <div>
                      <div className="ticker-symbol">{stock.ticker}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="company-name">{stock.company_name}</div>
                </td>
                <td className="price-cell">
                  {formatPrice(stock.current_price)}
                </td>
                <td>
                  <div
                    className={`change-cell ${getChangeColor(
                      stock.daily_change_percent
                    )}`}
                  >
                    <span className="trend-icon">
                      {getTrendIcon(stock.daily_change_percent)}
                    </span>
                    <span>
                      {stock.daily_change_percent > 0 ? "+" : ""}
                      {stock.daily_change_percent.toFixed(2)}%
                    </span>
                  </div>
                </td>
                <td>
                  <span className="volume-chip">{stock.volume}</span>
                </td>
                <td>
                  <span className="sector-chip">{stock.sector}</span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="action-btn btn-graph"
                      onClick={() => handleViewGraph(stock)}
                      title="View Price Chart"
                    >
                      📊 Chart
                    </button>
                    <button
                      className="action-btn btn-analyze"
                      onClick={() => handleAnalyzeStock(stock)}
                      title="AI Analysis"
                    >
                      🤖 AI
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="table-footer">
        <div className="page-info">
          Showing {startIndex + 1}-
          {Math.min(startIndex + itemsPerPage, filteredStocks.length)} of{" "}
          {filteredStocks.length} stocks
        </div>
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            className="pagination-btn"
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default StockTable;
