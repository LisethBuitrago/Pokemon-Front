/**
 * Representa la información de una estadística de un Pokémon.
 */
export interface EstadisticaPokemonModel {
  /**
   * Valor base de la estadística del Pokémon.
   */
  base_stat: number;

  /**
   * Cantidad de esfuerzo (EV) otorgado por esta estadística.
   */
  effort: number;

  /**
   * Información de la estadística.
   */
  stat: {
    /**
     * Nombre de la estadística
     * (por ejemplo: hp, attack, defense, speed).
     */
    name: string;

    /**
     * URL asociada al recurso de la estadística.
     */
    url: string;
  };
}
