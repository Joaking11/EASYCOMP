"""
Servicio para calcular comisiones según la lógica especificada
"""
import pandas as pd
from typing import Dict, List, Optional

class CommissionService:
    """
    Servicio para asignar comisiones a ofertas basándose en:
    - Comercializadora (columna A)
    - Oferta/Producto (columna B)
    - Tarifa (columna D)
    - Tipo (columna F)
    - Rango (columna G): P (potencia) o E (energía)
    - Intervalos de potencia (columnas H-I) o energía según corresponda
    """

    def __init__(self, df_comisiones: pd.DataFrame, df_ofertas: pd.DataFrame, datos: Dict):
        self.df_comisiones = df_comisiones
        self.df_ofertas = df_ofertas
        self.datos = datos

        # Valores clave de la hoja datos
        self.tipo_tarifa_seleccionado = datos.get('tipo_tarifa')
        self.consumo_energia = datos.get('consumo_energia', 0)
        self.potencia_maxima = datos.get('potencia_maxima', 0)

    def calcular_comisiones(self) -> pd.DataFrame:
        """
        Calcula y asigna comisiones a cada oferta
        Returns:
            DataFrame de ofertas con columna de comisión añadida
        """
        ofertas_con_comision = self.df_ofertas.copy()
        comisiones_calculadas = []

        for idx, oferta in ofertas_con_comision.iterrows():
            # Solo procesar ofertas del tipo de tarifa seleccionado
            if oferta.get('F') != self.tipo_tarifa_seleccionado:  # Columna F = Tipo
                comisiones_calculadas.append(0)
                continue

            comision = self._buscar_comision(oferta)
            comisiones_calculadas.append(comision)

        # Agregar columna de comisión (equivalente a AF en Excel)
        ofertas_con_comision['comision'] = comisiones_calculadas

        return ofertas_con_comision

    def _buscar_comision(self, oferta: pd.Series) -> float:
        """
        Busca la comisión correspondiente para una oferta específica
        """
        # Extraer valores de la oferta
        comercializadora = oferta.get('A')  # Columna A
        producto = oferta.get('B')  # Columna B
        tarifa = oferta.get('D')  # Columna D
        tipo = oferta.get('F')  # Columna F
        rango_tipo = oferta.get('G')  # Columna G: 'P' o 'E'

        # Filtrar comisiones que coincidan con los criterios básicos
        filtro = (
            (self.df_comisiones['A'] == comercializadora) &
            (self.df_comisiones['B'] == producto) &
            (self.df_comisiones['D'] == tarifa) &
            (self.df_comisiones['F'] == tipo) &
            (self.df_comisiones['G'] == rango_tipo)
        )

        comisiones_filtradas = self.df_comisiones[filtro]

        if comisiones_filtradas.empty:
            return 0.0

        # Buscar en el rango apropiado según sea P (potencia) o E (energía)
        if rango_tipo == 'P':
            valor_a_comparar = self.potencia_maxima
        elif rango_tipo == 'E':
            valor_a_comparar = self.consumo_energia
        else:
            return 0.0

        # Buscar la comisión donde el valor esté en el intervalo correcto
        for idx, comision_row in comisiones_filtradas.iterrows():
            rango_min = comision_row.get('H', 0)  # Columna H: mayor que
            rango_max = comision_row.get('I', float('inf'))  # Columna I: menor o igual

            # Convertir a float si es necesario
            try:
                rango_min = float(rango_min) if rango_min is not None else 0
                rango_max = float(rango_max) if rango_max is not None else float('inf')
            except (ValueError, TypeError):
                continue

            # Verificar si el valor está en el intervalo: rango_min < valor <= rango_max
            if rango_min < valor_a_comparar <= rango_max:
                # Retornar el valor de la columna M (comisión)
                comision_valor = comision_row.get('M', 0)
                try:
                    return float(comision_valor) if comision_valor is not None else 0.0
                except (ValueError, TypeError):
                    return 0.0

        return 0.0

    def generar_informe(self, ofertas_con_comision: pd.DataFrame) -> Dict:
        """
        Genera el informe con ofertas que tienen comisión > 0
        Columnas a incluir: A, B, D, F, AE, AG, AH, AF (comision)
        Ordenado por AG (ahorro) descendente
        """
        # Filtrar ofertas con comisión > 0
        ofertas_filtradas = ofertas_con_comision[ofertas_con_comision['comision'] > 0].copy()

        # Seleccionar columnas relevantes
        columnas_informe = ['A', 'B', 'D', 'F', 'AE', 'AG', 'AH', 'comision']

        # Verificar qué columnas existen en el DataFrame
        columnas_disponibles = [col for col in columnas_informe if col in ofertas_filtradas.columns]

        ofertas_informe = ofertas_filtradas[columnas_disponibles].copy()

        # Renombrar columnas para mejor legibilidad
        nombres_columnas = {
            'A': 'comercializadora',
            'B': 'oferta',
            'D': 'tarifa',
            'F': 'tipo',
            'AE': 'importe_factura',
            'AG': 'ahorro',
            'AH': 'porcentaje_ahorro',
            'comision': 'comision'
        }

        ofertas_informe = ofertas_informe.rename(columns=nombres_columnas)

        # Ordenar por ahorro (descendente)
        if 'ahorro' in ofertas_informe.columns:
            ofertas_informe = ofertas_informe.sort_values('ahorro', ascending=False)

        # Convertir a diccionario para JSON
        return {
            'ofertas': ofertas_informe.to_dict('records'),
            'total_ofertas': len(ofertas_informe),
            'ahorro_maximo': float(ofertas_informe['ahorro'].max()) if 'ahorro' in ofertas_informe.columns and len(ofertas_informe) > 0 else 0,
            'comision_maxima': float(ofertas_informe['comision'].max()) if len(ofertas_informe) > 0 else 0
        }
