from fastapi import APIRouter, File, HTTPException, UploadFile

from schemas.ocr import OCRResponse
from services.ocr_service import extract_other_pattern_image, extract_serial_image

router = APIRouter(tags=["OCR"])


@router.post("/serial-image", response_model=OCRResponse)
async def extract_image_data(file: UploadFile = File(...)):
    try:
        return await extract_serial_image(file)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/other-pattern-image", response_model=OCRResponse)
async def extract_other_pattern(file: UploadFile = File(...)):
    try:
        return await extract_other_pattern_image(file)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
