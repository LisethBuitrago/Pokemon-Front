/**
 * Representa un modelo de ataque en la aplicación.
 */
export interface AtaqueModel {
  /**
   * Nombre del ataque.
   */
  nombre: string;

  /**
   * Indica si el ataque está baneado.
   */
  estaBaneado: boolean;

  /**
   * Poder del ataque después de cualquier modificación aplicada.
   */
  poderModificado: number;
}
