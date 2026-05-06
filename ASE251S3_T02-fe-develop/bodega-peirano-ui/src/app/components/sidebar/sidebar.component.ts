import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem { icon: string; label: string; route: string; }

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})
export class SidebarComponent {
  navItems: NavItem[] = [
    { icon: 'dashboard',   label: 'Dashboard',  route: '/dashboard'  },
    { icon: 'inventory_2', label: 'Inventario', route: '/almacenes'  },
    { icon: 'description', label: 'Registros',  route: '/registros'  },
    { icon: 'analytics',   label: 'Reportes',   route: '/reportes'   },
    { icon: 'payments',    label: 'Pagos',       route: '/pagos'      },
    { icon: 'group',       label: 'Clientes',    route: '/clientes'   },
    { icon: 'agriculture', label: 'Productos',   route: '/productos'  },
  ];
}
