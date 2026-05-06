import { Component, OnInit } from '@angular/core';
import { Warehouse, WarehouseService } from '../../services/warehouse.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-warehouse-lista',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './warehouse-lista.component.html',
  styleUrls: ['./warehouse-lista.component.css']
})
export class WarehouseListaComponent implements OnInit {
  warehouses: Warehouse[] = [];
  showForm = false;
  isEditing = false;

  warehouse: Warehouse = {
    name: '',
    location: '',
    capacity: 0,
    rackCount: 0,
    isRefrigerated: false,
    contactPhone: ''
  };

  constructor(private warehouseService: WarehouseService) { }

  ngOnInit() {
    this.loadWarehouses();
  }

  loadWarehouses() {
    this.warehouseService.getAll().subscribe({
      next: (data) => this.warehouses = data,
      error: (err) => console.error('Error loading warehouses:', err)
    });
  }

  openForm() {
    this.resetForm();
    this.showForm = true;
    this.isEditing = false;
  }

  editWarehouse(w: Warehouse) {
    this.warehouse = { ...w };
    this.showForm = true;
    this.isEditing = true;
  }

  saveWarehouse() {
    if (this.isEditing && this.warehouse.idWarehouse) {
      this.warehouseService.update(this.warehouse.idWarehouse, this.warehouse).subscribe({
        next: () => {
          this.loadWarehouses();
          this.showForm = false;
          this.resetForm();
        },
        error: (err) => console.error('Error updating warehouse:', err)
      });
    } else {
      this.warehouseService.create(this.warehouse).subscribe({
        next: () => {
          this.loadWarehouses();
          this.showForm = false;
          this.resetForm();
        },
        error: (err) => console.error('Error creating warehouse:', err)
      });
    }
  }

  deleteWarehouse(id: number) {
    if (confirm('¿Está seguro de eliminar este almacén?')) {
      this.warehouseService.deleteLogical(id).subscribe({
        next: () => this.loadWarehouses(),
        error: (err) => console.error('Error deleting warehouse:', err)
      });
    }
  }

  restoreWarehouse(id: number) {
    this.warehouseService.restoreLogical(id).subscribe({
      next: () => this.loadWarehouses(),
      error: (err) => console.error('Error restoring warehouse:', err)
    });
  }

  resetForm() {
    this.warehouse = {
      name: '',
      location: '',
      capacity: 0,
      rackCount: 0,
      isRefrigerated: false,
      contactPhone: ''
    };
  }

  cancelForm() {
    this.showForm = false;
    this.resetForm();
  }
}