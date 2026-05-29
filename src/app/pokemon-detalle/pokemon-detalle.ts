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

        this.pokemonService.obtenerEspecieAdmin(Number(pokeApiId)).subscribe({
          next: (respuesta) => {
            const datos = respuesta.body;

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
}
