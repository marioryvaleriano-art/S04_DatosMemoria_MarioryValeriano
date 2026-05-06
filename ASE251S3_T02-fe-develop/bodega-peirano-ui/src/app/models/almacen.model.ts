/** Mapeo exacto con el backend Spring Boot - tabla warehouse */
export interface Almacen {
  idWarehouse?: number;       // id_warehouse (Integer)
  name: string;               // name
  location: string;           // location
  capacity: number;           // capacity (Double → m²)
  rackCount: number;          // rack_count
  isRefrigerated: boolean;    // is_refrigerated
  contactPhone: string;       // contact_phone
  status?: string;            // "A" = Activo, "I" = Inactivo (lo setea el backend)
  createdAt?: string;         // created_at (LocalDateTime)
  updatedAt?: string;         // updated_at
  createdBy?: string;
  updatedBy?: string;
}

export type EstadoAlmacen = 'Activo' | 'Inactivo';

/** Convierte el status del backend ("A"/"I") a etiqueta legible */
export function estadoAlmacenLabel(status: string | undefined): EstadoAlmacen {
  return status === 'A' ? 'Activo' : 'Inactivo';
}
