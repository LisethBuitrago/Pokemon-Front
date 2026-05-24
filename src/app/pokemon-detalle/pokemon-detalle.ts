import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PokemonService } from '../services/pokemon.service';

/**
 * Componente encargado de mostrar y administrar
 * la información detallada de un Pokémon.
 * Permite consultar, actualizar y eliminar
 * especies desde el catálogo.
 */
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

  /**
   * Inicializa el componente y obtiene los datos
   * del Pokémon según el parámetro recibido en la ruta.
   */
  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      const pokeApiId = params['pokeApiId'];

      if (pokeApiId) {
        console.log(`Solicitando al catálogo maestro los datos para el ID: ${pokeApiId}`);

        this.pokemonService.obtenerEspecieAdmin(Number(pokeApiId)).subscribe({
          next: (respuesta) => {
            const datos = respuesta.body;
            console.log("DATOS QUE LLEGAN AL DETALLE:", datos);

            this.pokemon = {
              pokeApiId: datos.pokeApiId,
              nombreEspecie: (datos.apodo || 'SIN NOMBRE').toUpperCase(),
              nivelBase: (datos.nivel !== undefined ? datos.nivel : 5),
              estadoEspecie: (datos.estado || 'OK'),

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

  /**
   * Regresa a la pantalla de administración de Pokémon.
   */
  volver() {
    this.router.navigate(['/admin-pokemon']);
  }

  /**
   * Actualiza la configuración del Pokémon
   * y guarda los cambios realizados.
   */
  actualizar() {
    if (!this.pokemon) return;

    const dataEnvio = {
      pokeApiId: this.pokemon.pokeApiId,
      apodo: this.pokemon.nombreEspecie,
      nivel: Number(this.pokemon.nivelBase),
      estado: this.pokemon.estadoEspecie
    };

    console.log("Enviando al servidor:", dataEnvio);

    this.pokemonService.actualizarConfiguracion(dataEnvio).subscribe({
      next: (response) => {
        alert("¡Configuración global guardada con éxito!");
        this.volver();
      },
      error: (err) => {
        console.error("Error detallado:", err);
        alert("Error al guardar. Revisa la consola.");
      }
    });
  }

  /**
   * Elimina una especie de Pokémon
   * del catálogo después de confirmación.
   */
  desactivar() {
    if (!this.pokemon) return;

    if (confirm(`¿Deseas eliminar permanentemente la especie ${this.pokemon.nombreEspecie} del catálogo?`)) {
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
