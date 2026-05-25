import { Component, signal } from '@angular/core';

/**
 * Componente principal de la aplicación.
 * Se encarga de cargar la estructura base
 * y servir como punto de entrada del sistema.
 */
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('pokemon-front');
}
