import { Component, inject, OnInit } from '@angular/core';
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

  textoBusqueda: string = '';
  ataqueSeleccionado: any = null;
  listaAtaques: any[] = [];

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.ataqueService.getAtaquesAdmin().subscribe({
      next: (res: any) => {
        const datos = Array.isArray(res) ? res : (res.body || []);
        this.listaAtaques = datos.map((item: any) => ({
          id: item.id,
          nombre: item.nombre ? item.nombre.toUpperCase() : 'SIN NOMBRE',
          tipo: 'N/A',
          stats: item.poderModificado != null ? `${item.poderModificado} POT` : '0 POT'
        }));
      },
      error: (err) => console.error('Error:', err)
    });
  }

  get listaFiltrada() {
    const busqueda = this.textoBusqueda.toLowerCase();
    return this.listaAtaques.filter(a =>
      a.nombre.toLowerCase().includes(busqueda) ||
      a.id.toString().includes(busqueda)
    );
  }

  seleccionarAtaque(id: any) {
    this.ataqueSeleccionado = id;
  }

  editarAtaque() {
    if (this.ataqueSeleccionado) {
      // Lógica de navegación a edición
    }
  }

  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }

  cerrarSesion() {
    localStorage.removeItem('admin_token');
    this.router.navigate(['/login-administrador']);
  }
}
