# Guía de Uso de EASYCOMP

## Introducción

EASYCOMP es una aplicación web diseñada para consultores energéticos que permite comparar tarifas de múltiples comercializadoras de energía y calcular comisiones automáticamente.

## Estructura del Archivo Excel

Para usar EASYCOMP, necesitas un archivo Excel con las siguientes hojas:

### Hoja "TARIFAS2"
Contiene las tarifas de las diferentes comercializadoras.

**Columnas importantes:**
- Información de tarifas por comercializadora
- Precios de energía y potencia

### Hoja "comisiones"
Define las comisiones para cada producto y comercializadora.

**Columnas importantes:**
- **A**: Comercializadora
- **B**: Oferta/Producto
- **D**: Tarifa
- **F**: Tipo
- **G**: Rango (P=Potencia, E=Energía)
- **H**: Rango mínimo (mayor que)
- **I**: Rango máximo (menor o igual)
- **M**: Importe de la comisión

### Hoja "ofertas"
Contiene las ofertas calculadas para cada combinación.

**Columnas importantes:**
- **A**: Comercializadora
- **B**: Oferta
- **D**: Tarifa
- **F**: Tipo
- **G**: Rango
- **AC**: Importe factura (calculado en Excel)
- **AE**: Importe factura (a mostrar)
- **AF**: Comisión (será calculada por EASYCOMP)
- **AG**: Ahorro
- **AH**: Porcentaje de ahorro

### Hoja "datos"
Contiene los datos del consumo del cliente.

**Celdas importantes:**
- **E16**: Tipo de tarifa seleccionado (2.0TD, 3.0TD, etc.)
- **E20**: Consumo de energía total (kWh)
- **F46:F51**: Potencias contratadas por periodo

## Flujo de Trabajo

### 1. Preparar el Excel

1. Asegúrate de tener todas las hojas necesarias (TARIFAS2, comisiones, ofertas, datos)
2. Verifica que los datos en la hoja "datos" estén completos:
   - Tipo de tarifa (E16)
   - Consumo de energía (E20)
   - Potencias (F46:F51)

### 2. Cargar el Excel en EASYCOMP

1. Abre la aplicación en http://localhost:3000
2. En la página de inicio, arrastra o selecciona tu archivo Excel
3. Espera la confirmación de carga

**Validaciones automáticas:**
- Número de tarifas cargadas
- Número de comisiones disponibles
- Número de ofertas a evaluar

### 3. Cargar Factura (Opcional)

Si tienes una factura del cliente en PDF o imagen:

1. En la sección "Cargar Factura", sube el archivo
2. El sistema extraerá automáticamente:
   - CUPS
   - Consumos por periodo
   - Potencias contratadas
   - Importes

**Nota:** Si los datos no se extraen correctamente, siempre puedes usar los datos del Excel.

### 4. Calcular Comisiones

1. Haz clic en "Calcular Comisiones"
2. El sistema ejecutará el algoritmo de asignación de comisiones

**Lógica de cálculo:**
Para cada oferta:
1. Verifica que coincida el tipo de tarifa seleccionado
2. Busca en la tabla de comisiones por:
   - Comercializadora (A)
   - Producto (B)
   - Tarifa (D)
   - Tipo (F)
   - Rango (G)
3. Determina el intervalo correcto:
   - Si Rango = "P": usa potencia_maxima
   - Si Rango = "E": usa consumo_energia
4. Encuentra la comisión donde: H < valor ≤ I
5. Asigna la comisión del campo M

### 5. Visualizar Informe

El informe muestra:

#### Resumen
- Total de ofertas con comisión > 0
- Ahorro máximo
- Comisión máxima

#### Tabla de Ofertas
- Ordenable por: Ahorro, Comisión, Importe
- Todas las ofertas con comisión > 0
- Columnas: Comercializadora, Oferta, Tarifa, Tipo, Importe, Ahorro, % Ahorro, Comisión

#### Gráfica Matriz Ahorro/Comisión
- Eje X: Ahorro para el cliente (€)
- Eje Y: Comisión para el consultor (€)
- Cada punto representa una oferta

