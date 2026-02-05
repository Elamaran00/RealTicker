# RealTicker - AI Stock Analysis Platform

A web application that analyzes stock trends using AI and provides investment insights.

## Features
- Top 10 stocks display with sorting (Volume/Growth/Market Cap)
- 6-month historical price charts (Line & Candle)
- AI-powered analysis using HuggingFace LLM
- Risk assessment and investment suggestions
- Market trends and sector analysis

## Tech Stack
**Frontend:**
- React.js
- CSS3 with modern gradients
- SVG Charts
- Responsive Design

**Backend:**
- Python FastAPI
- HuggingFace Transformers
- Pydantic Models
- RESTful API

## Installation

### Backend

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload

### Frontend

cd frontend
npm install
npm start