import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Alert,
  Button,
  Divider,
} from '@mui/material';
import { Download, Print } from '@mui/icons-material';
import TablaOfertas from '../components/TablaOfertas';
import GraficaAhorroComision from '../components/GraficaAhorroComision';
import { CalcularResponse, Oferta } from '../types';

const InformePage: React.FC = () => {
  const location = useLocation();
  const [resultado, setResultado] = useState<CalcularResponse | null>(null);
  const [selectedOferta, setSelectedOferta] = useState<Oferta | null>(null);

  useEffect(() => {
    if (location.state?.resultado) {
      setResultado(location.state.resultado);
    }
  }, [location]);

  const handleVerDetalle = (oferta: Oferta) => {
    setSelectedOferta(oferta);
    // Aquí podrías navegar a una página de detalle o abrir un modal
    alert(`Ver detalle de: ${oferta.comercializadora} - ${oferta.oferta}`);
  };

  const handleExportar = () => {
    if (!resultado) return;

    // Convertir a CSV
    const headers = [
      'Comercializadora',
      'Oferta',
      'Tarifa',
      'Tipo',
      'Importe',
      'Ahorro',
      '% Ahorro',
      'Comisión',
    ];

    const rows = resultado.informe.ofertas.map((oferta) => [
      oferta.comercializadora,
      oferta.oferta,
      oferta.tarifa,
      oferta.tipo,
      oferta.importe_factura.toFixed(2),
      oferta.ahorro.toFixed(2),
      oferta.porcentaje_ahorro.toFixed(2),
      oferta.comision.toFixed(2),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(';')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `informe_comparativa_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleImprimir = () => {
    window.print();
  };

  if (!resultado) {
    return (
      <Box>
        <Alert severity="info">
          No hay datos para mostrar. Por favor, calcula una comparativa primero desde la página de inicio.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Informe de Comparativa</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExportar}
            sx={{ mr: 1 }}
          >
            Exportar CSV
          </Button>
          <Button variant="outlined" startIcon={<Print />} onClick={handleImprimir}>
            Imprimir
          </Button>
        </Box>
      </Box>

      {/* Resumen */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'primary.light' }}>
            <Typography variant="h3" color="white">
              {resultado.informe.total_ofertas}
            </Typography>
            <Typography variant="body1" color="white">
              Ofertas con Comisión
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'success.light' }}>
            <Typography variant="h3" color="white">
              {resultado.informe.ahorro_maximo.toFixed(2)}€
            </Typography>
            <Typography variant="body1" color="white">
              Ahorro Máximo
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'secondary.light' }}>
            <Typography variant="h3" color="white">
              {resultado.informe.comision_maxima.toFixed(2)}€
            </Typography>
            <Typography variant="body1" color="white">
              Comisión Máxima
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Datos de entrada */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Datos de Entrada
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <Typography variant="body2" color="text.secondary">
              Tipo de Tarifa
            </Typography>
            <Typography variant="body1">
              {resultado.datos_entrada.tipo_tarifa}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="body2" color="text.secondary">
              Consumo de Energía
            </Typography>
            <Typography variant="body1">
              {resultado.datos_entrada.consumo_energia.toFixed(2)} kWh
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="body2" color="text.secondary">
              Potencia Máxima
            </Typography>
            <Typography variant="body1">
              {resultado.datos_entrada.potencia_maxima.toFixed(2)} kW
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      <Divider sx={{ my: 3 }} />

      {/* Tabla de ofertas */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Ofertas Disponibles
        </Typography>
        <TablaOfertas ofertas={resultado.informe.ofertas} onVerDetalle={handleVerDetalle} />
      </Box>

      {/* Gráfica */}
      <Box sx={{ mb: 3 }}>
        <GraficaAhorroComision ofertas={resultado.informe.ofertas} />
      </Box>
    </Box>
  );
};

export default InformePage;
