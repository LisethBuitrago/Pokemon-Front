import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { InventarioModel } from '../models/inventario.model';

/**
 * Servicio encargado de gestionar las operaciones
 * relacionadas con el inventario y la mochila del usuario.
 */
@Injectable({
  providedIn: 'root',
})
export class InventarioService {

  /**
   * Cliente HTTP utilizado para realizar solicitudes al backend.
   */
  private cliente = inject(HttpClient);

  /**
   * URL base de los endpoints relacionados con el inventario.
   */
  private readonly urlbase: string = 'https://gpcueb.org/pokemon-pokedes/inventario';

  /**
   * Obtiene la mochila de un usuario con los elementos disponibles.
   *
   * @param idUsuario Identificador del usuario.
   * @returns Respuesta HTTP con la lista de elementos del inventario.
   */
  verMochila(idUsuario: number) {
    return this.cliente.get<InventarioModel[]>(
      `${this.urlbase}/mochila?idUsuario=${idUsuario}`,
      {
        observe: 'response'
      }
    );
  }

  /**
   * Obtiene el catálogo completo de inventario utilizando
   * autenticación mediante token de administrador.
   *
   * @returns Lista completa de elementos registrados.
   */
  listarCatalogo() {
    const token = localStorage.getItem('admin_token');

    const headers = new HttpHeaders().set(
      'Authorization',
      `Bearer ${token}`
    );

    return this.cliente.get<InventarioModel[]>(
      `${this.urlbase}/listar-todo`,
      {
        headers
      }
    );
  }
}
