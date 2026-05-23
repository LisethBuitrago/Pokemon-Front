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

  idUsuarioLogueado: number = 1;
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
  tipoCombateActual: 'lider' | 'ia' | null = null;

  pokemonRival: PokemonModel | null = null;
  equipoJugador: PokemonModel[] = [];
  pokemonActivo: PokemonModel | null = null;
  logsBatalla: string[] = [];
  turnoJugador = true;

  matrizZona: number[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 3, 3, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 4, 0, 0, 0, 0, 4, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 4, 1, 0, 0, 0, 4, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1, 1],
  ];

  ngOnInit() {
    this.spriteActual =
      this.juegoService.generoSeleccionado === 'mujer'
        ? this.spritePersonajeMujer
        : this.spritePersonajeHombre;
    this.actualizarPosicion();
    this.actualizarSprite();
    this.cargarEquipoDesdeServidor();
  }

  ngOnDestroy() {
    this.detenerMovimiento();
  }

  cargarEquipoDesdeServidor() {
    this.pokemonService.buscarPorEntrenador(this.idUsuarioLogueado).subscribe({
      next: (respuesta) => {
        const dataBd = (respuesta.body as PokemonModel[]) || [];
        this.equipoJugador = dataBd.map((p) => ({
          ...p,
          saludActual: p.saludActual !== undefined ? p.saludActual : p.saludMaxima,
        }));
        this.pokemonActivo =
          this.equipoJugador.find((p) => p.saludActual > 0) || this.equipoJugador[0] || null;
      },
    });
  }

  obtenerAtaquesDisponibles(pokemon: PokemonModel | null): string[] {
    if (!pokemon) return [];
    return [
      pokemon.nombreAtaque1,
      pokemon.nombreAtaque2,
      pokemon.nombreAtaque3,
      pokemon.nombreAtaque4,
    ].filter((a) => a && a.trim() !== '' && a !== '---');
  }

  @HostListener('window:keydown', ['$event'])
  manejarTeclado(event: KeyboardEvent) {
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

  @HostListener('window:keyup')
  soltarTecla() {
    this.detenerMovimientoCelular();
  }

  iniciarMovimientoCelular(direccion: string) {
    if (
      this.direccionActual === direccion ||
      this.transicionActiva ||
      this.faseActual === 'batalla'
    )
      return;
    this.direccionActual = direccion;
    this.moverPersonaje(direccion);
    if (this.intervaloMovimiento) clearInterval(this.intervaloMovimiento);
    this.intervaloMovimiento = setInterval(() => this.moverPersonaje(direccion), 120);
  }

  detenerMovimientoCelular() {
    this.detenerMovimiento();
  }

  detenerMovimiento() {
    this.direccionActual = '';
    if (this.intervaloMovimiento) {
      clearInterval(this.intervaloMovimiento);
      this.intervaloMovimiento = null;
    }
    this.frameX = 0;
    this.actualizarSprite();
  }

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
    if (celda === 3 || celda === 4) {
      this.detenerMovimiento();
      this.generarCombate(celda === 3 ? 'lider' : 'ia');
      return;
    }

    this.pX = futuroX;
    this.pY = futuroY;
    this.frameX = (this.frameX + 1) % 4;
    this.actualizarPosicion();
    this.actualizarSprite();
  }

  generarCombate(tipo: 'lider' | 'ia') {
    this.tipoCombateActual = tipo;
    if (!this.pokemonActivo || this.pokemonActivo.saludActual <= 0) {
      this.pokemonActivo =
        this.equipoJugador.find((p) => p.saludActual > 0) || this.equipoJugador[0] || null;
    }
    if (!this.pokemonActivo) return;

    const idAleatorio = Math.floor(Math.random() * 151) + 1;
    this.pokemonService.obtenerPokemonSalvaje(idAleatorio).subscribe({
      next: (respuesta: { body: any }) => {
        const data = respuesta.body;
        const nombreRivalTrainer = tipo === 'lider' ? 'Líder de Gimnasio' : 'Entrenador IA';

        this.pokemonRival = {
          pokeApiId: data.id,
          apodo: data.nombre.toUpperCase(),
          nivel: tipo === 'lider' ? 25 : 18,
          saludMaxima: 100,
          saludActual: 100,
          experienciaAcumulada: 0,
          estado: 'OK',
          nombreAtaque1: 'Placaje',
          nombreAtaque2: '---',
          nombreAtaque3: '---',
          nombreAtaque4: '---',
          ataque: 20,
          defensa: 20,
          velocidad: 20,
        };

        this.faseActual = 'batalla';
        this.logsBatalla = [
          `¡${nombreRivalTrainer} te desafía!`,
          `¡Adelante, ${this.pokemonActivo?.apodo}!`,
        ];
        this.cd.detectChanges();
      },
    });
  }

  ejecutarMovimientoAtaque(ataque: string) {
    if (!this.turnoJugador || !this.pokemonActivo || !this.pokemonRival) return;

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
      if (this.pokemonRival!.saludActual <= 0) setTimeout(() => this.finalizarCombate(true), 2000);
      else setTimeout(() => this.ejecutarTurnoRival(), 1500);
      this.cd.detectChanges();
    });
  }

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
      if (this.pokemonActivo!.saludActual <= 0) this.procesarDebilitamiento();
      this.cd.detectChanges();
    });
  }

  procesarDebilitamiento() {
    this.actualizarEstadoPokemon(this.pokemonActivo!, 'DEBILITADO');
    this.pokemonActivo = this.equipoJugador.find((p) => p.saludActual > 0) || null;
    if (!this.pokemonActivo) this.finalizarCombate(false);
  }

  actualizarEstadoPokemon(pokemon: PokemonModel, nuevoEstado: string) {
    if (!pokemon.id) return;
    this.pokemonService
      .actualizarPokemon(
        pokemon.id,
        pokemon.apodo,
        pokemon.nivel,
        0,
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

  finalizarCombate(ganoBatalla: boolean) {
    if (ganoBatalla && this.pokemonActivo) {
      const payload = {
        idPokemon: this.pokemonActivo.id,
        idUsuario: this.idUsuarioLogueado,
        nivelRival: this.pokemonRival?.nivel || 1,
      };
      this.pokemonService.clienteHttp
        .post('http://localhost:8080/combate/finalizar', payload)
        .subscribe();
    }
    this.faseActual = 'exploracion';
    this.pokemonRival = null;
    this.pY += this.paso;
    this.actualizarPosicion();
    this.cd.detectChanges();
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

  actualizarSprite() {
    this.posicionFondo = `${-(this.frameX * this.anchoFrame)}px ${-(this.frameY * this.altoFrame)}px`;
  }

  cambiarSubFase(fase: 'menu' | 'ataques') {
    this.subFaseBatalla = fase;
    this.cd.detectChanges();
  }
}
