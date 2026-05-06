import { Routes } from '@angular/router';
import { ClienteListaComponent } from './components/cliente-lista/cliente-lista.component';
import { AlmacenListaComponent } from './components/almacen-lista/almacen-lista.component';

export const routes: Routes = [
  { path: '',          redirectTo: 'clientes', pathMatch: 'full' },
  { path: 'clientes',  component: ClienteListaComponent },
  { path: 'almacenes', component: AlmacenListaComponent },
];
