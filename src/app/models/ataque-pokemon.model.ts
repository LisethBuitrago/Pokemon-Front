import { InformacionAtaqueModel } from './informacion-ataque.model';

/**
 * Representa la relación entre un Pokémon y la información de uno de sus ataques.
 */
export interface AtaquePokemonModel {
  /**
   * Contiene la información detallada del ataque asociado al Pokémon.
   */
  informacionAtaque: InformacionAtaqueModel;
}
