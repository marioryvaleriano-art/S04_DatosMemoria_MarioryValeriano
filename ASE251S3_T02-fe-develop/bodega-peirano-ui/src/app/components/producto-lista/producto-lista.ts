import { Component, OnInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { ProductoService } from '../../services/producto';
import { Producto } from '../../models/producto.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-producto-lista',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './producto-lista.html',
  styleUrls: ['./producto-lista.css']
})
export class ProductoListaComponent implements OnInit {
  productos: Producto[] = [];
  @Output() editProducto = new EventEmitter<Producto>();

  constructor(private service: ProductoService, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.listar(); }

  listar() { 
    this.service.listar().subscribe({
      next: (data) => {
        this.productos = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error("Error al cargar:", err)
    });
  }

  editar(producto: Producto) {
    this.editProducto.emit(producto);
  }

  eliminar(id: number) { this.service.eliminarLogico(id).subscribe(() => this.listar()); }
  restaurar(id: number) { this.service.restaurarLogico(id).subscribe(() => this.listar()); }
}