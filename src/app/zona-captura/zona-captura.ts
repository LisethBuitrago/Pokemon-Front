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
  private combateService = inject(CombateService);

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

  pokemonSalvaje: any = null;
  equipoJugador: any[] = [];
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

  ngOnInit() {
    this.spriteActual = this.juegoService.generoSeleccionado === 'mujer' ? this.spritePersonajeMujer : this.spritePersonajeHombre;
    this.actualizarPosicion();
    this.actualizarSprite();
    this.cargarEquipoLocal();
  }

  cargarEquipoLocal() {
    const rawData = localStorage.getItem('equipoPokemonActive');
    if (rawData) {
      this.equipoJugador = JSON.parse(rawData).map((p: any) => ({
        ...p,
        pokeApiId: p.pokeApiId || p.pokeApild,
        estadisticas: p.estadisticas || { ataque: 50, defensa: 50, velocidad: 50 }
      }));
    } else {
      this.equipoJugador = [{ pokeApiId: 25, nombre: 'Pikachu', nivel: 20, hpMax: 60, hpActual: 60, ataques: ['Impactrueno', 'Rayo', 'Gruñido', 'Ataque Rápido'], estadisticas: { ataque: 55, defensa: 40 } }];
    }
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

    if (!this.pokemonActivo || this.pokemonActivo.hpActual <= 0) {
      const primerPokemonVivo = this.equipoJugador.find(p => p.hpActual > 0);
      this.pokemonActivo = primerPokemonVivo ? primerPokemonVivo : this.equipoJugador[0];
    }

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

        this.pokemonSalvaje = {
          pokeApiId: data.id,
          nombre: data.nombre.charAt(0).toUpperCase() + data.nombre.slice(1),
          nivel: Math.floor(Math.random() * 10) + 5,
          hpMax: hpMax,
          hpActual: hpMax,
          estadisticas: { ataque: atk, defensa: def, ataqueEspecial: spAtk, defensaEspecial: spDef, velocidad: vel },
          ataques: ataques,
          estado: null
        };

        this.faseActual = 'batalla';
        this.subFaseBatalla = 'menu';
        this.turnoJugador = true;
        this.logsBatalla = [`¡Un ${this.pokemonSalvaje.nombre} salvaje apareció!`, `¡Adelante, ${this.pokemonActivo.nombre}!`];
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

  calcularDanio(atacante: any, defensor: any): number {
    const nivel = atacante.nivel || 10;
    const atk = atacante.estadisticas?.ataque || 20;
    const def = defensor.estadisticas?.defensa || 20;
    const poderAtaque = 50;

    let danio = Math.floor((((2 * nivel / 5 + 2) * poderAtaque * (atk / def)) / 50) + 2);
    const aleatorio = Math.random() * (1 - 0.85) + 0.85;
    return Math.floor(danio * aleatorio);
  }

  ejecutarMovimientoAtaque(ataque: string) {
    if (!this.turnoJugador || !this.pokemonSalvaje || !this.pokemonActivo) return;

    this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} usó ${ataque}!`);

    const payload = {
      nivel: this.pokemonActivo.nivel,
      atk: this.pokemonActivo.estadisticas.ataque,
      def: this.pokemonSalvaje.estadisticas.defensa,
      tipoAtk: this.pokemonActivo.tipo || 'normal',
      tipoDef: this.pokemonSalvaje.tipo || 'normal'
    };

    this.combateService.calcularDanio(payload).subscribe({
      next: (danio) => {
        this.pokemonSalvaje.hpActual = Math.max(0, this.pokemonSalvaje.hpActual - danio);
        this.logsBatalla.unshift(`¡Hiciste ${danio} puntos de daño!`);
        this.cd.detectChanges();

        this.turnoJugador = false;

        if (this.pokemonSalvaje.hpActual <= 0) {
          this.logsBatalla.unshift(`¡El ${this.pokemonSalvaje.nombre} fue derrotado!`);
          setTimeout(() => this.finalizarCombate(), 2000);
        } else {
          setTimeout(() => this.ejecutarTurnoRival(), 1500);
        }
      },
      error: (err) => {
        console.error("Error al calcular daño:", err);
        this.pokemonSalvaje.hpActual -= 10;
        this.cd.detectChanges();
        this.turnoJugador = false;
        setTimeout(() => this.ejecutarTurnoRival(), 1500);
      }
    });
  }

  ejecutarTurnoRival() {
    if (!this.pokemonSalvaje || !this.pokemonActivo) return;

    const payloadRival = {
      nivel: this.pokemonSalvaje.nivel,
      atk: this.pokemonSalvaje.estadisticas.ataque,
      def: this.pokemonActivo.estadisticas.defensa,
      tipoAtk: this.pokemonSalvaje.tipo || 'normal',
      tipoDef: this.pokemonActivo.tipo || 'normal'
    };

    this.pokemonService.cliente.post<number>('http://localhost:8080/combate/calcular-danio', payloadRival)
      .subscribe((danioRecibido) => {
        this.pokemonActivo.hpActual = Math.max(0, this.pokemonActivo.hpActual - danioRecibido);
        this.logsBatalla.unshift(`¡Recibiste ${danioRecibido} puntos de daño!`);
        localStorage.setItem('equipoPokemonActive', JSON.stringify(this.equipoJugador));
        this.cd.detectChanges();

        if (this.pokemonActivo.hpActual <= 0) {
          this.procesarDebilitamiento();
        } else {
          this.turnoJugador = true;
          this.cd.detectChanges();
        }
      });
  }

  procesarDebilitamiento() {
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

    const expGanada = (this.pokemonSalvaje.nivel * 10);
    const dineroGanado = (this.pokemonSalvaje.nivel * 5);
    this.pokemonActivo.experiencia = (this.pokemonActivo.experiencia || 0) + expGanada;

    if (this.pokemonActivo.experiencia >= 100) {
      this.pokemonActivo.nivel += 1;
      this.pokemonActivo.experiencia -= 100;
      this.logsBatalla.unshift(`¡${this.pokemonActivo.nombre} subió al nivel ${this.pokemonActivo.nivel}!`);
    }

    this.actualizarPokemon(this.pokemonActivo, 'OK');

    const dineroActual = Number(localStorage.getItem('dinero') || 0);
    localStorage.setItem('dinero', (dineroActual + dineroGanado).toString());

    this.logsBatalla.unshift(`¡Ganaste ${expGanada} EXP y $${dineroGanado}!`);
    this.cd.detectChanges();

    setTimeout(() => {
      this.faseActual = 'exploracion';
      this.pokemonSalvaje = null;
      this.transicionOscura = false;
      this.cd.detectChanges();
    }, 2000);
  }

  iniciarMovimientoCelular(tecla: string) { this.intervaloCelular = setInterval(() => this.procesarDireccion(tecla), this.velocidadPaso); }
  detenerMovimientoCelular() { clearInterval(this.intervaloCelular); }
  actualizarSprite() { this.posicionFondo = `${-(this.frameX * this.anchoFrame)}px ${-(this.frameY * this.altoFrame)}px`; }
  actualizarPosicion() { this.camaraX = Math.max(0, Math.min(this.anchoMapa - this.anchoVista, this.pX - this.anchoVista / 2)); this.camaraY = Math.max(0, Math.min(this.altoMapa - this.altoVista, this.pY - this.altoVista / 2)); this.spriteX = this.pX - this.camaraX; this.spriteY = this.pY - this.camaraY; }
  ngOnDestroy() { this.detenerMovimientoCelular(); }
  toggleMenuStart() { this.menuStartAbierto = !this.menuStartAbierto; }
}
