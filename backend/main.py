"""
EASYCOMP - Comparador de Tarifas de Energía
FastAPI Backend Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from database import engine, Base
from routers import comparativas, upload

# Crear tablas de base de datos
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="EASYCOMP API",
    description="API para comparación de tarifas de energía y cálculo de comisiones",
    version="1.0.0"
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Crear directorio de uploads si no existe
os.makedirs("uploads", exist_ok=True)

# Incluir routers
app.include_router(upload.router, prefix="/api/upload", tags=["Upload"])
app.include_router(comparativas.router, prefix="/api/comparativas", tags=["Comparativas"])

@app.get("/")
async def root():
    return {
        "message": "EASYCOMP API - Comparador de Tarifas de Energía",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
