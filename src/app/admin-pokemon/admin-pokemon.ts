import { Component, inject, OnInit } from '@angular/core';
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

  textoBusqueda: string = '';
  pokemonSeleccionado: string = '';
  listaPokemon: any[] = [];
  listaFiltrada: any[] = [];

  ngOnInit() {
    this.cargarPokemonesDesdeBackend();
  }

  cargarPokemonesDesdeBackend() {
    this.pokemonService.mostrarTodos().subscribe({
      next: (respuesta) => {
        const pokemonesBackend = respuesta.body || respuesta || [];

        this.listaPokemon = pokemonesBackend.map((p: any) => {
          const idReal = p.pokeApiId || p.id || 0;
          return {
            id: idReal ? idReal.toString().padStart(3, '0') : '000',
            genero: idReal % 2 === 0 ? '♂' : '♀',
            nombre: (p.apodo || p.nombre || 'SIN NOMBRE').toUpperCase(),
            tipos: p.estado ? [p.estado.toUpperCase()] : ['NORMAL'],
            activo: true,
            idOriginal: idReal
          };
        });

        this.listaFiltrada = [...this.listaPokemon];

        if (this.listaPokemon.length > 0) {
          this.pokemonSeleccionado = this.listaPokemon[0].id;
        }
      },
      error: (error) => {
        console.error('Error al conectar con el backend:', error);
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

  seleccionarPokemon(id: string) {
    this.pokemonSeleccionado = id;
  }

  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }

  irADetalles() {
    const seleccionado = this.listaPokemon.find(p => p.id === this.pokemonSeleccionado);
    if (seleccionado) {
      this.router.navigate(['/admin-pokemon-detalle'], { queryParams: { id: seleccionado.idOriginal } });
    }
  }

  cerrarSesion() {
    let audio = new Audio('botones.mp3');
    audio.play().catch((e) => console.log('Audio error'));
    this.authAdminService.cerrarSesionAdmin();
    this.router.navigate(['/login-administrador']);
  }
}
