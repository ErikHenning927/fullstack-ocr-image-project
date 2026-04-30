# 🚀 Fullstack Product OCR Management System

Plataforma completa de gerenciamento de ativos com captura de imagens, extração inteligente de dados via IA e histórico estruturado. Sistema fullstack composto por backend robustamente estruturado, frontend intuitivo e microserviço de inteligência artificial para processamento de imagens.

## 📋 Visão Geral

Este projeto integra três componentes principais:

- **Backend (NestJS)**: API REST responsável pela orquestração, persistência em SQL Server e validação de dados.
- **Frontend (React + Vite)**: Interface moderna com captura de câmera, galeria histórica e filtros avançados.
- **Microserviço IA (Python)**: Motor de IA/OCR para extração inteligente de informações de imagens usando visão computacional e processamento de texto.

### Fluxo Geral do Sistema

```
Frontend (Captura/Câmera)
    ↓
Backend (Validação/Orquestração)
    ↓
IA/OCR (Extração de Dados)
    ↓
Backend (Persistência)
    ↓
SQL Server (Armazenamento)
    ↓
Frontend (Histórico/Consulta)
```

---

## 🏗️ Arquitetura Fullstack

### 1️⃣ Backend (NestJS + TypeORM)

Camada de negócio que coordena todo o fluxo da aplicação.

#### Responsabilidades:
- ✅ Autenticação e validação de matrículas
- ✅ Orquestração de requisições para o serviço de IA
- ✅ Persistência de dados estruturados em SQL Server
- ✅ Criação automática de tabelas no startup
- ✅ Endpoints RESTful para frontend

#### Instalação e Execução
```bash
cd backend
npm install
npm run start:dev
```

#### Configuração (.env)
Crie um arquivo `backend/.env`:
```dotenv
# Banco de Dados Principal
DB_HOST=seu_servidor
DB_PORT=1433
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=seu_banco

# Serviço de OCR/IA
SERIAL_IMAGE_URL=http://localhost:9000/serial-image
```

#### Endpoints Principais
- `POST /photos/upload` - Enviar imagem para processamento
- `GET /employees/check?id=...` - Validar matrícula do colaborador
- `GET /photos` - Listar todos os registros
- `GET /photos/search` - Buscar registros com filtros

#### Banco de Dados - Tabelas

**Tabela: serial_data**
```sql
id (int) - Identificador único
matricula (varchar) - Matrícula do colaborador
image (varbinary) - Imagem original capturada
brand (varchar) - Marca do produto (extraída por IA)
product_name (varchar) - Nome do produto (extraído por IA)
model (varchar) - Modelo (extraído por IA)
voltage_v (int) - Voltagem em volts (extraída por IA)
power_w (int) - Potência em watts (extraída por IA)
frequency_hz (int) - Frequência em Hz (extraída por IA)
serial_number (varchar) - Número de série (extraído por IA)
registration_code (varchar) - Código de registro (extraído por IA)
country_of_origin (varchar) - País de origem (extraído por IA)
location (varchar) - Localização do ativo
classification (varchar) - Classificação do ativo
active (int) - Status ativo (1=ativo, 0=inativo)
created_at (datetime) - Data/hora do registro
```

**Tabela: employees**
- Gerencia dados de colaboradores
- Criada automaticamente no startup

---

### 2️⃣ Microserviço IA/OCR (Python + FastAPI)

Motor inteligente de processamento e extração de dados.

#### Tecnologias:
- **FastAPI**: Framework web high-performance
- **Tesseract OCR**: Extração de texto de imagens
- **OpenCV**: Processamento de imagens
- **Python**: Lógica de IA/processamento

#### Responsabilidades:
- 🤖 Extração inteligente de texto via OCR
- 🎯 Processamento de imagens (normalização, rotação automática)
- 📊 Estruturação e validação de dados extraídos
- 🔍 Reconhecimento de padrões em etiquetas de produtos

#### Instalação e Execução
```bash
cd ocr-image-project
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Serviço disponível em: `http://localhost:9000`

#### Endpoints da IA:
- `POST /serial-image` - Processar imagem e extrair dados

#### Fluxo de IA:
1. Recebe imagem do backend
2. Pré-processa a imagem (normalização, detecção de rotação)
3. Aplica OCR com Tesseract
4. Estrutura dados extraídos em JSON
5. Retorna dados validados ao backend

---

### 3️⃣ Frontend (React + Vite)

Interface responsiva e moderna para captura e consulta de dados.

#### Tecnologias:
- **React 18**: Framework de componentes
- **TypeScript**: Type-safety
- **Vite**: Build tool otimizado
- **Nginx**: Web server em produção

#### Funcionalidades:

