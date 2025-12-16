# Weather LLM App

A minimal weather assistant built using React, FastAPI, LangChain, and OpenRouter.

## Features
- Ask weather of any city in natural language
- LLM-based query understanding
- Tool-based weather retrieval
- Clean React UI

## Tech Stack
- Frontend: React
- Backend: FastAPI
- LLM: OpenRouter (via LangChain)
- API: OpenWeatherMap

## Run Backend
```bash
cd backend
uvicorn app.main:app --reload
