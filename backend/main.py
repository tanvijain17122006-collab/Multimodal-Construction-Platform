
import os
import asyncio
import time
import base64

import httpx

from dotenv import load_dotenv
from google import genai
from google.genai import types

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from safety_schema import SafetyReport
from crack_schema import CrackReport
from planning_schema import PlanningReport
from valuation_schema import ValuationReport
from chatbot_schema import ChatbotRequest, ChatbotResponse
from daily_site_schema import DailySiteReport
from weather_schema import WeatherAdvisory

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
    return {"status": "healthy"}


# --------------------------------------------------
# CENTRALIZED MULTIMODAL GEMINI CONFIGURATION
# --------------------------------------------------

def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("Gemini API key is not configured.")

    return genai.Client(api_key=api_key)


def generate_multimodal_structured_response(
    prompt,
    response_schema,
    feature_id,
    image_data=None,
    mime_type=None
):
    client = get_gemini_client()

    contents = [prompt]

    if image_data is not None:
        if not mime_type:
            raise ValueError("Image MIME type is required.")

        contents.append(
            types.Part.from_bytes(
                data=image_data,
                mime_type=mime_type
            )
        )

    response = None

    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model="gemini-3.8-flash",
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=(
                        "You are a construction-domain AI assistant. "
                        f"The current feature identifier is: {feature_id}. "
                        "Follow the reasoning guidelines and purpose "
                        "associated with this specific feature. "
                        "Do not mix the responsibilities of different "
                        "construction features. "
                        "Use only the supplied evidence. "
                        "Do not invent facts. Express uncertainty "
                        "where appropriate. Return structured data "
                        "matching the required response schema."
                    ),
                    response_mime_type="application/json",
                    response_schema=response_schema,
                    temperature=0.2
                )
            )
            break

        except Exception as error:
            error_message = str(error)

            temporary_error = (
                "503" in error_message
                or "UNAVAILABLE" in error_message
            )

            if not temporary_error or attempt == 2:
                raise

            wait_seconds = 5 * (2 ** attempt)

            print(
                f"Gemini temporarily unavailable for {feature_id}. "
                f"Retrying in {wait_seconds} seconds..."
            )

            time.sleep(wait_seconds)

    if not response or not response.text:
        raise ValueError("Gemini returned an empty response.")

    return response_schema.model_validate_json(response.text)


def generate_structured_response(
    prompt,
    response_schema,
    feature_id="structured_text"
):
    return generate_multimodal_structured_response(
        prompt=prompt,
        response_schema=response_schema,
        feature_id=feature_id
    )


# --------------------------------------------------
# ARCHITECTURAL IMAGE GENERATION - CLOUDFLARE
# --------------------------------------------------

async def generate_architectural_image(prompt: str):

    account_id = os.getenv("CLOUDFLARE_ACCOUNT_ID")
    api_token = os.getenv("CLOUDFLARE_API_TOKEN")

    if not account_id or not api_token:
        raise HTTPException(
            status_code=503,
            detail="Cloudflare image generation is not configured."
        )

    url = (
        f"https://api.cloudflare.com/client/v4/accounts/"
        f"{account_id}/ai/run/@cf/black-forest-labs/flux-1-schnell"
    )

    payload = {
        "prompt": prompt,
        "steps": 4
    }

    headers = {
        "Authorization": f"Bearer {api_token}",
        "Content-Type": "application/json"
    }

    try:
        async with httpx.AsyncClient(timeout=180.0) as client:
            response = await client.post(
                url,
                json=payload,
                headers=headers
            )

        response.raise_for_status()

        result = response.json()
        image_base64 = result["result"]["image"]

        image_bytes = base64.b64decode(
            image_base64,
            validate=True
        )

        if not image_bytes.startswith(b"\xff\xd8"):
            raise ValueError(
                "Cloudflare did not return a valid JPEG image."
            )

        return {
            "image_base64": image_base64,
            "content_type": "image/jpeg"
        }

    except HTTPException:
        raise

    except Exception as error:
        print(
            "Cloudflare image generation error:",
            repr(error)
        )

        raise HTTPException(
            status_code=502,
            detail="Architectural image generation failed. Please try again."
        )


@app.post("/generate-architectural-image")
async def generate_architectural_image_endpoint(
    prompt: str = Form(...)
):

    if not prompt.strip():
        raise HTTPException(
            status_code=400,
            detail="Architectural image prompt is required."
        )

    if len(prompt) > 5000:
        raise HTTPException(
            status_code=400,
            detail="Image prompt must not exceed 5000 characters."
        )

    return await generate_architectural_image(prompt)


# --------------------------------------------------
# CONSTRUCTION SAFETY ANALYSIS
# --------------------------------------------------

