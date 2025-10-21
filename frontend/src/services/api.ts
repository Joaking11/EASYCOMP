/**
 * Servicio API para comunicación con el backend
 */
import axios from 'axios';
import {
  UploadResponse,
  CalcularResponse,
  Comparativa,
  DatosEnergia,
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Upload endpoints
export const uploadExcel = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<UploadResponse>('/upload/excel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const uploadFactura = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<UploadResponse>('/upload/factura', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const listUploadedFiles = async () => {
  const response = await api.get('/upload/files');
  return response.data;
};

// Comparativas endpoints
export const crearComparativa = async (data: {
  nombre: string;
  archivo_excel_path: string;
  notas?: string;
}) => {
  const response = await api.post('/comparativas/crear', data);
  return response.data;
};

export const calcularComisiones = async (
  archivo_excel_path: string
): Promise<CalcularResponse> => {
  const response = await api.post<CalcularResponse>('/comparativas/calcular', {
    archivo_excel_path,
  });
  return response.data;
};

export const listarComparativas = async (): Promise<{
  comparativas: Comparativa[];
  total: number;
}> => {
  const response = await api.get('/comparativas/listar');
  return response.data;
};

export const obtenerComparativa = async (id: number): Promise<Comparativa> => {
  const response = await api.get(`/comparativas/${id}`);
  return response.data;
};

export const eliminarComparativa = async (id: number) => {
  const response = await api.delete(`/comparativas/${id}`);
  return response.data;
};

export const recalcularComparativa = async (id: number) => {
  const response = await api.post(`/comparativas/recalcular/${id}`);
  return response.data;
};

export default api;
