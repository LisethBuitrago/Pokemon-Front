import {
  Component,
  HostListener,
  inject,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';

import { Router } from '@angular/router';

import { JuegoService } from '../services/juego.service';
import { UsuarioService } from '../services/usuario.service';
import { PokemonService } from '../services/pokemon.service';
import { CombateService } from '../services/combate.service';

import { PokemonModel } from '../models/pokemon.model';

@Component({
  selector: 'app-zona-captura',
  standalone: false,
  templateUrl: './zona-captura.html',
  styleUrl: './zona-captura.css',
})
export class ZonaCaptura implements OnInit, OnDestroy {
  private router = inject(Router);
  private juegoService = inject(JuegoService);
  private usuarioService = inject(UsuarioService);
  private pokemonService = inject(PokemonService);
  private combateService = inject(CombateService);
  private cd = inject(ChangeDetectorRef);

  pokeball: string = '/pokeball.png';

  faseActual: 'exploracion' | 'batalla' = 'exploracion';
  subFaseBatalla: 'menu' | 'ataques' = 'menu';

  spritePersonajeMujer =
    'https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/green_manga_by_miused_dfz6h8l_ntt5ih';

  spritePersonajeHombre =
    'https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/overworld_sprite_template_for_pokemon_games_by_cynthiacelestic_d8h0v36_cpg5j4';

  spriteActual = '';

  paso = 32;
  anchoMapa = 1024;
  altoMapa = 768;
  anchoVista = 800;
  altoVista = 600;

  pX = 512;
  pY = 384;

  camaraX = 0;
  camaraY = 0;

  spriteX = 0;
  spriteY = 0;

  estaMoviendose = false;
  velocidadPaso = 100;

  anchoFrame = 32;
  altoFrame = 48;

  frameX = 0;
  frameY = 0;

  posicionFondo = '0px 0px';

  private intervaloCelular: any = null;

  pokemonSalvaje: any = null;

  equipoJugador: PokemonModel[] = [];

  pokemonActivo: any = null;

  logsBatalla: string[] = [];

  turnoJugador = true;

  menuAbierto = true;

  animacionCaptura = false;

  transicionOscura = false;

  menuStartAbierto = false;

  pokemonCapturadoExitosamente = false;

  opcionesMenu: string[] = ['POKÉDEX', 'POKÉMON', 'MOCHILA', 'PC DE BILL', 'ENTRENADOR', 'SALIR'];

  menuSeleccionado: number = 0;

  colisiones: number[][] = [];

  ngOnInit(): void {
    this.spriteActual =
      this.juegoService.generoSeleccionado === 'mujer'
        ? this.spritePersonajeMujer
        : this.spritePersonajeHombre;

    this.actualizarPosicion();

    this.actualizarSprite();

    this.cargarEquipoLocal();
  }

  cargarEquipoLocal() {
    const rawData = localStorage.getItem('equipoPokemonActive');

    if (rawData) {
      this.equipoJugador = JSON.parse(rawData);
    } else {
      this.equipoJugador = [
        {
          pokeApiId: 25,
          apodo: 'Pikachu',
          nivel: 20,
          experienciaAcumulada: 0,
          saludActual: 60,
          saludMaxima: 60,
          nombreAtaque1: 'Impactrueno',
          nombreAtaque2: 'Rayo',
          nombreAtaque3: 'Gruñido',
          nombreAtaque4: 'Ataque Rápido',
          estado: 'OK',
          ataque: 55,
          defensa: 40,
          velocidad: 90,
          tipos: ['ELECTRIC'],
        },
      ];

      localStorage.setItem('equipoPokemonActive', JSON.stringify(this.equipoJugador));
    }

    this.equipoJugador = this.equipoJugador.map((p: any) => ({
      ...p,

      apodo: p.apodo || p.nombre || 'Pokémon',

      nombreAtaque1: p.nombreAtaque1 || 'Placaje',

      nombreAtaque2: p.nombreAtaque2 || 'Gruñido',

      nombreAtaque3: p.nombreAtaque3 || 'Ataque Rápido',

      nombreAtaque4: p.nombreAtaque4 || 'Protección',

      ataque: p.ataque || 10,

      defensa: p.defensa || 10,

      velocidad: p.velocidad || 10,

      saludActual:
        p.saludActual ??
        p.hpActual ??
        50,

      saludMaxima:
        p.saludMaxima ??
        p.hpMax ??
        50,

      estado: p.estado || 'OK',

      tipos: p.tipos || ['NORMAL'],
    }));

    const primerPokemonVivo = this.equipoJugador.find((p) => p.saludActual > 0);

    this.pokemonActivo = primerPokemonVivo || this.equipoJugador[0];

    console.log('EQUIPO:', this.equipoJugador);

    console.log('POKEMON ACTIVO:', this.pokemonActivo);

    console.log('ATAQUES:', this.obtenerAtaques(this.pokemonActivo));
  }

  @HostListener('window:keydown', ['$event'])
  moverse(event: KeyboardEvent) {
    if (this.faseActual === 'batalla' || this.menuStartAbierto) return;

    this.procesarDireccion(event.key.toLowerCase());
  }

  procesarDireccion(tecla: string) {
    if (this.estaMoviendose || this.faseActual === 'batalla' || this.menuStartAbierto) return;

    let proximoX = this.pX;
    let proximoY = this.pY;

    switch (tecla) {
      case 'w':
      case 'arrowup':
        proximoY -= this.paso;
        this.frameY = 3;
        break;

      case 's':
      case 'arrowdown':
        proximoY += this.paso;
        this.frameY = 0;
        break;

      case 'a':
      case 'arrowleft':
        proximoX -= this.paso;
        this.frameY = 1;
        break;

      case 'd':
      case 'arrowright':
        proximoX += this.paso;
        this.frameY = 2;
        break;

      default:
        return;
    }

    this.estaMoviendose = true;

    this.pX = proximoX;
    this.pY = proximoY;

    this.frameX = (this.frameX + 1) % 4;

    this.actualizarSprite();

    this.actualizarPosicion();

    if (Math.random() < 0.12) {
      this.generarCombateSalvaje();
    }

    setTimeout(() => {
      this.estaMoviendose = false;
    }, this.velocidadPaso);
  }

  generarCombateSalvaje() {
    this.estaMoviendose = true;

    const idsPoseidos = this.equipoJugador.map((p: any) => p.pokeApiId);

    let idAleatorio: number;

    do {
      idAleatorio = Math.floor(Math.random() * 151) + 1;
    } while (idsPoseidos.includes(idAleatorio));

    this.pokemonService.obtenerPokemonSalvaje(idAleatorio).subscribe({
      next: (respuesta) => {
        const data = respuesta.body;

        let ataques = ['Placaje'];

        if (data.listaMovimientos?.length > 0) {
          ataques = data.listaMovimientos
            .slice(0, 4)
            .map((m: any) => m.informacionMovimiento.nombre);
        }

        let hp = 50;
        let atk = 10;
        let def = 10;
        let vel = 10;

        if (data.estadisticas) {
          data.estadisticas.forEach((e: any) => {
            if (e.informacionEstadistica.nombre === 'hp') {
              hp = e.valorBase;
            }

            if (e.informacionEstadistica.nombre === 'attack') {
              atk = e.valorBase;
            }

            if (e.informacionEstadistica.nombre === 'defense') {
              def = e.valorBase;
            }

            if (e.informacionEstadistica.nombre === 'speed') {
              vel = e.valorBase;
            }
          });
        }

        this.pokemonSalvaje = {
          pokeApiId: data.id,

          apodo: data.nombre.charAt(0).toUpperCase() + data.nombre.slice(1),

          nivel: Math.floor(Math.random() * 10) + 5,

          experienciaAcumulada: 0,

          saludActual: hp,
          saludMaxima: hp,

          nombreAtaque1: ataques[0] || 'Placaje',
          nombreAtaque2: ataques[1] || 'Placaje',
          nombreAtaque3: ataques[2] || 'Placaje',
          nombreAtaque4: ataques[3] || 'Placaje',

          ataque: atk,
          defensa: def,
          velocidad: vel,

          tipos: data.listaTipos?.map((t: any) => t.informacionTipo.nombreTipo.toUpperCase()) || [
            'NORMAL',
          ],

          estado: 'OK',
        };

        if (!this.pokemonActivo) {
          this.cargarEquipoLocal();
        }

        this.faseActual = 'batalla';

        this.subFaseBatalla = 'menu';

        this.turnoJugador = true;

        this.logsBatalla = [
          `¡Un ${this.pokemonSalvaje.apodo} salvaje apareció!`,
          `¡Adelante, ${this.pokemonActivo?.apodo || 'Pokémon'}!`,
        ];

        console.log('POKEMON ACTIVO:', this.pokemonActivo);

        console.log('ATAQUES JUGADOR:', this.obtenerAtaques(this.pokemonActivo));

        this.estaMoviendose = false;

        this.cd.detectChanges();
      },

      error: (err) => {
        console.error(err);

        this.estaMoviendose = false;

        this.cd.detectChanges();
      },
    });
  }

  cambiarSubFase(fase: 'menu' | 'ataques') {
    this.subFaseBatalla = fase;
  }

  obtenerAtaques(pokemon: any): string[] {
    if (!pokemon) return [];

    return [
      pokemon.nombreAtaque1,
      pokemon.nombreAtaque2,
      pokemon.nombreAtaque3,
      pokemon.nombreAtaque4,
    ].filter((ataque) => ataque && ataque !== 'null' && ataque !== 'undefined');
  }

  ejecutarMovimientoAtaque(ataque: string) {
    if (
      !this.turnoJugador ||
      !this.pokemonActivo ||
      !this.pokemonSalvaje
    ) {
      return;
    }

    this.turnoJugador = false;

    this.logsBatalla.unshift(`¡${this.pokemonActivo.apodo} usó ${ataque}!`);

    this.turnoJugador = false;

    const payload = {
      nivel: this.pokemonActivo.nivel,
      atk: this.pokemonActivo.ataque || 10,
      def: this.pokemonSalvaje.defensa || 10,
      tipoAtk: this.pokemonActivo.tipos?.[0]?.toLowerCase() || 'normal',
      tipoDef: this.pokemonSalvaje.tipos?.[0]?.toLowerCase() || 'normal',
    };

    this.combateService.calcularDanio(payload).subscribe({
      next: (respuesta: any) => {
        const danio =
          typeof respuesta === 'number' ? respuesta : respuesta.danio || respuesta.damage || 10;

        this.pokemonSalvaje.saludActual = Math.max(0, this.pokemonSalvaje.saludActual - danio);

        this.logsBatalla.unshift(`¡Hiciste ${danio} puntos de daño!`);

        this.cd.detectChanges();

        if (this.pokemonSalvaje.saludActual <= 0) {
          this.logsBatalla.unshift(`¡${this.pokemonSalvaje.apodo} fue derrotado!`);

          this.cd.detectChanges();

          setTimeout(() => {
            this.finalizarCombate();
          }, 2000);
        } else {
          setTimeout(() => {
            this.ejecutarTurnoRival();
          }, 1500);
        }
      },

      error: (err) => {
        console.error('ERROR CALCULANDO DAÑO:', err);

        this.turnoJugador = true;

        this.cd.detectChanges();
      },
    });
  }

  ejecutarTurnoRival() {
    if (!this.pokemonSalvaje || !this.pokemonActivo) {
      return;
    }

    const ataquesRival = this.obtenerAtaques(this.pokemonSalvaje);

    const ataque = ataquesRival[Math.floor(Math.random() * ataquesRival.length)];

    this.logsBatalla.unshift(`¡${this.pokemonSalvaje.apodo} usó ${ataque}!`);

    const payload = {
      nivel: this.pokemonSalvaje.nivel,
      atk: this.pokemonSalvaje.ataque || 10,
      def: this.pokemonActivo.defensa || 10,
      tipoAtk: this.pokemonSalvaje.tipos?.[0]?.toLowerCase() || 'normal',
      tipoDef: this.pokemonActivo.tipos?.[0]?.toLowerCase() || 'normal',
    };

    this.combateService.calcularDanio(payload).subscribe({
      next: (respuesta: any) => {
        const danio =
          typeof respuesta === 'number' ? respuesta : respuesta.danio || respuesta.damage || 10;

        this.pokemonActivo.saludActual = Math.max(0, this.pokemonActivo.saludActual - danio);

        this.logsBatalla.unshift(`¡Recibiste ${danio} puntos de daño!`);

        localStorage.setItem('equipoPokemonActive', JSON.stringify(this.equipoJugador));

        this.cd.detectChanges();

        if (this.pokemonActivo.saludActual <= 0) {
          this.procesarDebilitamiento();
        } else {
          this.turnoJugador = true;

          this.subFaseBatalla = 'menu';

          this.cd.detectChanges();
        }
      },

      error: (err) => {
        console.error('ERROR TURNO RIVAL:', err);

        this.turnoJugador = true;

        this.cd.detectChanges();
      },
    });
  }

  procesarDebilitamiento() {
    this.logsBatalla.unshift(`¡${this.pokemonActivo.apodo} se debilitó!`);

    const siguientePokemon = this.equipoJugador.find((p) => p.saludActual > 0);

    if (siguientePokemon) {
      setTimeout(() => {
        this.pokemonActivo = siguientePokemon;

        this.logsBatalla.unshift(`¡Adelante, ${this.pokemonActivo.apodo}!`);

        this.turnoJugador = true;

        this.cambiarSubFase('menu');

        this.cd.detectChanges();
      }, 1500);
    } else {
      setTimeout(() => {
        this.logsBatalla.unshift('¡No te quedan Pokémon! Has perdido.');

        this.cd.detectChanges();

        setTimeout(() => this.finalizarCombate(), 2000);
      }, 1500);
    }
  }

  lanzarPokeball() {
    this.animacionCaptura = true;

    const sonidoCaptura = new Audio('/obtonerpokemon.mp3');

    sonidoCaptura.volume = 0.5;

    sonidoCaptura.play();

    this.logsBatalla.unshift('¡Lanzaste una Pokéball!');

    setTimeout(() => {
      this.animacionCaptura = false;

      const idUsuario = Number(localStorage.getItem('idUsuario')) || 1;

      this.pokemonService
        .capturarPokemon(
          this.pokemonSalvaje.pokeApiId,
          this.pokemonSalvaje.apodo,
          this.pokemonSalvaje.nivel,
          0,
          this.pokemonSalvaje.saludActual,
          this.pokemonSalvaje.saludMaxima,
          this.pokemonSalvaje.nombreAtaque1,
          this.pokemonSalvaje.nombreAtaque2,
          this.pokemonSalvaje.nombreAtaque3,
          this.pokemonSalvaje.nombreAtaque4,
          'OK',
          idUsuario,
          this.pokemonSalvaje.ataque,
          this.pokemonSalvaje.defensa,
          this.pokemonSalvaje.velocidad,
        )
        .subscribe({
          next: () => {
            this.equipoJugador.push(this.pokemonSalvaje);

            localStorage.setItem('equipoPokemonActive', JSON.stringify(this.equipoJugador));

            this.pokemonCapturadoExitosamente = true;

            this.logsBatalla.unshift(`¡${this.pokemonSalvaje.apodo} fue capturado exitosamente!`);

            this.cd.detectChanges();
          },

          error: () => {
            this.logsBatalla.unshift('¡El Pokémon escapó!');

            setTimeout(() => {
              this.ejecutarTurnoRival();
            }, 1000);
          },
        });
    }, 700);
  }

  intentarHuida() {
    this.logsBatalla.unshift('¡Escapaste sin problemas!');

    setTimeout(() => {
      this.finalizarCombate();
    }, 1000);
  }

  finalizarCombate() {
    this.transicionOscura = true;

    setTimeout(() => {
      this.faseActual = 'exploracion';

      this.pokemonSalvaje = null;

      this.transicionOscura = false;

      this.pokemonCapturadoExitosamente = false;

      this.logsBatalla = [];

      this.cd.detectChanges();
    }, 2000);
  }

  iniciarMovimientoCelular(tecla: string) {
    this.intervaloCelular = setInterval(() => {
      this.procesarDireccion(tecla);
    }, this.velocidadPaso);
  }

  detenerMovimientoCelular() {
    clearInterval(this.intervaloCelular);
  }

  actualizarSprite() {
    this.posicionFondo = `${-(this.frameX * this.anchoFrame)}px ${-(
      this.frameY * this.altoFrame
    )}px`;
  }

  actualizarPosicion() {
    this.camaraX = Math.max(
      0,
      Math.min(this.anchoMapa - this.anchoVista, this.pX - this.anchoVista / 2),
    );

    this.camaraY = Math.max(
      0,
      Math.min(this.altoMapa - this.altoVista, this.pY - this.altoVista / 2),
    );

    this.spriteX = this.pX - this.camaraX;

    this.spriteY = this.pY - this.camaraY;
  }

  ngOnDestroy(): void {
    this.detenerMovimientoCelular();
  }

  toggleMenuStart() {
    this.menuStartAbierto = !this.menuStartAbierto;
  }
}
