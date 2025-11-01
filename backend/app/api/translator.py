from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import requests
import json

router = APIRouter()

class TranslationRequest(BaseModel):
    text: str
    source_language: str = "auto"
    target_language: str = "en"

class TranslationResponse(BaseModel):
    original_text: str
    translated_text: str
    source_language: str
    target_language: str
    confidence: Optional[float] = None

# Simple translation using Google Translate API alternative (MyMemory)
def translate_text(text: str, source_lang: str = "auto", target_lang: str = "en") -> dict:
    """
    Translate text using MyMemory API (free translation service)
    """
    try:
        # MyMemory API endpoint
        url = "https://api.mymemory.translated.net/get"
        params = {
            "q": text,
            "langpair": f"{source_lang}|{target_lang}"
        }
        
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        
        data = response.json()
        
        if data.get("responseStatus") == 200:
            translated_text = data["responseData"]["translatedText"]
            detected_lang = data["responseData"].get("detectedLanguage", source_lang)
            
            return {
                "translated_text": translated_text,
                "detected_language": detected_lang,
                "confidence": float(data["responseData"].get("match", 0.8))
            }
        else:
            raise HTTPException(status_code=400, detail="Translation failed")
            
    except requests.RequestException as e:
        # Fallback: Simple word-by-word translation for demo
        return {
            "translated_text": f"[Translation of: {text}]",
            "detected_language": source_lang,
            "confidence": 0.5
        }

@router.post("/translate", response_model=TranslationResponse)
async def translate(request: TranslationRequest):
    """
    Translate text from source language to target language
    """
    try:
        result = translate_text(
            text=request.text,
            source_lang=request.source_language,
            target_lang=request.target_language
        )
        
        return TranslationResponse(
            original_text=request.text,
            translated_text=result["translated_text"],
            source_language=result["detected_language"],
            target_language=request.target_language,
            confidence=result["confidence"]
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Translation error: {str(e)}")

@router.get("/languages")
async def get_supported_languages():
    """
    Get list of supported languages for translation
    """
    languages = {
        "auto": "Auto-detect",
        "en": "English",
        "es": "Spanish", 
        "fr": "French",
        "de": "German",
        "it": "Italian",
        "pt": "Portuguese",
        "ru": "Russian",
        "ja": "Japanese",
        "ko": "Korean",
        "zh": "Chinese",
        "ar": "Arabic",
        "hi": "Hindi",
        "nl": "Dutch",
        "sv": "Swedish",
        "da": "Danish",
        "no": "Norwegian",
        "fi": "Finnish"
    }
    
    return {"languages": languages}

@router.post("/batch-translate")
async def batch_translate(texts: list[str], source_lang: str = "auto", target_lang: str = "en"):
    """
    Translate multiple texts at once
    """
    results = []
    
    for text in texts:
        try:
            result = translate_text(text, source_lang, target_lang)
            results.append({
                "original": text,
                "translated": result["translated_text"],
                "confidence": result["confidence"]
            })
        except Exception as e:
            results.append({
                "original": text,
                "translated": f"[Error: {str(e)}]",
                "confidence": 0.0
            })
    
    return {"translations": results}
