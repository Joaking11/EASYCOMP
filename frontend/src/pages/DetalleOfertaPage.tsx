import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Divider,
  Chip,
} from '@mui/material';
import { ArrowBack, Print } from '@mui/icons-material';

const DetalleOfertaPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // TODO: Cargar datos de la oferta específica
  // Por ahora mostramos un placeholder

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)}>
          Volver
        </Button>
        <Button variant="outlined" startIcon={<Print />}>
          Imprimir
        </Button>
      </Box>

      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Detalle de Oferta
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          ID: {id}
        </Typography>

        <Divider sx={{ my: 3 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Información de la Comercializadora
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Comercializadora
              </Typography>
              <Typography variant="body1">Ejemplo S.A.</Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Producto/Oferta
              </Typography>
              <Typography variant="body1">Plan Estándar 2.0TD</Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Tipo de Tarifa
              </Typography>
              <Chip label="2.0TD" color="primary" size="small" />
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Cálculos Económicos
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Importe de Factura
              </Typography>
              <Typography variant="h5">150.00€</Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Ahorro
              </Typography>
              <Typography variant="h5" color="success.main">
                +25.50€
              </Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Comisión
              </Typography>
              <Typography variant="h5" color="secondary.main">
                12.00€
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography variant="body2" color="text.secondary" align="center">
          Esta es una vista de detalle en desarrollo. Aquí se mostrarán todos los detalles
          de la oferta seleccionada.
        </Typography>
      </Paper>
    </Box>
  );
};

export default DetalleOfertaPage;
