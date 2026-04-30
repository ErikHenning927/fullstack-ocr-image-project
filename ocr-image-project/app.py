from fastapi import FastAPI
import uvicorn
from controllers.ocr_controller import router as ocr_router
from db.init_db import init_db


# =========================
# APP
# =========================
app = FastAPI(
    title="OCR Product Extractor API",
    version="1.0.0",
    description="API genérica para extração de dados via OCR"
)

app.include_router(ocr_router)


@app.on_event("startup")
def startup_event() -> None:
    try:
        init_db()
        print("[DB] Tabela serial_data verificada/criada com sucesso.")
    except Exception as e:
        print(f"[DB] Falha ao inicializar banco: {e}")


# =========================
# HEALTHCHECK
# =========================
@app.get("/")
def health():
    return {"status": "ok"}


# =========================
# MAIN
# =========================
if __name__ == "__main__":
    uvicorn.run(
        "app:app",  # nome_do_arquivo:variavel_app
        host="0.0.0.0",
        port=9000,
        reload=True
    )