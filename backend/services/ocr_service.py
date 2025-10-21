"""
Servicio para extracción de datos de facturas mediante OCR/IA
"""
import re
from typing import Dict, Optional
import pytesseract
from PIL import Image
from pdf2image import convert_from_path
import os

class OCRService:
    """Servicio para extraer datos de facturas de energía"""

    def __init__(self):
        pass

    def extraer_datos_factura(self, file_path: str) -> Dict:
        """
        Extrae datos de una factura (PDF o imagen)
        Returns:
            Dict con los datos extraídos
        """
        extension = os.path.splitext(file_path)[1].lower()

        if extension == '.pdf':
            return self._procesar_pdf(file_path)
        elif extension in ['.jpg', '.jpeg', '.png', '.tiff']:
            return self._procesar_imagen(file_path)
        else:
            raise ValueError(f"Formato de archivo no soportado: {extension}")

    def _procesar_pdf(self, pdf_path: str) -> Dict:
        """Convierte PDF a imágenes y extrae texto"""
        try:
            # Convertir primera página del PDF a imagen
            images = convert_from_path(pdf_path, first_page=1, last_page=1)

            if not images:
                raise Exception("No se pudo convertir el PDF a imagen")

            # Procesar la primera página
            return self._procesar_imagen_pil(images[0])

        except Exception as e:
            raise Exception(f"Error procesando PDF: {str(e)}")

    def _procesar_imagen(self, image_path: str) -> Dict:
        """Procesa una imagen y extrae texto"""
        try:
            image = Image.open(image_path)
            return self._procesar_imagen_pil(image)
        except Exception as e:
            raise Exception(f"Error procesando imagen: {str(e)}")

    def _procesar_imagen_pil(self, image: Image) -> Dict:
        """Extrae texto de una imagen PIL y parsea datos"""
        try:
            # Extraer texto con OCR
            texto = pytesseract.image_to_string(image, lang='spa')

            # Parsear datos relevantes
            datos = self._parsear_datos(texto)

            return datos

        except Exception as e:
            raise Exception(f"Error en OCR: {str(e)}")

    def _parsear_datos(self, texto: str) -> Dict:
        """
        Parsea el texto extraído y busca patrones de factura de energía
        """
        datos = {
            'cups': None,
            'titular': None,
            'direccion': None,
            'fecha_factura': None,
            'periodo_desde': None,
            'periodo_hasta': None,
            'consumo_p1': 0,
            'consumo_p2': 0,
            'consumo_p3': 0,
            'consumo_p4': 0,
            'consumo_p5': 0,
            'consumo_p6': 0,
            'consumo_total': 0,
            'potencia_p1': 0,
            'potencia_p2': 0,
            'potencia_p3': 0,
            'potencia_p4': 0,
            'potencia_p5': 0,
            'potencia_p6': 0,
            'importe_energia': 0,
            'importe_potencia': 0,
            'importe_total': 0,
            'texto_completo': texto
        }

        # Extraer CUPS (código único punto suministro)
        # Formato típico: ES0000000000000000XX
        cups_match = re.search(r'(ES\d{16}[A-Z]{2})', texto)
        if cups_match:
            datos['cups'] = cups_match.group(1)

        # Extraer fechas (formato DD/MM/YYYY o DD-MM-YYYY)
        fechas = re.findall(r'\d{2}[/-]\d{2}[/-]\d{4}', texto)
        if fechas:
            datos['fecha_factura'] = fechas[0] if len(fechas) > 0 else None
            datos['periodo_desde'] = fechas[1] if len(fechas) > 1 else None
            datos['periodo_hasta'] = fechas[2] if len(fechas) > 2 else None

        # Extraer consumos (buscar patrones como "Consumo P1: XXX kWh")
        consumos = re.findall(r'(?:Consumo|Energía)\s*P?(\d)\s*[:\s]*(\d+(?:[.,]\d+)?)\s*kWh', texto, re.IGNORECASE)
        for periodo, valor in consumos:
            try:
                valor_float = float(valor.replace(',', '.'))
                datos[f'consumo_p{periodo}'] = valor_float
            except ValueError:
                pass

        # Extraer potencias (buscar patrones como "Potencia P1: XX kW")
        potencias = re.findall(r'Potencia\s*P?(\d)\s*[:\s]*(\d+(?:[.,]\d+)?)\s*kW', texto, re.IGNORECASE)
        for periodo, valor in potencias:
            try:
                valor_float = float(valor.replace(',', '.'))
                datos[f'potencia_p{periodo}'] = valor_float
            except ValueError:
                pass

        # Extraer importe total (buscar patrones como "Total: XXX,XX €")
        importe_total = re.search(r'(?:Total|Importe total)\s*[:\s]*(\d+(?:[.,]\d+)?)\s*€?', texto, re.IGNORECASE)
        if importe_total:
            try:
                datos['importe_total'] = float(importe_total.group(1).replace(',', '.'))
            except ValueError:
                pass

        # Calcular consumo total
        datos['consumo_total'] = sum([
            datos['consumo_p1'], datos['consumo_p2'], datos['consumo_p3'],
            datos['consumo_p4'], datos['consumo_p5'], datos['consumo_p6']
        ])

        return datos

    def validar_datos(self, datos: Dict) -> bool:
        """
        Valida que los datos extraídos sean suficientes para hacer una comparativa
        """
        # Al menos debe tener CUPS o consumo total
        return (
            datos.get('cups') is not None or
            datos.get('consumo_total', 0) > 0
        )
