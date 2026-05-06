import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Producto } from '../../models/producto.model';
import { ProductoService } from '../../services/producto';

@Component({
  selector: 'app-producto-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './producto-form.html',
  styleUrls: ['./producto-form.css']
})
export class ProductoFormComponent implements OnInit, OnChanges {
  @Input() productoParaEditar: Producto | null = null;
  @Output() save = new EventEmitter<void>();
  form: FormGroup;

  constructor(
    private fb: FormBuilder, 
    private service: ProductoService,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      idProducto: [null],
      nombre: ['', Validators.required],
      codigoBarrasSku: ['', Validators.required],
      precioUnitario: [0, [Validators.required, Validators.min(0)]],
      unidadMedida: ['Unid'],
      estado: [true],
      idCategoria: [1]
    });
  }

  ngOnInit() {}

  ngOnChanges(changes: SimpleChanges) {
    if (this.productoParaEditar) {
      this.form.patchValue(this.productoParaEditar);
      this.cdr.detectChanges(); // Aseguramos que el formulario se pinte con los datos
    }
  }

  onSubmit() {
    if (this.form.valid) {
      const productoData = this.form.value;
      
      const request = productoData.idProducto 
        ? this.service.actualizar(productoData.idProducto, productoData) 
        : this.service.guardar(productoData);
      
      request.subscribe({
        next: () => {
          this.form.reset({ unidadMedida: 'Unid', estado: true, idCategoria: 1 });
          this.productoParaEditar = null;
          this.save.emit(); // Avisamos al padre que actualice la lista
        },
        error: (err) => console.error("Error al guardar:", err)
      });
    }
  }
}