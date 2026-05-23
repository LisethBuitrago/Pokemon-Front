import { Component, HostListener, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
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

  pokemonRival: any = null;

  pokeball: string = '/pokeball.png';
  faseActual: 'exploracion' | 'batalla' = 'exploracion';
  subFaseBatalla: 'menu' | 'ataques' = 'menu';

  spritePersonajeMujer = 'https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/green_manga_by_miused_dfz6h8l_ntt5ih';
  spritePersonajeHombre = 'https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/overworld_sprite_template_for_pokemon_games_by_cynthiacelestic_d8h0v36_cpg5j4';
  spriteActual = '';

  paso = 32; anchoMapa = 1024; altoMapa = 768; anchoVista = 800; altoVista = 600;
  pX = 512; pY = 384; camaraX = 0; camaraY = 0; spriteX = 0; spriteY = 0;
  estaMoviendose = false; velocidadPaso = 100;
  anchoFrame = 32; altoFrame = 48; frameX = 0; frameY = 0; posicionFondo = '0px 0px';
  private intervaloCelular: any = null;

  pokemonSalvaje: any = null; equipoJugador: any[] = []; pokemonActivo: any = null;
  logsBatalla: string[] = []; turnoJugador = true; menuAbierto = true;
  animacionCaptura = false; transicionOscura = false; menuStartAbierto = false;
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

  ngOnInit() {
    this.spriteActual = this.juegoService.generoSeleccionado === 'mujer' ? this.spritePersonajeMujer : this.spritePersonajeHombre;
    this.actualizarPosicion();
    this.actualizarSprite();
    this.cargarEquipoLocal();
  }

  cargarEquipoLocal() {
    this.equipoJugador = JSON.parse(localStorage.getItem('equipoPokemonActive') || '[]') || [
      { pokeApiId: 25, nombre: 'Pikachu', nivel: 20, hpMax: 60, hpActual: 60, ataques: ['Impactrueno', 'Rayo', 'Gruñido', 'Ataque Rápido'] },
    ];
    const primerPokemonVivo = this.equipoJugador.find(p => p.hpActual > 0);
    this.pokemonActivo = primerPokemonVivo ? primerPokemonVivo : this.equipoJugador[0];
  }

  @HostListener('window:keydown', ['$event'])
  moverse(event: KeyboardEvent) {
    if (this.faseActual === 'batalla' || this.menuStartAbierto) return;
    this.procesarDireccion(event.key.toLowerCase());
  }

  procesarDireccion(tecla: string) {
    if (this.estaMoviendose || this.faseActual === 'batalla' || this.menuStartAbierto) return;
    let proximoX = this.pX, proximoY = this.pY;
    switch (tecla) {
      case 'w': case 'arrowup': proximoY -= this.paso; this.frameY = 3; break;
      case 's': case 'arrowdown': proximoY += this.paso; this.frameY = 0; break;
      case 'a': case 'arrowleft': proximoX -= this.paso; this.frameY = 1; break;
      case 'd': case 'arrowright': proximoX += this.paso; this.frameY = 2; break;
      default: return;
    }
    const col = Math.floor(proximoX / this.paso), fila = Math.floor(proximoY / this.paso);
    const celda = this.colisiones[fila]?.[col] ?? 1;

    if (celda === 1) return;
    if (fila === 0 && (col === 15 || col === 16)) { this.router.navigate(['/mapa-principal']); return; }

    this.estaMoviendose = true; this.pX = proximoX; this.pY = proximoY;
    this.frameX = (this.frameX + 1) % 4;
    this.actualizarSprite(); this.actualizarPosicion();

    if (celda === 3 && Math.random() < 0.12) this.generarCombateSalvaje();
    setTimeout(() => { this.estaMoviendose = false; }, this.velocidadPaso);
  }

  generarCombateSalvaje() {
    this.estaMoviendose = true;
    const idsPoseidos = this.equipoJugador.map((p: any) => p.pokeApiId);
    let idAleatorio;
    do { idAleatorio = Math.floor(Math.random() * 151) + 1; } while (idsPoseidos.includes(idAleatorio));

    this.pokemonService.obtenerPokemonSalvaje(idAleatorio).subscribe({
      next: (respuesta) => {
        const data = respuesta.body;
        let ataques = ['Placaje'];
        if (data.listaMovimientos && data.listaMovimientos.length > 0) {
          ataques = data.listaMovimientos.slice(0, 4).map((mov: any) => mov.informacionMovimiento.nombre);
        }
        let hpMax = 50;
        if (data.estadisticas) {
          const hpStat = data.estadisticas.find((e: any) => e.informacionEstadistica.nombre === 'hp');
          if (hpStat) hpMax = hpStat.valorBase;
        }

        this.pokemonSalvaje = {
          pokeApiId: data.id,
          nombre: data.nombre.charAt(0).toUpperCase() + data.nombre.slice(1),
          nivel: Math.floor(Math.random() * 10) + 5,
          hpMax: hpMax,
          hpActual: hpMax,
          ataques: ataques,
        };
        this.faseActual = 'batalla';
        this.subFaseBatalla = 'menu';
        this.turnoJugador = true;
        this.logsBatalla = [`¡Un ${this.pokemonSalvaje.nombre} salvaje apareció!`];
        this.estaMoviendose = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Error obteniendo salvaje:', err);
        this.estaMoviendose = false;
        this.cd.detectChanges();
      }
    });
  }

  cambiarSubFase(fase: 'menu' | 'ataques') {
    this.subFaseBatalla = fase;
  }

  // ... (mantiene tus importaciones y variables iniciales)

  ejecutarMovimientoAtaque(ataque: string) {
    if (!this.turnoJugador || !this.pokemonSalvaje) return;

    this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} usó ${ataque}!`);

    // Daño al salvaje
    this.pokemonSalvaje.hpActual = Math.max(0, this.pokemonSalvaje.hpActual - 15);
    this.cd.detectChanges();

    this.turnoJugador = false;

    if (this.pokemonSalvaje.hpActual <= 0) {
      this.logsBatalla.unshift(`¡El ${this.pokemonSalvaje.nombre} salvaje fue derrotado!`);
      setTimeout(() => this.finalizarCombate(), 2000);
    } else {
      setTimeout(() => this.ejecutarTurnoRival(), 1500);
    }
  }

  ejecutarTurnoRival() {
    if (!this.pokemonSalvaje) return;

    const ataquesRival = this.pokemonSalvaje.ataques || ['Placaje'];
    const ataqueAleatorio = ataquesRival[Math.floor(Math.random() * ataquesRival.length)];

    this.logsBatalla.unshift(`¡${this.pokemonSalvaje.nombre} salvaje usó ${ataqueAleatorio}!`);

    this.pokemonActivo.hpActual = Math.max(0, this.pokemonActivo.hpActual - 10);
    localStorage.setItem('equipoPokemonActive', JSON.stringify(this.equipoJugador));
    this.cd.detectChanges();

    if (this.pokemonActivo.hpActual <= 0) {
      this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} se debilitó!`);

      this.actualizarEstadoPokemon(this.pokemonActivo, 'DEBILITADO');
      this.cd.detectChanges();

      const siguientePokemon = this.equipoJugador.find(p => p.hpActual > 0);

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

  actualizarEstadoPokemon(pokemon: any, nuevoEstado: string) {
    if (!pokemon.id) return; // Validación básica
    this.pokemonService.actualizarPokemon(
      pokemon.id, pokemon.nombre, pokemon.nivel, 0,
      pokemon.hpActual, pokemon.hpMax,
      pokemon.ataques[0] || '', pokemon.ataques[1] || '',
      pokemon.ataques[2] || '', pokemon.ataques[3] || '',
      nuevoEstado
    ).subscribe({
      next: () => console.log(`Estado guardado: ${nuevoEstado}`),
      error: (err) => console.error('Error al actualizar estado:', err)
    });
  }

  lanzarPokeball() {
    this.animacionCaptura = true;
    const sonidoCaptura = new Audio('/obtonerpokemon.mp3');
    sonidoCaptura.volume = 0.5;
    sonidoCaptura.play().catch(e => console.log("Audio bloqueado por navegador"));

    this.logsBatalla.unshift('¡Lanzaste una Pokéball!');
    this.logsBatalla.unshift('La Pokéball se mueve...');

    setTimeout(() => {
      this.animacionCaptura = false;
      this.cd.detectChanges();

      const idUsuario = Number(localStorage.getItem('idUsuario')) || 1;
      this.pokemonService.capturarPokemon(
        this.pokemonSalvaje.pokeApiId, this.pokemonSalvaje.nombre, this.pokemonSalvaje.nivel, 0,
        this.pokemonSalvaje.hpActual, this.pokemonSalvaje.hpMax,
        this.pokemonSalvaje.ataques[0] || '', this.pokemonSalvaje.ataques[1] || '',
        this.pokemonSalvaje.ataques[2] || '', this.pokemonSalvaje.ataques[3] || '', 'OK', idUsuario
      ).subscribe({
        next: () => {
          this.equipoJugador.push(this.pokemonSalvaje);
          localStorage.setItem('equipoPokemonActive', JSON.stringify(this.equipoJugador));
          this.pokemonCapturadoExitosamente = true;
          this.logsBatalla.unshift(`¡${this.pokemonSalvaje.nombre} fue capturado exitosamente!`);
          this.cd.detectChanges();
          this.pokemonService.registrarHistorialCaptura({ idUsuario: idUsuario, pokeApiId: this.pokemonSalvaje.pokeApiId, nombrePokemon: this.pokemonSalvaje.nombre }).subscribe();
        },
        error: (err) => {
          this.logsBatalla.unshift('¡El Pokémon se escapó de la Pokéball!');
          this.cd.detectChanges();
          setTimeout(() => this.ejecutarTurnoRival(), 1000);
        }
      });
    }, 700);
  }

  intentarHuida() {
    this.logsBatalla.unshift('¡Escapaste sin problemas!');
    setTimeout(() => this.finalizarCombate(), 1000);
  }

  finalizarCombate() {
    this.transicionOscura = true;
    this.cd.detectChanges();
    setTimeout(() => {
      this.faseActual = 'exploracion';
      this.pokemonSalvaje = null;
      this.pokemonCapturadoExitosamente = false;
      this.transicionOscura = false;
      this.cd.detectChanges();
    }, 500);
  }

  iniciarMovimientoCelular(tecla: string) { this.intervaloCelular = setInterval(() => this.procesarDireccion(tecla), this.velocidadPaso); }
  detenerMovimientoCelular() { clearInterval(this.intervaloCelular); }
  actualizarSprite() { this.posicionFondo = `${-(this.frameX * this.anchoFrame)}px ${-(this.frameY * this.altoFrame)}px`; }
  actualizarPosicion() { this.camaraX = Math.max(0, Math.min(this.anchoMapa - this.anchoVista, this.pX - this.anchoVista / 2)); this.camaraY = Math.max(0, Math.min(this.altoMapa - this.altoVista, this.pY - this.altoVista / 2)); this.spriteX = this.pX - this.camaraX; this.spriteY = this.pY - this.camaraY; }
  ngOnDestroy() { this.detenerMovimientoCelular(); }
  toggleMenuStart() { this.menuStartAbierto = !this.menuStartAbierto; }
}
