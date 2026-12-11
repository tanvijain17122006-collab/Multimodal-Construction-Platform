
import os
import asyncio

from dotenv import load_dotenv
from google import genai
from google.genai import types

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from safety_schema import SafetyReport

load_dotenv()

app = FastAPI(
    title="Multimodal Construction Intelligence Platform",
    description="AI-powered construction intelligence API",
    version="1.0.0"
)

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


def generate_safety_report(image_data, mime_type, description):
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("Gemini API key is not configured.")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    You are assisting with an educational construction safety
    image analysis demonstration.

    Examine the provided construction-site image.

    Identify only hazards that are visibly supported by the image.

    Return a structured report containing:

    1. Identified hazards and their descriptions.
    2. Risk severity: Low, Medium, or High.
    3. Recommended actions.
    4. Recommended personal protective equipment (PPE).
    5. Safety guidelines.
    6. Overall risk level: Low, Medium, High, or Uncertain.
    7. An analysis note explaining limitations and uncertainty.

    Additional description from the user:
    {description if description else "No additional description."}

    Do not invent hazards or claim certainty when evidence is unclear.
    If the image is unclear, state that assessment is uncertain.
    Do not claim that a structure is safe based on this image.

    This is an educational demonstration, not a professional inspection.
    """

    response = client.models.generate_content(
        model="gemini-3.8-flash",
        contents=[
            prompt,
            types.Part.from_bytes(
                data=image_data,
                mime_type=mime_type
            )
        ],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=SafetyReport,
            temperature=0.2
        )
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response.")

    return SafetyReport.model_validate_json(response.text)


@app.post("/analyze-safety", response_model=SafetyReport)
async def analyze_safety(
    image: UploadFile = File(...),
    description: str = Form(default="")
):
    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if image.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, and WEBP images are allowed."
        )

    image_data = await image.read()

    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="The uploaded image is empty."
        )

    if len(image_data) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image size must be under 5 MB."
        )

    try:
        report = await asyncio.to_thread(
            generate_safety_report,
            image_data,
            image.content_type,
            description
        )

        return report

    except ValueError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception as error:
        print("Gemini analysis error:", type(error).__name__)

        raise HTTPException(
            status_code=502,
            detail="AI analysis failed. Please check the API configuration and try again."
        )
