/**
 * Representa la información de un combate entre un Pokémon aliado
 * y un Pokémon rival.
 */
export interface CombateModel {
  /**
   * Identificador único del combate.
   */
  id: number;

  /**
   * Identificador del usuario que participó en el combate.
   */
  idUsuarioJugador: number;

  /**
   * Identificador del Pokémon aliado según la API de Pokémon.
   */
  idPokeApiAliado: number;

  /**
   * Identificador del Pokémon rival según la API de Pokémon.
   */
  idPokeApiRival: number;

  /**
   * Salud restante del Pokémon aliado al finalizar el combate.
   */
  saludFinalAliado: number;

  /**
   * Salud restante del Pokémon rival al finalizar el combate.
   */
  saludFinalRival: number;

  /**
   * Resultado del combate (por ejemplo: victoria, derrota o empate).
   */
  resultado: string;

  /**
   * Fecha y hora en la que se realizó el combate.
   */
  fechaCombate: Date;
}
