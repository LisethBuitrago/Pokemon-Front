import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PokemonService } from '../services/pokemon.service';

@Component({
  selector: 'app-pokemon-detalle',
  standalone: false,
  templateUrl: './pokemon-detalle.html',
  styleUrls: ['./pokemon-detalle.css'],
})
export class PokemonDetalle implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private pokemonService = inject(PokemonService);
  private cdr = inject(ChangeDetectorRef);

  pokemon: any = null;

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      // Usamos pokeApiId como identificador único para el flujo de Admin
      const pokeApiId = params['pokeApiId'];

      if (pokeApiId) {
        console.log(`Solicitando al catálogo maestro los datos para el ID: ${pokeApiId}`);

        this.pokemonService.obtenerEspecieAdmin(Number(pokeApiId)).subscribe({
          next: (respuesta) => {
            const datos = respuesta.body;
            console.log("Datos recibidos del catálogo maestro:", datos);

            this.pokemon = {
              pokeApiId: datos.pokeApiId,
              nombreEspecie: (datos.apodo || 'SIN NOMBRE').toUpperCase(),
              nivelBase: 5,
              estadoEspecie: 'OK',

              saludBase: datos.saludMaxima || 0,
              ataqueBase: datos.ataque || 0,
              defensaBase: datos.defensa || 0,
              velocidadBase: datos.velocidad || 0,

              nombreAtaque1: datos.nombreAtaque1 || '---',
              nombreAtaque2: datos.nombreAtaque2 || '---',
              nombreAtaque3: datos.nombreAtaque3 || '---',
              nombreAtaque4: datos.nombreAtaque4 || '---',

              tipos: Array.isArray(datos.tipos) ? datos.tipos : ['NORMAL']
            };

            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error("Error al cargar los detalles del catálogo:", err);
            alert("No se pudo cargar la información del Pokémon desde el catálogo.");
          }
        });
      }
    });
  }
  volver() {
    this.router.navigate(['/admin-pokemon']);
  }

  actualizar() {
    if (!this.pokemon) return;

    // Mapeamos los campos de tu pantalla al DTO que espera el back
    const dataEnvio = {
      pokeApiId: this.pokemon.pokeApiId,
      apodo: this.pokemon.nombreEspecie,
      nivel: this.pokemon.nivelBase,
      estado: this.pokemon.estadoEspecie,
      // ... agrega los demás campos necesarios
    };

    this.pokemonService.actualizarConfiguracion(dataEnvio).subscribe({
      next: () => {
        alert("¡Configuración global guardada con éxito!");
        this.volver();
      },
      error: (err) => alert("Error al guardar: " + err.message)
    });
  }
  desactivar() {
    if (!this.pokemon) return;

    if (confirm(`¿Deseas eliminar permanentemente la especie ${this.pokemon.nombreEspecie} del catálogo?`)) {
      // Llamada al método de liberación (o desactivación de catálogo)
      this.pokemonService.liberarPokemon(this.pokemon.pokeApiId).subscribe({
        next: () => {
          alert("Especie eliminada del catálogo con éxito.");
          this.volver();
        },
        error: (err) => {
          console.error(err);
          alert("Error al eliminar la especie.");
        }
      });
    }
  }

}
