import base64
import numpy as np
import cv2
from typing import Optional

from fastapi import FastAPI, File, UploadFile, HTTPException
from pydantic import BaseModel, Field
from dotenv import load_dotenv, find_dotenv

from openai import AsyncOpenAI
import uvicorn

# =========================
# CONFIG
# =========================

load_dotenv(find_dotenv())

client = AsyncOpenAI(timeout=10)

app = FastAPI(title="OCR Product Extractor API - FAST")

MAX_IMAGE_SIZE = 384        # ↓ reduz latência
JPEG_QUALITY = 35           # ↓ reduz payload

# =========================
# MODELS
# =========================

class ExtractedData(BaseModel):
    brand: Optional[str] = Field(None)
    product_name: Optional[str] = Field(None)
    model: Optional[str] = Field(None)
    voltage_v: Optional[int] = Field(None)
    power_w: Optional[int] = Field(None)
    frequency_hz: Optional[int] = Field(None)
    registration_code: Optional[str] = Field(None)
    serial_number: Optional[str] = Field(None)
    country_of_origin: Optional[str] = Field(None)

class OCRResponse(BaseModel):
    extracted_data: ExtractedData
    raw_text_preview: str

# =========================
# IMAGE OPTIMIZATION
# =========================

def optimize_image(image_bytes: bytes) -> str:
    """Redimensiona + comprime a imagem para envio ultra rápido"""
    
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        raise ValueError("Imagem inválida")

    height, width = img.shape[:2]

    # Redimensionamento agressivo
    if max(height, width) > MAX_IMAGE_SIZE:
        scale = MAX_IMAGE_SIZE / max(height, width)
        img = cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)

    # Compressão JPEG agressiva
    _, buffer = cv2.imencode(
        ".jpg",
        img,
        [cv2.IMWRITE_JPEG_QUALITY, JPEG_QUALITY]
    )

    return base64.b64encode(buffer).decode("utf-8")

# =========================
# OPENAI CALL (ASYNC)
# =========================

async def get_openai_extraction(base64_image: str) -> ExtractedData:
    """Chamada otimizada para extração via Vision"""

    prompt = """
Extraia os dados da etiqueta do produto.
Corrija erros comuns de OCR.
Retorne null se não existir.
o registration code geralmente tem 9 digitos
padronize a marca sempre com a primeira maiúscula e o restante minúsculo
Formato JSON:
{
 "brand": "",
 "product_name": "",
 "model": "",
 "voltage_v": int,
 "power_w": int,
 "frequency_hz": int,
 "registration_code": "",
 "serial_number": "",
 "country_of_origin": ""
}
"""

    response = await client.chat.completions.create(
        model="gpt-4.1-mini",  # 🔥 mais rápido que 4o-mini
        messages=[
            {"role": "system", "content": "Extração estruturada de dados técnicos."},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{base64_image}"
                        }
                    }
                ]
            }
        ],
        response_format={"type": "json_object"}
    )

    return ExtractedData.model_validate_json(
        response.choices[0].message.content
    )

# =========================
# ROUTE
# =========================

@app.post("/extract-agent", response_model=OCRResponse)
async def extract_image_data(file: UploadFile = File(...)):
    
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Arquivo deve ser imagem")

    try:
        # leitura
        contents = await file.read()

        # otimização
        base64_image = optimize_image(contents)

        # chamada async OpenAI
        extracted_data = await get_openai_extraction(base64_image)

        return OCRResponse(
            extracted_data=extracted_data,
            raw_text_preview="Vision API otimizada (sem OCR local)"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(
        "agent_extractor:app",
        host="0.0.0.0",
        port=9001,
        reload=True
    )