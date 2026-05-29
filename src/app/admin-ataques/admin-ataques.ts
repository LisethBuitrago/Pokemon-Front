import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AtaqueService } from '../services/ataque.service';
/**
 * Componente administrador encargado de la visualización y gestión del catálogo de ataques.
 * Permite cargar la lista de ataques, filtrarlos mediante un buscador y navegar
 * entre las diferentes secciones del panel de control del juego.
 */
@Component({
  selector: 'app-admin-ataques',
  standalone: false,
  templateUrl: './admin-ataques.html',
  styleUrl: './admin-ataques.css'
})
export class AdminAtaques implements OnInit {
  private router = inject(Router);
  private ataqueService = inject(AtaqueService);
  private cdr = inject(ChangeDetectorRef);

  textoBusqueda: string = '';
  listaAtaques: any[] = [];
  /**
   * Ciclo de vida del componente.
   * Se ejecuta al inicializar la vista y dispara la carga inicial de los datos de los ataques.
   */
  ngOnInit() {
    this.cargarDatos();
  }
  /**
   * Obtiene la lista de ataques desde el backend utilizando el servicio correspondiente.
   * Procesa la respuesta para mapear y estandarizar los datos a mostrar en la tabla
   * (formateando nombres en mayúsculas y concatenando las estadísticas de poder),
   * y fuerza la actualización de la vista para reflejar los cambios.
   */
  cargarDatos() {
    this.ataqueService.getAtaquesAdmin().subscribe({
      next: (res: any) => {
        const datos = res.body || [];

        this.listaAtaques = datos.map((item: any) => {
          return {
            id: item.id,
            nombre: item.nombre ? item.nombre.toUpperCase() : 'SIN NOMBRE',
            tipo: 'N/A',
            stats: (item.poderModificado != null) ? `${item.poderModificado} POT` : '0 POT'
          };
        });

        this.cdr.detectChanges();

      },
      error: (err) => console.error('Error al cargar catálogo de ataques:', err)
    });
  }
  /**
   * Getter que devuelve la lista de ataques filtrada según el criterio de búsqueda actual.
   * Compara el texto de búsqueda ignorando mayúsculas/minúsculas con el nombre o el ID del ataque.
   * * @returns {any[]} Arreglo de ataques que coinciden con la búsqueda. Retorna vacío si no hay datos.
   */
  get listaFiltrada() {
    if (!this.listaAtaques || this.listaAtaques.length === 0) return [];

    const busqueda = this.textoBusqueda.toLowerCase();
    return this.listaAtaques.filter(a =>
      (a.nombre && a.nombre.toLowerCase().includes(busqueda)) ||
      (a.id && a.id.toString().includes(busqueda))
    );
  }
  /**
   * Navega a la vista de administración de Pokémon.
   */
  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  /**
   * Navega a la vista de administración de ataques.
   */
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  /**
   * Navega a la vista de administración de objetos.
   */
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  /**
   * Navega a la vista de administración de entrenadores.
   */
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }
  /**
   * Finaliza la sesión activa del administrador.
   * Elimina el token de autenticación almacenado localmente y redirige a la pantalla de login.
   */
  cerrarSesion() {
    localStorage.removeItem('admin_token');
    this.router.navigate(['/login-administrador']);
  }
}
