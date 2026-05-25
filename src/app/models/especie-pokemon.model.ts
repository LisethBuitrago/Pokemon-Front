import { DescripcionModel } from "./descripcion.model";

/**
 * Representa la información de una especie de Pokémon
 * que contiene sus descripciones disponibles.
 */
export interface EspeciePokemonModel {
  /**
   * Lista de descripciones asociadas a la especie del Pokémon
   * en diferentes idiomas.
   */
  listaDescripciones: DescripcionModel[];
}
