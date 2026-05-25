import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AtaqueService } from '../services/ataque.service';

@Component({
  selector: 'app-admin-ataques',
  standalone: false,
  templateUrl: './admin-ataques.html',
  styleUrl: './admin-ataques.css'
})
export class AdminAtaques implements OnInit {
  private router = inject(Router);
  private ataqueService = inject(AtaqueService);
  private cdr = inject(ChangeDetectorRef); // Inyección para forzar actualización de la vista

  textoBusqueda: string = '';
  listaAtaques: any[] = [];

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.ataqueService.getAtaquesAdmin().subscribe({
      next: (res: any) => {
        // Obtenemos los datos (res.body es la lista que viene del backend)
        const datos = res.body || [];

        // Asignamos directamente la lista
        this.listaAtaques = datos.map((item: any) => {
          return {
            id: item.id,
            nombre: item.nombre ? item.nombre.toUpperCase() : 'SIN NOMBRE',
            tipo: 'N/A', // O el campo que traiga tu DTO
            stats: (item.poderModificado != null) ? `${item.poderModificado} POT` : '0 POT'
          };
        });

        // FORZAMOS LA ACTUALIZACIÓN: Esto soluciona que la tabla aparezca vacía al navegar
        this.cdr.detectChanges();

        console.log("DEBUG: Ataques procesados correctamente:", this.listaAtaques);
      },
      error: (err) => console.error('Error al cargar catálogo de ataques:', err)
    });
  }

  get listaFiltrada() {
    if (!this.listaAtaques || this.listaAtaques.length === 0) return [];

    const busqueda = this.textoBusqueda.toLowerCase();
    return this.listaAtaques.filter(a =>
      (a.nombre && a.nombre.toLowerCase().includes(busqueda)) ||
      (a.id && a.id.toString().includes(busqueda))
    );
  }

  // Métodos de navegación
  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }

  cerrarSesion() {
    localStorage.removeItem('admin_token');
    this.router.navigate(['/login-administrador']);
  }
}
