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
  private cd = inject(ChangeDetectorRef);

  modoDebug: boolean = true;
  faseActual: 'exploracion' | 'batalla' = 'exploracion';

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
  equipoJugador: any[] = [];
  pokemonActivo: any = null;
  logsBatalla: string[] = [];
  turnoJugador = true;
  menuAbierto = true;

  animacionAtaqueRival = false;
  animacionAtaqueJugador = false;
  animacionCaptura = false;

  colisiones: number[][] = [
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1,
    ],
  ];

  ngOnInit() {
    if (this.juegoService.generoSeleccionado === 'mujer') {
      this.spriteActual = this.spritePersonajeMujer;
    } else {
      this.spriteActual = this.spritePersonajeHombre;
    }
    this.actualizarPosicion();
    this.actualizarSprite();
    this.cargarEquipoLocal();
  }

  cargarEquipoLocal() {
    const dataGuardada = localStorage.getItem('equipoPokemonActive');
    if (dataGuardada) {
      this.equipoJugador = JSON.parse(dataGuardada);
    } else {
      this.equipoJugador = [
        {
          pokeApiId: 25,
          nombre: 'Pikachu',
          nivel: 16,
          hpMax: 48,
          hpActual: 48,
          genero: 'M',
          ataques: ['Impactrueno', 'Rayo'],
        },
      ];
      localStorage.setItem('equipoPokemonActive', JSON.stringify(this.equipoJugador));
    }
    this.pokemonActivo = this.equipoJugador[0];
  }

  @HostListener('window:keydown', ['$event'])
  moverse(event: KeyboardEvent) {
    if (this.faseActual === 'batalla') return;
    const tecla = event.key.toLowerCase();
    this.procesarDireccion(tecla);
  }

  procesarDireccion(tecla: string) {
    if (this.estaMoviendose || this.faseActual === 'batalla') return;

    let proximoX = this.pX;
    let proximoY = this.pY;
    let seMovio = false;

    switch (tecla) {
      case 'w':
      case 'arrowup':
        proximoY -= this.paso;
        this.frameY = 3;
        seMovio = true;
        break;
      case 's':
      case 'arrowdown':
        proximoY += this.paso;
        this.frameY = 0;
        seMovio = true;
        break;
      case 'a':
      case 'arrowleft':
        proximoX -= this.paso;
        this.frameY = 1;
        seMovio = true;
        break;
      case 'd':
      case 'arrowright':
        proximoX += this.paso;
        this.frameY = 2;
        seMovio = true;
        break;
      default:
        return;
    }

    if (proximoX < 0 || proximoX >= this.anchoMapa || proximoY < 0 || proximoY >= this.altoMapa) {
      this.actualizarSprite();
      return;
    }

    const colDestino = Math.floor(proximoX / this.paso);
    const filaDestino = Math.floor(proximoY / this.paso);

    if (filaDestino === 0 && (colDestino === 15 || colDestino === 16)) {
      this.router.navigate(['/mapa-principal']);
      return;
    }

    const celdaDestino =
      this.colisiones[filaDestino] && this.colisiones[filaDestino][colDestino] !== undefined
        ? this.colisiones[filaDestino][colDestino]
        : 1;

    if (celdaDestino === 1) {
      this.actualizarSprite();
      return;
    }

    this.estaMoviendose = true;
    this.pX = proximoX;
    this.pY = proximoY;

    if (seMovio) this.frameX = (this.frameX + 1) % 4;

    this.actualizarSprite();
    this.actualizarPosicion();

    if (celdaDestino === 3) {
      this.evaluarEncuentroSalvaje();
    }

    setTimeout(() => {
      this.estaMoviendose = false;
    }, this.velocidadPaso);
  }

  evaluarEncuentroSalvaje() {
    if (Math.random() < 0.12) {
      this.generarCombateSalvaje();
    }
  }

  generarCombateSalvaje() {
    const piscinaIds = [1, 4, 7, 133, 143, 150];
    const idElegido = piscinaIds[Math.floor(Math.random() * piscinaIds.length)];
    const nombres = {
      1: 'Bulbasaur',
      4: 'Charmander',
      7: 'Squirtle',
      133: 'Eevee',
      143: 'Snorlax',
      150: 'Mewtwo',
    };

    this.pokemonSalvaje = {
      pokeApiId: idElegido,
      nombre: (nombres as any)[idElegido],
      nivel: Math.floor(Math.random() * 5) + 12,
      hpMax: 55,
      hpActual: 55,
    };

    this.logsBatalla = [`¡Un ${this.pokemonSalvaje.nombre} salvaje apareció!`];
    this.faseActual = 'batalla';
    this.turnoJugador = true;
    this.menuAbierto = true;
    this.cd.detectChanges();
  }

  ejecutarMovimientoAtaque(ataque: string) {
    if (!this.turnoJugador || this.animacionAtaqueJugador || this.animacionAtaqueRival) return;

    this.menuAbierto = false;
    this.animacionAtaqueJugador = true;
    this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} usó ${ataque}!`);
    this.cd.detectChanges();

    setTimeout(() => {
      this.animacionAtaqueJugador = false;
      const daño = Math.floor(Math.random() * 10) + 12;
      this.pokemonSalvaje.hpActual -= daño;
      if (this.pokemonSalvaje.hpActual <= 0) this.pokemonSalvaje.hpActual = 0;

      this.logsBatalla.unshift(`¡Causó ${daño} puntos de daño al rival!`);
      this.cd.detectChanges();

      if (this.pokemonSalvaje.hpActual <= 0) {
        setTimeout(() => {
          this.finalizarCombate(true);
        }, 1500);
      } else {
        this.turnoJugador = false;
        setTimeout(() => {
          this.ejecutarTurnoRival();
        }, 1500);
      }
    }, 800);
  }

  ejecutarTurnoRival() {
    this.animacionAtaqueRival = true;
    this.logsBatalla.unshift(`¡${this.pokemonSalvaje.nombre} enemigo contraataca!`);
    this.cd.detectChanges();

    setTimeout(() => {
      this.animacionAtaqueRival = false;
      const daño = Math.floor(Math.random() * 8) + 8;
      this.pokemonActivo.hpActual -= daño;
      if (this.pokemonActivo.hpActual <= 0) this.pokemonActivo.hpActual = 0;

      this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} recibió ${daño} puntos de daño!`);
      this.cd.detectChanges();

      if (this.pokemonActivo.hpActual <= 0) {
        setTimeout(() => {
          this.finalizarCombate(false);
        }, 1500);
      } else {
        this.turnoJugador = true;
        this.menuAbierto = true;
        this.cd.detectChanges();
      }
    }, 800);
  }

  lanzarPokeball() {
    if (!this.turnoJugador || this.animacionCaptura) return;

    this.menuAbierto = false;
    this.animacionCaptura = true;
    this.logsBatalla.unshift(`¡Lanzaste una Pokéball!`);
    this.cd.detectChanges();

    setTimeout(() => {
      const ratioCaptura =
        (this.pokemonSalvaje.hpMax - this.pokemonSalvaje.hpActual) / this.pokemonSalvaje.hpMax;
      const probabilidadFinal = 0.3 + ratioCaptura * 0.5;
      const exito = Math.random() < probabilidadFinal;

      this.animacionCaptura = false;

      if (exito) {
        this.logsBatalla.unshift(`¡Increíble! ¡${this.pokemonSalvaje.nombre} fue capturado!`);
        this.cd.detectChanges();
        this.almacenarPokemonCapturado(this.pokemonSalvaje);
        setTimeout(() => {
          this.finalizarCombate(true);
        }, 2000);
      } else {
        this.logsBatalla.unshift(`¡Nooo! El Pokémon se liberó de la ball.`);
        this.cd.detectChanges();
        this.turnoJugador = false;
        setTimeout(() => {
          this.ejecutarTurnoRival();
        }, 1500);
      }
    }, 2000);
  }

  almacenarPokemonCapturado(pokemon: any) {
    let activeTeam: any[] = JSON.parse(localStorage.getItem('equipoPokemonActive') || '[]');
    if (activeTeam.length < 6) {
      activeTeam.push(pokemon);
      localStorage.setItem('equipoPokemonActive', JSON.stringify(activeTeam));
    } else {
      let pcBoxData = localStorage.getItem('caja1PC');
      let pcBox: any[] = pcBoxData ? JSON.parse(pcBoxData) : [];
      pcBox.push(pokemon);
      localStorage.setItem('caja1PC', JSON.stringify(pcBox));
      alert('¡El equipo está completo! Tu nuevo Pokémon fue enviado al PC de Bill.');
    }
    this.cargarEquipoLocal();
  }

  intentarHuida() {
    this.logsBatalla.unshift('¡Escapaste sin problemas!');
    this.menuAbierto = false;
    this.cd.detectChanges();
    setTimeout(() => {
      this.faseActual = 'exploracion';
      this.cd.detectChanges();
    }, 1200);
  }

  finalizarCombate(ganado: boolean) {
    this.faseActual = 'exploracion';
    this.pokemonSalvaje = null;
    this.cd.detectChanges();
  }

  iniciarMovimientoCelular(tecla: string) {
    this.detenerMovimientoCelular();
    this.procesarDireccion(tecla);
    this.intervaloCelular = setInterval(() => {
      this.procesarDireccion(tecla);
    }, this.velocidadPaso);
  }

  detenerMovimientoCelular() {
    if (this.intervaloCelular) {
      clearInterval(this.intervaloCelular);
      this.intervaloCelular = null;
    }
  }

  actualizarSprite() {
    const posX = -(this.frameX * this.anchoFrame);
    const posY = -(this.frameY * this.altoFrame);
    this.posicionFondo = `${posX}px ${posY}px`;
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

  obtenerUrlIconoRival(id: number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  }

  obtenerUrlIconoJugador(id: number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${id}.png`;
  }

  ngOnDestroy() {
    this.detenerMovimientoCelular();
  }
}
