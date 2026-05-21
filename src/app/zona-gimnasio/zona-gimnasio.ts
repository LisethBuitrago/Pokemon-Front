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

  anchoMapa = 500;
  altoMapa = 602;

  anchoVista = 320;
  altoVista = 240;

  pX = 500;
  pY = 600;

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

  zonaSalida = {
    x: 470,
    y: 690,
    ancho: 100,
    alto: 40,
  };

  zonaLider = {
    x: 450,
    y: 180,
    ancho: 120,
    alto: 80,
  };

  obstaculos = [
    { x: 0, y: 0, ancho: 1024, alto: 40 },
    { x: 0, y: 730, ancho: 1024, alto: 40 },
    { x: 0, y: 0, ancho: 40, alto: 768 },
    { x: 980, y: 0, ancho: 40, alto: 768 },

    // máquinas ejemplo
    { x: 180, y: 250, ancho: 120, alto: 60 },
    { x: 700, y: 250, ancho: 120, alto: 60 },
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
    }, 50);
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

    const velocidad = 6;

    if (direccion === 'w') {
      futuroY -= velocidad;
      this.frameY = 3;
    }

    if (direccion === 's') {
      futuroY += velocidad;
      this.frameY = 0;
    }

    if (direccion === 'a') {
      futuroX -= velocidad;
      this.frameY = 1;
    }

    if (direccion === 'd') {
      futuroX += velocidad;
      this.frameY = 2;
    }

    this.frameX = this.frameX === 0 ? 1 : this.frameX === 1 ? 2 : 0;

    if (!this.hayColision(futuroX, futuroY)) {
      this.pX = futuroX;
      this.pY = futuroY;
    }

    this.actualizarPosicion();
    this.actualizarSprite();
  }

  hayColision(futuroX: number, futuroY: number): boolean {
    const pieX = futuroX + 6;
    const pieY = futuroY + 30;

    const pieAncho = 20;
    const pieAlto = 18;

    for (let obs of this.obstaculos) {
      if (
        pieX < obs.x + obs.ancho &&
        pieX + pieAncho > obs.x &&
        pieY < obs.y + obs.alto &&
        pieY + pieAlto > obs.y
      ) {
        return true;
      }
    }

    return false;
  }

  actualizarPosicion() {
    this.camaraX = Math.max(
      0,
      Math.min(this.pX - this.anchoVista / 2, this.anchoMapa - this.anchoVista),
    );

    this.camaraY = Math.max(
      0,
      Math.min(this.pY - this.altoVista / 2, this.altoMapa - this.altoVista),
    );

    this.spriteX = this.pX - this.camaraX;
    this.spriteY = this.pY - this.camaraY;

    this.verificarInteracciones();

    // DEBUG
    console.clear();
    console.log('PX:', this.pX);
    console.log('PY:', this.pY);
  }

  actualizarSprite() {
    const posX = -(this.frameX * this.anchoFrame);
    const posY = -(this.frameY * this.altoFrame);

    this.posicionFondo = `${posX}px ${posY}px`;
  }

  verificarInteracciones() {
    // SALIDA
    if (this.estaPisando(this.pX, this.pY, this.zonaSalida)) {
      if (!this.transicionActiva) {
        this.transicionActiva = true;

        this.detenerMovimiento();

        setTimeout(() => {
          this.router.navigate(['/mapa-principal']);
        }, 800);
      }
    }

    if (this.estaPisando(this.pX, this.pY, this.zonaLider)) {
      console.log('Zona líder gimnasio');
    }
  }

  estaPisando(x: number, y: number, zona: any): boolean {
    const pieX = x + 6;
    const pieY = y + 30;

    const pieAncho = 20;
    const pieAlto = 18;

    return (
      pieX < zona.x + zona.ancho &&
      pieX + pieAncho > zona.x &&
      pieY < zona.y + zona.alto &&
      pieY + pieAlto > zona.y
    );
  }
}
