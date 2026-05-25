import { ReferenciaPokemonModel } from "./referencia-pokemon.model";

/**
 * Representa la estructura de respuesta que contiene
 * una lista de referencias de Pokémon.
 */
export interface RespuestaModel {
  /**
   * Lista de referencias de Pokémon obtenidas en la respuesta.
   */
  results: ReferenciaPokemonModel[];
}
