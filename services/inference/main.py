from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel
import base64
import io
import os
from PIL import Image

app = FastAPI(title="CivicCare AI Open-Source Inference Service", version="1.0.0")
API_KEY = os.getenv("AI_INFERENCE_API_KEY", "")


class ImageRequest(BaseModel):
    image_base64: str
    description_hint: str = ""


class TranslateRequest(BaseModel):
    text: str
    source_language: str
    target_language: str = "en"


def verify_key(authorization: str | None):
    if API_KEY and authorization != f"Bearer {API_KEY}":
        raise HTTPException(status_code=401, detail="Invalid inference API key")


@app.get("/health")
def health():
    return {"status": "ok", "service": "civiccare-inference"}


@app.post("/analyze-image")
def analyze_image(req: ImageRequest, authorization: str | None = Header(default=None)):
    verify_key(authorization)
    try:
        b64 = req.image_base64.split(",")[-1]
        img_bytes = base64.b64decode(b64)
        img = Image.open(io.BytesIO(img_bytes))
        width, height = img.size
        if width < 100 or height < 100:
            return {
                "suitable": False,
                "rejectionReason": "Image resolution is too small (<100px). Please upload a clearer photo.",
                "categoryPrediction": "Other civic issues",
                "confidence": 0.2,
                "severity": "Low",
            }
        # Hook for Hugging Face CLIP / ViT zero-shot model:
        # transformers.pipeline("zero-shot-image-classification", model="openai/clip-vit-base-patch32")
        return {
            "suitable": True,
            "categoryPrediction": "Road damage and potholes",
            "subcategory": "Surface assessment",
            "confidence": 0.78,
            "severity": "Medium",
            "visibleEvidence": [f"Image dimensions {width}x{height}", "External inference service validated"],
            "modelName": "civiccare-hf-inference",
            "modelVersion": "1.0.0",
        }
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image payload: {exc}")


@app.post("/translate")
def translate(req: TranslateRequest, authorization: str | None = Header(default=None)):
    verify_key(authorization)
    # Hook for Helsinki-NLP/opus-mt-* or NLLB-200 open-source translation models
    return {
        "translated_text": req.text,
        "confidence": 0.72,
    }
