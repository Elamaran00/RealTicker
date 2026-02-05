from fastapi import APIRouter, HTTPException, Query, status
from typing import List, Optional
import json
import os
from datetime import datetime

from ..services.stock_service import StockService, AnalysisRequest, AnalysisResponse, StockData, HistoricalData, TopStocksResponse

router = APIRouter(prefix="/api", tags=["stocks"])

# Initialize stock service
stock_service = StockService()

@router.get("/health", summary="Health check")
async def health_check():
    """Check if the API is running"""
    return {
        "status": "healthy",
        "service": "RealTicker API",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat()
    }

@router.get("/stocks/top10", response_model=TopStocksResponse, summary="Get top 10 stocks")
async def get_top_stocks(
    criteria: str = Query("volume", description="Sorting criteria: volume, growth, or market_cap"),
    limit: int = Query(10, description="Number of stocks to return", ge=1, le=50)
):
    """
    Get top performing stocks based on the selected criteria.
    
    - **volume**: Highest trading volume
    - **growth**: Highest daily growth percentage
    - **market_cap**: Highest market capitalization
    """
    valid_criteria = ["volume", "growth", "market_cap"]
    if criteria not in valid_criteria:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid criteria. Must be one of: {', '.join(valid_criteria)}"
        )
    
    try:
        stocks = stock_service.get_top_stocks(criteria)[:limit]
        return TopStocksResponse(
            stocks=stocks,
            criteria=criteria,
            last_updated=datetime.now().isoformat()
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching stocks: {str(e)}"
        )

@router.get("/stocks/{ticker}/history", response_model=List[HistoricalData], summary="Get historical data")
async def get_stock_history(ticker: str):
    """
    Get 6 months of historical price data for a specific stock ticker.
    
    Returns daily OHLC (Open, High, Low, Close) prices and volume.
    """
    try:
        # Validate ticker exists
        valid_tickers = stock_service.get_available_tickers()
        if ticker.upper() not in valid_tickers:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Stock ticker '{ticker}' not found. Available tickers: {', '.join(valid_tickers[:10])}..."
            )
        
        historical_data = stock_service.get_historical_data(ticker.upper())
        return historical_data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching historical data: {str(e)}"
        )

@router.post("/stocks/{ticker}/analyze", response_model=AnalysisResponse, summary="Analyze stock with AI")
async def analyze_stock(ticker: str, request: AnalysisRequest):
    """
    Analyze stock performance using AI/LLM based on 6 months of historical data.
    
    Returns:
    - Trend analysis (Upward/Downward/Sideways)
    - Risk assessment (Low/Medium/High)
    - Investment suggestions
    - AI-generated insights
    - Required disclaimer
    """
    try:
        # Validate ticker matches request
        if ticker.upper() != request.ticker.upper():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ticker in path doesn't match ticker in request"
            )
        
        # Validate ticker exists
        valid_tickers = stock_service.get_available_tickers()
        if ticker.upper() not in valid_tickers:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Stock ticker '{ticker}' not found"
            )
        
        # Perform AI analysis
        analysis = stock_service.analyze_stock(ticker.upper(), request.historical_data)
        return analysis
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error analyzing stock: {str(e)}"
        )

@router.get("/stocks/search", summary="Search stocks")
async def search_stocks(
    query: str = Query(..., description="Search query for ticker or company name"),
    limit: int = Query(10, description="Maximum number of results", ge=1, le=50)
):
    """
    Search for stocks by ticker symbol or company name.
    """
    try:
        results = stock_service.search_stocks(query)
        return {
            "query": query,
            "results": results[:limit],
            "total_found": len(results)
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error searching stocks: {str(e)}"
        )

@router.get("/stocks/all", summary="Get all available stocks")
async def get_all_stocks():
    """
    Get list of all available stocks in the system.
    """
    try:
        stocks = stock_service.get_all_stocks()
        return {
            "stocks": stocks,
            "total": len(stocks)
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching all stocks: {str(e)}"
        )

@router.get("/stocks/{ticker}/info", summary="Get stock information")
async def get_stock_info(ticker: str):
    """
    Get detailed information for a specific stock.
    """
    try:
        info = stock_service.get_stock_info(ticker.upper())
        if not info:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Stock ticker '{ticker}' not found"
            )
        return info
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching stock info: {str(e)}"
        )