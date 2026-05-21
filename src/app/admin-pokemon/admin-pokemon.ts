import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { PokemonService } from '../services/pokemon.service';
import { AuthAdminService } from '../services/auth-admin';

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
  pokemonSeleccionado: string = '';
  idOriginalSeleccionado: number = 0;
  listaPokemon: any[] = [];
  listaFiltrada: any[] = [];

  ngOnInit() {
    this.cargarPokemonesDesdeBackend();
  }

  cargarPokemonesDesdeBackend() {
    console.log("Iniciando carga del catálogo maestro de Pokémon para Configuración Global...");

    this.pokemonService.mostrarTodosAdmin().subscribe({
      next: (respuesta) => {
        const datos = (respuesta && respuesta.body) ? respuesta.body : (Array.isArray(respuesta) ? respuesta : []);

        if (!datos || datos.length === 0) {
          console.warn("La lista de administración regresó vacía.");
          this.listaPokemon = [];
          this.listaFiltrada = [];
          return;
        }

        // Agrupamos por pokeApiId para evitar duplicados en la lista de especies
        const especiesUnicas = new Map();
        datos.forEach((p: any) => {
          const idEspecie = p.pokeApiId || p.id || 0;
          if (!especiesUnicas.has(idEspecie)) {
            especiesUnicas.set(idEspecie, p);
          }
        });

        this.listaPokemon = Array.from(especiesUnicas.values()).map((p: any) => {
          const numPokedex = p.pokeApiId || p.id || 0;
          const nombreEspecie = p.nombre || p.apodo || 'SIN NOMBRE';
          const estado = p.estado || 'NORMAL';

          // VALIDACIÓN RESILIENTE: Si p.id no existe o es 0, usamos numPokedex como ID de respaldo
          const idSeguroParaBackend = (p.id && p.id !== 0) ? p.id : numPokedex;

          return {
            id: numPokedex.toString().padStart(3, '0'), // Formato visual: '001', '002'
            genero: (numPokedex % 2 === 0) ? '♂' : '♀',
            nombre: nombreEspecie.toUpperCase(),
            tipos: [estado.toUpperCase()],
            activo: true,
            idOriginal: idSeguroParaBackend, // <-- Aquí aseguramos que NUNCA sea 0
            pokeApiId: numPokedex
          };
        });

        // Ordenamos por número correlativo de Pokédex
        this.listaPokemon.sort((a, b) => a.pokeApiId - b.pokeApiId);

        this.listaFiltrada = [...this.listaPokemon];

        // Seleccionamos el primer elemento por defecto de forma segura
        if (this.listaFiltrada.length > 0) {
          this.pokemonSeleccionado = this.listaFiltrada[0].id;
          this.idOriginalSeleccionado = this.listaFiltrada[0].idOriginal;
        }

        this.cdr.detectChanges();
        console.log("Catálogo unificado listo para gestión global.");
      },
      error: (error) => {
        console.error('Error al conectar con el backend de administración:', error);
      }
    });
  }

  filtrar() {
    const busqueda = this.textoBusqueda.toLowerCase().trim();
    if (!busqueda) {
      this.listaFiltrada = [...this.listaPokemon];
    } else {
      this.listaFiltrada = this.listaPokemon.filter(p =>
        p.nombre.toLowerCase().includes(busqueda) ||
        p.id.includes(busqueda)
      );
    }
  }

  seleccionarPokemon(p: any) {
    this.pokemonSeleccionado = p.id;
    this.idOriginalSeleccionado = p.idOriginal; // Guardará el ID seguro (ej: 2 para Ivysaur)
    console.log(`Seleccionado: ${p.nombre} | DB ID asignado: ${p.idOriginal} | Pokédex: #${p.id}`);
  }

  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }

  irADetalles() {
    // CAMBIO: Buscamos el objeto seleccionado en la lista para obtener su pokeApiId real
    const pokemon = this.listaPokemon.find(p => p.idOriginal === this.idOriginalSeleccionado);

    if (pokemon && pokemon.pokeApiId > 0) {
      console.log(`Navegando a detalles con Pokédex ID: ${pokemon.pokeApiId}`);

      // Enviamos el pokeApiId en lugar del ID de base de datos
      this.router.navigate(['/pokemon-detalle'], {
        queryParams: { id: pokemon.pokeApiId }
      });
    } else {
      alert("Por favor, selecciona un Pokémon válido de la lista.");
    }
  }
  cerrarSesion() {
    this.authAdminService.cerrarSesionAdmin();
    this.router.navigate(['/login-administrador']);
  }
}
