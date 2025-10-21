import React from 'react';
import { Scatter } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { Paper, Typography, Box } from '@mui/material';
import { Oferta } from '../types';

ChartJS.register(LinearScale, PointElement, LineElement, Tooltip, Legend);

interface GraficaAhorroComisionProps {
  ofertas: Oferta[];
}

const GraficaAhorroComision: React.FC<GraficaAhorroComisionProps> = ({ ofertas }) => {
  const data = {
    datasets: [
      {
        label: 'Ofertas',
        data: ofertas.map((oferta) => ({
          x: oferta.ahorro,
          y: oferta.comision,
          label: `${oferta.comercializadora} - ${oferta.oferta}`,
        })),
        backgroundColor: 'rgba(25, 118, 210, 0.6)',
        borderColor: 'rgba(25, 118, 210, 1)',
        borderWidth: 1,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };

  const options: ChartOptions<'scatter'> = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            const label = context.raw.label || '';
            const ahorro = context.parsed.x.toFixed(2);
            const comision = context.parsed.y.toFixed(2);
            return `${label}: Ahorro ${ahorro}€, Comisión ${comision}€`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Ahorro (€)',
        },
        grid: {
          display: true,
        },
      },
      y: {
        title: {
          display: true,
          text: 'Comisión (€)',
        },
        grid: {
          display: true,
        },
      },
    },
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Matriz Ahorro / Comisión
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Visualización de ofertas según ahorro para el cliente y comisión obtenida
      </Typography>
      <Box sx={{ mt: 3, height: 400 }}>
        <Scatter data={data} options={options} />
      </Box>
    </Paper>
  );
};

export default GraficaAhorroComision;
