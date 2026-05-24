/**
 * Representa la información de un objeto o ítem del juego.
 */
export interface ItemModel {
  /**
   * Identificador único del ítem.
   */
  id: number;

  /**
   * Nombre del ítem.
   */
  nombre: string;

  /**
   * Descripción del ítem.
   */
  descripcion: string;

  /**
   * Costo del ítem.
   */
  costo: number;

  /**
   * Valor del efecto curativo que proporciona el ítem.
   */
  efectoCurativo: number;
}
