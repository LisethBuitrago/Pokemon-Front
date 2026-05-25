/**
 * Representa la información de una compra realizada en la tienda.
 */
export interface TiendaModel {
  /**
   * Identificador único del registro de compra.
   */
  id: number;

  /**
   * Identificador del usuario que realizó la compra.
   */
  idUsuario: number;

  /**
   * Identificador del ítem comprado.
   */
  idItem: number;

  /**
   * Fecha y hora en la que se realizó la compra.
   * Puede recibirse como un objeto Date o como una cadena de texto.
   */
  fechaCompra: Date | string;
}
