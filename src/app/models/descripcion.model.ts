import { IdiomaModel } from './idioma.model';

/**
 * Representa una descripción asociada a un elemento
 * junto con la información de su idioma.
 */
export interface DescripcionModel {
  /**
   * Texto descriptivo del elemento.
   */
  textoDescripcion: string;

  /**
   * Información del idioma en el que se encuentra la descripción.
   */
  idioma: IdiomaModel;
}
