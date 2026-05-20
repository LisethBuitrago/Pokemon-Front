import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PokemonService } from '../services/pokemon.service';
import { AuthAdminService } from '../services/auth-admin';
import { PokemonModel } from '../models/pokemon.model';


@Component({
  selector: 'app-admin-pokemon',
  standalone: false,
  templateUrl: './admin-pokemon.html',
  styleUrl: './admin-pokemon.css',
})
export class AdminPokemon implements OnInit {
  private router = inject(Router);
  private pokemonService = inject(PokemonService);
  private authAdminService = inject(AuthAdminService); // Inyectado para control de sesión real

  textoBusqueda: string = '';
  pokemonSeleccionado: string = '';

  // Lista de control adaptada para renderizado dinámico en la pantalla GBA
  listaPokemon: any[] = [];

  ngOnInit() {
    this.cargarPokemonesDesdeBackend();
  }

  /**
   * Conecta con el endpoint de Spring Boot y mapea la respuesta retroalimentando los tipos reales
   */
  cargarPokemonesDesdeBackend() {
    this.pokemonService.mostrarTodos().subscribe({
      next: (respuesta) => {
        // Leemos el body o la respuesta directa
        const pokemonesBackend = respuesta.body || respuesta || [];
        console.log("Datos del back:", pokemonesBackend);

        // Forzamos el mapeo mapeando de forma segura cada propiedad
        this.listaPokemon = pokemonesBackend.map((p: any) => {
          // Extraemos el ID numérico real (usa pokeApiId porque viene de la API)
          const idReal = p.pokeApiId || p.id || 0;

          return {
            // Formatea el ID para la GameBoy (ej: '001', '025')
            id: idReal ? idReal.toString().padStart(3, '0') : '000',
            genero: idReal % 2 === 0 ? '♂' : '♀',
            // Tu back envía el nombre original del pokémon en la variable 'apodo'
            nombre: (p.apodo || p.nombre || 'SIN NOMBRE').toUpperCase(),
            // Tu back guardó el tipo en 'p.estado'. Si no viene nada, le ponemos 'NORMAL'
            tipos: p.estado ? [p.estado.toUpperCase()] : ['NORMAL'],
            activo: true, // Lo dejamos en true total para el panel de administración
            idOriginal: idReal
          };
        });

        console.log("Lista final procesada para el HTML:", this.listaPokemon);

        // Autoselecciona el primer registro del visor si existen datos
        if (this.listaPokemon.length > 0) {
          this.pokemonSeleccionado = this.listaPokemon[0].id;
        }
      },
      error: (error) => {
        console.error('Error al conectar con el backend de Spring Boot:', error);
      }
    });
  }
  /**
   * Filtro computado en tiempo real que reacciona a la barra de búsqueda por Nombre o ID
   */
  get listaFiltrada() {
    // Si la lista principal aún está vacía o no existe, retornamos un arreglo vacío
    if (!this.listaPokemon || this.listaPokemon.length === 0) {
      return [];
    }

    // Forzamos un string limpio y sin espacios raros a los lados (.trim())
    const busqueda = (this.textoBusqueda || '').toString().trim().toLowerCase();

    // Si la barra está vacía, devolvemos los 151 Pokémon de inmediato
    if (!busqueda) {
      return this.listaPokemon;
    }

    // Filtramos buscando coincidencias parciales de forma segura
    return this.listaPokemon.filter((p) => {
      const nombreOk = p.nombre ? p.nombre.toLowerCase() : '';
      const idOk = p.id ? p.id.toString() : '';

      return nombreOk.includes(busqueda) || idOk.includes(busqueda);
    });
  }

  /**
   * Selecciona una fila del visor pixelado al hacer clic
   */
  seleccionarPokemon(id: string) {
    this.pokemonSeleccionado = id;
  }

  // Enrutamiento del menú horizontal superior de la GBA Screen
  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }

  /**
   * Acción del botón [ ACEPTAR ] central para auditar los detalles del Pokémon seleccionado
   */
  irADetalles() {
    const seleccionado = this.listaPokemon.find(p => p.id === this.pokemonSeleccionado);
    if (seleccionado) {
      console.log('Redirigiendo a edición del Pokémon con ID real:', seleccionado.idOriginal);
      // Redirige al detalle enviando el ID real mediante queryParams
      this.router.navigate(['/admin-pokemon-detalle'], { queryParams: { id: seleccionado.idOriginal } });
    }
  }

  /**
   * Limpia las credenciales del localStorage y reproduce el feedback auditivo retro
   */
  cerrarSesion() {
    let audio = new Audio('botones.mp3');
    audio.play().catch((e) => console.log('Audio error o bloqueado por navegador'));

    // Remueve tokens de administrador de forma segura
    this.authAdminService.cerrarSesionAdmin();

    // Despacha al usuario de vuelta a la pantalla de Login
    this.router.navigate(['/login-administrador']);
  }
}
