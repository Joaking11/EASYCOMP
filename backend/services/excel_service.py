"""
Servicio para procesamiento de archivos Excel
"""
import pandas as pd
from typing import Dict, List, Optional
import openpyxl
from openpyxl import load_workbook

class ExcelService:
    """Servicio para leer y procesar archivos Excel con datos de energía"""

    def __init__(self, file_path: str):
        self.file_path = file_path
        self.workbook = load_workbook(file_path, data_only=True)

    def get_tarifas(self) -> pd.DataFrame:
        """Lee la hoja TARIFAS2"""
        try:
            df = pd.read_excel(self.file_path, sheet_name='TARIFAS2')
            return df
        except Exception as e:
            raise Exception(f"Error leyendo hoja TARIFAS2: {str(e)}")

    def get_comisiones(self) -> pd.DataFrame:
        """Lee la hoja comisiones"""
        try:
            df = pd.read_excel(self.file_path, sheet_name='comisiones')
            return df
        except Exception as e:
            raise Exception(f"Error leyendo hoja comisiones: {str(e)}")

    def get_ofertas(self) -> pd.DataFrame:
        """Lee la hoja ofertas"""
        try:
            df = pd.read_excel(self.file_path, sheet_name='ofertas')
            return df
        except Exception as e:
            raise Exception(f"Error leyendo hoja ofertas: {str(e)}")

    def get_datos(self) -> Dict:
        """
        Lee los datos clave de la hoja 'datos'
        Returns:
            Dict con tipo_tarifa, consumo_energia, potencia_maxima
        """
        try:
            ws = self.workbook['datos']

            # Tipo de tarifa (E16)
            tipo_tarifa = ws['E16'].value

            # Consumo de energía (E20)
            consumo_energia = ws['E20'].value

            # Potencia máxima (max del rango F46:F51)
            potencias = []
            for row in range(46, 52):  # 46 a 51 inclusive
                cell_value = ws[f'F{row}'].value
                if cell_value is not None:
                    try:
                        potencias.append(float(cell_value))
                    except (ValueError, TypeError):
                        pass

            potencia_maxima = max(potencias) if potencias else 0

            return {
                'tipo_tarifa': tipo_tarifa,
                'consumo_energia': float(consumo_energia) if consumo_energia else 0,
                'potencia_maxima': potencia_maxima
            }
        except Exception as e:
            raise Exception(f"Error leyendo hoja datos: {str(e)}")

    def get_all_data(self) -> Dict:
        """
        Obtiene todos los datos del Excel en un solo diccionario
        """
        return {
            'tarifas': self.get_tarifas().to_dict('records'),
            'comisiones': self.get_comisiones().to_dict('records'),
            'ofertas': self.get_ofertas().to_dict('records'),
            'datos': self.get_datos()
        }

    def close(self):
        """Cierra el workbook"""
        self.workbook.close()