def generate_safety_report(image_data, mime_type, description):

    prompt = f"""
    FEATURE: CONSTRUCTION_SAFETY_ANALYSIS

    You are assisting with an educational construction safety
    image analysis demonstration.

    Examine the provided construction-site image.

    Identify only hazards visibly supported by the image.

    Return:
    1. Identified hazards and descriptions.
    2. Risk severity: Low, Medium, or High.
    3. Recommended actions.
    4. Recommended personal protective equipment (PPE).
    5. Safety guidelines.
    6. Overall risk level: Low, Medium, High, or Uncertain.
    7. An analysis note explaining limitations and uncertainty.

    Additional user description:
    {description if description else "No additional description."}

    Do not invent hazards or claim certainty when evidence is unclear.
    This is an educational demonstration, not a professional inspection.
    """

    return generate_multimodal_structured_response(
        prompt=prompt,
        response_schema=SafetyReport,
        feature_id="construction_safety",
        image_data=image_data,
        mime_type=mime_type
    )


# --------------------------------------------------
# STRUCTURAL CRACK DETECTION
# --------------------------------------------------

def generate_crack_report(image_data, mime_type, description):

    prompt = f"""
    FEATURE: STRUCTURAL_CRACK_ANALYSIS

    You are assisting with an educational construction
    crack image analysis demonstration.

    Examine the provided image carefully.

    Classify the visible crack as:
    Hairline, Vertical, Diagonal, Structural, Other, or Unclear.

    Assess severity as:
    Minor, Moderate, Severe, or Uncertain.

    Identify probable causes as possibilities only.
    Explain potential risks without claiming certainty.
    Recommend suitable repair approaches and preventive measures.

    Additional user description:
    {description if description else "No additional description."}

    Do not invent details that are not visible.
    If the image is unclear, use Unclear and Uncertain.
    Do not declare a building structurally safe based on an image.

    This is an educational demonstration only.
    """

    return generate_multimodal_structured_response(
        prompt=prompt,
        response_schema=CrackReport,
        feature_id="structural_crack_analysis",
        image_data=image_data,
        mime_type=mime_type
    )


# --------------------------------------------------
# CONSTRUCTION PROJECT PLANNING
# --------------------------------------------------

def generate_project_plan(
    plot_length_ft,
    plot_width_ft,
    floors,
    construction_type,
    city
):

    plot_area = plot_length_ft * plot_width_ft

    prompt = f"""
    FEATURE: CONSTRUCTION_PROJECT_PLANNING

    You are an educational construction project planning assistant
    familiar with typical Indian construction practices.

    Create an indicative construction project plan using these inputs:

    City: {city}
    Plot length: {plot_length_ft} feet
    Plot width: {plot_width_ft} feet
    Plot area: {plot_area} square feet
    Number of floors: {floors}
    Construction type: {construction_type}

    Estimate a reasonable built-up area. Account for the fact that
    built-up area may be less than plot area due to setbacks and
    local building rules. Do not assume the entire plot can be built on.

    Provide approximate quantities for:
    - Cement
    - Sand
    - Aggregate
    - Steel

    Provide an approximate cost breakdown in Indian Rupees for:
    - Materials
    - Labour
    - Foundation
    - Structure
    - Finishing
    - Other expenses

    Provide a practical phase-wise construction schedule.
    Include the duration in weeks for each phase.

    All estimates must be positive numeric values.
    Use realistic indicative Indian construction assumptions.
    Mention assumptions clearly, including local regulations,
    soil conditions, design, and quality of materials.

    Also provide a detailed visualization_prompt describing a
    conceptual architectural preview of the proposed building.
    This prompt is a text description, not a generated image.

    Do not claim that these estimates replace architectural,
    structural, or quantity-surveying calculations.
    """

    return generate_structured_response(
        prompt,
        PlanningReport,
        feature_id="construction_project_planning"
    )


@app.post("/generate-project-plan", response_model=PlanningReport)
async def generate_project_plan_endpoint(
    plot_length_ft: float = Form(...),
    plot_width_ft: float = Form(...),
    floors: int = Form(default=1),
    construction_type: str = Form(default="Residential"),
    city: str = Form(default="Pune")
):

    if plot_length_ft <= 0 or plot_width_ft <= 0:
        raise HTTPException(
            status_code=400,
            detail="Plot dimensions must be greater than zero."
        )

    if plot_length_ft > 10000 or plot_width_ft > 10000:
        raise HTTPException(
            status_code=400,
            detail="Please enter realistic plot dimensions."
        )

    if floors < 1 or floors > 100:
        raise HTTPException(
            status_code=400,
            detail="Number of floors must be between 1 and 100."
        )

    if not construction_type.strip() or not city.strip():
        raise HTTPException(
            status_code=400,
            detail="Construction type and city are required."
        )

    try:
        return await asyncio.to_thread(
            generate_project_plan,
            plot_length_ft,
            plot_width_ft,
            floors,
            construction_type,
            city
        )

    except ValueError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception as error:
        print("Project planning error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Project planning failed. Please try again."
        )


