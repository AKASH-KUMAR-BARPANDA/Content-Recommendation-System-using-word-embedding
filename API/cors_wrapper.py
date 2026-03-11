"""
CORS Wrapper for the FastAPI app.
This file imports the existing app and adds CORS middleware
so the web frontend can communicate with the API.
This file does NOT modify API/app.py in any way.

Built by: AI Assistant
"""

from fastapi.middleware.cors import CORSMiddleware
from API.app import app

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
