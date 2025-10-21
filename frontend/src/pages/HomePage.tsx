import React, { useState } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Alert,
  Divider,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../components/FileUpload';
import { uploadExcel, uploadFactura, calcularComisiones } from '../services/api';
import { UploadResponse, CalcularResponse } from '../types';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [excelData, setExcelData] = useState<UploadResponse | null>(null);
  const [facturaData, setFacturaData] = useState<UploadResponse | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [resultado, setResultado] = useState<CalcularResponse | null>(null);

  const handleExcelUpload = async (file: File) => {
    const response = await uploadExcel(file);
    setExcelData(response);
  };

  const handleFacturaUpload = async (file: File) => {
    const response = await uploadFactura(file);
    setFacturaData(response);
  };

  const handleCalcular = async () => {
    if (!excelData?.file_path) {
      alert('Por favor, carga primero un archivo Excel');
      return;
    }

    setCalculating(true);
    try {
      const response = await calcularComisiones(excelData.file_path);
      setResultado(response);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setCalculating(false);
    }
  };

  const handleVerInforme = () => {
    if (resultado) {
      navigate('/informe', { state: { resultado } });
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Bienvenido a EASYCOMP
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Sistema de comparación de tarifas de energía para consultores energéticos
      </Typography>

      <Divider sx={{ my: 3 }} />

      <Grid container spacing={3}>
        {/* Sección 1: Cargar Excel */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              1. Cargar Archivo Excel
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Sube tu archivo Excel con las hojas: TARIFAS2, comisiones, ofertas y datos
            </Typography>
            <FileUpload
              onUpload={handleExcelUpload}
              accept=".xlsx,.xls"
              title="Cargar Excel"
              subtitle="Archivos .xlsx o .xls"
            />
            {excelData && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Excel cargado: {excelData.data_preview?.num_ofertas} ofertas,{' '}
                {excelData.data_preview?.num_tarifas} tarifas,{' '}
                {excelData.data_preview?.num_comisiones} comisiones
              </Alert>
            )}
          </Paper>
        </Grid>

        {/* Sección 2: Cargar Factura (Opcional) */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              2. Cargar Factura (Opcional)
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Sube una factura de energía en PDF o imagen para extraer datos automáticamente
            </Typography>
            <FileUpload
              onUpload={handleFacturaUpload}
              accept=".pdf,.jpg,.jpeg,.png"
              title="Cargar Factura"
              subtitle="PDF o imagen"
            />
            {facturaData && facturaData.success && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Factura procesada: CUPS {facturaData.datos?.cups || 'N/A'}
                <br />
                Consumo total: {facturaData.datos?.consumo_total.toFixed(2)} kWh
              </Alert>
            )}
            {facturaData && !facturaData.success && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                {facturaData.message}
              </Alert>
            )}
          </Paper>
        </Grid>

        {/* Sección 3: Calcular */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>
              3. Calcular Comisiones
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Ejecuta el cálculo de comisiones para todas las ofertas
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={handleCalcular}
              disabled={!excelData || calculating}
              sx={{ minWidth: 200 }}
            >
              {calculating ? 'Calculando...' : 'Calcular Comisiones'}
            </Button>
          </Paper>
        </Grid>

        {/* Sección 4: Resultados */}
        {resultado && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Resultados del Cálculo
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={3}>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'primary.light', borderRadius: 2 }}>
                    <Typography variant="h4" color="white">
                      {resultado.informe.total_ofertas}
                    </Typography>
                    <Typography variant="body2" color="white">
                      Ofertas con comisión
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'success.light', borderRadius: 2 }}>
                    <Typography variant="h4" color="white">
                      {resultado.informe.ahorro_maximo.toFixed(2)}€
                    </Typography>
                    <Typography variant="body2" color="white">
                      Ahorro máximo
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'secondary.light', borderRadius: 2 }}>
                    <Typography variant="h4" color="white">
                      {resultado.informe.comision_maxima.toFixed(2)}€
                    </Typography>
                    <Typography variant="body2" color="white">
                      Comisión máxima
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      onClick={handleVerInforme}
                      sx={{ height: '100%' }}
                    >
                      Ver Informe Completo
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default HomePage;