# --------------------------------------------------
# REAL ESTATE PROPERTY VALUATION
# --------------------------------------------------

def generate_property_valuation(
    location,
    property_type,
    area_sqft,
    building_age_years,
    bedrooms,
    bathrooms,
    amenities
):

    prompt = f"""
    FEATURE: REAL_ESTATE_PROPERTY_VALUATION

    You are an educational real estate estimation assistant
    familiar with Indian property markets.

    Estimate the following property:

    Location: {location}
    Property type: {property_type}
    Area: {area_sqft} square feet
    Building age: {building_age_years} years
    Bedrooms: {bedrooms}
    Bathrooms: {bathrooms}
    Amenities: {amenities if amenities else "Not provided"}

    Estimate:
    1. Minimum indicative property value in INR.
    2. Maximum indicative property value in INR.
    3. Indicative price per square foot in INR.
    4. Monthly rental income in INR.
    5. Annual rental income in INR.
    6. Estimated annual rental yield percentage.
    7. Indicative annual appreciation percentage.

    Consider location, property type, area, age, and amenities.
    Do not invent recent comparable sales or claim access to
    live property listings.

    If details are missing, use clearly stated assumptions.
    Use conservative estimates and explain uncertainty.
    All numeric outputs must be non-negative.
    The minimum property value must not exceed the maximum.

    Explain important valuation factors and assumptions.
    Set confidence_level to Low, Medium, or High based on
    how much reliable input information is available.

    This is an indicative educational estimate, not a certified
    property valuation or investment recommendation.
    """

    return generate_structured_response(
        prompt,
        ValuationReport,
        feature_id="real_estate_valuation"
    )


@app.post("/estimate-property-value", response_model=ValuationReport)
async def estimate_property_value_endpoint(
    location: str = Form(...),
    property_type: str = Form(default="Residential"),
    area_sqft: float = Form(...),
    building_age_years: int = Form(default=0),
    bedrooms: int = Form(default=2),
    bathrooms: int = Form(default=2),
    amenities: str = Form(default="")
):

    if not location.strip():
        raise HTTPException(
            status_code=400,
            detail="Property location is required."
        )

    if area_sqft <= 0 or area_sqft > 10000000:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid property area."
        )

    if building_age_years < 0 or building_age_years > 200:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid building age."
        )

    if bedrooms < 0 or bathrooms < 0:
        raise HTTPException(
            status_code=400,
            detail="Bedrooms and bathrooms cannot be negative."
        )

    if not property_type.strip():
        raise HTTPException(
            status_code=400,
            detail="Property type is required."
        )

    try:
        return await asyncio.to_thread(
            generate_property_valuation,
            location,
            property_type,
            area_sqft,
            building_age_years,
            bedrooms,
            bathrooms,
            amenities
        )

    except ValueError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception as error:
        print("Property valuation error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Property valuation failed. Please try again."
        )


# --------------------------------------------------
# CONSTRUCTION CHATBOT - ACTIVITY 5.1
# --------------------------------------------------

def generate_construction_chatbot_response(request: ChatbotRequest):

    history_text = "\n".join(
        f"{item.role}: {item.content}"
        for item in request.conversation_history[-10:]
    )

    prompt = f"""
    FEATURE: CONSTRUCTION_CHATBOT

    You are a helpful conversational construction-domain assistant.

    Answer questions about:
    - Construction methods and materials.
    - Building components and terminology.
    - Construction planning and processes.
    - Site management and coordination.
    - General construction best practices.

    Previous conversation:
    {history_text if history_text else "No previous conversation."}

    Current user question:
    {request.question}

    Give a concise, accurate, actionable answer.
    Explain technical terms in beginner-friendly language when needed.
    Use key_points for important practical takeaways.
    Do not invent technical facts.
    Ask for clarification when the question lacks essential details.
    Never replace qualified engineering or site safety judgment.
    """

    return generate_structured_response(
        prompt,
        ChatbotResponse,
        feature_id="construction_chatbot"
    )


@app.post("/construction-chatbot", response_model=ChatbotResponse)
async def construction_chatbot_endpoint(request: ChatbotRequest):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a construction question."
        )

    if len(request.question) > 5000:
        raise HTTPException(
            status_code=400,
            detail="Question must not exceed 5000 characters."
        )

    try:
        return await asyncio.to_thread(
            generate_construction_chatbot_response,
            request
        )

    except Exception as error:
        print("Construction chatbot error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Construction chatbot is temporarily unavailable. Please try again."
        )


# --------------------------------------------------
# DAILY SITE ASSISTANT - ACTIVITY 5.2
# --------------------------------------------------

