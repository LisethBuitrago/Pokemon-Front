import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CapturaModel } from '../models/captura.model';

/**
 * Servicio encargado de gestionar las operaciones
 * relacionadas con las capturas de Pokémon.
 */
@Injectable({
  providedIn: 'root',
})
export class CapturaService {

  /**
   * Cliente HTTP utilizado para realizar solicitudes al backend.
   */
  private cliente = inject(HttpClient);

  /**
   * URL base de los endpoints relacionados con capturas.
   */
  private readonly urlbase: string = 'https://gpcueb.org/pokemon-pokedes/captura';

  /**
   * Registra una nueva captura de Pokémon.
   *
   * @param nuevaCaptura Información de la captura a registrar.
   * @returns Respuesta HTTP con los datos de la captura registrada.
   */
  registrarCaptura(nuevaCaptura: CapturaModel) {
    return this.cliente.post<CapturaModel>(
      `${this.urlbase}/registrar`,
      nuevaCaptura,
      { observe: 'response' }
    );
  }

  /**
   * Obtiene el historial de capturas de un usuario.
   *
   * @param idUsuario Identificador del usuario.
   * @returns Respuesta HTTP con la lista de capturas realizadas.
   */
  obtenerHistorial(idUsuario: number) {
    return this.cliente.get<CapturaModel[]>(
      `${this.urlbase}/historial?idUsuario=${idUsuario}`,
      { observe: 'response' }
    );
  }
}
