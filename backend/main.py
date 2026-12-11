
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Multimodal Construction Intelligence Platform",
    description="AI-powered construction intelligence API",
    version="1.0.0"
)

# Allow the React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "https://multimodal-construction-platform-rho.vercel.app",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Construction Intelligence Platform API is running!"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy"
    }
