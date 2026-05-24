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
  pokemonSeleccionado: number = 0;
  listaPokemon: any[] = [];
  listaFiltrada: any[] = [];

  ngOnInit() {
    this.cargarPokemonesDesdeBackend();
  }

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

  filtrar() {
    const busqueda = this.textoBusqueda.toLowerCase().trim();
    this.listaFiltrada = this.listaPokemon.filter(p =>
      p.nombre.toLowerCase().includes(busqueda) ||
      p.pokeApiId.toString().includes(busqueda)
    );
  }

  seleccionarPokemon(p: any) {
    this.pokemonSeleccionado = p.pokeApiId;
  }

  irADetalles() {
    if (this.pokemonSeleccionado > 0) {
      this.router.navigate(['/pokemon-detalle'], {
        queryParams: { pokeApiId: this.pokemonSeleccionado }
      });
    }
  }

  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }
  cerrarSesion() {
    this.authAdminService.cerrarSesionAdmin();
    this.router.navigate(['/login-administrador']);
  }

}
