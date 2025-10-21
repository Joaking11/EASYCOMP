"""
Router para gestión de comparativas de energía
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional, Dict
import json
from datetime import datetime
import pandas as pd

from database import get_db
from models import Comparativa, Oferta
from services.excel_service import ExcelService
from services.commission_service import CommissionService

router = APIRouter()

class ComparativaCreate(BaseModel):
    nombre: str
    archivo_excel_path: str
    notas: Optional[str] = None

class ComparativaCalcular(BaseModel):
    archivo_excel_path: str

@router.post("/crear")
async def crear_comparativa(comparativa: ComparativaCreate, db: Session = Depends(get_db)):
    """
    Crea una nueva comparativa a partir de un archivo Excel
    """
    try:
        # Leer datos del Excel
        excel_service = ExcelService(comparativa.archivo_excel_path)
        data = excel_service.get_all_data()
        excel_service.close()

        datos = data['datos']

        # Crear registro en base de datos
        db_comparativa = Comparativa(
            nombre=comparativa.nombre,
            tipo_tarifa=datos['tipo_tarifa'],
            consumo_energia=datos['consumo_energia'],
            potencia_maxima=datos['potencia_maxima'],
            archivo_excel_path=comparativa.archivo_excel_path,
            resultados_json=json.dumps(data),
            notas=comparativa.notas
        )

        db.add(db_comparativa)
        db.commit()
        db.refresh(db_comparativa)

        return {
            "success": True,
            "message": "Comparativa creada exitosamente",
            "comparativa_id": db_comparativa.id,
            "datos": datos
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error creando comparativa: {str(e)}")

@router.post("/calcular")
async def calcular_comisiones(data: ComparativaCalcular):
    """
    Calcula las comisiones para todas las ofertas (equivalente a AsignarComisiones macro)
    """
    try:
        # Leer Excel
        excel_service = ExcelService(data.archivo_excel_path)
        excel_data = excel_service.get_all_data()
        excel_service.close()

        # Convertir a DataFrames
        df_comisiones = pd.DataFrame(excel_data['comisiones'])
        df_ofertas = pd.DataFrame(excel_data['ofertas'])
        datos = excel_data['datos']

        # Calcular comisiones
        commission_service = CommissionService(df_comisiones, df_ofertas, datos)
        ofertas_con_comision = commission_service.calcular_comisiones()

        # Generar informe
        informe = commission_service.generar_informe(ofertas_con_comision)

        return {
            "success": True,
            "message": "Comisiones calculadas exitosamente",
            "informe": informe,
            "datos_entrada": datos
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculando comisiones: {str(e)}")

@router.get("/listar")
async def listar_comparativas(db: Session = Depends(get_db)):
    """Lista todas las comparativas guardadas"""
    try:
        comparativas = db.query(Comparativa).filter(Comparativa.activo == True).all()

        return {
            "comparativas": [
                {
                    "id": c.id,
                    "nombre": c.nombre,
                    "fecha_creacion": c.fecha_creacion.isoformat() if c.fecha_creacion else None,
                    "tipo_tarifa": c.tipo_tarifa,
                    "consumo_energia": c.consumo_energia,
                    "potencia_maxima": c.potencia_maxima
                }
                for c in comparativas
            ],
            "total": len(comparativas)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listando comparativas: {str(e)}")

@router.get("/{comparativa_id}")
async def obtener_comparativa(comparativa_id: int, db: Session = Depends(get_db)):
    """Obtiene los detalles de una comparativa específica"""
    try:
        comparativa = db.query(Comparativa).filter(Comparativa.id == comparativa_id).first()

        if not comparativa:
            raise HTTPException(status_code=404, detail="Comparativa no encontrada")

        # Parsear JSON de resultados
        resultados = json.loads(comparativa.resultados_json) if comparativa.resultados_json else {}

        return {
            "id": comparativa.id,
            "nombre": comparativa.nombre,
            "fecha_creacion": comparativa.fecha_creacion.isoformat() if comparativa.fecha_creacion else None,
            "tipo_tarifa": comparativa.tipo_tarifa,
            "consumo_energia": comparativa.consumo_energia,
            "potencia_maxima": comparativa.potencia_maxima,
            "resultados": resultados,
            "notas": comparativa.notas
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error obteniendo comparativa: {str(e)}")

@router.delete("/{comparativa_id}")
async def eliminar_comparativa(comparativa_id: int, db: Session = Depends(get_db)):
    """Elimina (marca como inactiva) una comparativa"""
    try:
        comparativa = db.query(Comparativa).filter(Comparativa.id == comparativa_id).first()

        if not comparativa:
            raise HTTPException(status_code=404, detail="Comparativa no encontrada")

        comparativa.activo = False
        db.commit()

        return {
            "success": True,
            "message": "Comparativa eliminada exitosamente"
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error eliminando comparativa: {str(e)}")

@router.post("/recalcular/{comparativa_id}")
async def recalcular_comparativa(comparativa_id: int, db: Session = Depends(get_db)):
    """
    Recalcula una comparativa existente con los mismos datos
    (útil cuando cambian los precios en el Excel)
    """
    try:
        comparativa = db.query(Comparativa).filter(Comparativa.id == comparativa_id).first()

        if not comparativa:
            raise HTTPException(status_code=404, detail="Comparativa no encontrada")

        # Leer Excel actualizado
        excel_service = ExcelService(comparativa.archivo_excel_path)
        excel_data = excel_service.get_all_data()
        excel_service.close()

        # Recalcular comisiones
        df_comisiones = pd.DataFrame(excel_data['comisiones'])
        df_ofertas = pd.DataFrame(excel_data['ofertas'])
        datos = excel_data['datos']

        commission_service = CommissionService(df_comisiones, df_ofertas, datos)
        ofertas_con_comision = commission_service.calcular_comisiones()
        informe = commission_service.generar_informe(ofertas_con_comision)

        # Actualizar base de datos
        comparativa.resultados_json = json.dumps(excel_data)
        comparativa.tipo_tarifa = datos['tipo_tarifa']
        comparativa.consumo_energia = datos['consumo_energia']
        comparativa.potencia_maxima = datos['potencia_maxima']
        comparativa.fecha_actualizacion = datetime.now()

        db.commit()

        return {
            "success": True,
            "message": "Comparativa recalculada exitosamente",
            "informe": informe
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error recalculando comparativa: {str(e)}")
