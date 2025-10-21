/**
 * Tipos TypeScript para EASYCOMP
 */

export interface DatosEnergia {
  tipo_tarifa: string;
  consumo_energia: number;
  potencia_maxima: number;
}

export interface Oferta {
  comercializadora: string;
  oferta: string;
  tarifa: string;
  tipo: string;
  importe_factura: number;
  ahorro: number;
  porcentaje_ahorro: number;
  comision: number;
}

export interface Informe {
  ofertas: Oferta[];
  total_ofertas: number;
  ahorro_maximo: number;
  comision_maxima: number;
}

export interface Comparativa {
  id: number;
  nombre: string;
  fecha_creacion: string;
  tipo_tarifa: string;
  consumo_energia: number;
  potencia_maxima: number;
  resultados?: any;
  notas?: string;
}

export interface DatosFactura {
  cups?: string;
  titular?: string;
  direccion?: string;
  fecha_factura?: string;
  periodo_desde?: string;
  periodo_hasta?: string;
  consumo_p1: number;
  consumo_p2: number;
  consumo_p3: number;
  consumo_p4: number;
  consumo_p5: number;
  consumo_p6: number;
  consumo_total: number;
  potencia_p1: number;
  potencia_p2: number;
  potencia_p3: number;
  potencia_p4: number;
  potencia_p5: number;
  potencia_p6: number;
  importe_energia: number;
  importe_potencia: number;
  importe_total: number;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  file_path?: string;
  filename?: string;
  data_preview?: any;
  datos?: DatosFactura;
}

export interface CalcularResponse {
  success: boolean;
  message: string;
  informe: Informe;
  datos_entrada: DatosEnergia;
}
