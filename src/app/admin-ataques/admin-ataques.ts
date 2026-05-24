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
  private cdr = inject(ChangeDetectorRef); // Inyección clave para actualizar la vista

  textoBusqueda: string = '';
  // Usamos 'any' o 'number' dependiendo de cómo lo manejes en el HTML,
  // si tu HTML usa 'id', asegúrate de que coincida.
  ataqueSeleccionado: any = null;
  listaAtaques: any[] = [];

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.ataqueService.getAtaquesAdmin().subscribe({
      next: (res: any) => {
        // Obtenemos los datos, asegurando que sea un array
        const datos = Array.isArray(res) ? res : (res.body || []);

        console.log("DEBUG - Datos finales para mapear:", datos);

        // Mapeamos los datos para que el HTML los entienda (id, nombre, stats)
        this.listaAtaques = datos.map((item: any) => ({
          id: item.id, // Mantenemos el ID original para que la comparación sea exacta
          nombre: item.nombre ? item.nombre.toUpperCase() : 'SIN NOMBRE',
          tipo: 'N/A',
          stats: item.poderModificado != null ? `${item.poderModificado} POT` : '0 POT'
        }));

        // ¡IMPORTANTE! Esto le dice a Angular: "He cambiado los datos, píntalos ahora"
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar ataques:', err);
        alert('No se pudo obtener la lista de ataques.');
      }
    });
  }

  get listaFiltrada() {
    if (!this.listaAtaques) return [];
    const busqueda = this.textoBusqueda.toLowerCase();

    return this.listaAtaques.filter(a =>
      (a.nombre && a.nombre.toLowerCase().includes(busqueda)) ||
      (a.id && a.id.toString().includes(busqueda))
    );
  }

  seleccionarAtaque(id: any) {
    this.ataqueSeleccionado = id;
  }

  editarAtaque() {
    if (!this.ataqueSeleccionado) {
      alert('Por favor selecciona un ataque primero');
      return;
    }
    console.log('Navegando a edición para ID:', this.ataqueSeleccionado);
  }

  // --- NAVEGACIÓN ---
  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }

  cerrarSesion() {
    localStorage.removeItem('admin_token');
    this.router.navigate(['/login-administrador']);
  }
}
