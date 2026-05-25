import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

/**
 * Servicio encargado de gestionar las operaciones
 * relacionadas con el Centro Pokémon.
 */
@Injectable({
  providedIn: 'root',
})
export class CentroPokemonService {

  /**
   * Cliente HTTP utilizado para realizar solicitudes al backend.
   */
  private cliente = inject(HttpClient);

  /**
   * URL base de los endpoints relacionados con el Centro Pokémon.
   */
  private readonly urlbase: string = 'https://gpcueb.org/pokemon-pokedes/centropokemon';

  /**
   * Obtiene las cabeceras HTTP necesarias para las solicitudes
   * autenticadas utilizando el token almacenado.
   *
   * @returns Cabeceras HTTP con el token de autorización.
   */
  private obtenerCabecerasUsuario(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  /**
   * Cura un Pokémon específico mediante su identificador.
   *
   * @param idPokemon Identificador del Pokémon a curar.
   * @returns Respuesta HTTP con el resultado de la operación.
   */
  curarPokemon(idPokemon: number) {
    return this.cliente.post(
      `${this.urlbase}/curar?idPokemon=${idPokemon}`,
      null,
      {
        headers: this.obtenerCabecerasUsuario(),
        observe: 'response',
        responseType: 'text'
      }
    );
  }

  /**
   * Cura un equipo completo de Pokémon.
   *
   * @param idsPokemon Lista de identificadores de los Pokémon a curar.
   * @returns Respuesta HTTP con el resultado de la operación.
   */
  curarEquipo(idsPokemon: number[]) {
    return this.cliente.post(
      `${this.urlbase}/curarEquipo`,
      idsPokemon,
      {
        headers: this.obtenerCabecerasUsuario(),
        observe: 'response',
        responseType: 'text'
      }
    );
  }
}
