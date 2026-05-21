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
      const id = params['id']; // Recibe el ID de la Pokédex que envió la tabla

      if (id) {
        console.log(`Solicitando al backend los datos para el ID de la Pokédex: ${id}`);

        // AQUI USAMOS EL NUEVO MÉTODO DEL SERVICIO
        this.pokemonService.obtenerPorPokedexId(Number(id)).subscribe({
          next: (respuesta) => {
            const datosCrudos = respuesta.body || respuesta;
            console.log("Datos reales recibidos del backend:", datosCrudos);

            this.pokemon = {
              id: datosCrudos.id, // ID de la tabla en BD para los envíos PUT
              pokeApiId: datosCrudos.pokeApiId || 0, // ID de la Pokédex
              nombreEspecie: (datosCrudos.nombre || datosCrudos.apodo || 'SIN NOMBRE').toUpperCase(),
              nivelBase: datosCrudos.nivel || 5,
              estadoEspecie: datosCrudos.estado || 'OK',
              saludBase: datosCrudos.saludMaxima || 100,
              ataqueBase: datosCrudos.ataque || 0,
              defensaBase: datosCrudos.defensa || 0,
              velocidadBase: datosCrudos.velocidad || 0,
              nombreAtaque1: datosCrudos.nombreAtaque1 || '---',
              nombreAtaque2: datosCrudos.nombreAtaque2 || '---',
              nombreAtaque3: datosCrudos.nombreAtaque3 || '---',
              nombreAtaque4: datosCrudos.nombreAtaque4 || '---',
              tipos: Array.isArray(datosCrudos.tipos) ? datosCrudos.tipos : [datosCrudos.estado || 'NORMAL']
            };

            this.cdr.detectChanges();
          },
          error: (err) => console.error("Error al cargar los detalles:", err)
        });
      }
    });
  }

  volver() {
    this.router.navigate(['/admin-pokemon']);
  }

  actualizar() {
    if (!this.pokemon) return;

    console.log("Actualizando cambios generales en base al ID único...", this.pokemon);

    this.pokemonService.actualizarPokemon(
      this.pokemon.id,
      this.pokemon.nombreEspecie,
      this.pokemon.nivelBase,
      0,
      this.pokemon.saludBase,
      this.pokemon.saludBase,
      this.pokemon.nombreAtaque1,
      this.pokemon.nombreAtaque2,
      this.pokemon.nombreAtaque3,
      this.pokemon.nombreAtaque4,
      this.pokemon.estadoEspecie
    ).subscribe({
      next: () => {
        alert(`¡Cambios guardados con éxito para ${this.pokemon.nombreEspecie}!`);
        this.volver();
      },
      error: (err) => {
        console.error(err);
        alert("Error al guardar la configuración.");
      }
    });
  }

  desactivar() {
    if (!this.pokemon) return;

    if (confirm(`¿Deseas eliminar permanentemente la especie ${this.pokemon.nombreEspecie}?`)) {
      this.pokemonService.liberarPokemon(this.pokemon.id).subscribe({
        next: () => {
          alert("Especie eliminada con éxito.");
          this.volver();
        },
        error: (err) => console.error(err)
      });
    }
  }
}
