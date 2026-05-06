import { Component, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Cliente, EstadoCliente, estadoLabel } from '../../models/cliente.model';
import { ClienteService } from '../../services/cliente.service';
import { ClienteFormComponent } from '../cliente-form/cliente-form.component';

type FiltroEstado = EstadoCliente | 'Todos';

@Component({
  selector: 'app-cliente-lista',
  standalone: true,
  imports: [CommonModule, ClienteFormComponent],
  templateUrl: './cliente-lista.component.html',
  styleUrls: ['./cliente-lista.component.css'],
})
export class ClienteListaComponent implements OnInit {
  mostrarForm   = signal(false);
  clienteEditar = signal<Cliente | null>(null);
  filtroEstado  = signal<FiltroEstado>('Todos');
  paginaActual  = signal(1);
  readonly porPagina = 10;

  filtros: FiltroEstado[] = ['Todos', 'Activo', 'Inactivo', 'Pendiente'];

  // Exponer helper al template
  readonly estadoLabel = estadoLabel;

  clientesFiltrados = computed(() =>
    this.clienteService.filtrarPorEstado(this.filtroEstado())
  );

  totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.clientesFiltrados().length / this.porPagina))
  );

  clientesPagina = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.porPagina;
    return this.clientesFiltrados().slice(inicio, inicio + this.porPagina);
  });

  paginasArray = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, i) => i + 1)
  );

  mostrandoHasta = computed(() =>
    Math.min(this.paginaActual() * this.porPagina, this.clientesFiltrados().length)
  );

  constructor(public clienteService: ClienteService) {}

  ngOnInit(): void {
    // Carga inicial desde el backend
    this.clienteService.cargarTodos();
  }

  abrirFormNuevo(): void   { this.clienteEditar.set(null);  this.mostrarForm.set(true); }
  abrirFormEditar(c: Cliente): void { this.clienteEditar.set(c); this.mostrarForm.set(true); }
  cerrarForm(): void        { this.mostrarForm.set(false);   this.clienteEditar.set(null); }

  eliminar(id: number | undefined): void {
    if (!id) return;
    if (confirm('¿Desea eliminar este cliente?')) {
      this.clienteService.eliminar(id).subscribe({
        error: () => alert('No se pudo eliminar el cliente')
      });
    }
  }

  restaurar(id: number | undefined): void {
    if (!id) return;
    this.clienteService.restaurar(id).subscribe({
      error: () => alert('No se pudo restaurar el cliente')
    });
  }

  setFiltro(f: FiltroEstado): void { this.filtroEstado.set(f); this.paginaActual.set(1); }
  setPagina(p: number): void {
    if (p >= 1 && p <= this.totalPaginas()) this.paginaActual.set(p);
  }

  estadoBadgeClass(estado?: boolean): string {
    const label = estadoLabel(estado);
    const map: Record<EstadoCliente, string> = {
      'Activo':    'badge--activo',
      'Inactivo':  'badge--inactivo',
      'Pendiente': 'badge--pendiente',
    };
    return map[label];
  }
}