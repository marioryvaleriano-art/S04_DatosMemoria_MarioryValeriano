import { Component, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Almacen } from '../../models/almacen.model';
import { AlmacenService } from '../../services/almacen.service';

@Component({
  selector: 'app-almacen-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './almacen-form.component.html',
  styleUrls: ['./almacen-form.component.css'],
})
export class AlmacenFormComponent implements OnInit {
  @Input() almacenEditar: Almacen | null = null;
  @Output() cerrar = new EventEmitter<void>();

  guardando = signal(false);
  errorMsg  = signal<string | null>(null);

  // Campos mapeados exactamente al modelo del backend
  form: Omit<Almacen, 'idWarehouse' | 'status' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'> = {
    name:           '',
    location:       '',
    capacity:       0,
    rackCount:      0,
    isRefrigerated: false,
    contactPhone:   '',
  };

  get esEdicion(): boolean {
    return !!this.almacenEditar;
  }

  constructor(private almacenService: AlmacenService) {}

  ngOnInit(): void {
    if (this.almacenEditar) {
      this.form = {
        name:           this.almacenEditar.name,
        location:       this.almacenEditar.location,
        capacity:       this.almacenEditar.capacity,
        rackCount:      this.almacenEditar.rackCount,
        isRefrigerated: this.almacenEditar.isRefrigerated,
        contactPhone:   this.almacenEditar.contactPhone,
      };
    }
  }

  guardar(): void {
    if (!this.form.name.trim() || !this.form.location.trim()) {
      this.errorMsg.set('El nombre y la ubicación son obligatorios.');
      return;
    }
    this.guardando.set(true);
    this.errorMsg.set(null);

    const op = this.esEdicion
      ? this.almacenService.editar(this.almacenEditar!.idWarehouse!, this.form)
      : this.almacenService.crear(this.form);

    op.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar.emit();
      },
      error: () => {
        this.guardando.set(false);
        this.errorMsg.set('Error al guardar. Verifique la conexión con el servidor.');
      },
    });
  }

  cancelar(): void {
    this.cerrar.emit();
  }
}
