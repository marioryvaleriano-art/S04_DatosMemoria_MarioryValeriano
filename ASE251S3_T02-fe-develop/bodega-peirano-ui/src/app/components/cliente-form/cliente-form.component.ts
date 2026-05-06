import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Cliente, TipoDocumento } from '../../models/cliente.model';
import { ClienteService } from '../../services/cliente.service';

@Component({
  selector: 'app-cliente-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cliente-form.component.html',
  styleUrls: ['./cliente-form.component.css'],
})
export class ClienteFormComponent implements OnInit {
  @Input() clienteEditar: Cliente | null = null;
  @Output() cerrar   = new EventEmitter<void>();
  @Output() guardado = new EventEmitter<void>();

  tiposDoc: TipoDocumento[] = ['DNI', 'PAS', 'CE', 'RUC'];

  guardando = false;
  errorMsg: string | null = null;
  erroresCampos: Record<string, string> = {};  // errores por campo del @Valid

  /** Campos del formulario alineados con el backend */
  form: Omit<Cliente, 'id'> = {
    tipoDocumento: 'DNI',
    numeroDocum: '',
    nombre: '',
    apellido: '',
    correo: '',
    telefono: '',
    fechaNacimiento: '',
    estado: true,
  };

  get esEdicion(): boolean { return !!this.clienteEditar; }

  constructor(private clienteService: ClienteService) {}

  ngOnInit(): void {
    if (this.clienteEditar) {
      const { id, fechaCreacion, fechaActualizacion, fechaEliminacion, fechaRestauracion, ...rest } = this.clienteEditar;
      this.form = { ...rest };
    }
  }

  guardar(): void {
    this.guardando     = true;
    this.errorMsg      = null;
    this.erroresCampos = {};

    const obs = this.esEdicion
      ? this.clienteService.editar(this.clienteEditar!.id!, this.form)
      : this.clienteService.crear(this.form);

    obs.subscribe({
      next: () => {
        this.guardando = false;
        this.guardado.emit();
        this.cerrar.emit();
      },
      error: (err) => {
        this.guardando = false;
        const body = err?.error;

        if (err.status === 400 && body && typeof body === 'object') {
          // GlobalExceptionHandler → { campo: "mensaje", ... }
          // Filtramos claves que no son metadatos genéricos
          const camposValidacion = ['numeroDocum','telefono','correo','nombre','apellido','tipoDocumento','fechaNacimiento'];
          const tieneErroresCampo = camposValidacion.some(k => body[k]);

          if (tieneErroresCampo) {
            this.erroresCampos = body;
            this.errorMsg = 'Corrige los errores marcados en rojo.';
          } else {
            // { mensaje: "..." } desde buildError() del REST
            this.errorMsg = body.mensaje ?? 'Error 400. Revisa los datos.';
          }
        } else if (err.status === 409) {
          this.errorMsg = body?.mensaje ?? 'Conflicto: el correo ya está registrado.';
        } else {
          this.errorMsg = 'Error inesperado. Intenta nuevamente.';
        }
      }
    });
  }
}