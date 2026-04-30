from fastapi import HTTPException

from schemas.ocr import ExtractedData, OCRResponse


def ensure_image_content_type(content_type: str | None) -> None:
    if not content_type or not content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Arquivo deve ser imagem")


def build_ocr_response(payload: dict) -> OCRResponse:
    extracted_data = ExtractedData(**payload.get("extracted_data", {}))
    raw_text = payload.get("raw_text_preview", "")

    return OCRResponse(
        extracted_data=extracted_data,
        raw_text_preview=raw_text[:800],
    )
