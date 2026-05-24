/**
 * Representa la información de una visita a un centro Pokémon
 * para realizar la curación de un Pokémon.
 */
export interface CentroPokemonModel {
  /**
   * Identificador único del registro de visita.
   */
  id: number;

  /**
   * Identador del usuario que realizó la visita.
   */
  idUsuario: number;

  /**
   * Identificador del Pokémon que fue curado.
   */
  idPokemonCurado: number;

  /**
   * Fecha y hora en la que se realizó la visita al centro Pokémon.
   * Puede recibirse como un objeto Date o como una cadena de texto.
   */
  fechaVisita: Date | string;
}
