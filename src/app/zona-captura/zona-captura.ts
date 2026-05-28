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
/**
 * Componente encargado de gestionar la zona de captura.
 * Controla la exploración, encuentros salvajes,
 * combates, captura de Pokémon y movimiento del jugador.
 */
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
  musicaMapa = new Audio('/zonacaptura.mp3');
  musicaPelea = new Audio('/pelea.mp3');
  musicaIniciada = false;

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

  colisiones: number[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,],
    [1, 1, 1, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 1, 1, 1, 1, 1, 1,],
    [1, 1, 1, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 1, 1, 1, 1, 1, 1,],
    [1, 1, 1, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 1, 1, 1, 1, 1, 1,],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 1, 1,],
    [3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 1, 1,],
    [1, 1, 1, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 1,],
    [1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 1,],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 1,],
    [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 1,],
    [1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 1,],
    [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 1,],
    [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 1,],
    [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 1,],
    [1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 1,],
    [1, 1, 1, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 1, 1, 1,],
    [3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 3, 3, 3, 3, 2, 2, 2, 1, 1, 1,],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 3, 3, 3, 3, 2, 2, 2, 1, 1, 1,],
    [1, 1, 1, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,],
    [1, 1, 1, 1, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 4, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,],
  ];
  /**
   * Inicializa el componente y configura
   * recursos, sprites y datos iniciales.
   */
  ngOnInit(): void {

    const generoGuardado = this.juegoService.generoSeleccionado || localStorage.getItem('generoUsuario') || 'hombre';
    this.spriteActual =
      generoGuardado === 'mujer'
        ? this.spritePersonajeMujer
        : this.spritePersonajeHombre;

    this.actualizarPosicion();
    this.actualizarSprite();
    this.cargarEquipoLocal();
    this.musicaMapa.loop = true;
    this.musicaMapa.volume = 0.3;
    this.musicaPelea.loop = true;
    this.musicaPelea.volume = 0.3
  }

  /**
   * Carga el equipo Pokémon del usuario.
   */
  cargarEquipoLocal() {
    const idUsuario = Number(localStorage.getItem('idUsuario')) || 1;

    this.pokemonService.buscarPorEntrenador(idUsuario).subscribe({
      next: (respuesta: any) => {
        this.equipoJugador = (respuesta.body || []).map((p: any) => ({
          ...p,

          apodo: p.apodo || 'Pokémon',

          nombreAtaque1: p.nombreAtaque1 || 'Placaje',

          nombreAtaque2: p.nombreAtaque2 || 'Gruñido',

          nombreAtaque3: p.nombreAtaque3 || 'Ataque Rápido',

          nombreAtaque4: p.nombreAtaque4 || 'Protección',

          ataque: p.ataque || 15,

          defensa: p.defensa || 15,

          velocidad: p.velocidad || 15,

          saludActual: p.saludActual ?? 100,

          saludMaxima: p.saludMaxima ?? 100,

          estado: p.estado || 'OK',

          tipos: p.tipos || ['NORMAL'],
        }));

        this.pokemonActivo =
          this.equipoJugador.find((p) => p.saludActual > 0) || this.equipoJugador[0];

        this.cd.detectChanges();
      },

      error: (err) => {
        console.error('ERROR CARGANDO EQUIPO:', err);
      },
    });
  }
  /**
   * Detecta eventos del teclado y procesa
   * el movimiento del personaje.
   *
   * @param event Evento generado por el teclado.
   */
  @HostListener('window:keydown', ['$event'])
  moverse(event: KeyboardEvent) {
    if (this.faseActual === 'batalla' || this.menuStartAbierto) return;

    this.procesarDireccion(event.key.toLowerCase());
  }

  /**
   * Procesa una dirección de movimiento y gestiona colisiones.
   * Verifica la matriz de colisiones antes de permitir que el personaje avance.
   *
   * @param tecla Tecla presionada.
   */
  procesarDireccion(tecla: string) {

    if (!this.musicaIniciada) {
      this.musicaMapa.play().catch(err => console.log('Autoplay bloqueado por el navegador', err));
      this.musicaIniciada = true;
    }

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

    const filaFutura = Math.floor(proximoY / this.paso);
    const columnaFutura = Math.floor(proximoX / this.paso);
    const valorZonaFutura = this.colisiones[filaFutura]?.[columnaFutura];

    if (valorZonaFutura === 1 || valorZonaFutura === undefined) {
      this.actualizarSprite();
      return;
    }

    this.estaMoviendose = true;
    this.pX = proximoX;
    this.pY = proximoY;

    this.frameX = (this.frameX + 1) % 4;

    this.actualizarSprite();
    this.actualizarPosicion();

    if (valorZonaFutura === 3 && Math.random() < 0.12) {
      this.generarCombateSalvaje();
    }

    if (valorZonaFutura === 4) {
      this.router.navigate(['/mapa-principal']);
    }

    setTimeout(() => {
      this.estaMoviendose = false;
    }, this.velocidadPaso);
  }
  /**
   * Genera un encuentro con un Pokémon salvaje.
   */
  generarCombateSalvaje() {
    this.estaMoviendose = true;
    this.musicaMapa.pause();
    this.musicaPelea.play().catch(e => console.error('Error al iniciar música de pelea:', e));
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

        const nombrePokemon =
          data.nombre ||
          data.name ||
          data.apodo ||
          'Pokemon';

        this.pokemonSalvaje = {
          pokeApiId: data.id,

          apodo:
            nombrePokemon.charAt(0).toUpperCase() +
            nombrePokemon.slice(1),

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

          tipos:
            data.listaTipos?.map((t: any) =>
              t.informacionTipo.nombreTipo.toUpperCase(),
            ) || ['NORMAL'],

          estado: 'OK',

          estadoAlterado: 'NORMAL',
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
  /**
   * Cambia la subfase actual del combate.
   *
   * @param fase Nueva subfase.
   */
  cambiarSubFase(fase: 'menu' | 'ataques') {
    this.subFaseBatalla = fase;
  }
  /**
   * Obtiene los ataques disponibles de un Pokémon.
   *
   * @param pokemon Pokémon evaluado.
   * @returns Lista de ataques disponibles.
   */
  obtenerAtaques(pokemon: any): string[] {
    if (!pokemon) return [];

    return [
      pokemon.nombreAtaque1,
      pokemon.nombreAtaque2,
      pokemon.nombreAtaque3,
      pokemon.nombreAtaque4,
    ].filter((ataque) => ataque && ataque !== 'null' && ataque !== 'undefined');
  }
  /**
   * Ejecuta un ataque del jugador.
   *
   * @param ataque Ataque seleccionado.
   */
  ejecutarMovimientoAtaque(ataque: string) {
    if (!this.turnoJugador || !this.pokemonActivo || !this.pokemonSalvaje) {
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
      next: (danio: number) => {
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
  /**
   * Ejecuta el turno del Pokémon rival.
   */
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
      next: (danio: number) => {
        this.pokemonActivo.saludActual = Math.max(0, this.pokemonActivo.saludActual - danio);
        this.logsBatalla.unshift(`¡Recibiste ${danio} puntos de daño!`);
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
  /**
   * Gestiona el debilitamiento
   * del Pokémon activo.
   */
  procesarDebilitamiento() {
    this.logsBatalla.unshift(`¡${this.pokemonActivo.apodo} se debilitó!`);
    if (this.pokemonActivo) {
      this.actualizarEstadoPokemon(this.pokemonActivo, 'DEBILITADO');
    }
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

  /**
   * Ejecuta el intento de captura
   * mediante una Pokéball.
   */
  lanzarPokeball() {
    this.animacionCaptura = true;

    const sonidoCaptura = new Audio('/obtonerpokemon.mp3');

    sonidoCaptura.volume = 0.5;

    sonidoCaptura.play();

    this.logsBatalla.unshift('¡Lanzaste una Pokéball!');

    setTimeout(() => {
      this.animacionCaptura = false;

      const idUsuario = Number(localStorage.getItem('idUsuario')) || 1;

      const pokemonCapturado: PokemonModel = {
        pokeApiId: this.pokemonSalvaje.pokeApiId,

        apodo: this.pokemonSalvaje.apodo,

        nivel: this.pokemonSalvaje.nivel,

        experienciaAcumulada: 0,

        saludActual: this.pokemonSalvaje.saludActual,

        saludMaxima: this.pokemonSalvaje.saludMaxima,

        nombreAtaque1: this.pokemonSalvaje.nombreAtaque1,

        nombreAtaque2: this.pokemonSalvaje.nombreAtaque2,

        nombreAtaque3: this.pokemonSalvaje.nombreAtaque3,

        nombreAtaque4: this.pokemonSalvaje.nombreAtaque4,

        idUsuarioPropietario: idUsuario,

        estado: 'OK',

        ataque: this.pokemonSalvaje.ataque,

        defensa: this.pokemonSalvaje.defensa,

        velocidad: this.pokemonSalvaje.velocidad,

        tipos: this.pokemonSalvaje.tipos || ['NORMAL'],

        estadoAlterado: this.pokemonSalvaje.estadoAlterado || 'NORMAL',
      };

      this.pokemonService.capturarPokemon(pokemonCapturado).subscribe({
        next: () => {
          this.logsBatalla.unshift(`¡${pokemonCapturado.apodo} fue capturado exitosamente!`);

          this.pokemonCapturadoExitosamente = true;

          this.equipoJugador.push(pokemonCapturado);

          this.cd.detectChanges();

          setTimeout(() => {
            this.finalizarCombate();
          }, 2000);
        },

        error: (err) => {
          console.error(err);

          this.logsBatalla.unshift('¡El Pokémon escapó!');

          setTimeout(() => {
            this.ejecutarTurnoRival();
          }, 1000);
        },
      });
    }, 700);
  }
  /**
   * Procesa la huida del combate.
   */
  intentarHuida() {
    this.logsBatalla.unshift('¡Escapaste sin problemas!');

    setTimeout(() => {
      this.finalizarCombate();
    }, 1000);
  }
  /**
   * Finaliza el combate actual y
   * restablece el estado de exploración.
   */
  finalizarCombate() {
    this.transicionOscura = true;
    if (this.pokemonActivo && this.pokemonActivo.saludActual > 0) {
      this.actualizarEstadoPokemon(this.pokemonActivo, this.pokemonActivo.estado || 'OK');
    }
    setTimeout(() => {
      this.faseActual = 'exploracion';

      this.pokemonSalvaje = null;

      this.transicionOscura = false;

      this.pokemonCapturadoExitosamente = false;

      this.logsBatalla = [];

      this.musicaPelea.pause();
      this.musicaPelea.currentTime = 0;
      this.musicaMapa.play().catch(e => console.error('Error al reanudar audio:', e));
      this.cd.detectChanges();
    }, 2000);
  }
  /**
   * Inicia el movimiento continuo
   * desde controles móviles.
   *
   * @param tecla Dirección de movimiento.
   */
  iniciarMovimientoCelular(tecla: string) {
    this.intervaloCelular = setInterval(() => {
      this.procesarDireccion(tecla);
    }, this.velocidadPaso);
  }

  /**
   * Detiene el movimiento desde
   * controles móviles.
   */
  detenerMovimientoCelular() {
    clearInterval(this.intervaloCelular);
  }
  /**
   * Actualiza el sprite mostrado.
   */
  actualizarSprite() {
    this.posicionFondo = `${-(this.frameX * this.anchoFrame)}px ${-(
      this.frameY * this.altoFrame
    )}px`;
  }
  /**
   * Actualiza posición y cámara.
   */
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
  /**
   * Actualiza el estado actual
   * de un Pokémon.
   *
   * @param pokemon Pokémon a actualizar.
   * @param nuevoEstado Estado a asignar.
   */
  actualizarEstadoPokemon(pokemon: PokemonModel, nuevoEstado: string) {
    if (!pokemon.id) return;

    this.pokemonService
      .actualizarPokemonUsuario(
        pokemon.id,
        pokemon.apodo,
        pokemon.nivel,
        pokemon.experienciaAcumulada,
        pokemon.saludActual,
        pokemon.saludMaxima,
        pokemon.nombreAtaque1,
        pokemon.nombreAtaque2,
        pokemon.nombreAtaque3,
        pokemon.nombreAtaque4,
        nuevoEstado,
      )
      .subscribe({
        error: (err) => console.error('Error guardando la salud del Pokémon:', err)
      });
  }
  /**
   * Libera recursos y detiene
   * música y procesos activos.
   */
  ngOnDestroy(): void {
    this.detenerMovimientoCelular();
    this.musicaMapa.pause();
    this.musicaMapa.currentTime = 0;
    this.musicaPelea.pause();
    this.musicaPelea.currentTime = 0;
  }
  /**
   * Abre o cierra el menú Start.
   */
  toggleMenuStart() {
    this.menuStartAbierto = !this.menuStartAbierto;
  }
}