📱 **Tela de Upload**:
- Campo de entrada para matrícula
- Validação em tempo real
- Captura via câmera do dispositivo
- Upload de arquivo local
- Confirmação pré-envio
- Exibição de progress
- Feedback visual de sucesso/erro

📸 **Processamento IA em Tempo Real**:
- Backend comunica com serviço de OCR
- Dados extraídos são exibidos ao usuário
- Confirmação dos dados antes de salvar

📅 **Tela de Histórico**:
- Galeria de registros capturados
- Filtros por **Ano** e **Mês**
- Visualização detalhada com imagem original
- Dados estruturados extraídos pela IA
- Busca e paginação

#### Instalação e Execução (Desenvolvimento)
```bash
cd frontend
npm install
npm run dev
```

#### Build para Produção
```bash
npm run build
npm run preview
```

---

## 🐳 Docker & Deployment

Sistema totalmente containerizado para facilitar deploy.

#### Arquitetura Docker:
```
docker-compose.yml
├── frontend (Nginx - porta 80)
├── backend (NestJS - porta 3000)
└── ocr-image-project (FastAPI - porta 9000)
```

#### Iniciar Ambiente Completo:
```bash
docker-compose up -d --build
```

#### Acessar Aplicação:
- **Frontend**: http://localhost/
- **API Backend**: http://localhost:3000
- **OCR Service**: http://localhost:9000

---

## 🔄 Fluxo Completo de Uso

### 1. Captura
```
Usuário abre Frontend 
→ Insere Matrícula 
→ Backend valida matrícula 
→ Usuário tira foto (câmera)
```

### 2. Processamento com IA
```
Imagem é enviada ao Backend
→ Backend envia para serviço de IA/OCR
→ IA extrai: Marca, Modelo, Serial, Voltagem, etc.
→ Dados estruturados retornam ao Backend
```

### 3. Persistência
```
Backend valida dados da IA
→ Imagem é salva em banco (varbinary)
→ Dados estruturados salvos (brand, model, serial_number, etc.)
→ Registro marcado como active=1
```

### 4. Consulta no Histórico
```
Usuário acessa "Histórico"
→ Frontend busca registros do Backend
→ Exibe imagem original + dados extraídos pela IA
→ Permite filtrar por período
```

---

## 📊 Estrutura do Projeto

```
fullstack-ocr-image-project/
├── backend/
│   ├── src/
│   │   ├── photos/
│   │   │   ├── photos.controller.ts
│   │   │   ├── photos.service.ts
│   │   │   ├── employees.controller.ts
│   │   │   ├── employees.service.ts
│   │   │   ├── serial-data.entity.ts
│   │   │   ├── dto/
│   │   │   └── photos.module.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── migrations/
│   ├── package.json
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── CameraOverlay.tsx
│   │   ├── pages/
│   │   │   ├── UploadPage.tsx
│   │   │   └── HistoryPage.tsx
│   │   ├── api.ts
│   │   ├── App.tsx
│   │   └── types.ts
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
│
├── ocr-image-project/
│   ├── app.py
│   ├── services/
│   │   ├── ocr_service.py
│   │   ├── ocr_extractor.py
│   │   └── ocr_utils.py
│   ├── controllers/
│   │   └── ocr_controller.py
│   ├── repositories/
│   ├── db/
│   ├── requirements.txt
│   └── Dockerfile
│
└── docker-compose.yml
```

---

## 🤖 Sobre o Processamento com IA

O sistema utiliza **visão computacional e OCR** para:

✅ **Extrair automaticamente**:
- Marca e modelo do equipamento
- Número de série
- Especificações técnicas (voltagem, potência, frequência)
- Código de registro
- País de origem

✅ **Benefícios**:
- ⚡ Eliminação de digitação manual
- 🎯 Maior acurácia na captura de dados
- 📈 Aumento de produtividade
- 🔄 Processamento em tempo real

---

## 🛠️ Stack Tecnológico

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Frontend | React + TypeScript + Vite | 18+ |
| Backend | NestJS + TypeORM | 9+ |
| Database | SQL Server | 2019+ |
| IA/OCR | Python + FastAPI + Tesseract | 3.9+ |
| Container | Docker + Docker Compose | Latest |

---

## 📝 Variáveis de Ambiente

### Backend (.env)
```dotenv
DB_HOST=localhost
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=YourPassword123!
DB_NAME=ocr_db
SERIAL_IMAGE_URL=http://localhost:9000/serial-image
```

### Frontend (.env)
```dotenv
VITE_API_URL=http://localhost:3000
```

---

## 📦 Instalação Rápida

```bash
# 1. Clonar repositório
git clone <repo-url>
cd fullstack-ocr-image-project

# 2. Iniciar com Docker (Recomendado)
docker-compose up -d --build

# 3. Acessar
# Frontend: http://localhost
# API: http://localhost:3000
# OCR Service: http://localhost:9000
```

---
