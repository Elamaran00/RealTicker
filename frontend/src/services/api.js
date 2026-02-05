const API_BASE_URL = "http://localhost:8000";

export const stockAPI = {
  getTopStocks: async (criteria = "volume") => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/stocks/top10?criteria=${criteria}`
      );
      if (!response.ok) throw new Error("Failed to fetch stocks");
      return await response.json();
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  },

  getHistoricalData: async (ticker) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/stocks/${ticker}/history`
      );
      if (!response.ok) throw new Error("Failed to fetch historical data");
      return await response.json();
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  },

  analyzeStock: async (ticker, historicalData) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/stocks/${ticker}/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ticker,
            historical_data: historicalData,
          }),
        }
      );
      if (!response.ok) throw new Error("Failed to analyze stock");
      return await response.json();
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  },
};
