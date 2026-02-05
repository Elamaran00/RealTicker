from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html, get_redoc_html
from fastapi.openapi.utils import get_openapi
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import uvicorn
import os

from .api.endpoints import router as api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events"""
    # Startup
    print("🚀 Starting RealTicker Backend...")
    print(f"📊 Service: AI-Powered Stock Analysis")
    print(f"🔗 API Documentation: http://localhost:8000/docs")
    print(f"📈 Endpoints available:")
    print(f"   - GET  /api/health")
    print(f"   - GET  /api/stocks/top10")
    print(f"   - GET  /api/stocks/{{ticker}}/history")
    print(f"   - POST /api/stocks/{{ticker}}/analyze")
    print(f"   - GET  /api/stocks/search")
    yield
    # Shutdown
    print("👋 Shutting down RealTicker Backend...")

# Create FastAPI app
app = FastAPI(
    title="RealTicker API",
    description="AI-powered stock analysis platform with HuggingFace LLM integration",
    version="1.0.0",
    docs_url=None,  # We'll customize the docs
    redoc_url=None,
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API router
app.include_router(api_router)

# Custom OpenAPI configuration
def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title="RealTicker API",
        version="1.0.0",
        description="""
        # RealTicker - AI-Powered Stock Analysis Platform
        
        ## Features:
        - 📊 Get top 10 stocks based on various criteria
        - 📈 Fetch 6 months of historical price data
        - 🤖 AI-powered stock analysis using HuggingFace LLM
        - 🔍 Search stocks by ticker or company name
        - ⚠️ Risk assessment and investment suggestions
        
        ## AI/LLM Integration:
        - Uses HuggingFace's distilgpt2 model
        - Analyzes 6 months of daily price data
        - Provides trend analysis (Upward/Downward/Sideways)
        - Calculates risk levels (Low/Medium/High)
        - Suggests investment actions
        
        ## Disclaimer:
        All AI-generated analysis includes the required disclaimer:
        "This is AI-generated analysis and not financial advice."
        
        ## Quick Start:
        1. Get top stocks: `GET /api/stocks/top10?criteria=volume`
        2. Get historical data: `GET /api/stocks/AAPL/history`
        3. Analyze stock: `POST /api/stocks/AAPL/analyze`
        """,
        routes=app.routes,
    )
    
    # Add tags metadata
    openapi_schema["tags"] = [
        {
            "name": "stocks",
            "description": "Stock data and AI analysis operations"
        }
    ]
    
    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi

# Custom docs endpoints
@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui_html():
    return get_swagger_ui_html(
        openapi_url=app.openapi_url,
        title=app.title + " - Swagger UI",
        oauth2_redirect_url=app.swagger_ui_oauth2_redirect_url,
        swagger_js_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js",
        swagger_css_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css",
        swagger_favicon_url="https://fastapi.tiangolo.com/img/favicon.png",
    )

@app.get("/redoc", include_in_schema=False)
async def redoc_html():
    return get_redoc_html(
        openapi_url=app.openapi_url,
        title=app.title + " - ReDoc",
        redoc_js_url="https://cdn.jsdelivr.net/npm/redoc@next/bundles/redoc.standalone.js",
        redoc_favicon_url="https://fastapi.tiangolo.com/img/favicon.png",
    )

# Root endpoint
@app.get("/", include_in_schema=False)
async def root():
    return {
        "message": "Welcome to RealTicker API",
        "version": "1.0.0",
        "description": "AI-powered stock analysis platform",
        "docs": "/docs",
        "redoc": "/redoc",
        "endpoints": {
            "health": "/api/health",
            "top_stocks": "/api/stocks/top10?criteria=volume",
            "stock_history": "/api/stocks/{ticker}/history",
            "analyze_stock": "/api/stocks/{ticker}/analyze (POST)",
            "search_stocks": "/api/stocks/search?query=apple",
            "all_stocks": "/api/stocks/all"
        },
        "ai_features": {
            "llm_model": "HuggingFace distilgpt2",
            "analysis_period": "6 months historical data",
            "output": "Trend analysis, risk assessment, investment suggestions",
            "disclaimer": "Includes required AI disclaimer"
        }
    }

