import { Component, HostListener, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { JuegoService } from '../services/juego.service';

@Component({
  selector: 'app-zona-gimnasio',
  standalone: false,
  templateUrl: './zona-gimnasio.html',
  styleUrl: './zona-gimnasio.css',
})
export class ZonaGimnasio implements OnInit, OnDestroy {
  private router = inject(Router);
  private juegoService = inject(JuegoService);

  mapaGimnasio = '/zona-gimnasio.jpg';

  spritePersonajeMujer =
    'https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/green_manga_by_miused_dfz6h8l_ntt5ih';

  spritePersonajeHombre =
    'https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/overworld_sprite_template_for_pokemon_games_by_cynthiacelestic_d8h0v36_cpg5j4';

  spriteActual = '';

  posicionFondo = '0px 0px';

  transicionActiva = false;

  paso = 32;

  anchoMapa = 500;
  altoMapa = 602;

  anchoVista = 800;
  altoVista = 600;

  // POSICIÓN EXACTA DE ENTRADA
  pX = 224;
  pY = 544;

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
    [1, 1, 1, 1, 1, 4, 4, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 4, 0, 0, 0, 4, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 2, 2, 4, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1, 1],
  ];

  ngOnInit() {
    if (this.juegoService.generoSeleccionado === 'mujer') {
      this.spriteActual = this.spritePersonajeMujer;
    } else {
      this.spriteActual = this.spritePersonajeHombre;
    }

    this.actualizarPosicion();
    this.actualizarSprite();
  }

  ngOnDestroy() {
    this.detenerMovimiento();
  }

  @HostListener('window:keydown', ['$event'])
  manejarTeclado(event: KeyboardEvent) {
    const tecla = event.key.toLowerCase();

    if (this.transicionActiva) return;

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
    if (this.direccionActual === direccion || this.transicionActiva) return;

    this.direccionActual = direccion;

    this.moverPersonaje(direccion);

    if (this.intervaloMovimiento) {
      clearInterval(this.intervaloMovimiento);
    }

    this.intervaloMovimiento = setInterval(() => {
      this.moverPersonaje(direccion);
    }, 120);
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

    console.clear();
    console.log('Fila:', fila);
    console.log('Col:', col);
    console.log('Celda:', celda);

    if (celda === 1) return;

    if (celda === 2) {
      this.transicionActiva = true;

      setTimeout(() => {
        this.router.navigate(['/mapa-principal']);
      }, 500);

      return;
    }

    if (celda === 3) {
      console.log('Combate líder');
    }

    if (celda === 4) {
      console.log('Combate IA');
    }

    this.pX = futuroX;
    this.pY = futuroY;

    this.frameX = (this.frameX + 1) % 4;

    this.actualizarPosicion();
    this.actualizarSprite();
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
    const posX = -(this.frameX * this.anchoFrame);
    const posY = -(this.frameY * this.altoFrame);

    this.posicionFondo = `${posX}px ${posY}px`;
  }

  obtenerClaseDebug(valor: number): string {
    if (valor === 1) return 'obstacle';
    if (valor === 2) return 'salida';
    if (valor === 3) return 'lider';
    if (valor === 4) return 'ia';

    return 'piso';
  }
}
