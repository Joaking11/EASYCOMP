# Arquitectura de EASYCOMP

## Visión General

EASYCOMP es una aplicación web full-stack que sigue una arquitectura cliente-servidor con las siguientes capas:

```
┌─────────────────────────────────────────┐
│         Frontend (React + TS)           │
│  - Interfaz de usuario                  │
│  - Gestión de estado                    │
│  - Visualizaciones (Chart.js)           │
└──────────────┬──────────────────────────┘
               │ HTTP/REST API
               │
┌──────────────▼──────────────────────────┐
│        Backend (FastAPI)                │
│  - Lógica de negocio                    │
│  - Procesamiento Excel                  │
│  - Cálculo de comisiones                │
│  - OCR de facturas                      │
└──────────────┬──────────────────────────┘
               │
     ┌─────────┴─────────┐
     │                   │
┌────▼─────┐      ┌─────▼────┐
│  SQLite  │      │  Uploads │
│  (DB)    │      │  (Files) │
└──────────┘      └──────────┘
```

## Backend (FastAPI + Python)

### Estructura de Directorios

```
backend/
├── main.py                    # Punto de entrada, configuración FastAPI
├── database.py                # Configuración SQLAlchemy
├── models.py                  # Modelos ORM
├── routers/
│   ├── upload.py             # Endpoints de carga de archivos
│   └── comparativas.py       # Endpoints de comparativas
├── services/
│   ├── excel_service.py      # Lectura y procesamiento de Excel
│   ├── commission_service.py # Lógica de cálculo de comisiones
│   └── ocr_service.py        # Extracción OCR de facturas
└── requirements.txt          # Dependencias Python
```

### Componentes Principales

#### 1. ExcelService (services/excel_service.py)

**Responsabilidad:** Leer y parsear archivos Excel

**Métodos clave:**
- `get_tarifas()`: Lee hoja TARIFAS2
- `get_comisiones()`: Lee hoja comisiones
- `get_ofertas()`: Lee hoja ofertas
- `get_datos()`: Extrae datos clave (E16, E20, F46:F51)

**Tecnologías:**
- `openpyxl`: Lectura de celdas específicas con fórmulas
- `pandas`: Procesamiento de datos tabulares

#### 2. CommissionService (services/commission_service.py)

**Responsabilidad:** Implementar la lógica de asignación de comisiones

**Algoritmo:**
```python
Para cada oferta:
  1. Filtrar por tipo_tarifa seleccionado
  2. Buscar en comisiones por:
     - Comercializadora (A)
     - Producto (B)
     - Tarifa (D)
     - Tipo (F)
     - Rango (G)
  3. Si Rango == 'P':
       valor = potencia_maxima
     Si Rango == 'E':
       valor = consumo_energia
  4. Encontrar fila donde: H < valor <= I
  5. Retornar comisión de columna M
```

**Métodos clave:**
- `calcular_comisiones()`: Calcula comisiones para todas las ofertas
- `generar_informe()`: Filtra ofertas con comisión > 0 y genera informe

#### 3. OCRService (services/ocr_service.py)

**Responsabilidad:** Extraer datos de facturas en PDF/imagen

**Tecnologías:**
- `pytesseract`: OCR de texto
- `pdf2image`: Conversión PDF a imagen
- `Pillow`: Procesamiento de imágenes

**Flujo:**
1. Detectar tipo de archivo (PDF/imagen)
2. Convertir a imagen si es necesario
3. Aplicar OCR
4. Parsear texto con regex para extraer:
   - CUPS
   - Fechas
   - Consumos (P1-P6)
   - Potencias (P1-P6)
   - Importes

#### 4. API Endpoints (routers/)

**Upload Router:**
- `POST /api/upload/excel`: Cargar archivo Excel
- `POST /api/upload/factura`: Cargar factura para OCR
- `GET /api/upload/files`: Listar archivos cargados

**Comparativas Router:**
- `POST /api/comparativas/crear`: Crear nueva comparativa
- `POST /api/comparativas/calcular`: Calcular comisiones
- `GET /api/comparativas/listar`: Listar comparativas guardadas
- `GET /api/comparativas/{id}`: Obtener comparativa específica
- `DELETE /api/comparativas/{id}`: Eliminar comparativa
- `POST /api/comparativas/recalcular/{id}`: Recalcular comparativa

