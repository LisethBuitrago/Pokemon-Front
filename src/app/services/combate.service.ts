import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CombateModel } from '../models/combate.model';

/**
 * Servicio encargado de gestionar las operaciones
 * relacionadas con los combates Pokémon.
 */
@Injectable({
  providedIn: 'root',
})
export class CombateService {

  /**
   * Cliente HTTP utilizado para realizar solicitudes al backend.
   */
  private cliente = inject(HttpClient);

  /**
   * URL base de los endpoints relacionados con combates.
   */
  private readonly urlbase: string = 'https://gpcueb.org/pokemon-pokedes/combate';

  /**
   * Registra un combate realizado.
   *
   * @param datosCombate Información del combate a registrar.
   * @returns Respuesta HTTP con los datos del combate registrado.
   */
  registrarCombate(datosCombate: CombateModel) {
    return this.cliente.post<CombateModel>(
      `${this.urlbase}/registrar`,
      datosCombate,
      {
        observe: 'response',
      }
    );
  }

  /**
   * Obtiene el historial de combates de un usuario.
   *
   * @param idUser Identificador del usuario.
   * @returns Respuesta HTTP con la lista de combates registrados.
   */
  obtenerHistorial(idUser: number) {
    return this.cliente.get<CombateModel[]>(
      `${this.urlbase}/historial?idUser=${idUser}`,
      {
        observe: 'response',
      }
    );
  }

  /**
   * Calcula el daño generado durante un combate
   * utilizando los datos proporcionados.
   *
   * @param payload Información necesaria para calcular el daño.
   * @returns Resultado numérico correspondiente al daño calculado.
   */
  calcularDanio(payload: any) {

    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.cliente.post<number>(
      `${this.urlbase}/calcular-danio`,
      payload,
      { headers }
    );
  }
}
