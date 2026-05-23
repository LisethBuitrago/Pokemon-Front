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
  private cd = inject(ChangeDetectorRef);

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
  intervaloMovimiento: any;
  direccionActual = '';
  debug = true;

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

  faseActual: 'exploracion' | 'batalla' = 'exploracion';
  subFaseBatalla: 'menu' | 'ataques' = 'menu';
  tipoCombateActual: 'lider' | 'ia' | null = null;
  pokeball = '/pokeball.png';

  pokemonRival: any = null;
  equipoJugador: any[] = [];
  pokemonActivo: any = null;
  logsBatalla: string[] = [];
  turnoJugador = true;
  animacionCaptura = false;
  pokemonCapturadoExitosamente = false;

  ngOnInit() {
    this.spriteActual =
      this.juegoService.generoSeleccionado === 'mujer'
        ? this.spritePersonajeMujer
        : this.spritePersonajeHombre;
    this.actualizarPosicion();
    this.actualizarSprite();
    this.cargarEquipoLocal();
  }

  ngOnDestroy() {
    this.detenerMovimiento();
  }

  cargarEquipoLocal() {
    this.equipoJugador = JSON.parse(localStorage.getItem('equipoPokemonActive') || '[]') || [
      {
        pokeApiId: 25,
        nombre: 'Pikachu',
        nivel: 20,
        hpMax: 60,
        hpActual: 60,
        ataques: ['Impactrueno', 'Rayo', 'Gruñido', 'Ataque Rápido'],
      },
    ];
    const primerVivo = this.equipoJugador.find((p) => p.hpActual > 0);
    this.pokemonActivo = primerVivo ? primerVivo : this.equipoJugador[0];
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
    let futuroX = this.pX;
    let futuroY = this.pY;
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

    if (!this.pokemonActivo || this.pokemonActivo.hpActual <= 0) {
      const primerPokemonVivo = this.equipoJugador.find(p => p.hpActual > 0);
      this.pokemonActivo = primerPokemonVivo ? primerPokemonVivo : this.equipoJugador[0];
    }

    const idAleatorio = Math.floor(Math.random() * 151) + 1;

    this.pokemonService.obtenerPokemonSalvaje(idAleatorio).subscribe({
      next: (respuesta) => {
        const data = respuesta.body;

        let ataques = ['Placaje'];
        if (data.listaMovimientos && data.listaMovimientos.length > 0) {
          ataques = data.listaMovimientos
            .slice(0, 4)
            .map((mov: any) => mov.informacionMovimiento.nombre);
        }

        let hpMax = 50, atk = 10, def = 10, spAtk = 10, spDef = 10, vel = 10;
        if (data.estadisticas) {
          data.estadisticas.forEach((e: any) => {
            if (e.informacionEstadistica.nombre === 'hp') hpMax = e.valorBase;
            if (e.informacionEstadistica.nombre === 'attack') atk = e.valorBase;
            if (e.informacionEstadistica.nombre === 'defense') def = e.valorBase;
            if (e.informacionEstadistica.nombre === 'special-attack') spAtk = e.valorBase;
            if (e.informacionEstadistica.nombre === 'special-defense') spDef = e.valorBase;
            if (e.informacionEstadistica.nombre === 'speed') vel = e.valorBase;
          });
        }

        const nombreRival = tipo === 'lider' ? 'Líder de Gimnasio' : 'Entrenador IA';

        this.pokemonRival = {
          pokeApiId: data.id,
          nombre: data.nombre.charAt(0).toUpperCase() + data.nombre.slice(1),
          nivel: tipo === 'lider' ? 25 : 18,
          hpMax: hpMax,
          hpActual: hpMax,
          estadisticas: { ataque: atk, defensa: def, ataqueEspecial: spAtk, defensaEspecial: spDef, velocidad: vel, },
          ataques: ataques,
          estado: null,
        };

        this.faseActual = 'batalla';
        this.subFaseBatalla = 'menu';
        this.turnoJugador = true;
        this.logsBatalla = [
          `¡${nombreRival} te desafía!`,
          `¡El rival sacó a ${this.pokemonRival.nombre}!`,
          `¡Adelante, ${this.pokemonActivo.nombre}!`,
        ];
        this.cd.detectChanges();
      },
      error: (err) => console.error('Error cargando IA:', err),
    });
  }

  cambiarSubFase(fase: 'menu' | 'ataques') {
    this.subFaseBatalla = fase;
  }

  actualizarEstadoPokemon(pokemon: any, nuevoEstado: string) {
    if (!pokemon.id) return;
    this.pokemonService.actualizarPokemon(
      pokemon.id, pokemon.nombre, pokemon.nivel, 0,
      pokemon.hpActual, pokemon.hpMax,
      pokemon.ataques[0] || '', pokemon.ataques[1] || '',
      pokemon.ataques[2] || '', pokemon.ataques[3] || '',
      nuevoEstado
    ).subscribe({
      next: () => console.log(`Pokémon ${pokemon.nombre} actualizado a ${nuevoEstado}`),
      error: (err) => console.error('Error al actualizar estado:', err)
    });
  }

  ejecutarMovimientoAtaque(ataque: string) {
    if (!this.turnoJugador || !this.pokemonActivo || !this.pokemonRival) return;

    this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} usó ${ataque}!`);

    const atk = this.pokemonActivo.estadisticas?.ataque || 20;
    const def = this.pokemonRival.estadisticas?.defensa || 20;
    const nivel = this.pokemonActivo.nivel || 10;
    let danio = Math.floor((((2 * nivel / 5 + 2) * atk * 50 / def) / 50) + 2);

    this.pokemonRival.hpActual = Math.max(0, this.pokemonRival.hpActual - danio);
    this.cd.detectChanges();

    this.turnoJugador = false;

    if (this.pokemonRival.hpActual <= 0) {
      this.logsBatalla.unshift(`¡${this.pokemonRival.nombre} rival se debilitó! ¡Ganaste!`);
      setTimeout(() => this.finalizarCombate(), 2000);
    } else {
      setTimeout(() => this.ejecutarTurnoRival(), 1500);
    }
  }

  ejecutarTurnoRival() {
    if (!this.pokemonActivo || !this.pokemonRival) return;

    const ataquesRival = this.pokemonRival.ataques || ['Placaje'];
    const ataqueAleatorio = ataquesRival[Math.floor(Math.random() * ataquesRival.length)];

    this.logsBatalla.unshift(`¡${this.pokemonRival.nombre} enemigo usó ${ataqueAleatorio}!`);

    const atkRival = this.pokemonRival.estadisticas?.ataque || 20;
    const defTuya = this.pokemonActivo.estadisticas?.defensa || 20;
    const nivelRival = this.pokemonRival.nivel || 10;
    let danioRecibido = Math.floor((((2 * nivelRival / 5 + 2) * atkRival * 50 / defTuya) / 50) + 2);

    this.pokemonActivo.hpActual = Math.max(0, this.pokemonActivo.hpActual - danioRecibido);
    localStorage.setItem('equipoPokemonActive', JSON.stringify(this.equipoJugador));
    this.cd.detectChanges();

    if (this.pokemonActivo.hpActual <= 0) {
      this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} se debilitó!`);

      this.actualizarEstadoPokemon(this.pokemonActivo, 'DEBILITADO');
      this.cd.detectChanges();

      const siguientePokemon = this.equipoJugador.find((p) => p.hpActual > 0);

      if (siguientePokemon) {
        setTimeout(() => {
          this.pokemonActivo = siguientePokemon;
          this.logsBatalla.unshift(`¡Adelante, ${this.pokemonActivo.nombre}!`);
          this.turnoJugador = true;
          this.cambiarSubFase('menu');
          this.cd.detectChanges();
        }, 1500);
      } else {
        setTimeout(() => {
          this.logsBatalla.unshift(`¡No te quedan Pokémon! Has perdido.`);
          this.cd.detectChanges();
          setTimeout(() => this.finalizarCombate(), 2000);
        }, 1500);
      }
    } else {
      this.turnoJugador = true;
      this.cambiarSubFase('menu');
      this.cd.detectChanges();
    }
  }

  lanzarPokeball() {
    if (this.tipoCombateActual !== null) {
      this.logsBatalla.unshift('¡No puedes robar el Pokémon de un entrenador!');
      return;
    }
    this.animacionCaptura = true;
    const sonidoCaptura = new Audio('/obtonerpokemon.mp3');
    sonidoCaptura.volume = 0.5;
    sonidoCaptura.play().catch((e) => console.log('Audio bloqueado'));

    this.logsBatalla.unshift('¡Lanzaste una Pokéball!');

    setTimeout(() => {
      this.animacionCaptura = false;
      this.cd.detectChanges();

      const idUsuario = Number(localStorage.getItem('idUsuario')) || 1;
      this.pokemonService
        .capturarPokemon(
          this.pokemonRival.pokeApiId,
          this.pokemonRival.nombre,
          this.pokemonRival.nivel,
          0,
          this.pokemonRival.hpActual,
          this.pokemonRival.hpMax,
          this.pokemonRival.ataques[0] || '',
          this.pokemonRival.ataques[1] || '',
          this.pokemonRival.ataques[2] || '',
          this.pokemonRival.ataques[3] || '',
          'OK',
          idUsuario,
        )
        .subscribe({
          next: () => {
            this.equipoJugador.push(this.pokemonRival);
            localStorage.setItem('equipoPokemonActive', JSON.stringify(this.equipoJugador));
            this.pokemonCapturadoExitosamente = true;
            this.logsBatalla.unshift(`¡${this.pokemonRival.nombre} fue capturado exitosamente!`);
            this.pokemonService
              .registrarHistorialCaptura({
                idUsuario: idUsuario,
                pokeApiId: this.pokemonRival.pokeApiId,
                nombrePokemon: this.pokemonRival.nombre,
              })
              .subscribe();
            this.cd.detectChanges();
          },
          error: () => {
            this.logsBatalla.unshift('¡El Pokémon de un entrenador bloqueó la Pokéball!');
            this.cd.detectChanges();
            setTimeout(() => this.ejecutarTurnoRival(), 1500);
          },
        });
    }, 1000);
  }

  intentarHuida() {
    if (this.tipoCombateActual === 'lider') {
      this.logsBatalla.unshift('¡No puedes huir de un combate de Gimnasio!');
      setTimeout(() => this.ejecutarTurnoRival(), 1500);
    } else {
      this.logsBatalla.unshift('¡Saliste corriendo de la batalla!');
      setTimeout(() => this.finalizarCombate(), 1500);
    }
  }

  finalizarCombate() {
    this.transicionActiva = true;
    this.cd.detectChanges();
    setTimeout(() => {
      this.faseActual = 'exploracion';
      this.pokemonRival = null;
      this.pokemonCapturadoExitosamente = false;
      this.transicionActiva = false;

      this.pY += this.paso;
      this.actualizarPosicion();
      this.cd.detectChanges();
    }, 800);
  }

  actualizarPosicion() {
    this.camaraX = Math.max(0, Math.min(this.anchoMapa - this.anchoVista, this.pX - this.anchoVista / 2));
    this.camaraY = Math.max(0, Math.min(this.altoMapa - this.altoVista, this.pY - this.altoVista / 2));

    this.spriteX = this.pX - this.camaraX;
    this.spriteY = this.pY - this.camaraY;
  }

  actualizarSprite() {
    this.posicionFondo = `${-(this.frameX * this.anchoFrame)}px ${-(this.frameY * this.altoFrame)}px`;
  }

  obtenerClaseDebug(valor: number): string {
    if (valor === 1) return 'obstacle';
    if (valor === 2) return 'salida';
    if (valor === 3) return 'lider';
    if (valor === 4) return 'ia';
    return 'piso';
  }
}
