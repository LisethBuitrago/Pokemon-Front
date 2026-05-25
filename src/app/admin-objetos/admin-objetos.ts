import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { InventarioService } from '../services/inventario.service';
import { InventarioModel } from '../models/inventario.model';

/**
 * Componente encargado de la administración de objetos
 * dentro del panel de administración.
 *
 * Funcionalidades:
 * - Cargar catálogo de objetos.
 * - Buscar objetos por nombre o ID.
 * - Seleccionar objetos.
 * - Navegar entre módulos administrativos.
 * - Gestionar acciones sobre un objeto seleccionado.
 */
@Component({
  selector: 'app-admin-objetos',
  standalone: false,
  templateUrl: './admin-objetos.html',
  styleUrl: './admin-objetos.css'
})
export class AdminObjetos implements OnInit {

  /**
   * Servicio de navegación entre rutas.
   */
  private router = inject(Router);

  /**
   * Servicio encargado de gestionar operaciones
   * relacionadas con inventario y objetos.
   */
  private invService = inject(InventarioService);

  /**
   * Servicio utilizado para forzar actualización
   * manual de la vista cuando sea necesario.
   */
  private cdr = inject(ChangeDetectorRef);

  /**
   * Texto utilizado para filtrar la lista de objetos.
   */
  textoBusqueda: string = '';

  /**
   * ID del objeto actualmente seleccionado.
   */
  objetoSeleccionado: number | null = null;

  /**
   * Lista completa de objetos cargados desde el catálogo.
   */
  listaObjetos: InventarioModel[] = [];

  /**
   * Inicializa el componente cargando
   * el catálogo de objetos.
   */
  ngOnInit() {
    this.cargarCatalogo();
  }

  /**
   * Obtiene el catálogo de objetos desde el servicio.
   *
   * Acciones realizadas:
   * - Carga los datos recibidos.
   * - Actualiza la lista local.
   * - Fuerza actualización visual.
   * - Maneja errores de carga.
   */
  cargarCatalogo() {
    this.invService.listarCatalogo().subscribe({
      next: (data) => {
        this.listaObjetos = data || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("DEBUG: Error al cargar:", err);
      }
    });
  }

  /**
   * Obtiene una lista filtrada de objetos según
   * el texto ingresado por el usuario.
   *
   * La búsqueda puede realizarse por:
   * - Nombre del objeto.
   * - ID del objeto.
   *
   * @returns Lista filtrada de objetos.
   */
  get listaFiltrada() {
    if (!this.listaObjetos || this.listaObjetos.length === 0) return [];

    const busqueda = this.textoBusqueda.toLowerCase();

    return this.listaObjetos.filter(obj =>
      (obj.nombre && obj.nombre.toLowerCase().includes(busqueda)) ||
      (obj.id && obj.id.toString().includes(busqueda))
    );
  }

  /**
   * Selecciona un objeto de la lista.
   *
   * @param id ID del objeto seleccionado.
   */
  seleccionarObjeto(id: number) {
    this.objetoSeleccionado = id;
  }

  /**
   * Navega al módulo de administración de Pokémon.
   */
  irAPokemon() {
    this.router.navigate(['/admin-pokemon']);
  }

  /**
   * Navega al módulo de administración de ataques.
   */
  irAAtaques() {
    this.router.navigate(['/admin-ataques']);
  }

  /**
   * Navega al módulo de administración de objetos.
   */
  irAObjetos() {
    this.router.navigate(['/admin-objetos']);
  }

  /**
   * Navega al módulo de administración de entrenadores.
   */
  irAEntrenadores() {
    this.router.navigate(['/admin-entrenadores']);
  }

  /**
   * Cierra la sesión actual y redirige
   * a la pantalla de inicio de sesión.
   */
  cerrarSesion() {
    this.router.navigate(['/login-administrador']);
  }

  /**
   * Ejecuta una acción sobre el objeto seleccionado.
   *
   * Validaciones:
   * - Si existe un objeto seleccionado,
   *   continúa con la gestión.
   * - Si no existe selección,
   *   muestra un mensaje de advertencia.
   */
  aceptar() {
    if (this.objetoSeleccionado) {
      alert(`Gestionando objeto con ID: ${this.objetoSeleccionado}`);
    } else {
      alert("Por favor, selecciona un objeto primero.");
    }
  }
}
