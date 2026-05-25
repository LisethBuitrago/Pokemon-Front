/**
 * Representa la información de un Pokémon perteneciente a un usuario.
 */
export interface PokemonModel {
  /**
   * Identificador único del Pokémon.
   * Es opcional.
   */
  id?: number;

  /**
   * Identificador del Pokémon según la API de Pokémon.
   */
  pokeApiId: number;

  /**
   * Apodo asignado al Pokémon.
   */
  apodo: string;

  /**
   * Nivel actual del Pokémon.
   */
  nivel: number;

  /**
   * Experiencia acumulada por el Pokémon.
   */
  experienciaAcumulada: number;

  /**
   * Salud actual del Pokémon.
   */
  saludActual: number;

  /**
   * Salud máxima del Pokémon.
   */
  saludMaxima: number;

  /**
   * Nombre del primer ataque del Pokémon.
   */
  nombreAtaque1: string;

  /**
   * Nombre del segundo ataque del Pokémon.
   */
  nombreAtaque2: string;

  /**
   * Nombre del tercer ataque del Pokémon.
   */
  nombreAtaque3: string;

  /**
   * Nombre del cuarto ataque del Pokémon.
   */
  nombreAtaque4: string;

  /**
   * Identificador del usuario propietario del Pokémon.
   * Puede ser nulo u opcional.
   */
  idUsuarioPropietario?: number | null;

  /**
   * Estado actual del Pokémon.
   */
  estado: string;

  /**
   * Estado alterado del Pokémon
   * (por ejemplo: envenenado, paralizado, dormido, etc.).
   */
  estadoAlterado?: string;

  /**
   * Lista de tipos asociados al Pokémon.
   */
  tipos?: string[];

  /**
   * Valor de ataque del Pokémon.
   */
  ataque?: number;

  /**
   * Valor de defensa del Pokémon.
   */
  defensa?: number;

  /**
   * Valor de velocidad del Pokémon.
   */
  velocidad?: number;
}