### Base de Datos

**Motor:** SQLite (fácilmente migrable a PostgreSQL)

**Modelos:**

#### Comparativa
- `id`: PK
- `nombre`: Nombre descriptivo
- `fecha_creacion`, `fecha_actualizacion`: Timestamps
- `tipo_tarifa`: De datos!E16
- `consumo_energia`: De datos!E20
- `potencia_maxima`: Max de datos!F46:F51
- `archivo_excel_path`: Ruta al Excel
- `resultados_json`: JSON con todos los datos
- `activo`: Soft delete

#### Oferta
- `id`: PK
- `comparativa_id`: FK
- Campos de oferta (comercializadora, oferta, tarifa, tipo)
- Resultados (importe_factura, ahorro, porcentaje_ahorro, comision)

#### DatosFactura
- `id`: PK
- `comparativa_id`: FK
- Datos extraídos por OCR
- Consumos y potencias por periodo

## Frontend (React + TypeScript)

### Estructura de Directorios

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── index.tsx             # Punto de entrada
│   ├── App.tsx               # Componente raíz, routing
│   ├── types/
│   │   └── index.ts          # Tipos TypeScript
│   ├── services/
│   │   └── api.ts            # Cliente API (axios)
│   ├── components/
│   │   ├── Layout.tsx        # Layout general
│   │   ├── FileUpload.tsx    # Componente de carga de archivos
│   │   ├── TablaOfertas.tsx  # Tabla ordenable de ofertas
│   │   └── GraficaAhorroComision.tsx  # Gráfica scatter
│   └── pages/
│       ├── HomePage.tsx      # Página principal (carga y cálculo)
│       ├── ComparativasPage.tsx  # Lista de comparativas
│       ├── InformePage.tsx   # Visualización de informe
│       └── DetalleOfertaPage.tsx  # Detalle de oferta
└── package.json
```

### Componentes Principales

#### 1. Layout

**Responsabilidad:** Estructura general de la aplicación

**Características:**
- AppBar con navegación
- Tabs para páginas principales
- Footer con información

#### 2. FileUpload

**Responsabilidad:** Cargar archivos con drag & drop

**Características:**
- React Dropzone
- Validación de tipo de archivo
- Estados de carga, error, éxito
- Preview de datos cargados

#### 3. TablaOfertas

**Responsabilidad:** Mostrar ofertas en tabla ordenable

**Características:**
- Material-UI Table
- TableSortLabel para ordenación
- Formato de moneda (€)
- Colores según ahorro (verde/rojo)
- Botón "Ver detalle" por fila

#### 4. GraficaAhorroComision

**Responsabilidad:** Visualización scatter plot

**Características:**
- Chart.js + react-chartjs-2
- Scatter plot con:
  - Eje X: Ahorro
  - Eje Y: Comisión
- Tooltip personalizado con información de oferta
- Responsive

### Páginas

#### HomePage
- Carga de Excel (paso 1)
- Carga de factura opcional (paso 2)
- Botón "Calcular Comisiones" (paso 3)
- Resumen de resultados (paso 4)
- Navegación a informe completo

#### InformePage
- Resumen (total ofertas, ahorro máximo, comisión máxima)
- Datos de entrada
- Tabla de ofertas
- Gráfica matriz
- Botones: Exportar CSV, Imprimir

#### ComparativasPage
- Tabla de comparativas guardadas
- Botones por comparativa: Ver, Recalcular, Eliminar
- Información: Fecha, tipo tarifa, consumo, potencia

#### DetalleOfertaPage
- Detalle completo de una oferta específica
- Información de comercializadora
- Cálculos económicos
- Botones: Volver, Imprimir

### Flujo de Datos

```
Usuario → FileUpload → API Service → Backend
                                        ↓
                                   Procesar Excel
                                        ↓
                                   Calcular Comisiones
                                        ↓
