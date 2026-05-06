import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../models/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly apiUrl = 'http://localhost:8085/api/producto';

  constructor(private http: HttpClient) {}

  listar(): Observable<Producto[]> { return this.http.get<Producto[]>(this.apiUrl); }
  
  guardar(producto: Producto): Observable<Producto> { return this.http.post<Producto>(this.apiUrl, producto); }
  
  actualizar(id: number, producto: Producto): Observable<Producto> { return this.http.put<Producto>(`${this.apiUrl}/${id}`, producto); }
  
  eliminarLogico(id: number): Observable<void> { return this.http.patch<void>(`${this.apiUrl}/eliminar/${id}`, {}); }
  
  restaurarLogico(id: number): Observable<void> { return this.http.patch<void>(`${this.apiUrl}/restaurar/${id}`, {}); }
}