# Guía de Instalación EASYCOMP

## Requisitos Previos

### Sistema
- Python 3.9 o superior
- Node.js 16 o superior
- npm o yarn

### Herramientas adicionales (para OCR)
- Tesseract OCR (opcional, para lectura de facturas)
  - **Linux**: `sudo apt-get install tesseract-ocr tesseract-ocr-spa`
  - **macOS**: `brew install tesseract tesseract-lang`
  - **Windows**: Descargar desde https://github.com/UB-Mannheim/tesseract/wiki

- Poppler (para procesar PDFs)
  - **Linux**: `sudo apt-get install poppler-utils`
  - **macOS**: `brew install poppler`
  - **Windows**: Descargar desde http://blog.alivate.com.au/poppler-windows/

## Instalación Paso a Paso

### 1. Clonar o descargar el repositorio

```bash
cd EASYCOMP
```

### 2. Configurar Backend (Python/FastAPI)

```bash
# Navegar al directorio backend
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# En Linux/macOS:
source venv/bin/activate
# En Windows:
venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Copiar archivo de configuración (opcional)
cp .env.example .env

# Crear directorio de uploads
mkdir -p uploads
```

### 3. Configurar Frontend (React/TypeScript)

```bash
# Navegar al directorio frontend (desde la raíz del proyecto)
cd ../frontend

# Instalar dependencias
npm install

# Copiar archivo de configuración (opcional)
cp .env.example .env
```

### 4. Verificar Instalación

#### Backend
```bash
cd backend
source venv/bin/activate  # o venv\Scripts\activate en Windows
python -c "import fastapi; import pandas; import openpyxl; print('Backend OK')"
```

#### Frontend
```bash
cd frontend
npm list react react-dom
```

## Ejecución

### Modo Desarrollo

#### Terminal 1 - Backend
```bash
cd backend
source venv/bin/activate  # o venv\Scripts\activate en Windows
uvicorn main:app --reload --port 8000
```

El backend estará disponible en:
- API: http://localhost:8000
- Documentación interactiva: http://localhost:8000/docs

#### Terminal 2 - Frontend
```bash
cd frontend
npm start
```

El frontend se abrirá automáticamente en:
- Aplicación: http://localhost:3000

### Modo Producción

#### Backend
```bash
cd backend
source venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

#### Frontend
```bash
cd frontend
npm run build
# Los archivos estáticos estarán en frontend/build/
# Servir con un servidor web como nginx o serve
```

## Solución de Problemas

### Error: "Tesseract not found"
- Instala Tesseract OCR según tu sistema operativo
- Configura la ruta en `.env`: `TESSERACT_PATH=/ruta/a/tesseract`

### Error: "CORS policy"
- Verifica que el backend esté corriendo en el puerto 8000
- Verifica que `CORS_ORIGINS` en backend incluya `http://localhost:3000`

### Error: "Module not found"
- Backend: Reactiva el entorno virtual y reinstala: `pip install -r requirements.txt`
- Frontend: Borra `node_modules` y reinstala: `rm -rf node_modules && npm install`

### Base de datos corrupta
```bash
cd backend
rm easycomp.db
# La base de datos se recreará automáticamente al iniciar el backend
```

## Configuración Adicional

### Variables de Entorno Backend (.env)
```env
DATABASE_URL=sqlite:///./easycomp.db
UPLOAD_DIR=uploads
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
TESSERACT_PATH=/usr/bin/tesseract
```

### Variables de Entorno Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8000/api
```

## Próximos Pasos

1. Prepara tu archivo Excel con las hojas: TARIFAS2, comisiones, ofertas, datos
2. Accede a http://localhost:3000
3. Sube el archivo Excel
4. Calcula las comisiones
5. Visualiza el informe

## Soporte

Para problemas o preguntas, revisa:
- README.md - Documentación general
- USAGE.md - Guía de uso
- Código fuente con comentarios detallados
