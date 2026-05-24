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
import { PokemonService } from '../services/pokemon.service';
import { CombateService } from '../services/combate.service';
import { PokemonModel } from '../models/pokemon.model';
import { forkJoin } from 'rxjs';
/**
 * Componente encargado de gestionar la zona del gimnasio.
 *
 * Responsabilidades:
 * - Controlar movimiento del jugador.
 * - Gestionar colisiones y navegación.
 * - Administrar combates contra líderes e IA.
 * - Cargar equipo Pokémon del usuario.
 * - Manejar música del gimnasio y combate.
 * - Actualizar estados y resultados de batalla.
 *
 * Implementa:
 * - OnInit: inicialización de recursos.
 * - OnDestroy: liberación de recursos.
 */
@Component({
  selector: 'app-zona-gimnasio',
  standalone: false,
  templateUrl: './zona-gimnasio.html',
  styleUrl: './zona-gimnasio.css',
})
export class ZonaGimnasio implements OnInit, OnDestroy {
  private router = inject(Router);
  private juegoService = inject(JuegoService);
  private pokemonService = inject(PokemonService);
  private combateService = inject(CombateService);
  private cd = inject(ChangeDetectorRef);

  musicaGym = new Audio('/gym.mp3');
  musicaPelea = new Audio('/pelea.mp3');

  musicaIniciada = false;

  idUsuarioLogueado: number = 0;
  equipoCargado: boolean = false;

  mostrarAlerta: boolean = false;
  mensajeAlerta: string = '';

  mapaGimnasio = '/zona-gimnasio.jpg';
  spritePersonajeMujer =
    'https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/green_manga_by_miused_dfz6h8l_ntt5ih';
  spritePersonajeHombre =
    'https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/overworld_sprite_template_for_pokemon_games_by_cynthiacelestic_d8h0v36_cpg5j4';
  spriteActual = '';
  posicionFondo = '0px 0px';
  transicionActiva = false;

  paso = 32;
  anchoMapa = 512;
  altoMapa = 608;
  anchoVista = 800;
  altoVista = 600;
  pX = 224;
  pY = 512;
  camaraX = 0;
  camaraY = 0;
  spriteX = 0;
  spriteY = 0;
  anchoFrame = 32;
  altoFrame = 48;
  frameX = 0;
  frameY = 0;

  private intervaloMovimiento: ReturnType<typeof setInterval> | null = null;
  direccionActual = '';

  faseActual: 'exploracion' | 'batalla' = 'exploracion';
  subFaseBatalla: 'menu' | 'ataques' = 'menu';
  tipoCombateActual: 'lider' | 'ia' | 'pvp' | null = null;
  pokemonRival: PokemonModel | null = null;
  equipoJugador: PokemonModel[] = [];
  pokemonActivo: PokemonModel | null = null;
  logsBatalla: string[] = [];
  equipoRival: PokemonModel[] = [];
  turnoJugador = true;

