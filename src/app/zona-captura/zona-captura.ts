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
  private pokemonService = inject(PokemonService);

  pokeball: string = '/pokeball.png';
  faseActual: 'exploracion' | 'batalla' = 'exploracion';
  subFaseBatalla: 'menu' | 'ataques' | 'bolsa' | 'pokemon' = 'menu';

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
  transicionOscura = false;
  animacionCaptura = false;
  menuStartAbierto: boolean = false;
  pokemonCapturadoExitosamente = false;

  opcionesMenu: string[] = ['POKÉDEX', 'POKÉMON', 'MOCHILA', 'PC DE BILL', 'ENTRENADOR', 'SALIR'];
  menuSeleccionado: number = 0;

  colisiones: number[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,1,],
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

  ngOnInit() {
    this.spriteActual =
      this.juegoService.generoSeleccionado === 'mujer'
        ? this.spritePersonajeMujer
        : this.spritePersonajeHombre;
    this.actualizarPosicion();
    this.actualizarSprite();
    this.cargarEquipoLocal();
  }

  cargarEquipoLocal() {
    this.equipoJugador = JSON.parse(localStorage.getItem('equipoPokemonActive') || '[]') || [
      {
        pokeApiId: 25,
        nombre: 'Pikachu',
        nivel: 16,
        hpMax: 48,
        hpActual: 48,
        ataques: ['Impactrueno', 'Rayo', 'Gruñido', 'Ataque Rápido'],
      },
    ];
    this.pokemonActivo = this.equipoJugador[0];
  }

  @HostListener('window:keydown', ['$event'])
  moverse(event: KeyboardEvent) {
    if (this.faseActual === 'batalla' || this.menuStartAbierto) return;
    this.procesarDireccion(event.key.toLowerCase());
  }

  procesarDireccion(tecla: string) {
    if (this.estaMoviendose || this.faseActual === 'batalla' || this.menuStartAbierto) return;

    let proximoX = this.pX,
      proximoY = this.pY;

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

    const col = Math.floor(proximoX / this.paso),
      fila = Math.floor(proximoY / this.paso);
    const celda = this.colisiones[fila]?.[col] ?? 1;

    if (celda === 1) return;
    if (fila === 0 && (col === 15 || col === 16)) {
      this.router.navigate(['/mapa-principal']);
      return;
    }

    this.estaMoviendose = true;
    this.pX = proximoX;
    this.pY = proximoY;
    this.frameX = (this.frameX + 1) % 4;
    this.actualizarSprite();
    this.actualizarPosicion();

    if (celda === 3 && Math.random() < 0.12) this.generarCombateSalvaje();

    setTimeout(() => {
      this.estaMoviendose = false;
    }, this.velocidadPaso);
  }

  generarCombateSalvaje() {
    this.estaMoviendose = true;

    const idsPoseidos = this.equipoJugador.map((p: any) => p.pokeApiId);
    let idAleatorio;
    do {
      idAleatorio = Math.floor(Math.random() * 151) + 1;
    } while (idsPoseidos.includes(idAleatorio));

    this.pokemonService.obtenerPokemonSalvaje(idAleatorio).subscribe({
      next: (respuesta) => {
        const data = respuesta.body;

        // Extraer los primeros 4 ataques del Pokémon (si tiene menos, agarra los que tenga)
        let ataques = ['Placaje']; // Ataque por defecto por si ocurre un error
        if (data.listaMovimientos && data.listaMovimientos.length > 0) {
          ataques = data.listaMovimientos
            .slice(0, 4)
            .map((mov: any) => mov.informacionMovimiento.nombre);
        }

        // Buscar la estadística de HP real (generalmente es la primera en PokeAPI)
        let hpMax = 50;
        if (data.estadisticas) {
          const hpStat = data.estadisticas.find((e: any) => e.informacionEstadistica.nombre === 'hp');
          if (hpStat) hpMax = hpStat.valorBase;
        }

        const nombreCapitalizado = data.nombre.charAt(0).toUpperCase() + data.nombre.slice(1);

        this.pokemonSalvaje = {
          pokeApiId: data.id,
          nombre: nombreCapitalizado,
          nivel: Math.floor(Math.random() * 10) + 5, // Nivel aleatorio entre 5 y 14
          hpMax: hpMax,
          hpActual: hpMax,
          ataques: ataques,
        };
        this.faseActual = 'batalla';
        this.subFaseBatalla = 'menu';
        this.logsBatalla = [`¡Un ${this.pokemonSalvaje.nombre} salvaje apareció!`];
        this.estaMoviendose = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error obteniendo el Pokémon salvaje:', err);
        this.estaMoviendose = false;
        this.logsBatalla = [`El pasto se movió, pero no apareció nada...`];
        this.cd.detectChanges();
      }
    });
  }
  cambiarSubFase(fase: 'menu' | 'ataques' | 'bolsa' | 'pokemon') {
    this.subFaseBatalla = fase;
  }

  ejecutarAtaque(ataque: string) {
    this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} usó ${ataque}!`);
    this.pokemonSalvaje.hpActual -= 10;
    this.cd.detectChanges();
    setTimeout(() => this.ejecutarTurnoRival(), 1000);
  }

  ejecutarTurnoRival() {
    this.logsBatalla.unshift(`¡El rival atacó!`);
    this.pokemonActivo.hpActual -= 5;
    this.cambiarSubFase('menu');
    this.cd.detectChanges();
  }

  cambiarPokemon(index: number) {
    if (index >= 0 && index < this.equipoJugador.length) {
      this.pokemonActivo = this.equipoJugador[index];
      this.logsBatalla.unshift(`¡Adelante, ${this.pokemonActivo.nombre}!`);
      this.cambiarSubFase('menu');
      this.cd.detectChanges();
    }
  }

  ejecutarMovimientoAtaque(ataque: string) {
    if (!this.turnoJugador) return;

    this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} usó ${ataque}!`);

    this.pokemonSalvaje.hpActual -= 10;

    this.cd.detectChanges();

    this.turnoJugador = false;
    setTimeout(() => {
      this.ejecutarTurnoRival();
    }, 1000);
  }

  abrirBolsa() {
    this.cambiarSubFase('bolsa');
    this.logsBatalla.unshift('Abriendo la mochila...');
    this.cd.detectChanges();
  }

  lanzarPokeball() {

    this.animacionCaptura = true;

    const sonidoCaptura = new Audio('/obtonerpokemon.mp3');
    sonidoCaptura.volume = 0.5;
    sonidoCaptura.play();

    this.logsBatalla.unshift('¡Lanzaste una Pokéball!');
    this.logsBatalla.unshift('La Pokéball se mueve...');

    // Tiempo de animación de la pokeball
    setTimeout(() => {

      this.animacionCaptura = false;

      this.cd.detectChanges();

      const idUsuario = Number(localStorage.getItem('idUsuario')) || 1;

      console.log('--- INTENTANDO CAPTURAR POKÉMON ---');
      console.log('ID Usuario:', idUsuario);
      console.log('Datos del Pokémon salvaje:', this.pokemonSalvaje);

      this.pokemonService.capturarPokemon(
        this.pokemonSalvaje.pokeApiId,
        this.pokemonSalvaje.nombre,
        this.pokemonSalvaje.nivel,
        0,
        this.pokemonSalvaje.hpActual,
        this.pokemonSalvaje.hpMax,
        this.pokemonSalvaje.ataques[0] || '',
        this.pokemonSalvaje.ataques[1] || '',
        this.pokemonSalvaje.ataques[2] || '',
        this.pokemonSalvaje.ataques[3] || '',
        'OK'
      ).subscribe({

        next: (respuesta) => {

          console.log('✅ ÉXITO: El backend guardó el Pokémon correctamente.');
          console.log('Respuesta del servidor:', respuesta);

          this.equipoJugador.push(this.pokemonSalvaje);

          localStorage.setItem(
            'equipoPokemonActive',
            JSON.stringify(this.equipoJugador)
          );

          this.pokemonCapturadoExitosamente = true;

          this.logsBatalla.unshift(
            `¡${this.pokemonSalvaje.nombre} fue capturado exitosamente!`
          );

          this.cd.detectChanges();

          // Tiempo que se ve el mensaje
          setTimeout(() => {

            this.transicionOscura = true;

            // Tiempo del fade negro
            setTimeout(() => {

              this.finalizarCombate();

              this.transicionOscura = false;

            }, 500);

          }, 900);

        },

        error: (err) => {

          console.error('❌ ERROR: El backend rechazó la captura.');
          console.error('Detalle del error:', err);

          this.logsBatalla.unshift(
            'Error al guardar el Pokémon en el servidor.'
          );

          this.logsBatalla.unshift(
            'El Pokémon escapó del sistema...'
          );

          this.cd.detectChanges();

          setTimeout(() => {

            this.transicionOscura = true;

            setTimeout(() => {

              this.finalizarCombate();

              this.transicionOscura = false;

            }, 500);

          }, 800);

        }

      });

    }, 700);

  }

  intentarHuida() {
    this.logsBatalla.unshift('¡Escapaste!');
    setTimeout(() => this.finalizarCombate(), 1000);
  }

  finalizarCombate() {
    this.faseActual = 'exploracion';
    this.pokemonSalvaje = null;
    this.pokemonCapturadoExitosamente = false;
  }

  iniciarMovimientoCelular(tecla: string) {
    this.intervaloCelular = setInterval(() => this.procesarDireccion(tecla), this.velocidadPaso);
  }
  detenerMovimientoCelular() {
    clearInterval(this.intervaloCelular);
  }
  actualizarSprite() {
    this.posicionFondo = `${-(this.frameX * this.anchoFrame)}px ${-(this.frameY * this.altoFrame)}px`;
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

  ngOnDestroy() {
    this.detenerMovimientoCelular();
  }

  toggleMenuStart() {
    this.menuStartAbierto = !this.menuStartAbierto;
  }
}