def generate_daily_site_report(
    planned_activities,
    workforce_available,
    site_conditions
):

    prompt = f"""
    FEATURE: DAILY_SITE_ASSISTANT

    You are an educational daily construction site planning assistant.

    Planned activities:
    {planned_activities}

    Available workforce:
    {workforce_available}

    Current site conditions:
    {site_conditions}

    Prepare a practical daily site report containing:

    1. Daily task breakdown in logical work order.
    2. Required construction materials.
    3. Required equipment and tools.
    4. Safety precautions for the planned work.
    5. Safety checks before and during work.
    6. Potential risk alerts.
    7. Coordination notes for the site team.

    Consider workforce availability and site conditions.
    Do not assume unavailable workers, materials, or equipment.
    Identify missing information and operational constraints.
    Keep recommendations concise and actionable.
    Do not replace the judgment of qualified site professionals.
    """

    return generate_structured_response(
        prompt,
        DailySiteReport,
        feature_id="daily_site_assistant"
    )


@app.post("/daily-site-assistant", response_model=DailySiteReport)
async def daily_site_assistant_endpoint(
    planned_activities: str = Form(...),
    workforce_available: str = Form(...),
    site_conditions: str = Form(...)
):

    if not planned_activities.strip():
        raise HTTPException(
            status_code=400,
            detail="Planned activities are required."
        )

    if not workforce_available.strip():
        raise HTTPException(
            status_code=400,
            detail="Workforce availability is required."
        )

    if not site_conditions.strip():
        raise HTTPException(
            status_code=400,
            detail="Site conditions are required."
        )

    try:
        return await asyncio.to_thread(
            generate_daily_site_report,
            planned_activities,
            workforce_available,
            site_conditions
        )

    except Exception as error:
        print("Daily site assistant error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Daily site report generation failed. Please try again."
        )


# --------------------------------------------------
# WEATHER-AWARE ADVISORY - ACTIVITY 5.3
# --------------------------------------------------

def generate_weather_advisory(
    planned_activity,
    weather_conditions,
    site_context
):

    prompt = f"""
    FEATURE: WEATHER_AWARE_ADVISORY

    You are an educational construction weather-risk advisory assistant.

    Planned construction activity:
    {planned_activity}

    Supplied weather conditions:
    {weather_conditions}

    Additional site context:
    {site_context if site_context else "Not provided."}

    Assess whether the planned activity should proceed.

    Return recommendation as exactly one of:
    GO
    NO-GO

    Use NO-GO when supplied conditions indicate serious danger,
    when critical weather information is missing, or when safe
    execution cannot reasonably be established.

    Consider relevant risks such as:
    - Rain and water accumulation.
    - Strong winds.
    - Lightning and thunderstorms.
    - Extreme heat or cold.
    - Reduced visibility.
    - Slippery surfaces.
    - Effects on lifting, scaffolding, concrete work,
      electrical work, and work at height.

    Provide:
    1. A clear recommendation and reason.
    2. Weather-related risks.
    3. Safety precautions.
    4. Mitigation steps.
    5. Conditions that require reassessment.

    Do not invent current weather readings or claim access
    to a live weather service.
    Base your recommendation only on supplied information.
    If conditions are uncertain, choose NO-GO until verified.
    """

    return generate_structured_response(
        prompt,
        WeatherAdvisory,
        feature_id="weather_aware_advisory"
    )


@app.post("/weather-advisory", response_model=WeatherAdvisory)
async def weather_advisory_endpoint(
    planned_activity: str = Form(...),
    weather_conditions: str = Form(...),
    site_context: str = Form(default="")
):

    if not planned_activity.strip():
        raise HTTPException(
            status_code=400,
            detail="Planned construction activity is required."
        )

    if not weather_conditions.strip():
        raise HTTPException(
            status_code=400,
            detail="Weather conditions are required."
        )

    try:
        return await asyncio.to_thread(
            generate_weather_advisory,
            planned_activity,
            weather_conditions,
            site_context
        )

    except Exception as error:
        print("Weather advisory error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Weather advisory generation failed. Please try again."
        )


# --------------------------------------------------
# SAFETY ANALYSIS ENDPOINT
# --------------------------------------------------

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
        return await asyncio.to_thread(
            generate_safety_report,
            image_data,
            image.content_type,
            description
        )

    except ValueError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception as error:
        print("Gemini analysis error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="AI analysis failed. Please check the API configuration and try again."
        )


# --------------------------------------------------
# CRACK DETECTION ENDPOINT
# --------------------------------------------------

@app.post("/analyze-cracks", response_model=CrackReport)
async def analyze_cracks(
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
        return await asyncio.to_thread(
            generate_crack_report,
            image_data,
            image.content_type,
            description
        )

    except ValueError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception as error:
        print("Gemini crack analysis error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Crack analysis failed. Please check the API configuration and try again."
        )
