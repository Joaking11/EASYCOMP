# EASYCOMP - Comparador de Tarifas de Energía

Aplicación web profesional para consultores energéticos que permite comparar tarifas de energía de múltiples comercializadoras y calcular comisiones automáticamente.

## Características

### 📊 Funcionalidades Principales
- **Carga de datos Excel**: Importa tarifas, comisiones y datos de consumo
- **Cálculo automático de comisiones**: Basado en potencia o energía según configuración
- **Informes interactivos**: Visualiza ofertas ordenadas por ahorro o comisión
- **Gráficas de análisis**: Matriz Ahorro/Comisión para toma de decisiones
- **OCR de facturas**: Extrae datos automáticamente de facturas PDF/imagen
- **Persistencia de datos**: Guarda y recupera comparativas anteriores

### 🎯 Entrada de Datos
1. **Formularios web**: Ingreso manual de datos de consumo
2. **OCR/IA**: Lectura automática de facturas de energía

### 📈 Análisis y Reportes
- Comparativa de todas las ofertas con comisión > 0
- Ordenación por ahorro (descendente) o comisión
- Hipervínculos a informes individuales detallados
- Gráfica interactiva de matriz Ahorro/Comisión

## Tecnologías

- **Backend**: Python 3.9+ con FastAPI
- **Frontend**: React 18 con TypeScript
- **Base de datos**: SQLite
- **Procesamiento Excel**: pandas, openpyxl
- **OCR**: pytesseract, OpenAI Vision API
- **Gráficas**: Chart.js

## Instalación

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend

```bash
cd frontend
npm install
```

## Ejecución

### Desarrollo

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

La aplicación estará disponible en:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Documentación API: http://localhost:8000/docs

## Estructura del Proyecto

```
EASYCOMP/
├── backend/
│   ├── main.py                 # Punto de entrada FastAPI
│   ├── models.py               # Modelos de datos
│   ├── database.py             # Configuración base de datos
│   ├── services/
│   │   ├── excel_service.py    # Procesamiento Excel
│   │   ├── commission_service.py # Lógica de comisiones
│   │   └── ocr_service.py      # OCR de facturas
│   ├── routers/
│   │   ├── comparativas.py     # Endpoints de comparativas
│   │   └── upload.py           # Endpoints de carga
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/         # Componentes React
│   │   ├── pages/              # Páginas
│   │   ├── services/           # Servicios API
│   │   └── types/              # Tipos TypeScript
│   └── package.json
└── uploads/                    # Archivos cargados
```

## Uso

1. **Cargar Excel**: Sube tu archivo Excel con las hojas TARIFAS2, comisiones, ofertas y datos
2. **Ingresar datos**: Completa el formulario o sube una factura para OCR
3. **Calcular**: Presiona "Calcular Comisiones" para ejecutar el análisis
4. **Visualizar**: Revisa el informe con ofertas ordenadas por ahorro
5. **Analizar**: Consulta la gráfica de matriz Ahorro/Comisión
6. **Guardar**: La comparativa se guarda automáticamente para futuras consultas

## Autor

Desarrollado con Claude Code
