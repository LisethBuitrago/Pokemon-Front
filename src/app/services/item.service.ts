import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ItemModel } from '../models/item.model';

/**
 * Servicio encargado de gestionar las operaciones
 * relacionadas con los ítems del sistema.
 */
@Injectable({
  providedIn: 'root',
})
export class ItemService {

  /**
   * Cliente HTTP utilizado para realizar solicitudes al backend.
   */
  private cliente = inject(HttpClient);

  /**
   * URL base de los endpoints del sistema.
   */
  private readonly urlbase: string = 'https://gpcueb.org/pokemon-pokedes';

  /**
   * Obtiene el catálogo completo de ítems disponibles.
   *
   * @returns Respuesta HTTP con la lista de ítems registrados.
   */
  verCatalogo() {
    return this.cliente.get<ItemModel[]>(
      this.urlbase + '/item/catalogo',
      {
        observe: 'response',
      }
    );
  }
}
