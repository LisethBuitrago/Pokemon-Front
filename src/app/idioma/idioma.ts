import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Componente encargado de gestionar la pantalla de selección
 * e ingreso al juego según el idioma configurado.
 */
@Component({
  selector: 'app-idioma',
  standalone: false,
  templateUrl: './idioma.html',
  styleUrl: './idioma.css',
})
export class Idioma {
  private router = inject(Router);

  /** Indica si la transición de carga está activa */
  estaCargando = false;

  opcionSeleccionada: number | null = null;

  /** URL de la imagen de fondo */
  mapa: string = 'https://i.pinimg.com/474x/1f/54/8b/1f548b23b9593e31b58d2e23c70f2293.jpg';

  /**
   * Maneja la entrada al juego y redirige al login.
   */
  entrarAlJuego() {
    const audioBoton = new Audio('/botones.mp3');
    audioBoton.play().catch(e => console.log("Audio bloqueado por el navegador"));

    this.estaCargando = true;

    setTimeout(() => {
      this.router.navigate(['/login-usuario']);
    }, 800);
  }
}
