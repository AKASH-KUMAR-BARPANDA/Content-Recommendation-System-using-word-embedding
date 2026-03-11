"""
Entry point to run the FastAPI server with CORS enabled.
Use this when running the web frontend alongside the API.
Original main.py remains untouched.

Built by: AI Assistant
"""

import uvicorn

def main():
    uvicorn.run(app="API.cors_wrapper:app", reload=True)

if __name__ == "__main__":
    main()
