FROM python:3.11.3-slim-bullseye

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    g++ \
    unixodbc \
    unixodbc-dev \
    libffi-dev \
    libpq-dev \
    wget \
    curl \
    gnupg \
    bash \
    tesseract-ocr \
    libtesseract-dev && \
    wget -qO- https://packages.microsoft.com/keys/microsoft.asc | apt-key add - && \
    curl https://packages.microsoft.com/config/debian/11/prod.list > /etc/apt/sources.list.d/mssql-release.list && \
    apt-get update && ACCEPT_EULA=Y apt-get install -y --no-install-recommends \
    msodbcsql18 \
    mssql-tools18 && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
#
COPY . .

# Expõe a porta do FastAPI
EXPOSE 9000

# Comando para iniciar o FastAPI com uvicorn
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "9000"]