**Interpretación:**
- **Cuadrante superior derecho**: Mejor para ambos (alto ahorro, alta comisión)
- **Cuadrante superior izquierdo**: Alta comisión, bajo ahorro
- **Cuadrante inferior derecho**: Bajo comisión, alto ahorro
- **Cuadrante inferior izquierdo**: Evitar (bajo ahorro, baja comisión)

### 6. Exportar Resultados

#### Exportar a CSV
1. Haz clic en "Exportar CSV"
2. Se descargará un archivo con todas las ofertas
3. Separador: punto y coma (;)

#### Imprimir
1. Haz clic en "Imprimir"
2. Usa la vista de impresión del navegador

### 7. Guardar Comparativa

Las comparativas se guardan automáticamente en la base de datos y puedes:

1. Ver todas las comparativas en la página "Comparativas"
2. Recalcular una comparativa (si cambias precios en el Excel)
3. Eliminar comparativas antiguas

## Casos de Uso

### Caso 1: Comparativa Estándar

**Cliente residencial con tarifa 2.0TD:**

1. Cliente aporta factura actual
2. Cargas el Excel con tarifas actualizadas
3. Opcionalmente, subes la factura para OCR
4. Calculas comisiones
5. Presentas al cliente las 3 mejores ofertas ordenadas por ahorro
6. Seleccionas la que tenga mejor balance ahorro/comisión

### Caso 2: Comparativa Empresarial

**Cliente empresa con tarifa 3.0TD:**

1. Asegúrate que E16 en "datos" sea "3.0TD"
2. Completa potencias en F46:F51
3. Calcula comisiones
4. Filtra por comisión mínima deseada
5. Exporta top 10 ofertas a CSV
6. Envías informe al cliente

### Caso 3: Actualización de Precios

**Las comercializadoras actualizan precios:**

1. Actualizas la hoja TARIFAS2 en tu Excel
2. Vas a "Comparativas"
3. Seleccionas comparativas anteriores
4. Haces clic en "Recalcular"
5. Verificas si siguen siendo las mejores ofertas

## Consejos y Mejores Prácticas

### Mantenimiento del Excel

- **Actualiza precios regularmente**: Las tarifas cambian frecuentemente
- **Verifica comisiones**: Confirma con comercializadoras las comisiones actuales
- **Copia de seguridad**: Guarda versiones del Excel con fecha

### Uso de la Aplicación

- **Guarda comparativas**: Usa nombres descriptivos (ej: "Cliente_ABC_2024-01")
- **Recalcula antes de presentar**: Antes de enviar una oferta a un cliente
- **Verifica la gráfica**: Identifica outliers que puedan indicar errores

### OCR de Facturas

- **Calidad de imagen**: Usa escaneos de alta calidad
- **Formato preferido**: PDF vectorial > PDF escaneado > Foto
- **Verifica extracción**: Siempre revisa los datos extraídos
- **Fallback manual**: Si OCR falla, ingresa datos manualmente en el Excel

## Preguntas Frecuentes

### ¿Por qué algunas ofertas tienen comisión 0?

Posibles razones:
1. No coincide el tipo de tarifa seleccionado
2. No existe comisión definida para esa combinación
3. El consumo/potencia está fuera de los rangos definidos

### ¿Cómo cambio el tipo de tarifa?

1. Abre el Excel
2. Modifica la celda E16 en la hoja "datos"
3. Guarda el Excel
4. Vuelve a cargar el archivo en EASYCOMP

### ¿Puedo usar sin conexión?

La aplicación requiere:
- Backend corriendo (localhost:8000)
- Frontend corriendo (localhost:3000)
- No requiere internet

### ¿Cómo agrego una nueva comercializadora?

1. Agrega filas en la hoja TARIFAS2
2. Agrega comisiones correspondientes en la hoja "comisiones"
3. Asegúrate que las ofertas en "ofertas" incluyan la nueva comercializadora
4. Recarga el Excel en EASYCOMP

## Soporte

Para más información:
- README.md - Documentación general
- INSTALL.md - Guía de instalación
- Código fuente comentado
