import { Injectable } from '@angular/core';

/**
 * Servicio encargado de almacenar y gestionar
 * información relacionada con el estado del juego.
 */
@Injectable({
  providedIn: 'root',
})
export class JuegoService {

  /**
   * Género seleccionado por el usuario dentro del juego.
   * El valor predeterminado es "chico".
   */
  generoSeleccionado: string = 'chico';
}
