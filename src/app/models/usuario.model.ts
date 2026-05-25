/**
 * Representa la información de un usuario del sistema.
 */
export interface UsuarioModel {
  /**
   * Identificador único del usuario.
   */
  id: number;

  /**
   * Nombre del usuario.
   */
  nombre: string;

  /**
   * Contraseña del usuario.
   */
  contrasenia: string;

  /**
   * Correo electrónico del usuario.
   */
  correo: string;

  /**
   * Rol asignado al usuario dentro del sistema.
   */
  rol: string;

  /**
   * Idioma preferido del usuario.
   */
  idiomaPreferido: string;

  /**
   * Cantidad de dinero disponible para el usuario.
   */
  dinero: number;
}
