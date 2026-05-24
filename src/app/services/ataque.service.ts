import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AtaqueModel } from '../models/ataque.model';

/**
 * Servicio encargado de gestionar las operaciones relacionadas
 * con los ataques dentro de la aplicación.
 */
@Injectable({
  providedIn: 'root',
})
export class AtaqueService {

  /**
   * Cliente HTTP utilizado para realizar solicitudes al backend.
   */
  private cliente = inject(HttpClient);

  /**
   * URL base de los endpoints relacionados con ataques.
   */
  private readonly urlbase: string = 'https://gpcueb.org/pokemon-pokedes/ataque';

  /**
   * Obtiene la lista completa de ataques registrados.
   *
   * @returns Respuesta HTTP con un arreglo de ataques.
   */
  getAtaques() {
    return this.cliente.get<AtaqueModel[]>(this.urlbase + '/mostrartodo', {
      observe: 'response',
    });
  }

  /**
   * Marca un ataque como baneado.
   *
   * @param nombre Nombre del ataque a banear.
   * @returns Respuesta en texto del servidor.
   */
  banearAtaque(nombre: string) {
    return this.cliente.post(
      this.urlbase + '/banear?nombre=' + encodeURIComponent(nombre),
      null,
      { responseType: 'text' }
    );
  }

  /**
   * Crea un nuevo ataque.
   *
   * @param nombre Nombre del ataque.
   * @param tipo Tipo del ataque.
   * @param potencia Potencia del ataque.
   * @param precision Precisión del ataque.
   * @returns Respuesta en texto del servidor.
   */
  crearAtaque(
    nombre: string,
    tipo: string,
    potencia: number,
    precision: number
  ) {
    return this.cliente.post(
      this.urlbase + '/crear?nombre=' + encodeURIComponent(nombre) +
      '&tipo=' + encodeURIComponent(tipo) +
      '&potencia=' + potencia +
      '&precision=' + precision,
      null,
      { responseType: 'text' }
    );
  }

  /**
   * Actualiza la información de un ataque existente.
   *
   * @param id Identificador del ataque.
   * @param nombre Nuevo nombre del ataque.
   * @param tipo Nuevo tipo del ataque.
   * @param potencia Nueva potencia del ataque.
   * @returns Respuesta en texto del servidor.
   */
  actualizarAtaque(
    id: number,
    nombre: string,
    tipo: string,
    potencia: number
  ) {
    return this.cliente.put(
      this.urlbase + '/actualizar?id=' + id +
      '&nombre=' + encodeURIComponent(nombre) +
      '&tipo=' + encodeURIComponent(tipo) +
      '&potencia=' + potencia,
      null,
      { responseType: 'text' }
    );
  }

  /**
   * Elimina un ataque mediante su identificador.
   *
   * @param id Identificador del ataque.
   * @returns Respuesta en texto del servidor.
   */
  eliminarAtaque(id: number) {
    return this.cliente.delete(this.urlbase + '/eliminar?id=' + id, {
      responseType: 'text',
    });
  }

  /**
   * Busca ataques según su tipo.
   *
   * @param tipo Tipo de ataque a buscar.
   * @returns Respuesta HTTP con una lista de ataques encontrados.
   */
  buscarPorTipo(tipo: string) {
    return this.cliente.get<AtaqueModel[]>(
      this.urlbase + '/buscarportipo?tipo=' + encodeURIComponent(tipo),
      {
        observe: 'response',
      }
    );
  }

  /**
   * Obtiene la lista de ataques utilizando autenticación
   * mediante token de administrador.
   *
   * @returns Respuesta HTTP con los ataques registrados.
   */
  getAtaquesAdmin() {
    const token = localStorage.getItem('admin_token');

    // DEBUG: Esto saldrá en la consola del navegador F12
    console.log("DEBUG - Token recuperado:", token);

    const headers = new HttpHeaders().set(
      'Authorization',
      `Bearer ${token || ''}`
    );

    console.log(
      "DEBUG - Headers enviadas:",
      headers.get('Authorization')
    );

    return this.cliente.get<any>(`${this.urlbase}/mostrartodo`, {
      headers: headers,
      observe: 'response',
    });
  }
}
