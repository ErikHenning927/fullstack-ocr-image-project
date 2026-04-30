import json
import re
import sys

from PIL import Image, ImageEnhance, ImageFilter
import pytesseract


# ---------------------------------------------------------------------------
# 1. PRE-PROCESSAMENTO
# ---------------------------------------------------------------------------

def _enhance(img: Image.Image, contrast: float = 2.5) -> Image.Image:
    gray = img.convert("L")
    gray = ImageEnhance.Contrast(gray).enhance(contrast)
    gray = gray.filter(ImageFilter.SHARPEN)
    return gray


def _normalize_ocr(text: str) -> str:
    """
    Corrige substituições comuns do Tesseract em contextos numéricos:
      O/o -> 0 quando cercado por digitos ou antes de Hz
    """
    # "6OHz" -> "60Hz"
    text = re.sub(r"(\d)[Oo]([Hh][Zz])", lambda m: m.group(1) + "0" + m.group(2), text)
    # "1O7" -> "107" (O entre digitos)
    text = re.sub(r"(\d)[Oo](\d)", lambda m: m.group(1) + "0" + m.group(2), text)
    return text


# ---------------------------------------------------------------------------
# 2. OCR: CORPO PRINCIPAL
# ---------------------------------------------------------------------------

def _ocr_main(img: Image.Image) -> str:
    processed = _enhance(img)
    return pytesseract.image_to_string(processed, config="--psm 6 --oem 3")


# ---------------------------------------------------------------------------
# 3. OCR: FAIXA LATERAL (marca rotacionada)
# ---------------------------------------------------------------------------

def _ocr_brand(img: Image.Image) -> str | None:
    """
    A marca geralmente aparece rotacionada 90 graus na margem esquerda.
    Recorta a faixa esquerda, rotaciona -90 graus e le com Tesseract.
    """
    IGNORE = {"INOX", "MAXX", "GRILL", "CHINA", "VOLT", "WATT", "FABRICADO"}
    w, h = img.size
    strip_width = max(1, int(w * 0.15))
    strip = img.crop((0, 0, strip_width, h))
    rotated = strip.rotate(-90, expand=True)
    processed = _enhance(rotated, contrast=3.0)
    raw = pytesseract.image_to_string(processed, config="--psm 6 --oem 3")

    for m in re.finditer(r"[A-Z]{4,}", raw.upper()):
        word = m.group(0)
        if word not in IGNORE:
            return word
    return None


# ---------------------------------------------------------------------------
# 4. PARSING
# ---------------------------------------------------------------------------

def _find(pattern: str, text: str, flags: int = re.IGNORECASE) -> str | None:
    m = re.search(pattern, text, flags)
    return m.group(1).strip() if m else None


def _extract_serial_number(raw_text: str) -> str | None:
    lines = [line.strip() for line in raw_text.splitlines() if line.strip()]
    if not lines:
        return None

    last_line = lines[-1]
    candidate = last_line.split(":", 1)[-1].split("-", 1)[-1].strip()

    match = re.search(r"\b([A-Z0-9]{8,})\b", candidate.upper())
    if match:
        return match.group(1).strip()

    compact = re.sub(r"[^A-Z0-9]", "", candidate.upper())
    return compact or None


def _extract_product_name(raw_text: str, model: str | None = None) -> str | None:
    lines = [line.strip() for line in raw_text.splitlines() if line.strip()]
    if not lines:
        return None

    first_line = lines[0]
    return _normalize_product_name(first_line, model)


def _normalize_product_name(name: str | None, model: str | None = None) -> str | None:
    if not name:
        return None

    clean = re.sub(r"\s+", " ", name.upper()).strip()

    if model:
        clean = re.sub(rf"\b{re.escape(model.upper())}\b", "", clean)

    # Remove isolated OCR noise at the edges, such as "J ..." or trailing "t".
    clean = re.sub(r"^[^A-Z0-9]+", "", clean)
    clean = re.sub(r"\b[A-Z]\s+(?=[A-Z])", "", clean)
    clean = re.sub(r"\b[A-Z]\b$", "", clean).strip()

    # Common OCR substitutions observed in labels.
    # clean = re.sub(r"\bINOY\b", "INOX", clean)
    # clean = re.sub(r"\bCHETRA\b", "CHEIRA", clean)
    clean = re.sub(r"\s+", " ", clean).strip()

    return clean or None


