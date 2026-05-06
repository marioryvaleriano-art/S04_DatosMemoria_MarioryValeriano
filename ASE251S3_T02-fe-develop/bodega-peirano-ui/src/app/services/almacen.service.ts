import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Almacen, EstadoAlmacen, estadoAlmacenLabel } from '../models/almacen.model';

@Injectable({ providedIn: 'root' })
export class AlmacenService {
  private readonly http = inject(HttpClient);
  private readonly BASE = 'http://localhost:8083/api/v1/warehouses';

  // ── Estado reactivo ──────────────────────────────────────────────────────
  private _almacenes = signal<Almacen[]>([]);
  private _cargando  = signal(false);
  private _error     = signal<string | null>(null);

  readonly almacenes = this._almacenes.asReadonly();
  readonly cargando  = this._cargando.asReadonly();
  readonly error     = this._error.asReadonly();

  // ── Métricas derivadas ───────────────────────────────────────────────────
  readonly totalAlmacenes = computed(() => this._almacenes().length);

  readonly activos = computed(() =>
    this._almacenes().filter(a => a.status === 'A').length
  );

  readonly refrigerados = computed(() =>
    this._almacenes().filter(a => a.isRefrigerated).length
  );

  readonly capacidadTotal = computed(() =>
    this._almacenes().reduce((sum, a) => sum + (a.capacity ?? 0), 0)
  );

  // ── Filtrado local ───────────────────────────────────────────────────────
  filtrarPorEstado(filtro: EstadoAlmacen | 'Todos'): Almacen[] {
    if (filtro === 'Todos') return this._almacenes();
    const statusCode = filtro === 'Activo' ? 'A' : 'I';
    return this._almacenes().filter(a => a.status === statusCode);
  }

  // ── GET todos ────────────────────────────────────────────────────────────
  cargarTodos(): void {
    this._cargando.set(true);
    this._error.set(null);
    this.http.get<Almacen[]>(this.BASE).pipe(
      tap(data => {
        this._almacenes.set(data);
        this._cargando.set(false);
      }),
      catchError(err => {
        this._error.set('Error al cargar almacenes. Verifique que el backend esté activo en el puerto 8083.');
        this._cargando.set(false);
        return throwError(() => err);
      })
    ).subscribe();
  }

  // ── POST crear ───────────────────────────────────────────────────────────
  crear(almacen: Omit<Almacen, 'idWarehouse'>): Observable<Almacen> {
    return this.http.post<Almacen>(this.BASE, almacen).pipe(
      tap(nuevo => this._almacenes.update(list => [...list, nuevo])),
      catchError(err => throwError(() => err))
    );
  }

  // ── PUT editar ───────────────────────────────────────────────────────────
  editar(id: number, almacen: Partial<Almacen>): Observable<Almacen> {
    return this.http.put<Almacen>(`${this.BASE}/${id}`, almacen).pipe(
      tap(actualizado =>
        this._almacenes.update(list =>
          list.map(a => a.idWarehouse === id ? actualizado : a)
        )
      ),
      catchError(err => throwError(() => err))
    );
  }

  // ── PATCH eliminar lógico → status = "I" ─────────────────────────────────
  eliminar(id: number): Observable<void> {
    return this.http.patch<void>(`${this.BASE}/${id}/delete`, {}).pipe(
      tap(() =>
        this._almacenes.update(list =>
          list.map(a => a.idWarehouse === id ? { ...a, status: 'I' } : a)
        )
      ),
      catchError(err => throwError(() => err))
    );
  }

  // ── PATCH restaurar → status = "A" ───────────────────────────────────────
  restaurar(id: number): Observable<void> {
    return this.http.patch<void>(`${this.BASE}/${id}/restore`, {}).pipe(
      tap(() =>
        this._almacenes.update(list =>
          list.map(a => a.idWarehouse === id ? { ...a, status: 'A' } : a)
        )
      ),
      catchError(err => throwError(() => err))
    );
  }
}
