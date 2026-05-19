import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JuegoService } from '../services/juego.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-zona-captura',
  standalone: false,
  templateUrl: './zona-captura.html',
  styleUrl: './zona-captura.css',
})
export class ZonaCaptura implements OnInit {
  private router = inject(Router);
  private juegoService = inject(JuegoService);
  private authService = inject(AuthService);

  faseActual: 'menu' | 'captura' | 'matchmaking' | 'combate' = 'menu';

  pokemonSalvaje: any = null;
  capturando: boolean = false;
  resultadoCaptura: string = '';

  usuariosSistema: any[] = [];
  oponenteSeleccionado: any = null;
  modoCombate: 'ia' | '1vs1' | '2vs2' = 'ia';

  equipoJugador: any[] = [];
  equipoOponente: any[] = [];
  historialCombate: string[] = [];
  turnoActivo: 'jugador' | 'oponente' = 'jugador';
  combateTerminado: boolean = false;

  ngOnInit() {
    this.cargarAlmacenamientoInicial();
    this.obtenerListaUsuarios();
  }

  cargarAlmacenamientoInicial() {
    const equipoActual = localStorage.getItem('equipoPokemon');
    this.equipoJugador = equipoActual
      ? JSON.parse(equipoActual)
      : [
          {
            id: 25,
            nombre: 'Pikachu',
            nivel: 15,
            hpMax: 45,
            hpActual: 45,
            ataques: ['Impactrueno', 'Ataque Rápido'],
          },
        ];
  }

  obtenerListaUsuarios() {
    this.usuariosSistema = [
      { id: 2, nombre: 'Gary', dinero: 4000 },
      { id: 3, nombre: 'Red', dinero: 5000 },
      { id: 4, nombre: 'Misty', dinero: 3500 },
    ];
  }

  cambiarFase(fase: 'menu' | 'captura' | 'matchmaking' | 'combate') {
    this.faseActual = fase;
    if (fase === 'captura') {
      this.generarPokemonSalvaje();
    }
  }

  generarPokemonSalvaje() {
    const idsPredefinidos = [1, 4, 7, 25, 133, 150];
    const idAleatorio = idsPredefinidos[Math.floor(Math.random() * idsPredefinidos.length)];

    this.pokemonSalvaje = {
      pokeApiId: idAleatorio,
      nombre:
        idAleatorio === 25
          ? 'Pikachu'
          : idAleatorio === 4
            ? 'Charmander'
            : idAleatorio === 7
              ? 'Squirtle'
              : idAleatorio === 1
                ? 'Bulbasaur'
                : idAleatorio === 133
                  ? 'Eevee'
                  : 'Mewtwo',
      nivel: Math.PI > 2 ? 10 : 5,
      hpMax: 50,
      hpActual: 50,
      sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${idAleatorio}.png`,
    };
    this.resultadoCaptura = '';
  }

  intentarCaptura() {
    this.capturando = true;
    setTimeout(() => {
      const exito = Math.random() > 0.4;
      if (exito) {
        this.resultadoCaptura = '¡Capturado con éxito!';
        this.almacenarPokemon(this.pokemonSalvaje);
      } else {
        this.resultadoCaptura = 'El Pokémon se escapó de la Pokebéball...';
      }
      this.capturando = false;
    }, 1500);
  }

  almacenarPokemon(nuevoPokemon: any) {
    if (this.equipoJugador.length < 6) {
      this.equipoJugador.push(nuevoPokemon);
      localStorage.setItem('equipoPokemon', JSON.stringify(this.equipoJugador));
    } else {
      let caja1Guardada = localStorage.getItem('caja1PC');
      let caja1: any[] = caja1Guardada ? JSON.parse(caja1Guardada) : [];
      caja1.push(nuevoPokemon);
      localStorage.setItem('caja1PC', JSON.stringify(caja1));
      alert('Tu equipo estaba lleno. ¡Se envió a la PC de Bill!');
    }
  }

  seleccionarOponente(usuario: any) {
    this.oponenteSeleccionado = usuario;
  }

  seleccionarModoYBuscar(modo: 'ia' | '1vs1' | '2vs2') {
    this.modoCombate = modo;
    if (modo === 'ia') {
      this.oponenteSeleccionado = { nombre: 'CPU Rival' };
    }
    this.prepararCombate();
  }

  prepararCombate() {
    this.equipoOponente = [
      {
        id: 4,
        nombre: 'Charmander',
        nivel: 14,
        hpMax: 40,
        hpActual: 40,
        ataques: ['Ascuas', 'Arañazo'],
      },
    ];
    this.historialCombate = ['¡Comienza la batalla por turnos!'];
    this.combateTerminado = false;
    this.turnoActivo = 'jugador';
    this.cambiarFase('combate');
  }

  ejecutarTurno(ataque: string) {
    if (this.turnoActivo !== 'jugador' || this.combateTerminado) return;

    this.historialCombate.unshift(`Tu Pokémon usó ${ataque}`);
    this.equipoOponente[0].hpActual -= 15;

    if (this.equipoOponente[0].hpActual <= 0) {
      this.equipoOponente[0].hpActual = 0;
      this.historialCombate.unshift('¡El Pokémon rival se ha debilitado! ¡Ganaste!');
      this.combateTerminado = true;
      return;
    }

    this.turnoActivo = 'oponente';
    setTimeout(() => {
      this.ejecutarTurnoEnemigo();
    }, 1500);
  }

  ejecutarTurnoEnemigo() {
    if (this.combateTerminado) return;

    const ataqueEnemigo = this.equipoOponente[0].ataques[0];
    this.historialCombate.unshift(`${this.oponenteSeleccionado.nombre} usa ${ataqueEnemigo}`);
    this.equipoJugador[0].hpActual -= 10;

    if (this.equipoJugador[0].hpActual <= 0) {
      this.equipoJugador[0].hpActual = 0;
      this.historialCombate.unshift('Tu Pokémon se ha debilitado... ¡Perdiste!');
      this.combateTerminado = true;
      return;
    }

    this.turnoActivo = 'jugador';
  }

  regresarAlMapa() {
    this.router.navigate(['/mapa-principal']);
  }
}