def _parse(raw: str) -> dict:
    text = _normalize_ocr(raw)

    # modelo: padrao alfanumerico apos MAXX ou sozinho (ex: BGR08IP)
    model = _find(r"\bMAXX\s+([A-Z0-9]{4,})\b", text)
    if not model:
        model = _find(r"\b([A-Z]{2,4}[O0]?\d{1,2}[A-Z0-9]{2,})\b", text)

    # produto: considera sempre a primeira linha útil do OCR
    product_name = _extract_product_name(text, model)

    # tensao
    v_str = _find(r"\b(1[12][07]|220|110)\s*[Vv]", text)
    voltage = int(v_str) if v_str else None

    # potencia
    w_str = _find(r"\b(\d{3,4})\s*[Ww]\b", text)
    power = int(w_str) if w_str else None

    # frequencia (apos normalizacao O->0)
    hz_str = _find(r"\b([456][05])\s*[Hh][Zz]", text)
    freq = int(hz_str) if hz_str else None

    # codigo de registro (INMETRO): 9 digitos iniciando em 0
    reg_code = _find(r"\b(0\d{8,9})\b", text)

    # numero de serie / codigo de barras: a ultima linha da etiqueta costuma ser o serial destacado
    serial = _extract_serial_number(text)

    # pais de origem
    country = _find(r"FABRICAD[OA]\s+NA\s+([A-Z]+)", text)
    if not country:
        country = _find(r"MADE\s+IN\s+([A-Z]+)", text)

    return {
        "product_name": product_name,
        "model": model,
        "voltage_v": voltage,
        "power_w": power,
        "frequency_hz": freq,
        "registration_code": reg_code,
        "serial_number": serial,
        "country_of_origin": country,
    }


# ---------------------------------------------------------------------------
# 5. FUNCAO PRINCIPAL
# ---------------------------------------------------------------------------

def extract_label_data(image_path: str) -> dict:
    """
    Le a etiqueta de um eletrodomestico via Tesseract e retorna JSON estruturado.

    Args:
        image_path: Caminho para a imagem (PNG, JPG, WEBP, etc.)

    Returns:
        {
            "extracted_data": {
                "brand": str | None,
                "product_name": str | None,
                "model": str | None,
                "voltage_v": int | None,
                "power_w": int | None,
                "frequency_hz": int | None,
                "registration_code": str | None,
                "serial_number": str | None,
                "country_of_origin": str | None
            },
            "raw_text_preview": str
        }
    """
    img = Image.open(image_path)

    raw_text = _ocr_main(img)
    brand = _ocr_brand(img)
    structured = _parse(raw_text)
    structured["brand"] = brand

    ordered = {
        "brand":             structured.get("brand"),
        "product_name":      structured.get("product_name"),
        "model":             structured.get("model"),
        "voltage_v":         structured.get("voltage_v"),
        "power_w":           structured.get("power_w"),
        "frequency_hz":      structured.get("frequency_hz"),
        "registration_code": structured.get("registration_code"),
        "serial_number":     structured.get("serial_number"),
        "country_of_origin": structured.get("country_of_origin"),
    }

    return {
        "extracted_data": ordered,
        "raw_text_preview": raw_text.strip(),
    }


# ---------------------------------------------------------------------------
# 6. CLI
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    # if len(sys.argv) < 2:
    #     print("Uso: python extract_label_tesseract.py <caminho_da_imagem>")
    #     sys.exit(1)

    result = extract_label_data("test/imagem.png")
    print(json.dumps(result, indent=4, ensure_ascii=False))