Backend → API Service → InformePage → Visualizaciones
```

### Estado y Gestión

**Estrategia:** useState + useEffect (sin Redux por simplicidad)

**Estado local por página:**
- HomePage: excelData, facturaData, resultado
- InformePage: resultado (de location.state)
- ComparativasPage: comparativas, loading, error

## Flujo de Cálculo de Comisiones

### Paso a Paso Detallado

1. **Usuario carga Excel**
   ```
   Frontend: FileUpload → uploadExcel()
   Backend: upload.py → ExcelService.get_all_data()
   Retorna: preview con contadores
   ```

2. **Usuario hace clic en "Calcular"**
   ```
   Frontend: handleCalcular() → calcularComisiones(excel_path)
   Backend: comparativas.py → calcular_comisiones endpoint
   ```

3. **Backend procesa**
   ```python
   # En comparativas.py
   excel_service = ExcelService(excel_path)
   data = excel_service.get_all_data()

   # DataFrames
   df_comisiones = pd.DataFrame(data['comisiones'])
   df_ofertas = pd.DataFrame(data['ofertas'])
   datos = data['datos']

   # Servicio de comisiones
   commission_service = CommissionService(df_comisiones, df_ofertas, datos)
   ofertas_con_comision = commission_service.calcular_comisiones()

   # Generar informe
   informe = commission_service.generar_informe(ofertas_con_comision)
   ```

4. **Generar informe**
   ```python
   # En commission_service.py
   def generar_informe(ofertas_con_comision):
       # Filtrar comisión > 0
       ofertas_filtradas = ofertas[ofertas['comision'] > 0]

       # Ordenar por ahorro descendente
       ofertas_ordenadas = ofertas_filtradas.sort_values('ahorro', ascending=False)

       # Retornar JSON
       return {
           'ofertas': ofertas_ordenadas.to_dict('records'),
           'total_ofertas': len(ofertas_ordenadas),
           'ahorro_maximo': max(ahorro),
           'comision_maxima': max(comision)
       }
   ```

5. **Frontend muestra resultados**
   ```typescript
   // En InformePage.tsx
   <TablaOfertas ofertas={resultado.informe.ofertas} />
   <GraficaAhorroComision ofertas={resultado.informe.ofertas} />
   ```

## Tecnologías y Librerías

### Backend
- **FastAPI**: Framework web moderno, rápido, con validación automática
- **SQLAlchemy**: ORM para base de datos
- **pandas**: Análisis y manipulación de datos
- **openpyxl**: Lectura de archivos Excel
- **pytesseract**: OCR
- **Pillow**: Procesamiento de imágenes
- **pdf2image**: Conversión PDF a imagen

### Frontend
- **React 18**: Biblioteca UI
- **TypeScript**: Tipado estático
- **Material-UI**: Componentes UI
- **Chart.js**: Gráficas
- **react-chartjs-2**: Integración React + Chart.js
- **axios**: Cliente HTTP
- **react-router-dom**: Routing
- **react-dropzone**: Drag & drop de archivos
- **date-fns**: Formateo de fechas

## Escalabilidad y Mejoras Futuras

### Corto Plazo
- [ ] Autenticación de usuarios
- [ ] Roles (admin, consultor)
- [ ] Templates de Excel
- [ ] Exportar a PDF además de CSV

### Mediano Plazo
- [ ] Migrar a PostgreSQL
- [ ] API de IA (OpenAI) para mejor OCR
- [ ] Historial de cambios en precios
- [ ] Alertas cuando mejoran ofertas

### Largo Plazo
- [ ] Multi-tenancy (múltiples empresas)
- [ ] Integraciones con CRM
- [ ] App móvil (React Native)
- [ ] Análisis predictivo de tarifas

## Seguridad

### Implementadas
- CORS configurado
- Validación de tipos de archivo
- SQL Injection protegido (ORM)
- Soft delete de comparativas

### Por Implementar
- Autenticación JWT
- Rate limiting
- Encriptación de datos sensibles
- Auditoría de acciones

## Testing

### Backend
```bash
pytest backend/tests/
```

### Frontend
```bash
cd frontend && npm test
```

### Áreas de Testing
- [ ] Unit tests de CommissionService
- [ ] Integration tests de API endpoints
- [ ] Tests de ExcelService con fixtures
- [ ] Tests de componentes React
- [ ] E2E tests con Playwright

## Deployment

### Docker (Futuro)
```yaml
# docker-compose.yml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
  frontend:
    build: ./frontend
    ports: ["3000:80"]
  db:
    image: postgres:15
```

### Cloud
- Backend: AWS Lambda + API Gateway, Google Cloud Run
- Frontend: Netlify, Vercel, S3 + CloudFront
- DB: AWS RDS, Google Cloud SQL
