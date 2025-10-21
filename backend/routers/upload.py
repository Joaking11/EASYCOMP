"""
Router para carga de archivos (Excel y facturas)
"""
from fastapi import APIRouter, File, UploadFile, HTTPException, Depends
from sqlalchemy.orm import Session
import shutil
import os
from datetime import datetime

from database import get_db
from services.excel_service import ExcelService
from services.ocr_service import OCRService

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/excel")
async def upload_excel(file: UploadFile = File(...)):
    """
    Endpoint para cargar archivo Excel con tarifas y comisiones
    """
    # Validar extensión
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Solo se permiten archivos Excel (.xlsx, .xls)")

    try:
        # Guardar archivo
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"excel_{timestamp}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Leer y validar el Excel
        excel_service = ExcelService(file_path)

        try:
            # Intentar leer todas las hojas necesarias
            data = excel_service.get_all_data()
            excel_service.close()

            return {
                "success": True,
                "message": "Archivo Excel cargado exitosamente",
                "file_path": file_path,
                "filename": filename,
                "data_preview": {
                    "num_tarifas": len(data['tarifas']),
                    "num_comisiones": len(data['comisiones']),
                    "num_ofertas": len(data['ofertas']),
                    "datos": data['datos']
                }
            }

        except Exception as e:
            excel_service.close()
            os.remove(file_path)  # Eliminar archivo si hay error
            raise HTTPException(status_code=400, detail=f"Error leyendo Excel: {str(e)}")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error procesando archivo: {str(e)}")

@router.post("/factura")
async def upload_factura(file: UploadFile = File(...)):
    """
    Endpoint para cargar factura (PDF o imagen) y extraer datos con OCR
    """
    # Validar extensión
    allowed_extensions = ('.pdf', '.jpg', '.jpeg', '.png', '.tiff')
    if not file.filename.lower().endswith(allowed_extensions):
        raise HTTPException(
            status_code=400,
            detail=f"Solo se permiten archivos: {', '.join(allowed_extensions)}"
        )

    try:
        # Guardar archivo
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"factura_{timestamp}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Procesar con OCR
        ocr_service = OCRService()

        try:
            datos_extraidos = ocr_service.extraer_datos_factura(file_path)

            # Validar datos
            if not ocr_service.validar_datos(datos_extraidos):
                return {
                    "success": False,
                    "message": "No se pudieron extraer suficientes datos de la factura",
                    "datos": datos_extraidos,
                    "file_path": file_path
                }

            return {
                "success": True,
                "message": "Datos extraídos exitosamente de la factura",
                "file_path": file_path,
                "filename": filename,
                "datos": datos_extraidos
            }

        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error procesando factura: {str(e)}")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@router.get("/files")
async def list_uploaded_files():
    """Lista todos los archivos cargados"""
    try:
        files = os.listdir(UPLOAD_DIR)
        excel_files = [f for f in files if f.startswith('excel_')]
        factura_files = [f for f in files if f.startswith('factura_')]

        return {
            "excel_files": excel_files,
            "factura_files": factura_files,
            "total": len(files)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listando archivos: {str(e)}")
