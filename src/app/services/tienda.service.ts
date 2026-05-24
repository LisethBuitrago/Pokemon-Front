import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

/**
 * Servicio encargado de gestionar las operaciones
 * relacionadas con la tienda del juego.
 */
@Injectable({
  providedIn: 'root',
})
export class TiendaService {

  /**
   * Cliente HTTP utilizado para realizar solicitudes al backend.
   */
  private cliente = inject(HttpClient);

  /**
   * URL base de los endpoints relacionados con la tienda.
   */
  private readonly urlbase: string = 'https://gpcueb.org/pokemon-pokedes';

  /**
   * Realiza la compra de un ítem para un usuario.
   *
   * @param idUsuario Identificador del usuario que realiza la compra.
   * @param idItem Identificador del ítem a comprar.
   * @returns Respuesta HTTP con el resultado de la operación.
   */
  comprarItem(idUsuario: number, idItem: number) {
    return this.cliente.post(
      `${this.urlbase}/comprar?idUsuario=${idUsuario}&idItem=${idItem}`,
      null,
      {
        observe: 'response',
        responseType: 'text'
      }
    );
  }
}
