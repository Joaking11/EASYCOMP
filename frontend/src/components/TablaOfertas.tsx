import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Paper,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Visibility } from '@mui/icons-material';
import { Oferta } from '../types';

interface TablaOfertasProps {
  ofertas: Oferta[];
  onVerDetalle?: (oferta: Oferta) => void;
}

type OrderBy = 'ahorro' | 'comision' | 'importe_factura';
type Order = 'asc' | 'desc';

const TablaOfertas: React.FC<TablaOfertasProps> = ({ ofertas, onVerDetalle }) => {
  const [order, setOrder] = useState<Order>('desc');
  const [orderBy, setOrderBy] = useState<OrderBy>('ahorro');

  const handleRequestSort = (property: OrderBy) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedOfertas = [...ofertas].sort((a, b) => {
    const aValue = a[orderBy];
    const bValue = b[orderBy];

    if (order === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Comercializadora</TableCell>
            <TableCell>Oferta</TableCell>
            <TableCell>Tarifa</TableCell>
            <TableCell>Tipo</TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={orderBy === 'importe_factura'}
                direction={orderBy === 'importe_factura' ? order : 'asc'}
                onClick={() => handleRequestSort('importe_factura')}
              >
                Importe
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={orderBy === 'ahorro'}
                direction={orderBy === 'ahorro' ? order : 'asc'}
                onClick={() => handleRequestSort('ahorro')}
              >
                Ahorro
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">% Ahorro</TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={orderBy === 'comision'}
                direction={orderBy === 'comision' ? order : 'asc'}
                onClick={() => handleRequestSort('comision')}
              >
                Comisión
              </TableSortLabel>
            </TableCell>
            {onVerDetalle && <TableCell align="center">Acción</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedOfertas.map((oferta, index) => (
            <TableRow
              key={index}
              sx={{
                '&:nth-of-type(odd)': { backgroundColor: 'action.hover' },
                '&:hover': { backgroundColor: 'action.selected' },
              }}
            >
              <TableCell>{oferta.comercializadora}</TableCell>
              <TableCell>{oferta.oferta}</TableCell>
              <TableCell>{oferta.tarifa}</TableCell>
              <TableCell>
                <Chip label={oferta.tipo} size="small" color="primary" />
              </TableCell>
              <TableCell align="right">
                {formatCurrency(oferta.importe_factura)}
              </TableCell>
              <TableCell align="right">
                <strong style={{ color: oferta.ahorro > 0 ? 'green' : 'red' }}>
                  {formatCurrency(oferta.ahorro)}
                </strong>
              </TableCell>
              <TableCell align="right">
                {formatPercentage(oferta.porcentaje_ahorro)}
              </TableCell>
              <TableCell align="right">
                <strong>{formatCurrency(oferta.comision)}</strong>
              </TableCell>
              {onVerDetalle && (
                <TableCell align="center">
                  <Tooltip title="Ver detalle">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => onVerDetalle(oferta)}
                    >
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TablaOfertas;
