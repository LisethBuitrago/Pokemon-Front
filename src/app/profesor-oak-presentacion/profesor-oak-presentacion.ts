import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { JuegoService } from '../services/juego.service';
import { UsuarioService } from '../services/usuario.service';
import { PokemonService } from '../services/pokemon.service';

/**
 * Componente encargado de gestionar la introducción
 * del Profesor Oak. Permite seleccionar personaje,
 * elegir el Pokémon inicial y controlar las transiciones
 * de la presentación.
 */
@Component({
  selector: 'app-profesor-oak-presentacion',
  standalone: false,
  templateUrl: './profesor-oak-presentacion.html',
  styleUrl: './profesor-oak-presentacion.css',
})
export class ProfesorOakPresentacion implements OnInit, OnDestroy {

  profesor = "https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/Professor_Oak7-removebg-preview_mnwi8o";
  enemigo = "https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/what-the-heck-is-on-garys-hand-v0-wl8in652c23f1-removebg-preview_hug9aa";
  personajeHombre = "https://i.redd.it/pok%C3%A9mon-master-red-pok%C3%A9mon-v0-riknikgp1rgd1.png?width=206&format=png&auto=webp&s=72aabfa02e8332cfc1c637e0267c8985c78db0df";
  personajeMujer = "https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/4460162_orig-removebg-preview_wlntbp";
  pokeball = "/pokeball.png";

  mensajeActual = 1;
  personajeVisible = 'oak';
  musicaOak = new Audio();
  sonidoPokebola = new Audio();

  iniciandoTransicion = false;
  pokemonElegidoImagen = '';

  constructor(
    private router: Router,
    private cd: ChangeDetectorRef,
    private juegoService: JuegoService,
    private usuarioService: UsuarioService,
    private pokemonService: PokemonService,
  ) {}

  /**
   * Inicializa el componente y configura
   * música, sonidos y mensajes iniciales.
   */
  ngOnInit() {
    this.musicaOak.src = 'Welcome.mp3';
    this.musicaOak.loop = true;
    this.musicaOak.load();
    this.musicaOak.volume = 0.5;

    this.sonidoPokebola.src = 'item.mp3';
    this.sonidoPokebola.load();
    this.sonidoPokebola.volume = 0.7;

    this.musicaOak.play().catch(error => console.log(error));

    setTimeout(() => { this.mensajeActual = 2; this.cd.detectChanges(); }, 5000);
    setTimeout(() => { this.mensajeActual = 3; this.cd.detectChanges(); }, 10000);
  }

  /**
   * Procesa la selección del personaje
   * realizada por el usuario.
   *
   * @param genero Género seleccionado.
   */
  elegirPersonaje(genero: string) {
    this.juegoService.generoSeleccionado = genero;
    localStorage.setItem('generoUsuario', genero);
    this.usuarioService.actualizarGenero(genero).subscribe({
      next: (res) => console.log('Personaje guardado:', res),
      error: (err) => console.error('Error al guardar personaje', err)
    });

    this.personajeVisible = genero;
    this.mensajeActual = 4;
    this.cd.detectChanges();

    setTimeout(() => {
      this.personajeVisible = 'oak';
      this.mensajeActual = 5;
      this.cd.detectChanges();
    }, 5000);

    setTimeout(() => { this.mensajeActual = 6; this.cd.detectChanges(); }, 10000);
    setTimeout(() => { this.mensajeActual = 7; this.cd.detectChanges(); }, 15000);

    setTimeout(() => {
      this.mensajeActual = 8;
      this.personajeVisible = 'enemigo';
      this.cd.detectChanges();
    }, 20000);

    setTimeout(() => {
      this.mensajeActual = 9;
      this.personajeVisible = 'ninguno';
      this.cd.detectChanges();
    }, 25000);
  }

  /**
   * Procesa la selección del Pokémon inicial
   * realizada por el jugador.
   *
   * @param tipoPokemon Tipo de Pokémon seleccionado.
   */
  elegirPokemon(tipoPokemon: string) {

    if (this.mensajeActual !== 9) {
      return;
    }

    this.sonidoPokebola.currentTime = 0;
    this.sonidoPokebola.play();

    switch(tipoPokemon) {

      case 'planta':
        this.pokemonElegidoImagen =
          'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png';
        break;

      case 'fuego':
        this.pokemonElegidoImagen =
          'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png';
        break;

      case 'agua':
        this.pokemonElegidoImagen =
          'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png';
        break;
    }

    this.pokemonService.elegirStarter(tipoPokemon)
      .subscribe({

        next: (res) => {

          console.log('Starter guardado');

          setTimeout(() => {
            this.pokemonElegidoImagen = '';
            this.personajeVisible = 'oak';
            this.mensajeActual = 10;
            this.cd.detectChanges();

            setTimeout(() => {
              this.iniciandoTransicion = true;
              this.cd.detectChanges();

              setTimeout(() => {
                this.router.navigate(['/mapa-principal']);
              }, 1500);

            }, 2500);

          }, 1200);

        },
        error: (err) => {
          console.error('Error guardando starter', err);
        }

      });
  }

  /**
   * Libera recursos y detiene la música
   * al destruir el componente.
   */
  ngOnDestroy() {
    if (this.musicaOak) {
      this.musicaOak.pause();
    }
  }
}
