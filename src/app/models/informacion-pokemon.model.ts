import { EstadisticaPokemonModel } from "./estadistica-pokemon.model";
import { AtaquePokemonModel } from "./ataque-pokemon.model";
import { SpriteModel } from "./sprite.model";
import { TipoPokemonModel } from "./tipo-pokemon.model";
import { GritoPokemonModel } from "./grito-pokemon.model";

/**
 * Representa la información detallada de un Pokémon.
 */
export interface InformacionPokemonModel {
  /**
   * Identificador único del Pokémon.
   */
  id: number;

  /**
   * Nombre del Pokémon.
   */
  nombre: string;

  /**
   * Peso del Pokémon.
   */
  peso: number;

  /**
   * Lista de estadísticas del Pokémon.
   */
  listaEstadisticas: EstadisticaPokemonModel[];

  /**
   * Lista de ataques disponibles para el Pokémon.
   */
  listaAtaques: AtaquePokemonModel[];

  /**
   * Contiene las imágenes o sprites del Pokémon.
   */
  imagenes: SpriteModel;

  /**
   * Lista de tipos asociados al Pokémon.
   */
  listaTipos: TipoPokemonModel[];

  /**
   * Contiene los sonidos o gritos del Pokémon.
   */
  sonidos: GritoPokemonModel;
}
