export interface Producto {
  idProducto?: number;
  nombre: string;
  descripcion?: string;
  codigoBarrasSku: string;
  unidadMedida: string;
  precioUnitario: number;
  estado: boolean;
  idCategoria: number;
  fechaCreacion?: string;
  fechaActualizacion?: string;
  fechaEliminacion?: string;
  fechaRestauracion?: string;
}