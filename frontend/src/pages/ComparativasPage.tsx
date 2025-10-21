import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
} from '@mui/material';
import { Delete, Refresh, Visibility } from '@mui/icons-material';
import { format } from 'date-fns';
import {
  listarComparativas,
  eliminarComparativa,
  recalcularComparativa,
} from '../services/api';
import { Comparativa } from '../types';

const ComparativasPage: React.FC = () => {
  const [comparativas, setComparativas] = useState<Comparativa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarComparativas = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await listarComparativas();
      setComparativas(response.comparativas);
    } catch (err: any) {
      setError(err.message || 'Error cargando comparativas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarComparativas();
  }, []);

  const handleEliminar = async (id: number) => {
    if (!window.confirm('¿Estás seguro de eliminar esta comparativa?')) {
      return;
    }

    try {
      await eliminarComparativa(id);
      await cargarComparativas();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleRecalcular = async (id: number) => {
    try {
      await recalcularComparativa(id);
      alert('Comparativa recalculada exitosamente');
      await cargarComparativas();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  if (loading) {
    return <Typography>Cargando...</Typography>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Comparativas Guardadas</Typography>
        <Button variant="outlined" onClick={cargarComparativas}>
          Actualizar
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {comparativas.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No hay comparativas guardadas
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Crea una nueva comparativa desde la página de inicio
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Fecha Creación</TableCell>
                <TableCell>Tipo Tarifa</TableCell>
                <TableCell align="right">Consumo (kWh)</TableCell>
                <TableCell align="right">Potencia Máx (kW)</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {comparativas.map((comp) => (
                <TableRow key={comp.id}>
                  <TableCell>{comp.id}</TableCell>
                  <TableCell>{comp.nombre}</TableCell>
                  <TableCell>
                    {comp.fecha_creacion
                      ? format(new Date(comp.fecha_creacion), 'dd/MM/yyyy HH:mm')
                      : 'N/A'}
                  </TableCell>
                  <TableCell>{comp.tipo_tarifa}</TableCell>
                  <TableCell align="right">
                    {comp.consumo_energia.toFixed(2)}
                  </TableCell>
                  <TableCell align="right">
                    {comp.potencia_maxima.toFixed(2)}
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Recalcular">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleRecalcular(comp.id)}
                      >
                        <Refresh />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleEliminar(comp.id)}
                      >
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default ComparativasPage;
