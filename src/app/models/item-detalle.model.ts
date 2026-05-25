import { SpriteItemModel } from "./sprite-item.model";
import { DescripcionModel } from "./descripcion.model";

/**
 * Representa la información detallada de un ítem.
 */
export interface ItemDetalleModel {
  /**
   * Identificador único del ítem.
   */
  id: number;

  /**
   * Nombre del ítem.
   */
  name: string;

  /**
   * Costo del ítem.
   */
  cost: number;

  /**
   * Contiene los sprites o imágenes asociadas al ítem.
   */
  sprites: SpriteItemModel;

  /**
   * Lista de descripciones del ítem en distintos idiomas.
   */
  flavor_text_entries: DescripcionModel[];
}
