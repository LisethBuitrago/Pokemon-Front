import { InfoTipoModel } from "./info-tipo.model";

/**
 * Representa la información detallada de un movimiento de Pokémon.
 */
export interface DetalleMovimientoModel {
  /**
   * Poder base del movimiento.
   */
  power: number;

  /**
   * Precisión del movimiento expresada en porcentaje.
   */
  accuracy: number;

  /**
   * Cantidad de puntos de poder (PP) disponibles para el movimiento.
   */
  pp: number;

  /**
   * Clase de daño del movimiento
   * (por ejemplo: físico, especial o estado).
   */
  damage_class: InfoTipoModel;

  /**
   * Tipo del movimiento
   * (por ejemplo: fuego, agua, eléctrico, etc.).
   */
  type: InfoTipoModel;
}
