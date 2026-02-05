import json
import random
import os
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from enum import Enum
import numpy as np
import pandas as pd
from pydantic import BaseModel, Field
from transformers import pipeline

class Trend(str, Enum):
    UPWARD = "Upward"
    DOWNWARD = "Downward" 
    SIDEWAYS = "Sideways"

class RiskLevel(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"

class Action(str, Enum):
    LONG_TERM = "Long-term investment"
    SHORT_TERM = "Short-term watch"
    AVOID = "Avoid (with reason)"

class StockData(BaseModel):
    ticker: str
    company_name: str
    current_price: float
    daily_change_percent: float
    volume: str  # e.g., "78M"
    sector: Optional[str] = None
    industry: Optional[str] = None
    market_cap: Optional[str] = None

class HistoricalData(BaseModel):
    date: str  # ISO format date string
    open: float
    high: float
    low: float
    close: float
    volume: int

class AnalysisRequest(BaseModel):
    ticker: str
    historical_data: List[HistoricalData]

class AnalysisResponse(BaseModel):
    ticker: str
    trend: Trend
    risk_level: RiskLevel
    suggested_action: Action
    reasoning: str
    summary: str
    disclaimer: str = "This is AI-generated analysis and not financial advice."
    analysis_date: str = Field(default_factory=lambda: datetime.now().isoformat())

class TopStocksResponse(BaseModel):
    stocks: List[StockData]
    criteria: str
    last_updated: str

class StockService:
    def __init__(self):
        self.stock_db = self._load_stock_database()
        self.llm_pipeline = self._initialize_llm()
        
    def _load_stock_database(self) -> List[Dict]:
        """Load stock database from JSON file"""
        try:
            # Get the path to the data directory
            current_dir = os.path.dirname(os.path.abspath(__file__))
            data_path = os.path.join(current_dir, "..", "data", "mock_stocks.json")
            
            with open(data_path, 'r') as f:
                data = json.load(f)
                return data.get("stocks", [])
        except FileNotFoundError:
            print("⚠️  mock_stocks.json not found. Using default stock data.")
            return self._get_default_stocks()
        except Exception as e:
            print(f"⚠️  Error loading stock database: {e}")
            return self._get_default_stocks()
    
    def _get_default_stocks(self) -> List[Dict]:
        """Default stock data if JSON file is not found"""
        return [
            {"ticker": "AAPL", "company_name": "Apple Inc.", "sector": "Technology", "industry": "Consumer Electronics"},
            {"ticker": "MSFT", "company_name": "Microsoft Corporation", "sector": "Technology", "industry": "Software"},
            {"ticker": "GOOGL", "company_name": "Alphabet Inc.", "sector": "Technology", "industry": "Internet"},
            {"ticker": "AMZN", "company_name": "Amazon.com Inc.", "sector": "Consumer Cyclical", "industry": "Retail"},
            {"ticker": "TSLA", "company_name": "Tesla Inc.", "sector": "Automotive", "industry": "Auto Manufacturers"},
            {"ticker": "NVDA", "company_name": "NVIDIA Corporation", "sector": "Technology", "industry": "Semiconductors"},
            {"ticker": "META", "company_name": "Meta Platforms Inc.", "sector": "Technology", "industry": "Social Media"},
            {"ticker": "JPM", "company_name": "JPMorgan Chase & Co.", "sector": "Financial", "industry": "Banking"},
            {"ticker": "JNJ", "company_name": "Johnson & Johnson", "sector": "Healthcare", "industry": "Pharmaceuticals"},
            {"ticker": "V", "company_name": "Visa Inc.", "sector": "Financial", "industry": "Payment Processing"},
        ]
    
    def _initialize_llm(self):
        """Initialize HuggingFace LLM pipeline"""
        try:
            # Use a small, fast model for demonstration
            # You can change this to any model from HuggingFace
            print("🤖 Initializing HuggingFace LLM...")
            pipeline_obj = pipeline(
                "text-generation",
                model="distilgpt2",
                tokenizer="distilgpt2",
                max_length=200,
                truncation=True
            )
            print("✅ HuggingFace LLM initialized successfully")
            return pipeline_obj
        except Exception as e:
            print(f"⚠️  Failed to initialize LLM: {e}")
            print("⚠️  Falling back to rule-based analysis")
            return None
    
    def get_top_stocks(self, criteria: str = "volume") -> List[StockData]:
        """Get top stocks based on criteria"""
        stocks = []
        
        for stock_info in self.stock_db:
            # Generate realistic price data
            base_price = random.uniform(50, 500)
            current_price = round(base_price + random.uniform(-10, 10), 2)
            
            # Generate daily change with some bias based on criteria
            if criteria == "growth":
                daily_change = random.uniform(-2, 8)  # Bias towards positive for growth
            else:
                daily_change = random.uniform(-5, 5)
            
            # Generate volume based on criteria
            if criteria == "volume":
                volume_val = random.randint(50, 200)
            elif criteria == "market_cap":
                volume_val = random.randint(30, 120)
                # Adjust price for market cap calculation
                current_price = random.uniform(100, 2000)
            else:
                volume_val = random.randint(10, 100)
            
            # Format volume
            if volume_val >= 100:
                volume = f"{volume_val/100:.1f}B"
            else:
                volume = f"{volume_val}M"
            
            # Calculate market cap (simplified)
            market_cap_multiplier = random.uniform(1, 3)
            market_cap_value = current_price * volume_val * market_cap_multiplier
            if market_cap_value >= 1000:
                market_cap = f"${market_cap_value/1000:.1f}T"
            elif market_cap_value >= 1:
                market_cap = f"${market_cap_value:.1f}B"
            else:
                market_cap = f"${market_cap_value*1000:.0f}M"
            
            stock = StockData(
                ticker=stock_info["ticker"],
                company_name=stock_info["company_name"],
                current_price=current_price,
                daily_change_percent=round(daily_change, 2),
                volume=volume,
                sector=stock_info.get("sector", "Unknown"),
                industry=stock_info.get("industry", "Unknown"),
                market_cap=market_cap
            )
            stocks.append(stock)
        
        # Sort based on criteria
        if criteria == "volume":
            stocks.sort(key=lambda x: float(x.volume.replace('M', '').replace('B', '000')), reverse=True)
        elif criteria == "growth":
            stocks.sort(key=lambda x: x.daily_change_percent, reverse=True)
        elif criteria == "market_cap":
            # Simple market cap calculation for sorting
            stocks.sort(key=lambda x: (
                float(x.market_cap.replace('$', '').replace('T', '000').replace('B', '').replace('M', '000'))
                if x.market_cap else 0
            ), reverse=True)
        
        return stocks
    
    def get_historical_data(self, ticker: str) -> List[HistoricalData]:
        """Generate 6 months of mock historical data"""
        historical_data = []
        end_date = datetime.now()
        
        # Find base price based on ticker for consistency
        ticker_prices = {
            "AAPL": 185, "MSFT": 412, "GOOGL": 138, "AMZN": 155,
            "TSLA": 248, "NVDA": 488, "META": 350, "JPM": 170,
            "JNJ": 155, "V": 250, "WMT": 165, "PG": 150,
            "MA": 420, "DIS": 90, "NFLX": 485, "AMD": 128,
            "INTC": 44, "CSCO": 50, "ADBE": 590, "CRM": 260
        }
        
        base_price = ticker_prices.get(ticker.upper(), random.uniform(50, 500))
        
        for i in range(180, 0, -1):  # Last 6 months (180 trading days)
            date = end_date - timedelta(days=i)
            
            # Add some randomness but maintain overall trend
            trend_factor = i / 180 * random.uniform(-0.15, 0.25)
            volatility = random.uniform(0.01, 0.03)
            
            open_price = base_price * (1 + trend_factor)
            close_price = open_price * (1 + random.uniform(-volatility, volatility))
            high_price = max(open_price, close_price) * (1 + random.uniform(0, 0.02))
            low_price = min(open_price, close_price) * (1 - random.uniform(0, 0.02))
            
            # Ensure high is higher than low
            if high_price <= low_price:
                high_price = low_price * 1.01
            
            data = HistoricalData(
                date=date.date().isoformat(),
                open=round(open_price, 2),
                high=round(high_price, 2),
                low=round(low_price, 2),
                close=round(close_price, 2),
                volume=random.randint(1000000, 10000000)
            )
            historical_data.append(data)
        
        return historical_data
    
    def analyze_stock(self, ticker: str, historical_data: List[HistoricalData]) -> AnalysisResponse:
        """Analyze stock using AI/LLM based on historical data"""
        try:
            # Extract price data
            prices = [data.close for data in historical_data]
            dates = [data.date for data in historical_data]
            
            # Calculate technical indicators
            price_changes = np.diff(prices)
            avg_change = np.mean(price_changes) if len(price_changes) > 0 else 0
            price_std = np.std(prices) if len(prices) > 0 else 0
            avg_price = np.mean(prices) if len(prices) > 0 else 0
            
            # Calculate volatility (annualized)
            if avg_price > 0:
                volatility = (price_std / avg_price) * (np.sqrt(252))  # Annualized
            else:
                volatility = 0
            
            # Determine trend
            if len(prices) >= 2:
                start_price = prices[0]
                end_price = prices[-1]
                total_change = ((end_price - start_price) / start_price) * 100
                
                if total_change > 10:
                    trend = Trend.UPWARD
                elif total_change < -10:
                    trend = Trend.DOWNWARD
                else:
                    trend = Trend.SIDEWAYS
            else:
                trend = Trend.SIDEWAYS
            
            # Determine risk level
            if volatility < 0.2:
                risk_level = RiskLevel.LOW
            elif volatility < 0.4:
                risk_level = RiskLevel.MEDIUM
            else:
                risk_level = RiskLevel.HIGH
            
            # Determine suggested action
            if trend == Trend.UPWARD and risk_level == RiskLevel.LOW:
                suggested_action = Action.LONG_TERM
                reasoning = "Strong upward trend with low volatility indicates stable growth potential suitable for long-term investment."
            elif trend == Trend.UPWARD and risk_level in [RiskLevel.MEDIUM, RiskLevel.HIGH]:
                suggested_action = Action.SHORT_TERM
                reasoning = "Upward trend but with higher volatility suggests potential for short-term gains. Monitor closely for exit points."
            elif trend == Trend.SIDEWAYS:
                suggested_action = Action.SHORT_TERM
                reasoning = "Sideways movement indicates consolidation phase. Watch for breakout opportunities before making long-term commitments."
            else:  # DOWNWARD trend
                suggested_action = Action.AVOID
                reasoning = "Downward trend suggests declining prices. Consider waiting for reversal signals or fundamental improvements."
            
            # Generate AI summary using LLM if available
            if self.llm_pipeline:
                prompt = self._create_analysis_prompt(ticker, prices, trend, risk_level, suggested_action)
                ai_response = self.llm_pipeline(prompt, max_length=250, num_return_sequences=1)[0]['generated_text']
                # Extract the analysis part (after the prompt)
                ai_summary = ai_response[len(prompt):].strip()
            else:
                # Fallback summary if LLM fails
                ai_summary = f"""Based on analysis of {len(prices)} trading days, {ticker} shows {trend.value.lower()} momentum. 
                Volatility measures at {volatility:.1%} annually, indicating {risk_level.value.lower()} risk levels. 
                {reasoning} Always conduct your own research before investing."""
            
            return AnalysisResponse(
                ticker=ticker,
                trend=trend,
                risk_level=risk_level,
                suggested_action=suggested_action,
                reasoning=reasoning,
                summary=ai_summary
            )
            
        except Exception as e:
            # Fallback analysis
            return AnalysisResponse(
                ticker=ticker,
                trend=Trend.SIDEWAYS,
                risk_level=RiskLevel.MEDIUM,
                suggested_action=Action.SHORT_TERM,
                reasoning="Analysis based on price patterns and volatility metrics.",
                summary=f"AI analysis encountered an error. Based on available data, {ticker} shows moderate volatility. Consider consulting with a financial advisor for personalized advice."
            )
    
    def _create_analysis_prompt(self, ticker: str, prices: List[float], trend: Trend, risk_level: RiskLevel, action: Action) -> str:
        """Create prompt for LLM analysis"""
        return f"""Analyze the following 6 months stock price data for {ticker}.

Key Statistics:
- Price Range: ${min(prices):.2f} - ${max(prices):.2f}
- Current Price: ${prices[-1]:.2f}
- Identified Trend: {trend.value}
- Risk Assessment: {risk_level.value}
- Suggested Action: {action.value}

Provide investment guidance for a beginner investor. Focus on:
1. Brief explanation of the trend
2. What the risk level means for a beginner
3. Practical steps based on the suggested action
4. Key factors to monitor
5. Important cautions

Keep the analysis clear, concise, and beginner-friendly:"""
    
    def search_stocks(self, query: str) -> List[Dict]:
        """Search stocks by ticker or company name"""
        results = []
        query_lower = query.lower()
        
        for stock in self.stock_db:
            if (query_lower in stock["ticker"].lower() or 
                query_lower in stock["company_name"].lower()):
                results.append(stock)
        
        return results
    
    def get_all_stocks(self) -> List[Dict]:
        """Get all available stocks"""
        return self.stock_db
    
    def get_stock_info(self, ticker: str) -> Optional[Dict]:
        """Get detailed information for a specific stock"""
        for stock in self.stock_db:
            if stock["ticker"].upper() == ticker.upper():
                return stock
        return None
    
    def get_available_tickers(self) -> List[str]:
        """Get list of all available tickers"""
        return [stock["ticker"] for stock in self.stock_db]