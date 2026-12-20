export interface Activo {
  simbolo: string;
  nombre: string;
  precio: string;
  cambio: string;
  up: boolean;
  proveedor?: string;
  estado?: string;
  rangoDia?: { min: string; max: string };
}

export interface Cartera {
  id?: number;
  nombre: string;
  valor: string;
  rentabilidad: string;
  objetivo?: string;
  objetivoPct?: number;
  objetivoTexto?: string;
}

export interface Posicion {
  activo: string;
  cantidad: string;
  precioMedio: string;
  precioUltimo: string;
  valor: string;
  pnl: string;
  up: boolean;
}

export interface Movimiento {
  fecha: string;
  activo: string;
  tipo: string;
  cantidad: string;
  precio: string;
  valor: string;
  estado: string;
  color: string;
}

export interface Alerta {
  simbolo: string;
  condicion: string;
  umbral: string;
  estado: string;
  notificacion: string;
  disparo: string;
  color: string;
}

export interface Reporte {
  nombre: string;
  formato: string;
  fecha: string;
  tamaño: string;
  estado: string;
  color?: string;
}

export interface Publicacion {
  simbolo?: string;
  contenido?: string;
  canal: string;
  fecha: string;
  estado: string;
  color: string;
  formato?: string;
}

export interface Cliente {
  nombre: string;
  correo?: string;
  documento?: string;
  perfil?: string;
  kyc?: string;
  estado: string;
  contacto?: string;
  color?: string;
  badge?: string;
}

export interface LogAuditoria {
  hora: string;
  actor: string;
  accion: string;
  tabla: string;
}

export interface Integracion {
  nombre: string;
  tipo: string;
  estado: string;
  última?: string;
  color: string;
}

export interface Lead {
  nombre: string;
  empresa: string;
  estado: string;
  valor: string;
  fecha: string;
  gestor: string;
}

export declare const ACTIVOS: Activo[];
export declare const CARTERAS: Cartera[];
export declare const POSICIONES: Posicion[];
export declare const MOVIMIENTOS: Movimiento[];
export declare const ALERTAS: Alerta[];
export declare const REPORTES: Reporte[];
export declare const PUBLICACIONES: Publicacion[];
export declare const CLIENTES: Cliente[];
export declare const AUDITORIA: LogAuditoria[];
export declare const INTEGRACIONES: Integracion[];
export declare const REPORTES_LISTA: Reporte[];
export declare const LEADS: Lead[];
export declare const PUBLICACIONES_META: Publicacion[];