  matrizZona: number[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 5, 5, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 0, 6, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 4, 0, 0, 0, 0, 4, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 4, 1, 0, 0, 0, 4, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1, 1],
  ];
  /**
   * Inicializa el componente:
   *
   * - Configura sprites.
   * - Configura posición inicial.
   * - Carga equipo Pokémon.
   * - Configura música.
   */
  ngOnInit() {
    const generoGuardado = this.juegoService.generoSeleccionado || localStorage.getItem('generoUsuario') || 'hombre';
    this.spriteActual =
      generoGuardado === 'mujer'
        ? this.spritePersonajeMujer
        : this.spritePersonajeHombre;   this.actualizarPosicion();
    this.actualizarSprite();
    this.cargarEquipoDesdeServidor();

    this.musicaGym.loop = true;
    this.musicaGym.volume = 0.3;

    this.musicaPelea.loop = true;
    this.musicaPelea.volume = 0.3;
  }

  /**
   * Libera recursos al destruir componente.
   *
   * - Detiene movimiento.
   * - Detiene música.
   */
  ngOnDestroy() {
    this.detenerMovimiento();
    this.musicaGym.pause();
    this.musicaGym.currentTime = 0;
    this.musicaPelea.pause();
    this.musicaPelea.currentTime = 0;
  }
  /**
   * Captura eventos del teclado.
   *
   * Controla:
   * - Movimiento
   * - Confirmaciones
   *
   * @param event Evento teclado.
   */
  mostrarMensajeRetro(mensaje: string) {
    this.mensajeAlerta = mensaje;
    this.mostrarAlerta = true;
    this.cd.detectChanges();
  }
  /**
   * Detecta liberación de tecla.
   */
  cerrarAlerta() {
    this.mostrarAlerta = false;
    this.mensajeAlerta = '';
    this.cd.detectChanges();
  }
  /**
   * Inicia movimiento continuo.
   *
   * @param direccion Dirección recibida.
   */
  cargarEquipoDesdeServidor() {
    const idLocal = localStorage.getItem('idUsuario');

    if (!idLocal) {
      this.mostrarMensajeRetro("Error: No se encontró tu sesión. Redirigiendo...");
      setTimeout(() => this.router.navigate(['/']), 2000);
      return;
    }

    this.idUsuarioLogueado = Number(idLocal) || 1;

    this.pokemonService.buscarPorEntrenador(this.idUsuarioLogueado).subscribe({
      next: (respuesta: any) => {
        const dataBd = Array.isArray(respuesta) ? respuesta : (respuesta.body || []);

        this.equipoJugador = dataBd.map((p: any) => ({
          ...p,
          id: p.id,
          pokeApiId: p.pokeApiId,
          apodo: p.apodo || p.nombre || 'Pokémon',
          nivel: p.nivel || 5,
          ataque: p.ataque || 20,
          defensa: p.defensa || 20,
          velocidad: p.velocidad || 20,
          saludMaxima: p.saludMaxima || p.hpMax || 50,
          saludActual: p.saludActual !== undefined ? p.saludActual : (p.hpActual || p.saludMaxima || 50),
          estado: p.estado || 'OK',
          nombreAtaque1: p.nombreAtaque1 && p.nombreAtaque1.trim() !== '' ? p.nombreAtaque1 : 'Placaje',
          nombreAtaque2: p.nombreAtaque2 && p.nombreAtaque2.trim() !== '' ? p.nombreAtaque2 : 'Gruñido',
          nombreAtaque3: p.nombreAtaque3 && p.nombreAtaque3.trim() !== '' ? p.nombreAtaque3 : '---',
          nombreAtaque4: p.nombreAtaque4 && p.nombreAtaque4.trim() !== '' ? p.nombreAtaque4 : '---'
        }));

        this.pokemonActivo = this.equipoJugador.find((p) => p.saludActual > 0) || this.equipoJugador[0] || null;
        this.equipoCargado = true;
      },
      error: (err) => {
        console.error('Error al consultar el equipo en el backend:', err);
        this.equipoCargado = true;
      }
    });
  }
  /**
   * Obtiene ataques válidos
   * de un Pokémon.
   *
   * @param pokemon Pokémon seleccionado.
   * @returns Lista de ataques disponibles.
   */
  obtenerAtaquesDisponibles(pokemon: PokemonModel | null): string[] {
    if (!pokemon) return [];
    const ataques = [
      pokemon.nombreAtaque1,
      pokemon.nombreAtaque2,
      pokemon.nombreAtaque3,
      pokemon.nombreAtaque4,
    ].filter((a) => a && a.trim() !== '' && a !== '---');
    return [...new Set(ataques)];
  }
  /**
   * Captura eventos del teclado.
   *
   * Controla:
   * - Movimiento
   * - Confirmaciones
   *
   * @param event Evento teclado.
   */
  @HostListener('window:keydown', ['$event'])
  manejarTeclado(event: KeyboardEvent) {
    if (this.mostrarAlerta) {
      if (['enter', 'e', ' '].includes(event.key.toLowerCase())) {
        this.cerrarAlerta();
      }
      return;
    }

    if (this.transicionActiva || this.faseActual === 'batalla') return;

    const tecla = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright'].includes(tecla)) {
      let dir = 's';
      if (tecla === 'w' || tecla === 'arrowup') dir = 'w';
      if (tecla === 'a' || tecla === 'arrowleft') dir = 'a';
      if (tecla === 's' || tecla === 'arrowdown') dir = 's';
      if (tecla === 'd' || tecla === 'arrowright') dir = 'd';
      this.iniciarMovimientoCelular(dir);
    }
  }
  /**
   * Detecta liberación de tecla.
   */
  @HostListener('window:keyup')
  soltarTecla() {
    this.detenerMovimientoCelular();
  }
  /**
   * Inicia movimiento continuo.
   *
   * @param direccion Dirección recibida.
   */
  iniciarMovimientoCelular(direccion: string) {

    if (!this.musicaIniciada) {
      this.musicaGym.play().catch(err => console.log('Autoplay bloqueado', err));
      this.musicaIniciada = true;
    }

    if (
      this.direccionActual === direccion ||
      this.transicionActiva ||
      this.faseActual === 'batalla' ||
      this.mostrarAlerta
    )
      return;
    this.direccionActual = direccion;
    this.moverPersonaje(direccion);
    if (this.intervaloMovimiento) clearInterval(this.intervaloMovimiento);
    this.intervaloMovimiento = setInterval(() => this.moverPersonaje(direccion), 120);
  }
  /**
   * Detiene movimiento móvil.
   */
  detenerMovimientoCelular() {
    this.detenerMovimiento();
  }
  /**
   * Detiene cualquier movimiento activo.
   */
  detenerMovimiento() {
    this.direccionActual = '';
    if (this.intervaloMovimiento) {
      clearInterval(this.intervaloMovimiento);
      this.intervaloMovimiento = null;
    }
    this.frameX = 0;
    this.actualizarSprite();
  }
  /**
   * Mueve al personaje en el mapa.
   *
   * Valida:
   * - Colisiones
   * - Transiciones
   * - Inicio de combate
   *
   * @param direccion Dirección solicitada.
   */
  moverPersonaje(direccion: string) {
    let futuroX = this.pX,
      futuroY = this.pY;
    if (direccion === 'w') {
      futuroY -= this.paso;
      this.frameY = 3;
    }
    if (direccion === 's') {
      futuroY += this.paso;
      this.frameY = 0;
    }
    if (direccion === 'a') {
      futuroX -= this.paso;
      this.frameY = 1;
    }
    if (direccion === 'd') {
      futuroX += this.paso;
      this.frameY = 2;
    }

    const fila = Math.floor(futuroY / this.paso);
    const col = Math.floor(futuroX / this.paso);
    const celda = this.matrizZona[fila]?.[col] ?? 1;

    if (celda === 1) return;
    if (celda === 2) {
      this.transicionActiva = true;
      setTimeout(() => this.router.navigate(['/mapa-principal']), 500);
      return;
    }
    if (celda === 4 || celda === 5) {
      this.detenerMovimiento();
      this.generarCombate(celda === 5 ? 'lider' : 'ia');
      return;
    }

    this.pX = futuroX;
    this.pY = futuroY;
    this.frameX = (this.frameX + 1) % 4;
    this.actualizarPosicion();
    this.actualizarSprite();
  }
  /**
   * Genera combate automático.
   *
   * Tipos:
   * - Líder de gimnasio
   * - Entrenador IA
   *
   * @param tipo Tipo combate.
   */
  generarCombate(tipo: 'lider' | 'ia') {
    if (!this.equipoCargado) {
      this.mostrarMensajeRetro("Sincronizando equipo con la base de datos... Espera un segundo.");
      this.rebotarPersonaje();
      return;
    }

    if (this.equipoJugador.length < 2) {
      this.mostrarMensajeRetro("¡Necesitas al menos 2 Pokémon en tu equipo para participar en esta batalla!");
      this.rebotarPersonaje();
      return;
    }
    this.musicaGym.pause();
    this.musicaPelea.play().catch(e => console.error('Error al iniciar música de pelea:', e));
    this.tipoCombateActual = tipo;
    this.pokemonActivo = this.equipoJugador.find((p) => p.saludActual > 0) || null;

    if (!this.pokemonActivo) {
      this.mostrarMensajeRetro("No tienes Pokémon en condiciones de luchar.");
      this.rebotarPersonaje();
      return;
    }

    const cantidadRivales = tipo === 'lider' ? 6 : 4;
    const nivelBase = tipo === 'lider' ? 25 : 18;
    const nombreRivalTrainer = tipo === 'lider' ? 'Líder de Gimnasio' : 'Entrenador IA';

    const peticiones = [];
    for (let i = 0; i < cantidadRivales; i++) {
      const idAleatorio = Math.floor(Math.random() * 151) + 1;
      peticiones.push(this.pokemonService.obtenerPokemonSalvaje(idAleatorio));
    }

    forkJoin(peticiones).subscribe({
      next: (respuestas: any[]) => {
        this.equipoRival = respuestas.map((respuesta) => {
          const data = respuesta.body || respuesta;
          const nivelFinal = nivelBase + Math.floor(Math.random() * 3);

          const statsArray = data.stats || data.listaEstadisticas || [];
          const getStat = (nombreStat: string) => {
            const statObj = statsArray.find((s: any) =>
              (s.stat && s.stat.name === nombreStat) ||
              (s.informacionEstadistica && s.informacionEstadistica.nombreEstadistica === nombreStat)
            );
            return statObj ? (statObj.base_stat || statObj.valorBase || 50) : 50;
          };

          const baseHp = getStat('hp');
          const baseAtk = getStat('attack');
          const baseDef = getStat('defense');
          const baseSpd = getStat('speed');

          const hpCalculado = Math.floor(((baseHp * 2) * nivelFinal) / 100) + nivelFinal + 10;
          const calcularStat = (base: number) => Math.floor(((base * 2) * nivelFinal) / 100) + 5;

          return {
            pokeApiId: data.id,
            apodo: data.nombre.toUpperCase(),
            nivel: nivelFinal,
            saludMaxima: hpCalculado,
            saludActual: hpCalculado,
            experienciaAcumulada: 0,
            estado: 'OK',
            nombreAtaque1: 'Placaje',
            nombreAtaque2: '---',
            nombreAtaque3: '---',
            nombreAtaque4: '---',
            ataque: calcularStat(baseAtk),
            defensa: calcularStat(baseDef),
            velocidad: calcularStat(baseSpd),
          } as PokemonModel;
        });

        this.pokemonRival = this.equipoRival[0];
        this.faseActual = 'batalla';
        this.subFaseBatalla = 'menu';
        this.logsBatalla = [
          `¡${nombreRivalTrainer} te desafía con un equipo de ${cantidadRivales}!`,
          `¡Adelante, ${this.pokemonActivo?.apodo}!`,
        ];
        this.cd.detectChanges();
      },
      error: () => {
        this.mostrarMensajeRetro("Hubo un error al generar al equipo rival.");
        this.rebotarPersonaje();
      }
    });
  }
  /**
   * Retrocede personaje si
   * una acción no es válida.
   */
  rebotarPersonaje() {
    if (this.direccionActual === 'w') this.pY += this.paso;
    if (this.direccionActual === 's') this.pY -= this.paso;
    if (this.direccionActual === 'a') this.pX += this.paso;
    if (this.direccionActual === 'd') this.pX -= this.paso;
    this.actualizarPosicion();
  }
  /**
   * Ejecuta ataque seleccionado.
   *
   * @param ataque Nombre del ataque.
   */
  ejecutarMovimientoAtaque(ataque: string) {
    if (!this.turnoJugador || !this.pokemonActivo || !this.pokemonRival) return;

    this.turnoJugador = false;
    const payload = {
      nivel: this.pokemonActivo.nivel,
      atk: this.pokemonActivo.ataque || 20,
      def: this.pokemonRival.defensa || 20,
      tipoAtk: 'normal',
      tipoDef: 'normal',
    };

    this.combateService.calcularDanio(payload).subscribe((danio) => {
      this.pokemonRival!.saludActual = Math.max(0, this.pokemonRival!.saludActual - danio);
      this.logsBatalla.unshift(`¡Hiciste ${danio} daño!`);

      if (this.pokemonRival!.saludActual <= 0) {
        this.logsBatalla.unshift(`¡El ${this.pokemonRival!.apodo} enemigo se debilitó!`);

        const indexRivalActual = this.equipoRival.indexOf(this.pokemonRival!);
        if (indexRivalActual + 1 < this.equipoRival.length) {
          setTimeout(() => {
            this.pokemonRival = this.equipoRival[indexRivalActual + 1];
            this.logsBatalla.unshift(`¡El rival envió a ${this.pokemonRival!.apodo}!`);
            this.turnoJugador = true;
            this.cd.detectChanges();
          }, 1500);
        } else {
          this.logsBatalla.unshift(`¡Has ganado el combate!`);
          setTimeout(() => this.finalizarCombate(true), 2000);
        }
      } else {
        setTimeout(() => this.ejecutarTurnoRival(), 1500);
      }
      this.cd.detectChanges();
    });
  }
  /**
   * Ejecuta turno automático del rival.
   */
  ejecutarTurnoRival() {
    if (!this.pokemonActivo || !this.pokemonRival) return;
    const payload = {
      nivel: this.pokemonRival.nivel,
      atk: this.pokemonRival.ataque || 20,
      def: this.pokemonActivo.defensa || 20,
      tipoAtk: 'normal',
      tipoDef: 'normal',
    };

    this.combateService.calcularDanio(payload).subscribe((danio) => {
      this.pokemonActivo!.saludActual = Math.max(0, this.pokemonActivo!.saludActual - danio);
      this.logsBatalla.unshift(`¡El rival te hizo ${danio} daño!`);

      if (this.pokemonActivo!.saludActual <= 0) {
        this.procesarDebilitamiento();
      } else {
        this.turnoJugador = true;
      }
      this.cd.detectChanges();
    });
  }
  /**
   * Finaliza combate activo.
   *
   * @param ganoBatalla Indica si el usuario ganó.
   */
  finalizarCombate(ganoBatalla: boolean) {
    if (this.pokemonActivo && this.pokemonActivo.saludActual > 0) {
      this.actualizarEstadoPokemon(this.pokemonActivo, this.pokemonActivo.estado);
    }

    if (ganoBatalla && this.pokemonActivo) {
      const maxNivelRival = Math.max(...this.equipoRival.map(r => r.nivel));

      const payload = {
        idPokemon: this.pokemonActivo.id,
        idUsuario: this.idUsuarioLogueado,
        nivelRival: maxNivelRival,
      };

      this.pokemonService.clienteHttp
        .post('http://localhost:8080/combate/finalizar', payload)
        .subscribe({
          next: () => {
            this.cargarEquipoDesdeServidor();
          }
        });
    } else {
      this.mostrarMensajeRetro("Has huido o perdido. No obtienes recompensas.");
    }

    this.faseActual = 'exploracion';
    this.pokemonRival = null;
    this.equipoRival = [];
    this.turnoJugador = true;
    this.rebotarPersonaje();
    this.musicaPelea.pause();
    this.musicaPelea.currentTime = 0;
    this.musicaGym.play().catch(e => console.error('Error al reanudar audio:', e));
    this.cd.detectChanges();
  }
  /**
   * Procesa debilitamiento
   * de un Pokémon aliado.
   */
  procesarDebilitamiento() {
    this.actualizarEstadoPokemon(this.pokemonActivo!, 'DEBILITADO');
    this.pokemonActivo = this.equipoJugador.find((p) => p.saludActual > 0) || null;
    if (!this.pokemonActivo) {
      this.finalizarCombate(false);
    } else {
      this.logsBatalla.unshift(`¡Envías a ${this.pokemonActivo.apodo} a combatir!`);
      this.turnoJugador = true;
    }
  }
  /**
   * Actualiza estado del Pokémon.
   *
   * @param pokemon Pokémon a modificar.
   * @param nuevoEstado Nuevo estado.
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
      .subscribe();
  }

  /**
   * Actualiza posición del personaje
   * y cámara.
   */
  actualizarPosicion() {
    const offsetCentradoX = (this.anchoVista - this.anchoMapa) / 2;
    const offsetCentradoY = (this.altoVista - this.altoMapa) / 2;
    this.camaraX = -offsetCentradoX;
    this.camaraY = -offsetCentradoY;
    this.spriteX = this.pX - this.camaraX;
    this.spriteY = this.pY - this.camaraY;
  }
  /**
   * Actualiza frame del sprite.
   */
  actualizarSprite() {
    this.posicionFondo = `${-(this.frameX * this.anchoFrame)}px ${-(this.frameY * this.altoFrame)}px`;
  }
  /**
   * Cambia subfase actual del combate.
   *
   * @param fase Nueva fase.
   */
  cambiarSubFase(fase: 'menu' | 'ataques') {
    this.subFaseBatalla = fase;
    this.cd.detectChanges();
  }
}
