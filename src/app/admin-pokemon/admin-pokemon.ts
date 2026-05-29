import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { PokemonService } from '../services/pokemon.service';
import { AuthAdminService } from '../services/auth-admin';
/**
 * Componente administrador encargado de la gestión y visualización del catálogo general de Pokémon.
 * Permite listar los Pokémon registrados en la base de datos, filtrarlos, seleccionarlos
 * para ver sus detalles y navegar por las distintas opciones del panel de administración.
 */
@Component({
  selector: 'app-admin-pokemon',
  standalone: false,
  templateUrl: './admin-pokemon.html',
  styleUrl: './admin-pokemon.css',
})
export class AdminPokemon implements OnInit {
  private router = inject(Router);
  private pokemonService = inject(PokemonService);
  private authAdminService = inject(AuthAdminService);
  private cdr = inject(ChangeDetectorRef);

  textoBusqueda: string = '';
  pokemonSeleccionado: number = 0;
  listaPokemon: any[] = [];
  listaFiltrada: any[] = [];
  /**
   * Ciclo de vida del componente.
   * Se ejecuta al inicializar la vista e invoca la carga del catálogo de Pokémon desde el servidor.
   */
  ngOnInit() {
    this.cargarPokemonesDesdeBackend();
  }
  /**
   * Obtiene la lista completa de Pokémon desde el backend mediante el servicio correspondiente.
   * Procesa la respuesta para estandarizar la información: formatea los nombres en mayúsculas,
   * asigna tipos o estados por defecto, y determina el género visualizado según el ID.
   * Finalmente, ordena la lista numéricamente, selecciona el primer elemento por defecto y
   * fuerza la actualización de la vista.
   */
  cargarPokemonesDesdeBackend() {
    this.pokemonService.mostrarTodosAdmin().subscribe({
      next: (respuesta) => {
        const datos = (respuesta && respuesta.body) ? respuesta.body : (Array.isArray(respuesta) ? respuesta : []);

        this.listaPokemon = datos.map((p: any) => ({
          pokeApiId: p.pokeApiId,
          nombre: (p.nombre || p.apodo || 'SIN NOMBRE').toUpperCase(),
          tipos: Array.isArray(p.tipos) ? p.tipos : [p.estado || 'NORMAL'],
          genero: (p.pokeApiId % 2 === 0) ? '♂' : '♀'
        })).sort((a: any, b: any) => a.pokeApiId - b.pokeApiId);

        this.listaFiltrada = [...this.listaPokemon];

        if (this.listaFiltrada.length > 0) {
          this.pokemonSeleccionado = this.listaFiltrada[0].pokeApiId;
        }

        this.cdr.detectChanges();
      },
      error: (err) => console.error("Error cargando catálogo:", err)
    });
  }
  /**
   * Filtra la lista de Pokémon en memoria basándose en el texto de búsqueda actual.
   * Compara el término ingresado con el nombre o el ID del Pokémon, ignorando mayúsculas y minúsculas.
   */
  filtrar() {
    const busqueda = this.textoBusqueda.toLowerCase().trim();
    this.listaFiltrada = this.listaPokemon.filter(p =>
      p.nombre.toLowerCase().includes(busqueda) ||
      p.pokeApiId.toString().includes(busqueda)
    );
  }
  /**
   * Actualiza el Pokémon actualmente seleccionado en la interfaz.
   * @param {any} p - El objeto del Pokémon seleccionado que contiene su `pokeApiId`.
   */
  seleccionarPokemon(p: any) {
    this.pokemonSeleccionado = p.pokeApiId;
  }
  /**
   * Navega a la vista de detalles específicos de un Pokémon.
   * Envía el ID del Pokémon actualmente seleccionado como parámetro de consulta en la URL.
   */
  irADetalles() {
    if (this.pokemonSeleccionado > 0) {
      this.router.navigate(['/pokemon-detalle'], {
        queryParams: { pokeApiId: this.pokemonSeleccionado }
      });
    }
  }
  /**
   * Navega a la vista general de administración de Pokémon.
   */
  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  /**
   * Navega a la vista general de administración de ataques.
   */
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  /**
   * Navega a la vista general de administración de objetos.
   */
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  /**
   * Navega a la vista general de administración de entrenadores.
   */
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }
  /**
   * Finaliza la sesión actual del administrador comunicándose con el servicio de autenticación
   * y redirige al usuario a la pantalla de inicio de sesión de administradores.
   */
  cerrarSesion() {
    this.authAdminService.cerrarSesionAdmin();
    this.router.navigate(['/login-administrador']);
  }

}
