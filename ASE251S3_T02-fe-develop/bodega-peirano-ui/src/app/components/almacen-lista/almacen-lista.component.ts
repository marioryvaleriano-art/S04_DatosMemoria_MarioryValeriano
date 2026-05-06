import { Component, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Almacen, EstadoAlmacen, estadoAlmacenLabel } from '../../models/almacen.model';
import { AlmacenService } from '../../services/almacen.service';
import { AlmacenFormComponent } from '../almacen-form/almacen-form.component';

type FiltroEstado = EstadoAlmacen | 'Todos';

@Component({
  selector: 'app-almacen-lista',
  standalone: true,
  imports: [CommonModule, AlmacenFormComponent],
  templateUrl: './almacen-lista.component.html',
  styleUrls: ['./almacen-lista.component.css'],
})
export class AlmacenListaComponent implements OnInit {
  mostrarForm   = signal(false);
  almacenEditar = signal<Almacen | null>(null);
  filtroEstado  = signal<FiltroEstado>('Todos');
  paginaActual  = signal(1);
  readonly porPagina = 10;

  filtros: FiltroEstado[] = ['Todos', 'Activo', 'Inactivo'];

  readonly estadoAlmacenLabel = estadoAlmacenLabel;

  almacenesFiltrados = computed(() =>
    this.almacenService.filtrarPorEstado(this.filtroEstado())
  );

  totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.almacenesFiltrados().length / this.porPagina))
  );

  almacenesPagina = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.porPagina;
    return this.almacenesFiltrados().slice(inicio, inicio + this.porPagina);
  });

  paginasArray = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, i) => i + 1)
  );

  mostrandoHasta = computed(() =>
    Math.min(this.paginaActual() * this.porPagina, this.almacenesFiltrados().length)
  );

  constructor(public almacenService: AlmacenService) {}

  ngOnInit(): void {
    this.almacenService.cargarTodos();
  }

  abrirFormNuevo(): void {
    this.almacenEditar.set(null);
    this.mostrarForm.set(true);
  }

  abrirFormEditar(a: Almacen): void {
    this.almacenEditar.set(a);
    this.mostrarForm.set(true);
  }

  cerrarForm(): void {
    this.mostrarForm.set(false);
    this.almacenEditar.set(null);
  }

  eliminar(id: number | undefined): void {
    if (!id) return;
    if (confirm('¿Desea desactivar este almacén?')) {
      this.almacenService.eliminar(id).subscribe({
        error: () => alert('No se pudo desactivar el almacén'),
      });
    }
  }

  restaurar(id: number | undefined): void {
    if (!id) return;
    this.almacenService.restaurar(id).subscribe({
      error: () => alert('No se pudo restaurar el almacén'),
    });
  }

  setFiltro(f: FiltroEstado): void {
    this.filtroEstado.set(f);
    this.paginaActual.set(1);
  }

  setPagina(p: number): void {
    if (p >= 1 && p <= this.totalPaginas()) this.paginaActual.set(p);
  }

  estadoBadgeClass(status: string | undefined): string {
    return status === 'A' ? 'badge--activo' : 'badge--inactivo';
  }

  formatCapacidad(capacidad: number): string {
    return capacidad.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  formatId(id: number | undefined): string {
    return `WH-${String(id ?? 0).padStart(3, '0')}`;
  }
}
