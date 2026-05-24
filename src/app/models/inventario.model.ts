/**
 * Representa la información de un elemento dentro del inventario.
 */
export interface InventarioModel {
  /**
   * Identificador único del registro del inventario.
   */
  id: number;

  /**
   * Nombre del objeto o elemento del inventario.
   */
  nombre: string;

  /**
   * Cantidad disponible del elemento.
   */
  cantidad: number;

  /**
   * Identificador del ítem asociado.
   */
  idItem: number;
}
