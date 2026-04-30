from fastapi import UploadFile

from repositories.serial_data_repository import save_serial_data
from services.ocr_extractor import extract_label_data, extract_other_pattern_data
from agent.agent_extractor import get_openai_extraction, optimize_image # Alternativa com Agent
from utils.file_utils import get_file_extension, remove_file_if_exists, save_temp_image
from utils.ocr_utils import build_ocr_response, ensure_image_content_type


async def extract_serial_image(file: UploadFile):
    ensure_image_content_type(file.content_type)

    contents = await file.read()
    file_ext = get_file_extension(file.filename)
    temp_path = save_temp_image(contents, file_ext)

    try:
        # OCR Local (Tesseract)
        # result = extract_label_data(temp_path)
        
        # OCR via Agent (OpenAI Vision) - Comente a linha acima e descomente abaixo para alternar
        base64_image = optimize_image(contents)
        extracted_data = await get_openai_extraction(base64_image)
        result = {"extracted_data": extracted_data.model_dump(), "raw_text": "Extracted via Agent"}
    finally:
        remove_file_if_exists(temp_path)

    # A persistencia agora e delegada ao NestJS.
    # O Python apenas executa o OCR e devolve os dados.
    # save_serial_data(result.get("extracted_data", {}), image=contents)

    return build_ocr_response(result)


async def extract_other_pattern_image(file: UploadFile):
    ensure_image_content_type(file.content_type)

    contents = await file.read()
    file_ext = get_file_extension(file.filename)
    temp_path = save_temp_image(contents, file_ext)

    try:
        # OCR Local (Tesseract)
        # result = extract_other_pattern_data(temp_path)

        # OCR via Agent (OpenAI Vision)
        base64_image = optimize_image(contents)
        extracted_data = await get_openai_extraction(base64_image)
        result = {"extracted_data": extracted_data.model_dump(), "raw_text": "Extracted via Agent"}
    finally:
        remove_file_if_exists(temp_path)

    return build_ocr_response(result)
