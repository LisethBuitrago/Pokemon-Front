import { InfoTipoModel } from "./info-tipo.model";

/**
 * Representa la información de un tipo asociado a un Pokémon.
 */
export interface TipoPokemonModel {
  /**
   * Contiene la información del tipo del Pokémon
   * (por ejemplo: fuego, agua, planta, etc.).
   */
  tipo: InfoTipoModel;
}
