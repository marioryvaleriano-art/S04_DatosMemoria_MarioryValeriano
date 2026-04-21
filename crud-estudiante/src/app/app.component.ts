import { Component } from '@angular/core';

interface Receta {
  id: number;
  nombre: string;
  ingredientes: string;
  tiempo: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  standalone: false 
})
export class AppComponent {
  listaRecetas: Receta[] = [
    { id: 1, nombre: 'Lomo Saltado', ingredientes: 'Carne, papa, cebolla, tomate', tiempo: '30 min' },
    { id: 2, nombre: 'Tallarines Verdes', ingredientes: 'Carne, aderezo, ajo', tiempo: '30 min' }
  ];

  recetaActual: Receta = { id: 0, nombre: '', ingredientes: '', tiempo: '' };
  editando: boolean = false;

  guardarReceta(): void {
    if (this.recetaActual.nombre === '' || this.recetaActual.ingredientes === '') {
      alert("Por favor, completa los campos.");
      return;
    }
    if (this.editando) {
      const index = this.listaRecetas.findIndex(r => r.id === this.recetaActual.id);
      this.listaRecetas[index] = { ...this.recetaActual };
      this.editando = false;
    } else {
      this.recetaActual.id = Date.now();
      this.listaRecetas.push({ ...this.recetaActual });
    }
    this.limpiarFormulario();
  }

  eliminarReceta(id: number): void {
    if (confirm('¿Seguro que deseas eliminar esta receta?')) {
      this.listaRecetas = this.listaRecetas.filter(r => r.id !== id);
    }
  }

  seleccionarParaEditar(receta: Receta): void {
    this.recetaActual = { ...receta };
    this.editando = true;
  }

  limpiarFormulario(): void {
    this.recetaActual = { id: 0, nombre: '', ingredientes: '', tiempo: '' };
    this.editando = false;
  }
}