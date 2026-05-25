/**
 * Representa la información de una captura de Pokémon realizada por un usuario.
 */
export interface CapturaModel {
  /**
   * Identificador único de la captura.
   */
  id: number;

  /**
   * Identificador del usuario que realizó la captura.
   */
  idUsuario: number;

  /**
   * Identificador del Pokémon según la API de Pokémon.
   */
  pokeApiId: number;

  /**
   * Nombre del Pokémon capturado.
   */
  nombrePokemon: string;

  /**
   * Fecha y hora en la que se realizó la captura.
   */
  fechaCaptura: Date;
}
