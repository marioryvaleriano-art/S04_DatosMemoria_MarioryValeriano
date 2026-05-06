import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Cliente, estadoLabel, EstadoCliente } from '../models/cliente.model';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly http = inject(HttpClient);
  private readonly BASE = 'http://localhost:8080/api/clientes';

  // ── Estado reactivo local ────────────────────────────────────────────────
  private _clientes = signal<Cliente[]>([]);
  private _cargando = signal(false);
  private _error    = signal<string | null>(null);

  readonly clientes   = this._clientes.asReadonly();
  readonly cargando   = this._cargando.asReadonly();
  readonly error      = this._error.asReadonly();

  // ── Métricas derivadas ───────────────────────────────────────────────────
  readonly totalClientes = computed(() => this._clientes().length);
  readonly activos       = computed(() => this._clientes().filter(c => c.estado === true).length);
  readonly inactivos     = computed(() => this._clientes().filter(c => c.estado === false).length);
  readonly tasaRetencion = computed(() => {
    const total = this._clientes().length;
    return total ? ((this.activos() / total) * 100).toFixed(1) : '0.0';
  });

  // ── Filtrado local (sin nueva petición) ──────────────────────────────────
  filtrarPorEstado(filtro: EstadoCliente | 'Todos'): Cliente[] {
    if (filtro === 'Todos') return this._clientes();
    const activo = filtro === 'Activo';
    return this._clientes().filter(c =>
      filtro === 'Pendiente' ? c.estado == null : c.estado === activo
    );
  }

  // ── GET todos ────────────────────────────────────────────────────────────
  cargarTodos(): void {
    this._cargando.set(true);
    this._error.set(null);
    this.http.get<Cliente[]>(this.BASE).pipe(
      tap(data => { this._clientes.set(data); this._cargando.set(false); }),
      catchError(err => { this._error.set('Error al cargar clientes'); this._cargando.set(false); return throwError(() => err); })
    ).subscribe();
  }

  // ── GET por estado ───────────────────────────────────────────────────────
  cargarPorEstado(activo: boolean): void {
    this._cargando.set(true);
    const params = new HttpParams().set('activo', activo);
    this.http.get<Cliente[]>(`${this.BASE}/estado`, { params }).pipe(
      tap(data => { this._clientes.set(data); this._cargando.set(false); }),
      catchError(err => { this._error.set('Error al filtrar clientes'); this._cargando.set(false); return throwError(() => err); })
    ).subscribe();
  }

  // ── POST crear ───────────────────────────────────────────────────────────
  crear(cliente: Omit<Cliente, 'id'>): Observable<Cliente> {
    return this.http.post<Cliente>(this.BASE, cliente).pipe(
      tap(nuevo => this._clientes.update(list => [...list, nuevo])),
      catchError(err => throwError(() => err))
    );
  }

  // ── PUT editar ───────────────────────────────────────────────────────────
  editar(id: number, cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.BASE}/${id}`, cliente).pipe(
      tap(actualizado =>
        this._clientes.update(list => list.map(c => c.id === id ? actualizado : c))
      ),
      catchError(err => throwError(() => err))
    );
  }

  // ── PATCH eliminar (soft delete) ─────────────────────────────────────────
  eliminar(id: number): Observable<Cliente> {
    return this.http.patch<Cliente>(`${this.BASE}/${id}/eliminar`, {}).pipe(
      tap(actualizado =>
        this._clientes.update(list => list.map(c => c.id === id ? actualizado : c))
      ),
      catchError(err => throwError(() => err))
    );
  }

  // ── PATCH restaurar ──────────────────────────────────────────────────────
  restaurar(id: number): Observable<Cliente> {
    return this.http.patch<Cliente>(`${this.BASE}/${id}/restaurar`, {}).pipe(
      tap(actualizado =>
        this._clientes.update(list => list.map(c => c.id === id ? actualizado : c))
      ),
      catchError(err => throwError(() => err))
    );
  }
}