"""
Modelos de base de datos para EASYCOMP
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean
from sqlalchemy.sql import func
from database import Base

class Comparativa(Base):
    """Modelo para almacenar comparativas de energía"""
    __tablename__ = "comparativas"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    fecha_actualizacion = Column(DateTime(timezone=True), onupdate=func.now())

    # Datos de entrada
    tipo_tarifa = Column(String)  # De datos!E16
    consumo_energia = Column(Float)  # De datos!E20
    potencia_maxima = Column(Float)  # max(datos!F46:F51)

    # Archivo Excel original
    archivo_excel_path = Column(String)

    # Resultados en JSON
    resultados_json = Column(Text)  # JSON con todas las ofertas calculadas

    # Metadatos
    activo = Column(Boolean, default=True)
    notas = Column(Text)

class Oferta(Base):
    """Modelo para ofertas individuales calculadas"""
    __tablename__ = "ofertas"

    id = Column(Integer, primary_key=True, index=True)
    comparativa_id = Column(Integer, nullable=False)

    # Columnas del Excel (ofertas)
    comercializadora = Column(String)  # Columna A
    oferta = Column(String)  # Columna B
    tarifa = Column(String)  # Columna D
    tipo = Column(String)  # Columna F

    # Resultados calculados
    importe_factura = Column(Float)  # Columna AC (calculado)
    ahorro = Column(Float)  # Columna AG
    porcentaje_ahorro = Column(Float)  # Columna AH
    comision = Column(Float)  # Columna AF (calculado por nuestra lógica)

    # Para cálculo de comisión
    rango_tipo = Column(String)  # P o E (potencia o energía)

    fecha_calculo = Column(DateTime(timezone=True), server_default=func.now())

class DatosFactura(Base):
    """Modelo para datos extraídos de facturas (OCR)"""
    __tablename__ = "datos_facturas"

    id = Column(Integer, primary_key=True, index=True)
    comparativa_id = Column(Integer)

    # Datos extraídos
    cups = Column(String)
    titular = Column(String)
    direccion = Column(String)
    fecha_factura = Column(String)
    periodo_desde = Column(String)
    periodo_hasta = Column(String)

    # Consumos
    consumo_p1 = Column(Float)
    consumo_p2 = Column(Float)
    consumo_p3 = Column(Float)
    consumo_p4 = Column(Float)
    consumo_p5 = Column(Float)
    consumo_p6 = Column(Float)
    consumo_total = Column(Float)

    # Potencias
    potencia_p1 = Column(Float)
    potencia_p2 = Column(Float)
    potencia_p3 = Column(Float)
    potencia_p4 = Column(Float)
    potencia_p5 = Column(Float)
    potencia_p6 = Column(Float)

    # Importes
    importe_energia = Column(Float)
    importe_potencia = Column(Float)
    importe_total = Column(Float)

    # Archivo original
    archivo_path = Column(String)
    metodo_extraccion = Column(String)  # 'ocr', 'manual', 'ia'

    fecha_extraccion = Column(DateTime(timezone=True), server_default=func.now())
