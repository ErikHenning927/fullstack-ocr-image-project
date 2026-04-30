from pydantic import BaseModel


class ExtractedData(BaseModel):
    brand: str | None = None
    product_name: str | None = None
    model: str | None = None
    voltage_v: int | None = None
    power_w: int | None = None
    frequency_hz: int | None = None
    registration_code: str | None = None
    serial_number: str | None = None
    country_of_origin: str | None = None


class OCRResponse(BaseModel):
    extracted_data: ExtractedData
    raw_text_preview: str
